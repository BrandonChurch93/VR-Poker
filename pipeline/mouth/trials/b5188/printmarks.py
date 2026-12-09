#!/usr/bin/env python3
# printmarks.py <lit still> <parts still> <out json> [picture]: B5188 (6), the ONE print by part masks, no build. Each mark is the px of a box of the lit still that
# pass a rule on the lit colour (said beside it); each such px is then read in the parts still: one of the six flat paints (a mesh of the head file, that part), the
# lit still's own colour (the parts still paints only meshes that carry _PART, so: no mesh of the head file), or an edge blend.
import sys, json
import numpy as np
from PIL import Image, ImageDraw, ImageFont
lit = np.array(Image.open(sys.argv[1]).convert('RGB')).astype(int); par = np.array(Image.open(sys.argv[2]).convert('RGB')).astype(int)
PURE = [('skin (the head file, part 0)', (208,191,191)), ('upper row', (255,15,19)), ('lower row', (156,221,86)), ('tongue', (242,219,102)), ('gums', (255,39,221)), ('hollow', (239,219,219))]
P = np.array([v for _, v in PURE]); dist = np.abs(par[:, :, None, :] - P[None, None]).max(-1)
cls = np.where(dist.min(-1) <= 2, dist.argmin(-1), np.where(np.abs(par - lit).max(-1) <= 2, 6, 7))
LAB = [n for n, _ in PURE] + ['as the lit still (no mesh of the head file)', 'edge blend']
L = 0.2126 * lit[..., 0] + 0.7152 * lit[..., 1] + 0.0722 * lit[..., 2]; R, G = lit[..., 0], lit[..., 1]
MARKS = [
 ('1 T mark at the left edge', (266, 800, 274, 823), 'luminance under 60', lambda: L < 60),
 ('2 left corner, bright red streaks', (398, 628, 432, 760), 'R over 110 and G under 60', lambda: (R > 110) & (G < 60)),
 ('2 left corner, the whole box', (398, 628, 432, 760), 'every px', lambda: L >= 0),
 ('3 pale triangle', (684, 642, 702, 676), 'luminance 17 to 32, R under 70', lambda: (L >= 17) & (L <= 32) & (R < 70)),
 ('3 light dot beside it', (704, 650, 716, 668), 'luminance 60 or over', lambda: L >= 60),
 ('4 right corner, bright rim', (700, 690, 740, 770), 'luminance 100 or over', lambda: L >= 100),
 ('5 cheek line', (772, 600, 780, 700), 'every px (a step in luminance, left of it over 96, right of it under 80)', lambda: L >= 0),
 ('6 pale speck at the left end of the lower gums', (451, 838, 458, 843), 'luminance 80 or over', lambda: L >= 80),
 ('7 nick in the tongue\'s upper edge', (553, 752, 558, 763), 'luminance under 32', lambda: L < 32),
]
out = {}
for name, (x0, y0, x1, y1), rule, f in MARKS:
    m = np.zeros(L.shape, bool); m[y0:y1 + 1, x0:x1 + 1] = True; m &= f()
    row = {'boxInTheStill': [x0, y0, x1, y1], 'boxInTheCell': [x0 - 265, y0 - 558, x1 - 265, y1 - 558], 'rule': rule, 'px': int(m.sum()), 'byPartsPaint': {}}
    for k in range(8):
        n = int((m & (cls == k)).sum())
        if n: row['byPartsPaint'][LAB[k]] = n
    out[name] = row
json.dump(out, open(sys.argv[3], 'w'), indent=1)
for n, r in out.items(): print(n, '|', r['rule'], '|', r['px'], 'px |', r['byPartsPaint'])
if len(sys.argv) > 4:
    F = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', s)
    CROP = (265, 558, 865, 958); S = 2; W = 600 * S; H = 400 * S
    im = Image.new('RGB', (2 * W + 30, H + 60 + 330), (24, 24, 24)); d = ImageDraw.Draw(im)
    for i, src in enumerate((sys.argv[1], sys.argv[2])):
        im.paste(Image.open(src).convert('RGB').crop(CROP).resize((W, H), Image.NEAREST), (10 + i * (W + 10), 50))
    d.text((10, 14), 'B5188 (6): VT90L over pair n, widest speech, 13.3 degrees: the lit still', font=F(22), fill=(255, 255, 255))
    d.text((20 + W, 14), 'its parts still: grey skin, red upper row, green lower row, yellow tongue, magenta gums, white hollow; all else as lit', font=F(20), fill=(255, 255, 255))
    seen = set()
    for name, r in out.items():
        k = name.split()[0]
        if k in seen: continue
        seen.add(k); x0, y0, x1, y1 = r['boxInTheCell']
        for i in range(2):
            ox = 10 + i * (W + 10); bx = (ox + x0 * S - 4, 50 + y0 * S - 4, ox + x1 * S + 5, 50 + y1 * S + 5)
            d.rectangle(bx, outline=(0, 255, 255), width=2)
            tx = bx[2] + 4 if bx[2] + 30 < ox + W else bx[0] - 22
            d.text((tx, max(52, bx[1] - 4)), k, font=F(26), fill=(0, 255, 255))
    d.rectangle((10 + W + 10 + (775 - 265) * S - 14, 50 + (583 - 558) * S - 14, 10 + W + 10 + (781 - 265) * S + 14, 50 + (588 - 558) * S + 14), outline=(255, 255, 0), width=2)
    d.text((10 + W + 10 + (781 - 265) * S + 20, 50 + (583 - 558) * S - 14), '8', font=F(26), fill=(255, 255, 0))
    d.rectangle((10 + (775 - 265) * S - 14, 50 + (583 - 558) * S - 14, 10 + (781 - 265) * S + 14, 50 + (588 - 558) * S + 14), outline=(255, 255, 0), width=2)
    d.text((10 + (781 - 265) * S + 20, 50 + (583 - 558) * S - 14), '8', font=F(26), fill=(255, 255, 0))
    Z = [('1 T mark', (258, 794, 290, 826), 6), ('2 left corner', (392, 624, 436, 700), 3), ('3 pale triangle, light dot', (676, 636, 722, 690), 4), ('8 on the cheek', (766, 574, 792, 596), 7), ('6 pale speck', (444, 832, 468, 852), 8), ('7 nick', (544, 746, 568, 768), 8)]
    x = 10; y = H + 60 + 34
    for t, (x0, y0, x1, y1), z in Z:
        d.text((x, H + 64), t + ', x' + str(z), font=F(20), fill=(255, 255, 255))
        for src in (sys.argv[1], sys.argv[2]):
            c = Image.open(src).convert('RGB').crop((x0, y0, x1, y1)); c = c.resize((c.width * z, c.height * z), Image.NEAREST); im.paste(c, (x, y)); x += c.width + 6
        x += 28
    im.save(sys.argv[4]); print(im.size, x)
