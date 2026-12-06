#!/usr/bin/env python3
"""neck_now.py: what the seat sees NOW where a body's neck piece once stood, when the body file in the page no longer holds that piece.

  python3 neck_now.py OLD_DUMP_DIR TRIAL_REPORT.json NEW_DUMP_DIR OUT.json [--poses a,b]

OLD_DUMP_DIR  neck_probe.mjs --dumps in a checkout whose body file still holds the neck piece; TRIAL_REPORT.json is neck_trial.py's for that
              body file (the piece's triangles by the file's own index). From these only the PLACE is taken: the pixels where a triangle of
              the piece is the first thing met, a pose (as neck_count.py finds them).
NEW_DUMP_DIR  neck_probe.mjs --dumps of the same poses from the same camera in the checkout to be read (its own head and body files).
For every pose, over those pixels, what is met first in the NEW dump (neck_count.py's raster: pixel middles, depth, a one-sided draw's
away-facing triangles left out, a shadow set after a draw's own triangles left out):
  head        a draw of the head file
  bodyFront   a triangle of the body facing the seat          bodyInside  a triangle of the body facing away (a two-sided draw)
  bare        neither (room seen through; the bar is 0)       bareEnclosed  of these, with the man met to both sides in its row
Also said: how far the two dumps' cameras and picture sizes agree (they must be the same), and each dump's head and body files.
"""
import sys, json, os
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from neck_count import camera, raster

def scene(dump):
    meta = json.load(open(os.path.join(dump, 'dump.meta.json'))); off = 0; tri = []; td = []; tr = []
    for di, s in enumerate(meta['sel']):
        q = np.array(s['trianglesRowAndCorners'], dtype=np.int64).reshape(-1, 4)
        lo, hi = s.get('trianglesDrawnInThePicture', [0, s['trianglesInTheDraw']]); q = q[(q[:, 0] >= lo) & (q[:, 0] < hi)]
        tri.append(q[:, 1:] + off); td.append(np.full(len(q), di)); tr.append(q[:, 0]); off += len(s['pointRows'])
    tri = np.concatenate(tri); td = np.concatenate(td); tr = np.concatenate(tr)
    return meta, tri, td, tr, np.array([s['head'] for s in meta['sel']])[td], np.array([s['side'] for s in meta['sel']])[td]

def posed(dump, name, project, tri, side):
    P = np.fromfile(os.path.join(dump, name + '.f32'), np.float32).reshape(-1, 3).astype(np.float64); px, z = project(P)
    A = px[tri]; area = (A[:, 1, 0] - A[:, 0, 0]) * (A[:, 2, 1] - A[:, 0, 1]) - (A[:, 1, 1] - A[:, 0, 1]) * (A[:, 2, 0] - A[:, 0, 0]); front = area < 0
    return px, z, front, (side == 2) | ((side == 0) & front) | ((side == 1) & ~front)

def main():
    a = sys.argv[1:]; only = None
    if '--poses' in a: i = a.index('--poses'); only = a[i + 1].split(','); del a[i:i + 2]
    old, trial, new, out = a; T = json.load(open(trial))
    mo, trio, tdo, tro, _, sideo = scene(old); mn, trin, tdn, trn, headn, siden = scene(new)
    assert mo['camera'] == mn['camera'] and mo['px'] == mn['px'], 'the two dumps were not made from the same camera at the same size'
    project, W, H = camera(mo); di = next(i for i, s in enumerate(mo['sel']) if s['name'] == T['mesh'])
    taken = (tdo == di) & np.isin(tro, np.array(T['takenTrianglesByTheBodyFilesOwnIndex'])); assert int(taken.sum()) == T['trianglesTaken']
    ids_o = np.arange(len(trio)); ids_n = np.arange(len(trin)); rows = []
    names = sorted(f[:-4] for f in os.listdir(old) if f.endswith('.f32') and os.path.exists(os.path.join(new, f)))
    for name in names:
        if only and name not in only: continue
        px, z, front, drawn = posed(old, name, project, trio, sideo)
        tp = px[np.unique(trio[taken])]; x0, y0 = np.floor(tp.min(0)).astype(int) - 3; x1, y1 = np.ceil(tp.max(0)).astype(int) + 4
        outside = int(((tp[:, 0] < 0) | (tp[:, 0] >= W) | (tp[:, 1] < 0) | (tp[:, 1] >= H)).sum())
        roi = (max(x0, 0), max(y0, 0), min(x1, W), min(y1, H)); shp = (max(roi[3] - roi[1], 1), max(roi[2] - roi[0], 1))
        zN = np.full(shp, np.inf); iN = np.full(shp, -1); zA = np.full(shp, np.inf); iA = np.full(shp, -1)
        raster(px, z, trio[taken & drawn], ids_o[taken & drawn], roi, zN, iN); raster(px, z, trio[~taken & drawn], ids_o[~taken & drawn], roi, zA, iA)
        place = zN < zA
        px2, z2, front2, drawn2 = posed(new, name, project, trin, siden); zB = np.full(shp, np.inf); iB = np.full(shp, -1)
        raster(px2, z2, trin[drawn2], ids_n[drawn2], roi, zB, iB)
        hit = iB[place]; none = hit < 0; h = np.zeros(len(hit), bool); h[~none] = headn[hit[~none]]
        bf = np.zeros(len(hit), bool); bf[~none] = ~headn[hit[~none]] & front2[hit[~none]]; bi = ~none & ~h & ~bf
        man = iB >= 0; bare = place & (iB < 0); left = np.maximum.accumulate(man, 1); right = np.maximum.accumulate(man[:, ::-1], 1)[:, ::-1]
        byDraw = {}
        for k in hit[~none]: byDraw[mn['sel'][tdn[k]]['name']] = byDraw.get(mn['sel'][tdn[k]]['name'], 0) + 1
        rows.append(dict(pose=name, boxPx=[int(v) for v in roi], placePx=int(place.sum()), head=int(h.sum()), bodyFront=int(bf.sum()), bodyInside=int(bi.sum()), bare=int(bare.sum()),
                         bareEnclosed=int((bare & left & right).sum()), metFirstByDraw=byDraw, placePointsOutsideThePicture=outside))
        print(rows[-1])
    f = lambda m: dict(checkout=m['checkout'], head=m['head'], body=m.get('body'), camera=m['camera'], px=m['px'], draws=[s['name'] for s in m['sel']])
    json.dump(dict(tool='pipeline/heads/donnie/tripo/neck_now.py', placeFrom=f(mo), trial=dict(mesh=T['mesh'], trianglesTaken=T['trianglesTaken'], bodyFile=T['bodyFile']), read=f(mn), rows=rows), open(out, 'w'), indent=1)

if __name__ == '__main__': main()
