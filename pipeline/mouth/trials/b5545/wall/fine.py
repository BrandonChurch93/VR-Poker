#!/usr/bin/env python3
# fine.py: wallsum.py with ONE thing changed: the close lay is made at 32 x 32 cells a px on still px x 745..765, y 362..392 alone (the lump's place and the 4 px of the made still that turned darker), to see whether a sliver thinner than a quarter px stands through there.
# wallsum.py (B5545 (4), the first trial's test first): a SUM by files, no fit, no draw, no file changed. The carried rough file ad91a0d7 is laid at the
# laugh's peak by bar4s.py's own lay (its camera, its three depths a cell, its names, word for word); then rows of the lining are moved as the fit
# tool's knob `wallsIn` would move them when bound to a shape (toward the lining's middle at rest by mm x the shape's weight in the laid face), and
# bar 4's two counts are read again. The control: no move must give bar4s.out's own line (7.2 px in area on 16 px, 5 half or more; 3 px at the seat).
#   python3 wallsum.py <glb> <page weights json> <asthestill|wide> <shape> <rows,comma>:<mm> [<rows>:<mm> ...]
# The middle used is the mean of the file's lining rows that are not on the lips' loop (the tool's `pp == 5`), read from the file at rest.
import sys, json, math, hashlib, numpy as np
from scipy import ndimage as ndi
sys.path.insert(0, "/dev/shm/mi/vh2")
import mouth_read as M
glb, pw, how, shape = sys.argv[1:5]; d = json.load(open(pw)); g = M.load(glb); h = g["head"]
num = h["node"]["extras"]["partNumbers"]; part = h["part"]; T = h["T"]; behind = np.zeros(len(part), bool); behind[h["node"]["extras"]["skinBehindTheLips"]] = True
skinT = (part[T] == num["skin"]).all(1); behT = behind[T].any(1); p0 = part[T[:, 0]]
kind = np.full(len(T), 7); kind[skinT & ~behT] = 0; kind[skinT & behT] = 1
for nm, k in (("teeth_upper", 2), ("teeth_lower", 3), ("gums", 4), ("tongue", 5), ("mouth_interior", 6)): kind[~skinT & (p0 == num[nm])] = k
mouthRow = np.isin(part[T], [num[n] for n in ("teeth_upper", "teeth_lower", "gums", "tongue", "mouth_interior")]); hasSkin = (part[T] == num["skin"]).any(1); insideT = ~hasSkin & (kind >= 2) & (kind <= 6)
w = dict(d["shapes"])
if how != "asthestill": w.update({"viseme_aa": 1.0, "jawOpen": 0.749})
P0 = M.posed(g, w); Mw = np.array(d["world"], float).reshape(4, 4).T
lin = np.nonzero(part == num["mouth_interior"])[0]; NL = int(sys.argv[sys.argv.index("--loop") + 1]) if "--loop" in sys.argv else 32; mid = h["P"][lin[:len(lin) - NL]].mean(0)
eye = np.array([0, 1.25, 0.898]); aim = np.array([-0.859, 1.23, 0.0]); f = aim - eye; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f)
def lay(P, fov, S, box):
    Pw = P @ Mw[:3, :3].T + Mw[:3, 3]; v = Pw - eye; Z = v @ f
    x0, y0, x1, y1 = box; Hb, Wb = (y1 - y0 + 1) * S, (x1 - x0 + 1) * S; t = math.tan(math.radians(fov) / 2)
    X = (v @ r / Z / (t * 1280 / 720) + 1) / 2 * 1280 * S - x0 * S; Y = (1 - v @ u / Z / t) / 2 * 720 * S - y0 * S
    zf = np.full((Hb, Wb), 1e9); K = np.full((Hb, Wb), -1, np.int8); tid = np.full((Hb, Wb), -1, np.int32); zs = np.full((Hb, Wb), 1e9); zb = np.full((Hb, Wb), 1e9); tx = X[T]; ty = Y[T]
    for ti in np.where((tx.max(1) >= 0) & (tx.min(1) <= Wb) & (ty.max(1) >= 0) & (ty.min(1) <= Hb))[0]:
        a, b, c = T[ti]; xa = max(int(np.floor(tx[ti].min())), 0); xb = min(int(np.ceil(tx[ti].max())), Wb - 1); ya = max(int(np.floor(ty[ti].min())), 0); yb = min(int(np.ceil(ty[ti].max())), Hb - 1)
        if xa > xb or ya > yb: continue
        den = (Y[b] - Y[c]) * (X[a] - X[c]) + (X[c] - X[b]) * (Y[a] - Y[c])
        if abs(den) < 1e-12: continue
        back = den >= 0
        if back and not skinT[ti]: continue
        px, py = np.meshgrid(np.arange(xa, xb + 1) + 0.5, np.arange(ya, yb + 1) + 0.5)
        la = ((Y[b] - Y[c]) * (px - X[c]) + (X[c] - X[b]) * (py - Y[c])) / den; lb = ((Y[c] - Y[a]) * (px - X[c]) + (X[a] - X[c]) * (py - Y[c])) / den; lc = 1 - la - lb
        z = 1.0 / (la / Z[a] + lb / Z[b] + lc / Z[c]); ins = (la >= 0) & (lb >= 0) & (lc >= 0); sl = (slice(ya, yb + 1), slice(xa, xb + 1))
        if back:
            ok = ins & (z < zb[sl]); zb[sl][ok] = z[ok]; continue
        ok = ins & (z < zf[sl]); zf[sl][ok] = z[ok]; K[sl][ok] = kind[ti]; tid[sl][ok] = ti
        if kind[ti] == 0: ok = ins & (z < zs[sl]); zs[sl][ok] = z[ok]
    return K, tid, zf, zs, zb
def read(P, say):
    S = 32; box = (745, 362, 765, 392); K, tid, zf, zs, zb = lay(P, 13.3, S, box); tq = np.where(tid >= 0, tid, 0); piece = (tid >= 0) & insideT[tq]; thr = piece & (zs < 1e8) & (zs - zf <= 0.015); pb = piece & ~thr & (zb < zf)
    c = thr.reshape(thr.shape[0] // S, S, thr.shape[1] // S, S).sum((1, 3)); cb = pb.reshape(c.shape[0], S, c.shape[1], S).sum((1, 3)); tris = np.unique(tid[thr]); dd = (zs[thr] - zf[thr]) * 1000
    K7, tid7, zf7, zs7, zb7 = lay(P, 70, 8, (585, 340, 680, 400)); in7 = (tid7 >= 0) & insideT[np.where(tid7 >= 0, tid7, 0)]; t7 = in7 & (zs7 < 1e8) & (zs7 - zf7 <= 0.015); c7 = t7.reshape(t7.shape[0] // 8, 8, t7.shape[1] // 8, 8).sum((1, 3)); b7 = in7 & ~t7 & (zb7 < zf7)
    lining = int((piece & (K == 6)).sum())
    ys, xs = np.nonzero(c > 0)
    for y, x in zip(ys, xs): print(f"      still px x {box[0] + x}, y {box[1] + y}: {int(c[y, x])} of {S * S} cells through")
    cl = (piece & (K == 6)).reshape(c.shape[0], S, c.shape[1], S).sum((1, 3)); print("      the lining nearest, cells of 1024 a px, rows y 368..386, columns x 750..760:"); [print("      y", box[1] + y, " ".join(f"{int(v):4d}" for v in cl[y, 5:16])) for y in range(6, 25)]
    print(f"{say}: THROUGH close {thr.sum() / (S * S):.1f} px in area on {int((c > 0).sum())} px ({int((c >= S * S / 2).sum())} half or more)" + (f", before the skin by {dd.min():.2f} to {dd.max():.2f} mm, triangles " + "; ".join(f"{int(t)} rows {T[t].tolist()} {int((tid[thr] == t).sum())} cells" for t in tris) if len(tris) else "") + f"; PAST BACK close {pb.sum() / (S * S):.1f} px on {int((cb > 0).sum())} px; at the seat's size THROUGH {t7.sum() / 64:.2f} px in area on {int((c7 > 0).sum())} px ({int((c7 >= 32).sum())} half or more), PAST BACK {b7.sum() / 64:.2f}; the lining nearest close on {lining / (S * S):.1f} px in area", flush=True)
print(f"==== {hashlib.sha256(open(glb, 'rb').read()).hexdigest()[:8]}, {'the laugh as its still lays it' if how == 'asthestill' else 'the widest speech'}; the shape {shape}: its weight in this face {w.get(shape, 0)}; the lining's middle at rest (mm) {np.round(mid * 1000, 1).tolist()} from {len(lin) - NL} rows")
for a in [q for q in sys.argv[5:] if ":" in q]:
    P = P0.copy(); said = []
    for one in a.split("+"):
        rs, mm = one.split(":"); rows = [int(q) for q in rs.split(",")] if rs else []
        for q in rows:
            dv = mid - h["P"][q]; dv /= np.linalg.norm(dv); P[q] += dv * float(mm) * 0.001 * w.get(shape, 0)
        said.append(f"rows {rows} by {float(mm):g} mm")
    read(P, " and ".join(said))
