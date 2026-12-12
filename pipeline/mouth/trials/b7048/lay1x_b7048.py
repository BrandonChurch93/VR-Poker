#!/usr/bin/env python3
# lay1x_b7048.py (B7048 (1); WORDS_b7048.md pushed first; pushed before it runs; runs once). By file, no page.
# b6428's lay again, with each cell covered at its place (x, y) and each face's depth taken from its plane at (1 - x, y) within the px.
import sys, os, time, numpy as np
tA = time.time(); T7 = "/home/user/workspace/VR-Poker/pipeline/mouth/trials"; O7 = "/dev/shm/mi/b7048"; os.makedirs(O7, exist_ok=True)
s7 = open(f"{T7}/b6428/apart_b6428.py").read(); s7 = s7[:s7.index("Pw = placed(rho); red = 0")]; assert 'O = "/dev/shm/mi/b6428"' in s7; s7 = s7.replace('O = "/dev/shm/mi/b6428"', f'O = "{O7}"')
exec(s7)  # the head, the stills, placed, project, raster, cells, the lean's fit (prints b6428's first two lines again)
def raster1x(X, Y, Z, S, box, mirror):
    x0, y0, x1, y1 = box; Hb, Wb = (y1 - y0 + 1) * S, (x1 - x0 + 1) * S; X = X * S - x0 * S; Y = Y * S - y0 * S; zf = np.full((Hb, Wb), 1e9); tid = np.full((Hb, Wb), -1, np.int32); zP = np.full((6, Hb, Wb), 1e9); tx = X[T]; ty = Y[T]; bad = 0
    for ti in np.where((tx.max(1) >= 0) & (tx.min(1) <= Wb) & (ty.max(1) >= 0) & (ty.min(1) <= Hb) & (Z[T].min(1) > 0.05))[0]:
        a, b, c = T[ti]; xa = max(int(np.floor(tx[ti].min())), 0); xb = min(int(np.ceil(tx[ti].max())), Wb - 1); ya = max(int(np.floor(ty[ti].min())), 0); yb = min(int(np.ceil(ty[ti].max())), Hb - 1)
        if xa > xb or ya > yb: continue
        den = (Y[b] - Y[c]) * (X[a] - X[c]) + (X[c] - X[b]) * (Y[a] - Y[c])
        if abs(den) < 1e-12 or den >= 0: continue
        px, py = np.meshgrid(np.arange(xa, xb + 1) + 0.5, np.arange(ya, yb + 1) + 0.5)
        la = ((Y[b] - Y[c]) * (px - X[c]) + (X[c] - X[b]) * (py - Y[c])) / den; lb = ((Y[c] - Y[a]) * (px - X[c]) + (X[a] - X[c]) * (py - Y[c])) / den; lc = 1 - la - lb
        ins = (la >= 0) & (lb >= 0) & (lc >= 0); sl = (slice(ya, yb + 1), slice(xa, xb + 1))
        if mirror:
            qx = S * (2 * np.floor(px / S) + 1) - px  # the same px, x mirrored across it
            la2 = ((Y[b] - Y[c]) * (qx - X[c]) + (X[c] - X[b]) * (py - Y[c])) / den; lb2 = ((Y[c] - Y[a]) * (qx - X[c]) + (X[a] - X[c]) * (py - Y[c])) / den; lc2 = 1 - la2 - lb2
            inv = la2 / Z[a] + lb2 / Z[b] + lc2 / Z[c]; good = inv > 1e-9; bad += int((ins & ~good).sum()); z = np.where(good, 1.0 / np.where(good, inv, 1.0), 1e9)
        else:
            z = 1.0 / (la / Z[a] + lb / Z[b] + lc / Z[c])
        ok = ins & (z < zf[sl]); zf[sl][ok] = z[ok]; tid[sl][ok] = ti; p = tp[ti]
        if 1 <= p <= 5: ok = ins & (z < zP[p][sl]); zP[p][sl][ok] = z[ok]
    return zf, tid, zP, bad
Pw = placed(rho); x0, y0 = BOX[0], BOX[1]; lines = []; ctl = {}; KEYS = ("c2_seat_r20", "c3_seat_l20", "c4_draws_seat")
for key in KEYS:
    c, pl, pm = stills[key]; X, Y, Z = project(Pw, np.array(c["eye"], float), c["fovDegrees"])
    zf0, tid0, zP0 = raster(X, Y, Z, 8, BOX); zfa, tida, zPa, bada = raster1x(X, Y, Z, 8, BOX, False); zfb, tidb, zPb, badb = raster1x(X, Y, Z, 8, BOX, True)
    kind = lambda tid: cells(np.where(tid >= 0, tp[np.maximum(tid, 0)], -1), 8); near0 = kind(tid0); near1 = kind(tidb); ctl[key] = int((tid0 != tida).sum())
    dz = np.abs(zfb - zf0)[(tid0 >= 0) & (tidb >= 0)] * 1000
    print(f"==== {key} | the control: cells of the box whose nearest face differs between b6428's lay and my copy unmirrored: {ctl[key]} of {tid0.size} | with 1 - x: cells whose nearest face changed {int((tid0 != tidb).sum())}, whose nearest part changed {int((near0 != near1).sum())}; the nearest depth moved by {np.median(dz):.3f} mm in the middle, {dz.max():.2f} at the most; cells where a covering face's plane gave no depth in front of the eye: {badb}")
    anyp = np.zeros(pl.shape[:2], bool)
    for p in pm: anyp |= pm[p]
    lab, n = ndi.label(anyp, structure=np.ones((3, 3))); sz = ndi.sum(anyp, lab, range(1, n + 1)); big = int(np.argmax(sz)) + 1; ap = anyp & (lab != big); ys, xs = np.where(ap); print(f"   px apart from the opening by the read's rule: {int(ap.sum())}")
    for y, x in zip(ys, xs):
        if not (BOX[0] <= x <= BOX[2] and BOX[1] <= y <= BOX[3]): print(f"   ({x}, {y}): outside the lay's box"); continue
        n0c = near0[y - y0, x - x0]; n1c = near1[y - y0, x - x0]; kinds = ", ".join(f"{PN[int(k)]} {int(n_)}" for k, n_ in sorted(zip(*np.unique(n1c, return_counts=True)), key=lambda q: -q[1]))
        for p in [p for p in pm if pm[p][y, x]]:
            a0 = int((n0c == p).sum()); a1 = int((n1c == p).sum()); zp = cells(zPb[p], 8)[y - y0, x - x0]; hid = (zp < 1e8) & (n1c != p); bh = (zp[hid] - cells(zfb, 8)[y - y0, x - x0][hid]) * 1000
            lines.append((key, int(x), int(y), int(p), a0, a1))
            print(f"   ({x}, {y}) {PN[p]} (part {p}) | own part nearest as b6428 laid it: {a0} of 64 | with 1 - x: {a1} of 64 | nearest by cell with 1 - x: {kinds} | cells of this px whose nearest part changed: {int((n0c != n1c).sum())}" + (f" | where hidden with 1 - x, behind the nearest face by {bh.min():.2f} mm at the least" if hid.any() else ""))
the19 = [l for l in lines if l[4] >= 1]; the5 = [l for l in lines if l[4] == 0]
cnt = lambda col: ", ".join(f"{k.split('_')[0]} {sum(1 for l in lines if l[0] == k and l[col] == 0)}" for k in KEYS)
print(f"lines {len(lines)}; own part nearest in 1 cell or more as b6428 laid it: {len(the19)}; in 0 cells: {len(the5)}")
print(f"px counted under the proposed sentence (own part nearest in 0 cells): as b6428 laid it: {cnt(4)} | with 1 - x: {cnt(5)}")
print(f"of the {len(the19)}: with 1 - x the own part's cells: least {min([l[5] for l in the19], default=-1)}, greatest {max([l[5] for l in the19], default=-1)}; went up {sum(1 for l in the19 if l[5] > l[4])}, down {sum(1 for l in the19 if l[5] < l[4])}, the same {sum(1 for l in the19 if l[5] == l[4])}; fell to 0: {[(l[0].split('_')[0], l[1], l[2]) for l in the19 if l[5] == 0]}")
print(f"of the {len(the5)}: with 1 - x the own part's cells: {[(l[0].split('_')[0], l[1], l[2], l[5]) for l in the5]}")
sec = time.time() - tA; row = lambda name, ok, fore, came: print(f"({name}) {'HELD' if ok else 'FELL'} | forecast: {fore} | came: {came}")
row("F0", all(v == 0 for v in ctl.values()) and abs(best[1] - 0.25) < 1e-9 and len(lines) == 24 and len(the19) == 19 and len(the5) == 5, "the control: 0 cells differ in c2, c3, c4; the lean +0.25; 24 lines, 19 with 1 cell or more and 5 with 0", f"cells that differ {ctl}; the lean {best[1]:+.2f}; lines {len(lines)}, {len(the19)} and {len(the5)}")
row("F1", all(l[5] == 0 for l in the5), "with 1 - x the 5 stay at 0 cells", f"{sum(1 for l in the5 if l[5] == 0)} of {len(the5)} at 0")
row("F2", all(l[5] >= 1 for l in the19) and cnt(5) == "c2 1, c3 3, c4 1", "with 1 - x each of the 19 keeps 1 cell or more; the counts stay c2 1, c3 3, c4 1", f"{sum(1 for l in the19 if l[5] >= 1)} of {len(the19)} keep 1 or more; the counts with 1 - x: {cnt(5)}")
row("F3", 45 <= sec <= 75, "the read ends in 45 to 75 s", f"{sec:.0f} s")
# B7058 (1), set right after the one run (not run again): (F2)'s row tests both halves now; as it ran it tested the first alone and printed HELD.
