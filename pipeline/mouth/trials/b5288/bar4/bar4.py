#!/usr/bin/env python3
# bar4.py: the list's item "bar 4 at Vince's widest speech, 16 and 5 px" (b5188/README.md's find 8, on VT90L: on the cheek at the close still's px
# 775..781, 583..588 the hollow's paint blended with the skin's; UNKNOWN there: "whether the hollow stands through the skin there or is seen past the
# skin's fold; a print cannot tell"; UNKNOWN for the files after VT90L). ONE read of that, by files alone (no build, no fit, no draw, no bar, no file
# changed), on the carried film file (e681627e), laid as the page lays the head (mouth_read.posed, the page's own weights and world of the rest's still,
# viseme_aa 1 and jawOpen 0.749 over them, as cellsfilm.sh laid the widest speech) and drawn by part from seat 1's eye:
#   the control: at the seat's 70 degrees, 8 x 8 cells a px, against the shares in hand (shares_cull/wide.film.fitted.npz);
#   the read: at the close view's 13.3 degrees (1280 x 720, 4 x 4 cells a px), three depths a cell: the nearest surface seen from its front (what the page
#   draws: clay_head is one-sided), the nearest SHOWING skin seen from its front, and the nearest skin seen from its BACK (which the page leaves out).
# A cell where a part of the piece is nearest is called
#   THROUGH   if showing skin seen from its front lies behind it within 15 mm (the piece stands outside the skin there), or
#   PAST BACK if skin seen from its back lies before it (the page leaves that skin out, so the piece is seen through the back of a fold), or
#   OPEN      otherwise (seen through the opening).
# The lit colours are read on the close lit still in hand of this same file at the widest speech (lit/vt94c_twin, drawn 3:20 PM MT for sheet 13).
import sys, json, math, numpy as np
from PIL import Image
sys.path.insert(0, "/dev/shm/mi/vh2")
import mouth_read as M
glb = "/dev/shm/mi/v79/VT90Rp/vince-head.film.glb"; d = json.load(open("/dev/shm/mi/vh2/page_weights.rest.film.placed.json")); g = M.load(glb); h = g["head"]
num = h["node"]["extras"]["partNumbers"]; part = h["part"]; T = h["T"]; behind = np.zeros(len(part), bool); behind[h["node"]["extras"]["skinBehindTheLips"]] = True
skinT = (part[T] == num["skin"]).all(1); behT = behind[T].any(1); p0 = part[T[:, 0]]
kind = np.full(len(T), 7); kind[skinT & ~behT] = 0; kind[skinT & behT] = 1
for nm, k in (("teeth_upper", 2), ("teeth_lower", 3), ("gums", 4), ("tongue", 5), ("mouth_interior", 6)): kind[~skinT & (p0 == num[nm])] = k
KN = ["showing skin", "skin behind the lips", "upper teeth", "lower teeth", "gums", "tongue", "lining", "other"]
w = dict(d["shapes"]); w.update({"viseme_aa": 1.0, "jawOpen": 0.749}); P = M.posed(g, w); Mw = np.array(d["world"], float).reshape(4, 4).T; Pw = P @ Mw[:3, :3].T + Mw[:3, 3]
eye = np.array([0, 1.25, 0.898]); aim = np.array([-0.859, 1.23, 0.0]); f = aim - eye; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f)
v = Pw - eye; Z = v @ f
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
# the control
m = np.load("/dev/shm/mi/lit/shares_cull/wide.film.fitted.npz"); sh = m["share"]; bx = [int(q) for q in m["box"]]; K, _, _, _, _ = draw(70, 8, bx)
s0 = np.stack([(K == k).reshape(K.shape[0] // 8, 8, K.shape[1] // 8, 8).sum((1, 3)) for k in range(7)], 2)
old = np.stack([sh[:, :, 1] + sh[:, :, 2], sh[:, :, 3] + sh[:, :, 4] + sh[:, :, 12], sh[:, :, 5], sh[:, :, 6], sh[:, :, 7], sh[:, :, 8], sh[:, :, 9]], 2)
print(f"the control, the widest speech at the seat's 70 degrees, box x {bx[0]}..{bx[2]}, y {bx[1]}..{bx[3]}: px whose share of any of the seven kinds differs from the shares in hand by a cell or more: {int((np.abs(s0 - old) >= 1).any(2).sum())} of {s0.shape[0] * s0.shape[1]}; greatest difference {np.abs(s0 - old).max():.0f} cells of 64")
# the read, close view
S = 4; box = (300, 330, 980, 719); K, tid, zf, zs, zb = draw(13.3, S, box); x0, y0 = box[0], box[1]
piece = K >= 2; thr = piece & (zs < 1e8) & (zs - zf <= 0.015); pb = piece & ~thr & (zb < zf); op = piece & ~thr & ~pb
def px(mask): return mask.reshape(mask.shape[0] // S, S, mask.shape[1] // S, S).sum((1, 3))
print(f"the close view (13.3 degrees), still px x {box[0]}..{box[2]}, y {box[1]}..{box[3]}, 16 cells a px. Cells where a part of the piece is nearest, in px of area: {piece.sum() / 16:.1f}: " + "; ".join(f"{KN[k]} {(K == k).sum() / 16:.1f}" for k in range(2, 7)))
for nm, mk in (("THROUGH (showing skin seen from its front lies behind within 15 mm)", thr), ("PAST BACK (skin seen from its back lies before it)", pb), ("OPEN", op)):
    c = px(mk); ys, xs = np.where(c > 0)
    print(f"   {nm}: {mk.sum() / 16:.1f} px in area on {len(ys)} px of the still ({int((c >= 8).sum())} px half or more)" + (f", x {x0 + xs.min()}..{x0 + xs.max()}, y {y0 + ys.min()}..{y0 + ys.max()}; by part: " + "; ".join(f"{KN[k]} {(mk & (K == k)).sum() / 16:.1f}" for k in range(2, 7) if (mk & (K == k)).any()) if len(ys) else ""))
    if mk.any() and nm.startswith("THROUGH"): dd = (zs[mk] - zf[mk]) * 1000; print(f"      the piece stands before the skin there by {dd.min():.2f} to {dd.max():.2f} mm, middle {np.median(dd):.2f}")
    if mk.any() and nm.startswith("PAST"): dd = (zf[mk] - zb[mk]) * 1000; print(f"      the skin's back lies before the piece there by {dd.min():.2f} to {dd.max():.2f} mm, middle {np.median(dd):.2f}")
# lumps of THROUGH and PAST BACK px (a px with any such cell), each with its place, its rows and the lit still's colour there
from scipy import ndimage as ndi
lit = np.asarray(Image.open("/dev/shm/mi/lit/vt94c_twin/vince_film_cam_aaWidest.png").convert("RGB")).astype(float); R = h["P"] * 1000; Wl = np.array([0.2126, 0.7152, 0.0722])
for nm, mk in (("THROUGH", thr), ("PAST BACK", pb)):
    c = px(mk); lab, n = ndi.label(c > 0, structure=np.ones((3, 3))); print(f"== {nm}: {n} lumps of px (joined by side or corner), largest first")
    order = sorted(range(1, n + 1), key=lambda k: -c[lab == k].sum())
    for k in order[:12]:
        ys, xs = np.where(lab == k); cm = np.repeat(np.repeat(lab == k, S, 0), S, 1) & mk; rows = np.unique(T[tid[cm]]); kk = K[cm]; L = lit[ys + y0, xs + x0]
        ring = np.zeros(c.shape, bool); ring[max(ys.min() - 2, 0):ys.max() + 3, max(xs.min() - 2, 0):xs.max() + 3] = True; ring &= (c == 0) & (px(K == 0) >= 12); Lr = lit[np.where(ring)[0] + y0, np.where(ring)[1] + x0]
        print(f"   {c[lab == k].sum() / 16:.1f} px in area on {len(ys)} px, x {x0 + xs.min()}..{x0 + xs.max()}, y {y0 + ys.min()}..{y0 + ys.max()}; parts: " + ", ".join(f"{KN[q]} {(kk == q).sum() / 16:.1f}" for q in range(2, 7) if (kk == q).any()) + f"; rows {rows.min()}..{rows.max()} ({len(rows)}), rest x {R[rows, 0].min():+.1f}..{R[rows, 0].max():+.1f}, y {R[rows, 1].min():+.1f}..{R[rows, 1].max():+.1f}, z {R[rows, 2].min():+.1f}..{R[rows, 2].max():+.1f} mm; the lit still there: middle colour ({', '.join(str(int(q)) for q in np.median(L, 0))}), luma {np.median(L @ Wl):.1f}" + (f"; the showing skin's px within 2 px round it ({len(Lr)}): ({', '.join(str(int(q)) for q in np.median(Lr, 0))}), luma {np.median(Lr @ Wl):.1f}" if len(Lr) else ""))
    if n > 12: print(f"   ... {n - 12} smaller lumps, together {sum(c[lab == k].sum() for k in order[12:]) / 16:.1f} px in area")
# the same at the seat's own size (70 degrees, 8 x 8 cells a px), the shares' box
K7, _, zf7, zs7, zb7 = draw(70, 8, bx); t7 = (K7 >= 2) & (zs7 < 1e8) & (zs7 - zf7 <= 0.015); c7 = t7.reshape(t7.shape[0] // 8, 8, t7.shape[1] // 8, 8).sum((1, 3)); ys, xs = np.where(c7 > 0)
print(f"== at the seat's own size (70 degrees), box x {bx[0]}..{bx[2]}, y {bx[1]}..{bx[3]}: THROUGH {t7.sum() / 64:.2f} px in area on {len(ys)} px of the still ({int((c7 >= 32).sum())} px half or more)" + (f", x {bx[0] + xs.min()}..{bx[0] + xs.max()}, y {bx[1] + ys.min()}..{bx[1] + ys.max()}; the px's greatest share {c7.max()} cells of 64" if len(ys) else "") + f"; PAST BACK {((K7 >= 2) & ~t7 & (zb7 < zf7)).sum() / 64:.2f} px in area")
print("The old find's own px (b5188: 775..781, 583..588 and 658..659, 562..564) are px of other stills (seat6 and its 26.3 degree twin, aimed at the mouth, VT90L); they are not carried into this draw, which is seat 1's own aim; the read is over the whole box round the mouth instead.")
np.savez_compressed("/dev/shm/mi/bar4/bar4.npz", K=K, thr=thr, pb=pb, box=np.array(box))
