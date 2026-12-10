#!/usr/bin/env python3
"""columns_mm.py   (run from the clone, PYTHONDONTWRITEBYTECODE=1). A READING, no make, no draw, nothing written but its print.
For each tier, each of the 28 columns free of the stick (x 624..651) of the placed pair's held rest still from seat1:
 - the upper lip's px high as lips_rest_outline.py reads it today (its own printed row 'UPPER LIP px', nothing judged here);
 - where the column stands on the head: the mean rest x (mm from the middle, the file's thousandths) of the cells that show skin
   not behind the lips in the 3 rows over the lips' line's row, by line_dark_sum.py's raster of the page's own rest read;
 - the third form's fall-off there (1 to 23 mm, straight to 0 at 31 mm).
Then the counts: columns with no upper lip read today that stand beyond 31 mm, between 23 and 31 mm, within 23 mm.
Why: U1 asks no more than 4 columns with none; the fall-off writes nothing beyond 31 mm."""
import sys, io, re, contextlib, subprocess, numpy as np
SRC = open("/tmp/vh/linedark/line_dark_sum.py").read(); ns = {}
with contextlib.redirect_stdout(io.StringIO()): exec(SRC[SRC.index("import sys, io, json"):SRC.index("# the sum's own error")], ns)
STILL = {"film": "/tmp/vh/lower4/drawB/vince_film_seat_rest.png", "rough": "/tmp/vh/normals/draw1_rough_placed/vince_rough_seat_rest.png"}; LY = {"film": 366, "rough": 365}
for t in ("film", "rough"):
    out = subprocess.run([sys.executable, "-B", "/tmp/vh/ulrow/lips_rest_outline.py", STILL[t], t, "624", "363", "369"], capture_output=True, text=True, check=True).stdout
    up = [int(v) for v in re.search(r"UPPER LIP px((?:\s+\d+){40})", out).group(1).split()][:28]; row = int(re.search(r"the line's row is y (\d+)", out).group(1)); assert row == LY[t]
    R = ns["D"][t]["R"]; T0 = R["T0"]; S = R["S"]; P0 = R["h"]["P"] * 1000.0; ly = LY[t]; xs = []; ns_ = []
    for x in range(624, 652):
        r0, c0, tid, shows = ns["cells_of"](R, x, ly - 3, x, ly - 1); ok = (tid >= 0) & (tid < len(T0)) & np.isin(shows, [1, 2]); iy, ix = np.nonzero(ok)
        if not len(iy): xs.append(float("nan")); ns_.append(0); continue
        tr = T0[tid[iy, ix]]; X = R["X"]; Y = R["Y"]; px = ix + c0 + 0.5; py = iy + r0 + 0.5; xa, ya, xb, yb, xc, yc = X[tr[:, 0]], Y[tr[:, 0]], X[tr[:, 1]], Y[tr[:, 1]], X[tr[:, 2]], Y[tr[:, 2]]
        d = (yb - yc) * (xa - xc) + (xc - xb) * (ya - yc); d = np.where(abs(d) < 1e-9, 1e-9, d); b0 = ((yb - yc) * (px - xc) + (xc - xb) * (py - yc)) / d; b1 = ((yc - ya) * (px - xc) + (xa - xc) * (py - yc)) / d
        B = np.clip(np.stack([b0, b1, 1 - b0 - b1], 1), 0, 1); B /= np.maximum(B.sum(1, keepdims=True), 1e-9); xs.append(float((B * P0[tr][:, :, 0]).sum(1).mean())); ns_.append(len(iy))
    xs = np.array(xs); fall = np.clip((31.0 - np.abs(xs)) / 8.0, 0, 1); up = np.array(up)
    print("== %s | still %s | the line's row y %d | cells to a px %d" % (t, STILL[t], ly, S * S))
    print("   column x      : " + " ".join("%5d" % x for x in range(624, 652)))
    print("   upper lip px  : " + " ".join("%5d" % v for v in up))
    print("   rest x, mm    : " + " ".join("%5.1f" % v for v in xs))
    print("   fall-off      : " + " ".join("%5.2f" % v for v in fall))
    print("   cells read    : " + " ".join("%5d" % v for v in ns_))
    none = up == 0; a = np.abs(xs)
    print("   columns with no upper lip read today: %d | of them beyond 31 mm: %d (x %s) | between 23 and 31 mm: %d (x %s) | within 23 mm: %d (x %s) | columns of the 28 beyond 31 mm in all: %d, between 23 and 31 mm: %d" % (
        int(none.sum()), int((none & (a > 31)).sum()), [624 + int(i) for i in np.nonzero(none & (a > 31))[0]], int((none & (a > 23) & (a <= 31)).sum()), [624 + int(i) for i in np.nonzero(none & (a > 23) & (a <= 31))[0]], int((none & (a <= 23)).sum()), [624 + int(i) for i in np.nonzero(none & (a <= 23))[0]], int((a > 31).sum()), int(((a > 23) & (a <= 31)).sum())))
