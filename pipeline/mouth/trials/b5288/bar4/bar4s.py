#!/usr/bin/env python3
# bar4r.py: bar4.py's read (bar 4 at Vince's widest speech: does a part of the mouth's inside stand THROUGH the showing skin, or is it seen PAST the BACK
# of a fold) on the files bar4.py left NOT DONE. By files alone: no build, no fit, no draw, no bar, no file changed.
#   python3 bar4r.py <label> <head glb> <page weights json of the rest's still> <shares in hand .npz, for the control>   (once a file, one after another)
#   a fifth word 'asthestill' lays the page weights' own face with nothing over it (the laugh's peak from the laugh's own still's weights).
# The lay, the camera, the three depths a cell and the three names are bar4.py's, word for word; no lit still is read here.
# bar4s.py (5:28 PM MT): bar4r.py with ONE name mended. bar4r.py counted as "a part of the mouth's inside" every nearest cell that was not all-skin:
# also hair, brow, and the SEAM (a triangle that holds a skin row and a row of a mouth's part, where the lips' skin is joined to the piece). Here the
# mouth's inside = a triangle with no skin row whose first row is of the five parts; the seam is counted on a line of its own; hair, brow and the rest
# are left out. The control is bar4r.py's, untouched.
import sys, json, math, hashlib, numpy as np
from scipy import ndimage as ndi
sys.path.insert(0, "/dev/shm/mi/vh2")
import mouth_read as M
label, glb, pw, npz = sys.argv[1:5]; d = json.load(open(pw)); g = M.load(glb); h = g["head"]
num = h["node"]["extras"]["partNumbers"]; part = h["part"]; T = h["T"]; behind = np.zeros(len(part), bool); behind[h["node"]["extras"]["skinBehindTheLips"]] = True
skinT = (part[T] == num["skin"]).all(1); behT = behind[T].any(1); p0 = part[T[:, 0]]
kind = np.full(len(T), 7); kind[skinT & ~behT] = 0; kind[skinT & behT] = 1
for nm, k in (("teeth_upper", 2), ("teeth_lower", 3), ("gums", 4), ("tongue", 5), ("mouth_interior", 6)): kind[~skinT & (p0 == num[nm])] = k
mouthRow = np.isin(part[T], [num[n] for n in ("teeth_upper", "teeth_lower", "gums", "tongue", "mouth_interior")]); hasSkin = (part[T] == num["skin"]).any(1); seamT = hasSkin & mouthRow.any(1); insideT = ~hasSkin & (kind >= 2) & (kind <= 6)
KN = ["showing skin", "skin behind the lips", "upper teeth", "lower teeth", "gums", "tongue", "lining", "other"]
w = dict(d["shapes"])
if len(sys.argv) < 6 or sys.argv[5] != "asthestill": w.update({"viseme_aa": 1.0, "jawOpen": 0.749})
P = M.posed(g, w); Mw = np.array(d["world"], float).reshape(4, 4).T; Pw = P @ Mw[:3, :3].T + Mw[:3, 3]
eye = np.array([0, 1.25, 0.898]); aim = np.array([-0.859, 1.23, 0.0]); f = aim - eye; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f)
v = Pw - eye; Z = v @ f; R = h["P"] * 1000
def draw(fov, S, box):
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
print(f"==== {label}: sha256 {hashlib.sha256(open(glb, 'rb').read()).hexdigest()[:8]}, {len(part)} rows, {len(T)} triangles")
print(f"   triangles: the mouth's inside (no skin row) {int(insideT.sum())}; the seam (a skin row and a row of a mouth's part) {int(seamT.sum())}, of which bar4r.py named {int((seamT & (kind >= 2) & (kind <= 6)).sum())} by their first row as a part of the inside and {int((seamT & (kind == 7)).sum())} as other; hair, brow and the rest {int((~skinT & ~insideT & ~seamT).sum())}")
m = np.load(npz); sh = m["share"]; bx = [int(q) for q in m["box"]]; K7, tid7, zf7, zs7, zb7 = draw(70, 8, bx)
s0 = np.stack([(K7 == k).reshape(K7.shape[0] // 8, 8, K7.shape[1] // 8, 8).sum((1, 3)) for k in range(7)], 2)
old = np.stack([sh[:, :, 1] + sh[:, :, 2], sh[:, :, 3] + sh[:, :, 4] + sh[:, :, 12], sh[:, :, 5], sh[:, :, 6], sh[:, :, 7], sh[:, :, 8], sh[:, :, 9]], 2)
print(f"   the control, the seat's 70 degrees, box x {bx[0]}..{bx[2]}, y {bx[1]}..{bx[3]}: px that differ from the shares in hand by a cell or more: {int((np.abs(s0 - old) >= 1).any(2).sum())} of {s0.shape[0] * s0.shape[1]}; greatest difference {np.abs(s0 - old).max():.0f} cells of 64")
S = 4; box = (300, 330, 980, 719); K, tid, zf, zs, zb = draw(13.3, S, box); x0, y0 = box[0], box[1]
tq = np.where(tid >= 0, tid, 0); piece = (tid >= 0) & insideT[tq]; seam = (tid >= 0) & seamT[tq]; thr = piece & (zs < 1e8) & (zs - zf <= 0.015); pb = piece & ~thr & (zb < zf); sthr = seam & (zs < 1e8) & (zs - zf <= 0.015); spb = seam & ~sthr & (zb < zf)
def px(mask): return mask.reshape(mask.shape[0] // S, S, mask.shape[1] // S, S).sum((1, 3))
print(f"   close view (13.3 degrees), still px x {box[0]}..{box[2]}, y {box[1]}..{box[3]}: a part of the mouth's inside nearest on {piece.sum() / 16:.1f} px in area: " + "; ".join(f"{KN[k]} {(piece & (K == k)).sum() / 16:.1f}" for k in range(2, 7)) + f"; the seam nearest on {seam.sum() / 16:.1f} px in area")
for nm, mk, za, zc in (("THROUGH", thr, zs, zf), ("PAST BACK", pb, zf, zb), ("THE SEAM nearest, with showing skin behind it within 15 mm (not counted as through: it is the join)", sthr, zs, zf), ("THE SEAM seen past a fold's back", spb, zf, zb)):
    c = px(mk); lab, n = ndi.label(c > 0, structure=np.ones((3, 3)))
    print(f"   {nm}: {mk.sum() / 16:.1f} px in area on {int((c > 0).sum())} px of the still ({int((c >= 8).sum())} px half or more), in {n} lumps" + (f"; by part: " + "; ".join(f"{KN[k]} {(mk & (K == k)).sum() / 16:.1f}" for k in range(2, 7) if (mk & (K == k)).any()) if n else ""))
    for k in sorted(range(1, n + 1), key=lambda q: -c[lab == q].sum())[:8]:
        ys, xs = np.where(lab == k); cm = np.repeat(np.repeat(lab == k, S, 0), S, 1) & mk; rows = np.unique(T[tid[cm]]); dd = (za[cm] - zc[cm]) * 1000
        print(f"      {c[lab == k].sum() / 16:.1f} px in area on {len(ys)} px ({int((c[lab == k] >= 8).sum())} half or more), x {x0 + xs.min()}..{x0 + xs.max()}, y {y0 + ys.min()}..{y0 + ys.max()}; " + ", ".join(f"{KN[q]} {(K[cm] == q).sum() / 16:.1f}" for q in range(2, 7) if (K[cm] == q).any()) + f"; {'behind the skins back' if 'back' in nm.lower() else 'before the skin'} by {dd.min():.2f} to {dd.max():.2f} mm, middle {np.median(dd):.2f}; rows {rows.min()}..{rows.max()} ({len(rows)}), rest x {R[rows, 0].min():+.1f}..{R[rows, 0].max():+.1f}, y {R[rows, 1].min():+.1f}..{R[rows, 1].max():+.1f}, z {R[rows, 2].min():+.1f}..{R[rows, 2].max():+.1f} mm")
    if n > 8: print(f"      ... {n - 8} smaller lumps")
in7 = (tid7 >= 0) & insideT[np.where(tid7 >= 0, tid7, 0)]; t7 = in7 & (zs7 < 1e8) & (zs7 - zf7 <= 0.015); c7 = t7.reshape(t7.shape[0] // 8, 8, t7.shape[1] // 8, 8).sum((1, 3)); b7 = in7 & ~t7 & (zb7 < zf7); cb = b7.reshape(c7.shape[0], 8, c7.shape[1], 8).sum((1, 3))
print(f"   at the seat's own size (70 degrees), the control's box: THROUGH {t7.sum() / 64:.2f} px in area on {int((c7 > 0).sum())} px ({int((c7 >= 32).sum())} half or more; the greatest share {c7.max()} of 64); PAST BACK {b7.sum() / 64:.2f} px in area on {int((cb > 0).sum())} px ({int((cb >= 32).sum())} half or more; the greatest share {cb.max()} of 64)")
