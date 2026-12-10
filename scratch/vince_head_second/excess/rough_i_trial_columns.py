"""rough_i_trial_columns.py -- Vince's head, ROUGH: PICTURE I's MISS COUNTED IN COLUMNS ON MAKES THAT WERE DRAWN, by sum. No make, no draw, no head file
written; it rules nothing, has no bar and was asked by no one (done while the lead rules, named in Report 262). Usage: rough_i_trial_columns.py
<the placed rough file> <scratch folder>.
WHY: S92 reads U4 green at every pose that must stay green by picture I alone, with 2 columns to spare at P10 and P00 (line_set_margin.print.txt,
rough_s92_columns.print.txt). How far picture I stands from a draw is known only row by row (line_set_search2's trials). This read counts it in
columns, the unit S92's spare is counted in.
THE MODEL is line_set_search2.py's as it stands (run from its imports to its sets by rule). It holds at C (the join's rest) and at the bare rest the
third make's drawn still (168 dark) and at C the second make's drawn still (75 dark) beside the placed pair's held still (no paint) and the fourth
make's drawn still (133 dark).
THE TRIALS, each a set whose draw exists, summed from stills that are NOT that draw:
   T1  the fourth make's set (133) at C and at the bare rest, against the fourth make's still as drawn, in three pictures:
       I  between the placed still and the third make's still (window_I with far = T);
       A  the placed still summed to the set;
       T  the third make's still summed to the set (35 points taken out of 168: picture B's kind over a short way).
   T2  the second make's set (75) at C, against the second make's still as drawn, in the same three pictures.
FOR EACH it prints the 28 heights of the lower lip's red (x 624..651) of the draw and of each picture, U4's middle and greatest, the columns of 1 or
less and "to spare" (that count less 15), and against the draw: columns whose height differs, columns that stand on the other side of 1 | 2
(1 or less in one, 2 or more in the other), and the difference in the count of columns of 1 or less (picture less draw).
The tool's column recipe (rough_s92_columns.py's cols_of, its text run as it stands) is first tried against rows_of() on each picture.
Run from the clone under ulimit -v 3000000 with python3 -B. No line is cut."""
import sys, os, io, contextlib, resource, time
import numpy as np
sys.dont_write_bytecode = True; T00 = time.time()
SL2 = open("/tmp/vh/fifth/line_set_search2.py").read(); buf2 = io.StringIO()
with contextlib.redirect_stdout(buf2): exec(SL2[SL2.index("import sys, os, io, json, time"):SL2.index("RULES = [(")])
CS = open("/tmp/vh/film9/rough_s92_columns.py").read(); exec(CS[CS.index("def cols_of("):CS.index("allsame = True; SP = {}")])
print("rough_i_trial_columns.py: line_set_search2.py's model run as it stands (%d lines of its print held back); the placed rough file %s, blob %s, %d B" % (len(buf2.getvalue().splitlines()), glb, blob(glb), os.path.getsize(glb)))
S4 = IN4.astype(int); S2_ = IN2.astype(int); ONES = np.ones(NP_, int)
print("the sets: the fourth make's %d of the 168; the second make's %d, of them among the 168: %d (the model lays only the 168)" % (int(S4.sum()), 75, int(S2_.sum())))
TRIALS = [("T1", "C", "the fourth make's set (133)", S4, "B"), ("T1", "bare", "the fourth make's set (133)", S4, "B"), ("T2", "C", "the second make's set (75)", S2_, "S")]; allsame = True; SUM = []
for tn, N, what, st, drawn in TRIALS:
    d = M[N]; PIC = [("the draw", d["base"][drawn][0]), ("I (placed, third)", window_I(N, st, "T")), ("A (from placed)", window(N, "A", st)), ("T (from third)", window(N, "T", st))]
    ends = [("placed drawn", d["base"]["A"][0]), ("third drawn", d["base"]["T"][0])]; C = {}; same = True
    for nm, W in PIC + ends:
        row, cs = cols_of(W, WX0, WY0); r = rows_of(W, WX0, WY0); C[nm] = (row, np.array([c["h"] for c in cs])); same &= (row == r["row"]) and np.array_equal(C[nm][1], r["lo"])
    allsame &= same
    print("===== %s at %s: %s against its draw (%s) (the tool's column recipe against rows_of() on the 6 pictures: %s)" % (tn, N, what, d["base"][drawn][3], "EQUAL" if same else "DIFFER"))
    print("   %-18s | row y | %s | middle | greatest | columns of 1 or less | to spare | U4" % ("column x", " ".join("%3d" % x for x in range(624, 652))))
    for nm, _ in ends + PIC:
        row, h = C[nm]; print("   %-18s | %5d | %s | %6.1f | %8d | %20d | %8d | %s" % (nm, row, " ".join("%3d" % v for v in h), float(np.median(h)), int(h.max()), int((h <= 1).sum()), int((h <= 1).sum()) - 15, "MET" if float(np.median(h)) == 1.0 and int(h.max()) <= 9 else "NOT MET"))
    hd = C["the draw"][1]
    for nm, _ in PIC[1:]:
        h = C[nm][1]; dif = int((h != hd).sum()); oth = (h <= 1) != (hd <= 1); dc = int((h <= 1).sum()) - int((hd <= 1).sum())
        print("   %-18s against the draw: columns whose height differs %d of 28; on the other side of 1 | 2: %d (1 or less in the picture and 2 or more in the draw: %d; the other way: %d), at x %s; columns of 1 or less, picture less draw: %+d; middle %.1f against %.1f; greatest %d against %d" % (
            nm, dif, int(oth.sum()), int((oth & (h <= 1)).sum()), int((oth & (h > 1)).sum()), " ".join(str(624 + i) for i in np.nonzero(oth)[0]) or "-", dc, float(np.median(h)), float(np.median(hd)), int(h.max()), int(hd.max())))
        SUM.append((tn, N, nm, dif, int(oth.sum()), dc, float(np.median(h)), float(np.median(hd)), int(h.max()), int(hd.max())))
print("===== THE WHOLE IN ONE TABLE: each picture against the draw")
print("   trial | pose | picture            | columns whose height differs | on the other side of 1 | 2 | columns of 1 or less, picture less draw | middle, picture and draw | greatest, picture and draw")
for tn, N, nm, dif, oth, dc, m1, m0, g1, g0 in SUM: print("   %-5s | %-4s | %-18s | %28d | %26d | %+39d | %-24s | %d and %d" % (tn, N, nm, dif, oth, dc, "%.1f and %.1f" % (m1, m0), g1, g0))
print("the tool's column recipe against rows_of() on all 18 pictures: %s" % ("EQUAL" if allsame else "DIFFER"))
print("ended after %d s; peak memory %d MB" % (time.time() - T00, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024))
