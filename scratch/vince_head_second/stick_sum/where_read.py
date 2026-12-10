#!/usr/bin/env python3
# where_read.py <out dir> <name> <tier>: from the four pictures the test's copy handed out, the test's own mask and count again (same rules as the
# test's lines 131-155), then WHERE: the mask's px by band of rows, the counted px' box, and how many counted px are stick px (green in the flat
# picture with the head) and how many are not. Writes nothing but its print.
import sys, numpy as np
from PIL import Image
o, n, t = sys.argv[1:4]
A = {k: np.asarray(Image.open(f'{o}/{n}.{t}.{k}.png').convert('RGB')).astype(np.int32) for k in ('with', 'no', 'alone', 'lip')}
H, W = A['no'].shape[:2]; x0, x1, y0, y1 = int(W*0.25), int(np.ceil(W*0.75)), int(H*0.35), int(np.ceil(H*0.75))
r, g, b = A['no'][..., 0], A['no'][..., 1], A['no'][..., 2]; L = 0.2126*r + 0.7152*g + 0.0722*b
band = np.zeros((H, W), bool); band[y0:y1, x0:x1] = True
mask = band & (L >= 115) & (g >= 0.72*r) & (b >= 0.48*r)
d = np.abs(A['with'] - A['no']).max(axis=2); lit = mask & (d > 12)
lp = A['lip']; green = (lp[..., 1] > lp[..., 0] + 35) & (lp[..., 1] > lp[..., 2] + 35)
print(f'{n} {t}: picture {W} x {H}; band x {x0}..{x1-1}, y {y0}..{y1-1}; mask px {int(mask.sum())}; mask lowest row {int(np.where(mask.any(axis=1))[0].max()) if mask.any() else None}; counted px {int(lit.sum())}')
print(f'  mask px on rows 350 to 359: {int(mask[350:360].sum())} (by row: ' + ' '.join(f'{y}:{int(mask[y].sum())}' for y in range(350, 360)) + ')')
print('  mask px by 16 rows: ' + ' '.join(f'{y}:{int(mask[y:y+16].sum())}' for y in range(y0, y1, 16)))
if lit.any():
    yy, xx = np.where(lit); print(f'  counted px box x {xx.min()}..{xx.max()}, y {yy.min()}..{yy.max()}; of them stick px (green with the flat head) {int((lit & green).sum())}, not stick px {int((lit & ~green).sum())}')
    print('  counted px by row: ' + ' '.join(f'{y}:{int(lit[y].sum())}' for y in sorted(set(yy.tolist()))))
    print(f'  the counted px without the stick: R {r[lit].mean():.0f} G {g[lit].mean():.0f} B {b[lit].mean():.0f}; luma {L[lit].min():.0f}..{L[lit].max():.0f}')
gy, gx = np.where(green & band)
if gy.size: print(f'  stick px in the band: {gy.size}; box x {gx.min()}..{gx.max()}, y {gy.min()}..{gy.max()}; its highest px (x {gx[gy.argmin()]}, y {gy.min()})')
