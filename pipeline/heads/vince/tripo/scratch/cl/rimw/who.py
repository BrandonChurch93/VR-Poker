"""scratch: which triangles draw lip_rim_row's strip on a pair's tier at the far frame (file-side raster against the page's mask)"""
import sys, json, numpy as np
sys.dont_write_bytecode = True; sys.path.insert(0, '/tmp/vh/cl/at'); sys.path.insert(0, '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo')
import lip_teeth_row as LT, at_still as A, raster as R, lip_rim_row as RIM
pair, tier, work = sys.argv[1:4]; w = json.load(open('/dev/shm/vh/w.far.json')); g = LT.load("%s/vince-head.%s.glb" % (pair, tier)); pt = A.parts(g); g["N"] = R.facings(g, pt)
cam = ",".join(str(v) for v in w["eye"] + w["aim"] + [13.3]); Q = A.lay(g, w["shapes"]); px = A.proj(Q, w["world"], cam)
row, Aim, M, bx = RIM.tier(work, tier); print(tier, row)
ys, xs = np.nonzero(M); box = (int(xs.min()) - 6, int(ys.min()) - 6, int(xs.max()) + 7, int(ys.max()) + 7); ss = 3; C, TI, Z = R.draw(g, pt, px, box, ss)
tri = g["tri"]; P = g["P"]; N = g["N"]; cnt = {}; cl = {}
for y, x in zip(ys, xs):
    sub = TI[(y - box[1]) * ss:(y - box[1] + 1) * ss, (x - box[0]) * ss:(x - box[0] + 1) * ss].ravel(); c = C[(y - box[1]) * ss:(y - box[1] + 1) * ss, (x - box[0]) * ss:(x - box[0] + 1) * ss].ravel()
    for t, cc in zip(sub, c):
        cnt[t] = cnt.get(t, 0) + 1; cl[int(cc)] = cl.get(int(cc), 0) + 1
print('classes of the fine px under the mask (0 skin before, 8 behind, 1 upper teeth, 4 gums, 5 lining):', cl)
# posed normals
def fn(Qp, t): a, b, c = Qp[tri[t]]; n = np.cross(b - a, c - a); return n / max(np.linalg.norm(n), 1e-12)
Mw = np.array(w["world"], float).reshape(4, 4).T; eye = np.array(w["eye"], float)
tops = sorted(cnt.items(), key=lambda kv: -kv[1])[:28]; pts = {}
for t, n in tops:
    if t < 0: print('  none', n); continue
    i = tri[t]; n0 = fn(P, t); n1 = fn(Q, t); ctr = Q[i].mean(0); cw = Mw[:3, :3] @ ctr + Mw[:3, 3]; nw = Mw[:3, :3] @ n1; nw /= np.linalg.norm(nw); v = eye - cw; v /= np.linalg.norm(v)
    print('  tri %5d fine px %3d  pts %s part %s sb %s line %s  rest c (mm) %s  rest n %s  posed n %s  n.view %.2f  moved by jawOpen mm %s' % (t, n, i.tolist(), g["part"][i].tolist(), pt["sb"][i].astype(int).tolist(), pt["line"][i].astype(int).tolist(), np.round(P[i].mean(0) * 1000, 1).tolist(), np.round(n0, 2).tolist(), np.round(n1, 2).tolist(), float(nw @ v), np.round(np.linalg.norm(g["T"]["jawOpen"][i], axis=1) * 1000, 1).tolist()))
    for p in i: pts[int(p)] = pts.get(int(p), 0) + n
print('points:', sorted(pts.items(), key=lambda kv: -kv[1])[:40])
