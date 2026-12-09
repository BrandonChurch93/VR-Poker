import sys, json, numpy as np
sys.dont_write_bytecode = True; sys.path.insert(0, '/tmp/vh/cl/at'); sys.path.insert(0, '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo')
import lip_teeth_row as LT, at_still as A, raster as R, lip_rim_row as RIM, whose_px as W
from PIL import Image
pair, tier, work = sys.argv[1:4]; w = json.load(open('/dev/shm/vh/w.far.json')); g = LT.load("%s/vince-head.%s.glb" % (pair, tier)); pt = A.parts(g); g["N"] = R.facings(g, pt)
cam = ",".join(str(v) for v in w["eye"] + w["aim"] + [13.3]); Q = A.lay(g, w["shapes"]); px = A.proj(Q, w["world"], cam)
row, Aim, M, bx = RIM.tier(work, tier); ys, xs = np.nonzero(M); box = (int(xs.min()) - 30, int(ys.min()) - 40, int(xs.max()) + 30, int(ys.max()) + 50); ss = 4; C, TI, Z = R.draw(g, pt, px, box, ss)
Pp = np.asarray(Image.open(work + "/paint/vince_%s_cam13.3.png" % tier).convert("RGB")).astype(int); k = W.classes(Pp)[box[1]:box[3], box[0]:box[2]]
red = np.kron(k == W.NAMES.index("upperTeeth"), np.ones((ss, ss), bool)); wh = np.kron(k == W.NAMES.index("theMouthsLining"), np.ones((ss, ss), bool)); best = None
for dy in range(-12, 13):
    for dx in range(-12, 13):
        s = (np.roll(np.roll(C == 1, dy, 0), dx, 1) & red).sum() + (np.roll(np.roll(C == 5, dy, 0), dx, 1) & wh).sum()
        if best is None or s > best[0]: best = (s, dy, dx)
print('best shift of the raster onto the page, fine px (dy, dx):', best[1:], 'of ss', ss)
dy, dx = best[1:]; C = np.roll(np.roll(C, dy, 0), dx, 1); TI = np.roll(np.roll(TI, dy, 0), dx, 1)
tri = g["tri"]; P = g["P"]; cnt = {}; cl = {}
for y, x in zip(ys, xs):
    sl = (slice((y - box[1]) * ss, (y - box[1] + 1) * ss), slice((x - box[0]) * ss, (x - box[0] + 1) * ss))
    for t, cc in zip(TI[sl].ravel(), C[sl].ravel()): cnt[t] = cnt.get(t, 0) + 1; cl[int(cc)] = cl.get(int(cc), 0) + 1
print('classes under the mask:', cl)
def fn(Qp, t): a, b, c = Qp[tri[t]]; n = np.cross(b - a, c - a); return n / max(np.linalg.norm(n), 1e-12)
Mw = np.array(w["world"], float).reshape(4, 4).T; eye = np.array(w["eye"], float); pts = {}
up = pt["upLine"]; lo = pt["loLine"]; print('upper line y at rest mm: %.1f to %.1f; lower line %.1f to %.1f; units of T jawOpen: greatest %.4f' % (P[up][:, 1].min() * 1000, P[up][:, 1].max() * 1000, P[lo][:, 1].min() * 1000, P[lo][:, 1].max() * 1000, np.abs(g["T"]["jawOpen"]).max()))
for t, n in sorted(cnt.items(), key=lambda kv: -kv[1])[:24]:
    if t < 0: print('  none', n); continue
    i = tri[t]; n0 = fn(P, t); n1 = fn(Q, t); ctr = Q[i].mean(0); cw = Mw[:3, :3] @ ctr + Mw[:3, 3]; nw = Mw[:3, :3] @ n1; nw /= np.linalg.norm(nw); v = eye - cw; v /= np.linalg.norm(v)
    print('  tri %5d fine %3d pts %s part %s sb %s line %s rest c mm %s rest n %s posed n %s n.view %.2f jawOpen dy mm %s' % (t, n, i.tolist(), g["part"][i].tolist(), pt["sb"][i].astype(int).tolist(), pt["line"][i].astype(int).tolist(), np.round(P[i].mean(0) * 1000, 1).tolist(), np.round(n0, 2).tolist(), np.round(n1, 2).tolist(), float(nw @ v), np.round(g["T"]["jawOpen"][i][:, 1] * 1000, 1).tolist()))
    for p in i: pts[int(p)] = pts.get(int(p), 0) + n
print('points:', sorted(pts.items(), key=lambda kv: -kv[1])[:30])
json.dump({"tris": [int(t) for t in cnt if t >= 0], "cnt": {int(t): int(n) for t, n in cnt.items()}}, open('/tmp/vh/cl/rimw/%s.tris.json' % tier, 'w'))
