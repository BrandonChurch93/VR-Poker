"""rough_s92_feed.py -- Vince's head, ROUGH: WHICH OF S92's DARK POINTS FEED THE PX THAT DECIDE A COLUMN OF U4, by the model's weights. No make, no draw,
no head file written; it rules nothing, has no bar and was asked by no one (done while the lead rules, named in Report 263). Usage: rough_s92_feed.py
<the placed rough file> <scratch folder>.
WHY: a column of U4 reads 1 while the px two below the line's row stands under its half-way mark (rough_u4_columns.print.txt); S92 has 2 columns to
spare by picture I at P10 and P00 and picture I's measured miss is as large (rough_i_trial_columns.print.txt). This read asks of the model alone,
with no picture summed, whether S92's paint lies on those px at all.
THE MODEL is line_set_search2.py's as it stands (run from its imports to its sets by rule): for each px of the mouth box at a pose, its unlit colour as
a sum over the 168 points' colours. S92 = of the fourth make's 133, the 92 that are not (LOWER side and not the line's own), DARK.
"share" of a px = its unlit colour with S92 over its unlit colour with no paint, the three colours' sum (1.000: S92 does not change the px; the
model's lowest is near 0.08, all its corners dark).
WHAT IT PRINTS for each of the seven poses, from the placed pair's held still's own columns (cols_of of rough_s92_columns.py, its text as it stands):
   (1) for the columns of height 1 (the ones that hold the middle at 1.0): the share at the px two, three and four below the line's row (the px that
       decides the column, and the two it would move to if the paint drew the line's row 1 or 2 px down), and at the line's px itself; how many of
       those columns have a share under 1.000, under 0.9 and under 0.5 at each; the least share;
   (2) the dark points of S92 that feed the px two below the line's row in any column of height 1, by number, with the columns they feed and their
       greatest weight's share of the px (hundredths of the px's whole unlit colour with no paint);
   (3) the same for the px three below.
THEN: S92 LESS the points of (2) at P10, P00, B00 and the bare rest (the four poses where U4 is green with the placed pair), those points OUT:
its rows by pictures I, A and B at the seven poses (line_set_search2's own fmt line), with the columns of 1 or less and to spare (that count less 15).
If (2) names no point, it says so and prints S92's own rows instead.
Run from the clone under ulimit -v 3000000 with python3 -B. No line is cut."""
import sys, os, io, contextlib, resource, time
import numpy as np
sys.dont_write_bytecode = True; T00 = time.time()
SL2 = open("/tmp/vh/fifth/line_set_search2.py").read(); buf2 = io.StringIO()
with contextlib.redirect_stdout(buf2): exec(SL2[SL2.index("import sys, os, io, json, time"):SL2.index("RULES = [(")])
CS = open("/tmp/vh/film9/rough_s92_columns.py").read(); exec(CS[CS.index("def cols_of("):CS.index("allsame = True; SP = {}")])
print("rough_s92_feed.py: line_set_search2.py's model run as it stands (%d lines of its print held back); the placed rough file %s, blob %s, %d B" % (len(buf2.getvalue().splitlines()), glb, blob(glb), os.path.getsize(glb)))
S92 = st_of(~(lo_ & ~own)); assert int((S92 == 1).sum()) == 92 and int(((S92 == 0) & IN4).sum()) == 41; AR = np.arange(NP_); KEEP = ("P10", "P00", "B00", "bare"); FEED2 = {}
for N in M:
    d = M[N]; row, cs = cols_of(d["base"]["A"][0], WX0, WY0); pxi = {(int(x), int(y)): i for i, (x, y) in enumerate(zip(d["rx"], d["ry"]))}
    U0 = d["Uf"] + (d["M"] * COL[0, AR][None]).sum(1); U = d["Uf"] + (d["M"] * COL[S92, AR][None]).sum(1); share = U.sum(1) / np.maximum(U0.sum(1), 1e-12); one = [c for c in cs if c["h"] == 1]
    def sh(x, y): i = pxi.get((x - WX0, y - WY0)); return (1.0 if i is None else float(share[i])), i
    print("===== %s (U4 with the placed pair's held still: %s; its row y %d; columns of height 1: %d, of 2 or more: %d, of 0: %d)" % (N, "green" if NEED[N]["U4"] else "red", row, len(one), sum(1 for c in cs if c["h"] >= 2), sum(1 for c in cs if c["h"] == 0)))
    print("   (1) the share with S92 at the px of the %d columns of height 1:" % len(one))
    for lab, k in (("the line's px", 0), ("two below", 2), ("three below", 3), ("four below", 4)):
        v = [sh(c["x"], c["y1"] + k) for c in one]; s = np.array([a for a, _ in v]); nh = sum(1 for _, i in v if i is None)
        print("       %-13s: px the model does not hold (no point of the 168 feeds them): %d; share under 1.000: %d, under 0.9: %d, under 0.5: %d; the least %.3f, the middle %.3f | by column x: %s" % (lab, nh, int((s < 0.9995).sum()), int((s < 0.9).sum()), int((s < 0.5).sum()), float(s.min()), float(np.median(s)), " ".join("%d:%.2f" % (c["x"], a) for c, (a, _) in zip(one, v))))
    for lab, k, tag in (("(2) the dark points of S92 that feed the px two below the line's row in a column of height 1", 2, True), ("(3) the dark points of S92 that feed the px three below", 3, False)):
        pts = {}
        for c in one:
            a, i = sh(c["x"], c["y1"] + k)
            if i is None: continue
            w = (d["M"][i] * COL[0, AR]).sum(1) / max(U0[i].sum(), 1e-12)
            for j in np.nonzero((w > 0) & (S92 == 1))[0]: pts.setdefault(int(PTS[j]), []).append((c["x"], float(w[j]), j))
        print("   %s: %d%s" % (lab, len(pts), "".join("\n       %d %s%s: columns x %s; greatest weight %.0f" % (p, side[v[0][2]], " (the line's own)" if own[v[0][2]] else "", " ".join(str(x) for x, _, _ in v), 100 * max(w for _, w, _ in v)) for p, v in sorted(pts.items()))))
        if tag and N in KEEP: FEED2[N] = sorted(pts)
ALLF = sorted(set(p for N in KEEP for p in FEED2[N]))
print("===== THE POINTS OF (2) AT P10, P00, B00 AND THE BARE REST TOGETHER: %d; by number: %s" % (len(ALLF), " ".join(str(p) for p in ALLF) or "none"))
print("   of them the line's own: %d; by side: UPPER %d, LOWER %d, neither %d" % (sum(1 for j in range(NP_) if int(PTS[j]) in ALLF and own[j]), sum(1 for j in range(NP_) if int(PTS[j]) in ALLF and side[j] == "UPPER"), sum(1 for j in range(NP_) if int(PTS[j]) in ALLF and side[j] == "LOWER"), sum(1 for j in range(NP_) if int(PTS[j]) in ALLF and side[j] == "neither")))
SX = S92.copy(); SX[np.isin(PTS, ALLF)] = 0; name = "S92 LESS THOSE %d POINTS (DARK %d, OUT of the 133: %d)" % (len(ALLF), int((SX == 1).sum()), int(((SX == 0) & IN4).sum())) if ALLF else "S92 ITSELF (no point named)"
print("===== THE ROWS OF %s by pictures I, A and B (rows that must stay green with the placed pair are marked by the fmt line)" % name)
for N in M:
    for pn in ("I", "A", "B"):
        W = window_I(N, SX) if pn == "I" else window(N, pn, SX); r = rows_of(W, WX0, WY0); n1 = int((r["lo"] <= 1).sum()); r0 = rows_of(window_I(N, S92) if pn == "I" else window(N, pn, S92), WX0, WY0)
        print("   %-4s %s: %s | columns of 1 or less %d, to spare %d (S92 itself: U4 %.1f and %d, to spare %d; R1 %.3f; R2 %.1f)" % (N, pn, fmt(r, N, NEED[N]), n1, n1 - 15, r0["U4m"], r0["U4g"], int((r0["lo"] <= 1).sum()) - 15, r0["R1"], r0["R2"]))
print("ended after %d s; peak memory %d MB" % (time.time() - T00, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024))
