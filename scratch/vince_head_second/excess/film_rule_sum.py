"""film_rule_sum.py <placed film head file> <scratch folder in /tmp or /dev/shm>
SUMS FOR FILM BY RULE, no make, no draw, no head file written; it rules nothing and is asked by no one: it is what I do while the lead rules on my
Reports 252 and 253. The rough search (line_set_search.print.txt) read, in its picture I, every row that must stay green green for the set that
leaves OUT the LOWER-side points that are not the line's own. Here the same rules are summed for FILM, on the second make's 197 painted film points,
by film_band_sum.py's own model and pictures (its lines are run here as they stand, their print held back: it is film_band_sum.print.txt):
  FA  the LOWER side that is not the line's own OUT, the rest of the 197 painted as the second make painted them;
  FB  FA, and the 34 (film's px outside the mouth box at the laugh) OUT as well;
  FC  the line's own and the UPPER side painted, the rest OUT;        FD  FC, and the 34 OUT as well;
  FE  the line's own alone painted;                                   FF  the 197 less the 34 (163), as film_band_sum.py summed it.
For each: the count by side; film's rows at the join's rest (C) and at the bare rest in pictures I, A and B with their marks; the lower lip's px
high over the 28 columns in picture I (0 px, 1 px or less, greatest, the columns); the px outside the mouth box at the laugh's peak from the seat
and from close (raster's count). The smile is UNKNOWN for film (film_band_sum.print.txt, 6).
ONE CHANGE against film_band_sum.py, said here before any number: R1 is marked by its number rounded to three places, as the bars file writes it
(film 0.583 at the bare rest), so that the placed film's own 0.583 reads MET against 0.583.
Picture I has no trial on film; these are sums, not draws. Run from the clone under ulimit -v 3000000 with python3 -B. No line is cut."""
import sys, os, io, contextlib, resource, time
import numpy as np
sys.dont_write_bytecode = True; T0_ = time.time()
SB = open("/tmp/vh/film8/film_band_sum.py").read(); buf = io.StringIO()
with contextlib.redirect_stdout(buf): exec(SB[SB.index("import sys, os, io, json"):SB.index("agree = True; nw = 0")])
exec(SB[SB.index("def outside("):SB.index('print("===== THE LAUGH')])
def green(r, N):
    return {"R1": round(r["R1"], 3) >= R1BAR[N], "R2": r["R2"] <= 20, "U1": r["U1"] <= 4, "U2": 2.0 <= r["U2"] <= 4.0, "U3": r["U3n"] <= 2 and r["U3m"] >= 1.0, "U4": r["U4m"] == 1.0 and r["U4g"] <= 9}
print("film_rule_sum.py: film_band_sum.py's model run as it stands (%d lines of its print held back); the placed film file %s, blob %s, %d B" % (len(buf.getvalue().splitlines()), glb, blob(glb), os.path.getsize(glb)))
PL = {N: rows_of(M[N]["base"]["A"][0], WX0, WY0) for N in M}; SE = {N: rows_of(M[N]["base"]["B"][0], WX0, WY0) for N in M}; NEED = {N: green(PL[N], N) for N in M}
up_ = side == "UPPER"; lo_ = side == "LOWER"; nei_ = side == "neither"
SETS = [("FA  the LOWER side that is not the line's own OUT, the rest painted", ~(lo_ & ~own)), ("FB  FA, and the 34 OUT", ~(lo_ & ~own) & ~inQ), ("FC  the line's own and the UPPER side painted, the rest OUT", own | up_), ("FD  FC, and the 34 OUT", (own | up_) & ~inQ),
        ("FE  the line's own alone painted", own.copy()), ("FF  the 197 less the 34", ~inQ)]
def mline(r): lo = r["lo"]; return "0 px: %2d, 1 px or less: %2d, greatest %2d, middle %.1f | %s" % (int((lo == 0).sum()), int((lo <= 1).sum()), int(lo.max()), r["U4m"], " ".join(str(int(v)) for v in lo))
print("===== THE STILLS AS DRAWN (R1 marked by its rounded number)")
for N in M:
    print("   %-4s the placed pair's film:        %s" % (N, fmt(PL[N], N))); print("        its lower lip over the 28 columns: " + mline(PL[N]))
    print("   %-4s the second make's film (197): %s" % (N, fmt(SE[N], N))); print("        its lower lip over the 28 columns: " + mline(SE[N]))
print("   rows green with the placed pair's film: " + "; ".join("%s: %s" % (N, " ".join(k for k in ("R1", "R2", "U1", "U2", "U3", "U4") if NEED[N][k]) or "none") for N in M))
OUTS = {}
for v in ("seat", "close"):
    nsL = raster(glb, "/tmp/vh/pw/laugh.film.json", CAMS[v])
    for tag, m_ in SETS:
        pm = np.zeros(len(idx), bool); pm[PTS[m_]] = True; c, mar = outside(nsL, pm, v)
        OUTS[(tag, v)] = "   the laugh's peak, %s: px outside the mouth box: %d; the nearest such px inside stands from the box's left %d px, right %d, top %d, bottom %d" % (v, c, mar[0], mar[1], mar[2], mar[3])
    del nsL
for tag, m_ in SETS:
    st = m_.astype(int); print("===== %s: painted %d (UPPER %d, LOWER %d, neither %d; the line's own %d; of the 34: %d), OUT %d" % (tag, int(m_.sum()), int((m_ & up_).sum()), int((m_ & lo_).sum()), int((m_ & nei_).sum()), int((m_ & own).sum()), int((m_ & inQ).sum()), int(NP_ - m_.sum())))
    for N in M:
        red = []
        for pn in ("I", "A", "B"):
            r = rows_of(window_I(N, st) if pn == "I" else window(N, pn, st), WX0, WY0); print("   %-4s %s: %s" % (N, pn, fmt(r, N, NEED[N])))
            if pn == "I": print("        its lower lip over the 28 columns: " + mline(r))
            g = green(r, N); red.append([k for k in g if NEED[N][k] and not g[k]])
        print("   %-4s rows green with the placed pair's film that read red: in I: %s; in A: %s; in B: %s" % (N, " ".join(red[0]) or "none", " ".join(red[1]) or "none", " ".join(red[2]) or "none"))
    for v in ("seat", "close"): print(OUTS[(tag, v)])
print("ended after %.0f s; peak memory %d MB" % (time.time() - T0_, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024))
