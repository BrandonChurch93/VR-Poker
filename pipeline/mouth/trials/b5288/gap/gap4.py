#!/usr/bin/env python3
# gap4.py: item 4, rows first, the fourth read (reads only; no build, no draw, no bar): what lies beside the lower row's two ends, on two pictures:
# the copy of F2's laughing mouth (a cut of the copy held in /dev/shm, never the approved file in place) and the carried film file's close still at the
# laugh (13.3 degrees, the twin's cell of sheet 13). Tooth-like px: G/R at least 0.76, luma at least 80, saturation under S; a piece touching the cut's
# border is left out; the upper row is the biggest piece of the rest, the lower row the biggest piece under the upper row's middle line.
# SAID: S is NOT the same on the two pictures. b4603's 0.32 finds both rows in the copy and joins the film still's upper row to the lip's skin; 0.26
# parts the film still's rows from the skin and breaks the copy's upper row (its shaded teeth are more saturated). So S is 0.32 on the copy and 0.26 on
# the film still, each chosen after seeing the pieces; the rows' widths below are therefore STATED by that choice, not one rule's measure.
# Then on each line of the lower row, from each end outward over 0.15 of that picture's upper row's width: the px there, their luma and colour.
import sys, math, numpy as np
from PIL import Image
from scipy import ndimage as ndi
def read(name, im, S):
    A = np.asarray(im.convert("RGB")).astype(float); r, g, b = A[..., 0], A[..., 1], A[..., 2]; L = 0.2126 * r + 0.7152 * g + 0.0722 * b
    mx = A.max(2); mn = A.min(2); sat = (mx - mn) / np.maximum(mx, 1); T = (g / np.maximum(r, 1) >= 0.76) & (sat < S) & (L >= 80)
    lab, n = ndi.label(T); sz = np.array(ndi.sum(T, lab, range(1, n + 1)))
    for k in set(lab[0]) | set(lab[-1]) | set(lab[:, 0]) | set(lab[:, -1]):
        if k: sz[k - 1] = 0
    up = 1 + int(np.argmax(sz)); U = lab == up; uy, ux = np.where(U); umid = float(np.median(uy)); uw = ux.max() - ux.min() + 1; best = None
    for k in range(1, n + 1):
        if k == up or sz[k - 1] == 0: continue
        yy, xx = np.where(lab == k)
        if yy.min() > umid and (best is None or sz[k - 1] > sz[best - 1]): best = k
    Lw = lab == best; ly, lx = np.where(Lw); lw = lx.max() - lx.min() + 1; reach = int(round(0.15 * uw))
    print(f"{name}; S {S}: the cut {A.shape[1]} x {A.shape[0]} px; upper row {int(U.sum())} px, x {ux.min()}..{ux.max()} ({uw} px wide), y {uy.min()}..{uy.max()}; lower row {int(Lw.sum())} px, x {lx.min()}..{lx.max()} ({lw} px wide, {lw / uw:.3f} of the upper row's), y {ly.min()}..{ly.max()} ({ly.max() - ly.min() + 1} lines, {(ly.max() - ly.min() + 1) / uw:.3f} of the upper row's width); between the rows on the lower row's middle column: luma {L[uy.max() + 1:ly.min(), int(np.median(lx))].min():.1f}..{L[uy.max() + 1:ly.min(), int(np.median(lx))].max():.1f}, middle {float(np.median(L[uy.max() + 1:ly.min(), int(np.median(lx))])):.1f}")
    for side, nm in ((-1, "the picture's left"), (1, "the picture's right")):
        px = []
        for y in range(ly.min(), ly.max() + 1):
            xs = np.where(Lw[y])[0]
            if not len(xs): continue
            e = xs.min() if side < 0 else xs.max()
            for q in range(1, reach + 1):
                x = e + side * q
                if 0 <= x < A.shape[1]: px.append((y, x))
        P = np.array(px); c = A[P[:, 0], P[:, 1]]; l = L[P[:, 0], P[:, 1]]
        print(f"   beside the lower row's end at {nm}, {reach} px outward on its lines: {len(px)} px; luma {l.min():.1f}..{l.max():.1f}, middle {float(np.median(l)):.1f}; under 70: {int((l < 70).sum())} ({(l < 70).mean():.3f}); under 35: {int((l < 35).sum())} ({(l < 35).mean():.3f}); middle colour ({int(np.median(c[:, 0]))}, {int(np.median(c[:, 1]))}, {int(np.median(c[:, 2]))}); the darkest tenth's middle colour ({', '.join(str(int(v)) for v in np.median(c[np.argsort(l)[:max(1, len(l) // 10)]], 0))})")
read("the copy of F2's laughing mouth (its own px; the cut 1720,536..1885,602 of the copy, the opening alone)", Image.open("/dev/shm/mi/apcopy/F2.png").crop((1720, 536, 1885, 602)), 0.32)
Z = math.tan(math.radians(35)) / math.tan(math.radians(6.65)); x0, x1 = (int(640 + (v - 640) * Z) for v in (604, 662)); y0, y1 = (int(360 + (v - 360) * Z) for v in (358, 386))
read(f"the carried film file's close still at the laugh (13.3 degrees; the cut x {x0}..{x1}, y {y0}..{y1})", Image.open("/dev/shm/mi/lit/vt94c_twin/vince_film_cam_laugh.png").crop((x0, y0, x1, y1)), 0.26)
