#!/usr/bin/env python3
"""collar_cut.py: where a head file's skin and the body's surface CUT each other, a pose, read from neck_probe.mjs --dumps (reads only).

  python3 collar_cut.py DUMP_DIR OUT.json [--poses a,b] [--head-draws head] [--chunk 400] [--moved-mm 0.5]
                        [--jaw-share 0.5 | --jaw-mm N] [--jaw-pose widestSpeech] [--near-mm 10] [--masks DIR]

The dump holds, a pose, every chosen draw's points as the page stands them in the room (mm) and its triangles. For every pose, every
triangle of the head's draws named by --head-draws (default: the draw 'head', which is the skin and the hair; the mouth's inside and the
balls are left out) is tried against every triangle of every body draw (a draw that is not of the head file; only the triangles the
picture's own pass draws, a shadow set after them left out): two triangles CUT when an edge of one passes through the other. For a pair
that cuts, the line of the cut is the stretch between the farthest two of the points where edges pass through.
Said a pose and a body draw: the pairs that cut, the head's and the body's triangles in them (the body's by the draw's own row), the sum of
the cuts' lengths in mm, split by where the cut lies against the head's draw's middle at rest: 'toSeat' (nearer the seat's camera than the
middle of the head draw's box, along the line from the camera to that middle) or 'away'; and the box of the cuts in the room (mm).
THE FACE'S SHARE. The head's neck passes through the body's surface in every pose (the neck stands in the collar), so the whole sum is not 0
at rest. A pose named LOOK+FACE has the base LOOK; any other pose with a face has the base 'rest' (the same bones and look, no shapes).
A head triangle is MOVED BY THE FACE when a corner stands more than --moved-mm (0.5) from its place in the base. Said: the cuts on those
triangles in the pose, and the cuts on the same triangles in the base.
FROM THE SEAT (the dump's own camera and size; neck_count.py's raster: pixel middles, the nearest drawn triangle, a one-sided draw's
away-facing triangles left out). THE JAW is one set for the whole dump: the triangles of the head's draws (--head-draws) with a corner
that stands, in the pose --jaw-pose ('widestSpeech'; it and 'rest' must be in the dump and share bones and look), farther from its
place at 'rest' than --jaw-share (0.5) of the greatest such move of any corner of those draws (the mm are said in the report; the skin
of the neck under the chin moves less and is left out, so that the neck standing in the collar is not counted). --jaw-mm N sets the mm
instead. In every pose, a body draw:
  jawBehindBody      the pixels where that body draw is met first and a triangle of the jaw lies behind it on the same line of sight
                     (the body's surface stands in front of the jaw's skin), and of those the pixels where the jaw lies no more than
                     --near-mm (10) behind the body's surface;
  bodyBehindJaw      the pixels where a triangle of the jaw is met first and that body draw lies no more than --near-mm behind it (the
                     jaw's skin stands just in front of, or out through, the body's surface).
Each with the box of its pixels (x0, y0, x1, y1). With the mouth shut the jaw clears the body from the seat when both read 0.
--masks DIR writes, a pose and a body draw, a picture for the builder's own eyes (not a proof): white jawBehindBody, light grey
bodyBehindJaw, mid grey the head, dark grey the body.
No score.
"""
import sys, json, os
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from neck_count import camera, raster

def seg_tri(p, q, a, b, c):
    """points where segments p->q pass through triangles abc (all (K,3)); returns hit (K,), point (K,3)"""
    d = q - p; e1 = b - a; e2 = c - a; h = np.cross(d, e2); det = (e1 * h).sum(1); ok = np.abs(det) > 1e-18
    inv = np.where(ok, 1.0 / np.where(ok, det, 1.0), 0.0); s = p - a; u = (s * h).sum(1) * inv; qv = np.cross(s, e1)
    v = (d * qv).sum(1) * inv; t = (e2 * qv).sum(1) * inv
    hit = ok & (u >= 0) & (v >= 0) & (u + v <= 1) & (t >= 0) & (t <= 1)
    return hit, p + d * t[:, None]

def main():
    a = sys.argv[1:]; only = None; hd = ['head']; chunk = 400; movedmm = 0.5; maskdir = None; jawmm = None; jawshare = 0.5; jawpose = 'widestSpeech'; nearmm = 10.0
    if '--poses' in a: i = a.index('--poses'); only = a[i + 1].split(','); del a[i:i + 2]
    if '--head-draws' in a: i = a.index('--head-draws'); hd = a[i + 1].split(','); del a[i:i + 2]
    if '--chunk' in a: i = a.index('--chunk'); chunk = int(a[i + 1]); del a[i:i + 2]
    if '--moved-mm' in a: i = a.index('--moved-mm'); movedmm = float(a[i + 1]); del a[i:i + 2]
    if '--masks' in a: i = a.index('--masks'); maskdir = a[i + 1]; del a[i:i + 2]; os.makedirs(maskdir, exist_ok=True)
    if '--jaw-mm' in a: i = a.index('--jaw-mm'); jawmm = float(a[i + 1]); del a[i:i + 2]
    if '--jaw-share' in a: i = a.index('--jaw-share'); jawshare = float(a[i + 1]); del a[i:i + 2]
    if '--jaw-pose' in a: i = a.index('--jaw-pose'); jawpose = a[i + 1]; del a[i:i + 2]
    if '--near-mm' in a: i = a.index('--near-mm'); nearmm = float(a[i + 1]); del a[i:i + 2]
    dump, out = a; meta = json.load(open(os.path.join(dump, 'dump.meta.json'))); off = 0; H = []; B = []
    for s in meta['sel']:
        q = np.array(s['trianglesRowAndCorners'], dtype=np.int64).reshape(-1, 4)
        lo, hi = s.get('trianglesDrawnInThePicture', [0, s['trianglesInTheDraw']]); q = q[(q[:, 0] >= lo) & (q[:, 0] < hi)]
        rec = dict(name=s['name'], rows=q[:, 0], tri=q[:, 1:] + off, pts=(off, off + len(s['pointRows']))); off += len(s['pointRows'])
        if s['head']:
            if s['name'] in hd: H.append(rec)
        else: B.append(rec)
    cam = np.array(meta['camera']['placeM'], dtype=np.float64) * 1000.0   # the dump's points are mm in the room's frame
    poses = [(p if isinstance(p, str) else p['name']) for p in meta['poses']]; poses = [p for p in poses if only is None or p in only]
    rest = np.fromfile(os.path.join(dump, 'rest.f32'), np.float32).reshape(-1, 3).astype(np.float64) if os.path.exists(os.path.join(dump, 'rest.f32')) else None
    R = dict(dump=dump, tier=meta.get('tier'), headDraws=hd, bodyDraws=[b['name'] for b in B], head=meta.get('head'), body=meta.get('body'), checkout=meta.get('checkout'), poses={})
    def load(n): return np.fromfile(os.path.join(dump, n + '.f32'), np.float32).reshape(-1, 3).astype(np.float64)
    def cuts(P, h, b, keep=None):
        ref = (rest if rest is not None else P)[h['pts'][0]:h['pts'][1]]; mid = (ref.min(0) + ref.max(0)) / 2; ax = (mid - cam) / np.linalg.norm(mid - cam)
        tri = h['tri'] if keep is None else h['tri'][keep]; TH = P[tri]; hmin = TH.min(1); hmax = TH.max(1)
        TB = P[b['tri']]; bmin = TB.min(1); bmax = TB.max(1); pi = [np.zeros(0, np.int64)]; pj = [np.zeros(0, np.int64)]
        for k in range(0, len(TH), chunk):
            ov = np.all((hmin[k:k + chunk, None, :] <= bmax[None]) & (hmax[k:k + chunk, None, :] >= bmin[None]), axis=2); i, j = np.nonzero(ov); pi.append(i + k); pj.append(j)
        pi = np.concatenate(pi); pj = np.concatenate(pj); A = TH[pi]; C = TB[pj]; pts = []; hits = []
        for e in range(3):
            hh, x = seg_tri(A[:, e], A[:, (e + 1) % 3], C[:, 0], C[:, 1], C[:, 2]); pts.append(x); hits.append(hh)
            hh, x = seg_tri(C[:, e], C[:, (e + 1) % 3], A[:, 0], A[:, 1], A[:, 2]); pts.append(x); hits.append(hh)
        pts = np.stack(pts, 1); hits = np.stack(hits, 1); cut = hits.sum(1) >= 1
        X = pts[cut]; Hh = hits[cut]; n = len(X); L = np.zeros(n); M = np.zeros((n, 3))
        for r in range(n):
            x = X[r][Hh[r]]; M[r] = x.mean(0)
            if len(x) > 1: L[r] = np.sqrt(((x[:, None] - x[None]) ** 2).sum(2)).max()
        near = ((M - mid) @ ax) < 0 if n else np.zeros(0, bool)
        return dict(pairsThatCut=int(n), headTriangles=int(len(set(pi[cut].tolist()))), bodyTriangles=int(len(set(pj[cut].tolist()))),
            bodyTriangleRows=sorted(set(b['rows'][pj[cut]].tolist())), cutMm=round(float(L.sum()), 1),
            cutMmToSeat=round(float(L[near].sum()), 1), cutMmAway=round(float(L[~near].sum()), 1),
            boxOfCutsMm=[np.round(M.min(0), 1).tolist(), np.round(M.max(0), 1).tolist()] if n else None)
    project, W, Hh_ = camera(meta); alltri = []; allhead = []; alldraw = []; allside = []; o2 = 0
    for di, sd in enumerate(meta['sel']):
        q = np.array(sd['trianglesRowAndCorners'], dtype=np.int64).reshape(-1, 4)
        lo, hi = sd.get('trianglesDrawnInThePicture', [0, sd['trianglesInTheDraw']]); q = q[(q[:, 0] >= lo) & (q[:, 0] < hi)]
        alltri.append(q[:, 1:] + o2); allhead.append(np.full(len(q), bool(sd['head']))); alldraw.append(np.full(len(q), di)); allside.append(np.full(len(q), sd['side'])); o2 += len(sd['pointRows'])
    alltri = np.concatenate(alltri); allhead = np.concatenate(allhead); alldraw = np.concatenate(alldraw); allside = np.concatenate(allside)
    ids = np.arange(len(alltri))
    def view(P):
        px, z = project(P); A = px[alltri]
        area = (A[:, 1, 0] - A[:, 0, 0]) * (A[:, 2, 1] - A[:, 0, 1]) - (A[:, 1, 1] - A[:, 0, 1]) * (A[:, 2, 0] - A[:, 0, 0]); front = area < 0
        return px, z, (allside == 2) | ((allside == 0) & front) | ((allside == 1) & ~front)
    mvd = np.sqrt(((load(jawpose) - load('rest')) ** 2).sum(1)); isHd = np.isin(alldraw, [di for di, sd in enumerate(meta['sel']) if sd['head'] and sd['name'] in hd])
    most = float(mvd[alltri[isHd]].max()); jawmm = jawshare * most if jawmm is None else jawmm
    jaw = isHd & (mvd[alltri] > jawmm).any(1); R['jaw'] = dict(pose=jawpose, greatestMoveMm=round(most, 2), movedOverMm=round(jawmm, 2), triangles=int(jaw.sum()), nearMm=nearmm)
    for pose in poses:
        P = load(pose); rows = {}; base = pose.split('+')[0] if '+' in pose else ('rest' if pose != 'rest' else None)
        if base is not None and not os.path.exists(os.path.join(dump, base + '.f32')): base = None
        Pb = load(base) if base else None
        for h in H:
            for b in B:
                r = dict(headDraw=h['name'], whole=cuts(P, h, b))
                if Pb is not None:
                    mv = (np.sqrt(((P - Pb) ** 2).sum(1))[h['tri']] > movedmm).any(1)
                    r['base'] = base; r['headTrianglesMovedByTheFace'] = int(mv.sum())
                    r['onTheMovedTriangles'] = cuts(P, h, b, mv) if mv.any() else None
                    r['onTheSameTrianglesInTheBase'] = cuts(Pb, h, b, mv) if mv.any() else None
                rows[b['name']] = r
        px, z, drawn = view(P); S = (Hh_, W); zb = np.full(S, np.inf); ib = np.full(S, -1); raster(px, z, alltri[drawn], ids[drawn], (0, 0, W, Hh_), zb, ib)
        zj = np.full(S, np.inf); ij = np.full(S, -1); raster(px, z, alltri[drawn & jaw], ids[drawn & jaw], (0, 0, W, Hh_), zj, ij)
        firstHead = (ib >= 0) & allhead[np.maximum(ib, 0)]; firstJaw = (ib >= 0) & jaw[np.maximum(ib, 0)]; seat = {}
        box = lambda m: [int(np.nonzero(m.any(0))[0].min()), int(np.nonzero(m.any(1))[0].min()), int(np.nonzero(m.any(0))[0].max()) + 1, int(np.nonzero(m.any(1))[0].max()) + 1] if m.any() else None
        for di, sd in enumerate(meta['sel']):
            if sd['head']: continue
            me = alldraw == di; zd = np.full(S, np.inf); idd = np.full(S, -1); raster(px, z, alltri[drawn & me], ids[drawn & me], (0, 0, W, Hh_), zd, idd)
            m1 = (ib >= 0) & me[np.maximum(ib, 0)] & np.isfinite(zj); m1n = m1 & (zj - zb <= nearmm); m2 = firstJaw & np.isfinite(zd) & (zd - zb <= nearmm)
            seat[sd['name']] = dict(jawBehindBody=int(m1.sum()), jawBehindBodyWithinNear=int(m1n.sum()), jawBehindBodyBoxPx=box(m1), bodyBehindJaw=int(m2.sum()), bodyBehindJawBoxPx=box(m2))
            if maskdir:
                from PIL import Image
                im = np.zeros((Hh_, W, 3), np.uint8); im[firstHead] = (70, 70, 70); im[(ib >= 0) & ~firstHead] = (35, 35, 35); im[m1] = (255, 255, 255); im[m2] = (150, 150, 150)
                Image.fromarray(im).save(os.path.join(maskdir, '%s.%s.png' % (pose, sd['name'])))
        rows['fromTheSeatPx'] = seat; R['poses'][pose] = rows; print(pose, 'from the seat px', {k: (v['jawBehindBody'], v['jawBehindBodyWithinNear'], v['bodyBehindJaw']) for k, v in seat.items()})
        for k, v in rows.items():
            if k == 'fromTheSeatPx': continue
            m = v.get('onTheMovedTriangles'); mb = v.get('onTheSameTrianglesInTheBase')
            print(pose, k, 'whole mm', v['whole']['cutMm'], '| base', v.get('base'), 'moved tris', v.get('headTrianglesMovedByTheFace'), 'cut mm on them', m and m['cutMm'], 'pairs', m and m['pairsThatCut'], 'body tris', m and m['bodyTriangles'], '| same in base', mb and mb['cutMm'])
    json.dump(R, open(out, 'w'), indent=1)

if __name__ == '__main__': main()
