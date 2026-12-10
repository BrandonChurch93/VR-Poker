"""rough_s92_columns.py -- Vince's head, ROUGH: THE SET S92's U4 COLUMN BY COLUMN, by sum. No make, no draw, no head file written; it rules nothing,
has no bar and was asked by no one (done while the lead rules, named in Report 261). Usage: rough_s92_columns.py <the placed rough file> <scratch folder>.
WHY: by the rule as first written (pictures A and B both) no set passes on rough; S92 (of the fourth make's 133: the 41 LOWER-side points that are
not the line's own OUT, the 92 others DARK) reads green by pictures I and A at the seven poses and misses by B (Reports 252 to 254). The open
question with the lead is whether a make may stand on I and A. This read says how many columns S92 has to spare in each picture, and how near its
columns stand to turning; rough_u4_columns.print.txt read that a column turns on the one px two below the line's row.
THE MODEL is line_set_search2.py's as it stands (its text run from its imports to its sets by rule; seven poses: the six steps C, P20, P10, P00, B25,
B00 and the bare rest; pictures A: the placed pair's held still summed to a set; B: the fourth make's drawn still summed to a set; I: between both).
U4 is the recipe of rows_of(): for each of the 28 columns x 624..651 the height of the lower lip's red below the line; the bar: a middle (median) of
1.0 and a greatest of no more than 9. With no column of 0 the middle is 1.0 while 15 or more of the 28 columns read 1 or less; "to spare" below is
the count of columns of 1 or less, less 15 (under 0: the middle is over 1.0).
WHAT IT PRINTS for each pose:
   (1) the 28 heights in: the placed still as drawn, the fourth make's still as drawn, A summed to the 133, B summed to no paint, and S92 in I, A and
       B, each with middle, greatest, columns of 1 or less, to spare, columns of 0 and U4's mark; the tool's column recipe is first tried against
       rows_of() on each picture and says EQUAL or DIFFER;
   (2) for S92 in I, A and B and for the placed still: of the columns of height 1, how far the px two below the line's row stands under its
       half-way mark (least, middle, and how many by less than 0.25, 0.5 and 1.0);
   (3) the columns the fourth make turned (1 or less placed, 2 or more made): S92's height there in I, A and B and that px's R and red number.
Run from the clone under ulimit -v 3000000 with python3 -B. No line is cut."""
import sys, os, io, contextlib, resource, time
import numpy as np
sys.dont_write_bytecode = True; T00 = time.time()
SL2 = open("/tmp/vh/fifth/line_set_search2.py").read(); buf2 = io.StringIO()
with contextlib.redirect_stdout(buf2): exec(SL2[SL2.index("import sys, os, io, json, time"):SL2.index("RULES = [(")])
print("rough_s92_columns.py: line_set_search2.py's model run as it stands (%d lines of its print held back); the placed rough file %s, blob %s, %d B; %d s to here, peak memory %d MB" % (len(buf2.getvalue().splitlines()), glb, blob(glb), os.path.getsize(glb), time.time() - T00, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024))
S92 = st_of(~(lo_ & ~own)); assert int((S92 == 1).sum()) == 92 and int(((S92 == 0) & IN4).sum()) == 41 and int((S92[~IN4] == 0).all()) == 1
print("S92: DARK %d, OUT of the 133: %d (LOWER side and not the line's own: %d); OUT by number: %s" % (int((S92 == 1).sum()), int(((S92 == 0) & IN4).sum()), int((lo_ & ~own & IN4).sum()), " ".join(str(int(v)) for v in PTS[(S92 == 0) & IN4])))


def cols_of(A, ox=0, oy=0):
    """rows_of()'s recipe for the lower side, column by column, keeping what it reads."""
    L = 0.2126 * A[:, :, 0] + 0.7152 * A[:, :, 1] + 0.0722 * A[:, :, 2]; S_ = A.sum(2); Q = np.where(S_ > 0, 100 * (A[:, :, 0] - A[:, :, 1]) / np.maximum(S_, 1), 0)
    X0 = 624 - ox; mid = list(range(X0 + 13, X0 + 24)); ys = list(range(363 - oy, 369 - oy + 1)); row = ys[int(np.argmin([L[y, mid].mean() for y in ys]))]; ya, yb = row - 14, row + 13; out = []
    for x in range(X0, X0 + 28):
        y1 = row - 2 + int(np.argmin(L[row - 2:row + 3, x])); skin = float(np.mean([Q[y, x] for y in range(yb - 2, yb + 1)])); yy = [y1 + k for k in range(2, 9) if ya <= y1 + k <= yb]; peak = max(Q[y, x] for y in yy); thr = skin + (peak - skin) / 2; h = 0
        if peak - skin >= 2.0:
            h = 1; k = 2
            while ya <= y1 + k <= yb and Q[y1 + k, x] >= thr: h += 1; k += 1
        out.append({"x": x + ox, "y1": y1 + oy, "thr": thr, "h": h, "q2": float(Q[y1 + 2, x]), "r": int(A[y1 + 2, x, 0])})
    return row + oy, out


allsame = True; SP = {}
for N in M:
    d = M[N]; PIC = [("placed drawn", d["base"]["A"][0]), ("fourth drawn", d["base"]["B"][0]), ("A to the 133", window(N, "A", ALL)), ("B to no paint", window(N, "B", NONE)), ("S92 by I", window_I(N, S92)), ("S92 by A", window(N, "A", S92)), ("S92 by B", window(N, "B", S92))]
    C = {}; same = True
    for nm, W in PIC:
        row, cs = cols_of(W, WX0, WY0); r = rows_of(W, WX0, WY0); C[nm] = (row, cs); same &= (row == r["row"]) and np.array_equal(np.array([c["h"] for c in cs]), r["lo"])
    allsame &= same
    print("===== %s: (1) THE 28 COLUMNS' HEIGHTS OF THE LOWER LIP'S RED (the tool's column recipe against rows_of() on the 7 pictures: %s; U4 with the placed pair's held still: %s)" % (N, "EQUAL" if same else "DIFFER", "green, a set must keep it" if NEED[N]["U4"] else "red"))
    print("   %-14s | row y | %s | middle | greatest | columns of 1 or less | to spare | columns of 0 | U4" % ("column x", " ".join("%3d" % x for x in range(624, 652))))
    for nm, _ in PIC:
        row, cs = C[nm]; h = np.array([c["h"] for c in cs]); sp = int((h <= 1).sum()) - 15; SP[(N, nm)] = (float(np.median(h)), int(h.max()), sp)
        print("   %-14s | %5d | %s | %6.1f | %8d | %20d | %8d | %12d | %s" % (nm, row, " ".join("%3d" % v for v in h), float(np.median(h)), int(h.max()), int((h <= 1).sum()), sp, int((h == 0).sum()), "MET" if float(np.median(h)) == 1.0 and int(h.max()) <= 9 else "NOT MET"))
    print("===== %s: (2) THE COLUMNS OF HEIGHT 1: THE PX TWO BELOW THE LINE'S ROW UNDER ITS HALF-WAY MARK (mark less the px's red number)" % N)
    for nm in ("placed drawn", "S92 by I", "S92 by A", "S92 by B"):
        d1 = sorted(c["thr"] - c["q2"] for c in C[nm][1] if c["h"] == 1)
        print("   %-14s: columns of height 1: %d; under the mark by %s; by less than 0.25: %d, by less than 0.5: %d, by less than 1.0: %d" % (nm, len(d1), ("%.2f to %.2f (middle %.2f)" % (d1[0], d1[-1], float(np.median(d1)))) if d1 else "-", sum(1 for v in d1 if v < 0.25), sum(1 for v in d1 if v < 0.5), sum(1 for v in d1 if v < 1.0)))
    turned = [i for i in range(28) if C["placed drawn"][1][i]["h"] <= 1 and C["fourth drawn"][1][i]["h"] >= 2]
    print("===== %s: (3) THE %d COLUMNS THE FOURTH MAKE TURNED (1 or less placed, 2 or more made): height, and the px two below the line's row: its R and its red number less the mark (0 or over: the count runs on)" % (N, len(turned)))
    for i in turned:
        print("   x %d: %s" % (624 + i, " | ".join("%s height %d, R %d, %.2f" % (nm, C[nm][1][i]["h"], C[nm][1][i]["r"], C[nm][1][i]["q2"] - C[nm][1][i]["thr"]) for nm in ("placed drawn", "fourth drawn", "S92 by I", "S92 by A", "S92 by B"))))
    for nm in ("S92 by I", "S92 by A", "S92 by B"): print("   of those %d columns %s reads 1 or less in %d and 2 or more in %d" % (len(turned), nm, sum(1 for i in turned if C[nm][1][i]["h"] <= 1), sum(1 for i in turned if C[nm][1][i]["h"] >= 2)))
print("===== THE WHOLE IN ONE TABLE: U4's middle, greatest and columns to spare (columns of 1 or less, less 15), by pose and picture")
print("   %-5s | %-22s | %s" % ("pose", "U4 with the placed pair", " | ".join("%-18s" % nm for nm in ("placed drawn", "fourth drawn", "A to the 133", "B to no paint", "S92 by I", "S92 by A", "S92 by B"))))
for N in M: print("   %-5s | %-22s | %s" % (N, "green" if NEED[N]["U4"] else "red", " | ".join("%-18s" % ("%.1f, %d, spare %d" % SP[(N, nm)]) for nm in ("placed drawn", "fourth drawn", "A to the 133", "B to no paint", "S92 by I", "S92 by A", "S92 by B"))))
print("the tool's column recipe against rows_of() on all 49 pictures: %s" % ("EQUAL" if allsame else "DIFFER"))
print("ended after %d s; peak memory %d MB" % (time.time() - T00, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024))
