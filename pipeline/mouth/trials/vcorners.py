#!/usr/bin/env python3
"""vcorners.py <name=dir of vrow.sh's stills> ... [--paint out.png]: Vince's mouth's two corners at the laugh, parted by what the part mask's still shows at each px
(to Vince's head's builder's question of 8:31 AM MT, Dec 8: which of the black wedge, the lit rim, the lit flaps and the red slab are the inside's and which the skin's).
For each tier's front still: the opening is the part mask's largest not-skin patch of the head that holds the upper row; a corner is the outer fifth of the opening's
width at either end, every px between the opening's top and bottom in each column (so skin standing inside the opening's span is counted). Each px is named by the
nearest flat colour of the mask's still (skin; parts 1 upper row, 2 lower row, 3 tongue, 4 gum, 5 lining; parts 6 and 7 the head's builder's own; the skin from behind;
'not the head' where the mask's still equals the lit one) and classed by its Lum in the lit still: black under 5, dark 5 to 60, middle 60 to 100, lit 100 and over.
The picture's left is Vince's right. No draw."""
import sys, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
PAL = {'skin': (208, 191, 191), 'upper row': (255, 15, 19), 'lower row': (156, 221, 86), 'tongue': (242, 219, 102), 'gum': (255, 39, 221), 'lining': (239, 219, 219), 'part 6': (245, 192, 61), 'part 7': (217, 0, 221), 'skin from behind': (90, 221, 221)}
names = list(PAL); pal = np.array([PAL[k] for k in names], float); paint = sys.argv[sys.argv.index('--paint') + 1] if '--paint' in sys.argv else None; tiles = []
SHOW = np.array([(40, 110, 255), (255, 0, 0), (0, 200, 0), (255, 220, 0), (255, 0, 255), (255, 255, 255), (255, 150, 0), (150, 0, 255), (0, 255, 255)], float)
for k in [a for a in sys.argv[1:] if '=' in a]:
    name, d = k.split('=')
    for tier in ('rough', 'film'):
        a = np.asarray(Image.open(f'{d}/vince_{tier}_front_mask.png').convert('RGB')).astype(float); pl = np.asarray(Image.open(f'{d}/vince_{tier}_front_plain.png').convert('RGB')).astype(float)
        lum = pl @ [0.299, 0.587, 0.114]; head = np.abs(a - pl).max(2) > 10; kind = np.argmin(np.linalg.norm(a[:, :, None, :] - pal[None, None], axis=3), axis=2); kind[~head] = -1
        up = np.linalg.norm(a - pal[1], axis=2) < 40; skin = np.linalg.norm(a - pal[0], axis=2) < 12; l, n = ndi.label(head & ~skin); cnt = ndi.sum(up, l, range(1, n + 1)); op = l == (int(np.argmax(cnt)) + 1)
        xs = np.nonzero(op.any(0))[0]; W = int(xs[-1] - xs[0] + 1); print(f"{name} {tier} front: the opening {int(op.sum())} px, {W} px wide (columns {xs[0]} to {xs[-1]})")
        out = pl.copy()
        for side, x0, x1 in (("picture's left = Vince's right", xs[0], xs[0] + W // 5), ("picture's right = Vince's left", xs[-1] - W // 5, xs[-1])):
            tally = {}
            for x in range(x0, x1 + 1):
                ys = np.nonzero(op[:, x])[0]
                if not len(ys): continue
                for y in range(ys.min(), ys.max() + 1):
                    c = 0 if lum[y, x] < 5 else 1 if lum[y, x] < 60 else 2 if lum[y, x] < 100 else 3; q = int(kind[y, x]); tally.setdefault(q, [0, 0, 0, 0])[c] += 1
                    if c in (0, 3) and q >= 0: out[y, x] = 0.35 * out[y, x] + 0.65 * SHOW[q] * (1.0 if c == 3 else 0.45)
            tot = np.sum(list(tally.values()), axis=0)
            print(f"  {side}, columns {x0} to {x1}: black {tot[0]}, dark {tot[1]}, middle {tot[2]}, lit {tot[3]} px")
            for q, c in sorted(tally.items(), key=lambda kv: -sum(kv[1])): print(f"    {'not the head' if q < 0 else names[q]}: black {c[0]}, dark {c[1]}, middle {c[2]}, lit {c[3]}")
        if paint:
            ys_ = np.nonzero(op.any(1))[0]; bx = (max(xs[0] - 25, 0), max(ys_[0] - 30, 0), xs[-1] + 25, ys_[-1] + 25)
            for im, cap in ((pl, f'{name} {tier} front, lit'), (out, f'{name} {tier}: corners; black px dim, lit px bright, in the part\'s colour'), (a, f'{name} {tier}: the part mask')):
                t = Image.fromarray(im.astype(np.uint8)).crop(bx); t = t.resize((t.width * 3 // 2, t.height * 3 // 2), Image.NEAREST); c = Image.new('RGB', (t.width, t.height + 22), 'white'); c.paste(t, (0, 22)); ImageDraw.Draw(c).text((4, 5), cap, fill='black'); tiles.append(c)
if paint:
    w = max(t.width for t in tiles); h = max(t.height for t in tiles); sheet = Image.new('RGB', (3 * w + 12, (len(tiles) // 3) * (h + 6) + 20), 'white')
    for i, t in enumerate(tiles): sheet.paste(t, ((i % 3) * (w + 6), (i // 3) * (h + 6)))
    ImageDraw.Draw(sheet).text((4, sheet.height - 16), "blue skin, red upper row, green lower row, yellow tongue, magenta gum, white lining, orange part 6, purple part 7, cyan the skin from behind", fill='black'); sheet.save(paint); print(sheet.size)
