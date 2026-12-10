"""rough_k4_neighbours.py -- Vince's head, ROUGH: THE NEIGHBOURS OF K4, by line_set_search2.py's model. No make, no draw, no head file written; it rules
nothing and moves no bar (done while the lead rules, named in Report 268). Usage: rough_k4_neighbours.py <the placed rough file> <scratch folder>.
K4 = the fourth make's 133 dark points with 1689, 1875, 1782 and 1748 OUT and 1863 LIGHT 0.5 (rough_climb_rows.print.txt: it keeps every row that is
green with the placed pair by pictures A, B and I).
THE SETS (1 + 266): K4 itself; each of the 133 points moved alone to each of the two states it does not have among OUT, DARK and LIGHT 0.5 (the
states are line_set_search2.py's own).
FOR EACH SET by pictures A, B and I at the seven poses C, P20, P10, P00, B25, B00, bare: "spare" = the columns of U4 that read 1 or less, less 15;
"green gone red" = every row green with the placed pair's held still and red with the set, R1 against its bar at C (0.51) and bare (0.484) with it.
"least A" = the least of A's four spares at P10, P00, B00 and bare (the four poses where U4 is green with the placed pair); "least B", "least I" alike.
IN SHORT: how many neighbours keep every such row by A and B both; by A, B and I; the points whose move turns a row red, by picture; the neighbours
that keep every row by A and B with a larger least A than K4's, with their rows.
Run from the clone under ulimit -v 3000000 with python3 -B. No line is cut."""
import sys, os, io, contextlib, resource, time
import numpy as np
sys.dont_write_bytecode = True; T00 = time.time()
SL2 = open("/tmp/vh/fifth/line_set_search2.py").read(); buf2 = io.StringIO()
with contextlib.redirect_stdout(buf2): exec(SL2[SL2.index("import sys, os, io, json, time"):SL2.index("RULES = [(")])
print("rough_k4_neighbours.py: line_set_search2.py's model run as it stands (%d lines of its print held back); the placed rough file %s, blob %s, %d B" % (len(buf2.getvalue().splitlines()), glb, blob(glb), os.path.getsize(glb)))
jx = {int(p): j for j, p in enumerate(PTS)}; K4 = ALL.copy()
for p, s in ((1689, 0), (1875, 0), (1782, 0), (1748, 0), (1863, 3)): assert K4[jx[p]] == 1; K4[jx[p]] = s
assert int((K4 == 1).sum()) == 128 and int((K4 == 3).sum()) == 1 and int(((K4 == 0) & IN4).sum()) == 4
ORDER = list(M); F4 = [ORDER.index(N) for N in ("P10", "P00", "B00", "bare")]; IDX = np.nonzero(IN4)[0]
def mv(j, s): x = K4.copy(); x[j] = s; return x
SETS = [("K4 itself", K4)] + [("%d (%s%s) from %s to %s" % (int(PTS[j]), side[j], ", the line's own" if own[j] else "", SN[K4[j]], SN[s]), mv(j, s)) for j in IDX for s in (0, 1, 3) if K4[j] != s]
def read(st, pn):
    sp = []; red = []
    for N in ORDER:
        r = rows_of(window_I(N, st) if pn == "I" else window(N, pn, st), WX0, WY0); g = green(r, N); sp.append(int((r["lo"] <= 1).sum()) - 15)
        red += ["%s %s" % (N, k) for k in ("R1", "R2", "U1", "U2", "U3", "U4") if k in g and not g[k] and (k == "R1" or NEED[N][k])]
    return sp, red
print("the poses in order: %s | %d sets beside K4 itself | each line: the set | by A: spare; green gone red | by B: the same | by I: the same | least A, least B, least I" % (" ".join(ORDER), len(SETS) - 1))
RES = []
for name, st in SETS:
    a = read(st, "A"); b = read(st, "B"); c = read(st, "I"); la, lb, li = (min(v[0][i] for i in F4) for v in (a, b, c)); RES.append((name, a, b, c, la, lb, li))
    print("   %s | by A: spare %s; %s | by B: spare %s; %s | by I: spare %s; %s | least A %d, least B %d, least I %d" % (name, " ".join(str(v) for v in a[0]), "; ".join(a[1]) or "none", " ".join(str(v) for v in b[0]), "; ".join(b[1]) or "none", " ".join(str(v) for v in c[0]), "; ".join(c[1]) or "none", la, lb, li))
k = RES[0]; nb = RES[1:]; ab = [r for r in nb if not r[1][1] and not r[2][1]]; abi = [r for r in ab if not r[3][1]]
print("===== IN SHORT")
print("   K4 itself: green gone red by A: %s; by B: %s; by I: %s; least A %d, least B %d, least I %d" % ("; ".join(k[1][1]) or "none", "; ".join(k[2][1]) or "none", "; ".join(k[3][1]) or "none", k[4], k[5], k[6]))
print("   of the %d neighbours: keep every green row by A: %d; by B: %d; by I: %d; by A and B both: %d; by A, B and I: %d" % (len(nb), sum(1 for r in nb if not r[1][1]), sum(1 for r in nb if not r[2][1]), sum(1 for r in nb if not r[3][1]), len(ab), len(abi)))
for lab, ix in (("A", 4), ("B", 5), ("I", 6)): print("   among the %d that keep by A and B, least %s by count: %s" % (len(ab), lab, ", ".join("%d: %d" % (v, sum(1 for r in ab if r[ix] == v)) for v in sorted(set(r[ix] for r in ab))) or "none"))
for lab, ix in (("A", 1), ("B", 2), ("I", 3)):
    rd = {}
    for r in nb:
        for w in r[ix][1]: rd.setdefault(w, []).append(r[0].split(" (")[0] + ">" + r[0].split(" to ")[-1])
    for w in sorted(rd): print("   green gone red by %s, %s: %d moves: %s" % (lab, w, len(rd[w]), " ".join(rd[w])))
bet = sorted([r for r in ab if r[4] > k[4]], key=lambda r: (-r[4], -r[5]))
print("   LISTED: neighbours that keep every green row by A and B both and have a least A over K4's %d: %d" % (k[4], len(bet)))
for r in bet: print("      %s | A spare %s | B spare %s | I spare %s | I's green gone red: %s | least A %d, least B %d, least I %d" % (r[0], " ".join(str(v) for v in r[1][0]), " ".join(str(v) for v in r[2][0]), " ".join(str(v) for v in r[3][0]), "; ".join(r[3][1]) or "none", r[4], r[5], r[6]))
print("ended after %d s; peak memory %d MB" % (time.time() - T00, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024))
