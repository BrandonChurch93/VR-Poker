"""black_lip_read.py -- Vince's head: A READ BY KEPT STILLS ALONE, following black_marks_read.py (B6003 (2)): on every kept seat rest still of the
five makes of the line's paint and of the placed pair, how many of the px my reader of record counts as LIP are BLACK. No make, no draw, no build,
no head file opened; it rules nothing and HAS NO BAR; no bar is offered on it (the marks were read before any bar).
Usage: black_lip_read.py   (no argument; under ulimit -v 3000000, python3 -B). It reads kept stills of 1280 x 720 px and writes nothing.
THE RULE, WRITTEN BEFORE ANY NUMBER OF THIS READ IS READ:
 BLACK: a px with Lum (Rec. 709 of its 8 bit values) under 30 (reader x2's rule on sheet m520, STATED by x2). Beside it: Lum under 50.
 THE READER: lips_rest_outline.py's recipe as it stands (x0 624, the line's row sought in y 363..369, 28 rows, redness q = 100 (R - G) / (R + G + B),
   threshold half-way from the skin's q to the peak's), the 28 columns x 624..651 free of the stick. The same lines as in black_marks_read.py.
 PER STILL: the line's row | px counted as UPPER LIP; of them black; of them Lum under 50; the middle Lum of the counted px | U1 (columns with no
   upper lip px) and U2 (middle height) as the reader gives them | THE SAME WITH BLACK PX NOT COUNTED: columns that hold no counted px of Lum 30 or
   over, and the middle count of such px a column | px counted as LOWER LIP; of them black; under 50; middle Lum | U4 middle and greatest | the middle
   Lum of the skin rows over the lips (the reader's 3 top rows) and under (its 3 bottom rows) | the Lum of the line's px, middle of the 28 columns.
 THE STILLS: every vince_<tier>_seat_rest.png kept under /tmp/vh/linepaint, linepaint2, linepaint3, linepaint4, linepaint5 (the first to the fifth make
   of the line's paint, by their folders: B_ the bare rest, J_<step> the join's rest at that step) and the placed pair's: /tmp/vh/joinrest/L_<step>_<tier>
   (the join's rest), /tmp/vh/normals/draw1_rough_placed (rough, bare), /tmp/vh/sheetT/placed_film (film, bare) where the file is there. A still not
   kept is said so, not guessed. Which head each folder's draw held is STATED by that folder's own draw.log and print, not read again here.
No line is cut. No word is said on how a still reads to the eye."""
import sys, os, resource
import numpy as np
from PIL import Image
sys.dont_write_bytecode = True
X0, YLO, YHI = 624, 363, 369
def rd(p):
    A = np.asarray(Image.open(p).convert("RGB")).astype(float); assert A.shape == (720, 1280, 3), (p, A.shape); L = 0.2126 * A[:, :, 0] + 0.7152 * A[:, :, 1] + 0.0722 * A[:, :, 2]
    S = A.sum(2); Q = np.where(S > 0, 100 * (A[:, :, 0] - A[:, :, 1]) / np.maximum(S, 1), 0); return L, Q
def reader(L, Q):
    mid = list(range(X0 + 13, X0 + 24)); rows = list(range(YLO, YHI + 1)); row = rows[int(np.argmin([L[y, mid].mean() for y in rows]))]; ya, yb = row - 14, row + 13; out = []
    for x in range(X0, X0 + 28):
        c = list(range(row - 2, row + 3)); y1 = c[int(np.argmin([L[y, x] for y in c]))]; rec = {"x": x, "y1": y1}
        for side, sgn, skinrows in (("u", -1, range(ya, ya + 3)), ("l", 1, range(yb - 2, yb + 1))):
            skin = float(np.mean([Q[y, x] for y in skinrows])); ys = [y1 + sgn * k for k in range(2, 9) if ya <= y1 + sgn * k <= yb]
            peak = max(Q[y, x] for y in ys); thr = skin + (peak - skin) / 2; h = 0
            if peak - skin >= 2.0:
                h = 1; k = 2
                while ya <= y1 + sgn * k <= yb and Q[y1 + sgn * k, x] >= thr: h += 1; k += 1
            rec[side] = h
        out.append(rec)
    return row, ya, yb, out
med = lambda v: float(np.median(v)) if len(v) else float("nan")
def say(name, p):
    if not os.path.exists(p): print("   %-22s | NOT KEPT: %s" % (name, p)); return
    L, Q = rd(p); row, ya, yb, cols = reader(L, Q); o = []
    for side, sgn in (("u", -1), ("l", 1)):
        lum = [[L[c["y1"] + sgn * k, c["x"]] for k in range(1, c[side] + 1)] for c in cols]; flat = np.array([v for l in lum for v in l]); h = np.array([c[side] for c in cols]); nb = np.array([sum(1 for v in l if v >= 30) for l in lum])
        o.append((len(flat), int((flat < 30).sum()), int((flat < 50).sum()), med(flat), int((h == 0).sum()), med(h), int(h.max()), int((nb == 0).sum()), med(nb)))
    u, l = o; skinU = med(L[ya:ya + 3, X0:X0 + 28]); skinL = med(L[yb - 2:yb + 1, X0:X0 + 28]); ln = med([L[c["y1"], c["x"]] for c in cols])
    print("   %-22s | row y %d | upper lip px %d; black %d; under 50 %d; middle Lum %.1f | U1 %d, U2 %.1f | black not counted: columns with none %d, middle %.1f | lower lip px %d; black %d; under 50 %d; middle Lum %.1f | U4 %.1f and %d | skin Lum over %.1f, under %.1f | the line's px Lum %.1f" % (name, row, u[0], u[1], u[2], u[3], u[4], u[5], u[7], u[8], l[0], l[1], l[2], l[3], l[5], l[6], skinU, skinL, ln))
print("black_lip_read.py: BLACK = Lum under 30; the reader of record on every kept seat rest still; the 28 columns x 624..651")
for tier in ("rough", "film"):
    print("===== %s, THE PLACED PAIR" % tier.upper())
    for s in ("C", "P10", "P00", "P20", "B25", "B00"): say("placed, join's rest %s" % s, "/tmp/vh/joinrest/L_%s_%s/vince_%s_seat_rest.png" % (s, tier, tier))
    say("placed, bare rest", ("/tmp/vh/normals/draw1_rough_placed" if tier == "rough" else "/tmp/vh/sheetT/placed_film") + "/vince_%s_seat_rest.png" % tier)
    for n, d in ((1, "linepaint"), (2, "linepaint2"), (3, "linepaint3"), (4, "linepaint4"), (5, "linepaint5")):
        print("===== %s, MAKE %d OF THE LINE'S PAINT (/tmp/vh/%s)" % (tier.upper(), n, d))
        for s in ("C", "P10", "P00", "P20", "B25", "B00"): say("make %d, join's rest %s" % (n, s), "/tmp/vh/%s/J_%s_%s/vince_%s_seat_rest.png" % (d, s, tier, tier))
        say("make %d, bare rest" % n, "/tmp/vh/%s/B_%s/vince_%s_seat_rest.png" % (d, tier, tier))
print("ended; peak memory %d MB" % (resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024))
