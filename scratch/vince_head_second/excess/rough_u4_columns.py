"""rough_u4_columns.py -- Vince's head, ROUGH: U4 AT THE SIX STEPS COLUMN BY COLUMN, from stills as drawn alone. No sum, no make, no draw, no head file
read or written; it rules nothing, has no bar and was asked by no one (done while the lead rules, named in Report 260). Usage: rough_u4_columns.py
WHY: the fourth make closed NOT MET on rough U4 at P10 (middle 1.0 with the placed pair, 2.0 with the make) and at P00 (1.0, then 1.5). On film
(film_u4_columns.print.txt) the placed pair's middle of 1.0 at the bare rest stands in 10 columns on the one px two below the line's row. This read
asks the same of rough, where both ends are stills as drawn.
THE STILLS, seat, 1280 x 720, all drawn before this tool existed: the placed pair's held stills /tmp/vh/joinrest/L_<step>_rough/vince_rough_seat_rest.png
and the fourth make's /tmp/vh/linepaint4/J_<step>_rough/vince_rough_seat_rest.png, steps C, P20, P10, P00, B25, B00.
U4 is the recipe of rows_of() (/tmp/vh/fifth/line_set_search2.py, lips_rest_outline.py's recipe): for each of the 28 columns x 624..651 the height of
the lower lip's red below the line; the bar: a middle (median) of 1.0 and a greatest of no more than 9. The red number of a px is
100 (R - G) / (R + G + B); the height is 0 if the peak stands less than 2.0 over the skin's number, else 1 plus the px counted down from 2 below the
line's row while their red number is no less than the half-way mark between skin and peak.
WHAT IT PRINTS for each step: (1) the 28 heights, placed then made, with middle and greatest; the tool's column recipe is first tried against
rows_of() on each still, and at P10 and P00 against the heights of record in /tmp/vh/linepaint4/line_paint_4.steps5.print.txt, and says EQUAL or
DIFFER; (2) for the placed still's columns of height 1 and the made still's columns of height 2 or more: how far the px two below the line's row
stands from the half-way mark; (3) for each column whose height is 1 or less in one still and 2 or more in the other: the line's row, the skin's
number, the peak, the mark and the red number down the column in both stills, and the px two below the line's row in R G B in both.
Run under ulimit -v 3000000 with python3 -B. No line is cut."""
import sys, os, re, resource, time, hashlib
import numpy as np
from PIL import Image
sys.dont_write_bytecode = True; T00 = time.time()
S2 = open("/tmp/vh/fifth/line_set_search2.py").read(); exec(S2[S2.index("def rows_of("):S2.index("def green(")])


def cols_of(A):
    """rows_of()'s recipe for the lower side, column by column, keeping what it reads."""
    L = 0.2126 * A[:, :, 0] + 0.7152 * A[:, :, 1] + 0.0722 * A[:, :, 2]; S_ = A.sum(2); Q = np.where(S_ > 0, 100 * (A[:, :, 0] - A[:, :, 1]) / np.maximum(S_, 1), 0)
    X0 = 624; mid = list(range(X0 + 13, X0 + 24)); ys = list(range(363, 369 + 1)); row = ys[int(np.argmin([L[y, mid].mean() for y in ys]))]; ya, yb = row - 14, row + 13; out = []
    for x in range(X0, X0 + 28):
        y1 = row - 2 + int(np.argmin(L[row - 2:row + 3, x])); skin = float(np.mean([Q[y, x] for y in range(yb - 2, yb + 1)])); yy = [y1 + k for k in range(2, 9) if ya <= y1 + k <= yb]; peak = max(Q[y, x] for y in yy); thr = skin + (peak - skin) / 2; h = 0
        if peak - skin >= 2.0:
            h = 1; k = 2
            while ya <= y1 + k <= yb and Q[y1 + k, x] >= thr: h += 1; k += 1
        out.append({"x": x, "y1": y1, "skin": skin, "peak": peak, "thr": thr, "h": h, "tall": peak - skin >= 2.0, "q2": float(Q[y1 + 2, x]), "rgb": tuple(int(v) for v in A[y1 + 2, x]), "q": [float(Q[y, x]) for y in range(y1 + 2, yb + 1)]})
    return row, out


REC = open("/tmp/vh/linepaint4/line_paint_4.steps5.print.txt").read()
def of_record(step, who):
    m = re.search(r"^ %s %s +((?:\d+ ?){28})$" % (step, who), REC, re.M); return [int(v) for v in m.group(1).split()] if m else None
STEPS = ["C", "P20", "P10", "P00", "B25", "B00"]; allsame = True
for N in STEPS:
    P = {"placed": "/tmp/vh/joinrest/L_%s_rough/vince_rough_seat_rest.png" % N, "made": "/tmp/vh/linepaint4/J_%s_rough/vince_rough_seat_rest.png" % N}; C = {}; same = True; rec = []
    for who in ("placed", "made"):
        A = np.asarray(Image.open(P[who]).convert("RGB")).astype(float); assert A.shape == (720, 1280, 3); row, cs = cols_of(A); r = rows_of(A); C[who] = (row, cs, r); same &= (row == r["row"]) and np.array_equal(np.array([c["h"] for c in cs]), r["lo"])
        o = of_record(N, who)
        if o is not None: rec.append("%s %s" % (who, "EQUAL" if o == [c["h"] for c in cs] else "DIFFER"))
    allsame &= same
    print("===== step %s: (1) THE 28 COLUMNS' HEIGHTS OF THE LOWER LIP'S RED (the tool's column recipe against rows_of() on both stills: %s; against the heights of record in line_paint_4.steps5.print.txt: %s)" % (N, "EQUAL" if same else "DIFFER", ", ".join(rec) if rec else "none of record for this step"))
    for who in ("placed", "made"): print("   %-6s still %s, %d B, sha256 %s" % (who, P[who], os.path.getsize(P[who]), hashlib.sha256(open(P[who], "rb").read()).hexdigest()))
    print("   %-8s | row y | %s | middle | greatest | columns of 2 or more | columns of 0 | U4" % ("column x", " ".join("%3d" % x for x in range(624, 652))))
    for who in ("placed", "made"):
        row, cs, r = C[who]; h = np.array([c["h"] for c in cs]); print("   %-8s | %5d | %s | %6.1f | %8d | %20d | %12d | %s" % (who, row, " ".join("%3d" % v for v in h), float(np.median(h)), int(h.max()), int((h >= 2).sum()), int((h == 0).sum()), "MET" if float(np.median(h)) == 1.0 and int(h.max()) <= 9 else "NOT MET"))
    for who in ("placed", "made"): row, cs, r = C[who]; print("   %-8s | line's row y1 by column: %s" % (who, " ".join("%3d" % c["y1"] for c in cs)))
    print("===== step %s: (2) THE PX TWO BELOW THE LINE'S ROW AGAINST THE HALF-WAY MARK (mark less the px's red number; over 0 the count stops at 1, at 0 or under it runs on)" % N)
    for who in ("placed", "made"):
        row, cs, r = C[who]; one = [c for c in cs if c["h"] == 1]; two = [c for c in cs if c["h"] >= 2]
        d1 = sorted(c["thr"] - c["q2"] for c in one); d2 = sorted(c["q2"] - c["thr"] for c in two)
        print("   %-6s: columns of height 1: %d; the px stands under the mark by %s; of them under by less than 0.25: %d, by less than 0.5: %d, by less than 1.0: %d" % (who, len(one), ("%.2f to %.2f (middle %.2f)" % (d1[0], d1[-1], float(np.median(d1)))) if d1 else "-", sum(1 for v in d1 if v < 0.25), sum(1 for v in d1 if v < 0.5), sum(1 for v in d1 if v < 1.0)))
        print("   %-6s: columns of height 2 or more: %d; the px stands at or over the mark by %s; of them over by less than 0.25: %d, by less than 0.5: %d, by less than 1.0: %d" % (who, len(two), ("%.2f to %.2f (middle %.2f)" % (d2[0], d2[-1], float(np.median(d2)))) if d2 else "-", sum(1 for v in d2 if v < 0.25), sum(1 for v in d2 if v < 0.5), sum(1 for v in d2 if v < 1.0)))
    turn = [(a, b) for a, b in zip(C["placed"][1], C["made"][1]) if (a["h"] <= 1) != (b["h"] <= 1)]
    print("===== step %s: (3) THE COLUMNS OF HEIGHT 1 OR LESS IN ONE STILL AND 2 OR MORE IN THE OTHER: %d (placed 1 or less and made 2 or more: %d; placed 2 or more and made 1 or less: %d)" % (N, len(turn), sum(1 for a, b in turn if a["h"] <= 1), sum(1 for a, b in turn if a["h"] > 1)))
    for a, b in turn:
        for who, c in (("placed", a), ("made", b)):
            print("   x %d %-6s: height %d | line's row y %d | skin %.2f | peak %.2f | half-way mark %.2f | the px two below the line's row, y %d: R G B %d %d %d, red number %.2f, mark less it %.2f | red number down from that px: %s" % (c["x"], who, c["h"], c["y1"], c["skin"], c["peak"], c["thr"], c["y1"] + 2, c["rgb"][0], c["rgb"][1], c["rgb"][2], c["q2"], c["thr"] - c["q2"], " ".join("%.1f" % q for q in c["q"])))
print("the tool's column recipe against rows_of() on all twelve stills: %s" % ("EQUAL" if allsame else "DIFFER"))
print("ended after %d s; peak memory %d MB" % (time.time() - T00, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024))
