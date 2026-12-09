#!/usr/bin/env python3
"""lowertop.py <label> <lit png> <parts png or -> <x0,y0,x1,y1> [...more sets of four]: B5057 (2), a print. The top line of the lower row of teeth.
THE LOWER ROW. On a still: the px whose flat colour is part 2 (lower row), within 6 of (156,221,86) summed over the three channels. On the copy (parts
given as -, the cut given is the lower row's own box, set by hand so that the stick's px are outside it): Lum = 0.2126 R + 0.7152 G + 0.0722 B; S = (max -
min) / max; a tooth px has Lum 110 or more, S under 0.32, R - G under 45; the largest joined piece (8 neighbours) is the row.
W. On a still: the columns of the opening (px of parts 1 to 5 in the cut). On the copy: given after the box as a fifth number, W=<px>, read before by
cornerdark.py on the whole mouth's cut (dark = Lum under 50).
THE TOP LINE t(x) = the topmost row px of each column of the row, the row's first and last 2 columns left out (the row's rounded ends). tf(x) = t under a
running median k columns wide, k the odd number nearest 0.014 W and 3 or more (so that a gap between two teeth, narrower than half of k, is not read).
BOW ("the outer teeth's tops over the middle's") = the median of tf over the middle fifth of the row's columns, less the median of tf over the outer
fifth; printed for the left fifth, the right fifth and their mean, in px and over W. More than 0 = the middle stands lower.
STEP ("the joints' steps") = the greatest |tf(x + d) - tf(x)|, d = the whole number nearest 0.006 W and 1 or more, in px and over W; where it stands.
JOINT STEP = STEP with the row's two ends left out, e columns at each, e the whole number nearest 0.02 W (at the ends the teeth further back, sunk by
the recipe's lowerBackSink, stand under the front ones: that END STEP is printed as STEP and is not what the trial of B5057 moves).
RAW STEP = the same as STEP on t (gaps between the teeth read with it). Nothing is changed."""
import sys, json, numpy as np
from PIL import Image
from scipy import ndimage
PAL = {'upper row': (255, 15, 19), 'lower row': (156, 221, 86), 'tongue': (242, 219, 102), 'gums': (255, 39, 221), 'hollow': (239, 219, 219)}
K = np.ones((3, 3), bool); res = {}; a = sys.argv[1:]; k = 0
while k < len(a):
    label, lit, parts, box = a[k:k + 4]; k += 4; box = tuple(int(v) for v in box.split(','))
    L = np.array(Image.open(lit).convert('RGB').crop(box)).astype(float)
    if parts == '-':
        W = int(a[k].split('=')[1]); k += 1; lum = 0.2126 * L[..., 0] + 0.7152 * L[..., 1] + 0.0722 * L[..., 2]; S = (L.max(2) - L.min(2)) / np.maximum(L.max(2), 1)
        lab, n = ndimage.label((lum >= 110) & (S < 0.32) & (L[..., 0] - L[..., 1] < 45), K); lo = lab == (1 + int(np.argmax(ndimage.sum(np.ones(lum.shape), lab, range(1, n + 1)))))
    else:
        P = np.array(Image.open(parts).convert('RGB').crop(box)).astype(int); pm = {nm: np.abs(P - np.array(c)).sum(2) <= 6 for nm, c in PAL.items()}
        ins = np.any(list(pm.values()), 0); xs = np.nonzero(ins.any(0))[0]; W = int(xs.max() - xs.min() + 1); lo = pm['lower row']
    cols = np.nonzero(lo.any(0))[0][2:-2]; t = np.array([np.nonzero(lo[:, c])[0].min() for c in cols], float); kk = max(3, int(round(0.014 * W)) | 1); d = max(1, int(round(0.006 * W)))
    tf = ndimage.median_filter(t, kk, mode='nearest'); n5 = max(1, len(cols) // 5); m0 = (len(cols) - n5) // 2
    mid = float(np.median(tf[m0:m0 + n5])); bl = mid - float(np.median(tf[:n5])); br = mid - float(np.median(tf[-n5:]))
    st = np.abs(tf[d:] - tf[:-d]); sr = np.abs(t[d:] - t[:-d]); i = int(np.argmax(st)); j = int(np.argmax(sr))
    e = int(round(0.02 * W)); sj = np.abs(tf[e + d:len(tf) - e] - tf[e:len(tf) - e - d]); q = int(np.argmax(sj))
    res[label] = {'jointStepPx': float(sj[q]), 'jointStepOverW': round(float(sj[q]) / W, 4), 'jointStepAtColumn': int(cols[q + e]) + box[0], 'e': e, 'lit': lit, 'box': list(box), 'W': W, 'rowPx': int(lo.sum()), 'rowColumns': [int(cols[0]) + box[0], int(cols[-1]) + box[0]], 'k': kk, 'd': d,
                  'bowPx': {'left': round(bl, 1), 'right': round(br, 1), 'mean': round((bl + br) / 2, 1)}, 'bowOverW': {'left': round(bl / W, 4), 'right': round(br / W, 4), 'mean': round((bl + br) / 2 / W, 4)},
                  'stepPx': float(st[i]), 'stepOverW': round(float(st[i]) / W, 4), 'stepAtColumn': int(cols[i]) + box[0],
                  'rawStepPx': float(sr[j]), 'rawStepOverW': round(float(sr[j]) / W, 4), 'rawStepAtColumn': int(cols[j]) + box[0],
                  'top': [int(v) + box[1] for v in t], 'topMedian': [int(v) + box[1] for v in tf]}
print(json.dumps(res, indent=1))
