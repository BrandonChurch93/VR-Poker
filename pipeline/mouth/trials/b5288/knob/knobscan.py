#!/usr/bin/env python3
# knobscan.py: beside knobsum.py, the same sum (its lines up to its first shift are run here as they stand), no fit: the knob's reach. At 0.10 and 0.15 mm
# the cells do not change by one, so: the same cells with the row raised 0.25 to 10 mm, lowered 1 mm, and moved back 1 and 3 mm, no weight at all, the three eyes, with what then shows there.
import sys, numpy as np
SRC = open("/dev/shm/mi/knob/knobsum.py").read(); exec(SRC[:SRC.index("tot = {}")].replace("def read(P, A, U):", "def read(P, A, U, keep=None):").replace("    cells = np.bincount(shows.ravel(), minlength=9)", "    if keep is not None: keep.append((shows.copy(), depth.copy(), x0, y1))\n    cells = np.bincount(shows.ravel(), minlength=9)"))
P0 = M.posed(g, {}).astype(float); ut = part == num["teeth_upper"]; base = {}
for nm, A, U in EYES:
    k = []; c, w, hh, cols = read(P0, A, U, k); sh, dp, x0, y1 = k[0]; ys, xs = np.nonzero(sh == 3); base[nm] = (sh == 3)
    if not len(ys): print(f"{nm}: 0 cells of a tooth at no shift"); continue
    a = (x0 + (xs + 0.5) * CELL); u = (y1 - (ys + 0.5) * CELL); print(f"{nm}: {len(ys)} cells of the upper teeth at no shift, rows of cells {ys.min()}..{ys.max()} of {hh}, across {a.min() * 1000:.2f}..{a.max() * 1000:.2f} mm, {u.min() * 1000:.2f}..{u.max() * 1000:.2f} mm along the eye's up")
for mm, ax in [(m, 1) for m in (0.25, 0.5, 1.0, 2.0, 4.0, 5.0, 6.0, 7.0, 8.0, 10.0, -1.0)] + [(-1.0, 2), (-3.0, 2)]:
    P = P0.copy(); P[upper, ax] += mm / 1000; out = []
    for nm, A, U in EYES:
        k = []; c, w, hh, cols = read(P, A, U, k); sh = k[0][0]; b = base[nm]; was = np.bincount(sh[b], minlength=9) if b.any() and sh.shape == b.shape else None
        out.append(f"{nm}: upper teeth {c[3]}, lower teeth {c[4]}, gums {c[5]}, tongue {c[6]}, lining {c[7]}, nothing {c[0]}" + (f" (the cells that showed a tooth at no shift now show: " + ", ".join(f"{NAMES[i]} {was[i]}" for i in range(9) if was[i]) + ")" if was is not None else ""))
    print(f"{'raised (y)' if ax == 1 else 'moved along z (- is back)'} {mm:+.2f} mm (knob {mm / 1.84:+.4f}), no weight at all | " + " | ".join(out))
