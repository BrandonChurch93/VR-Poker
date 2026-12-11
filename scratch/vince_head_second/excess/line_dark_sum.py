"""line_dark_sum.py -- Vince's head, ROUGH: A READ BY SUM of the two marks of line_height.py (how dark the line's px stands against the skin; how many px
high the dark stands) for sets of paint BY RULE, by line_set_search2.py's model as it stands, with the readers' rows beside. No make, no draw, no head
file written; it rules nothing, HAS NO BAR and proposes no make: the lead's B5985 (1) stands (the fifth make is the last make of paint).
Usage: line_dark_sum.py <the placed rough file> <scratch folder>   (from the clone, under ulimit -v 3000000, python3 -B).
WHY: line_height.print.txt: the fifth make's line's px stands at 0.03 to 0.04 of the skin's L and its dark 3.5 to 5.0 px high; the copy's at 0.32 to
0.44 and 0.87 to 1.0; the placed pair's at 0.56 to 0.61 and 0.0. Every make of paint was made at factor 0.08. This read asks of the model alone what
the same marks read for lighter factors and fewer points.
THE MODEL: line_set_search2.py's, run from its imports to its sets by rule (the 168 points of the third make; states OUT, DARK 0.08, LIGHT 0.25,
LIGHT 0.5), with one state added here: LIGHT 0.75 = round(placed colour x 0.75). Pictures: A (the placed pair's held still changed to the set) and
I (between the placed still and the fourth make's drawn still); B is not printed (the model's own text: a picture summed from one drawn end is poor at
the far end, and these sets stand far from the 133 dark).
THE SETS, WRITTEN BEFORE ANY IS SUMMED (the line's own = the model's own flag, within the fourth make's 133; K4 = the fifth make as made: 128 DARK,
1863 LIGHT 0.5, four OUT):
   two checks: no paint; K4 as made (beside them the stills as drawn, from line_height.print.txt);
   the line's own alone at 0.08, 0.25, 0.5, 0.75, every other point OUT;
   K4 with its 128 DARK set to 0.25, to 0.5, to 0.75 (1863 stays 0.5);
   the line's own at 0.08 and K4's other painted points at 0.5; at 0.75;
   the line's own at 0.25 and K4's other painted points at 0.5; at 0.75;
   the line's own at 0.5 and K4's other painted points at 0.75.
PRINTED for each set at the join's rest (C), the bare rest and P10, by A and by I: line_set_search2.py's own fmt line (every row with its bar), and
line_height.py's line (its functions heights() and say(), their text as it stands) on the still with the summed window laid in. Then side by side.
A sum is not a draw. No line is cut. No word is said on how a picture reads to the eye."""
import sys, os, io, contextlib, resource, time
import numpy as np
sys.dont_write_bytecode = True; T00 = time.time()
SL2 = open("/tmp/vh/fifth/line_set_search2.py").read(); buf2 = io.StringIO()
with contextlib.redirect_stdout(buf2): exec(SL2[SL2.index("import sys, os, io, json, time"):SL2.index("RULES = [(")])
print("line_dark_sum.py: line_set_search2.py's model run as it stands (%d lines of its print held back); the placed rough file %s, blob %s, %d B" % (len(buf2.getvalue().splitlines()), glb, blob(glb), os.path.getsize(glb)))
LH = open("/tmp/vh/u1/line_height.py").read(); exec(LH[LH.index("def heights("):LH.index("print(\"line_height.py:")])
assert COL.shape[0] == 4 and np.allclose(COL[0] * 255.0, np.round(COL[0] * 255.0)); COL = np.concatenate([COL, (np.round(COL[0] * 255.0 * 0.75) / 255.0)[None]]); FN = {1: "0.08", 2: "0.25", 3: "0.5", 4: "0.75"}
jx = {int(p): j for j, p in enumerate(PTS)}; K4 = ALL.copy()
for p, s in [(1689, 0), (1875, 0), (1782, 0), (1748, 0), (1863, 3)]: assert K4[jx[p]] == 1; K4[jx[p]] = s
assert int((K4 == 1).sum()) == 128 and int((K4 == 3).sum()) == 1; OWN = own & IN4; KD = K4 == 1
print("the line's own within the 133: %d points; of them DARK in K4: %d; K4's DARK that are not the line's own: %d" % (int(OWN.sum()), int((OWN & KD).sum()), int((KD & ~OWN).sum())))
def mk(pairs, base=None):
    s = np.zeros(NP_, int) if base is None else base.copy()
    for mask, v in pairs: s[mask] = v
    return s
SETS = [("no paint (check)", NONE.copy()), ("K4 as made (check)", K4.copy())]
SETS += [("the line's own alone at %s" % FN[v], mk([(OWN, v)])) for v in (1, 2, 3, 4)]
SETS += [("K4 with its 128 DARK at %s" % FN[v], mk([(KD, v)], K4)) for v in (2, 3, 4)]
SETS += [("the line's own at %s, K4's other painted points at %s" % (FN[a], FN[b]), mk([(KD & ~OWN, b), (KD & OWN, a)], K4)) for a, b in ((1, 3), (1, 4), (2, 3), (2, 4), (3, 4))]
ORDER = ["C", "bare", "P10"]; SIDE = []
for name, st in SETS:
    print("===== %s | points by state: OUT %d, 0.08 %d, 0.25 %d, 0.5 %d, 0.75 %d" % ((name,) + tuple(int((st == v).sum()) for v in range(5))))
    for N in ORDER:
        for pn in ("A", "I"):
            Wn = window_I(N, st) if pn == "I" else window(N, pn, st); r = rows_of(Wn, WX0, WY0)
            full = np.asarray(Image.open(M[N]["base"]["A"][3]).convert("RGB")).astype(float).copy(); full[WY0:WY1 + 1, WX0:WX1 + 1] = Wn; h = heights(full, 624, 363, 369)
            print("   %-4s %s: %s" % (N, pn, fmt(r, N, NEED[N]))); say("     %-4s %s" % (N, pn), h)
            SIDE.append((name, N, pn, r, h))
print("===== SIDE BY SIDE (a sum, no bar): the set | pose, picture | R1 | R2 | U1 | U2 | the middle of the 28 heights by MARK H | by MARK S (greatest) ; the middle of L at the line's px as a share of the skin's")
print("   beside, the stills as drawn (line_height.print.txt): the copy at the seat's px 2.0 | 1.0 ; 0.44; the copy at its own px 1.45 | 0.87 ; 0.32; the placed pair's rough C 2.0 | 0.0 ; 0.61, bare 2.0 | 0.0 ; 0.56, P10 2.0 | 0.0 ; 0.56; the fifth make's rough C 4.0 | 3.5 ; 0.04, bare 5.0 | 5.0 ; 0.03, P10 4.5 | 4.5 ; 0.04")
for name, N, pn, r, (row, H, S, sh) in SIDE:
    print("   %-58s | %-4s %s | R1 %.3f | R2 %5.1f | U1 %2d | U2 %.1f | %.1f | %.1f (%2d) ; %.2f" % (name, N, pn, r["R1"], r["R2"], r["U1"], r["U2"], np.median(H), np.median(S), S.max(), np.median(sh)))
print("ended after %d s; peak memory %d MB" % (time.time() - T00, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024))
