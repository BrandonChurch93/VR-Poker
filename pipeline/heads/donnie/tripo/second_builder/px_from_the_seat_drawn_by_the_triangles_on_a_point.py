#!/usr/bin/env python3
"""px_from_the_seat_drawn_by_the_triangles_on_a_point.py: a READER (second builder; B6151 (3)). It changes nothing and judges nothing.

    python3 -B px_from_the_seat_drawn_by_the_triangles_on_a_point.py --head HEAD.glb --point N --record STILL.png.record.json [--record ...]
        [--shapes '{"viseme_aa": 1, "jawOpen": 0.749}'] [--px 1600,900] [--report r.json]

WHAT IT SAYS: of the picture a still's record names (the camera at camera.placeM aimed at camera.aimM, up (0,1,0), the upright angle
camera.fovDeg, the picture --px; the head set into the room by eyeballsInTheRoom.eyeball_L.hangsOnWorld, as
brandons_file_against_a_head_from_the_seat_in_px.py sets it), how many px MIDDLES are drawn by a triangle of the draw `head` that holds
point N: for each such triangle its corners, its area in the picture (px2; the sign says which way it is wound as the camera sees it),
the px middles it covers, and of them the px middles where no triangle of any draw of the file stands nearer the camera (those it
would draw with nothing in front). By the camera's numbers alone: no page, no light, no paint; with --shapes the shapes named are laid
on every draw that carries them at the weights given, every other shape at 0 (the page's eye shapes are NOT laid on). A px middle is
covered when it lies inside the triangle's three edges in the picture; depth is laid along the camera's axis, straight in 1/depth
across the triangle. A drawer that smooths edges can give a triangle part of a px whose middle it does not cover: such px are not
counted here; the tool says how many px middles lie within 1 px of each triangle's box so that the reader can see how near a miss is.
It also prints where point N itself and each corner stand in the picture (px), to be held against the px that differ in two stills.
"""
import argparse, hashlib, json, math, os, sys
import numpy as np
H = os.path.dirname(os.path.abspath(__file__))
for d in (H, os.path.dirname(H), os.environ.get('TRIPO_DIR', '')):
    if d and os.path.exists(os.path.join(d, 'glbio.py')): sys.path.insert(0, d); break
import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--point', type=int, required=True); ap.add_argument('--record', action='append', required=True)
ap.add_argument('--shapes', default='{}'); ap.add_argument('--px', default='1600,900'); ap.add_argument('--report', default=''); a = ap.parse_args()
sh = json.loads(a.shapes); W, Hh = [int(v) for v in a.px.split(',')]; J, B = glbio.load(a.head); hm, hp = glbio.mesh(J, B, 'head')
draws = []  # (name, P mm (n,3), T (m,3), isHead)
for nd in J['nodes']:
    if 'mesh' not in nd: continue
    if any(k in nd for k in ('rotation', 'scale', 'matrix')): print('a node of the file carries a turn or a scale; this reader lays translations alone; stopped'); sys.exit(2)
    off = np.array(nd.get('translation', [0, 0, 0]), float); M = J['meshes'][nd['mesh']]; names = (M.get('extras') or {}).get('targetNames') or []
    for q in M['primitives']:
        P = glbio.acc(J, B, q['attributes']['POSITION']).astype(float).copy(); laid = []
        for s, w in sh.items():
            if s in names and w and 'targets' in q: P += w * glbio.acc(J, B, q['targets'][names.index(s)]['POSITION']).astype(float); laid.append(s)
        draws.append(dict(name=nd.get('name', M.get('name', '?')), P=(P + off) * 1000.0, T=glbio.acc(J, B, q['indices']).reshape(-1, 3).astype(np.int64), head=(nd['mesh'] == hm and q is hp), laid=laid))
hd = [d for d in draws if d['head']]
if len(hd) != 1: print('the draw head was found %d times; stopped' % len(hd)); sys.exit(2)
hd = hd[0]; N = a.point; on = np.nonzero((hd['T'] == N).any(1))[0]; same = np.nonzero(np.linalg.norm(hd['P'] - hd['P'][N], axis=1) < 1e-6)[0]; same = [int(i) for i in same if i != N]
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/px_from_the_seat_drawn_by_the_triangles_on_a_point.py', head=dict(file=os.path.basename(a.head), sha256=hashlib.sha256(open(a.head, 'rb').read()).hexdigest()),
           point=N, shapes=sh, shapesLaidOnDraws={d['name']: d['laid'] for d in draws if d['laid']}, draws=[dict(name=d['name'], points=len(d['P']), triangles=len(d['T'])) for d in draws],
           trianglesOfTheDrawHeadThatHoldThePoint=[int(t) for t in on], otherPointsOfTheDrawHeadAtThePointsPlace=same, pictures=[])
print('point', N, 'of the draw head: on', len(on), 'triangles', [int(t) for t in on], '; other points at its place:', same, '; shapes laid:', out['shapesLaidOnDraws'])
for rec in a.record:
    R = json.load(open(rec)); fov = R['camera']['fovDeg']; f = (Hh / 2) / math.tan(math.radians(fov) / 2)
    C = np.array(R['camera']['placeM'], float) * 1000; A_ = np.array(R['camera']['aimM'], float) * 1000; fw = (A_ - C) / np.linalg.norm(A_ - C); rt = np.cross(fw, [0, 1, 0]); rt /= np.linalg.norm(rt); upv = np.cross(rt, fw)
    Mx = np.array(R['eyeballsInTheRoom']['eyeball_L']['hangsOnWorld'], float).reshape(4, 4).T; Rm = Mx[:3, :3]; tm = Mx[:3, 3] * 1000
    def proj(P):
        Wd = P @ Rm.T + tm - C; z = Wd @ fw; return np.c_[W / 2 + f * (Wd @ rt) / z, Hh / 2 - f * (Wd @ upv) / z, z]
    S = [proj(d['P']) for d in draws]; hs = S[draws.index(hd)]; tri = hs[hd['T'][on]]  # (k,3,3)
    x0 = int(math.floor(tri[:, :, 0].min())) - 2; x1 = int(math.ceil(tri[:, :, 0].max())) + 2; y0 = int(math.floor(tri[:, :, 1].min())) - 2; y1 = int(math.ceil(tri[:, :, 1].max())) + 2
    xs, ys = np.meshgrid(np.arange(x0, x1) + 0.5, np.arange(y0, y1) + 0.5); px = np.c_[xs.ravel(), ys.ravel()]; inside = (px[:, 0] >= 0) & (px[:, 0] < W) & (px[:, 1] >= 0) & (px[:, 1] < Hh)
    def cover(t):
        """t (3,3) u, v, z -> for every px middle: covered (bool), depth mm (inf where not covered)."""
        (ax, ay, az), (bx, by, bz), (cx, cy, cz) = t; ar = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax)
        if abs(ar) < 1e-12 or min(az, bz, cz) <= 0: return np.zeros(len(px), bool), np.full(len(px), np.inf), ar / 2
        w0 = ((bx - px[:, 0]) * (cy - px[:, 1]) - (by - px[:, 1]) * (cx - px[:, 0])) / ar; w1 = ((cx - px[:, 0]) * (ay - px[:, 1]) - (cy - px[:, 1]) * (ax - px[:, 0])) / ar; w2 = 1 - w0 - w1
        c = (w0 >= 0) & (w1 >= 0) & (w2 >= 0); z = 1.0 / np.maximum(w0 / az + w1 / bz + w2 / cz, 1e-12); return c, np.where(c, z, np.inf), ar / 2
    near = np.full(len(px), np.inf); nearAll = 0
    for d, s in zip(draws, S):
        t = s[d['T']]; hit = (t[:, :, 0].max(1) >= x0) & (t[:, :, 0].min(1) <= x1) & (t[:, :, 1].max(1) >= y0) & (t[:, :, 1].min(1) <= y1); nearAll += int(hit.sum())
        for i in np.nonzero(hit)[0]:
            if d is hd and int(i) in set(int(v) for v in on): continue
            c, z, _ = cover(t[i]); near = np.minimum(near, z)
    rows = []; drawnAny = np.zeros(len(px), bool); coveredAny = np.zeros(len(px), bool)
    for k, ti in enumerate(on):
        c, z, ar = cover(tri[k]); c &= inside; front = c & (z <= near)
        for k2 in range(len(on)):
            if k2 != k: c2, z2, _ = cover(tri[k2]); front &= ~(c2 & (z2 < z))
        bx0, bx1, by0, by1 = tri[k][:, 0].min() - 1, tri[k][:, 0].max() + 1, tri[k][:, 1].min() - 1, tri[k][:, 1].max() + 1
        nearBox = int(((px[:, 0] >= bx0) & (px[:, 0] <= bx1) & (px[:, 1] >= by0) & (px[:, 1] <= by1) & inside).sum()); drawnAny |= front; coveredAny |= c
        rows.append(dict(triangle=int(ti), points=[int(v) for v in hd['T'][ti]], cornersPx=[[round(float(v), 2) for v in p[:2]] for p in tri[k]], depthMm=[round(float(p[2]), 2) for p in tri[k]], areaPx2Signed=round(float(ar), 4),
                         pxMiddlesItCovers=int(c.sum()), ofThemWithNothingNearer=int(front.sum()), pxMiddlesWithin1PxOfItsBox=nearBox))
    pn = hs[N]; o = dict(record=os.path.basename(rec), fovDeg=fov, px=[W, Hh], thePointInThePicturePx=[round(float(pn[0]), 2), round(float(pn[1]), 2)], thePointsDepthMm=round(float(pn[2]), 2),
                         trianglesOfTheFileNearItsBox=nearAll, pxMiddlesCoveredByATriangleThatHoldsThePoint=int(coveredAny.sum()), pxMiddlesDrawnByATriangleThatHoldsThePoint=int(drawnAny.sum()), sumOfTheirAreasPx2=round(float(sum(abs(r['areaPx2Signed']) for r in rows)), 4), triangles=rows)
    out['pictures'].append(o)
    print(o['record'], 'at', fov, ': the point stands at px', o['thePointInThePicturePx'], '; px middles covered by a triangle that holds it:', o['pxMiddlesCoveredByATriangleThatHoldsThePoint'], '; of them with nothing nearer:', o['pxMiddlesDrawnByATriangleThatHoldsThePoint'], '; their areas px2:', o['sumOfTheirAreasPx2'], '; triangles of the file near its box:', nearAll)
    for r in rows: print('   triangle', r['triangle'], r['points'], 'area px2', r['areaPx2Signed'], 'covers', r['pxMiddlesItCovers'], 'nothing nearer', r['ofThemWithNothingNearer'], 'corners', r['cornersPx'])
if a.report: json.dump(out, open(a.report, 'w'), indent=1)
