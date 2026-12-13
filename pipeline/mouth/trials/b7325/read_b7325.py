#!/usr/bin/env python3
"""read_b7325.py (B7325 (3); WORDS_b7325.md pushed first; pushed before it runs; run ONCE). By file alone, no still drawn. Film's own part mask from the ONE
start's two stills (the plain control; all eight flat pieces shown, each in its own colour): a px is of a part when its bytes differ from the control's and its
colour is within 70 (root of summed squares) of that part's flat colour; unsorted when it differs and is within 70 of none; not changed when its bytes are
the control's. Then the control's box px (x 497..579, y 529..553, 2,075 px) under Lum 32, Lum 12, luma 32, luma 12 by part. Beside: rough's mask (b6803; way (a)
of b7311) and the px that part 5's colour moves on film (way (b) of b7311). It names no cause."""
import hashlib, numpy as np
from PIL import Image
D = '/dev/shm/mi/b7325/draw'; B = '/dev/shm/mi/b6803/draw2'; sha = lambda f: hashlib.sha256(open(f, 'rb').read()).hexdigest()[:16]
L9 = lambda M: 0.2126 * M[..., 0] + 0.7152 * M[..., 1] + 0.0722 * M[..., 2]; L6 = lambda M: 0.299 * M[..., 0] + 0.587 * M[..., 1] + 0.114 * M[..., 2]
ld = lambda f: np.asarray(Image.open(f).convert('RGB')).astype(float)
row = lambda name, ok, fore, came: print(f"({name}) {'HELD' if ok else 'FELL'} | forecast: {fore} | came: {came}")
PN = ['skin', 'upper teeth', 'lower teeth', 'tongue', 'gums', 'lining', 'hair', 'brow']; FLAT = np.array([[255, 0, 0], [0, 255, 0], [0, 0, 255], [255, 0, 255], [255, 255, 0], [0, 255, 255], [255, 255, 255], [255, 128, 0]], float)
pf = f'{D}/film_f46_c1_seat.plain.png'; qf = f'{D}/film_f46_c1_seat.parts.png'; P = ld(pf); Q = ld(qf); box = np.zeros(P.shape[:2], bool); box[529:554, 497:580] = True
c = P[529:554, 497:580]; b = [int((L9(c) < 12).sum()), int((L9(c) < 32).sum()), int((L6(c) < 12).sum()), int((L6(c) < 32).sum())]
print(f"the control: sha256 {sha(pf)}; in the box under Lum 12 | Lum 32 | luma 12 | luma 32: {b}; the painted still: sha256 {sha(qf)}")
row('P0', sha(pf) == 'cf80c7d9a17622e5' and b[:2] == [123, 571], "the control has cf80c7d9a17622e5; 123 under Lum 12, 571 under Lum 32", f"{sha(pf)}; {b[0]}, {b[1]}")
df = (Q != P).any(2); dist = np.sqrt(((Q[:, :, None, :] - FLAT[None, None, :, :]) ** 2).sum(3)); near = dist.argmin(2); dmin = dist.min(2)
pm = [df & (near == k) & (dmin <= 70) for k in range(8)]; uns = df & (dmin > 70); same = ~df
print(f"film's part mask (the flat colours within 70): whole-still px a part {dict(zip(PN, [int(m.sum()) for m in pm]))}; unsorted {int(uns.sum())}; px of the still that differ {int(df.sum())}")
print(f"   in the box (2,075 px): {dict(zip(PN, [int((m & box).sum()) for m in pm]))}; unsorted {int((uns & box).sum())}; not changed {int((same & box).sum())}")
print(f"   the unsorted px of the box by the NEAREST flat colour, no limit: {dict(zip(PN, [int((uns & box & (near == k)).sum()) for k in range(8)]))}")
head = 'all | ' + ' | '.join(PN) + ' | unsorted | not changed'
def byPart(d): return [int(d.sum())] + [int((d & m).sum()) for m in pm] + [int((d & uns).sum()), int((d & same).sum())]
print(f"   px of the control's box by film's mask: {head}"); V = {}
for lim, way, wn in ((32, L9, 'Lum 32'), (12, L9, 'Lum 12'), (32, L6, 'luma 32'), (12, L6, 'luma 12')):
    d = (way(P) < lim) & box; V[wn] = byPart(d); print(f"   under {wn}: " + ' | '.join(str(x) for x in V[wn]))
    if wn == 'Lum 32': print(f"      its unsorted px by the nearest flat colour, no limit: {dict(zip(PN, [int((d & uns & (near == k)).sum()) for k in range(8)]))}")
v = V['Lum 32']; rest = v[9] + v[10]
row('P2', 105 <= v[6] <= 125 and 200 <= v[5] <= 250 and 5 <= v[4] <= 20 and v[2] <= 10 and v[3] <= 5 and 150 <= v[1] <= 240 and v[7] <= 30 and v[8] == 0 and 10 <= rest <= 70,
    "of the 571 under Lum 32: lining 105 to 125; gums 200 to 250; tongue 5 to 20; upper teeth 0 to 10; lower teeth 0 to 5; skin 150 to 240; hair 0 to 30; brow 0; unsorted and not changed together 10 to 70",
    f"all {v[0]}: lining {v[6]}; gums {v[5]}; tongue {v[4]}; upper teeth {v[2]}; lower teeth {v[3]}; skin {v[1]}; hair {v[7]}; brow {v[8]}; unsorted {v[9]}; not changed {v[10]}")
def rule(a): a = a.astype(int); return (a[..., 1] - a[..., 0] >= 40) & (a[..., 1] - a[..., 2] >= 40)
bpl = np.asarray(Image.open(f'{B}/f46_c1_seat.png').convert('RGB')); rm = {k: rule(np.asarray(Image.open(f'{B}/f46_c1_seat.part{k}.png').convert('RGB'))) & ~rule(bpl) for k in range(1, 6)}; anyr = np.any(list(rm.values()), 0)
dk = (L9(P) < 32) & box; none = dk & ~anyr; n = byPart(none)
print(f"   the px under Lum 32 on NO part of rough's mask (b7311's 227), by film's mask: {head}: " + ' | '.join(str(x) for x in n))
row('P3', n[1] >= 150, "of the 227 on no part of rough's mask, skin by film's mask 150 or more", f"skin {n[1]} of {n[0]}")
print("   rough's mask beside film's, px of the box in both (rough's part: px | film's same part | film's other parts | unsorted | not changed):")
for k in range(1, 6): m = rm[k] & box; print(f"      {PN[k]}: {int(m.sum())} | {int((m & pm[k]).sum())} | {int(sum((m & pm[j]).sum() for j in range(8) if j != k))} | {int((m & uns).sum())} | {int((m & same).sum())}")
mv = (ld('/dev/shm/mi/b7311/draw/film_f46_c1_seat.c89_22_22.png') != P).any(2) & dk; w = byPart(mv)
print(f"   the px under Lum 32 that part 5's colour moves (b7311's 109; 89, 22, 22 beside the plain), by film's mask: {head}: " + ' | '.join(str(x) for x in w))
row('P4', w[6] >= 100, "of the 109 px of way (b), lining by film's mask 100 or more", f"lining {w[6]} of {w[0]}")
u = V['Lum 12']; row('P5', 95 <= u[6] <= 115 and 10 <= u[5] <= 30, "of the 123 under Lum 12: lining 95 to 115; gums 10 to 30", f"lining {u[6]}; gums {u[5]}; skin {u[1]}; unsorted {u[9]}; not changed {u[10]}")
print(f"   film's lining px in the box by film's mask: {int((pm[5] & box).sum())}; of them under Lum 32 at the control {int((pm[5] & dk).sum())}; of them moved by the colour (89, 22, 22) {int((pm[5] & box & (ld('/dev/shm/mi/b7311/draw/film_f46_c1_seat.c89_22_22.png') != P).any(2)).sum())}")
