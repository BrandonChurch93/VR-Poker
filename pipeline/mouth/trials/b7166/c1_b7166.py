#!/usr/bin/env python3
# c1_b7166.py (B7166 (2); WORDS_b7166.md pushed first; pushed before it runs). By file, no page, no lay: it reads b6374's kept stills
# (the paths in /dev/shm/mi/b6374/draw/print.json) and b7118's pair (the plain and the lift still) with read_b6374.py's own rule, and
# prints rows (J1) to (J7). It makes no still and changes nothing. It names no cause.
import json, hashlib
import numpy as np
from PIL import Image
from scipy import ndimage
d = json.load(open("/dev/shm/mi/b6374/draw/print.json"))
ld = lambda f: np.asarray(Image.open(f).convert("RGB")).astype(int); gm = lambda M: np.minimum(M[..., 1] - M[..., 0], M[..., 1] - M[..., 2])
sha = lambda f: hashlib.sha256(open(f, "rb").read()).hexdigest()[:16]
row = lambda name, ok, fore, came: print(f"({name}) {'HELD' if ok else 'FELL'} | forecast: {fore} | came: {came}")
R = {}
for c in d["cells"][:4]:
    key = c["key"]; A = ld(c["plain"]); H, W = A.shape[:2]; L = 0.299 * A[..., 0] + 0.587 * A[..., 1] + 0.114 * A[..., 2]
    own = np.zeros((H, W), int); hits = np.zeros((H, W), int); P = {}; B = {}
    for k in sorted(c["parts"]):
        B[int(k)] = ld(c["parts"][k]["file"]); P[int(k)] = (gm(B[int(k)]) >= 40) & ~(gm(A) >= 40); hits += P[int(k)]; own[P[int(k)] & (own == 0)] = int(k)
    U = own > 0; lab, n = ndimage.label(U, structure=np.ones((3, 3), int)); size = ndimage.sum(U, lab, range(1, n + 1)); big = int(np.argmax(size)) + 1; O = lab == big
    ys, xs = np.where(O); x0, x1, y0, y1 = int(xs.min()), int(xs.max()) + 1, int(ys.min()), int(ys.max()) + 1
    both = P[5] & (own != 5); to = {k: int((both & (own == k)).sum()) for k in range(1, 5) if (both & (own == k)).any()}
    R[key] = dict(A=A, L=L, own=own, P=P, B=B, O=O, box=(x0, x1, y0, y1), passes=[int(P[k].sum()) for k in range(1, 6)], first=[int((own == k).sum()) for k in range(1, 6)],
                  two=int((hits > 1).sum()), three=int((hits > 2).sum()), union=int(U.sum()), both=both, to=to)
    print(f"==== {key} | {c['what']} | plain {sha(c['plain'])} | the opening {int(size[big - 1])} px, x {x0}..{x1 - 1}, y {y0}..{y1 - 1}; px of parts 1 to 5 in all {int(U.sum())}")
    print(f"   px that pass in each part's still, parts 1 to 5: {R[key]['passes']} (sum {sum(R[key]['passes'])}) | px by the first part that passes: {R[key]['first']} (sum {sum(R[key]['first'])})")
    print(f"   px that pass in two or more stills: {R[key]['two']}; in three or more: {R[key]['three']}; by pair (parts, px): {[((a, b), int((P[a] & P[b]).sum())) for a in range(1, 6) for b in range(a + 1, 6) if (P[a] & P[b]).any()]}")
    print(f"   the lining: passes {int(P[5].sum())}, by the first part {int((own == 5).sum())}, between {int(both.sum())}; those go to (part, px): {to}")
    print(f"   under luma 12 in the plain: of the lining's px that pass {int((L[P[5]] < 12).sum())} of {int(P[5].sum())}; of the lining's px by the first part {int((L[own == 5] < 12).sum())} of {int((own == 5).sum())}; of the px between {int((L[both] < 12).sum())} of {int(both.sum())}")
c1 = R["c1_seat"]; A, L, own, P, B = c1["A"], c1["L"], c1["own"], c1["P"], c1["B"]; x0, x1, y0, y1 = c1["box"]; rim = []
print("==== c1: each px that passes in the lining's still and goes to a lower part")
by, bx = np.where(c1["both"])
for y, x in zip(by, bx):
    k = int(own[y, x]); nb = [(x + dx, y + dy) for dy in (-1, 0, 1) for dx in (-1, 0, 1) if (dx, dy) != (0, 0)]; n5 = sum(1 for a, b in nb if own[b, a] == 5); nk = sum(1 for a, b in nb if own[b, a] == k); rim.append(n5 >= 1 and nk >= 1)
    print(f"   ({x}, {y}) plain {A[y, x].tolist()} luma {L[y, x]:.1f} | goes to part {k} | in part {k}'s still {B[k][y, x].tolist()} (G over R and B by {int(gm(B[k])[y, x])}) | in the lining's still {B[5][y, x].tolist()} (by {int(gm(B[5])[y, x])}) | of its eight: the lining's {n5}, part {k}'s {nk}, of no part {sum(1 for a, b in nb if own[b, a] == 0)}")
K = list(R); n11 = int(c1["both"].sum())
row("J1", c1["passes"] == [490, 0, 19, 308, 155] and c1["first"][4] == 144 and c1["two"] == 31, "c1 passes 490, 0, 19, 308, 155; the lining by the first part 144; px that pass in two or more stills 31", f"passes {c1['passes']}; by the first part {c1['first']}; in two or more {c1['two']}, in three or more {c1['three']}; px of parts 1 to 5 in all {c1['union']}")
row("J2", n11 == 11 and set(c1["to"]) <= {1, 4}, "c1: 11 px pass in the lining's still and go to a lower part; each to part 1 or part 4, none to part 3", f"{n11} px; they go to (part, px) {c1['to']}")
row("J3", [(R[k]["passes"][4], R[k]["first"][4]) for k in K[1:]] == [(153, 152), (159, 148), (136, 128)], "c2, c3, c4: the lining passes 153, 159, 136; by the first part 152, 148, 128; between 1, 11, 8", f"{[(k, R[k]['passes'][4], R[k]['first'][4], R[k]['passes'][4] - R[k]['first'][4], R[k]['to']) for k in K[1:]]}")
row("J4", all(rim) and len(rim) == 11, "c1: each of the 11 has among its eight a px of the lining's and a px of the part it went to: 11 of 11", f"{sum(rim)} of {len(rim)}")
u155 = int((L[P[5]] < 12).sum()); u11 = int((L[c1['both']] < 12).sum())
row("J5", 128 <= u155 <= 133 and int((L[own == 5] < 12).sum()) == 128, "c1: of the lining's 155 px 128 to 133 lie under luma 12 (128 of the 144; 0 to 5 of the 11)", f"{u155} of {int(P[5].sum())}; {int((L[own == 5] < 12).sum())} of {int((own == 5).sum())}; {u11} of {n11}")
# the lift still's px
pl, lf = "/dev/shm/mi/b7118/draw/f46_c1_seat.plain.png", "/dev/shm/mi/b7118/draw/f46_c1_seat.lift5.png"; A2 = ld(pl); F = ld(lf); D = np.abs(A2 - F).max(axis=2) > 0; same = bool((A2 == A).all())
df5 = np.abs(A - B[5]).max(axis=2) > 0; H, W = D.shape; box = np.zeros((H, W), bool); box[max(y0 - 4, 0):min(y1 + 4, H), max(x0 - 4, 0):min(x1 + 4, W)] = True
byfirst = {k: int((D & (own == k)).sum()) for k in range(0, 6) if (D & (own == k)).any()}; by5 = int((D & P[5]).sum()); in11 = int((D & c1["both"]).sum()); d5 = int((D & df5).sum()); oy, ox = np.where(D & ~box)
print(f"==== the lift still: plain {sha(pl)} (its px are b6374's c1 plain's: {same}), lift {sha(lf)}; px that differ {int(D.sum())}; px of the plain that differ at all in the lining's painted still: {int(df5.sum())}")
print(f"   the px that differ, by the first part that passes (part, px; 0 is no part): {byfirst} | that pass in the lining's still: {by5}, that do not: {int(D.sum()) - by5} | of the px between (J2): {in11} of {n11}")
print(f"   the px that differ and differ at all in the lining's painted still: {d5} of {int(D.sum())}; those that do not, by the first part: { {k: int((D & ~df5 & (own == k)).sum()) for k in range(0, 6) if (D & ~df5 & (own == k)).any()} }")
print(f"   the px that differ and do not pass in the lining's still, by the first part: { {k: int((D & ~P[5] & (own == k)).sum()) for k in range(0, 6) if (D & ~P[5] & (own == k)).any()} }; of them, G over R and B in the lining's painted still (least, middle, greatest): {[int(v) for v in (lambda g: (g.min(), np.median(g), g.max()))(gm(B[5])[D & ~P[5]])] if (D & ~P[5]).any() else []}; their greatest channel change in the lift still (least, middle, greatest): {[int(v) for v in (lambda g: (g.min(), np.median(g), g.max()))(np.abs(A2 - F).max(axis=2)[D & ~P[5]])] if (D & ~P[5]).any() else []}")
print(f"   the lining's px that pass and do not differ in the lift still: {[(int(x), int(y), A[y, x].tolist()) for y, x in zip(*np.where(P[5] & ~D))]}")
outs = [(int(x), int(y), A2[y, x].tolist(), F[y, x].tolist(), B[5][y, x].tolist(), bool(df5[y, x]), int(own[y, x])) for y, x in zip(oy, ox)]
print(f"   the px that differ outside the opening's box grown 4 px (place, plain, lift, the lining's painted still, differs there, first part): {outs}")
row("J6", byfirst == {0: 29, 1: 17, 4: 9, 5: 143} and in11 == 11 and by5 == 154, "the 198: by the first part 143 part 5, 29 no part, 17 part 1, 9 part 4; all 11 of (J2) among them; by the lining's still alone 154 the lining's, 44 not", f"{int(D.sum())} px; by the first part {byfirst}; of the 11 {in11}; pass in the lining's still {by5}, do not {int(D.sum()) - by5}")
row("J7", d5 >= 190 and len(outs) == 1 and all(o[5] for o in outs), "of the 198, 190 or more differ at all in the lining's painted still; the 1 px outside the box grown 4 px is one of those", f"{d5} of {int(D.sum())}; outside the box {len(outs)}: {[(o[0], o[1], o[5]) for o in outs]}")
