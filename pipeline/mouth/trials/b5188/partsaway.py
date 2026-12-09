#!/usr/bin/env python3
# partsaway.py <lit still> <parts still> ...pairs: B5188 (6): px of the parts still that are neither the skin's flat paint, nor a flat paint of the piece, nor the
# lit still's own colour, AND stand over 3 px from every px of a piece's flat paint and from every px drawn as lit (so not an edge blend of the mouth's opening or
# of the head's outline): paint of something other than skin where only skin stands around. Printed: count, the box, each px's parts colour and how far it lies
# from the skin's paint toward each piece paint (1.0 = that paint).
import sys
import numpy as np
from PIL import Image
from scipy import ndimage
PURE = {'upper row': (255,15,19), 'lower row': (156,221,86), 'tongue': (242,219,102), 'gums': (255,39,221), 'hollow': (239,219,219)}
S = np.array((208,191,191))
for i in range(1, len(sys.argv), 2):
    l = np.array(Image.open(sys.argv[i]).convert('RGB')).astype(int); p = np.array(Image.open(sys.argv[i + 1]).convert('RGB')).astype(int)
    skin = np.abs(p - S).max(-1) <= 2; piece = np.zeros(skin.shape, bool)
    for v in PURE.values(): piece |= np.abs(p - np.array(v)).max(-1) <= 2
    aslit = (np.abs(p - l).max(-1) <= 2) & ~skin & ~piece
    odd = ~skin & ~piece & ~aslit
    far = odd & ~ndimage.binary_dilation(piece | aslit, iterations=3)
    lab, n = ndimage.label(far, structure=np.ones((3, 3)))
    print(sys.argv[i + 1].split('/')[-2] + '/' + sys.argv[i + 1].split('/')[-1], 'px', int(far.sum()), 'in', n, 'group(s)')
    for k in range(1, n + 1):
        ys, xs = np.nonzero(lab == k); best = {}
        for nm, v in PURE.items():
            d = np.array(v) - S; t = ((p[ys, xs] - S) @ d) / (d @ d); r = np.abs(p[ys, xs] - (S + t[:, None] * d)).max(-1)
            best[nm] = (float(t.max()), int(r.max()))
        nm = min(best, key=lambda q: best[q][1])
        print('  group', k, 'px', len(ys), 'x', int(xs.min()), int(xs.max()), 'y', int(ys.min()), int(ys.max()), 'on the line skin ->', nm, 'greatest share %.2f' % best[nm][0], 'off the line at most', best[nm][1], 'levels; lit mean', [int(v) for v in l[ys, xs].mean(0)])
