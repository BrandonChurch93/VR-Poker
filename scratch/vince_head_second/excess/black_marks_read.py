"""black_marks_read.py -- Vince's head, ROUGH, the fifth make of the line's paint (CLOSED, NOT MET by name, B6000 (3), B6003 (1)): A READ BY THE KEPT
STILLS ALONE on the lead's B6003 (2): "say in your NOT MET file, by the kept stills alone and with no new draw, which of your marks count that black
on the skin and which do not. A read; no bar is offered on it." No make, no draw, no build, no head file opened; it rules nothing and HAS NO BAR.
Usage: black_marks_read.py   (no argument; under ulimit -v 3000000, python3 -B). It reads kept stills of 1280 x 720 px and writes nothing.
THE RULE, WRITTEN BEFORE ANY NUMBER OF THIS READ IS READ:
 BLACK: a px whose Lum (Rec. 709 of its 8 bit values) is under 30. That is reader x2's own rule on sheet m520 (STATED by x2: "black = Lum under 30").
 BLACK ONLY IN THE MAKE: black in the make's still and not black in the placed pair's still of the same state and view.
 THE MARKS, each by its own tool's text, none changed:
   bar (4) of line_paint_5.bars.txt: px that differ OUTSIDE the mouth box (seat x 606..680, y 350..396; close x 380..815, y 375..655). Asked here:
       how many of the black-only px lie inside the box (where bar (4) reads nothing) and how many outside.
   R1 (lips_line_rest.py): in each of the 11 middle columns the line's px (least Lum within 2 rows of the line's row) and "the lips beside it",
       the px 2 rows over and 2 rows under it. Asked: how many of those px are black only in the make, and as which of the two R1 takes them.
   R2 (the same tool): the 11 px of the line's row in the middle columns. Asked: how many are black only in the make.
   U1, U2, U3 (upper_lip_red_row.py by lips_rest_outline.py): in each column the px counted as UPPER LIP, by their redness q, going up from the
       line's px. U4: the px counted as LOWER LIP going down. Asked, over the 28 columns free of the stick (x 624..651) and the reader's 28 rows:
       of the black-only px over the line's px, how many the reader COUNTS AS UPPER LIP and how many it does not count; the same under the line;
       and how many of each stand further from the line's px than the bars' own greatest lip: more than 4 rows over (U2: no more than 4.0),
       more than 9 rows under (U4: greatest no more than 9). Beside it the q of those px, the skin's q and the reader's threshold.
   the marks read after the make with no bar (line_height.py's H, S and the line's share; upper_floor.py's floor): not run again; their prints
       stand (line_height.print.txt, upper_floor.print.txt) and are named in the NOT MET file.
 WHERE THE SKIN IS: I hold no mask of the skin; my readers tell lip from skin by redness alone, and with the placed pair they read no upper lip in
   18 to 25 of the 28 columns (U1 NOT MET there), so the placed still gives no outline either. The two blind readers set their masks by eye (STATED
   by them). So this read says where the black stands in ROWS FROM THE LINE'S PX and what each mark does with it; at the join's rest it also counts
   the black-only px inside the two bands reader x1 gives as on the skin (STATED by x1, enlarged, row 1 of m520: "onto the skin over the upper lip
   at about x 234 to 266, y 142 to 146" and "under the lower lip at about x 225 to 262, y 153 to 155" of the cell = still x 634..666, y 358..362
   and x 625..662, y 369..371) and says how many of those px my reader counts as lip. As a check that my BLACK is x2's: black px of the make in his
   mouthbox (cell x 212-272, y 138-160 = still x 612..672, y 354..376) at the join's rest and the bare rest (x2: 207 and 249, in pieces of 4 px or
   more; this tool counts every black px, pieces or not).
No line is cut. No word is said on how a still reads to the eye."""
import sys, os, resource
import numpy as np
from PIL import Image
sys.dont_write_bytecode = True
LP = "/tmp/vh/linepaint5"; JR = "/tmp/vh/joinrest"; X0, YLO, YHI = 624, 363, 369; SEATBOX = (606, 350, 680, 396); CLOSEBOX = (380, 375, 815, 655)
STEPS = ["C", "bare", "P10", "P00", "P20", "B25", "B00"]
def made(s): return LP + ("/B_rough" if s == "bare" else "/J_%s_rough" % s) + "/vince_rough_seat_rest.png"
def placed(s): return ("/tmp/vh/normals/draw1_rough_placed" if s == "bare" else JR + "/L_%s_rough" % s) + "/vince_rough_seat_rest.png"
def rd(p):
    A = np.asarray(Image.open(p).convert("RGB")).astype(float); assert A.shape == (720, 1280, 3), (p, A.shape); L = 0.2126 * A[:, :, 0] + 0.7152 * A[:, :, 1] + 0.0722 * A[:, :, 2]
    S = A.sum(2); Q = np.where(S > 0, 100 * (A[:, :, 0] - A[:, :, 1]) / np.maximum(S, 1), 0); return A, L, Q
def reader(L, Q):
    """lips_rest_outline.py's recipe, its lines as they stand, for x0 624, yLo 363, yHi 369; returns the line's row and, a column, the line's px, the two heights, the skin's q and the threshold on each side."""
    mid = list(range(X0 + 13, X0 + 24)); rows = list(range(YLO, YHI + 1)); row = rows[int(np.argmin([L[y, mid].mean() for y in rows]))]; ya, yb = row - 14, row + 13; out = []
    for x in range(X0, X0 + 40):
        c = list(range(row - 2, row + 3)); y1 = c[int(np.argmin([L[y, x] for y in c]))]; rec = {"x": x, "y1": y1}
        for side, sgn, skinrows in (("u", -1, range(ya, ya + 3)), ("l", 1, range(yb - 2, yb + 1))):
            skin = float(np.mean([Q[y, x] for y in skinrows])); ys = [y1 + sgn * k for k in range(2, 9) if ya <= y1 + sgn * k <= yb]
            peak = max(Q[y, x] for y in ys); thr = skin + (peak - skin) / 2; h = 0
            if peak - skin >= 2.0:
                h = 1; k = 2
                while ya <= y1 + sgn * k <= yb and Q[y1 + sgn * k, x] >= thr: h += 1; k += 1
            rec[side] = (h, skin, thr, peak)
        out.append(rec)
    return row, ya, yb, out
def inbox(m, b): return int(m[b[1]:b[3] + 1, b[0]:b[2] + 1].sum())
med = lambda v: float(np.median(v)) if len(v) else float("nan")
print("black_marks_read.py: BLACK = Lum under 30; the seven seat rest stills of the fifth make's rough against the placed pair's rough; then bar (4)'s box on the other kept stills"); SIDE = []
for s in STEPS:
    AM, LM, QM = rd(made(s)); AP, LPl, QP = rd(placed(s)); bM = LM < 30; bP = LPl < 30; only = bM & ~bP; dif = np.abs(AM - AP).max(2) > 0
    row, ya, yb, cols = reader(LM, QM); rowP, _, _, colsP = reader(LPl, QP)
    print("===== the %s rest, seat: the make %s | the placed %s" % ("join's" if s == "C" else s, made(s), placed(s)))
    print("   black px in the make's still %d, in the placed still %d, black only in the make %d (box x %d..%d, y %d..%d); px that differ at all %d" % ((bM.sum(), bP.sum(), only.sum()) + (lambda ys, xs: (xs.min(), xs.max(), ys.min(), ys.max()))(*np.nonzero(only)) + (dif.sum(),)))
    ib = inbox(only, SEATBOX); print("   BAR (4): black-only px inside the mouth box x %d..%d, y %d..%d: %d; outside it: %d; px that differ outside it: %d" % (SEATBOX[0], SEATBOX[2], SEATBOX[1], SEATBOX[3], ib, only.sum() - ib, dif.sum() - inbox(dif, SEATBOX)))
    if s in ("C", "bare"): print("   check against reader x2: black px of the make in still x 612..672, y 354..376: %d (x2, in pieces of 4 px or more: %s)" % (inbox(bM, (612, 354, 672, 376)), "207" if s == "C" else "249"))
    print("   the line's row by the reader: the make y %d, the placed y %d; the reader's 28 rows y %d..%d" % (row, rowP, ya, yb))
    # R1, R2
    ln = np.array([LM[c["y1"], c["x"]] for c in cols]); lp = np.array([(LM[c["y1"] - 2, c["x"]] + LM[c["y1"] + 2, c["x"]]) / 2 for c in cols]); sh = 1 - ln / lp; mid = cols[13:24]
    print("   R1 (the 11 middle columns, 33 px): R1 reads %.3f | the 11 line's px: black only in the make %d (R1 takes them as the line) | the 11 px 2 rows over: %d, the 11 px 2 rows under: %d (R1 takes them as the lips beside the line) | middle Lum of the line's px %.1f, of the lips beside %.1f" % (med(sh[13:24]), sum(only[c["y1"], c["x"]] for c in mid), sum(only[c["y1"] - 2, c["x"]] for c in mid), sum(only[c["y1"] + 2, c["x"]] for c in mid), med(ln[13:24]), med(lp[13:24])))
    print("   R2 (the 11 px of the line's row y %d, x 637..647): black only in the make %d" % (row, int(only[row, X0 + 13:X0 + 24].sum())))
    # U: the 28 columns free of the stick
    t = {"line": 0, "uc": 0, "uc4": 0, "un": 0, "un4": 0, "lc": 0, "lc9": 0, "ln": 0, "ln9": 0}; byk = {}; qs_u = []; qs_l = []
    for c in cols[:28]:
        x, y1 = c["x"], c["y1"]; t["line"] += int(only[y1, x])
        for sgn, side, far, kc, kn in ((-1, "u", 4, "uc", "un"), (1, "l", 9, "lc", "ln")):
            h = c[side][0]; k = 1
            while ya <= y1 + sgn * k <= yb:
                y = y1 + sgn * k
                if only[y, x]:
                    cnt = k <= h; t[kc if cnt else kn] += 1; t[(kc if cnt else kn) + str(far)] += int(k > far); e = byk.setdefault(sgn * k, [0, 0]); e[0] += 1; e[1] += int(cnt); (qs_u if sgn < 0 else qs_l).append(QM[y, x])
                k += 1
    tot = t["line"] + t["uc"] + t["un"] + t["lc"] + t["ln"]; hu = np.array([c["u"][0] for c in cols[:28]]); hl = np.array([c["l"][0] for c in cols[:28]]); huP = np.array([c["u"][0] for c in colsP[:28]]); hlP = np.array([c["l"][0] for c in colsP[:28]])
    allu = sum(int(only[c["y1"] - k, c["x"]]) for c in cols[:28] for k in range(1, c["u"][0] + 1)); alll = sum(int(only[c["y1"] + k, c["x"]]) for c in cols[:28] for k in range(1, c["l"][0] + 1))
    print("   U1 to U4, the 28 columns x 624..651 in the reader's rows: black-only px %d: at the line's px %d | OVER the line's px: counted as upper lip %d (of them more than 4 rows over %d), not counted %d (more than 4 rows over %d) | UNDER: counted as lower lip %d (more than 9 rows under %d), not counted %d (more than 9 rows under %d)" % (tot, t["line"], t["uc"], t["uc4"], t["un"], t["un4"], t["lc"], t["lc9"], t["ln"], t["ln9"]))
    print("      the px the reader counts as upper lip in the make: %d, of them black only in the make %d; as lower lip: %d, of them black only in the make %d | with the placed still it counts as upper lip %d px, as lower lip %d px" % (hu.sum(), allu, hl.sum(), alll, huP.sum(), hlP.sum()))
    print("      the reader's own numbers on the make: U1 columns with none %d | U2 middle %.1f | U3 none %d, middle %.1f | U4 middle %.1f, greatest %d || on the placed: U1 %d | U2 %.1f | U3 %d, %.1f | U4 %.1f, %d" % ((hu == 0).sum(), med(hu), (hu[13:24] == 0).sum(), med(hu[13:24]), med(hl), hl.max(), (huP == 0).sum(), med(huP), (huP[13:24] == 0).sum(), med(huP[13:24]), med(hlP), hlP.max()))
    print("      q (redness) of the black-only px over the line: %s | under: %s | the make's skin q over the lips, middle of the 28 columns: %.1f, the threshold's middle %.1f; under: skin %.1f, threshold %.1f" % ("%d px, least %.1f, middle %.1f, greatest %.1f" % (len(qs_u), min(qs_u), med(qs_u), max(qs_u)) if qs_u else "0 px", "%d px, least %.1f, middle %.1f, greatest %.1f" % (len(qs_l), min(qs_l), med(qs_l), max(qs_l)) if qs_l else "0 px", med([c["u"][1] for c in cols[:28]]), med([c["u"][2] for c in cols[:28]]), med([c["l"][1] for c in cols[:28]]), med([c["l"][2] for c in cols[:28]])))
    print("      by rows from the line's px (- over, + under): black-only px, of them counted as lip: %s" % "; ".join("%+d: %d, %d" % (k, byk[k][0], byk[k][1]) for k in sorted(byk)))
    if s == "C":
        cx = {c["x"]: c for c in cols}
        for nm, (bx0, by0, bx1, by1), side, sgn in (("x1's band over the upper lip (still x 634..666, y 358..362)", (634, 358, 666, 362), "u", -1), ("x1's band under the lower lip (still x 625..662, y 369..371)", (625, 369, 662, 371), "l", 1)):
            n = c_ = o = 0
            for y in range(by0, by1 + 1):
                for x in range(bx0, bx1 + 1):
                    if not only[y, x]: continue
                    n += 1
                    if x not in cx: o += 1; continue
                    k = sgn * (y - cx[x]["y1"]); c_ += int(1 <= k <= cx[x][side][0])
            print("   %s: black-only px %d; of them counted as %s lip by my reader %d; in columns my reader does not read (x 664 and over) %d; not counted %d" % (nm, n, "upper" if side == "u" else "lower", c_, o, n - c_ - o))
    SIDE.append((s, int(only.sum()), ib, int(only.sum()) - ib, med(sh[13:24]), sum(only[c["y1"], c["x"]] for c in mid), sum(only[c["y1"] - 2, c["x"]] for c in mid) + sum(only[c["y1"] + 2, c["x"]] for c in mid), tot, t["line"], t["uc"], t["un"], t["un4"], t["lc"], t["ln"], t["ln9"], int((hu == 0).sum()), med(hu), int(huP.sum())))
print("===== BAR (4)'S BOX ON THE OTHER KEPT STILLS (the sheet's kinds): black px in the make, in the placed, black only in the make; of them inside the mouth box, outside it; px that differ outside the box")
OTHER = [("seat, the laugh's peak", LP + "/B_rough/vince_rough_seat_laugh.png", "/tmp/vh/normals/draw1_rough_placed/vince_rough_seat_laugh.png", SEATBOX), ("seat, the spoken frame", LP + "/B_rough/vince_rough_seat_speak_t14.png", "/tmp/vh/normals/draw1_rough_placed/vince_rough_seat_speak_t14.png", SEATBOX),
         ("seat, the smile", LP + "/S_rough/vince_rough_seat_smile.png", "/tmp/vh/linepaint4/S_rough_placed/vince_rough_seat_smile.png", SEATBOX), ("close, the join's rest", LP + "/J_C_rough/vince_rough_close_rest.png", JR + "/L_C_rough/vince_rough_close_rest.png", CLOSEBOX),
         ("close, the bare rest", LP + "/B_rough/vince_rough_close_rest.png", "/tmp/vh/normals/draw1_rough_placed/vince_rough_close_rest.png", CLOSEBOX), ("close, the laugh's peak", LP + "/B_rough/vince_rough_close_laugh.png", "/tmp/vh/normals/draw1_rough_placed/vince_rough_close_laugh.png", CLOSEBOX),
         ("close, the spoken frame", LP + "/B_rough/vince_rough_close_speak_t14.png", "/tmp/vh/normals/draw1_rough_placed/vince_rough_close_speak_t14.png", CLOSEBOX), ("close, the smile", LP + "/S_rough/vince_rough_close_smile.png", "/tmp/vh/linepaint4/S_rough_placed/vince_rough_close_smile.png", CLOSEBOX)]
for nm, pm, pp, b in OTHER:
    AM, LM, _ = rd(pm); AP, LPl, _ = rd(pp); bM = LM < 30; bP = LPl < 30; only = bM & ~bP; dif = np.abs(AM - AP).max(2) > 0; ib = inbox(only, b)
    print("   %-24s | %d, %d, %d | inside x %d..%d, y %d..%d: %d, outside: %d | px that differ outside the box: %d (inside %d)" % (nm, bM.sum(), bP.sum(), only.sum(), b[0], b[2], b[1], b[3], ib, only.sum() - ib, dif.sum() - inbox(dif, b), inbox(dif, b)))
print("===== SIDE BY SIDE, the seven seat rests (no bar): the rest | black-only px in the still; inside bar (4)'s box, outside | R1; of its 11 line's px black-only; of its 22 px beside | in the 28 columns: black-only px; at the line's px; over and counted as upper lip; over and not counted (more than 4 rows over); under and counted as lower lip; under and not counted (more than 9 rows under) | U1, U2 on the make | px counted as upper lip with the placed still")
for r in SIDE: print("   %-5s | %d; %d, %d | %.3f; %d; %d | %d; %d; %d; %d (%d); %d; %d (%d) | %d, %.1f | %d" % r)
print("ended; peak memory %d MB" % (resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024))
