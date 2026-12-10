"""rough_s92_one_out.py -- Vince's head, ROUGH: S92 WITH ONE POINT OUT, AND WITH 1756 LIGHTER, by line_set_search2.py's model. No make, no draw, no head
file written; it rules nothing, has no bar and was asked by no one (done while the lead rules, named in Report 264). Usage: rough_s92_one_out.py
<the placed rough file> <scratch folder>.
WHY: rough_s92_feed.print.txt names the 12 dark points of S92 that feed the px two below the line's row (the px that decides a column of U4) in a
column of height 1 at P10, P00, B00 or the bare rest; all 12 out together gain at most 1 column by picture I and put R2 at B25 over 20. This read
asks whether ONE of them out, 1756 first (the one that is not the line's own and feeds the most columns), widens U4's spare at P10 and P00.
THE SETS (15): S92 itself; S92 with each of the 12 OUT alone; S92 with 1756 LIGHT 0.25; S92 with 1756 LIGHT 0.5. The states are line_set_search2.py's
own and no other: OUT (the placed colour), DARK (the placed colour times 0.08), LIGHT 0.25 and LIGHT 0.5 (the placed colour times 0.25 or 0.5,
rounded as lip_shade.py rounds). Report 264 named "0.25, 0.5, 0.75 of its dark": the tool has no such state; what is run is said here.
FOR EACH SET, by pictures I, A and B (line_set_search2's window_I and window), at the seven poses C, P20, P10, P00, B25, B00, bare:
   "spare" = the columns of U4 that read 1 or less, less 15 (15 of 28 hold the middle at 1.0); U4 as middle/greatest; R2; R1 at C and at bare;
   "green gone red" = every row that is green with the placed pair's held still (NEED) and red with the set, by pose and name, R1 against its bar
   at C (0.51) and at bare (0.484) with it; "none" if there is none.
A set takes points out of S92 or paints one lighter and adds none, so it puts no paint where S92 puts none; the px outside the mouth box are not
summed here.
Run from the clone under ulimit -v 3000000 with python3 -B. No line is cut."""
import sys, os, io, contextlib, resource, time
import numpy as np
sys.dont_write_bytecode = True; T00 = time.time()
SL2 = open("/tmp/vh/fifth/line_set_search2.py").read(); buf2 = io.StringIO()
with contextlib.redirect_stdout(buf2): exec(SL2[SL2.index("import sys, os, io, json, time"):SL2.index("RULES = [(")])
print("rough_s92_one_out.py: line_set_search2.py's model run as it stands (%d lines of its print held back); the placed rough file %s, blob %s, %d B" % (len(buf2.getvalue().splitlines()), glb, blob(glb), os.path.getsize(glb)))
S92 = st_of(~(lo_ & ~own)); assert int((S92 == 1).sum()) == 92 and int(((S92 == 0) & IN4).sum()) == 41
TWELVE = [1686, 1756, 1764, 1770, 1777, 1852, 1866, 1867, 1874, 7331, 7347, 7362]; jx = {int(p): j for j, p in enumerate(PTS)}
for p in TWELVE: assert S92[jx[p]] == 1
def with_(p, s): x = S92.copy(); x[jx[p]] = s; return x
SETS = [("S92 itself", S92)] + [("S92 with %d OUT (%s%s)" % (p, side[jx[p]], ", the line's own" if own[jx[p]] else ", not the line's own"), with_(p, 0)) for p in TWELVE] + [("S92 with 1756 LIGHT 0.25", with_(1756, 2)), ("S92 with 1756 LIGHT 0.5", with_(1756, 3))]
ORDER = list(M); print("the poses in order: %s | rows green with the placed pair: %s" % (" ".join(ORDER), "; ".join("%s: %s" % (N, " ".join(k for k in ("R2", "U1", "U2", "U3", "U4") if NEED[N][k]) or "none") for N in ORDER)))
BASE = {}; SUM = []
for name, st in SETS:
    print("===== %s (DARK %d, LIGHT 0.25 %d, LIGHT 0.5 %d, OUT of the 133: %d)" % (name, int((st == 1).sum()), int((st == 2).sum()), int((st == 3).sum()), int(((st == 0) & IN4).sum())))
    for pn in ("I", "A", "B"):
        sp = []; u4 = []; r2 = []; r1 = []; red = []
        for N in ORDER:
            r = rows_of(window_I(N, st) if pn == "I" else window(N, pn, st), WX0, WY0); g = green(r, N); sp.append(int((r["lo"] <= 1).sum()) - 15); u4.append("%.1f/%d" % (r["U4m"], r["U4g"])); r2.append("%.1f" % r["R2"])
            if N in R1BAR: r1.append("%s %.3f" % (N, r["R1"]))
            red += ["%s %s" % (N, k) for k in ("R1", "R2", "U1", "U2", "U3", "U4") if k in g and not g[k] and (k == "R1" or NEED[N][k])]
        if name == "S92 itself": BASE[pn] = sp
        d = [a - b for a, b in zip(sp, BASE[pn])]; SUM.append((name, pn, sp, d, red))
        print("   by %s: spare %s (against S92 itself: %s) | U4 %s | R2 %s | R1 %s | green gone red: %s" % (pn, " ".join("%d" % v for v in sp), " ".join("%+d" % v for v in d), " ".join(u4), " ".join(r2), ", ".join(r1), "; ".join(red) or "none"))
print("===== IN SHORT, by picture I alone (the picture by which S92 keeps its rows): the set | spare at P10 and P00 | green gone red")
for name, pn, sp, d, red in SUM:
    if pn == "I": print("   %s | P10 %d (%+d), P00 %d (%+d) | %s" % (name, sp[ORDER.index("P10")], d[ORDER.index("P10")], sp[ORDER.index("P00")], d[ORDER.index("P00")], "; ".join(red) or "none"))
best = [(name, sp) for name, pn, sp, d, red in SUM if pn == "I" and not red and min(sp[ORDER.index("P10")], sp[ORDER.index("P00")]) > min(BASE["I"][ORDER.index("P10")], BASE["I"][ORDER.index("P00")])]
print("   sets that by picture I keep every green row and have a larger least spare at P10 and P00 than S92's %d: %d%s" % (min(BASE["I"][ORDER.index("P10")], BASE["I"][ORDER.index("P00")]), len(best), "".join("\n      %s: spare %s" % (n, " ".join(str(v) for v in s)) for n, s in best)))
print("   by picture A, sets with no green row gone red: %d of %d: %s" % (sum(1 for n, pn, sp, d, red in SUM if pn == "A" and not red), len(SETS), "; ".join(n for n, pn, sp, d, red in SUM if pn == "A" and not red) or "none"))
print("   by picture B, sets with no green row gone red: %d of %d: %s" % (sum(1 for n, pn, sp, d, red in SUM if pn == "B" and not red), len(SETS), "; ".join(n for n, pn, sp, d, red in SUM if pn == "B" and not red) or "none"))
print("ended after %d s; peak memory %d MB" % (time.time() - T00, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024))
