#!/usr/bin/env python3
"""px7.py (b5695/WORDS_b5695.md (c), pushed before this tool and before the draw's read): rough VT95r 27ea6640 at the laugh's peak from seat 1's eye at 35 degrees
upright (the still lmB_r35 of the base tree b581e6db): the place where rule (P3s)'s seventh pale px of the 70-degree still, (654, 362), falls.
That px covers x 654..655, y 362..363 of the 70-degree still; times tan 35 / tan 17.5 about (640, 360) it is x 671.09..673.31, y 364.44..366.66 of this still:
the px whose middles lie in it are x 671..672, y 364..366 ("the block"). The window read is 9 x 9 px about (671, 364): x 667..675, y 360..368.
The lay is bar4s.py's own draw at 35 degrees, 8 x 8 cells a px, in the box x 636..707, y 330..399. A read; no bar; (P3s) is not worded again."""
import sys, os, math, numpy as np
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); src = open(f"{D}/../b5675/rough7.py").read(); exec(src[:src.index('print("rough7.py')])
FOV = 35.0; BX = [636, 330, 707, 399]; K2 = math.tan(math.radians(35.0)) / math.tan(math.radians(17.5))
class Seat35:
    def __init__(s):
        bx = s.box = BX; ns = {}
        sys.argv = ["bar4s.py", "x", FILES["rough"], f"{VH}/page_weights.laugh.rough.placed.json", f"{LIT}/shares_cull/laugh.rough.fitted.npz", "asthestill"]
        exec(HEAD, ns); s.K, s.tid = ns["draw"](FOV, S8, bx)[:2]; s.T, s.kind, s.R, s.Z = ns["T"], ns["kind"], ns["R"], ns["Z"]; v, r, u = ns["v"], ns["r"], ns["u"]; t = math.tan(math.radians(FOV / 2))
        s.X = (v @ r / s.Z / (t * 1280 / 720) + 1) / 2 * 1280 * S8 - bx[0] * S8; s.Y = (1 - v @ u / s.Z / t) / 2 * 720 * S8 - bx[1] * S8; s.C, s.ctype = colours(FILES["rough"])
        s.F = np.asarray(Image.open(f"{LIT}/lmB_r35/vince_rough_cam_laugh.png").convert("RGB")).astype(float)[bx[1]:bx[3] + 1, bx[0]:bx[2] + 1]; s.L = s.F @ WL
        s.sh = np.stack([(s.K == k).reshape(s.K.shape[0] // S8, S8, s.K.shape[1] // S8, S8).sum((1, 3)) for k in range(8)], 2)
print(f"px7.py (b5695/WORDS_b5695.md (c)): rough VT95r 27ea6640; the still lmB_r35 (35 degrees, the laugh's peak, the base tree b581e6db); times {K2:.4f} from the 70-degree still; no bar")
a = Seat35(); bx = a.box; FL = flatS(a, S8); linm, mark, ref, nj = p3s(a); N = S8 * S8
own = {k: (int((a.sh[:, :, k] == N).sum()), np.median(a.F[a.sh[:, :, k] == N], 0)) for k in range(8) if (a.sh[:, :, k] == N).sum() >= 5}
print(f"1. the box x {bx[0]}..{bx[2]}, y {bx[1]}..{bx[3]}: px all of one part, and their middle colour in the still: " + "; ".join(f"{KN[k]} {n} px {rgb(q)}" for k, (n, q) in own.items()))
print("2. the window x 667..675, y 360..368: each px's colour in the still (luminance), then its cells of 64 by part; * marks the block x 671..672, y 364..366")
for sy in range(360, 369):
    for sx in range(667, 676):
        y, x = sy - bx[1], sx - bx[0]; inb = 671 <= sx <= 672 and 364 <= sy <= 366
        print(f"   {'*' if inb else ' '}({sx}, {sy}): {rgb(a.F[y, x])} ({a.L[y, x]:.1f}); flat {rgb(FL[y, x])}; " + ", ".join(f"{KN[k]} {int(a.sh[y, x, k])}" for k in range(8) if a.sh[y, x, k]))
print("3. the block's px: triangles under each, their part, rows and stored colours")
for sy in range(364, 367):
    for sx in range(671, 673):
        y, x = sy - bx[1], sx - bx[0]; tr, cnt = np.unique(a.tid[y * S8:y * S8 + S8, x * S8:x * S8 + S8], return_counts=True)
        print(f"   ({sx}, {sy}): " + "; ".join((f"triangle {t} ({KN[a.kind[t]]}, {n_} cells, rows {a.T[t].tolist()}, stored {' '.join(rgb(a.C[i]) for i in a.T[t])})" if t >= 0 else f"no triangle {n_} cells") for t, n_ in zip(tr, cnt)))
W = np.zeros(linm.shape, bool); W[360 - bx[1]:369 - bx[1], 667 - bx[0]:676 - bx[0]] = True; B = np.zeros(linm.shape, bool); B[364 - bx[1]:367 - bx[1], 671 - bx[0]:673 - bx[0]] = True
ys, xs = np.where(mark & W)
print(f"4. by the rule's own factor (luminance 1.5 times or more over the middle of the all-lining px within 3 px, and 6 or more over it; a read, no bar): all-lining px in the box {int(linm.sum())}, in the window {int((linm & W).sum())}, in the block {int((linm & B).sum())}; pale px in the box {int(mark.sum())}, in the window {int((mark & W).sum())}, in the block {int((mark & B).sum())}")
for y, x in zip(ys, xs): print(f"   pale px ({x + bx[0]}, {y + bx[1]}): luminance {a.L[y, x]:.1f}, the middle beside {ref[y, x]:.1f}, {a.L[y, x] / ref[y, x]:.2f} times; lit {rgb(a.F[y, x])}; flat {rgb(FL[y, x])}")
ya, xa = np.where(mark)
if mark.any(): print(f"   all pale px of the box: x {xa.min() + bx[0]}..{xa.max() + bx[0]}, y {ya.min() + bx[1]}..{ya.max() + bx[1]}: " + ", ".join(f"({x + bx[0]}, {y + bx[1]})" for y, x in zip(ya, xa)))
blk = a.F[B]; sur = W & ~B & linm
print(f"5. the block's 6 px: mean {rgb(blk.mean(0))}, luminance {a.L[B].min():.1f}..{a.L[B].max():.1f}; the window's all-lining px off the block ({int(sur.sum())} px): middle colour {rgb(np.median(a.F[sur], 0)) if sur.any() else 'none'}, luminance middle {np.median(a.L[sur]) if sur.any() else float('nan'):.1f}; the block's mean luminance over that middle: {a.L[B].mean() / np.median(a.L[sur]) if sur.any() else float('nan'):.2f} times")
print("6. the same place in the 70-degree still lmB_r70, px (654, 362) and the px about it:")
G = np.asarray(Image.open(f"{LIT}/lmB_r70/vince_rough_cam_laugh.png").convert("RGB")).astype(float)
for sy in range(361, 364): print("   y " + str(sy) + ": " + " | ".join(f"x {sx}: {rgb(G[sy, sx])} ({G[sy, sx] @ WL:.1f})" for sx in range(653, 656)))
# ADDED after the first run (px7.first.out), one addition, pushed before the rerun; nothing above is changed. Why: the picture of this still (pic_px7.py) shows three
# near-black px in the mouth, two of them [0, 0, 0] at the lower teeth; the 70-degree still's same field holds none. This prints what the lay holds under them.
print("7. ADDED: px of the box with luminance under 12 in the still: colour, cells of 64 by part, the triangles under it and their stored colours; then the px about it")
dy, dx = np.where(a.L < 12)
for y, x in zip(dy, dx):
    tr, cnt = np.unique(a.tid[y * S8:y * S8 + S8, x * S8:x * S8 + S8], return_counts=True)
    print(f"   ({x + bx[0]}, {y + bx[1]}): {rgb(a.F[y, x])} ({a.L[y, x]:.1f}); flat {rgb(FL[y, x])}; " + ", ".join(f"{KN[k]} {int(a.sh[y, x, k])}" for k in range(8) if a.sh[y, x, k]) + "; " + "; ".join((f"triangle {t} ({KN[a.kind[t]]}, {n_} cells, rows {a.T[t].tolist()}, stored {' '.join(rgb(a.C[i]) for i in a.T[t])})" if t >= 0 else f"no triangle {n_} cells") for t, n_ in zip(tr, cnt)))
    for yy in range(max(y - 1, 0), min(y + 2, a.L.shape[0])): print("      y " + str(yy + bx[1]) + ": " + " | ".join(f"x {xx + bx[0]}: {rgb(a.F[yy, xx])} " + ",".join(f"{KN[k][:11]} {int(a.sh[yy, xx, k])}" for k in range(8) if a.sh[yy, xx, k]) for xx in range(max(x - 1, 0), min(x + 2, a.L.shape[1]))))
print(f"   px of the box with luminance under 12: {len(dy)}; cells of the box under no triangle: {int((a.tid < 0).sum())}")
