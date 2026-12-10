"""rough_s91_neighbours.py -- Vince's head, ROUGH: THE NEIGHBOURS OF "S92 WITH 1777 OUT" (called S91 here), by line_set_search2.py's model. No make, no
draw, no head file written; it rules nothing, has no bar and was asked by no one (done while the lead rules, named in Report 265). Usage:
rough_s91_neighbours.py <the placed rough file> <scratch folder>.
WHY: rough_s92_one_out.print.txt reads that S92 with 1777 OUT keeps every row that is green with the placed pair by picture I AND by picture A (S92
keeps them by I alone), is red by B, and has no more to spare than S92 (2 columns at P10; U4's greatest 9 against 9 at P10 and P00).
THE SETS (1 + 224): S91 itself (DARK 91, OUT of the fourth make's 133: 42); each of its 91 DARK points OUT alone; each of its 42 OUT points back
DARK alone; each of its 91 DARK points LIGHT 0.5 alone. The states are line_set_search2.py's own (OUT the placed colour; DARK times 0.08; LIGHT 0.5
times 0.5, rounded as lip_shade.py rounds).
FOR EACH SET by pictures I and A at the seven poses: "spare" = the columns of U4 that read 1 or less, less 15; U4's greatest; "green gone red" =
every row green with the placed pair's held still and red with the set, R1 against its bar at C (0.51) and bare (0.484) with it.
   "least spare" = the least of the four spares at P10 and P00 by I and by A; "top" = the greatest of U4's four greatests there.
A set is LISTED AT THE END if it keeps every green row by both I and A and has a larger least spare than S91's or a lower top; its rows by B stand
beside it. Sets that put a point back DARK add paint only where the fourth make's 133 had it; the px outside the mouth box are not summed here.
Run from the clone under ulimit -v 3000000 with python3 -B. No line is cut."""
import sys, os, io, contextlib, resource, time
import numpy as np
sys.dont_write_bytecode = True; T00 = time.time()
SL2 = open("/tmp/vh/fifth/line_set_search2.py").read(); buf2 = io.StringIO()
with contextlib.redirect_stdout(buf2): exec(SL2[SL2.index("import sys, os, io, json, time"):SL2.index("RULES = [(")])
print("rough_s91_neighbours.py: line_set_search2.py's model run as it stands (%d lines of its print held back); the placed rough file %s, blob %s, %d B" % (len(buf2.getvalue().splitlines()), glb, blob(glb), os.path.getsize(glb)))
S92 = st_of(~(lo_ & ~own)); assert int((S92 == 1).sum()) == 92 and int(((S92 == 0) & IN4).sum()) == 41
jx = {int(p): j for j, p in enumerate(PTS)}; S91 = S92.copy(); assert S91[jx[1777]] == 1; S91[jx[1777]] = 0; ORDER = list(M); iP = [ORDER.index("P10"), ORDER.index("P00")]
def with_(j, s): x = S91.copy(); x[j] = s; return x
tag = lambda j: "%d (%s%s)" % (int(PTS[j]), side[j], ", the line's own" if own[j] else "")
DK = [j for j in range(NP_) if S91[j] == 1]; OU = [j for j in range(NP_) if S91[j] == 0 and IN4[j]]; assert len(DK) == 91 and len(OU) == 42
SETS = [("S91 itself", S91)] + [("OUT %s" % tag(j), with_(j, 0)) for j in DK] + [("back DARK %s" % tag(j), with_(j, 1)) for j in OU] + [("LIGHT 0.5 %s" % tag(j), with_(j, 3)) for j in DK]
def read(st, pn):
    sp = []; gr = []; red = []; u4 = []; r2 = []
    for N in ORDER:
        r = rows_of(window_I(N, st) if pn == "I" else window(N, pn, st), WX0, WY0); g = green(r, N); sp.append(int((r["lo"] <= 1).sum()) - 15); gr.append(r["U4g"]); u4.append("%.1f/%d" % (r["U4m"], r["U4g"])); r2.append("%.1f" % r["R2"])
        red += ["%s %s" % (N, k) for k in ("R1", "R2", "U1", "U2", "U3", "U4") if k in g and not g[k] and (k == "R1" or NEED[N][k])]
    return sp, gr, red, u4, r2
print("the poses in order: %s | %d sets beside S91 itself | each line: the set | by I: spare; U4's greatest; green gone red | by A: the same | least spare and top at P10 and P00" % (" ".join(ORDER), len(SETS) - 1))
RES = []
for name, st in SETS:
    a = read(st, "I"); b = read(st, "A"); ls = min(min(a[0][i], b[0][i]) for i in iP); top = max(max(a[1][i], b[1][i]) for i in iP); RES.append((name, st, a, b, ls, top))
    print("   %s | by I: spare %s; greatest %s; %s | by A: spare %s; greatest %s; %s | least spare %d, top %d" % (name, " ".join(str(v) for v in a[0]), " ".join(str(v) for v in a[1]), "; ".join(a[2]) or "none", " ".join(str(v) for v in b[0]), " ".join(str(v) for v in b[1]), "; ".join(b[2]) or "none", ls, top))
ls0, top0 = RES[0][4], RES[0][5]; keep = [r for r in RES[1:] if not r[2][2] and not r[3][2]]
print("===== IN SHORT")
print("   S91 itself: green gone red by I: %s; by A: %s; least spare %d, top %d" % ("; ".join(RES[0][2][2]) or "none", "; ".join(RES[0][3][2]) or "none", ls0, top0))
for kind in ("OUT ", "back DARK ", "LIGHT 0.5 "):
    al = [r for r in RES[1:] if r[0].startswith(kind)]; kp = [r for r in al if not r[2][2] and not r[3][2]]; ki = [r for r in al if not r[2][2]]
    print("   %-10s: %d sets; keep every green row by I: %d; by I and A both: %d; of those least spare by count: %s; top by count: %s" % (kind.strip(), len(al), len(ki), len(kp), ", ".join("%d: %d" % (v, sum(1 for r in kp if r[4] == v)) for v in sorted(set(r[4] for r in kp))) or "none", ", ".join("%d: %d" % (v, sum(1 for r in kp if r[5] == v)) for v in sorted(set(r[5] for r in kp))) or "none"))
    red_a = {}
    for r in al:
        for w in r[2][2]: red_a.setdefault("I " + w, []).append(r[0].split(" (")[0].split()[-1])
        for w in r[3][2]: red_a.setdefault("A " + w, []).append(r[0].split(" (")[0].split()[-1])
    for w in sorted(red_a): print("      green gone red, %s: %d: %s" % (w, len(red_a[w]), " ".join(red_a[w])))
better = [r for r in keep if r[4] > ls0 or r[5] < top0]
print("   LISTED: sets that keep every green row by both I and A and have a least spare over %d or a top under %d: %d" % (ls0, top0, len(better)))
for name, st, a, b, ls, top in better:
    c = read(st, "B")
    print("      %s: least spare %d, top %d\n         by I: spare %s | U4 %s | R2 %s\n         by A: spare %s | U4 %s | R2 %s\n         by B: spare %s | U4 %s | R2 %s | green gone red: %s" % (name, ls, top, " ".join(str(v) for v in a[0]), " ".join(a[3]), " ".join(a[4]), " ".join(str(v) for v in b[0]), " ".join(b[3]), " ".join(b[4]), " ".join(str(v) for v in c[0]), " ".join(c[3]), " ".join(c[4]), "; ".join(c[2]) or "none"))
print("ended after %d s; peak memory %d MB" % (time.time() - T00, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024))
