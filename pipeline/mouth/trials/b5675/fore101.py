#!/usr/bin/env python3
"""fore101.py: a forecast by files for a road of WORDS_c3.md's line 4, written after lowrow100.out and pushed before its run. No build, no draw, no bar.
The left patch of the film lower row (15 px and 2 px at x 581..586, y 559..564; the right pair lies under the toothpick at this view and is left out by name).
BARS_r98.md's rule (R1), word for word, on film: the patch = the lay's px with a cell of the lower teeth apart from the main row, here the two left groups together;
its core = its px with 8 or more of 16 cells lower teeth; the ring = px within 3 px of the patch, not of it, with no cell of the lower teeth (60 px or more, else not
judged); (a) the core's middle luminance inside the ring's 10th..90th hundredth; (b) the core's middle red over green inside the ring's 10th..90th hundredth;
(c) no more than 1 in 10 of the core's px outside the ring's least..greatest in either number. Printed for VT99f's still as drawn (it must fail, else the rule is
no rule) and for the forecast still (the still's linear light times new flat over old flat, cell by cell; the page's grade left out) with the left patch's 5 rows
(23910, 23911, 23920, 23921, 23922) stored as: (g) the gums' rows' middle [72, 19, 17]; (s) the middle stored colour of the gums' rows seen in the ring;
(h) half of (g); (d) [38, 9, 9], the seen gums' flat middle of lowrow100.out."""
import sys, os, numpy as np
from scipy import ndimage as ndi
D = os.path.dirname(os.path.abspath(__file__)); src = open(f"{D}/lowrow100.py").read(); exec(src[:src.index("allrows = []")])
s101 = open(f"{D}/lowrow100.py").read(); exec(s101[s101.index("def forecast("):s101.index("for pose, nm in")])  # (the mend's own slip, set right before any print: the name src had been taken by lowrow100.py's head for another file) MEND after the first run (fore101.first.out stopped at the first forecast: the name forecast was cut off with the tail of lowrow100.py); one line, nothing else changed
ROWS = np.array([23910, 23911, 23920, 23921, 23922]); hold = np.where(np.isin(a.T, ROWS).any(1))[0]; ks = {}
for t in hold: ks[KN[a.kind[t]]] = ks.get(KN[a.kind[t]], 0) + 1
patch = np.zeros(low.shape, bool)
for k in range(1, n + 1):
    m = lab == k
    if k != main and np.where(m)[1].max() + x0 < 640: patch |= m
core = patch & (a.sh[:, :, 3] >= 8); ring = ndi.binary_dilation(patch, structure=E8, iterations=3) & ~patch & (a.sh[:, :, 3] == 0); rg = lambda F: F[:, :, 0] / np.maximum(F[:, :, 1], 1)
gr = np.unique(a.T[a.tris(ring, 4)]) if (a.sh[:, :, 4][ring] > 0).any() else np.array([], int); seen = np.median(a.C[gr], 0) if len(gr) else np.array([72, 19, 17.0])
print(f"fore101.py: film VT99f, the widest speech close; the left patch {int(patch.sum())} px, its core {int(core.sum())} px, the ring {int(ring.sum())} px; the 5 rows are held by {len(hold)} triangles {ks}; stored now: " + "; ".join(rgb(a.C[i]) for i in ROWS) + f"; gums' rows seen in the ring {len(gr)}, their stored middle {rgb(seen)}")
def r1(F, nm):
    L = F @ WL; q = rg(F); la, lb = np.percentile(a.L[ring], [10, 90]); qa, qb = np.percentile(rg(a.F)[ring], [10, 90]); cl, cq = np.median(L[core]), np.median(q[core])
    out = ((L[core] < a.L[ring].min()) | (L[core] > a.L[ring].max()) | (q[core] < rg(a.F)[ring].min()) | (q[core] > rg(a.F)[ring].max())).sum(); A, B, C_ = la <= cl <= lb, qa <= cq <= qb, out <= core.sum() / 10
    print(f"   {nm}: the core's mean {rgb(F[core].mean(0))} (the ring's {rgb(a.F[ring].mean(0))}); (a) luminance {cl:.1f} against {la:.1f}..{lb:.1f}: {'inside' if A else 'OUTSIDE'}; (b) red over green {cq:.3f} against {qa:.3f}..{qb:.3f}: {'inside' if B else 'OUTSIDE'}; (c) {int(out)} of {int(core.sum())} core px outside the ring's least..greatest: {'inside' if C_ else 'OUTSIDE'}: {'would be MET' if A and B and C_ else 'would be NOT MET'}")
r1(a.F, "VT99f as drawn (must fail)")
for tag, col in (("(g) [72, 19, 17]", np.array([72, 19, 17.0])), (f"(s) {rgb(seen)}", seen), ("(h) [36, 10, 9]", np.array([36, 10, 9.0])), ("(d) [38, 9, 9]", np.array([38, 9, 9.0]))):
    F2, nc = forecast(a, ROWS, col); d = np.abs(F2 - a.F).max(2) > 2; r1(F2, f"forecast {tag}"); print(f"      px that move by over 2 of 255: {int(d.sum())}" + (f" at {where(d)}" if d.any() else "") + f"; of them of the main row {int((d & (lab == main)).sum())}; cells seen on the rows' triangles {nc / 16:.1f} px")
q = lay("laugh"); F2, nc = forecast(q, ROWS, np.array([72, 19, 17.0])); print(f"   the laugh's peak close, (g): cells seen on the rows' triangles {nc / 16:.1f} px; px that move {int((np.abs(F2 - q.F).max(2) > 2).sum())}")
