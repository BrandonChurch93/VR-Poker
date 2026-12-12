#!/usr/bin/env python3
# samp_b7058.py (B7058 (1); WORDS_b7058.md pushed first; pushed before it runs). By file, no page: b6428's lay AT the page's 4 sample places
# of c3's px (497, 527) and (528, 556), as laid and with each face's depth taken at (1 - x, y); and b6374's kept stills at those px.
import sys, os, time, math, numpy as np
tA = time.time(); T7 = "/home/user/workspace/VR-Poker/pipeline/mouth/trials"; O7 = "/dev/shm/mi/b7058"; os.makedirs(O7, exist_ok=True)
s7 = open(f"{T7}/b6428/apart_b6428.py").read(); cut7 = "sc = [(score(math.radians(d)), d)"; assert s7.count(cut7) == 1; s7 = s7[:s7.index(cut7)]; assert 'O = "/dev/shm/mi/b6428"' in s7; s7 = s7.replace('O = "/dev/shm/mi/b6428"', f'O = "{O7}"')
exec(s7)  # the head, the stills, placed, project, raster, cells (b6428's own lines up to its fit)
l7 = open(f"{T7}/b7048/lay1x_b7048.py").read(); l7 = l7[l7.index("def raster1x("):l7.index("Pw = placed(rho); x0, y0 = BOX[0], BOX[1]")]; exec(l7)  # raster1x, by content
from PIL import Image as Im7
rho = math.radians(0.25); Pw = placed(rho); key = "c3_seat_l20"; c, pl, pm = stills[key]; X, Y, Z = project(Pw, np.array(c["eye"], float), c["fovDegrees"]); bx0, by0 = BOX[0], BOX[1]
SAMP = [(0.375, 0.125), (0.875, 0.375), (0.125, 0.625), (0.625, 0.875)]; PXS = [((497, 527), 5), ((528, 556), 2)]
zf0, tid0, zP0 = raster(X, Y, Z, 8, BOX); zf1, tid1, zP1, bad1 = raster1x(X, Y, Z, 8, BOX, True)
near0 = cells(np.where(tid0 >= 0, tp[np.maximum(tid0, 0)], -1), 8); near1 = cells(np.where(tid1 >= 0, tp[np.maximum(tid1, 0)], -1), 8)
A_, B_, C_ = T[:, 0], T[:, 1], T[:, 2]; den = (Y[B_] - Y[C_]) * (X[A_] - X[C_]) + (X[C_] - X[B_]) * (Y[A_] - Y[C_]); okf = (np.abs(den) >= 1e-12) & (den < 0) & (Z[T].min(1) > 0.05)
def bary(x_, y_):
    with np.errstate(all="ignore"):
        la = ((Y[B_] - Y[C_]) * (x_ - X[C_]) + (X[C_] - X[B_]) * (y_ - Y[C_])) / den; lb = ((Y[C_] - Y[A_]) * (x_ - X[C_]) + (X[A_] - X[C_]) * (y_ - Y[C_])) / den
    return la, lb, 1 - la - lb
def at(x_, y_, qx_):
    la, lb, lc = bary(x_, y_); idx = np.where(okf & (la >= 0) & (lb >= 0) & (lc >= 0))[0]; zc = 1.0 / (la[idx] / Z[A_[idx]] + lb[idx] / Z[B_[idx]] + lc[idx] / Z[C_[idx]])
    ma, mb, mc = bary(qx_, y_); inv = ma[idx] / Z[A_[idx]] + mb[idx] / Z[B_[idx]] + mc[idx] / Z[C_[idx]]; good = inv > 1e-9; zm = np.where(good, 1.0 / np.where(good, inv, 1.0), np.inf)
    return idx, zc, zm
print(f"samp_b7058.py | {key}, eye {c['eye']}, {c['fovDegrees']} degrees; the lean +0.25 degrees (set, not fitted here); faces drawn by the lay's side rule {int(okf.sum())} of {len(T)}")
tells = 0; kA = {}; kC = {}; ctl = {}
for (x, y), p in PXS:
    n0c = near0[y - by0, x - bx0]; n1c = near1[y - by0, x - bx0]; ctl[(x, y)] = (int((n0c == p).sum()), int((n1c == p).sum())); kA[(x, y)] = 0; kC[(x, y)] = 0
    print(f"==== px ({x}, {y}), painted part {p} ({PN[p]}) | own part nearest, cells of 64: as laid {ctl[(x, y)][0]}, with 1 - x {ctl[(x, y)][1]}")
    for k, (sx, yu) in enumerate(SAMP):
        sy = 1 - yu; idx, zc, zm = at(x + sx, y + sy, x + 1 - sx)
        if not len(idx): print(f"   sample {k + 1} at ({sx}, {yu} up): no face covers the place by the lay"); continue
        ia = int(np.argmin(zc)); ib = int(np.argmin(zm)); pa = int(tp[idx[ia]]); pb = int(tp[idx[ib]]); dmm = abs(float(zm[ib]) - float(zc[ia])) * 1000; tell = (pa != pb) or dmm > 1.0; tells += int(tell); kA[(x, y)] += int(pa == p); kC[(x, y)] += int(pb == p)
        i8 = int(round(sx * 8)); j8 = int(round(sy * 8)); four = [(j, i) for j in (j8 - 1, j8) for i in (i8 - 1, i8)]; q0 = sum(int(n0c[j * 8 + i] == p) for j, i in four); q1 = sum(int(n1c[j * 8 + i] == p) for j, i in four)
        order = np.argsort(zc)[:6]; lst = "; ".join(f"face {int(idx[o])} {PN[int(tp[idx[o]])]} {zc[o]:.5f} -> {zm[o]:.5f}" for o in order)
        print(f"   sample {k + 1} at ({sx}, {yu} up), in the still ({x + sx}, {y + sy}): faces covering {len(idx)} | nearest as laid: face {int(idx[ia])}, {PN[pa]}, {zc[ia]:.5f} m | nearest with 1 - x: face {int(idx[ib])}, {PN[pb]}, {zm[ib]:.5f} m | apart {dmm:.2f} mm | {'TELLS' if tell else 'does not tell'} | the 4 cells that touch it, own part nearest: as laid {q0}, with 1 - x {q1} | covering faces, nearest first (depth at the place -> at the mirrored place): {lst}")
    a = np.asarray(Im7.open(c["parts"][str(p)]["file"]).convert("RGB")).astype(int); pli = pl.astype(int); u, n = np.unique(a[pm[p]], axis=0, return_counts=True); paint = u[n.argmax()]; full = (a == paint).all(2) & pm[p]
    shade = np.median(pli[full], 0) if full.any() else np.array([np.nan] * 3); d = a[y, x] - pli[y, x]
    est = lambda s: [round(float(4 * d[ch] / (paint[ch] - s[ch])), 2) if (paint[ch] - s[ch]) != 0 else None for ch in range(3)]
    print(f"   the stills: plain {pli[y, x].tolist()}, part {p}'s still {a[y, x].tolist()}, the difference {d.tolist()}; the paint's colour (the most common of the part's {int(pm[p].sum())} px) {paint.tolist()}, px at that colour {int(full.sum())}; the part's plain colour there, middle {shade.tolist()}")
    print(f"   samples of 4 the paint fills, by channel [R, G, B] (4 x difference / (paint - the part's own shade)): with the middle shade {est(shade)}; with shade [0, 0, 0] {est(np.zeros(3))}; with the px's own plain colour as the shade {est(pli[y, x])}")
    print(f"   by the lay at the 4 places: own part nearest as laid {kA[(x, y)]} of 4; with 1 - x {kC[(x, y)]} of 4")
sec = time.time() - tA; row = lambda name, ok, fore, came: print(f"({name}) {'HELD' if ok else 'FELL'} | forecast: {fore} | came: {came}")
row("G0", ctl[(497, 527)] == (0, 9) and ctl[(528, 556)] == (0, 4), "control: 0 and 0 cells of 64 as laid, 9 and 4 with the 1 - x", f"{ctl}")
row("G1", tells >= 1, "1 sample or more of the 8 tells", f"{tells} of 8 tell")
row("G2", sum(kA.values()) == 0 and sum(kC.values()) >= 1, "as laid the own part is nearest at 0 of 8 sample places; with the 1 - x at 1 or more", f"as laid {sum(kA.values())} of 8 ({kA}); with 1 - x {sum(kC.values())} of 8 ({kC})")
row("G3", sec <= 20, "the read ends in 20 s or less", f"{sec:.0f} s")
