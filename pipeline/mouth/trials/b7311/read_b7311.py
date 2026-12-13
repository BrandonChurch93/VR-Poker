#!/usr/bin/env python3
"""read_b7311.py (B7311 (4), (5), (6); WORDS_b7311.md pushed first; pushed before it runs; run ONCE). By file alone, no still drawn.
Part 1: the three film stills of the ONE start (the plain control, part 5 at 63, 16, 16 and at 89, 22, 22) and b7251's film lift still: px and share under
Lum 12, Lum 32, luma 12, luma 32 in the box x 497..579, y 529..553 (2,075 px), beside the approved copy's (86, 435, 63, 400 of 2,241). If the control fell
it reads the control alone and no colour.
Part 2 (lead's (6)): the box's px under Lum 32 by part. (a) ROUGH's mask (b6803/draw2, one painted still a part; the rule of px20_b6803.py) laid on film's
plain still: near, not film's own mask. (b) film's own: px under Lum 32 whose bytes differ between film's plain and a film still with part 5 at another
colour: a floor. Rough's own plain under rough's own mask beside. It names no cause."""
import hashlib, os, sys, numpy as np
from PIL import Image
D = '/dev/shm/mi/b7311/draw'; R = '/dev/shm/mi/b7296/draw'; B = '/dev/shm/mi/b6803/draw2'; sha = lambda f: hashlib.sha256(open(f, 'rb').read()).hexdigest()[:16]
L9 = lambda M: 0.2126 * M[..., 0] + 0.7152 * M[..., 1] + 0.0722 * M[..., 2]; L6 = lambda M: 0.299 * M[..., 0] + 0.587 * M[..., 1] + 0.114 * M[..., 2]
ld = lambda f: np.asarray(Image.open(f).convert('RGB')).astype(float)
def counts(A): c = A[529:554, 497:580]; a, b = L9(c), L6(c); return [int((a < 12).sum()), int((a < 32).sum()), int((b < 12).sum()), int((b < 32).sum())]
row = lambda name, ok, fore, came: print(f"({name}) {'HELD' if ok else 'FELL'} | forecast: {fore} | came: {came}")
COPY = [86, 435, 63, 400]; pf = f'{D}/film_f46_c1_seat.plain.png'; P = ld(pf); b = counts(P)
print('PART 1. the box x 497..579, y 529..553, 2,075 px; film, c1, frame 46. px (share) under Lum 12 | Lum 32 | luma 12 | luma 32; px that differ from the plain in the whole still')
print("   the approved copy (b7288, of 2,241 px): " + ' | '.join(f"{n} ({n / 2241:.3f})" for n in COPY))
print(f"   the build 10, 2, 2 (the control): sha256 {sha(pf)} | " + ' | '.join(f"{n} ({n / 2075:.3f})" for n in b) + " | differ 0")
ok0 = sha(pf) == 'cf80c7d9a17622e5' and b == [123, 571, 102, 506]
row('F0', ok0, "the control has cf80c7d9a17622e5; 123 under Lum 12, 571 under Lum 32 (102, 506 by luma)", f"{sha(pf)}; {b}")
if not ok0: print('THE CONTROL FELL: no colour is read; the reader stops here'); sys.exit(0)
F = [('63, 16, 16', f'{D}/film_f46_c1_seat.c63_16_16.png'), ('89, 22, 22', f'{D}/film_f46_c1_seat.c89_22_22.png'), ('the lift 115, 29, 29 (b7251)', '/dev/shm/mi/b7251/draw/film_f46_c1_seat.lift5.png')]
K = [b]; S = {}
for nm, f in F:
    A = ld(f); S[nm] = A; c = counts(A); K.append(c); print(f"   {nm}: sha256 {sha(f)} | " + ' | '.join(f"{n} ({n / 2075:.3f})" for n in c) + f" | differ {int((A != P).any(2).sum())}")
_, c2, c3, l = K
row('F2', 100 <= c2[0] <= 120 and 72 <= c3[0] <= 100, 'under Lum 12: 63, 16, 16: 100 to 120; 89, 22, 22: 72 to 100', f"{c2[0]}; {c3[0]}")
row('F3', 45 <= c2[2] <= 80 and 6 <= c3[2] <= 30, 'under luma 12: 45 to 80; 6 to 30', f"{c2[2]}; {c3[2]}")
row('F4', all(abs(c[1] - 571) <= 10 and abs(c[3] - 506) <= 10 for c in (c2, c3)), "under Lum 32 and luma 32 no count more than 10 px from the build's (571; 506)", '; '.join(f"{c[1]}, {c[3]}" for c in (c2, c3)))
row('F5', all(K[i][j] >= K[i + 1][j] for i in range(3) for j in (0, 2)), 'each count under 12 falls or stays (build, 63, 89, lift)', f"Lum 12: {[k[0] for k in K]}; luma 12: {[k[2] for k in K]}")
near = lambda j: min(range(4), key=lambda i: abs(K[i][j] / 2075 - COPY[j] / 2241)); nearpx = lambda j: min(range(4), key=lambda i: abs(K[i][j] - COPY[j])); N = ['the build'] + [f[0] for f in F]
print(f"nearest the copy under Lum 12: by px {N[nearpx(0)]}, by share {N[near(0)]}; under luma 12: by px {N[nearpx(2)]}, by share {N[near(2)]} (a count, not a choice)")
# ---- PART 2 ----
PN = {1: 'upper teeth', 2: 'lower teeth', 3: 'tongue', 4: 'gums', 5: 'lining'}
def rule(a): a = a.astype(int); return (a[..., 1] - a[..., 0] >= 40) & (a[..., 1] - a[..., 2] >= 40)
bp = f'{B}/f46_c1_seat.png'; bpl = np.asarray(Image.open(bp).convert('RGB')); pm = {k: rule(np.asarray(Image.open(f'{B}/f46_c1_seat.part{k}.png').convert('RGB'))) & ~rule(bpl) for k in PN}
whole = [int(pm[k].sum()) for k in PN]; many = int((sum(pm[k].astype(int) for k in PN) > 1).sum()); box = np.zeros(P.shape[:2], bool); box[529:554, 497:580] = True; anyp = np.any([pm[k] for k in PN], 0)
print(f"PART 2. rough's part mask (b6803/draw2, c1, frame 46): whole-still px a part {dict(zip(PN.values(), whole))}; px in more than one part {many}; in the box {dict((PN[k], int((pm[k] & box).sum())) for k in PN)}, none of these {int((box & ~anyp).sum())}")
row('F6', whole == [490, 0, 19, 308, 155] and sha(bp) == '9da0ca59754e210a', "whole-still px a part are b6803's 490, 0, 19, 308, 155; b6803's plain has rough's 9da0ca59754e210a", f"{whole}; {sha(bp)}")
def byPart(A, lim, way): d = (way(A) < lim) & box; return [int(d.sum())] + [int((d & pm[k]).sum()) for k in PN] + [int((d & ~anyp).sum())]
head = 'all | ' + ' | '.join(PN.values()) + ' | none of these'
rp = ld(f'{R}/rough_f46_c1_seat.plain.png')
print(f"   px of the box by rough's mask: {head}")
for nm, A, tag in (("ROUGH's plain (its own mask; exact)", rp, 'r'), ("FILM's plain (way (a): rough's mask laid on it; near, not film's own)", P, 'f')):
    for lim, way, wn in ((32, L9, 'Lum 32'), (12, L9, 'Lum 12'), (32, L6, 'luma 32'), (12, L6, 'luma 12')):
        v = byPart(A, lim, way); print(f"   {nm}, under {wn}: " + ' | '.join(str(x) for x in v))
        if tag == 'f' and wn == 'Lum 32': fa = v
row('F7', 100 <= fa[5] <= 155 and 180 <= fa[4] <= 308 and 0 <= fa[3] <= 19 and 0 <= fa[1] <= 60 and 100 <= fa[6] <= 300, "way (a), film's px under Lum 32: lining 100 to 155; gums 180 to 308; tongue 0 to 19; upper teeth 0 to 60; none of these 100 to 300", f"all {fa[0]}: lining {fa[5]}; gums {fa[4]}; tongue {fa[3]}; upper teeth {fa[1]}; lower teeth {fa[2]}; none {fa[6]}")
dk = (L9(P) < 32) & box; dk12 = (L9(P) < 12) & box; fb = None
print("   way (b), film's own: px of the box whose bytes differ from film's plain | of them under Lum 32 in the plain | under Lum 12 in the plain | of the Lum 32 ones, lining by rough's mask | gums | tongue")
for nm in ('63, 16, 16', '89, 22, 22', 'the lift 115, 29, 29 (b7251)'):
    df = (S[nm] != P).any(2); v = [int((df & box).sum()), int((df & dk).sum()), int((df & dk12).sum()), int((df & dk & pm[5]).sum()), int((df & dk & pm[4]).sum()), int((df & dk & pm[3]).sum())]; print(f"   {nm}: " + ' | '.join(str(x) for x in v))
    if nm.startswith('the lift'): fb = v
row('F8', 100 <= fb[1] <= 250, "way (b), film's px under Lum 32 that differ in film's lift still: 100 to 250", f"{fb[1]} of {int(dk.sum())}")
dr = (ld('/dev/shm/mi/b7251/draw/rough_f46_c1_seat.lift5.png') != rp).any(2); dkr = (L9(rp) < 32) & box
print(f"   the same on ROUGH (b7251's rough lift beside rough's plain): differ in the box {int((dr & box).sum())}; of them under Lum 32 {int((dr & dkr).sum())} of {int(dkr.sum())}; of the differing px, lining by rough's mask {int((dr & box & pm[5]).sum())}, gums {int((dr & box & pm[4]).sum())}")
