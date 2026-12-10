"""film_u4_columns.py -- Vince's head, FILM: U4 AT THE BARE REST COLUMN BY COLUMN, by sum. No make, no draw, no head file written; it rules nothing,
has no bar and was asked by no one (done while the lead rules, named in Report 259). Usage: film_u4_columns.py <the placed film file> <scratch folder>.
WHY: film_set_search.print.txt reads that the one row holding every nearest set out is U4's middle at the bare rest (1.0 by picture A, 2.0 by
picture B), and that picture B summed to no paint reads 2.5 where the placed still as drawn reads 1.0. This read names where.
THE MODEL is film_set_search.py's head as it stands (film_band_sum.py's model; pictures A: the placed pair's drawn still summed to a set; B: the
second make's drawn still summed to a set; I: between both). U4 is the recipe of rows_of(): for each of the 28 columns x 624..651 the height of
the lower lip's red below the line; its middle (median) must be 1.0 and its greatest no more than 9.
WHAT IT PRINTS, at the bare rest and at the join's rest (C):
   (1) the 28 columns' heights in: the placed still as drawn, the second make's still as drawn, A summed to the 197, B summed to no paint, and SET 1
       of film_set_search.print.txt (read from /tmp/vh/film8/fsearch.out by its numbers) in I, A and B; the tool's own column recipe is first tried
       against rows_of() on each picture and says EQUAL or DIFFER;
   (2) how far B summed to no paint stands from the placed still as drawn, and A summed to the 197 from the second make's still as drawn: px that
       differ in the window and in U4's region (the 28 columns, the rows the recipe reads), the greatest difference of one channel, and how many
       px that differ between the two drawn stills the model does not hold at all (no point of the 197 feeds them);
   (3) at the bare rest, for each column whose height differs between B summed to no paint and the placed still as drawn: the line's row, the skin's
       number, the peak, the half-way mark and the red number down the column in both pictures;
   (4) at the bare rest, for each column where SET 1 reads 2 or more by B and 1 or less by A: the points of the 163 that feed the column's px
       which the recipe reads, by weight, with their side and their state in SET 1.
Run from the clone under ulimit -v 3000000 with python3 -B. No line is cut."""
import sys, os, io, contextlib, resource, time, re
import numpy as np
sys.dont_write_bytecode = True; T00 = time.time()
SS = open("/tmp/vh/film8/film_set_search.py").read(); buf2 = io.StringIO()
with contextlib.redirect_stdout(buf2): exec(SS[SS.index("import sys, os, io, contextlib"):SS.index("rng = np.random.default_rng(5975)")])
print("film_u4_columns.py: film_set_search.py's head run as it stands (%d lines of its print held back); the placed film file %s, blob %s, %d B" % (len(buf2.getvalue().splitlines()), glb, blob(glb), os.path.getsize(glb)))
ALL1 = np.ones(NP_, int); NONE = np.zeros(NP_, int)


def cols_of(A, ox=0, oy=0):
    """rows_of()'s recipe for the lower side, column by column, keeping what it reads."""
    L = 0.2126 * A[:, :, 0] + 0.7152 * A[:, :, 1] + 0.0722 * A[:, :, 2]; S_ = A.sum(2); Q = np.where(S_ > 0, 100 * (A[:, :, 0] - A[:, :, 1]) / np.maximum(S_, 1), 0)
    X0 = 624 - ox; mid = list(range(X0 + 13, X0 + 24)); ys = list(range(363 - oy, 369 - oy + 1)); row = ys[int(np.argmin([L[y, mid].mean() for y in ys]))]; ya, yb = row - 14, row + 13; out = []
    for x in range(X0, X0 + 28):
        y1 = row - 2 + int(np.argmin(L[row - 2:row + 3, x])); skin = float(np.mean([Q[y, x] for y in range(yb - 2, yb + 1)])); yy = [y1 + k for k in range(2, 9) if ya <= y1 + k <= yb]; peak = max(Q[y, x] for y in yy); thr = skin + (peak - skin) / 2; h = 0
        if peak - skin >= 2.0:
            h = 1; k = 2
            while ya <= y1 + k <= yb and Q[y1 + k, x] >= thr: h += 1; k += 1
        out.append({"x": x + ox, "y1": y1 + oy, "skin": skin, "peak": peak, "thr": thr, "h": h, "q": [(y + oy, float(Q[y, x])) for y in range(y1 + 2, yb + 1)], "read": [(x, y) for y in list(range(y1 + 2, min(y1 + 8, yb) + 1)) + list(range(yb - 2, yb + 1))]})
    return row + oy, out


# SET 1, read from the search's output by its numbers
FO = open("/tmp/vh/film8/fsearch.out").read().split("===== SET 1:")[1].split("===== SET 2:")[0]
def numsof(key): m = re.search(r"^ *" + re.escape(key) + r" \(\d+\) by number:(.*)$", FO, re.M); return set(int(v) for v in m.group(1).split())
D1 = numsof("DARK"); L25 = numsof("LIGHT 0.25"); L50 = numsof("LIGHT 0.5"); O6 = numsof("OUT beyond the 34")
ST1 = np.array([1 if int(v) in D1 else 2 if int(v) in L25 else 3 if int(v) in L50 else 0 for v in PTS]); assert (ST1[inQ] == 0).all() and all(ST1[i] == 0 for i in range(NP_) if int(PTS[i]) in O6) and len(D1 | L25 | L50 | O6) == 163
print("SET 1 as read from /tmp/vh/film8/fsearch.out: DARK %d, LIGHT 0.25 %d, LIGHT 0.5 %d, OUT %d (the 34 among them); OUT beyond the 34: %s" % (int((ST1 == 1).sum()), int((ST1 == 2).sum()), int((ST1 == 3).sum()), int((ST1 == 0).sum()), " ".join(str(v) for v in sorted(O6))))
SN = ["OUT", "DARK", "LIGHT 0.25", "LIGHT 0.5"]

for N in M:
    U1_ = U_of(N, ST1); d = M[N]
    PIC = [("placed drawn", d["base"]["A"][0]), ("second drawn", d["base"]["B"][0]), ("A to the 197", window(N, "A", ALL1)), ("B to no paint", window(N, "B", NONE)), ("SET 1 by I", win(N, "I", U1_)), ("SET 1 by A", win(N, "A", U1_)), ("SET 1 by B", win(N, "B", U1_))]
    C = {}; same = True
    for nm, W in PIC:
        row, cs = cols_of(W, WX0, WY0); r = rows_of(W, WX0, WY0); C[nm] = (row, cs, r); same &= (row == r["row"]) and np.array_equal(np.array([c["h"] for c in cs]), r["lo"])
    print("===== %s: (1) THE 28 COLUMNS' HEIGHTS OF THE LOWER LIP'S RED (the tool's column recipe against rows_of() on the 7 pictures: %s)" % (N, "EQUAL" if same else "DIFFER"))
    print("   %-14s | row y | %s | middle | greatest | columns of 2 or more | columns of 0" % ("column x", " ".join("%3d" % x for x in range(624, 652))))
    for nm, _ in PIC:
        row, cs, r = C[nm]; h = np.array([c["h"] for c in cs]); print("   %-14s | %5d | %s | %6.1f | %8d | %20d | %12d" % (nm, row, " ".join("%3d" % v for v in h), float(np.median(h)), int(h.max()), int((h >= 2).sum()), int((h == 0).sum())))
    print("   %-14s | row y | %s" % ("line's row y1", ""))
    for nm, _ in PIC:
        row, cs, r = C[nm]; print("   %-14s | %5d | %s" % (nm, row, " ".join("%3d" % c["y1"] for c in cs)))
    print("===== %s: (2) THE SUM AGAINST THE STILL AS DRAWN AT ITS FAR END" % N)
    hold = np.zeros(d["base"]["A"][0].shape[:2], bool); hold[d["ry"], d["rx"]] = True; dd = (d["base"]["A"][0] != d["base"]["B"][0]).any(2)
    print("   the window x %d..%d, y %d..%d holds %d px; px the model holds (a point of the 197 feeds them): %d; px that differ between the two drawn stills: %d, of them held by the model: %d, NOT held: %d" % (WX0, WX1, WY0, WY1, hold.size, int(hold.sum()), int(dd.sum()), int((dd & hold).sum()), int((dd & ~hold).sum())))
    for far, sm in (("placed drawn", "B to no paint"), ("second drawn", "A to the 197")):
        Wt = dict(PIC)[far]; Ws = dict(PIC)[sm]; df = np.abs(Wt - Ws).max(2); reg = np.zeros(df.shape, bool)
        for nm in (far, sm):
            for c in C[nm][1]:
                for (x, y) in c["read"]: reg[y, x] = True
        nh = (df > 0) & ~hold
        print("   %s against %s: px that differ %d (greatest difference of one channel %d; by 1: %d, by 2 to 5: %d, by 6 to 20: %d, by more: %d); of them not held by the model %d (greatest %d); in U4's region (%d px read by the recipe in either picture): %d differ, greatest %d, not held %d" % (
            sm, far, int((df > 0).sum()), int(df.max()), int((df == 1).sum()), int(((df >= 2) & (df <= 5)).sum()), int(((df >= 6) & (df <= 20)).sum()), int((df > 20).sum()), int(nh.sum()), int(df[nh].max()) if nh.any() else 0, int(reg.sum()), int(((df > 0) & reg).sum()), int(df[reg].max()), int((nh & reg).sum())))
        ha = np.array([c["h"] for c in C[far][1]]); hb = np.array([c["h"] for c in C[sm][1]]); print("   %s against %s: columns whose height differs: %d of 28 (higher in the sum: %d, lower in the sum: %d); columns whose line's row differs: %d" % (sm, far, int((ha != hb).sum()), int((hb > ha).sum()), int((hb < ha).sum()), sum(1 for a, b in zip(C[far][1], C[sm][1]) if a["y1"] != b["y1"])))
    if N != "bare": continue
    print("===== bare: (3) THE COLUMNS WHOSE HEIGHT DIFFERS BETWEEN B SUMMED TO NO PAINT AND THE PLACED STILL AS DRAWN (red number = 100 (R - G) / (R + G + B); the height counts px from 2 below the line's row whose red number is no less than the half-way mark, plus 1)")
    for a, b in zip(C["placed drawn"][1], C["B to no paint"][1]):
        if a["h"] == b["h"]: continue
        for nm, c in (("placed drawn", a), ("B to no paint", b)):
            print("   x %d %-14s: height %d | line's row y %d | skin %.2f | peak %.2f | half-way mark %.2f | red number down from y %d: %s" % (c["x"], nm, c["h"], c["y1"], c["skin"], c["peak"], c["thr"], c["q"][0][0], " ".join("%.1f" % q for _, q in c["q"])))
    print("===== bare: (4) THE COLUMNS WHERE SET 1 READS 2 OR MORE BY B AND 1 OR LESS BY A: the points of the 163 that feed the px the recipe reads there (weight = the point's share of those px' sums, all three channels, in hundredths of the column's whole fed weight)")
    pxi = {(int(x), int(y)): i for i, (x, y) in enumerate(zip(d["rx"], d["ry"]))}; allp = {}
    for a, b in zip(C["SET 1 by A"][1], C["SET 1 by B"][1]):
        if not (b["h"] >= 2 and a["h"] <= 1): continue
        rd = sorted(set(a["read"]) | set(b["read"])); ii = [pxi[p] for p in rd if p in pxi]; w = d["M"][ii].sum((0, 2)) if ii else np.zeros(NP_); tot = w.sum(); o = np.argsort(-w); o = [j for j in o if w[j] > 0]
        for j in o: allp[int(PTS[j])] = allp.get(int(PTS[j]), 0) + 1
        print("   x %d: height %d by A, %d by B, %d by I (placed drawn %d, second drawn %d); px read %d, of them held by the model %d; points feeding: %d, of them among the 34 held OUT: %d | %s" % (
            a["x"], a["h"], b["h"], C["SET 1 by I"][1][a["x"] - 624]["h"], C["placed drawn"][1][a["x"] - 624]["h"], C["second drawn"][1][a["x"] - 624]["h"], len(rd), len(ii), len(o), sum(1 for j in o if inQ[j]),
            "; ".join("%d %s %s%s %.0f" % (PTS[j], side[j], SN[ST1[j]], " (the line's own)" if own[j] else "", 100 * w[j] / tot) for j in o)))
    print("   points feeding one or more of those columns: %d; by number with the count of columns: %s" % (len(allp), " ".join("%d(%d)" % (k, allp[k]) for k in sorted(allp))))
print("ended after %d s; peak memory %d MB" % (time.time() - T00, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024))
