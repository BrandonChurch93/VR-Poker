#!/usr/bin/env python3
"""vopen.py <label=still.png> ... [--paint out.png]: B4213 (2). Vince's mouth's opening at the laugh's peak, read from a lit still and the parts picture saved beside
it (<still>.parts.png, proofP.mjs --parts: each px in one flat colour a part of the head file). No draw.
The opening: the largest patch of px whose part is one of the mouth's (upper row 1, lower row 2, tongue 3, gum 4, lining 5); its width W is its span of columns.
Printed: each part's px in the opening with its Lum median (Lum = 0.2126 R + 0.7152 G + 0.0722 B of the still's own 0..255 values) and its px under Lum 15 and under
Lum 10; then each corner = the outer fifth of W at the picture's left and at its right (every px of the opening there): px under Lum 10, px under Lum 15 by part, and
the dark share = px under Lum 15 in the corner over W squared (B4099's row as this tool restates it: 0 px under Lum 10 and a share of at most 0.0070; the box and the
Lum 15 line are this tool's own, taken from the head's builder's print of 3:50 PM MT, Dec 8). The picture's left is Vince's right. A px that is the same in both
pictures is not the head (his pick, the room); a px far from every flat colour is a mix at an edge."""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
PAL = {'skin': (208, 191, 191), 'upper row': (255, 15, 19), 'lower row': (156, 221, 86), 'tongue': (242, 219, 102), 'gum': (255, 39, 221), 'lining': (239, 219, 219), 'part 6': (245, 192, 61), 'part 7': (217, 0, 221), 'skin from behind': (90, 221, 221)}
NAMES = list(PAL); MOUTH = [NAMES.index(n) for n in ('upper row', 'lower row', 'tongue', 'gum', 'lining')]
args = [a for a in sys.argv[1:] if '=' in a]; paint = sys.argv[sys.argv.index('--paint') + 1] if '--paint' in sys.argv else None; cells = []
for a in args:
    lab, p = a.split('=', 1); lit = np.asarray(Image.open(p).convert('RGB')).astype(int); pa = np.asarray(Image.open(p[:-4] + '.parts.png').convert('RGB')).astype(int)
    lum = 0.2126 * lit[..., 0] + 0.7152 * lit[..., 1] + 0.0722 * lit[..., 2]
    d = np.stack([np.sqrt(((pa - np.array(c)) ** 2).sum(-1)) for c in PAL.values()], -1); k = d.argmin(-1)
    k = np.where(abs(lit - pa).max(-1) <= 12, -1, np.where(d.min(-1) > 60, -2, k))          # -1 not the head, -2 a mix
    m = np.isin(k, MOUTH) | (k == -2); lab_, n = ndi.label(m); up = k == NAMES.index('upper row')
    best = max(range(1, n + 1), key=lambda i: (up & (lab_ == i)).sum()); op = lab_ == best
    ys, xs = np.nonzero(op); x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max(); W = x1 - x0 + 1
    print(f'{lab}: the opening {int(op.sum())} px, x {x0} to {x1} (W {W}), y {y0} to {y1} ({y1 - y0 + 1}); under Lum 15: {int((op & (lum < 15)).sum())} px, under Lum 10: {int((op & (lum < 10)).sum())} px')
    for i in MOUTH + [-2]:
        s = op & (k == i)
        if s.sum(): print(f'   {NAMES[i] if i >= 0 else "a mix at an edge":<16} {int(s.sum()):6d} px, Lum median {np.median(lum[s]):5.1f}; under Lum 15: {int((s & (lum < 15)).sum())}, under Lum 10: {int((s & (lum < 10)).sum())}')
    for side, (a0, a1) in (('left', (x0, x0 + W // 5)), ('right', (x1 - W // 5, x1))):
        c = op.copy(); c[:, :a0] = False; c[:, a1 + 1:] = False; dk = c & (lum < 15)
        by = ', '.join(f'{NAMES[i] if i >= 0 else "mix"} {int((dk & (k == i)).sum())}' for i in MOUTH + [-2] if (dk & (k == i)).sum())
        print(f'   corner at the picture\'s {side} (x {a0} to {a1}): {int(c.sum())} px; under Lum 10: {int((c & (lum < 10)).sum())}; under Lum 15: {int(dk.sum())} ({by}); dark share over W squared {dk.sum() / W ** 2:.4f}; its Lum median {np.median(lum[c]):.1f}')
    # the piece's px OUTSIDE the opening (a part of the mouth drawn where the skin should stand before it), within 150 px of the opening's box
    near = np.zeros_like(op); near[max(y0 - 150, 0):y1 + 151, max(x0 - 150, 0):x1 + 151] = True
    for i in MOUTH:
        o = near & ~op & (k == i) & (d.min(-1) <= 12)   # the flat colour itself (B4413 (4), mended 7:20 PM MT, Dec 8: a px up to 60 from a flat colour is a blend at an edge;
        # along the toothpick's edge against the skin such blends stand nearest the lining's colour and were printed as lining, 44 of 59 px on rough and 51 of 51 on film)
        if o.sum():
            lo_, no = ndi.label(o); big = sorted(((int((lo_ == j).sum()), j) for j in range(1, no + 1)), reverse=True)[:3]
            print(f"   OUTSIDE the opening, {NAMES[i]}: {int(o.sum())} px in {no} patches; the largest: " + '; '.join(f"{c} px at x {np.nonzero(lo_ == j)[1].min()} to {np.nonzero(lo_ == j)[1].max()}, y {np.nonzero(lo_ == j)[0].min()} to {np.nonzero(lo_ == j)[0].max()}" for c, j in big))
    if paint: cells.append((lab, lit, op, lum, (x0, x1, y0, y1)))
if paint:
    from PIL import ImageDraw
    cw, ch = 520, 300; S = Image.new('RGB', (cw * len(cells), ch + 22), (255, 255, 255)); dr = ImageDraw.Draw(S)
    for j, (lab, lit, op, lum, (x0, x1, y0, y1)) in enumerate(cells):
        cx, cy = (x0 + x1) // 2, (y0 + y1) // 2; im = lit.copy().astype(np.uint8); im[op & (lum < 15)] = (0, 200, 255)
        S.paste(Image.fromarray(im).crop((cx - cw // 2, cy - ch // 2, cx + cw // 2, cy + ch // 2)), (j * cw, 22)); dr.text((j * cw + 4, 5), lab + ' (px of the opening under Lum 15 painted blue)', fill=(0, 0, 0))
    S.save(paint)
