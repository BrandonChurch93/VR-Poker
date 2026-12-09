#!/usr/bin/env python3
"""cornerdark.py <label> <lit png> <parts png or -> <x0,y0,x1,y1> [...more sets of four]: B5024 (4), a print. For each picture: the dark between the lips' left
corner (picture's left) and the first upper tooth. Two readings.
BY A RULE OF COLOUR (the copy alone, which has no parts still; parts given as -): Lum = 0.2126 R + 0.7152 G + 0.0722 B of the 8-bit px; S = (max - min) / max;
DARK = Lum under T (T = 50; 40 and 60 printed beside), its largest joined piece in the cut (8 neighbours); TEETH = Lum 44 or more, S under 0.50, R - G under 38 (so that
the teeth in the upper lip's shade are taken), in joined pieces of 20 px or more that stand within 2 px of the dark and inside its box (6 px at the sides, 14 above, 6 below); THE OPENING = the dark and
those teeth, holes filled; UPPER TEETH = the teeth above the opening's middle row. --mask <png> writes the cut beside itself with the opening's dark in
(0,255,255), upper teeth red, lower teeth green, px 3 by 3, to be looked at.
BY THE PARTS (the stills): the opening = px whose flat colour is one of parts 1 to 5 (joined across the 1 px blends at the parts' borders, the piece holding the
most upper row px); upper teeth = part 1; gum = part 4; px of no part of the head in pieces 3 px thick or more (the cigar) count neither as opening nor as
outside; the 1 px blends at the parts' borders count as outside (so the 1 px ring's outside px are those blends where the still has them; the 3 px ring is past them).
W = the opening's columns, left end to right end (at the right the stick or cigar ends it in every picture here; the copy's cut is ended by hand at the
stick's left end, so that the stick's own dark is not read as the mouth's).
Printed for each: W; the columns from the opening's left end to the first upper tooth and that over W; px of the opening left of that tooth, their median Lum
and mean colour; the Lum step across the edge (median Lum of px outside the opening that touch that region, less that of the region's px that touch the outside;
the same 3 px out against 3 px in); gum px (by the parts alone). Nothing is changed."""
import sys, json, numpy as np
from PIL import Image
from scipy import ndimage
PAL = {'skin': (208, 191, 191), 'upper row': (255, 15, 19), 'lower row': (156, 221, 86), 'tongue': (242, 219, 102), 'gums': (255, 39, 221), 'hollow': (239, 219, 219)}
K = np.ones((3, 3), bool)
def read(lum, L, opening, upper, extra=None):
    ys, xs = np.nonzero(opening); xl, xr = int(xs.min()), int(xs.max()); W = xr - xl + 1; X = np.arange(lum.shape[1])[None, :]
    if not upper.any(): return {'W': W, 'upperTeeth': 'none'}
    x0 = int(np.nonzero(upper)[1].min()); left = opening & (X < x0); out = ~opening
    if extra is not None: out &= ~extra
    r = {'W': W, 'openingColumns': [xl, xr], 'firstUpperToothColumn': x0, 'darkColumns': x0 - xl, 'darkColumnsOverW': round((x0 - xl) / W, 3), 'px': int(left.sum())}
    if not left.any(): return r
    r['medianLum'] = round(float(np.median(lum[left])), 1); r['meanRgb'] = [round(float(v), 1) for v in L[left].mean(0)]; r['pxUnderLum20'] = int((left & (lum < 20)).sum()); r['pxUnderLum10'] = int((left & (lum < 10)).sum())
    o1 = ndimage.binary_dilation(left, K) & out; i1 = left & ndimage.binary_dilation(out, K)
    o3 = ndimage.binary_dilation(left, K, iterations=3) & ~ndimage.binary_dilation(left, K, iterations=2) & out
    i3 = left & ndimage.binary_dilation(out, K, iterations=3) & ~ndimage.binary_dilation(out, K, iterations=2)
    med = lambda m: round(float(np.median(lum[m])), 1) if m.any() else None
    r['edge1px'] = {'outside': med(o1), 'inside': med(i1), 'step': None if not (o1.any() and i1.any()) else round(med(o1) - med(i1), 1), 'pxOutside': int(o1.sum())}
    r['edge3px'] = {'outside': med(o3), 'inside': med(i3), 'step': None if not (o3.any() and i3.any()) else round(med(o3) - med(i3), 1)}
    return r
res = {}; a = sys.argv[1:]; MASK = None
if a[0] == '--mask': MASK = a[1]; a = a[2:]
for k in range(0, len(a), 4):
    label, lit, parts, box = a[k:k + 4]; box = tuple(int(v) for v in box.split(','))
    L = np.array(Image.open(lit).convert('RGB').crop(box)).astype(float); lum = 0.2126 * L[..., 0] + 0.7152 * L[..., 1] + 0.0722 * L[..., 2]
    S = (L.max(2) - L.min(2)) / np.maximum(L.max(2), 1); teeth = (lum >= 110) & (S < 0.35) & (L[..., 0] - L[..., 1] < 45); other = None; r = {'lit': lit, 'crop': list(box)}
    if parts != '-':
        P = np.array(Image.open(parts).convert('RGB').crop(box)).astype(int); pm = {n: np.abs(P - np.array(c)).sum(2) <= 6 for n, c in PAL.items()}
        ins = pm['upper row'] | pm['lower row'] | pm['tongue'] | pm['gums'] | pm['hollow']; other = ndimage.binary_dilation(ndimage.binary_erosion(~ins & ~pm['skin'], K), K)
        lab, n = ndimage.label(ndimage.binary_dilation(ins, K), K); big = ins & (lab == (1 + int(np.argmax(ndimage.sum(pm['upper row'], lab, range(1, n + 1)))))) if n else ins
        r['byTheParts'] = read(lum, L, big, pm['upper row'] & big, other); r['byTheParts']['gumPx'] = int(pm['gums'].sum()); r['byTheParts']['openingPx'] = int(big.sum())
        r['byTheParts']['pxLeftOfTheToothByPart'] = {nm: int((big & m & (np.arange(lum.shape[1])[None, :] < r['byTheParts'].get('firstUpperToothColumn', 0))).sum()) for nm, m in pm.items() if nm != 'skin' and (big & m & (np.arange(lum.shape[1])[None, :] < r['byTheParts'].get('firstUpperToothColumn', 0))).any()}
    r['byTheRule'] = {}
    if parts == '-':
        teeth = (lum >= 44) & (S < 0.50) & (L[..., 0] - L[..., 1] < 38)
        for T in (50, 40, 60):
            lab, n = ndimage.label(lum < T, K)
            if n == 0: continue
            dk = lab == (1 + int(np.argmax(ndimage.sum(np.ones(lum.shape), lab, range(1, n + 1))))); ys, xs = np.nonzero(dk); near = ndimage.binary_dilation(dk, K, iterations=2)
            tl, tn = ndimage.label(teeth, K); keep = np.zeros(lum.shape, bool)
            for i_ in range(1, tn + 1):
                m = tl == i_; my, mx = np.nonzero(m)
                if m.sum() >= 20 and (m & near).any() and mx.min() >= xs.min() - 6 and mx.max() <= xs.max() + 6 and my.min() >= ys.min() - 14 and my.max() <= ys.max() + 6: keep |= m
            op = ndimage.binary_fill_holes(dk | keep); oy = np.nonzero(op)[0]; mid = (oy.min() + oy.max()) / 2.0; Y = np.arange(lum.shape[0])[:, None]; up = keep & (Y < mid)
            q = read(lum, L, op, up); q['openingPx'] = int(op.sum()); q['upperTeethPx'] = int(up.sum()); q['lowerTeethPx'] = int((keep & ~up).sum()); r['byTheRule'][f'T{T}'] = q
            if T == 50 and MASK:
                v = L.copy().astype(np.uint8); v[op & ~keep] = (0, 255, 255); v[up] = (255, 0, 0); v[keep & ~up] = (0, 255, 0)
                Image.fromarray(np.concatenate([L.astype(np.uint8), v], 1)).resize((L.shape[1] * 2 * 3, L.shape[0] * 3), Image.NEAREST).save(MASK)
    res[label] = r
print(json.dumps(res, indent=1))
