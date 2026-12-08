#!/usr/bin/env python3
"""countrow.py <name> <tree and light> <the teeth's still>: B3333 (2)'s row, red first: how many upper teeth show left of the front pair at the laugh's peak
from the seat's eye (13.3 degrees upright). The still is vteeth.sh's: every upper tooth but the front pair is drawn in one flat colour of its own, the front
pair in the upper row's red (255, 15, 19). A tooth SHOWS when 40 px or more of its colour are seen (40 px of the still is 6.5 square mm; this builder's own
floor, STATED). GREEN when at most 3 teeth show left of the front pair (the readers count 2 to 3 in the copy F2; the lead's bar, B3333 (2)); RED otherwise.
Each tooth's px, its columns and its tallest column are printed, the picture's left first."""
import sys, numpy as np
from PIL import Image
name, tree, f = sys.argv[1:4]; A = np.array(Image.open(f).convert('RGB')).astype(int); box = np.zeros(A.shape[:2], bool); box[400:620, 420:800] = True
red = (np.abs(A - np.array([255, 15, 19])).sum(2) < 30) & box
parts = [[156, 221, 86], [242, 219, 102], [246, 31, 228], [239, 219, 219], [208, 191, 191]]
key = A[..., 0] * 65536 + A[..., 1] * 256 + A[..., 2]; vals, cnt = np.unique(key[box & ~red], return_counts=True); teeth = []
for v, c in zip(vals, cnt):
    if c < 12: continue
    col = np.array([v >> 16, (v >> 8) & 255, v & 255])
    if min(np.abs(col - np.array(p)).sum() for p in parts) < 40 or (col[0] < 40 and col[1] > 200 and col[2] > 200) or col.max() - col.min() < 100: continue  # a part's colour, the skin from behind, or a dull flat colour of the room
    m = (key == v) & box; ys, xs = np.nonzero(m); teeth.append((xs.mean(), int(c), int(xs.min()), int(xs.max()), int(max(np.bincount(xs))), tuple(int(q) for q in col)))
if not red.any(): print(f"COUNTROW {name}: no px of the front pair's red: RED"); sys.exit(1)
rx = np.nonzero(red.any(0))[0]; r0, r1 = int(rx.min()), int(rx.max()); teeth.sort()
left = [t for t in teeth if t[0] < r0 and t[1] >= 40]; right = [t for t in teeth if t[0] > r1 and t[1] >= 40]; small = [t for t in teeth if t[1] < 40]
say = lambda t: f"{t[1]} px, x {t[2]}-{t[3]}, tallest {t[4]}, colour {t[5]}"
ok = len(left) <= 3
print(f"COUNTROW {name}, read under {tree}: front pair {int(red.sum())} px, x {r0}-{r1}; teeth that show left of it {len(left)} (at most 3): {'GREEN' if ok else 'RED'}; right of it {len(right)}; flat colours under 40 px {len(small)}\n  left: " + " | ".join(say(t) for t in left) + "\n  right: " + " | ".join(say(t) for t in right))
allx = [t for t in teeth if t[1] >= 40]; x0 = min([r0] + [t[2] for t in allx]); x1 = max([r1] + [t[3] for t in allx]); ry = np.nonzero(red.any(1))[0]
print(f"  the row x {x0}-{x1} ({x1 - x0 + 1} px wide); the front pair's middle x {(r0 + r1) / 2:.0f} stands at {((r0 + r1) / 2 - x0) / max(1, x1 - x0):.2f} of the row; the front pair {r1 - r0 + 1} px wide, {int(ry.max() - ry.min() + 1)} px high; the row is {(x1 - x0 + 1) / (r1 - r0 + 1):.2f} front pairs wide")
sys.exit(0 if ok else 1)
