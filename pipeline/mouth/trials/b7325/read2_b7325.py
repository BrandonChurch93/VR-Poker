#!/usr/bin/env python3
"""read2_b7325.py (B7325 (3); WORDS3_b7325.md pushed first; pushed before it runs; run ONCE). By file alone, no still drawn. The second reader: read_b7325.py's
own counts, but a px is of a part when its bytes differ from the control's and its colour is within 45 (root of summed squares) of that part's colour AS SEEN
in the film still (look_1.out), not as given. Lower teeth: no seen colour, never matched. A rule set after a look at the same still. It names no cause."""
import hashlib, numpy as np
from PIL import Image
D = '/dev/shm/mi/b7325/draw'; B = '/dev/shm/mi/b6803/draw2'; sha = lambda f: hashlib.sha256(open(f, 'rb').read()).hexdigest()[:16]; LIM = 45
L9 = lambda M: 0.2126 * M[..., 0] + 0.7152 * M[..., 1] + 0.0722 * M[..., 2]; L6 = lambda M: 0.299 * M[..., 0] + 0.587 * M[..., 1] + 0.114 * M[..., 2]
ld = lambda f: np.asarray(Image.open(f).convert('RGB')).astype(float)
row = lambda name, ok, fore, came: print(f"({name}) {'HELD' if ok else 'FELL'} | forecast: {fore} | came: {came}")
PN = ['skin', 'upper teeth', 'lower teeth', 'tongue', 'gums', 'lining', 'hair', 'brow']; SEEN = np.array([[252, 12, 20], [156, 220, 84], [-9999, -9999, -9999], [252, 36, 220], [244, 220, 100], [164, 220, 220], [236, 220, 220], [252, 148, 36]], float)
pf = f'{D}/film_f46_c1_seat.plain.png'; qf = f'{D}/film_f46_c1_seat.parts.png'; P = ld(pf); Q = ld(qf); box = np.zeros(P.shape[:2], bool); box[529:554, 497:580] = True
print(f"the control: sha256 {sha(pf)}; the painted still: sha256 {sha(qf)}; the limit {LIM}")
df = (Q != P).any(2); dist = np.sqrt(((Q[:, :, None, :] - SEEN[None, None, :, :]) ** 2).sum(3)); near = dist.argmin(2); dmin = dist.min(2)
pm = [df & (near == k) & (dmin <= LIM) for k in range(8)]; uns = df & (dmin > LIM); same = ~df
print(f"film's part mask (the SEEN colours within {LIM}): whole-still px a part {dict(zip(PN, [int(m.sum()) for m in pm]))}; unsorted {int(uns.sum())}; px of the still that differ {int(df.sum())}")
print(f"   in the box (2,075 px): {dict(zip(PN, [int((m & box).sum()) for m in pm]))}; unsorted {int((uns & box).sum())}; not changed {int((same & box).sum())}")
print(f"   the unsorted px of the box by the NEAREST seen colour, no limit: {dict(zip(PN, [int((uns & box & (near == k)).sum()) for k in range(8)]))}")
row('Q1', int((uns & box).sum()) <= 150, 'unsorted in the box 150 px or fewer', int((uns & box).sum()))
head = 'all | ' + ' | '.join(PN) + ' | unsorted | not changed'
def byPart(d): return [int(d.sum())] + [int((d & m).sum()) for m in pm] + [int((d & uns).sum()), int((d & same).sum())]
print(f"   px of the control's box by film's mask: {head}"); V = {}
for lim, way, wn in ((32, L9, 'Lum 32'), (12, L9, 'Lum 12'), (32, L6, 'luma 32'), (12, L6, 'luma 12')):
    d = (way(P) < lim) & box; V[wn] = byPart(d); print(f"   under {wn}: " + ' | '.join(str(x) for x in V[wn]))
    print(f"      its unsorted px by the nearest seen colour, no limit: {dict(zip(PN, [int((d & uns & (near == k)).sum()) for k in range(8)]))}")
v = V['Lum 32']
row('Q2', 90 <= v[6] <= 115 and 180 <= v[5] <= 260 and 3 <= v[4] <= 12 and v[2] <= 20 and 110 <= v[1] <= 230 and v[7] == 0 and v[8] <= 10 and 10 <= v[9] <= 80 and v[10] == 78,
    "of the 571 under Lum 32: lining 90 to 115; gums 180 to 260; tongue 3 to 12; upper teeth 0 to 20; skin 110 to 230; hair 0; brow 0 to 10; unsorted 10 to 80; not changed 78",
    f"all {v[0]}: lining {v[6]}; gums {v[5]}; tongue {v[4]}; upper teeth {v[2]}; lower teeth {v[3]}; skin {v[1]}; hair {v[7]}; brow {v[8]}; unsorted {v[9]}; not changed {v[10]}")
def rule(a): a = a.astype(int); return (a[..., 1] - a[..., 0] >= 40) & (a[..., 1] - a[..., 2] >= 40)
bpl = np.asarray(Image.open(f'{B}/f46_c1_seat.png').convert('RGB')); rm = {k: rule(np.asarray(Image.open(f'{B}/f46_c1_seat.part{k}.png').convert('RGB'))) & ~rule(bpl) for k in range(1, 6)}; anyr = np.any(list(rm.values()), 0)
dk = (L9(P) < 32) & box; none = dk & ~anyr; n = byPart(none)
print(f"   the px under Lum 32 on NO part of rough's mask (b7311's 227), by film's mask: {head}: " + ' | '.join(str(x) for x in n))
row('Q3', n[1] >= 100 and n[10] == 75, "of the 227 on no part of rough's mask: skin 100 or more; not changed 75", f"skin {n[1]}; not changed {n[10]}; of {n[0]}")
print("   rough's mask beside film's, px of the box (rough's part: px | film's same part | film's other parts | unsorted | not changed):")
for k in range(1, 6): m = rm[k] & box; print(f"      {PN[k]}: {int(m.sum())} | {int((m & pm[k]).sum())} | {int(sum((m & pm[j]).sum() for j in range(8) if j != k))} | {int((m & uns).sum())} | {int((m & same).sum())}")
C9 = (ld('/dev/shm/mi/b7311/draw/film_f46_c1_seat.c89_22_22.png') != P).any(2); mv = C9 & dk; w = byPart(mv)
print(f"   the px under Lum 32 that part 5's colour moves (b7311's 109), by film's mask: {head}: " + ' | '.join(str(x) for x in w))
row('Q4', w[6] >= 95, "of the 109 px the colour moves, lining by film's mask 95 or more", f"lining {w[6]} of {w[0]}")
u = V['Lum 12']; row('Q5', 90 <= u[6] <= 115 and 5 <= u[5] <= 30, "of the 123 under Lum 12: lining 90 to 115; gums 5 to 30", f"lining {u[6]}; gums {u[5]}; skin {u[1]}; unsorted {u[9]}; not changed {u[10]}")
print(f"   film's lining px in the box by film's mask: {int((pm[5] & box).sum())}; of them under Lum 32 at the control {int((pm[5] & dk).sum())}; of them moved by the colour (89, 22, 22) {int((pm[5] & box & C9).sum())}")
nc = same & dk; c = P[nc]; print(f"   the 'not changed' px under Lum 32: {int(nc.sum())}; their columns x {int(np.where(nc)[1].min()) if nc.any() else None} to {int(np.where(nc)[1].max()) if nc.any() else None}, rows y {int(np.where(nc)[0].min()) if nc.any() else None} to {int(np.where(nc)[0].max()) if nc.any() else None}; the control's mean colour there {[round(float(x), 1) for x in c.mean(0)] if nc.any() else None}")
