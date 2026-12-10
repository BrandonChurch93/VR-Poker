#!/usr/bin/env python3
"""fore100.py: forecasts by files for road 2, after facts100.out. Words written 10:44 PM MT, Dec 9 (the clock's print), before the run. No build, no draw, no bar.
facts100.out: the range's nearest edge [31, 8, 7] on the 13 rows forecasts the laugh's greatest group at 93 px against 94: that paint does not take it (the
group's surround is the dark back of the hollow, rows stored [18..24, 4..6, 4..5]). So the colour and the rows are forecast here, each named before the run:
  rows:    (own) the 8 hollow's own rows over the range; (all) those and the 5 lip loop copies.
  colours: (edge) the range's nearest edge; (mid) the back wall's middle [24, 6, 5]; (least) the range's least [20, 5, 4]; (near) each row to the mean
           stored colour of the rows inside the range that share a triangle with it (its own neighbours' paint; a row with no such neighbour: mid).
For each of the 8: at the laugh's peak, (P3) with the stick's run left out (pale px, groups, the greatest), px that move by over 2 of 255, and DARK px:
all-lining px whose luminance is 1.5 times or more UNDER the middle of the all-lining px in the 41 x 41 px around it and 6 levels or more under it (rule
(P3) turned over; counted on VT99f as drawn and on the forecast), so that a paint that trades a pale patch for a dark one is seen. And the same at the
widest speech."""
# MENDED after the first run (10:44 PM MT), which stopped before any print: the head of facts100.py, run here, gave the name src to another file. ONE thing
# changed: facts100.py's text is kept under the name FSRC.
import sys, os, numpy as np
D = os.path.dirname(os.path.abspath(__file__)); FSRC = open(f"{D}/facts100.py").read(); keep = sys.argv; exec(FSRC[:FSRC.index('b = open(NEW, "rb")')]); exec(FSRC[FSRC.index("def forecast("):FSRC.index('print("3. the forecast')].replace("C2[rows] = np.clip(a.C[rows], lo, hi)", "C2[rows] = NEWC(a, rows)")); sys.argv = keep
OWN = [24232, 24233, 24255, 24256, 24280, 24281, 24282, 24304]; ALL = OWN + [24473, 24474, 24475, 24479, 24480]
def near(a, rows):
    out = []
    for i in rows:
        nb = np.unique(a.T[(a.T == i).any(1)]); nb = [q for q in nb if q not in ALL and not (a.C[q] > hi + 0.5).any()]; out.append(a.C[nb].mean(0) if nb else np.array([24, 6, 5.0]))
    return np.array(out)
COL = {"edge": lambda a, r: np.clip(a.C[r], lo, hi), "mid": lambda a, r: np.tile([24, 6, 5.0], (len(r), 1)), "least": lambda a, r: np.tile(lo, (len(r), 1)), "near": near}
def dark(a, F):
    L = F @ WL; lin_ = a.sh[:, :, 6] == 16; H, Wd = lin_.shape; n = 0
    for y, x in zip(*np.where(lin_)):
        p, q, c, d = max(y - 20, 0), min(y + 21, H), max(x - 20, 0), min(x + 21, Wd); m = lin_[p:q, c:d]
        if m.sum() < 100: continue
        ref = np.median(L[p:q, c:d][m]); n += bool(L[y, x] * 1.5 <= ref and ref - L[y, x] >= 6)
    return n
lays = {"laugh": lay("laugh"), "wide": lay("wide")}; rds = {}
for p, q in lays.items():
    mk = p3mark(q.sh, q.L); r_ = ndi.binary_dilation(stick(q, mk)[0], structure=E8) if p == "laugh" else np.zeros(mk.shape, bool); rds[p] = r_; b0 = p3out(q, q.F, r_)
    print(f"VT99f as drawn, {p}: (P3) with the stick's run left out {b0[0]} pale px in {b0[1]} groups, the greatest {b0[2]} px at {b0[3]}; dark px {dark(q, q.F)}")
print("the (near) colours: " + "; ".join(f"{i} -> {rgb(c)}" for i, c in zip(ALL, near(lays['laugh'], ALL))))
for rn, rows in (("own", OWN), ("all", ALL)):
    for cn, fn in COL.items():
        NEWC = fn; s = f"rows ({rn}) {len(rows)}, colour ({cn}):"
        for p, q in lays.items():
            F2, nh, nc = forecast(q, rows); d = np.abs(F2 - q.F).max(2) > 2; b1 = p3out(q, F2, rds[p]); s += f" {p}: {b1[0]} pale px in {b1[1]} groups, the greatest {b1[2]} px at {b1[3]}; px that move {int(d.sum())}; dark px {dark(q, F2)};"
        print(s)
