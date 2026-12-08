#!/usr/bin/env python3
"""m88parts.py <tier>: B2984 (5): which part draws each thing the readers named in m88's cell A, read on m88.sh's three stills (plain, part mask, part mask with
the skin left out), 1080 x 1080 px, front, 13.3 degrees upright. Parts by the mask's colour (salrow.py's palette). Printed: the opening's box (the px where
the mask shows a part of the piece), each part's px seen and px with the skin left out (the difference is under the skin), each part's median colour and Lum
in the plain still, the upper row's and lower row's height by column (px seen), and every island of lower-row px with its box and px."""
import sys, numpy as np
from PIL import Image
from scipy import ndimage
t = sys.argv[1]; O = '/tmp/mouth-proof/m88'
ld = lambda k: np.array(Image.open(f'{O}/{k}/sal_{t}_front13.3_m88A.png').convert('RGB')).astype(float)
P, M, N = ld('pose'), ld('mask'), ld('noskin')
pal = {'skin': (209, 190, 190), 'upper': (254, 14, 18), 'lower': (158, 222, 86), 'tongue': (242, 218, 102), 'gum': (254, 38, 222), 'lining': (238, 218, 218), 'behind': (160, 222, 218)}
names = list(pal); C = np.array([pal[n] for n in names], float)
def cls(A):
    d = np.linalg.norm(A[:, :, None, :] - C[None, None], axis=3); c = d.argmin(2); c[d.min(2) > 30] = -1; return c
cm, cn = cls(M), cls(N); lum = P @ np.array([0.2126, 0.7152, 0.0722])
piece = np.isin(cm, [names.index(n) for n in ('upper', 'lower', 'tongue', 'gum', 'lining')])
ys, xs = np.nonzero(piece); print(f'{t}: the opening (px of the piece seen): x {xs.min()}-{xs.max()}, y {ys.min()}-{ys.max()}, {piece.sum()} px; unclassed px in the mask still inside that box: {(cm[ys.min():ys.max()+1, xs.min():xs.max()+1] == -1).sum()}')
for n in ('upper', 'lower', 'tongue', 'gum', 'lining'):
    m = cm == names.index(n); k = cn == names.index(n)
    if m.sum(): md = np.median(P[m], axis=0); print(f'  {n}: seen {m.sum()} px, with the skin left out {k.sum()} px; in the plain still median {md.round().astype(int).tolist()} Lum {np.median(lum[m]):.0f}; box x {np.nonzero(m)[1].min()}-{np.nonzero(m)[1].max()}, y {np.nonzero(m)[0].min()}-{np.nonzero(m)[0].max()}')
    else: print(f'  {n}: seen 0 px, with the skin left out {k.sum()} px')
for n in ('upper', 'lower'):
    m = cm == names.index(n); h = m.sum(0); cols = np.nonzero(h)[0]
    if len(cols): print(f'  {n} row by column: columns {cols.min()}-{cols.max()}, height px min {h[cols].min()} median {int(np.median(h[cols]))} max {h[cols].max()}')
    lab, k = ndimage.label(m, structure=np.ones((3, 3)))
    for i in range(1, k + 1):
        yy, xx = np.nonzero(lab == i)
        if len(yy) >= 6: print(f'    island of {n}: {len(yy)} px, x {xx.min()}-{xx.max()}, y {yy.min()}-{yy.max()}, Lum {np.median(lum[lab == i]):.0f}')
