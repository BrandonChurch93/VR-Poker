#!/usr/bin/env python3
"""seat100.py (WORDS_c1.md, pushed before this tool): film at the laugh's peak from the seat: rule (P3s)'s pale px by kind (STICK, PAINT, LIGHT) on today's VT96f and
on the trial VT99f, and a forecast (no draw) for VT100f. No build, no draw, no bar."""
import sys, os, math, numpy as np
from PIL import Image
from scipy import ndimage as ndi
D = os.path.dirname(os.path.abspath(__file__)); src = open(f"{D}/rough7.py").read(); exec(src[:src.index('print("rough7.py')])
def srgb(l): l = np.clip(l, 0, 1); return 255.0 * np.where(l <= 0.0031308, l * 12.92, 1.055 * l ** (1 / 2.4) - 0.055)
V96 = "/dev/shm/mi/vt96/made/vince-head.film.glb"; V99 = "/dev/shm/mi/vt99/VT99f/vince-head.film.glb"; V100 = "/dev/shm/mi/vt100/VT100f/vince-head.film.glb"
def seat(path, d):
    FILES["film"] = path; a = Seat("film", "laugh"); bx = a.box; a.F = np.asarray(Image.open(f"{LIT}/{d}/vince_film_cam_laugh.png").convert("RGB")).astype(float)[bx[1]:bx[3] + 1, bx[0]:bx[2] + 1]; a.L = a.F @ WL; return a
def stickseat(path, shape, bx):  # the film close still's stick's run (today's still lmB_f13, pale_laugh.py's way), laid on the seat's px, grown by 1 px
    FILES["film"] = path; f = Lay("film", "laugh"); fm = p3mark(f.sh, f.L); lab, n = ndi.label(fm, structure=E8); sz = np.bincount(lab.ravel())[1:]; G = lab == 1 + int(sz.argmax()); mean = f.F[G].mean(0)
    l2, _ = ndi.label((np.abs(f.F - mean).max(2) <= 30) | G, structure=E8); ids = np.unique(l2[G]); run = np.isin(l2, ids[ids > 0]); ry, rx = np.where(run); m = np.zeros(shape, bool)
    sx = np.floor(640 + (rx + x0 + 0.5 - 640) * KZ).astype(int) - bx[0]; sy = np.floor(360 + (ry + y0 + 0.5 - 360) * KZ).astype(int) - bx[1]; ok = (sx >= 0) & (sx < shape[1]) & (sy >= 0) & (sy < shape[0]); m[sy[ok], sx[ok]] = True
    return ndi.binary_dilation(m, structure=E8), int(run.sum()), rgb(mean)
def judge(a, F, FL, st, nm):
    b = type("Q", (), {})(); b.sh = a.sh; b.L = F @ WL; linm, mark, ref, nj = p3s(b); ys, xs = np.where(mark); bx = a.box; kinds = {"STICK": 0, "PAINT": 0, "LIGHT": 0}; lines = []
    for y, x in zip(ys, xs):
        y1, y2, x1, x2 = max(y - 3, 0), min(y + 4, mark.shape[0]), max(x - 3, 0), min(x + 4, mark.shape[1]); sur = linm[y1:y2, x1:x2] & ~mark[y1:y2, x1:x2]; rf = (FL[y, x] @ WL) / np.median(FL[y1:y2, x1:x2][sur] @ WL) if sur.any() else float("nan")
        k = "STICK" if st[y, x] else ("PAINT" if rf >= 1.5 else "LIGHT"); kinds[k] += 1; lines.append(f"      ({x + bx[0]}, {y + bx[1]}): {b.L[y, x] / ref[y, x]:.2f} times (luminance {b.L[y, x]:.1f} against {ref[y, x]:.1f}); lit {rgb(F[y, x])}; flat {rgb(FL[y, x])}, {rf:.2f} times its surround's: {k}")
    print(f"{nm}: all-lining px {int(linm.sum())}, not judged {nj}; pale px {int(mark.sum())}" + (f" at x {xs.min() + bx[0]}..{xs.max() + bx[0]}, y {ys.min() + bx[1]}..{ys.max() + bx[1]}" if mark.any() else "") + f": STICK {kinds['STICK']}, PAINT {kinds['PAINT']}, LIGHT {kinds['LIGHT']}")
    for l in lines: print(l)
    return mark, kinds
print("seat100.py (WORDS_c1.md): film, the laugh's peak, seat 1 at 70 degrees; rule (P3s); stored colours in 255ths; no bar")
a96 = seat(V96, "lmB_f70"); st, nrun, mean = stickseat(V96, a96.L.shape, a96.box); print(f"the stick: the film close still's run {nrun} px (mean {mean}), laid on the seat's px and grown by 1 px: {int(st.sum())} px of the box x {a96.box[0]}..{a96.box[2]}, y {a96.box[1]}..{a96.box[3]}")
m96, k96 = judge(a96, a96.F, flatS(a96, S8), st, "1. today VT96f fa3640d3, the still lmB_f70")
a99 = seat(V99, "v99B_f70"); FL99 = flatS(a99, S8); m99, k99 = judge(a99, a99.F, FL99, st, "2. the trial VT99f 8d1974f4, its still v99B_f70")
a100 = seat(V100, "v99B_f70"); same = bool((a100.K == a99.K).all() and (a100.tid == a99.tid).all()); Hb, Wb = a99.K.shape; cy, cx = np.where(a99.tid >= 0); R = np.ones((Hb, Wb, 3))
def cellflat(a):
    t = a.tid[cy, cx]; A, B, C = a.T[t].T; px = cx + 0.5; py = cy + 0.5; X, Y = a.X, a.Y; den = (Y[B] - Y[C]) * (X[A] - X[C]) + (X[C] - X[B]) * (Y[A] - Y[C]); la = ((Y[B] - Y[C]) * (px - X[C]) + (X[C] - X[B]) * (py - Y[C])) / den; lb = ((Y[C] - Y[A]) * (px - X[C]) + (X[A] - X[C]) * (py - Y[C])) / den; lc = 1 - la - lb
    w = np.stack([la / a.Z[A], lb / a.Z[B], lc / a.Z[C]], 1); w /= w.sum(1, keepdims=True); return (w[:, :, None] * np.stack([a.C[A], a.C[B], a.C[C]], 1)).sum(1)
R[cy, cx] = cellflat(a100) / np.maximum(cellflat(a99), 1e-6); F100 = srgb(lin(a99.F) * R.reshape(Hb // S8, S8, Wb // S8, S8, 3).mean((1, 3))); d = np.abs(F100 - a99.F).max(2) > 2; dy, dx = np.where(d)
print(f"3. THE FORECAST for VT100f 0dc70cf6 (no draw): the two files' lays alike cell for cell: {'yes' if same else 'NO'}; rows whose stored colour differs {int((np.abs(a100.C - a99.C).max(1) > 0).sum())}; px forecast to move by over 2 of 255: {int(d.sum())}" + (f" at x {dx.min() + a99.box[0]}..{dx.max() + a99.box[0]}, y {dy.min() + a99.box[1]}..{dy.max() + a99.box[1]}, the greatest move {np.abs(F100 - a99.F).max():.0f}" if d.any() else ""))
m100, k100 = judge(a100, F100, flatS(a100, S8), st, "   the forecast still by the rule")
print(f"   of VT99f's {int(m99.sum())} pale px, pale in the forecast {int((m99 & m100).sum())}; pale in the forecast and not on VT99f {int((m100 & ~m99).sum())}; px forecast darker than the all-lining px's 5th centile of VT99f's still ({np.percentile(a99.L[a99.sh[:, :, 6] == 64], 5):.1f}) by over 2 levels among the px that move: {int((d & ((F100 @ WL) < np.percentile(a99.L[a99.sh[:, :, 6] == 64], 5) - 2)).sum())}")
print("   VT100f at the seat on a still: UNKNOWN (not drawn); the lines above are a forecast by files, the page's grade left out")
