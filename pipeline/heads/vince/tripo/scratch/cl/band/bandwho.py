"""scratch: whose triangles make the band's px of the head's own at the far frame (the raster laid on the page's paint)."""
import sys, json, os, numpy as np
sys.dont_write_bytecode = True; sys.path.insert(0, '/tmp/vh/cl/at'); sys.path.insert(0, '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo')
import lip_teeth_row as LT, at_still as A, raster as R, far_band_row as FB, whose_px as W
from PIL import Image
pair, tier, work = sys.argv[1:4]; top = int(sys.argv[4]) if len(sys.argv) > 4 else 16
w = json.load(open('/dev/shm/vh/w.far.json')); g = LT.load("%s/vince-head.%s.glb" % (pair, tier)); pt = A.parts(g); g["N"] = R.facings(g, pt)
cam = ",".join(str(v) for v in w["eye"] + w["aim"] + [13.3]); Q = A.lay(g, w["shapes"]); px = A.proj(Q, w["world"], cam)
Ap = np.asarray(Image.open(work + "/lit/vince_%s_cam13.3.png" % tier).convert("RGB")).astype(float); Pp = np.asarray(Image.open(work + "/paint/vince_%s_cam13.3.png" % tier).convert("RGB")).astype(int)
L = 0.2126 * Ap[..., 0] + 0.7152 * Ap[..., 1] + 0.0722 * Ap[..., 2]; k = W.classes(Pp); up = W.NAMES.index("upperTeeth"); heads = [W.NAMES.index(n) for n in FB.HEADS]
M = np.zeros(k.shape, bool); lums = []
for x in np.nonzero((k == up).any(0))[0]:
    t0 = int(np.nonzero(k[:, x] == up)[0].min()); y = t0 - 1; run = []
    while y >= 0 and t0 - y <= FB.K["upMostPx"] and not (k[y, x] == 0 and L[y, x] > FB.K["seamLumOver"]): run.append(y); y -= 1
    if t0 - y > FB.K["upMostPx"]: continue
    for yy in run:
        if k[yy, x] in heads: M[yy, x] = True; lums.append((W.NAMES[k[yy, x]], L[yy, x]))
ys, xs = np.nonzero(M); print(tier, 'band px', int(M.sum()), 'x', xs.min(), xs.max(), 'y', ys.min(), ys.max(), 'seamLumOver', FB.K["seamLumOver"])
for n in set(a for a, b in lums): v = np.array([b for a, b in lums if a == n]); print('  ', n, len(v), 'Lum least/middle/most %.0f %.0f %.0f' % (v.min(), np.median(v), v.max()), 'at or under the seam level:', int((v <= FB.K["seamLumOver"]).sum()))
box = (int(xs.min()) - 30, int(ys.min()) - 40, int(xs.max()) + 30, int(ys.max()) + 50); ss = 4; C, TI, Z = R.draw(g, pt, px, box, ss)
kb = k[box[1]:box[3], box[0]:box[2]]; red = np.kron(kb == up, np.ones((ss, ss), bool)); wh = np.kron(kb == W.NAMES.index("theMouthsLining"), np.ones((ss, ss), bool)); best = None
for dy in range(-12, 13):
    for dx in range(-12, 13):
        s = (np.roll(np.roll(C == 1, dy, 0), dx, 1) & red).sum() + (np.roll(np.roll(C == 5, dy, 0), dx, 1) & wh).sum()
        if best is None or s > best[0]: best = (s, dy, dx)
print('shift fine px', best[1:]); dy, dx = best[1:]; C = np.roll(np.roll(C, dy, 0), dx, 1); TI = np.roll(np.roll(TI, dy, 0), dx, 1)
tri = g["tri"]; P = g["P"]; cnt = {}; cl = {}
for y, x in zip(ys, xs):
    sl = (slice((y - box[1]) * ss, (y - box[1] + 1) * ss), slice((x - box[0]) * ss, (x - box[0] + 1) * ss))
    for t, cc in zip(TI[sl].ravel(), C[sl].ravel()): cnt[t] = cnt.get(t, 0) + 1; cl[int(cc)] = cl.get(int(cc), 0) + 1
print('classes under the mask (0 skin before, 8 behind, 1 upper teeth, 4 gums, 5 lining):', cl)
def fn(Qp, t): a, b, c = Qp[tri[t]]; n = np.cross(b - a, c - a); return n / max(np.linalg.norm(n), 1e-12)
Mw = np.array(w["world"], float).reshape(4, 4).T; eye = np.array(w["eye"], float); pts = {}
up_ = pt["upLine"]; print('upper line pts', len(up_), 'rest y mm %.1f to %.1f' % (P[up_][:, 1].min() * 1000, P[up_][:, 1].max() * 1000))
J = g["T"]["jawOpen"]
for t, n in sorted(cnt.items(), key=lambda kv: -kv[1])[:top]:
    if t < 0: print('  none', n); continue
    i = tri[t]; n0 = fn(P, t); n1 = fn(Q, t); ctr = Q[i].mean(0); cw = Mw[:3, :3] @ ctr + Mw[:3, 3]; nw = Mw[:3, :3] @ n1; nw /= np.linalg.norm(nw); v = eye - cw; v /= np.linalg.norm(v)
    print('  tri %5d fine %4d pts %s sb %s line %s rest xyz mm %s | posed y mm %s | restN y %s | faceN posed %s n.view %.2f | jawOpen dy mm %s' % (t, n, i.tolist(), pt["sb"][i].astype(int).tolist(), pt["line"][i].astype(int).tolist(), np.round(P[i] * 1000, 1).tolist(), np.round(Q[i][:, 1] * 1000, 1).tolist(), np.round(g["N"][i][:, 1], 2).tolist(), np.round(n1, 2).tolist(), float(nw @ v), np.round(J[i][:, 1] * 1000, 1).tolist()))
json.dump({"cnt": {int(t): int(n) for t, n in cnt.items()}}, open('/tmp/vh/cl/band/%s.tris.json' % tier, 'w'))
