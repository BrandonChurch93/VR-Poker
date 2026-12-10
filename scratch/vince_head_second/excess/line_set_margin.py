"""line_set_margin.py <placed rough head file> <scratch folder in /tmp or /dev/shm>
A READ OF MARGIN BY SUM, no make, no draw, no head file written; it rules nothing. For the rough sets of my Report 252 (S92: the 41 LOWER-side points
that are not the line's own OUT, the other 92 of the fourth make's 133 DARK; SL: the same 41 LIGHT 0.5; S132: the 133 less point 1761), by
line_set_search2.py's own model and pictures (its lines are run here as they stand, their print held back: it is line_set_search.print.txt):
 MARGIN  at each of the seven poses, in pictures I, A and B and in the two drawn stills (the placed pair's, the fourth make's): of the 28 columns
         x 624..651, how many read the lower lip 0 px high, how many 1 px or less, and the greatest. U4 is green when the middle of the 28 is 1.0 and
         the greatest no more than 9: that is, no more than 13 columns read 0 and no fewer than 15 read 1 or less. The 28 columns are printed.
 ONE BACK  for S92: each of the 41 put back DARK alone; ONE OUT: each of the 92 taken OUT alone. Printed: the points for which a row green with the
         placed pair reads red in picture I at any pose, with the pose and the row; and the count for which none does.
 BACK IN ORDER  for S92: the 41 put back DARK one after another, each time a point that leaves no such row red in picture I and, among those, the one
         with the greatest least margin (columns reading 1 or less, less 15, the least over the poses where U4 is green with the placed pair), for as long as picture I
         still reads every row that must stay green green. Printed: how many go back, which, and the rows of the set reached, in I, A and B.
Run from the clone under ulimit -v 3000000 with python3 -B. No line is cut."""
import sys, os, io, contextlib, resource, time
import numpy as np
sys.dont_write_bytecode = True; T0_ = time.time()
S2 = open("/tmp/vh/fifth/line_set_search2.py").read(); buf = io.StringIO()
with contextlib.redirect_stdout(buf): exec(S2[S2.index("import sys, os, io, json"):S2.index("# ---- the search: steps")])
print("line_set_margin.py: line_set_search2.py's model run as it stands (%d lines of its print held back); the placed rough file %s, blob %s" % (len(buf.getvalue().splitlines()), glb, blob(glb)))
S92 = RULES[3][1].copy(); SL = RULES[4][1].copy(); S132 = ALL.copy(); S132[np.nonzero(PTS == 1761)[0][0]] = 0
assert int((S92 == 1).sum()) == 92 and int(((S92 == 0) & IN4).sum()) == 41 and int((SL == 3).sum()) == 41 and int((S132 == 1).sum()) == 132
KEYS = ("R2", "U1", "U2", "U3", "U4")
def marg(r): lo = r["lo"]; return int((lo == 0).sum()), int((lo <= 1).sum()), int(lo.max())
def mline(r): a, b, c = marg(r); return "0 px: %2d, 1 px or less: %2d, greatest %2d, middle %.1f | %s" % (a, b, c, r["U4m"], " ".join(str(int(v)) for v in r["lo"]))
def reds(st):
    """Rows green with the placed pair (and R1's two bars) that read red in picture I, and the least margin over the poses where U4 must stay green."""
    out_ = []; least = 99
    for N in M:
        r = rows_of(window_I(N, st), WX0, WY0); g = green(r, N)
        for k in g:
            if (k == "R1" or NEED[N][k]) and not g[k]: out_.append("%s %s (%s)" % (N, k, ("%.3f" % r["R1"]) if k == "R1" else ("%.1f" % r["R2"]) if k == "R2" else ("%.1f and %d" % (r["U4m"], r["U4g"])) if k == "U4" else "red"))
        if NEED[N]["U4"]: a, b, c = marg(r); least = min(least, b - 15, 13 - a, 9 - c)
    return out_, least
print("===== MARGIN: the lower lip's px high over the 28 columns x 624..651 (U4 green: no more than 13 columns of 0 px, no fewer than 15 of 1 px or less, greatest no more than 9)")
for N in M:
    print("   %-4s U4 %s with the placed pair" % (N, "green" if NEED[N]["U4"] else "red"))
    print("        the placed pair's still, drawn:  " + mline(PLACED[N])); print("        the fourth make's still, drawn: " + mline(FOURTH[N]))
    for tag, st in (("S92", S92), ("SL", SL), ("S132", S132)):
        for pn in ("I", "A", "B"): print("        %-4s picture %s:                " % (tag, pn) + mline(rows_of(window_I(N, st) if pn == "I" else window(N, pn, st), WX0, WY0)))
for tag, st in (("S92", S92), ("SL", SL), ("S132", S132)):
    rd, least = reds(st); print("   %s in picture I: rows that must stay green and read red: %s; the least margin over the poses where U4 must stay green: %d" % (tag, ", ".join(rd) or "none", least))
print("===== ONE BACK: S92 with one of its 41 OUT points put back DARK, in picture I")
J41 = np.nonzero((S92 == 0) & IN4)[0]; none_ = 0
for j in J41:
    st = S92.copy(); st[j] = 1; rd, least = reds(st)
    if rd: print("   point %d (%s side) back: %s" % (PTS[j], side[j], ", ".join(rd)))
    else: none_ += 1
print("   of the 41: %d put back alone leave every such row green; %d do not" % (none_, len(J41) - none_))
print("===== ONE OUT: S92 with one of its 92 DARK points taken OUT, in picture I")
J92 = np.nonzero(S92 == 1)[0]; none_ = 0
for j in J92:
    st = S92.copy(); st[j] = 0; rd, least = reds(st)
    if rd: print("   point %d (%s side%s) out: %s" % (PTS[j], side[j], ", the line's own" if own[j] else "", ", ".join(rd)))
    else: none_ += 1
print("   of the 92: %d taken out alone leave every such row green; %d do not" % (none_, len(J92) - none_))
print("===== BACK IN ORDER: from S92, the 41 put back DARK one after another while picture I reads every row that must stay green green")
st = S92.copy(); left = list(J41); back = []
while left:
    best = None
    for j in left:
        s2 = st.copy(); s2[j] = 1; rd, least = reds(s2)
        if not rd and (best is None or least > best[0]): best = (least, j)
    if best is None: break
    st[best[1]] = 1; left.remove(best[1]); back.append((int(PTS[best[1]]), best[0]))
print("   put back: %d of the 41 (point, the least margin after it): %s" % (len(back), " ".join("%d(%d)" % b for b in back)))
print("   left OUT: %d: %s" % (len(left), " ".join(str(int(PTS[j])) for j in left)))
print("   the set reached: %s" % counts(st))
for N in M:
    for pn in ("I", "A", "B"): print("   %-4s %s: %s" % (N, pn, fmt(rows_of(window_I(N, st) if pn == "I" else window(N, pn, st), WX0, WY0), N, NEED[N])))
print("ended after %.0f s; peak memory %d MB" % (time.time() - T0_, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024))
