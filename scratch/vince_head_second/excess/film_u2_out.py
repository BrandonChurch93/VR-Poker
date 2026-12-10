"""film_u2_out.py <placed film head file> <scratch folder in /tmp or /dev/shm>
A READ BY SUM, no make, no draw, no head file written; it rules nothing and was asked by no one (done while the lead rules). film_u2_back.py read
that under FB (110 of the second make's 197 film points painted) the upper lip's read at the bare rest is lost in columns where the placed film has
it, and that painting LOWER-side points again does not bring it back. Here, by the same model and pictures (film_u2_back.py's lines run as they
stand up to its ONE BACK, their print held back):
 LOST     the columns of the 28 where the placed film's drawn still reads the upper lip 2 px or more and FB in picture I reads less than 2.
 G        for each lost column, FB's painted points that feed (are a corner of a triangle shown in) its px from 8 rows over the placed still's line
          row of that column to 2 rows under it; by side and whether the line's own.
 SETS     FB less G; FB less each column's G alone: rows at both rests in pictures I, A and B.
 OUT IN ORDER  from FB, points of G taken OUT one after another: each time the point after which the most columns read the upper lip 2 px or more
          at the bare rest in picture I (ties: the fewest columns with none; then the greatest R1 at the join's rest; then the lowest number), taken
          only if in picture I: at the join's rest R2 stays no more than 20 and R1 no less than 0.51; at the bare rest R1 no less than 0.583, R2 no
          more than 20 and U4 green. It stops when U2 at the bare rest reads green in picture I, or no point may be taken. Printed: the points in
          order, the set reached, its rows at both rests in I, A and B.
Every set here is a part of FB, whose px outside the mouth box at the laugh's peak count 0 and 0 (film_rule_sum.print.txt); the smile is UNKNOWN.
R1 is marked by its number rounded to three places. Picture I has no trial on film; these are sums, not draws.
Run from the clone under ulimit -v 3000000 with python3 -B. No line is cut."""
import sys, io, contextlib
SU = open("/tmp/vh/film8/film_u2_back.py").read(); buf0 = io.StringIO()
with contextlib.redirect_stdout(buf0): exec(SU[SU.index("import sys, os, io, contextlib"):SU.index("CAND = ")])
print("film_u2_out.py: film_u2_back.py's lines run as they stand up to its ONE BACK (%d lines of print held back); the placed film file %s, blob %s, %d B" % (len(buf0.getvalue().splitlines()), glb, blob(glb), os.path.getsize(glb)))
r0 = rI("bare", FBm); pl = PL["bare"]; lost = [i for i in range(28) if pl["up"][i] >= 2 and r0["up"][i] < 2]
print("===== LOST: columns where the placed film reads the upper lip 2 px or more and FB in picture I less than 2: %s (the placed film: %d columns of 2 px or more; FB in I: %d; 15 are needed for a middle of 2.0)" % (" ".join("x %d" % (624 + i) for i in lost), int((pl["up"] >= 2).sum()), int((r0["up"] >= 2).sum())))
ns = raster(glb, POSES[1][1], CAMS["seat"]); S = ns["S"]; pm = np.zeros(len(idx), bool); pm[PTS[FBm]] = True; G = {}
for i in lost:
    x = 624 + i; y1 = int(pl["y1"][i]); ry, cx, tr, B = cells(ns, (y1 - 8) * S, (y1 + 3) * S, x * S, x * S + S); vs = sorted(set(int(v) for v in np.unique(tr) if pm[v])); G[i] = [int(idx[v]) for v in vs]
    print("   x %d (the placed still's line row y %d; px y %d..%d): FB's painted points that feed them: %d (UPPER %d, LOWER %d, neither %d; the line's own %d): %s" % (x, y1, y1 - 8, y1 + 2, len(vs), sum(1 for j in G[i] if side[j] == "UPPER"), sum(1 for j in G[i] if side[j] == "LOWER"), sum(1 for j in G[i] if side[j] == "neither"), sum(1 for j in G[i] if own[j]), " ".join(str(v) for v in vs)))
del ns
GA = sorted(set(j for i in G for j in G[i])); print("   G, all lost columns together: %d points (UPPER %d, LOWER %d; the line's own %d)" % (len(GA), sum(1 for j in GA if side[j] == "UPPER"), sum(1 for j in GA if side[j] == "LOWER"), sum(1 for j in GA if own[j])))
def show(tag, cur):
    print("===== %s: painted %d (UPPER %d, LOWER %d, neither %d; the line's own %d), OUT %d" % (tag, int(cur.sum()), int((cur & up_).sum()), int((cur & lo_).sum()), int((cur & nei_).sum()), int((cur & own).sum()), int(NP_ - cur.sum())))
    for N in M:
        red = []
        for pn in ("I", "A", "B"):
            r = rI(N, cur) if pn == "I" else rP(N, pn, cur); print("   %-4s %s: %s" % (N, pn, fmt(r, N, NEED[N]))); g = green(r, N); red.append([k for k in g if NEED[N][k] and not g[k]])
            if N == "bare": print("        upper lip %s   (2 px or more: %d) | lower lip %s" % (col(r, "up"), int((r["up"] >= 2).sum()), col(r, "lo")))
        print("   %-4s rows green with the placed pair's film that read red: in I: %s; in A: %s; in B: %s" % (N, " ".join(red[0]) or "none", " ".join(red[1]) or "none", " ".join(red[2]) or "none"))
show("FB itself", FBm)
m_ = FBm.copy(); m_[GA] = False; show("FB less G", m_)
for i in lost:
    m_ = FBm.copy(); m_[G[i]] = False; show("FB less the G of x %d alone" % (624 + i), m_)
print("===== OUT IN ORDER from FB, points of G")
def ok_(m_):
    rb = rI("bare", m_); rc = rI("C", m_); gb = green(rb, "bare"); return (rc["R2"] <= 20 and round(rc["R1"], 3) >= 0.51 and gb["R1"] and gb["R2"] and gb["U4"]), rb, rc
cur = FBm.copy(); left = list(GA); outs = []; o, rb, rc = ok_(cur)
while left and not green(rb, "bare")["U2"]:
    best = None
    for j in left:
        m_ = cur.copy(); m_[j] = False; o, r, rc = ok_(m_)
        if not o: continue
        key = (int((r["up"] >= 2).sum()), -int((r["up"] == 0).sum()), round(rc["R1"], 3), -int(PTS[j]))
        if best is None or key > best[0]: best = (key, j, r)
    if best is None: break
    cur[best[1]] = False; left.remove(best[1]); rb = best[2]; outs.append("%d(%d,%d,%.3f)" % (PTS[best[1]], best[0][0], -best[0][1], best[0][2]))
print("   taken out, in order (point(columns of 2 px or more, columns with none, R1 at the join's rest)): %d: %s" % (len(outs), " ".join(outs)))
print("   stopped because: %s" % ("U2 at the bare rest reads green in picture I" if green(rb, "bare")["U2"] else "no point may be taken" if left else "all of G is out"))
show("the set reached", cur); print("   its OUT points beyond FB's 87: %s" % " ".join(str(int(v)) for v in PTS[FBm & ~cur]))
print("ended; peak memory %d MB" % (resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024))
