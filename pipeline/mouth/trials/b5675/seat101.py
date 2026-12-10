#!/usr/bin/env python3
"""seat101.py (WORDS_c5.md, pushed before this tool): film at the WIDEST SPEECH from the seat (70 degrees): rule (P3s)'s pale px on today's VT96f (lmB_f70) and on
VT99f (v99B_f70). seat100.py's own functions (judge, the lay) run as they stand, with the pose changed. No build, no draw, no bar."""
import sys, os, math, numpy as np
D = os.path.dirname(os.path.abspath(__file__)); s100 = open(f"{D}/seat100.py").read(); exec(s100[s100.index("import sys, os, math"):s100.index('print("seat100.py')])
def seatw(path, d):
    FILES["film"] = path; a = Seat("film", "wide"); bx = a.box; a.F = np.asarray(Image.open(f"{LIT}/{d}/vince_film_cam_aaWidest.png").convert("RGB")).astype(float)[bx[1]:bx[3] + 1, bx[0]:bx[2] + 1]; a.L = a.F @ WL; return a
mp = lambda x, c: 640 + (x - 640) * KZ if c == "x" else 360 + (x - 360) * KZ
print(f"seat101.py (WORDS_c5.md): film, the widest speech, seat 1 at 70 degrees; rule (P3s); the close patch's box x 737..752, y 429..452 falls at the seat on x {mp(737, 'x'):.1f}..{mp(753, 'x'):.1f}, y {mp(429, 'y'):.1f}..{mp(453, 'y'):.1f}")
for nm, path, d in (("1. today VT96f fa3640d3, the still lmB_f70", V96, "lmB_f70"), ("2. the trial VT99f 8d1974f4, its still v99B_f70", V99, "v99B_f70")):
    a = seatw(path, d); m, k = judge(a, a.F, flatS(a, S8), np.zeros(a.L.shape, bool), nm); bx = a.box
    xa, xb, ya, yb = int(mp(737, "x")) - bx[0], int(mp(753, "x")) - bx[0], int(mp(429, "y")) - bx[1], int(mp(453, "y")) - bx[1]; P = a.F[ya:yb + 1, xa:xb + 1]; sh = a.sh[ya:yb + 1, xa:xb + 1]
    print(f"   the box x {bx[0]}..{bx[2]}, y {bx[1]}..{bx[3]}; pale px within 30 levels of the stick's [171, 126, 94]: {int((m & (np.abs(a.F - STICK).max(2) <= 30)).sum())}; pale px inside the close patch's place: {int(m[ya:yb + 1, xa:xb + 1].sum())}; that place's px ({P.shape[1]} x {P.shape[0]}): lining's share of the cells {sh[:, :, 6].sum() / sh.sum() if sh.sum() else 0:.2f}; lit colours " + "; ".join(rgb(v) for v in P.reshape(-1, 3)) + f"; luminance {(P @ WL).min():.1f}..{(P @ WL).max():.1f}; the all-lining px's middle luminance in the box {np.median(a.L[a.sh[:, :, 6] == 64]):.1f}")
