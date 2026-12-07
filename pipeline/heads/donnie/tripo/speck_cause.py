#!/usr/bin/env python3
"""speck_cause.py: what stands on the file at each pixel where an eyeball shows away from the lids' opening (reads only). No score.

  python3 speck_cause.py DUMP_DIR POSE NAMED_STILL.png WHOLE_BALL_MARKED_STILL.png [--places 8] [--flat MARKED_FLAT.png] [--nudged A.png,B.png] [--report r.json]

The two stills and the dump come from runs of neck_probe.mjs at one pose, one camera and one checkout: the head file, and its copy whose
whole eyeballs are marked red (pupil_mark.py). A SPECK is counted as lid_page_rows.py counts it: a pixel where the marked still stands over
40 from the head file's still in a channel and is over 40 redder, outside the ball's own patches (grown by one pixel).

For each speck, from the dump of the head file at that pose (pixel middles, neck_count.py's raster, the page's own sidedness):
  firstDrawn        the draw whose triangle is met first, with its row in the draw;
  skinAtThePixel    the head draw's nearest FRONT-facing triangle at the pixel's middle and how far it stands BEHIND the ball (mm), or null;
  skinTurnedAway    the head draw's nearest AWAY-facing triangle at the pixel's middle (the page draws nothing of it) and how far it
                    stands in FRONT of the ball (mm), or null;
  shareOfThePixel   of --places by --places places inside the pixel, how many meet the ball first;
  nearestSkinEdge   the nearest edge of a front-facing head triangle to the pixel's middle (px), whether that edge is OPEN (in one
                    triangle only, by point rows) and, if open, how far its two ends stand from the nearest other point of the head draw
                    with the same rest place in the file (mm at this pose: a seam that the shapes pull apart).
--flat    a still of the marked copy drawn by neck_probe.mjs --flat (no light on the head's draws) at the same pose and camera: for each speck
          its colour there and the middle value of the 5 by 5 px about it (a speck that stays with no light is no glint of a light).
--nudged  stills as --flat with the camera's aim moved a little (each record says its aim): for each speck, whether a pixel within 1 px of it
          stands 8 or more under the 5 by 5 middle value in green and blue and not under it in red (the ball's red mixed into the skin).
A reading of each speck's cause in words is the builder's own and is not written here.
"""
import sys, json, os
import numpy as np
from PIL import Image
from scipy import ndimage
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from neck_count import camera, raster
a = sys.argv[1:]
def opt(k, d=None):
    if k in a: i = a.index(k); v = a[i + 1]; del a[i:i + 2]; return v
    return d
rep = opt('--report'); S = int(opt('--places', 8)); flatp = opt('--flat'); nud = [p for p in (opt('--nudged') or '').split(',') if p]
dump, pose, named, marked = a
meta = json.load(open(os.path.join(dump, 'dump.meta.json'))); project, W, H = camera(meta); off = 0; tri = []; td = []; tr = []; rest = []
for di, s in enumerate(meta['sel']):
    q = np.array(s['trianglesRowAndCorners'], dtype=np.int64).reshape(-1, 4); lo, hi = s.get('trianglesDrawnInThePicture', [0, s['trianglesInTheDraw']]); q = q[(q[:, 0] >= lo) & (q[:, 0] < hi)]
    tri.append(q[:, 1:] + off); td.append(np.full(len(q), di)); tr.append(q[:, 0]); off += len(s['pointRows'])
tri = np.concatenate(tri); td = np.concatenate(td); tr = np.concatenate(tr); names = [s['name'] for s in meta['sel']]; side = np.array([s['side'] for s in meta['sel']])[td]
P = np.fromfile(os.path.join(dump, pose + '.f32'), np.float32).reshape(-1, 3).astype(np.float64); px, z = project(P); A = px[tri]
front = ((A[:, 1, 0] - A[:, 0, 0]) * (A[:, 2, 1] - A[:, 0, 1]) - (A[:, 1, 1] - A[:, 0, 1]) * (A[:, 2, 0] - A[:, 0, 0])) < 0
drawn = (side == 2) | ((side == 0) & front) | ((side == 1) & ~front); ids = np.arange(len(tri)); hd = names.index('head'); ishd = td == hd; isball = np.array([n.startswith('eyeball') for n in names])[td]
N = np.asarray(Image.open(named).convert('RGB'), float); K = np.asarray(Image.open(marked).convert('RGB'), float); assert N.shape == K.shape == (H, W, 3), 'the stills and the dump differ in size'
for p_ in (named, marked):
    r_ = json.load(open(p_ + '.record.json')); assert r_['checkout']['commit'] == meta['checkout']['commit'] and not r_['checkout']['filesThatDifferFromTheCommit'] and r_['camera'] == meta['camera'], 'a still is not of the dump\'s checkout and camera, or was drawn with changed files'
mx, mn = K.max(2), K.min(2); raw = (mx > 24) & (mn < 0.08 * mx); R_, G_, B_ = K[..., 0], K[..., 1], K[..., 2]
marks = ((G_ > 40) & (G_ > 2 * R_) & (G_ > 2 * B_)) | ((B_ > 40) & (B_ > 2 * R_) & (B_ > 2 * G_)); lab, n = ndimage.label(raw, structure=np.ones((3, 3))); keep = np.unique(lab[marks])
ball = np.isin(lab, keep[keep > 0]); ys, xs = np.nonzero(ball)   # the ball's patches as lid_page_rows.py takes them: those that hold a mark of the iris or the pupil
box = [int(xs.min()) - 14, int(ys.min()) - 14, int(xs.max()) + 14, int(ys.max()) + 14]
red = lambda Q: Q[..., 0] - np.maximum(Q[..., 1], Q[..., 2]); sp = (np.abs(K - N).max(2) > 40) & (red(K) > red(N) + 40) & ~ndimage.binary_dilation(ball, structure=np.ones((3, 3)))
m = np.zeros_like(sp); m[box[1]:box[3] + 1, box[0]:box[2] + 1] = True; sp &= m; ys, xs = np.nonzero(sp)
hs = meta['sel'][hd]; R0 = np.array(hs['restMmInTheDrawsOwnFrame'], float).reshape(-1, 3); hoff = sum(len(s['pointRows']) for s in meta['sel'][:hd]); Ph = P[hoff:hoff + len(R0)]
key = {}
for i, v in enumerate(np.round(R0, 3)): key.setdefault(tuple(v), []).append(i)
T = tri[ishd & front] - hoff; ec = {}
for t in T:
    for u, v in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])): ec[(min(u, v), max(u, v))] = ec.get((min(u, v), max(u, v)), 0)
for t in tri[ishd] - hoff:
    for u, v in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])):
        e = (min(u, v), max(u, v))
        if e in ec: ec[e] += 1
E = np.array(list(ec.keys())); EC = np.array(list(ec.values())); pxh = px[hoff:hoff + len(R0)]
def near(x, y, tris_mask):
    zb = np.full((1, 1), np.inf); ib = np.full((1, 1), -1); raster(px, z, tri[tris_mask], ids[tris_mask], (x, y, x + 1, y + 1), zb, ib); return (float(zb[0, 0]), int(ib[0, 0]))
def twin_gap(i):
    o = [j for j in key[tuple(np.round(R0[i], 3))] if j != i]
    return None if not o else round(float(min(np.linalg.norm(Ph[j] - Ph[i]) for j in o)), 3)
out = []
for x, y in zip(xs.tolist(), ys.tolist()):
    zf, kf = near(x, y, drawn); zs, ks = near(x, y, ishd & front); zt, kt = near(x, y, ishd & ~front); zb_, kb = near(x, y, isball)
    cnt = 0
    for j in range(S):
        for i in range(S):
            sx, sy = x + (i + 0.5) / S, y + (j + 0.5) / S; Asub = px.copy(); Asub[:, 0] -= sx - (x + 0.5); Asub[:, 1] -= sy - (y + 0.5)
            zq = np.full((1, 1), np.inf); iq = np.full((1, 1), -1); raster(Asub, z, tri[drawn], ids[drawn], (x, y, x + 1, y + 1), zq, iq)
            cnt += int(iq[0, 0] >= 0 and isball[iq[0, 0]])
    c = np.array([x + 0.5, y + 0.5]); p0, p1 = pxh[E[:, 0]], pxh[E[:, 1]]; d = p1 - p0; L = (d * d).sum(1); t_ = np.clip(((c - p0) * d).sum(1) / np.where(L > 0, L, 1), 0, 1); dist = np.linalg.norm(p0 + d * t_[:, None] - c, axis=1); k = int(dist.argmin())
    out.append(dict(px=[x, y], rgbInTheHeadFilesStill=[int(v) for v in N[y, x]],
                    firstDrawn=None if kf < 0 else dict(draw=names[td[kf]], triangleRow=int(tr[kf])),
                    ballAtThePixelsMiddle=kb >= 0,
                    skinAtThePixel=None if ks < 0 else dict(triangleRow=int(tr[ks]), behindTheBallMm=None if kb < 0 else round(zs - zb_, 2)),
                    skinTurnedAway=None if kt < 0 else dict(triangleRow=int(tr[kt]), inFrontOfTheBallMm=None if kb < 0 else round(zb_ - zt, 2)),
                    shareOfThePixel=dict(places=S * S, meetTheBallFirst=cnt),
                    nearestSkinEdge=dict(px=round(float(dist[k]), 2), pointRows=[int(E[k, 0]), int(E[k, 1])], trianglesOnIt=int(EC[k]), open=bool(EC[k] == 1),
                                         endsFromTheirTwinOfTheSameRestPlaceMm=[twin_gap(int(E[k, 0])), twin_gap(int(E[k, 1]))] if EC[k] == 1 else None)))
sha = lambda p: __import__('hashlib').sha256(open(p, 'rb').read()).hexdigest()
def flat_at(p):
    r_ = json.load(open(p + '.record.json')); assert r_['checkout']['commit'] == meta['checkout']['commit'] and not r_['checkout']['filesThatDifferFromTheCommit'] and r_.get('flat'), 'not a --flat still of the dump\'s checkout'
    Q = np.asarray(Image.open(p).convert('RGB'), float); md = np.stack([ndimage.median_filter(Q[..., c], size=5) for c in range(3)], -1); return r_, Q, md
if flatp:
    r_, Q, md = flat_at(flatp); assert r_['camera'] == meta['camera']
    for e in out: x, y = e['px']; e['withNoLight'] = dict(rgb=[int(v) for v in Q[y, x]], middleOf5By5=[int(v) for v in md[y, x]])
nudged = []
for p in nud:
    r_, Q, md = flat_at(p); mix = (md[..., 1] - Q[..., 1] >= 8) & (md[..., 2] - Q[..., 2] >= 8) & (Q[..., 0] - md[..., 0] > -2)
    nudged.append(dict(still=os.path.basename(os.path.dirname(p)) + '/' + os.path.basename(p), sha256=sha(p), aimM=r_['camera']['aimM'], speckWithin1Px=[bool(mix[e['px'][1] - 1:e['px'][1] + 2, e['px'][0] - 1:e['px'][0] + 2].any()) for e in out]))
R = dict(tool='pipeline/heads/donnie/tripo/speck_cause.py', dump=dump, pose=pose, named=dict(still=os.path.basename(named), sha256=sha(named)), marked=dict(still=os.path.basename(marked), sha256=sha(marked)),
         head=meta.get('head'), checkout=meta.get('checkout'), camera=meta['camera'], px=meta['px'], page=meta.get('page'), tier=meta.get('tier'), boxPx=box, specks=len(out), at=out,
         flat=None if not flatp else dict(still=os.path.basename(flatp), sha256=sha(flatp)), nudged=nudged or None)
print(json.dumps(R)[:6000])
if rep: json.dump(R, open(rep, 'w'), indent=1)
