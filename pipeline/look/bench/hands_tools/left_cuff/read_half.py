#!/usr/bin/env python3
"""Reads half_px.mjs's draws (ruling B5272 (2), a print, no bar). On each sleeve's cuff band and on its body next to it
(the cloth's faces as the unmoved draw's camera sees them, the mask drawn in by 3 px, px where blue is not over red left
out: what lies in front of the cloth), luma in levels of 255:
  the mean; the fine light and shade that is there (rms of luma less its 9 px box mean);
  the change against the unmoved draw, px for px: mean, 99th hundredth, greatest; and the change over the fine light and
  shade (mean change / rms). A picture with light and shade a few px wide changes px for px when it is moved half a px
  whether it shimmers or not, so beside it: the change of the 9 px box mean (what a patch's level does), mean and
  greatest, and the same with the plain move taken off (the unmoved draw's box mean set half a px over by the mean of
  two neighbours): what is left is the patch's level moving on its own.
The null rows: the same draw again; and the draw moved one whole px, read against the unmoved draw moved one px."""
import sys, os, json, numpy as np
from PIL import Image, ImageDraw, ImageFilter
D = sys.argv[1]
def rgb(n): return np.asarray(Image.open(os.path.join(D, n + '.png')).convert('RGB')).astype(float)
def lum(p): return 0.2126 * p[..., 0] + 0.7152 * p[..., 1] + 0.0722 * p[..., 2]
base = rgb('hook_set_nothing_moved'); L0 = lum(base); H, W = L0.shape
faces = json.load(open(os.path.join(D, 'faces.json')))
def box(a, k=9):
    c = np.cumsum(np.cumsum(np.pad(a, ((k // 2 + 1, k // 2), (k // 2 + 1, k // 2)), mode='edge'), 0), 1)
    return (c[k:, k:] - c[:-k, k:] - c[k:, :-k] + c[:-k, :-k]) / (k * k)
fine0 = L0 - box(L0)
first = lum(rgb('as_it_stands')); print(f"null, the hook set and nothing moved against the first draw: px that differ {int((np.abs(first - L0) > 0).sum())}")
again = lum(rgb('nothing_moved_again'))
one = lum(rgb('one_px_across'))
cand = {s: np.roll(L0, s, axis=1) for s in (-1, 1)}
masks = {}
for side in ('left', 'right'):
    for reg in ('cuff', 'body'):
        im = Image.new('L', (W, H), 0); d = ImageDraw.Draw(im)
        for t in faces[side][reg]: d.polygon([(t[0], t[1]), (t[2], t[3]), (t[4], t[5])], fill=255)
        full = np.asarray(im) > 0; m = np.asarray(im.filter(ImageFilter.MinFilter(7))) > 0
        blue = base[..., 2] > base[..., 0]; masks[(side, reg)] = (m & blue, int(full.sum()), int(m.sum()))
best = min((-1, 1), key=lambda s: np.abs(one - cand[s])[masks[('right', 'body')][0]].mean()); print(f"the one px draw reads as the unmoved one moved {best:+d} px across")
rows = (('nothing moved again (null)', again, L0), ('half a px across', lum(rgb('half_px_across')), L0), ('half a px down', lum(rgb('half_px_down')), L0), ('one whole px across, read against the unmoved draw moved one px (null)', one, cand[best]))
print('place | px of the faces, px read | mean luma | fine light and shade, rms | then for each draw: mean change, 99th hundredth, greatest | mean change over the fine rms | the change of the 9 px box mean: mean, greatest; with the plain move off: mean')
for (side, reg), (m, nfull, nin) in masks.items():
    n = int(m.sum())
    if n < 50: print(f'  {side} {reg}: {nfull} px of faces, {n} read: too few'); continue
    print(f'  the {side} sleeve, {"the cuff band" if reg == "cuff" else "the body next to it"} | {nfull}, {n} | {L0[m].mean():.1f} | {fine0[m].std():.2f}')
    for name, a, b in rows:
        d = np.abs(a - b)[m]; ba, bb = box(a), box(b); e = np.abs(ba - bb)[m]; ax = 1 if 'across' in name else 0
        left = min(np.abs(ba - 0.5 * (bb + np.roll(bb, s, axis=ax)))[m].mean() for s in (-1, 1)) if 'half' in name else e.mean()
        print(f'      {name}: {d.mean():.2f}, {np.percentile(d, 99):.1f}, {d.max():.1f} | {d.mean() / max(fine0[m].std(), 1e-9):.2f} | box mean: {e.mean():.2f}, {e.max():.1f}; the plain move off: {left:.2f}')
