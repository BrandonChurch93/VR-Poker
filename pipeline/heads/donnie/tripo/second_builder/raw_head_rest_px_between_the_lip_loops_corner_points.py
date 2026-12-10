#!/usr/bin/env python3
"""raw_head_rest_px_between_the_lip_loops_corner_points.py: a read by geometry alone, no draw, no light, no bar; it judges nothing.
The second mouth's find (his mail of 10:52 PM MT, Dec 9; his rest3_read.py): on his fitted film head, at rest, px of the mouth's
piece stand in front between the lip loop's two corner points. He read the fitted file alone. This reads the RAW head (before any
fit) in the same frame: is the skin that the fit keeps shut there, or does something else of the raw head stand in front?

    python3 -B second_builder/raw_head_rest_px_between_the_lip_loops_corner_points.py --raw RAW.glb --fitted FITTED.glb \
        --record STILL.png.record.json --says "words" --out OUT.json        (run from the folder that holds glbio.py)

HOW. The fitted file says which points are skin (_PART 0) and which skin points lie on the lip loop (a skin point at a place
where a point of the mouth's piece lies too); the loop's two corner points are its least and greatest x. Each fitted skin point
is matched to its nearest RAW point at rest (the fit may move a skin point; the greatest distance is printed); a raw point at
the very place of a matched one (a seam's twin) counts as matched too. A raw triangle is KEPT SKIN when all three of its points
are matched, else RAW INSIDE (what the fit takes away: the raw head's own mouth). The
record gives the camera, the px size and the head's place (mouth shapes 0: rest). In the box from 20 px left of the picture-left
corner point to 21 px right of the other and 15 px over to 16 px under the left one (his box), at each px middle the nearest
triangle of the raw head's own mesh that faces the eye is found. Counted: px with kept skin in front, with raw inside in front,
with none; and the px not kept skin in the two 10 x 6 px boxes at the corner points (my corner_pit.py's boxes) and in his px.
"""
import argparse, hashlib, json, os, subprocess, sys
import numpy as np
sys.dont_write_bytecode = True; sys.path.insert(0, os.getcwd())
import glbio
ap = argparse.ArgumentParser()
for k in ('raw', 'fitted', 'record', 'says', 'out'): ap.add_argument('--' + k, required=True)
a = ap.parse_args(); sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); rec = json.load(open(a.record))
def head(glb):
    J, B = glbio.load(glb); m = [m for m in J['meshes'] if m['name'] == 'head'][0]; pr = m['primitives'][0]
    return J, B, pr, glbio.acc(J, B, pr['attributes']['POSITION']).astype(float)
JF, BF, prF, PF = head(a.fitted); part = glbio.acc(JF, BF, prF['attributes']['_PART']).reshape(-1).round().astype(int)
key = lambda p: tuple(np.round(p * 1e5).astype(int)); piece = set(key(p) for p in PF[part > 0]); skinF = np.nonzero(part == 0)[0]
loopF = np.array([i for i in skinF if key(PF[i]) in piece]); la = loopF[np.argmin(PF[loopF, 0])]; lb = loopF[np.argmax(PF[loopF, 0])]
JR, BR, prR, PR = head(a.raw); near = np.empty(len(skinF), int); dist = np.empty(len(skinF))
for s in range(0, len(skinF), 500):
    d = np.linalg.norm(PF[skinF[s:s + 500], None, :] - PR[None, :, :], axis=2); near[s:s + 500] = d.argmin(1); dist[s:s + 500] = d.min(1)
places = set(key(PR[i]) for i in set(near.tolist())); kept = np.array([key(q) in places for q in PR]); f2r = dict(zip(skinF.tolist(), near.tolist())); ra, rb = f2r[int(la)], f2r[int(lb)]
M4 = lambda e: np.array(e, float).reshape(4, 4).T; W4 = M4(rec['eyeballsInTheRoom']['eyeball_L']['hangsOnWorld'])
cam = np.array(rec['camera']['placeM'], float); aim = np.array(rec['camera']['aimM'], float); fov = float(rec['camera']['fovDeg']); Wp, Hp = rec['px'] if isinstance(rec.get('px'), list) else rec['pxOfTheStill']
f = aim - cam; f /= np.linalg.norm(f); r = np.cross(f, [0, 1.0, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); t = np.tan(np.radians(fov) / 2)
P = PR @ W4[:3, :3].T + W4[:3, 3]; d = P - cam; z = d @ f; px = np.stack([((d @ r) / z / (t * Wp / Hp) + 1) / 2 * Wp, (1 - (d @ u) / z / t) / 2 * Hp], 1)
I = glbio.acc(JR, BR, prR['indices']).reshape(-1, 3).astype(int); KT = kept[I].all(1)
A_, B_, C_ = px[I[:, 0]], px[I[:, 1]], px[I[:, 2]]; area = (B_[:, 0] - A_[:, 0]) * (C_[:, 1] - A_[:, 1]) - (B_[:, 1] - A_[:, 1]) * (C_[:, 0] - A_[:, 0])
mid = px[[ra, rb]].mean(0); nr = KT & (np.abs(A_ - mid).max(1) < 90); sign = 1 if (area[nr] > 0).sum() > (area[nr] < 0).sum() else -1
def box_read(x0, y0, x1, y1):
    w, h = x1 - x0, y1 - y0; zb = np.full((h, w), 1e9); tri = np.full((h, w), -1, int); X, Y = np.meshgrid(np.arange(x0, x1) + .5, np.arange(y0, y1) + .5)
    lo = np.minimum(np.minimum(A_, B_), C_); hi = np.maximum(np.maximum(A_, B_), C_)
    for k in np.nonzero((area * sign > 1e-12) & (hi[:, 0] >= x0) & (lo[:, 0] <= x1) & (hi[:, 1] >= y0) & (lo[:, 1] <= y1))[0]:
        p, q, s = A_[k], B_[k], C_[k]; w0 = ((q[0] - X) * (s[1] - Y) - (q[1] - Y) * (s[0] - X)) / area[k]; w1 = ((s[0] - X) * (p[1] - Y) - (s[1] - Y) * (p[0] - X)) / area[k]; w2 = 1 - w0 - w1
        ins = (w0 >= 0) & (w1 >= 0) & (w2 >= 0)
        if not ins.any(): continue
        zz = 1 / (w0 / z[I[k, 0]] + w1 / z[I[k, 1]] + w2 / z[I[k, 2]]); better = ins & (zz < zb); zb[better] = zz[better]; tri[better] = k
    return tri
def count(x0, y0, x1, y1):
    tri = box_read(x0, y0, x1, y1); ins = []; non = []
    for j in range(tri.shape[0]):
        for i in range(tri.shape[1]):
            k = tri[j, i]
            if k < 0: non.append([i + x0, j + y0])
            elif not KT[k]: ins.append(dict(px=[i + x0, j + y0], triangle=int(k), rawPoints=I[k].tolist(), restMm=np.round(PR[I[k]] * 1000, 1).tolist()))
    return dict(boxPx=[x0, y0, x1 - 1, y1 - 1], pxInTheBox=int(tri.size), keptSkinInFront=int(tri.size - len(ins) - len(non)), rawInsideInFront=len(ins), noneInFront=len(non), rawInsidePx=ins[:60], nonePx=non[:60])
ax, ay = px[ra]; bx, by = px[rb]
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/raw_head_rest_px_between_the_lip_loops_corner_points.py', toolSha256=sha(os.path.abspath(__file__)), says=a.says,
           how='geometry alone at the px middles, mouth shapes 0, the nearest triangle of the raw head mesh that faces the eye; no draw, no light, no bar. Kept skin: a raw triangle whose three points are each the nearest raw point of a fitted skin point; raw inside: any other raw triangle of the head mesh',
           raw=dict(file=os.path.basename(a.raw), sha256=sha(a.raw), points=int(len(PR)), pointsMatchedOrAtAMatchedPlace=int(kept.sum()), triangles=int(len(I)), keptSkinTriangles=int(KT.sum())),
           fitted=dict(file=os.path.basename(a.fitted), sha256=sha(a.fitted), points=int(len(PF)), skinPoints=int(len(skinF)), lipLoopPoints=int(len(loopF)), cornerPointsOfTheLoop=[int(la), int(lb)]),
           match=dict(greatestMm=round(float(dist.max()) * 1000, 3), over0_01Mm=int((dist > 1e-5).sum()), over0_5Mm=int((dist > 5e-4).sum()), fittedSkinPointsOnOneRawPointMoreThanOnce=int(len(near) - len(set(near.tolist())))),
           record=dict(file=os.path.basename(a.record), headSha256=rec['head']['sha256'], camera=rec['camera'], px=[Wp, Hp]),
           cornerPoints=dict(pictureLeft=dict(fittedPoint=int(la), rawPoint=int(ra), px=[round(float(ax), 1), round(float(ay), 1)]), pictureRight=dict(fittedPoint=int(lb), rawPoint=int(rb), px=[round(float(bx), 1), round(float(by), 1)])),
           hisBox=count(int(ax) - 20, int(ay) - 15, int(bx) + 21, int(ay) + 16),
           cornerBoxLeft10x6=count(int(round(ax)) - 5, int(round(ay)) - 3, int(round(ax)) + 5, int(round(ay)) + 3), cornerBoxRight10x6=count(int(round(bx)) - 5, int(round(by)) - 3, int(round(bx)) + 5, int(round(by)) + 3))
here = os.path.dirname(os.path.abspath(__file__)); git = lambda *c: subprocess.run(['git', '-C', here, *c], capture_output=True, text=True).stdout.strip()
out['checkout'] = dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--short').split('\n') if l.strip()]))
json.dump(out, open(a.out, 'w'), indent=1, allow_nan=False)
print('match greatest %.3f mm, over 0.5 mm %d, doubled %d; corner points raw %d px %.1f, %.1f and raw %d px %.1f, %.1f' % (dist.max() * 1000, (dist > 5e-4).sum(), out['match']['fittedSkinPointsOnOneRawPointMoreThanOnce'], ra, ax, ay, rb, bx, by))
for k in ('hisBox', 'cornerBoxLeft10x6', 'cornerBoxRight10x6'): q = out[k]; print(k, q['boxPx'], 'px', q['pxInTheBox'], 'kept skin', q['keptSkinInFront'], 'raw inside', q['rawInsideInFront'], 'none', q['noneInFront'], [e['px'] for e in q['rawInsidePx'][:12]], q['nonePx'][:8])
