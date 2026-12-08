"""scratch: the px pairs that step across a triangle's edge on the upper lip at the laugh's still: which two triangles, are they neighbours, how far apart do they stand (rest, posed), are their points' facings one."""
import sys, json, os, struct, numpy as np
sys.dont_write_bytecode = True; sys.path.insert(0, '/tmp/vh/cl/at'); sys.path.insert(0, '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo')
import lip_teeth_row as LT, at_still as A, raster as R, flat_patch_row as FP, upper_lip_row as U
from PIL import Image
pair, tier, work = sys.argv[1:4]; lit = sys.argv[4] if len(sys.argv) > 4 else work + '/lit'; jaw = float(sys.argv[5]) if len(sys.argv) > 5 else None
w = json.load(open('/dev/shm/vh/w.laugh.json')); src = "%s/vince-head.%s.glb" % (pair, tier); g = LT.load(src); pt = A.parts(g)
if jaw is not None: w["shapes"]["jawOpen"] = jaw
raw = open(src, 'rb').read(); jl = struct.unpack_from('<I', raw, 12)[0]; gj = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8; head = [n for n in gj['nodes'] if n.get('name') == 'head'][0]; pr = gj['meshes'][head['mesh']]['primitives'][0]
ac = gj['accessors'][pr['attributes']['NORMAL']]; bv = gj['bufferViews'][ac['bufferView']]; N = np.frombuffer(raw, '<f4', ac['count'] * 3, b0 + bv.get('byteOffset', 0) + ac.get('byteOffset', 0)).reshape(-1, 3).astype(float)
cam = "0,1.25,0.898,-0.827,1.26,0,13.3"; Q = A.lay(g, w["shapes"]); px = A.proj(Q, w["world"], cam); P = g["P"]; tri = g["tri"]; grp = pt["grp"]
c = U.K["cut"]; cut = lambda p: np.asarray(Image.open(p).convert("RGB")).astype(int)[c[1]:c[3], c[0]:c[2]]
Pp = cut("%s/paint/vince_%s_cam_laugh.png" % (work, tier)); r, gg, b = Pp[..., 0], Pp[..., 1], Pp[..., 2]
tint = (b - r > 16) & (b - gg > 8); mag = (r > 150) & (b > 150) & (gg < 110) & ~tint; red = (r - gg > 110) & (r - b > 110) & ~mag; green = (gg - r > 40) & (gg - b > 60); yel = (r > 180) & (gg > 170) & (b < 140); white = (r > 225) & (gg > 205) & (b > 205) & (abs(gg - b) < 12)
skin = (abs(r - U.K["paintSkin"][0]) <= 6) & (abs(gg - U.K["paintSkin"][1]) <= 6) & (abs(b - U.K["paintSkin"][2]) <= 6) & ~(tint | mag | red | green | yel | white)
L = U.lum(cut("%s/vince_%s_cam_laugh.png" % (lit, tier)).astype(float)); Tp = cut("%s/tri/vince_%s_cam_laugh.png" % (work, tier)) > FP.K["colourOver"]; cls = Tp[..., 0] * 4 + Tp[..., 1] * 2 + Tp[..., 2]; lip = skin & (cls > 0) & (cls < 7)
ys, xs = np.nonzero(lip); box = (int(xs.min()) + c[0] - 6, int(ys.min()) + c[1] - 6, int(xs.max()) + c[0] + 7, int(ys.max()) + c[1] + 7); ss = 3; C, TI, Z = R.draw(g, pt, px, box, ss)
def mode(y, x):
    yy = (y + c[1] - box[1]) * ss; xx = (x + c[0] - box[0]) * ss; v = TI[yy:yy + ss, xx:xx + ss].ravel(); v = v[v >= 0]
    return int(np.bincount(v).argmax()) if len(v) else -1
def fn(X, t): a, b_, c_ = X[tri[t]]; n = np.cross(b_ - a, c_ - a); return n / max(np.linalg.norm(n), 1e-12)
ang = lambda a, b_: float(np.degrees(np.arccos(np.clip(a @ b_, -1, 1))))
kinds = {}; rows = []; allp = {}
for ax in (0, 1):
    a = [slice(None)] * 2; b_ = [slice(None)] * 2; a[ax] = slice(0, -1); b_[ax] = slice(1, None); a = tuple(a); b_ = tuple(b_)
    s = lip[a] & lip[b_] & (cls[a] != cls[b_]); st = s & (np.abs(L[a] - L[b_]) > FP.K["stepOverLevels"])
    for y, x in zip(*np.nonzero(s)):
        y2, x2 = (y + 1, x) if ax == 0 else (y, x + 1); t1, t2 = mode(y, x), mode(y2, x2); step = bool(st[y, x])
        if t1 < 0 or t2 < 0 or t1 == t2: k = 'raster does not tell two triangles'
        else:
            g1, g2 = set(grp[tri[t1]].tolist()), set(grp[tri[t2]].tolist()); sh = len(g1 & g2); i1, i2 = set(tri[t1].tolist()), set(tri[t2].tolist())
            ar, ap = ang(fn(P, t1), fn(P, t2)), ang(fn(Q, t1), fn(Q, t2))
            if sh >= 2:
                split = len(i1 & i2) < 2; k = 'neighbours (share an edge)%s, posed %s 20 deg apart' % (', points split at the edge' if split else '', 'over' if ap > 20 else 'within')
            elif sh == 1: k = 'share one point, posed %s 20 deg apart' % ('over' if ap > 20 else 'within')
            else: k = 'not neighbours (one lies over or beside another)'
            rows.append((step, k, t1, t2, ar, ap, abs(L[y, x] - L[y2, x2]), x + c[0], y + c[1]))
        d = allp.setdefault(k, [0, 0]); d[0] += 1; d[1] += int(step)
print(tier, 'upper lip px', int(lip.sum()), 'pairs across a colour edge', sum(v[0] for v in allp.values()), 'that step', sum(v[1] for v in allp.values()))
for k, v in sorted(allp.items(), key=lambda kv: -kv[1][1]): print('  %-70s pairs %5d step %4d share %.3f' % (k, v[0], v[1], v[1] / max(v[0], 1)))
st = [r_ for r_ in rows if r_[0]]; print('stepping pairs told: %d; posed angle between the two: median %.0f, 75%% %.0f; rest angle median %.0f' % (len(st), np.median([r_[5] for r_ in st]), np.percentile([r_[5] for r_ in st], 75), np.median([r_[4] for r_ in st])))
ns = [r_ for r_ in rows if not r_[0]]; print('not stepping pairs told: %d; posed angle median %.0f, 75%% %.0f; rest median %.0f' % (len(ns), np.median([r_[5] for r_ in ns]), np.percentile([r_[5] for r_ in ns], 75), np.median([r_[4] for r_ in ns])))
# the facing the page shades by: rest facing of the points; how far the posed triangle's own facing stands from its points' rest facings (mean)
tp = {}
for r_ in st:
    for t in r_[2:4]: tp[t] = tp.get(t, 0) + 1
dev = [ang(fn(Q, t), N[tri[t]].mean(0) / np.linalg.norm(N[tri[t]].mean(0))) for t in tp]; devr = [ang(fn(P, t), N[tri[t]].mean(0) / np.linalg.norm(N[tri[t]].mean(0))) for t in tp]
print('triangles in stepping pairs: %d; their posed facing stands off their points\' rest facings by median %.0f deg (at rest %.0f)' % (len(tp), np.median(dev), np.median(devr)))
# where: box of stepping pairs
print('box of stepping pairs px:', min(r_[7] for r_ in st), min(r_[8] for r_ in st), max(r_[7] for r_ in st), max(r_[8] for r_ in st))
top = {}
for r_ in st: key = tuple(sorted(r_[2:4])); top.setdefault(key, []).append(r_)
for key, v in sorted(top.items(), key=lambda kv: -len(kv[1]))[:12]:
    t1, t2 = key; print('  tris %5d %5d: %3d stepping px pairs, kind %s, rest %.0f posed %.0f deg, Lum step mean %.0f, at x %d y %d | restN y %s / %s | pts normals spread at shared: %s' % (t1, t2, len(v), v[0][1][:40], v[0][4], v[0][5], np.mean([q[6] for q in v]), v[0][7], v[0][8], np.round(N[tri[t1]][:, 1], 2).tolist(), np.round(N[tri[t2]][:, 1], 2).tolist(), [round(ang(N[i], N[j]), 0) for i in tri[t1] for j in tri[t2] if grp[i] == grp[j] and i != j]))
