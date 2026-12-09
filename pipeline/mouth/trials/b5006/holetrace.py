#!/usr/bin/env python3
"""holetrace.py <dir of stills> <rough head file> <out prefix>: B5006 (4), a print. Sal, rough, the take D2.10 frame 9: the dark px left of the first upper tooth
and at that tooth, read in the lit still against the still of flat part colours drawn through the same camera (proofP.mjs --parts). THE OPENING = px whose
part colour is one of parts 1 to 5. LEFT OF THE FIRST UPPER TOOTH = px of the opening in columns left of the leftmost upper-row px. Lum = 0.2126 R + 0.7152 G
+ 0.0722 B of the still's 8-bit px. Also from the file alone: the stored colours of the hollow (part 5) by depth. Nothing is changed."""
import sys, json, numpy as np
from PIL import Image
from scipy import ndimage
D, G, OUT = sys.argv[1:4]
PAL = {'skin': (208, 191, 191), 'upper row': (255, 15, 19), 'lower row': (156, 221, 86), 'tongue': (242, 219, 102), 'gums': (255, 39, 221), 'hollow': (239, 219, 219)}
res = {}
for v in ('seat6', 'front', 'seat'):
    L = np.array(Image.open(f'{D}/sal_rough_{v}_D2.10_f9.png').convert('RGB')).astype(float); P = np.array(Image.open(f'{D}/sal_rough_{v}_D2.10_f9.parts.png').convert('RGB')).astype(int)
    lum = 0.2126 * L[..., 0] + 0.7152 * L[..., 1] + 0.0722 * L[..., 2]
    part = {n: np.abs(P - np.array(c)).sum(2) <= 6 for n, c in PAL.items()}; inside = np.zeros(lum.shape, bool)
    for n in ('upper row', 'lower row', 'tongue', 'gums', 'hollow'): inside |= part[n]
    other = ~inside & ~part['skin']
    ys, xs = np.nonzero(part['upper row']); x0 = int(xs.min()); oy, ox = np.nonzero(inside); X = np.arange(lum.shape[1])[None, :]
    left = inside & (X < x0); r = {'firstUpperToothLeftmostColumn': x0, 'openingPx': int(inside.sum()), 'openingBox': [int(ox.min()), int(oy.min()), int(ox.max()), int(oy.max())]}
    r['leftOfFirstUpperTooth'] = {'px': int(left.sum()), 'byPart': {n: int((left & m).sum()) for n, m in part.items() if (left & m).any()}, 'lum': {'least': round(float(lum[left].min()), 1), 'median': round(float(np.median(lum[left])), 1), 'greatest': round(float(lum[left].max()), 1)},
        'pxUnderLum': {str(t): int((left & (lum < t)).sum()) for t in (10, 20, 30, 40)}, 'meanRgb': [round(float(x), 1) for x in L[left].mean(0)]}
    # the edge: skin px that touch the left region, against the region's px that touch skin
    grow = ndimage.binary_dilation(left, structure=np.ones((3, 3), bool)); rim_skin = grow & part['skin']; rim_in = left & ndimage.binary_dilation(part['skin'], structure=np.ones((3, 3), bool))
    r['edge'] = {'skinPxTouching': int(rim_skin.sum()), 'theirMedianLum': round(float(np.median(lum[rim_skin])), 1), 'regionPxTouchingSkin': int(rim_in.sum()), 'theirMedianLum2': round(float(np.median(lum[rim_in])), 1)}
    # dark px of the whole opening by part, and the greatest joined dark patch that holds a px left of the first tooth
    for t in (20, 30):
        dark = (inside | other) & (lum < t) & (X >= ox.min()) & (X <= ox.max()); dark &= (np.arange(lum.shape[0])[:, None] >= oy.min()) & (np.arange(lum.shape[0])[:, None] <= oy.max())
        lab, n = ndimage.label(dark, structure=np.ones((3, 3), bool)); best = None
        for k in np.unique(lab[left & dark]):
            if k == 0: continue
            m = lab == k
            if best is None or m.sum() > best.sum(): best = m
        d = {'darkPxInOpeningByPart': {n_: int((dark & m).sum()) for n_, m in part.items() if (dark & m).any()}, 'darkPxNotOfTheHeadsParts': int((dark & other).sum())}
        if best is not None:
            by, bx = np.nonzero(best); d['greatestJoinedDarkPatchHoldingAPxLeftOfTheTooth'] = {'px': int(best.sum()), 'box': [int(bx.min()), int(by.min()), int(bx.max()), int(by.max())], 'byPart': {n_: int((best & m).sum()) for n_, m in part.items() if (best & m).any()}, 'notOfTheHeadsParts': int((best & other).sum())}
        r[f'lumUnder{t}'] = d
    # at the first upper tooth: the upper row's px in its first 30 columns, and the opening's px above and below them in those columns
    col = (X >= x0) & (X < x0 + 30); up = part['upper row'] & col; r['firstUpperToothColumns'] = {'columns': [x0, x0 + 29], 'upperRowPx': int(up.sum()), 'upperRowPxUnderLum30': int((up & (lum < 30)).sum()), 'upperRowPxUnderLum60': int((up & (lum < 60)).sum()), 'upperRowLum': [round(float(lum[up].min()), 1), round(float(np.median(lum[up])), 1), round(float(lum[up].max()), 1)],
        'hollowPxInThoseColumns': int((part['hollow'] & col).sum()), 'hollowPxAboveTheUpperRowThere': int(sum(((part['hollow'][:, x]) & (np.arange(lum.shape[0]) < (np.nonzero(part['upper row'][:, x])[0].min() if part['upper row'][:, x].any() else 0))).sum() for x in range(x0, x0 + 30)))}
    res[v] = r
src = open('/home/user/workspace/VR-Poker/pipeline/mouth/trials/b4787/pairdiff.py').read().split("a, b = head(sys.argv[1]), head(sys.argv[2])")[0]; sys.argv = sys.argv[:1]; exec(src)
h = head(G); p5 = h['part'] == 5; C = np.asarray(h['C'], float); C = C / (255.0 if C.max() > 1.5 else 1.0) if C.max() > 1.0 else C
cl = 0.2126 * C[:, 0] + 0.7152 * C[:, 1] + 0.0722 * C[:, 2]; z = h['P'][:, 2] * 1000
res['file'] = {'points': int(len(h['P'])), 'byPart': {int(k): int(n) for k, n in zip(*np.unique(h['part'], return_counts=True))}, 'hollow': {'points': int(p5.sum()), 'storedColourLum': [round(float(cl[p5].min()), 4), round(float(np.median(cl[p5])), 4), round(float(cl[p5].max()), 4)], 'zMm': [round(float(z[p5].min()), 1), round(float(z[p5].max()), 1)],
    'storedLumByDepthFifths': [[round(float(a), 1), round(float(b), 1), round(float(cl[p5 & (z >= a) & (z <= b)].mean()), 4), [round(float(x), 3) for x in C[p5 & (z >= a) & (z <= b)][:, :3].mean(0)]] for a, b in zip(np.quantile(z[p5], [0, .2, .4, .6, .8]), np.quantile(z[p5], [.2, .4, .6, .8, 1]))]}}
json.dump(res, open(OUT + '.json', 'w'), indent=1); print(json.dumps(res, indent=1))
