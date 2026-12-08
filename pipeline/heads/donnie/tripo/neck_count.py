"""B1374 (2): counts from neck_probe.mjs's dumps what the seat sees where the body's neck was.

  python3 neck_count.py DUMP_DIR TRIAL_REPORT.json OUT.json [--poses PREFIX,PREFIX] [--maps DIR]

--maps DIR  writes, for each pose that is not a laugh's frame and each laugh's frame with a bare pixel, a map of the
            pixels read (its place in the still is in the pose's row as mapBoxPx): where the neck was, white = head,
            green = body facing the seat, red = body's inside, magenta = bare; elsewhere grey = the man, black = none.

DUMP_DIR holds dump.meta.json and one <pose>.f32 a pose (where every read point of the head and of the body stands
in the room, mm). TRIAL_REPORT.json is neck_trial.py's (which triangles of which mesh are taken out, by the body
file's own index). Nothing is drawn by a browser here: each pose is rastered at the still's own size from the seat's
camera, at the pixels' middles, with a depth buffer, a one-sided draw's away-facing triangles left out as the page
leaves them out.

For every pose, over the pixels where a TAKEN triangle is the first thing met with the men's file (the body's neck as
it is seen now), what is met first once they are gone:
  head        a draw of the head file
  bodyFront   another triangle of the body, facing the seat
  bodyInside  another triangle of the body, facing away (a two-sided draw shows its inside)
  bare        neither head nor body  <- the lead's first count (bar 0)
              of these, bareThroughTheHead: a triangle of the head's skin that faces away lies over the pixel (the
              seat looks through the head's own one-sided skin there, as into the open mouth), and bareElsewhere.
and whether the head's lower loop is seen: each edge of the head draw's open lower rim is tried at 5 places along it;
a place is seen when the rim's own triangle is the first thing met at that pixel or one beside it. A pose with one
place seen or more is a frame in which the lower loop is seen  <- the lead's second count (bar 0).
Not read: the room's things (chair, table, glass); a bare pixel is bare whatever stands behind it.
"""
import sys, json, os, glob
from collections import Counter, defaultdict
import numpy as np

def camera(meta):
    c = meta['camera']; W, H = meta['px']
    place = np.array(c['placeM']) * 1000.0; aim = np.array(c['aimM']) * 1000.0
    f = aim - place; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f)
    t = np.tan(np.radians(c['fovDeg']) / 2)
    def project(P):
        d = P - place; z = d @ f
        x = (d @ r) / (z * t * W / H) * 0.5 + 0.5; y = 0.5 - (d @ u) / (z * t) * 0.5
        return np.stack([x * W, y * H], 1), z
    return project, W, H

def raster(px, z, tris, ids, roi, zbuf, ibuf):
    """tris [n,3] rows into px/z; writes the nearest at each pixel middle inside roi (x0, y0, x1, y1)"""
    x0, y0, x1, y1 = roi
    A = px[tris]; Z = z[tris]
    lo = np.floor(A.min(1) - 0.5).astype(int); hi = np.ceil(A.max(1) - 0.5).astype(int)
    ok = (hi[:, 0] >= x0) & (lo[:, 0] < x1) & (hi[:, 1] >= y0) & (lo[:, 1] < y1) & (Z.min(1) > 1.0)
    for k in np.nonzero(ok)[0]:
        a, b, c = A[k]; den = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
        if abs(den) < 1e-12: continue
        xa, xb = max(lo[k, 0], x0), min(hi[k, 0] + 1, x1); ya, yb = max(lo[k, 1], y0), min(hi[k, 1] + 1, y1)
        if xa >= xb or ya >= yb: continue
        X, Y = np.meshgrid(np.arange(xa, xb) + 0.5, np.arange(ya, yb) + 0.5)
        w1 = ((X - a[0]) * (c[1] - a[1]) - (Y - a[1]) * (c[0] - a[0])) / den
        w2 = ((b[0] - a[0]) * (Y - a[1]) - (b[1] - a[1]) * (X - a[0])) / den
        w0 = 1 - w1 - w2; m = (w0 >= 0) & (w1 >= 0) & (w2 >= 0)
        if not m.any(): continue
        zz = 1.0 / (w0 / Z[k, 0] + w1 / Z[k, 1] + w2 / Z[k, 2])
        sub = zbuf[ya - y0:yb - y0, xa - x0:xb - x0]; si = ibuf[ya - y0:yb - y0, xa - x0:xb - x0]
        m &= zz < sub; sub[m] = zz[m]; si[m] = ids[k]

def main():
    a = sys.argv[1:]; only = None; maps = None
    if '--maps' in a:
        i = a.index('--maps'); maps = a[i + 1]; del a[i:i + 2]; os.makedirs(maps, exist_ok=True)
    if '--poses' in a:
        i = a.index('--poses'); only = a[i + 1].split(','); del a[i:i + 2]
    dump, trial, out = a
    meta = json.load(open(os.path.join(dump, 'dump.meta.json'))); T = json.load(open(trial))
    project, W, H = camera(meta)
    # one list of triangles over all draws
    off = 0; tri = []; tdraw = []; trow = []; rim = None
    for di, s in enumerate(meta['sel']):
        q = np.array(s['trianglesRowAndCorners'], dtype=np.int64).reshape(-1, 4)
        lo, hi = s.get('trianglesDrawnInThePicture', [0, s['trianglesInTheDraw']]); q = q[(q[:, 0] >= lo) & (q[:, 0] < hi)]   # a shadow set after the draw's own triangles is not in the picture
        tri.append(q[:, 1:] + off); tdraw.append(np.full(len(q), di)); trow.append(q[:, 0])
        if s['head'] and s['name'] == 'head':
            R = np.array(s['restMmInTheDrawsOwnFrame']); u, inv = np.unique(np.round(R, 3), axis=0, return_inverse=True); inv = inv.ravel()
            tw = inv[q[:, 1:]]; c = Counter(); own = {}
            for k, t in enumerate(tw):
                if len(set(t.tolist())) < 3: continue
                for e in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])):
                    e2 = tuple(sorted(e)); c[e2] += 1; own[e2] = (k, e)
            adj = defaultdict(list); be = [e for e, n in c.items() if n == 1]
            for x, y in be: adj[x].append(y); adj[y].append(x)
            seen = set(); loops = []
            for s0 in adj:
                if s0 in seen: continue
                st = [s0]; comp = []
                while st:
                    v = st.pop()
                    if v in seen: continue
                    seen.add(v); comp.append(v); st += adj[v]
                loops.append(comp)
            low = min(loops, key=lambda L: u[L][:, 1].mean()); lowset = set(low)
            first = {}
            for i2, w in enumerate(inv): first.setdefault(int(w), i2)
            base_tri = sum(len(x) for x in tri[:-1])
            rim = dict(points=len(low), yMm=[float(u[low][:, 1].min()), float(u[low][:, 1].max())],
                       edges=[(first[int(x)] + off, first[int(y)] + off, base_tri + own[(x, y)][0]) for x, y in be if x in lowset and y in lowset])
        off += len(s['pointRows'])
    tri = np.concatenate(tri); tdraw = np.concatenate(tdraw); trow = np.concatenate(trow); ids = np.arange(len(tri))
    ishead = np.array([s['head'] for s in meta['sel']])[tdraw]; side = np.array([s['side'] for s in meta['sel']])[tdraw]
    di = next(i for i, s in enumerate(meta['sel']) if s['name'] == T['mesh'])
    taken = (tdraw == di) & np.isin(trow, np.array(T['takenTrianglesByTheBodyFilesOwnIndex']))
    assert meta['sel'][di]['trianglesInTheDraw'] == T['meshTriangles'], 'the page holds another count of triangles than the body file'
    takenRead = int(taken.sum()); assert takenRead == T['trianglesTaken'], 'not every taken triangle is in the dump: %d of %d' % (takenRead, T['trianglesTaken'])
    files = sorted(glob.glob(os.path.join(dump, '*.f32'))); rows = []
    for f in files:
        name = os.path.basename(f)[:-4]
        if only and not any(name.startswith(p) for p in only): continue
        P = np.fromfile(f, np.float32).reshape(-1, 3).astype(np.float64); px, z = project(P)
        A = px[tri]; area = (A[:, 1, 0] - A[:, 0, 0]) * (A[:, 2, 1] - A[:, 0, 1]) - (A[:, 1, 1] - A[:, 0, 1]) * (A[:, 2, 0] - A[:, 0, 0])
        front = area < 0   # y runs down in the picture: a triangle facing the seat winds this way
        drawn = (side == 2) | ((side == 0) & front) | ((side == 1) & ~front)
        tp = px[np.unique(tri[taken])]; rp = px[np.unique([e[:2] for e in rim['edges']])]
        allp = np.concatenate([tp, rp]); x0, y0 = np.floor(allp.min(0)).astype(int) - 3; x1, y1 = np.ceil(allp.max(0)).astype(int) + 4
        outside = int(((tp[:, 0] < 0) | (tp[:, 0] >= W) | (tp[:, 1] < 0) | (tp[:, 1] >= H)).sum())
        roi = (max(x0, 0), max(y0, 0), min(x1, W), min(y1, H)); shp = (max(roi[3] - roi[1], 1), max(roi[2] - roi[0], 1))
        zN = np.full(shp, np.inf); iN = np.full(shp, -1); zA = np.full(shp, np.inf); iA = np.full(shp, -1)
        raster(px, z, tri[taken & drawn], ids[taken & drawn], roi, zN, iN)
        raster(px, z, tri[~taken & drawn], ids[~taken & drawn], roi, zA, iA)
        zC = np.full(shp, np.inf); iC = np.full(shp, -1); away = ishead & (side == 0) & ~front
        neck = zN < zA
        if (neck & (iA < 0)).any(): raster(px, z, tri[away], ids[away], roi, zC, iC)
        hit = iA[neck]; none = hit < 0; h = np.zeros(len(hit), bool); h[~none] = ishead[hit[~none]]
        bf = np.zeros(len(hit), bool); bf[~none] = ~ishead[hit[~none]] & front[hit[~none]]; bi = ~none & ~h & ~bf
        man = iA >= 0; bare = neck & (iA < 0); through = int((bare & (iC >= 0)).sum())
        # a bare pixel with the man met both to its left and to its right in its row once the neck is gone
        left = np.maximum.accumulate(man, 1); right = np.maximum.accumulate(man[:, ::-1], 1)[:, ::-1]; enclosed = int((bare & left & right).sum())
        seenPlaces = 0; seenEdges = 0
        for ea, eb, et in rim['edges']:
            got = 0
            for t in (0.1, 0.3, 0.5, 0.7, 0.9):
                p = px[ea] * (1 - t) + px[eb] * t; x, y = int(np.floor(p[0])) - roi[0], int(np.floor(p[1])) - roi[1]
                if 1 <= x < shp[1] - 1 and 1 <= y < shp[0] - 1 and (iA[y - 1:y + 2, x - 1:x + 2] == et).any(): got += 1
            seenPlaces += got; seenEdges += got > 0
        if maps and (not name.startswith('L') or none.any()):
            from PIL import Image
            M = np.zeros(shp + (3,), np.uint8); M[man] = (70, 70, 70); cls = np.zeros(len(hit), int); cls[h] = 1; cls[bf] = 2; cls[bi] = 3
            M[neck] = np.array([(255, 0, 255), (255, 255, 255), (0, 200, 0), (220, 0, 0)], np.uint8)[cls]
            Image.fromarray(M).save(os.path.join(maps, name + '.map.png'))
        rows.append(dict(pose=name, mapBoxPx=list(map(int, roi)), neckPx=int(neck.sum()), head=int(h.sum()), bodyFront=int(bf.sum()), bodyInside=int(bi.sum()), bare=int(none.sum()), bareThroughTheHead=through, bareElsewhere=int(none.sum()) - through, bareWithTheManOnBothSidesInItsRow=enclosed,
                         bareThroughHeadDrawRows=sorted(set(int(x) for x in trow[iC[bare & (iC >= 0)]])),
                         lowerLoopPlacesSeen=seenPlaces, lowerLoopEdgesSeen=int(seenEdges), neckPointsOutsideThePicture=outside))
    laugh = [r for r in rows if r['pose'].startswith('L')]; other = [r for r in rows if not r['pose'].startswith('L')]
    def tot(rs): return dict(poses=len(rs), barePx=sum(r['bare'] for r in rs), barePxThroughTheHead=sum(r['bareThroughTheHead'] for r in rs), barePxElsewhere=sum(r['bareElsewhere'] for r in rs), posesWithBarePxElsewhere=sum(r['bareElsewhere'] > 0 for r in rs), posesWithBarePx=sum(r['bare'] > 0 for r in rs), mostBarePxInAPose=max([r['bare'] for r in rs] or [0]),
                             posesWithTheLowerLoopSeen=sum(r['lowerLoopPlacesSeen'] > 0 for r in rs), mostLoopEdgesSeenInAPose=max([r['lowerLoopEdgesSeen'] for r in rs] or [0]),
                             neckPx=sum(r['neckPx'] for r in rs), head=sum(r['head'] for r in rs), bodyFront=sum(r['bodyFront'] for r in rs), bodyInside=sum(r['bodyInside'] for r in rs),
                             posesWithNeckPointsOutsideThePicture=sum(r['neckPointsOutsideThePicture'] > 0 for r in rs))
    by = defaultdict(list)
    for r in laugh: by[r['pose'].split('.')[2]].append(r)
    R = dict(tool='pipeline/heads/donnie/tripo/neck_count.py', dumpOf=dict(tool=meta['tool'], checkout=meta['checkout'], tier=meta['tier'], head=meta['head'], body=meta['body'], camera=meta['camera'], px=meta['px'], looksDeg=meta['looksDeg'], thePagesOwnLookAtFrame33Deg=meta['thePagesOwnLookAtFrame33Deg']),
             trial=dict(report=trial, mesh=T['mesh'], aboveM=T['aboveM'], bodyFileSha256=T['bodyFile']['sha256'], trialCopySha256=T['trialCopy']['sha256'], trianglesTaken=T['trianglesTaken'], ofThemReadInTheDump=takenRead),
             lowerLoop=dict(points=rim['points'], edges=len(rim['edges']), restYMmInTheDrawsFrame=rim['yMm']),
             totals=dict(laughFrames=tot(laugh), laughFramesByLook={k: tot(v) for k, v in by.items()}, stillsPoses=tot(other)), poses=rows)
    json.dump(R, open(out, 'w'), indent=1)
    print(json.dumps(dict(tier=meta['tier'], above=T['aboveM'], taken=T['trianglesTaken'], read=takenRead, loop=R['lowerLoop'], laugh=R['totals']['laughFrames'], stills=R['totals']['stillsPoses'])))
    for r in other: print('  ', r)
if __name__ == '__main__': main()
