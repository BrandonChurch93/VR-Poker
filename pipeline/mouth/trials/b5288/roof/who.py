#!/usr/bin/env python3
# who.py: a read (no draw): which rows of the head's draw carry the lining's colour, px by px, at the two poses, by cells.py's sub-px (64 a px;
# triangle rows and perspective weights), on ad91a0d7's rough file (VT92r's and VT93r's places are the same byte for byte).
import numpy as np, json, struct, sys
def rows_of(p):
    C = np.load(f"/dev/shm/mi/roof/{p}.cells.npy"); z = np.load(f"/dev/shm/mi/lit/shares_cull/{p}.rough.fitted.npz"); sh = z["share"]; x0, y0, x1, y1 = [int(v) for v in z["box"]]
    op = sh[:, :, 7] + sh[:, :, 8] + sh[:, :, 9] >= 32; top = sh[:, :, 7:10].argmax(2) + 7; lin = op & (top == 9)
    return C, sh, (x0, y0, x1, y1), op, lin
for p, pn in (("laugh", "the laugh's peak"), ("wide", "the widest speech")):
    C, sh, (x0, y0, x1, y1), op, lin = rows_of(p)
    xx = C[:, 0].astype(int) - x0; yy = C[:, 1].astype(int) - y0; k = C[:, 2].astype(int); inl = lin[yy, xx] & (k == 9)
    print(f"{pn}: sub-px in the box {len(C)}; of the lining's px ({int(lin.sum())}), sub-px that are lining: {int(inl.sum())} ({inl.sum() / 64:.1f} px in area)")
    w = {}
    for i in range(3):
        for r, q in zip(C[inl, 3 + i].astype(int), C[inl, 6 + i]): w[r] = w.get(r, 0) + q
    tot = sum(w.values()); print("  the rows that carry it, by share of the weight (0.5 percent or more): " + "; ".join(f"row {r} {q / tot * 100:.1f}" for r, q in sorted(w.items(), key=lambda t: -t[1]) if q / tot >= 0.005))
    tr = {}
    for a, b, c in C[inl, 3:6].astype(int): tr[(a, b, c)] = tr.get((a, b, c), 0) + 1
    print("  the triangles seen, by px in area (1 px or more): " + "; ".join(f"{t} {n / 64:.1f}" for t, n in sorted(tr.items(), key=lambda t: -t[1]) if n >= 64))
    if p == "laugh":
        for nm, (xa, xb) in (("the end x 604..612", (604, 612)), ("the end x 650..658", (650, 658)), ("between, x 613..649", (613, 649))):
            m = inl & (C[:, 0] >= xa) & (C[:, 0] <= xb); w = {}
            for i in range(3):
                for r, q in zip(C[m, 3 + i].astype(int), C[m, 6 + i]): w[r] = w.get(r, 0) + q
            tot = sum(w.values()); print(f"  {nm}: " + "; ".join(f"row {r} {q / tot * 100:.1f}" for r, q in sorted(w.items(), key=lambda t: -t[1]) if q / tot >= 0.01))
