"""rough_gate_reads.py -- Vince's head, ROUGH: two reads for the proposal the lead asks in B5979, by line_set_search2.py's model and on stills as drawn.
No make, no draw, no head file written; it rules nothing and moves no bar. Usage: rough_gate_reads.py <the placed rough file> <scratch folder>.
PART 1 (B5979 (i)): "whether any sum by B has ever read 0 or more at those four poses" (P10, P00, B00, the bare rest). Picture B = the fourth make's
   still as drawn, summed by the model to a set. "spare" = the columns of U4 that read 1 or less, less 15 (0 or more: the middle is 1.0). Sets summed
   by B here: the 133 dark (the fourth make's still itself, no sum); no paint; S92; S91 (S92 with 1777 out); line_set_search2.py's sets by rule; from
   the 133 dark each point OUT alone; from no paint each point DARK alone; S91's 224 neighbours; then a climb: from the set with the greatest least
   spare over the four poses, the one move (one point to OUT, DARK or LIGHT 0.5) that raises (least spare, then the four spares' sum) the most, again
   and again until no move raises it or 12 steps are done. Printed: how many sets, the greatest spare met at each of the four poses, the greatest
   least spare, the set that has it, and U4's greatest there. A climb that ends under 0 does not prove that no set reaches 0; it says none was found.
PART 2 (B5979 (vi)), on STILLS AS DRAWN alone (the placed pair's seven, the fourth make's seven, the third make's two, the second make's one):
   the recipe as it stands (rows_of, line_set_search2.py's lines of upper_lip_red_row.py): in a column, height 1 if the red number's peak stands 2.0
   over the skin's, plus one for each px from two below the line's px downward while its red number (100 (R - G) / (R + G + B)) is at or over the
   half-way mark. The red number is a share: a colour times 0.08 has the same red number.
   THE RECIPE PROPOSED BESIDE IT, "U4 with a floor", written here before it is read on any still: the same in every line but one: a px counts only if,
   besides, its brightness L (0.2126 R + 0.7152 G + 0.0722 B) is at or over the FLOOR = half way between L at the line's px of the column and the
   mean L of the column's three skin rows below (the recipe's own skin rows). A px under the floor is taken as line, not lip. The bar's words would
   stand (middle 1.0, greatest no more than 9). OWNED: this floor is thought of AFTER Report 261's px were read; it is a fitted recipe.
   Printed beside it, because the floor lets the dark reach down unseen by U4: "depth" = in a column, the px from one below the line's px downward
   that are under the floor, counted until the first that is not (middle and greatest over the 28 columns); no bar is proposed on it here.
   And the px themselves: in each still, the px two below the line's px, column by column: R, L, the floor, the red number, the half-way mark.
Run from the clone under ulimit -v 3000000 with python3 -B. No line is cut."""
import sys, os, io, contextlib, resource, time
import numpy as np
sys.dont_write_bytecode = True; T00 = time.time()
SL2 = open("/tmp/vh/fifth/line_set_search2.py").read(); buf2 = io.StringIO(); i0 = SL2.index("RULES = [(")
with contextlib.redirect_stdout(buf2): exec(SL2[SL2.index("import sys, os, io, json, time"):i0]); exec(SL2[i0:SL2.index("\ndef ", i0)])
print("rough_gate_reads.py: line_set_search2.py's model run as it stands (%d lines of its print held back); the placed rough file %s, blob %s, %d B; its sets by rule: %d" % (len(buf2.getvalue().splitlines()), glb, blob(glb), os.path.getsize(glb), len(RULES)))
S92 = st_of(~(lo_ & ~own)); assert int((S92 == 1).sum()) == 92; jx = {int(p): j for j, p in enumerate(PTS)}; S91 = S92.copy(); S91[jx[1777]] = 0; FOUR = ("P10", "P00", "B00", "bare"); IDX = np.nonzero(IN4)[0]; assert len(IDX) == 133
def spB(st): 
    o = []
    for N in FOUR: r = rows_of(window(N, "B", st), WX0, WY0); o.append((int((r["lo"] <= 1).sum()) - 15, r["U4g"], r["U4m"]))
    return o
def mv(base, j, s): x = base.copy(); x[j] = s; return x
SETS = [("the 133 dark (the fourth make's still itself)", ALL.copy()), ("no paint", NONE.copy()), ("S92", S92), ("S91", S91)] + [("by rule: " + n, s) for n, s in RULES]
SETS += [("133 dark with %d OUT" % int(PTS[j]), mv(ALL, j, 0)) for j in IDX] + [("no paint with %d DARK" % int(PTS[j]), mv(NONE, j, 1)) for j in IDX]
SETS += [("S91 with %d OUT" % int(PTS[j]), mv(S91, j, 0)) for j in IDX if S91[j] == 1] + [("S91 with %d back DARK" % int(PTS[j]), mv(S91, j, 1)) for j in IDX if S91[j] == 0] + [("S91 with %d LIGHT 0.5" % int(PTS[j]), mv(S91, j, 3)) for j in IDX if S91[j] == 1]
print("===== PART 1: picture B at P10, P00, B00 and the bare rest; %d sets before the climb" % len(SETS))
RES = [(n, s, spB(s)) for n, s in SETS]; key = lambda o: (min(v[0] for v in o), sum(v[0] for v in o))
for n, s, o in RES[:4 + len(RULES)]: print("   %s: spare %s | U4 %s" % (n, " ".join(str(v[0]) for v in o), " ".join("%.1f/%d" % (v[2], v[1]) for v in o)))
for i, N in enumerate(FOUR):
    b = max(RES, key=lambda r: r[2][i][0]); print("   the greatest spare by B at %s over the %d sets: %d (%s); sets at 0 or more there: %d" % (N, len(RES), b[2][i][0], b[0], sum(1 for r in RES if r[2][i][0] >= 0)))
print("   sets with 0 or more at all four: %d; at P10 and P00 both: %d" % (sum(1 for r in RES if min(v[0] for v in r[2]) >= 0), sum(1 for r in RES if r[2][0][0] >= 0 and r[2][1][0] >= 0)))
best = max(RES, key=lambda r: key(r[2])); cur, co, cn = best[1].copy(), best[2], best[0]; nsum = len(RES)
print("   the greatest least spare over the four: %d, with %s: spare %s" % (min(v[0] for v in co), cn, " ".join(str(v[0]) for v in co)))
for step in range(1, 13):
    cand = [(j, s) for j in IDX for s in (0, 1, 3) if cur[j] != s]; rr = [(j, s, spB(mv(cur, j, s))) for j, s in cand]; nsum += len(rr); j, s, o = max(rr, key=lambda r: key(r[2]))
    if key(o) <= key(co): print("   climb step %d: %d moves summed, none raises it; the climb ends" % (step, len(rr))); break
    cur = mv(cur, j, s); co = o; print("   climb step %d: %d moves summed; taken: %d to %s; spare %s | U4 %s" % (step, len(rr), int(PTS[j]), SN[s], " ".join(str(v[0]) for v in o), " ".join("%.1f/%d" % (v[2], v[1]) for v in o)))
print("   AFTER THE CLIMB: %d sets summed by B in all; the set reached: DARK %d, LIGHT 0.5 %d, OUT of the 133: %d; spare at P10, P00, B00, bare: %s; least %d; U4 %s" % (nsum, int((cur == 1).sum()), int((cur == 3).sum()), int(((cur == 0) & IN4).sum()), " ".join(str(v[0]) for v in co), min(v[0] for v in co), " ".join("%.1f/%d" % (v[2], v[1]) for v in co)))
print("   that set's DARK points by number: %s" % (" ".join(str(int(PTS[j])) for j in IDX if cur[j] == 1) or "none"))
print("   the same set by picture I and by picture A at the four poses: I spare %s; A spare %s" % (" ".join(str(int((rows_of(window_I(N, cur), WX0, WY0)["lo"] <= 1).sum()) - 15) for N in FOUR), " ".join(str(int((rows_of(window(N, "A", cur), WX0, WY0)["lo"] <= 1).sum()) - 15) for N in FOUR)))
print("   part 1 ended after %d s" % (time.time() - T00))
print("===== PART 2: stills as drawn; the recipe as it stands and the recipe with a floor")
def floor_read(A, ox, oy):
    L = 0.2126 * A[:, :, 0] + 0.7152 * A[:, :, 1] + 0.0722 * A[:, :, 2]; S_ = A.sum(2); Q = np.where(S_ > 0, 100 * (A[:, :, 0] - A[:, :, 1]) / np.maximum(S_, 1), 0)
    X0 = 624 - ox; mid = list(range(X0 + 13, X0 + 24)); ys = list(range(363 - oy, 369 - oy + 1)); row = ys[int(np.argmin([L[y, mid].mean() for y in ys]))]; ya, yb = row - 14, row + 13; out = []
    for x in range(X0, X0 + 28):
        y1 = row - 2 + int(np.argmin(L[row - 2:row + 3, x])); skinrows = range(yb - 2, yb + 1); skin = float(np.mean([Q[y, x] for y in skinrows])); yy = [y1 + k for k in range(2, 9) if ya <= y1 + k <= yb]; peak = max(Q[y, x] for y in yy); thr = skin + (peak - skin) / 2
        fl = (L[y1, x] + float(np.mean([L[y, x] for y in skinrows]))) / 2; h = 0; hf = 0
        if peak - skin >= 2.0:
            h = 1; k = 2
            while ya <= y1 + k <= yb and Q[y1 + k, x] >= thr: h += 1; k += 1
            hf = 1; k = 2
            while ya <= y1 + k <= yb and Q[y1 + k, x] >= thr and L[y1 + k, x] >= fl: hf += 1; k += 1
        d = 0; k = 1
        while y1 + k <= yb and L[y1 + k, x] < fl: d += 1; k += 1
        out.append({"x": x + ox, "h": h, "hf": hf, "d": d, "R": A[y1 + 2, x, 0], "L": L[y1 + 2, x], "fl": fl, "Q": Q[y1 + 2, x], "thr": thr})
    return row + oy, out
TAB = []
for N in M:
    for nm, who in (("A", "placed"), ("B", "fourth make"), ("T", "third make"), ("S", "second make")):
        if nm not in M[N]["base"]: continue
        Wd = M[N]["base"][nm][0]; row, cs = floor_read(Wd, WX0, WY0); r = rows_of(Wd, WX0, WY0); h = np.array([c["h"] for c in cs]); hf = np.array([c["hf"] for c in cs]); d = np.array([c["d"] for c in cs]); assert (h == r["lo"]).all()
        dark_red = [c for c in cs if c["Q"] >= c["thr"] and c["L"] < c["fl"]]
        TAB.append((N, who, np.median(h), h.max(), int((h <= 1).sum()), np.median(hf), hf.max(), int((hf <= 1).sum()), np.median(d), d.max(), len(dark_red)))
        print("   %-4s %-11s: as it stands U4 %.1f and %d (columns of 1 or less %d) | with the floor %.1f and %d (columns of 1 or less %d; columns whose height differs %d) | depth middle %.1f, greatest %d | px two below that are red by number and under the floor: %d%s" % (
            N, who, np.median(h), h.max(), int((h <= 1).sum()), np.median(hf), hf.max(), int((hf <= 1).sum()), int((h != hf).sum()), np.median(d), d.max(), len(dark_red), ("; their R %.0f to %.0f, L %.0f to %.0f under floors %.0f to %.0f, red number %.1f to %.1f" % (min(c["R"] for c in dark_red), max(c["R"] for c in dark_red), min(c["L"] for c in dark_red), max(c["L"] for c in dark_red), min(c["fl"] for c in dark_red), max(c["fl"] for c in dark_red), min(c["Q"] for c in dark_red), max(c["Q"] for c in dark_red))) if dark_red else ""))
        print("        the px two below the line's px, x:R/L/floor/red number/mark: %s" % " ".join("%d:%.0f/%.0f/%.0f/%.1f/%.1f" % (c["x"], c["R"], c["L"], c["fl"], c["Q"], c["thr"]) for c in cs))
green4 = lambda m, g: m == 1.0 and g <= 9
print("===== PART 2 IN SHORT (U4's bar as it stands: middle 1.0 and greatest no more than 9)")
for N, who, m, g, n1, mf, gf, nf, dm, dg, nd in TAB: print("   %-4s %-11s: as it stands %.1f and %d %s (spare %d) | with the floor %.1f and %d %s (spare %d) | depth %.1f and %d | red and under the floor %d" % (N, who, m, g, "MET" if green4(m, g) else "NOT MET", n1 - 15, mf, gf, "MET" if green4(mf, gf) else "NOT MET", nf - 15, dm, dg, nd))
pl = [t for t in TAB if t[1] == "placed"]; print("   the placed pair's seven stills: U4 the same by both recipes (middle, greatest and columns of 1 or less): %d of 7" % sum(1 for t in pl if (t[2], t[3], t[4]) == (t[5], t[6], t[7])))
print("ended after %d s; peak memory %d MB" % (time.time() - T00, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024))
