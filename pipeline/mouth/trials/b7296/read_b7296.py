#!/usr/bin/env python3
"""read_b7296.py (B7296 (3), (6); WORDS_b7296.md pushed first; pushed before it runs; run ONCE). By file alone: the five rough stills of the ONE start
(the plain, part 5 at 36, 9, 9, at 63, 16, 16, at 89, 22, 22, the plain again) and b7251's rough lift still: px and share under Lum 12, Lum 32,
luma 12, luma 32 in the box x 497..579, y 529..553 (2,075 px), beside the approved copy's (b7288: 86, 435, 63, 400 of 2,241). It names no cause."""
import hashlib, numpy as np
from PIL import Image
D = '/dev/shm/mi/b7296/draw'; sha = lambda f: hashlib.sha256(open(f, 'rb').read()).hexdigest()[:16]
L9 = lambda M: 0.2126 * M[..., 0] + 0.7152 * M[..., 1] + 0.0722 * M[..., 2]; L6 = lambda M: 0.299 * M[..., 0] + 0.587 * M[..., 1] + 0.114 * M[..., 2]
ld = lambda f: np.asarray(Image.open(f).convert('RGB')).astype(float)
def counts(A): c = A[529:554, 497:580]; a, b = L9(c), L6(c); return [int((a < 12).sum()), int((a < 32).sum()), int((b < 12).sum()), int((b < 32).sum())]
row = lambda name, ok, fore, came: print(f"({name}) {'HELD' if ok else 'FELL'} | forecast: {fore} | came: {came}")
F = [('the build 10, 2, 2 (the control)', f'{D}/rough_f46_c1_seat.plain.png'), ('36, 9, 9', f'{D}/rough_f46_c1_seat.c36_9_9.png'), ('63, 16, 16', f'{D}/rough_f46_c1_seat.c63_16_16.png'), ('89, 22, 22', f'{D}/rough_f46_c1_seat.c89_22_22.png'),
     ('the lift 115, 29, 29 (b7251)', '/dev/shm/mi/b7251/draw/rough_f46_c1_seat.lift5.png')]
COPY = [86, 435, 63, 400]; P = ld(F[0][1]); K = []
print('the box x 497..579, y 529..553, 2,075 px; rough, c1, frame 46. px (share) under Lum 12 | Lum 32 | luma 12 | luma 32; px that differ from the plain in the whole still')
print(f"   the approved copy (b7288, of 2,241 px): " + ' | '.join(f"{n} ({n / 2241:.3f})" for n in COPY))
for nm, f in F:
    A = ld(f); c = counts(A); K.append(c); print(f"   {nm}: sha256 {sha(f)} | " + ' | '.join(f"{n} ({n / 2075:.3f})" for n in c) + f" | differ {int((A != P).any(2).sum())}")
ag = f'{D}/rough_f46_c1_seat.plain_again.png'; print(f"   the plain again: sha256 {sha(ag)}; the plain's bytes: {sha(ag) == sha(F[0][1])}")
b, c1, c2, c3, l = K
row('C0', sha(F[0][1]) == '9da0ca59754e210a' and b[:2] == [173, 277], "the control has b7118's bytes 9da0ca59754e210a; 173 under Lum 12, 277 under Lum 32", f"{sha(F[0][1])}; {b[0]}, {b[1]}")
row('C2', 125 <= c1[0] <= 165 and 100 <= c2[0] <= 145 and 70 <= c3[0] <= 120, 'under Lum 12: 125 to 165; 100 to 145; 70 to 120', f"{c1[0]}; {c2[0]}; {c3[0]}")
row('C3', 100 <= c1[2] <= 140 and 60 <= c2[2] <= 115 and 30 <= c3[2] <= 85, 'under luma 12: 100 to 140; 60 to 115; 30 to 85', f"{c1[2]}; {c2[2]}; {c3[2]}")
row('C4', all(abs(c[1] - 277) <= 10 and abs(c[3] - 257) <= 10 for c in (c1, c2, c3)), "under Lum 32 and luma 32 no count more than 10 px from the build's (277; 257)", '; '.join(f"{c[1]}, {c[3]}" for c in (c1, c2, c3)))
row('C5', all(K[i][j] >= K[i + 1][j] for i in range(4) for j in (0, 2)), 'each count under 12 falls or stays as the colour rises (build, 36, 63, 89, lift)', f"Lum 12: {[k[0] for k in K]}; luma 12: {[k[2] for k in K]}")
near = lambda j: min(range(5), key=lambda i: abs(K[i][j] / 2075 - COPY[j] / 2241)); nearpx = lambda j: min(range(5), key=lambda i: abs(K[i][j] - COPY[j]))
print(f"nearest the copy under Lum 12: by px {F[nearpx(0)][0]}, by share {F[near(0)][0]}; under luma 12: by px {F[nearpx(2)][0]}, by share {F[near(2)][0]} (a count, not a choice)")
