#!/usr/bin/env python3
# px_b7035.py (B7035 (2) and (3); WORDS23_b7035.md pushed first; pushed before it runs). By file, no page, no lay: it reads b6374's kept
# stills (the paths in /dev/shm/mi/b6374/draw/print.json) with read_b6374.py's own rule and prints rows (R1) to (R4). It names no cause.
import json, sys
import numpy as np
from PIL import Image
from scipy import ndimage
d = json.load(open("/dev/shm/mi/b6374/draw/print.json"))
ld = lambda f: np.asarray(Image.open(f).convert("RGB")).astype(int); gm = lambda M: np.minimum(M[..., 1] - M[..., 0], M[..., 1] - M[..., 2])
row = lambda name, ok, fore, came: print(f"({name}) {'HELD' if ok else 'FELL'} | forecast: {fore} | came: {came}")
FIVE = {"c2_seat_r20": [(504, 545)], "c3_seat_l20": [(497, 527), (502, 562), (528, 556)], "c4_draws_seat": [(540, 566)]}   # the 5 px b6428 found behind skin by the lay
blkN, apN, r2, r3a, r3b, dist19, dist5, byd = {}, {}, [], [], [], [], [], {}
for c in d["cells"][:4]:
    key = c["key"]; A = ld(c["plain"]); H, W = A.shape[:2]; L = 0.299 * A[..., 0] + 0.587 * A[..., 1] + 0.114 * A[..., 2]; own = np.zeros((H, W), int); B = {}; passes = {}
    names = {int(k): c["parts"][k]["name"] for k in c["parts"]}; names[0] = "no part"
    for k in sorted(c["parts"]):
        B[int(k)] = ld(c["parts"][k]["file"]); rule = (gm(B[int(k)]) >= 40) & ~(gm(A) >= 40); passes[int(k)] = rule; own[rule & (own == 0)] = int(k)
    U = own > 0; lab, n = ndimage.label(U, structure=np.ones((3, 3), int)); size = ndimage.sum(U, lab, range(1, n + 1)); big = int(np.argmax(size)) + 1; O = lab == big
    ys, xs = np.where(O); x0, x1, y0, y1 = int(xs.min()), int(xs.max()) + 1, int(ys.min()), int(ys.max()) + 1
    box = np.zeros((H, W), bool); box[max(y0 - 4, 0):min(y1 + 4, H), max(x0 - 4, 0):min(x1 + 4, W)] = True; blk = (A == 0).all(axis=2) & box; ky, kx = np.where(blk); blkN[key] = int(blk.sum())
    lin = own == 5; mx = A.max(axis=2)[lin]; ll = L[lin]
    print(f"==== {key} | {c['what']} | the opening {int(size[big - 1])} px, x {x0}..{x1 - 1}, y {y0}..{y1 - 1} | px of [0, 0, 0] in its box grown 4 px: {blkN[key]}; in the whole still: {int((A == 0).all(axis=2).sum())}")
    print(f"   the lining's px by the paint: {int(lin.sum())}; under luma 12: {int((ll < 12).sum())}; by greatest channel 0 to 8: {[int((mx == v).sum()) for v in range(9)]}; the lining's luma: least {ll.min():.1f}, middle {np.median(ll):.1f}, greatest {ll.max():.1f}")
    r3b.append((key, int((ll < 12).sum()), int(lin.sum())))
    for y, x in zip(ky, kx):
        ps = [k for k in passes if passes[k][y, x]]; r2.append(ps == [5]); nb = [(x + dx, y + dy) for dy in (-1, 0, 1) for dx in (-1, 0, 1) if (dx, dy) != (0, 0)]
        dark = sum(1 for (a, b) in nb if own[b, a] == 5 and L[b, a] < 12); r3a.append(dark >= 1)
        print(f"   ({x}, {y}) plain {A[y, x].tolist()} | passes the rule in the stills of: {[names[k] for k in ps]} | in the five painted stills: {[B[k][y, x].tolist() for k in sorted(B)]} | in the opening: {bool(O[y, x])}; from the box's left end {x - x0} px, right end {x1 - 1 - x}, top {y - y0}, foot {y1 - 1 - y}")
        print(f"      the eight about it (place, colour, part, luma): " + "; ".join(f"({a}, {b}) {A[b, a].tolist()} {names[own[b, a]]} {L[b, a]:.1f}" for (a, b) in nb) + f" | of them the lining's under luma 12: {dark}; of [0, 0, 0]: {sum(1 for (a, b) in nb if (A[b, a] == 0).all())}")
    # (3)
    apart = U & ~O; ay, ax = np.where(apart); apN[key] = int(apart.sum()); oy, ox = np.where(O); five = FIVE.get(key, [])
    print(f"   px of parts 1 to 5 apart from the opening: {apN[key]}")
    ds = []
    for y, x in zip(ay, ax):
        dd = int(np.maximum(np.abs(ox - x), np.abs(oy - y)).min()); is5 = (int(x), int(y)) in five; ds.append((dd, is5)); (dist5 if is5 else dist19).append(dd)
        print(f"      ({x}, {y}) {names[own[y, x]]}, plain {A[y, x].tolist()}: {dd} px from the opening{' | one of the 5 behind skin by the lay (b6428)' if is5 else ''}")
    byd[key] = {dv: (sum(1 for dd, i in ds if dd > dv and not i), sum(1 for dd, i in ds if dd > dv and i)) for dv in range(1, 9)}
    print(f"   if apart meant farther than d px from the opening, d 1 to 8: px counted (of the rule's edge, of the 5): {[byd[key][dv] for dv in range(1, 9)]}")
K = [c["key"] for c in d["cells"][:4]]
row("R1", [blkN[k] for k in K] == [2, 10, 1, 1] and [apN[k] for k in K] == [0, 9, 12, 3], "[0, 0, 0] c1 2, c2 10, c3 1, c4 1; apart c1 0, c2 9, c3 12, c4 3", f"[0, 0, 0] {[blkN[k] for k in K]}; apart {[apN[k] for k in K]}")
row("R2", sum(r2) == 14 and len(r2) == 14, "each of the 14 px passes the rule in the lining's still alone: 14 of 14", f"{sum(r2)} of {len(r2)}")
row("R3", all(r3a) and all(2 * a >= b for _, a, b in r3b), "each of the 14 has a px of the lining under luma 12 among its eight; in each cell half or more of the lining's px lie under luma 12", f"{sum(r3a)} of {len(r3a)}; the lining's px under luma 12 by cell: {[(k, a, b) for k, a, b in r3b]}")
tot = {dv: (sum(byd[k][dv][0] for k in K), sum(byd[k][dv][1] for k in K)) for dv in range(1, 9)}; clean = [dv for dv in tot if tot[dv] == (0, len(dist5))]
row("R4", len(dist19) == 19 and all(2 <= v <= 6 for v in dist19) and not clean, "each of the 19 lies 2 to 6 px from the opening; no d from 1 to 8 leaves out the 19 and keeps all 5", f"the 19's distances {sorted(dist19)} ({len(dist19)} px); the 5's {sorted(dist5)} ({len(dist5)} px); counted at d 1 to 8 (edge, the 5): {[tot[dv] for dv in range(1, 9)]}; d that leave out the 19 and keep the 5: {clean}")
