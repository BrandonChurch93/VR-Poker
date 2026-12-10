"""film_u2_back.py <placed film head file> <scratch folder in /tmp or /dev/shm>
A READ BY SUM, no make, no draw, no head file written; it rules nothing and was asked by no one (done while the lead rules). film_rule_sum.print.txt
read, for FB (of the second make's 197 film points: the LOWER side that is not the line's own OUT and the 34 OUT; 110 painted, 87 OUT), U2 at the
bare rest 0.0 in all three pictures where the placed film reads 2.0. Here, by film_band_sum.py's model and pictures (run as they stand, their print
held back) and lips_rest_outline.py's recipe written again (line_set_search2.py's rows_of, with the column's line row and upper lip handed out):
 COLUMNS   at the bare rest, for each of the 28 columns x 624..651: the line's row of the column, the upper lip's px high and the lower lip's px
           high, in the placed film's drawn still, the second make's drawn still (197), and FB in pictures I and A.
 ONE BACK  each of FB's 53 OUT points that are not of the 34, painted alone again: the points for which U1 or U2 at the bare rest changes in I.
 BACK IN ORDER  from FB, those 53 painted again one after another: each time the point after which the most columns of the 28 read the upper lip
           2 px or more at the bare rest in picture I (ties: the fewest columns with none; then the lowest point number), taken only if, in picture
           I, R2 at the join's rest stays no more than 20 and R1 and U4 at the bare rest stay green; it stops when U2 at the bare rest reads green
           (2.0 to 4.0) in picture I or when no point may be taken. Printed: the points put back in order, the set reached, its rows at both rests in
           I, A and B, and its px outside the mouth box at the laugh's peak. The 34 stay OUT throughout.
R1 is marked by its number rounded to three places, as film_rule_sum.py has it. Picture I has no trial on film; these are sums, not draws.
Run from the clone under ulimit -v 3000000 with python3 -B. No line is cut."""
import sys, os, io, contextlib, resource, time
import numpy as np
sys.dont_write_bytecode = True; T0_ = time.time()
SB = open("/tmp/vh/film8/film_band_sum.py").read(); buf = io.StringIO()
with contextlib.redirect_stdout(buf): exec(SB[SB.index("import sys, os, io, json"):SB.index("agree = True; nw = 0")])
exec(SB[SB.index("def outside("):SB.index('print("===== THE LAUGH')])
RO = S2[S2.index("def rows_of("):S2.index("def green(")]
for a, b in (("ln = []; lp = []; up = []; lo = []\n", "ln = []; lp = []; up = []; lo = []; y1s = []\n"), ("x])); ln.append(L[y1, x]);", "x])); y1s.append(y1 + oy); ln.append(L[y1, x]);"), ('"lo": lo[:28].copy()}', '"lo": lo[:28].copy(), "up": up[:28].copy(), "y1": np.array(y1s[:28])}')):
    assert RO.count(a) == 1, a; RO = RO.replace(a, b)
exec(RO)
def green(r, N):
    return {"R1": round(r["R1"], 3) >= R1BAR[N], "R2": r["R2"] <= 20, "U1": r["U1"] <= 4, "U2": 2.0 <= r["U2"] <= 4.0, "U3": r["U3n"] <= 2 and r["U3m"] >= 1.0, "U4": r["U4m"] == 1.0 and r["U4g"] <= 9}
print("film_u2_back.py: film_band_sum.py's model run as it stands (%d lines of its print held back); the placed film file %s, blob %s, %d B" % (len(buf.getvalue().splitlines()), glb, blob(glb), os.path.getsize(glb)))
PL = {N: rows_of(M[N]["base"]["A"][0], WX0, WY0) for N in M}; SE = {N: rows_of(M[N]["base"]["B"][0], WX0, WY0) for N in M}; NEED = {N: green(PL[N], N) for N in M}
up_ = side == "UPPER"; lo_ = side == "LOWER"; nei_ = side == "neither"; FBm = ~(lo_ & ~own) & ~inQ; assert int(FBm.sum()) == 110
rI = lambda N, m_: rows_of(window_I(N, m_.astype(int)), WX0, WY0); rP = lambda N, pn, m_: rows_of(window(N, pn, m_.astype(int)), WX0, WY0)
def col(r, k): return " ".join("%3d" % int(v) for v in r[k])
print("===== COLUMNS at the bare rest, x 624..651 (the line's row of the column; the upper lip's px high; the lower lip's px high)")
print("   x                              " + " ".join("%3d" % x for x in range(624, 652)))
for tag, r in (("the placed film, drawn", PL["bare"]), ("the 197, drawn", SE["bare"]), ("FB in picture I", rI("bare", FBm)), ("FB in picture A", rP("bare", "A", FBm))):
    print("   %-22s line row  %s" % (tag, col(r, "y1"))); print("   %-22s upper lip %s   (none: %d; 2 px or more: %d; middle %.1f)" % (tag, col(r, "up"), int((r["up"] == 0).sum()), int((r["up"] >= 2).sum()), r["U2"]))
    print("   %-22s lower lip %s   (middle %.1f, greatest %d)" % (tag, col(r, "lo"), r["U4m"], r["U4g"]))
CAND = [j for j in np.nonzero(~FBm & ~inQ)[0]]; assert len(CAND) == 53; r0 = rI("bare", FBm)
print("===== ONE BACK: each of FB's %d OUT points that are not of the 34 painted alone again; the bare rest in picture I (FB itself: U1 %d, U2 %.1f, columns of 2 px or more %d)" % (len(CAND), r0["U1"], r0["U2"], int((r0["up"] >= 2).sum())))
same = 0
for j in CAND:
    m_ = FBm.copy(); m_[j] = True; r = rI("bare", m_)
    if r["U1"] != r0["U1"] or r["U2"] != r0["U2"] or int((r["up"] >= 2).sum()) != int((r0["up"] >= 2).sum()): print("   point %d (%s side) back: U1 %d, U2 %.1f, columns of 2 px or more %d; U4 %.1f and %d" % (PTS[j], side[j], r["U1"], r["U2"], int((r["up"] >= 2).sum()), r["U4m"], r["U4g"]))
    else: same += 1
print("   of the %d: %d change none of the three numbers" % (len(CAND), same))
print("===== BACK IN ORDER from FB")
def ok_(m_):
    rb = rI("bare", m_); rc = rI("C", m_); gb = green(rb, "bare"); return (rc["R2"] <= 20 and gb["R1"] and gb["U4"]), rb
cur = FBm.copy(); left = list(CAND); back = []; okc, rb = ok_(cur)
while left and not green(rb, "bare")["U2"]:
    best = None
    for j in left:
        m_ = cur.copy(); m_[j] = True; o, r = ok_(m_)
        if not o: continue
        key = (int((r["up"] >= 2).sum()), -int((r["up"] == 0).sum()), -int(PTS[j]))
        if best is None or key > best[0]: best = (key, j, r)
    if best is None: break
    cur[best[1]] = True; left.remove(best[1]); rb = best[2]; back.append("%d(%d,%d)" % (PTS[best[1]], best[0][0], -best[0][1]))
print("   put back, in order (point(columns of 2 px or more, columns with none)): %d: %s" % (len(back), " ".join(back)))
print("   stopped because: %s" % ("U2 at the bare rest reads green in picture I" if green(rb, "bare")["U2"] else "no point may be taken" if left else "all 53 are back"))
print("   the set reached: painted %d (UPPER %d, LOWER %d, neither %d; the line's own %d; of the 34: %d), OUT %d: %s" % (int(cur.sum()), int((cur & up_).sum()), int((cur & lo_).sum()), int((cur & nei_).sum()), int((cur & own).sum()), int((cur & inQ).sum()), int(NP_ - cur.sum()), " ".join(str(int(v)) for v in PTS[~cur])))
for N in M:
    red = []
    for pn in ("I", "A", "B"):
        r = rI(N, cur) if pn == "I" else rP(N, pn, cur); print("   %-4s %s: %s" % (N, pn, fmt(r, N, NEED[N]))); g = green(r, N); red.append([k for k in g if NEED[N][k] and not g[k]])
        if N == "bare": print("        upper lip %s | lower lip %s" % (col(r, "up"), col(r, "lo")))
    print("   %-4s rows green with the placed pair's film that read red: in I: %s; in A: %s; in B: %s" % (N, " ".join(red[0]) or "none", " ".join(red[1]) or "none", " ".join(red[2]) or "none"))
for v in ("seat", "close"):
    nsL = raster(glb, "/tmp/vh/pw/laugh.film.json", CAMS[v]); pm = np.zeros(len(idx), bool); pm[PTS[cur]] = True; c, mar = outside(nsL, pm, v); del nsL
    print("   the laugh's peak, %s: px outside the mouth box: %d; the nearest such px inside stands from the box's left %d px, right %d, top %d, bottom %d" % (v, c, mar[0], mar[1], mar[2], mar[3]))
print("ended after %.0f s; peak memory %d MB" % (time.time() - T0_, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024))
