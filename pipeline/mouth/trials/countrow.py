#!/usr/bin/env python3
"""countrow.py <name> <tree and light> <the teeth's still from the seat> [<the teeth's still from his face's front>]: B3333 (2)'s row, red first: how many upper
teeth show left of the front pair at the laugh's peak, 13.3 degrees upright. The stills are vteeth.sh's or vang.sh's: every upper tooth but the front pair is
drawn in one flat colour of its own, the front pair in the upper row's red (255, 15, 19). A tooth SHOWS when 40 px or more of its colour are seen (40 px of
the still is 6.5 square mm; this builder's own floor, STATED). The bar is at most 3 teeth left of the front pair (the readers count 2 to 3 in the copy F2).
B3428 (1): the copy is drawn from his face's front (its front pair's middle at 0.49 of the row), so with the second still the bar is read from his face's
front (the seat's eye turned 16.3 degrees about the aim toward his left; vang.sh), like against like, and the seat's count is printed in the same row as a
number with no bar. Until two readers have read the face's-front sheet the row's text keeps the words NOT MET by name for a seat's count over 3. With one
still the bar is read on it as before. Each tooth's px, its columns and its tallest column are printed, the picture's left first; then the row's columns,
the place of the front pair's middle in the row and the row's width in front pairs."""
import sys, numpy as np
from PIL import Image
name, tree = sys.argv[1:3]; stills = sys.argv[3:5]
def read(f):
    A = np.array(Image.open(f).convert('RGB')).astype(int); box = np.zeros(A.shape[:2], bool); box[400:620, 420:800] = True
    red = (np.abs(A - np.array([255, 15, 19])).sum(2) < 30) & box
    if not red.any(): return None
    parts = [[156, 221, 86], [242, 219, 102], [246, 31, 228], [239, 219, 219], [208, 191, 191]]
    key = A[..., 0] * 65536 + A[..., 1] * 256 + A[..., 2]; vals, cnt = np.unique(key[box & ~red], return_counts=True); teeth = []
    for v, c in zip(vals, cnt):
        if c < 12: continue
        col = np.array([v >> 16, (v >> 8) & 255, v & 255])
        if min(np.abs(col - np.array(p)).sum() for p in parts) < 40 or (col[0] < 40 and col[1] > 200 and col[2] > 200) or col.max() - col.min() < 100: continue  # a part's colour, the skin from behind, or a dull flat colour of the room
        m = (key == v) & box; ys, xs = np.nonzero(m); teeth.append((xs.mean(), int(c), int(xs.min()), int(xs.max()), int(max(np.bincount(xs))), tuple(int(q) for q in col)))
    rx = np.nonzero(red.any(0))[0]; r0, r1 = int(rx.min()), int(rx.max()); teeth.sort(); ry = np.nonzero(red.any(1))[0]
    left = [t for t in teeth if t[0] < r0 and t[1] >= 40]; right = [t for t in teeth if t[0] > r1 and t[1] >= 40]; small = [t for t in teeth if t[1] < 40]
    x0 = min([r0] + [t[2] for t in left + right]); x1 = max([r1] + [t[3] for t in left + right])
    say = lambda t: f"{t[1]} px, x {t[2]}-{t[3]}, tallest {t[4]}, colour {t[5]}"
    txt = (f"front pair {int(red.sum())} px, x {r0}-{r1}; left of it {len(left)}, right of it {len(right)}; flat colours under 40 px {len(small)}\n    left: " + " | ".join(say(t) for t in left) + "\n    right: " + " | ".join(say(t) for t in right)
           + f"\n    the row x {x0}-{x1} ({x1 - x0 + 1} px wide){' (its left end stands on the reading box: the count is a floor)' if x0 <= 421 else ''}; the front pair's middle x {(r0 + r1) / 2:.0f} stands at {((r0 + r1) / 2 - x0) / max(1, x1 - x0):.2f} of the row; the front pair {r1 - r0 + 1} px wide, {int(ry.max() - ry.min() + 1)} px high; the row is {(x1 - x0 + 1) / (r1 - r0 + 1):.2f} front pairs wide")
    return len(left), len(right), txt
R = [read(f) for f in stills]
if any(r is None for r in R): print(f"COUNTROW {name}: no px of the front pair's red: RED"); sys.exit(1)
if len(R) == 1:
    ok = R[0][0] <= 3; print(f"COUNTROW {name}, read under {tree}: teeth that show left of the front pair {R[0][0]} (at most 3): {'GREEN' if ok else 'RED'}\n  {R[0][2]}")
else:
    ok = R[1][0] <= 3; seat = R[0][0]
    print(f"COUNTROW {name}, read under {tree}: from his face's front {R[1][0]} teeth show left of the front pair and {R[1][1]} right (bar: at most 3 left): {'GREEN' if ok else 'RED'}; from the seat {seat} left and {R[0][1]} right (a number, no bar"
          + (f"; NOT MET by name from the seat, {seat} against 3, until two readers have read the face's-front sheet)" if seat > 3 else ")") + f"\n  his face's front: {R[1][2]}\n  the seat: {R[0][2]}")
sys.exit(0 if ok else 1)
