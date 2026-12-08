#!/usr/bin/env python3
"""k4trace.py <lit dir> <id dir> <out.png>: B4002, one trace by the part masks of the things readers tz4 and mo2 found alike in both cells of m272 and
not in the copy, on the close cell of the take (F1.03 f124) at k4, f7bf99f0d's pair: for each thing a box (the reader's own cell px moved to the still:
the close cell's corner is 390,475), the lit still beside maskloop.py's id still at 6 times, and the box's px by id colour, whole and for the lit px
that make the thing: 'dark' = Lum under 60, 'red' = R over 1.9 G with Lum under 150, 'pale' = tz4's tooth rule. Whose a px is: the piece (upper row
red, lower row green, gums yellow, tongue magenta, hollow white), the head (skin from before grey, skin from behind cyan, the lip loop orange: the
head's skin points sewn to the piece), other (the cigar, mixed edge px). A dark or red px on a part's flat colour is that part in shade or in the
night's red light. No draw."""
import sys, numpy as np
from PIL import Image, ImageDraw
lit, idd, out = sys.argv[1:4]
BOX = [('film', 'left corner (tz4 5: x85-150 y55-100)', (475, 530, 540, 575)), ('film', "upper lip's edge (tz4 5: x200-410 y45-70)", (590, 520, 800, 545)),
       ('film', "gash on the lower lip's edge (tz4 6: x285-335 y148-165)", (675, 623, 725, 640)), ('film', 'last upper tooth before the cigar', (775, 535, 815, 585)),
       ('rough', 'left corner', (475, 525, 540, 575)), ('rough', "upper lip's edge", (590, 515, 800, 545)), ('rough', "gash on the lower lip's edge", (675, 623, 725, 640)),
       ('rough', 'upper row broken, left (tz4 7: between x178 and x183)', (556, 528, 586, 580)), ('rough', 'upper row broken, right (between x344 and x350)', (722, 528, 752, 580))]
COL = {'skin from before': (208, 191, 191), 'hollow': (239, 219, 219), 'skin from behind': (162, 220, 219), 'lip loop': (255, 128, 0), 'upper row': (255, 15, 19), 'lower row': (150, 225, 80), 'gums': (255, 255, 0), 'tongue': (255, 0, 255)}
TOL = {'skin from before': 10, 'hollow': 10, 'skin from behind': 30}
def ids(a):
    left = np.ones(a.shape[:2], bool); m_ = {}
    for k, c in COL.items():
        m = (np.abs(a - np.array(c)).max(2) <= TOL.get(k, 40)) & left; left &= ~m; m_[k] = m
    m_['other'] = left; return m_
tiles = []
for t, name, b in BOX:
    L = Image.open(f'{lit}/sal_{t}_seat6_F1.03_f124.png').convert('RGB'); I = Image.open(f'{idd}/sal_{t}_seat6_F1.03_f124.png').convert('RGB')
    a = np.asarray(L.crop(b)).astype(float); R, G, B = a[..., 0], a[..., 1], a[..., 2]; lum = 0.2126 * R + 0.7152 * G + 0.0722 * B
    kinds = {'all': np.ones(lum.shape, bool), 'dark': lum < 60, 'red': (R > 1.9 * G) & (lum < 150) & (lum >= 60), 'pale': (G > 0.78 * R) & (B > 0.5 * R) & (lum > 70)}
    M = ids(np.asarray(I.crop(b)).astype(int)); print(f"{t}, {name}, box {b} ({lum.size} px):")
    for kn, km in kinds.items():
        if km.sum(): print(f"   {kn} {int(km.sum())} px: " + ', '.join(f"{k} {int((m & km).sum())}" for k, m in M.items() if (m & km).sum()))
    z = 6 if b[2] - b[0] <= 70 else 3
    tiles.append((f"{t}, {name}", L.crop(b).resize(((b[2] - b[0]) * z, (b[3] - b[1]) * z), Image.LANCZOS), I.crop(b).resize(((b[2] - b[0]) * z, (b[3] - b[1]) * z), Image.NEAREST)))
H = sum(max(tl[1].size[1], 60) + 30 for tl in tiles) + 10; Wd = max(2 * tl[1].size[0] for tl in tiles) + 30
W = Image.new('RGB', (Wd, H), (24, 24, 28)); d = ImageDraw.Draw(W); y = 8
for name, a, b in tiles:
    d.text((10, y), name + ': lit, id', fill=(230, 230, 230)); W.paste(a, (10, y + 16)); W.paste(b, (10 + a.size[0] + 6, y + 16)); y += max(a.size[1], 60) + 30
W.save(out); print(out, W.size)
