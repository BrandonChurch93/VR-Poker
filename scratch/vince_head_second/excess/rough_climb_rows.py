"""rough_climb_rows.py -- Vince's head, ROUGH: THE FULL ROWS of the sets on the climb of rough_gate_reads.py (part 1), by line_set_search2.py's model.
No make, no draw, no head file written; it rules nothing and moves no bar. Usage: rough_climb_rows.py <the placed rough file> <scratch folder>.
WHY: rough_gate_reads.py climbed by picture B on U4's spare at four poses alone and reached sets that read 0 or more there; it read no other row.
THE SETS (10): K0 = the fourth make's 133 dark with 1689 OUT; K1 = K0 with 1875 OUT; K2 = K1 with 1782 OUT; K3 = K2 with 1748 OUT; K4 = K3 with 1863
LIGHT 0.5; K5 = K4 with 1740 LIGHT 0.5; K6 = K5 with 1770 OUT; K7 = K6 with 732 OUT; K8 = K7 with 1857 OUT; K9 = K8 with 7343 OUT (the moves as
rough_gate_reads.py's print has them, in its order).
FOR EACH SET, by pictures I, A and B at the seven poses: line_set_search2.py's own fmt line (every row with its bar; R1 against 0.51 at C and 0.484
at bare), the columns of U4 at 1 or less less 15 ("spare"), and "green gone red" = the rows green with the placed pair that the set reads red, R1's
bar with them. Then, for each set: does it keep every such row by A and by B both (the rule of the lead's B5975 (5) (b) to (e) as line_set_search2.py
reads it), and by I. The px outside the mouth box at the laugh (B5975 (5) (a)) are not summed here: every set is a part of the fourth make's 133.
Run from the clone under ulimit -v 3000000 with python3 -B. No line is cut."""
import sys, os, io, contextlib, resource, time
import numpy as np
sys.dont_write_bytecode = True; T00 = time.time()
SL2 = open("/tmp/vh/fifth/line_set_search2.py").read(); buf2 = io.StringIO()
with contextlib.redirect_stdout(buf2): exec(SL2[SL2.index("import sys, os, io, json, time"):SL2.index("RULES = [(")])
print("rough_climb_rows.py: line_set_search2.py's model run as it stands (%d lines of its print held back); the placed rough file %s, blob %s, %d B" % (len(buf2.getvalue().splitlines()), glb, blob(glb), os.path.getsize(glb)))
jx = {int(p): j for j, p in enumerate(PTS)}; MOVES = [(1689, 0), (1875, 0), (1782, 0), (1748, 0), (1863, 3), (1740, 3), (1770, 0), (732, 0), (1857, 0), (7343, 0)]; cur = ALL.copy(); SETS = []; ORDER = list(M)
for i, (p, s) in enumerate(MOVES): assert cur[jx[p]] == 1; cur = cur.copy(); cur[jx[p]] = s; SETS.append(("K%d" % i, cur, " ".join("%d %s" % (q, SN[t]) for q, t in MOVES[:i + 1])))
assert int((SETS[-1][1] == 1).sum()) == 123 and int((SETS[-1][1] == 3).sum()) == 2
SUM = []
for name, st, how in SETS:
    print("===== %s: the 133 dark with %s (DARK %d, LIGHT 0.5 %d, OUT of the 133: %d)" % (name, how, int((st == 1).sum()), int((st == 3).sum()), int(((st == 0) & IN4).sum()))); ok = {}
    for pn in ("I", "A", "B"):
        red = []; sp = []
        for N in ORDER:
            r = rows_of(window_I(N, st) if pn == "I" else window(N, pn, st), WX0, WY0); g = green(r, N); n1 = int((r["lo"] <= 1).sum()); sp.append(n1 - 15)
            red += ["%s %s" % (N, k) for k in ("R1", "R2", "U1", "U2", "U3", "U4") if k in g and not g[k] and (k == "R1" or NEED[N][k])]
            print("   %-4s %s: %s | spare %d" % (N, pn, fmt(r, N, NEED[N]), n1 - 15))
        ok[pn] = red; print("   %s by %s: spare %s | green gone red: %s" % (name, pn, " ".join(str(v) for v in sp), "; ".join(red) or "none"))
    SUM.append((name, how, ok))
print("===== IN SHORT: the set | green gone red by A | by B | by I | keeps every such row by A and B both")
for name, how, ok in SUM: print("   %s | A: %s | B: %s | I: %s | %s" % (name, "; ".join(ok["A"]) or "none", "; ".join(ok["B"]) or "none", "; ".join(ok["I"]) or "none", "YES" if not ok["A"] and not ok["B"] else "NO"))
print("ended after %d s; peak memory %d MB" % (time.time() - T00, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024))
