#!/usr/bin/env python3
"""pale3.py (b5700/WORDS_2b.md, pushed before the draw): the read of the lead's B5710 (1): the first still lmB_r70 and the one draw k2_r70t (the aim turned one
whole px, to (-0.860745, 1.23, 0.001673)). It uses pale2.py's own lay, its rule for pale and its fine lay (pale2.py's lines up to its list of stills, run as they
are), with the camera turned for the new still. A read; no bar; no file is changed."""
import sys, os, math, numpy as np
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); src = open(f"{D}/pale2.py").read(); exec(src[:src.index("STILLS = (")])
EYE = np.array([0.0, 1.25, 0.898]); AIM0 = np.array([-0.859, 1.23, 0.0]); AIM1 = np.array([-0.860745, 1.23, 0.001673]); t = T35
def cam(aim):
    f = aim - EYE; f = f / np.linalg.norm(f); rr = np.cross(f, [0.0, 1.0, 0.0]); rr = rr / np.linalg.norm(rr); return f, rr, np.cross(rr, f)
f0, r0, u0 = cam(AIM0); Zc = v @ f0; print("pale3.py (b5700/WORDS_2b.md): VT95r 27ea6640, rough, the laugh's peak, seat 1's eye, 70 degrees, 1280 x 720; the base tree b581e6db; no bar")
print(f"the first camera worked here against the lay's own: right {np.abs(r0 - r).max():.2e}, up {np.abs(u0 - u).max():.2e}, depth {np.abs(Zc - Z).max():.2e} (all should be about 0)")
X0, Y0 = screen(70.0, 1.0); f1, r1, u1 = cam(AIM1); Z0 = Z; Z1 = v @ f1; X1 = (v @ r1 / Z1 / (t * 1280 / 720) + 1) / 2 * 1280; Y1 = (1 - v @ u1 / Z1 / t) / 2 * 720
x0, y0, x1, y1 = 596, 350, 667, 382; W, H = x1 - x0 + 1, y1 - y0 + 1; inb = (X0 >= 596) & (X0 <= 667) & (Y0 >= 350) & (Y0 <= 383); mm_px = 2 * t * float(np.median(Z0[inb])) / 720 * 1000
ex = np.abs(X1 - X0 - 1)[inb].max(); ey = np.abs(Y1 - Y0)[inb].max(); print(f"a. the turn by the lay: {int(inb.sum())} rows of the head lie in the box; their place by the turned camera less the first's, less (1, 0): the greatest {ex:.4f} px across, {ey:.4f} px down; a px there is {mm_px:.2f} mm broad, so the greatest is {max(ex, ey) * mm_px:.4f} mm")
A = np.asarray(Image.open(f"{LIT}/lmB_r70/vince_rough_cam_laugh.png").convert("RGB")).astype(float); pB = f"{LIT}/k2_r70t/vince_rough_cam_laugh.png"
if not os.path.exists(pB): print("k2_r70t: NOT DRAWN (no still)"); sys.exit(0)
B = np.asarray(Image.open(pB).convert("RGB")).astype(float); assert A.shape == B.shape == (720, 1280, 3)
dd = np.abs(B[350:383, 597:668] - A[350:383, 596:667]).max(2); print(f"b. the turn by the stills: the box x 596..666, y 350..382 of the first still against the new one read one px to the right: of {dd.size} px, differ at all {int((dd > 0).sum())}, by over 2 {int((dd > 2).sum())}, by over 8 {int((dd > 8).sum())}; the greatest step {int(dd.max())}")
du = np.abs(B[350:383, 596:667] - A[350:383, 596:667]).max(2); print(f"   for the size of it, the new still NOT moved against the first, the same box: differ at all {int((du > 0).sum())}, by over 2 {int((du > 2).sum())}, by over 8 {int((du > 8).sum())}; the greatest step {int(du.max())}")
nb = [(dy, dx) for dy in (-1, 0, 1) for dx in (-1, 0, 1) if (dy, dx) != (0, 0)]; st = [int(np.abs(B[362 + dy, 655 + dx] - A[362 + dy, 654 + dx]).max()) for dy, dx in nb]
print(f"   the 8 neighbours of (654, 362) in the first against the 8 of (655, 362) in the new, the greatest step of a channel, each: {st}; " + ("ALL within 8: the turn laid the same picture there" if max(st) <= 8 else "ONE OR MORE OVER 8: the turn did not lay the same picture there; no reading is told"))
for y in (361, 362, 363): print(f"      first y {y}: " + " | ".join(rgb(A[y, x]) for x in (653, 654, 655)) + "      new: " + " | ".join(rgb(B[y, x]) for x in (654, 655, 656)))
def read(lab, im, X, Y, Zq, cx, px):
    global Z
    Z = Zq; F = im[y0:y1 + 1, x0:x1 + 1]; L = F @ WL; tid, zf = lay(X, Y, x0, y0, W, H, CELLS); K = np.where(tid >= 0, kind[np.where(tid >= 0, tid, 0)], -1); sh = np.stack([(K == q).sum(0) for q in range(8)], 2)
    linm = sh[:, :, 6] == 64; pale = np.zeros(linm.shape, bool); ref = np.zeros(linm.shape); nj = 0
    for y, x in zip(*np.where(linm)):
        ya, yb, xa, xb = max(y - 3, 0), min(y + 4, H), max(x - 3, 0), min(x + 4, W); mk = linm[ya:yb, xa:xb]
        if mk.sum() < 5: nj += 1; continue
        ref[y, x] = np.median(L[ya:yb, xa:xb][mk]); pale[y, x] = L[y, x] >= 1.5 * ref[y, x] and L[y, x] - ref[y, x] >= 6
    inc = [(y, x) for y, x in zip(*np.where(pale)) if cx <= x + x0 <= cx + 14 and 356 <= y + y0 <= 370]
    print(f"c. {lab}: all-lining px in the box {int(linm.sum())} (not judged {nj}); pale by (P3s)'s words in the box {int(pale.sum())}; in the corner (x {cx}..{cx + 14}, y 356..370): {len(inc)}" + "".join(f"\n      ({x + x0}, {y + y0}) {rgb(F[y, x])} luminance {L[y, x]:.1f}, the middle beside {ref[y, x]:.1f}, {L[y, x] / ref[y, x]:.2f} times" for y, x in inc[:8]))
    iy, ix = 362 - y0, px - x0; print(f"   the px ({px}, 362): {rgb(F[iy, ix])}, luminance {L[iy, ix]:.1f}, lining {int(sh[iy, ix, 6])} of 64 cells, the middle beside {ref[iy, ix]:.1f}: " + ("PALE: THERE" if pale[iy, ix] else "NOT PALE"))
    for y in range(iy - 1, iy + 2): print(f"         y {y + y0}: " + " | ".join(f"{rgb(F[y, x])} {'lining' if sh[y, x, 6] == 64 else ','.join(f'{KN[q][:9]} {int(sh[y, x, q])}' for q in range(8) if sh[y, x, q])}" for x in range(ix - 1, ix + 2)))
    print("d. the fine lay:"); fine(lab, X, Y, px, 362); return bool(pale[iy, ix]), len(inc)
pa, na = read("lmB_r70 (the first still, the first camera)", A, X0, Y0, Z0, 648, 654); pb, nb_ = read("k2_r70t (the new still, the turned camera)", B, X1, Y1, Z1, 649, 655)
print("THE ANSWER by WORDS_2b.md: " + ("no reading is told (the turn's check b): UNKNOWN" if max(st) > 8 else "PALE at (655, 362): the pale px goes with the rays, not with the screen's place; it does not tell (i) from (ii); cause UNKNOWN between them" if pb else "DARK at (655, 362) and no pale px in the carried corner: the pale px does not go with the head's points; what is left goes by the screen's place or the card's rounding there: UNKNOWN which" if nb_ == 0 else "PALE elsewhere in the carried corner and not at (655, 362): no reading is told; UNKNOWN"))
print("pale3.py: done")
