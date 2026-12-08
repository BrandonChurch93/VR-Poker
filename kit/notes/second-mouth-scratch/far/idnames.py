#!/usr/bin/env python3
"""idnames.py <id npz> <still.png> <head glb> <tier> <tick> : after iddraw.py; in each corner's box, three groups of px and the head's triangles under them
(reckoned from the page's pose, not drawn by the page), with each triangle's part, its three points' colours as the glb holds them (0..255) and its middle at rest in mm.
 G1 the piece is reckoned in front and the still is light (Lum 110 or over);  G2 skin is reckoned in front, the still is dark (Lum under 60), within 3 px of a reckoned piece px;
 G3 skin is reckoned in front, the still is light, and reckoned piece px stand on both sides of it in its row within 12 px."""
import sys, numpy as np, collections
from PIL import Image
sys.path.insert(0, '/home/user/workspace/vr-poker/pipeline/mouth'); sys.dont_write_bytecode = True
import glbio
Z = np.load(sys.argv[1]); K, T, M = Z['kind'], Z['tri'], Z['mesh']; im = np.asarray(Image.open(sys.argv[2]).convert('RGB')).astype(float); tier, tick = sys.argv[4], sys.argv[5]
g, b = glbio.load(sys.argv[3]); D = glbio.read_draw(g, b, 'head'); I = D['idx'].reshape(-1, 3); R = D['attrs']['POSITION'] * 1000; part = D['attrs']['_PART'].reshape(-1).round().astype(int)
C = D['attrs']['COLOR_0'][:, :3]; C = (C * 255 if C.max() <= 1.0001 else C).round().astype(int)
L = (0.299 * im[..., 0] + 0.587 * im[..., 1] + 0.114 * im[..., 2])[310:450, 360:680]
piece = (K >= 1) & (K <= 3); skin = K == 0
def grow(m, n):
    o = m.copy()
    for dy in range(-n, n + 1):
        for dx in range(-n, n + 1): o |= np.roll(np.roll(m, dy, 0), dx, 1)
    return o
lft = np.zeros_like(piece); rgt = np.zeros_like(piece)
for d in range(1, 13): lft |= np.roll(piece, d, 1); rgt |= np.roll(piece, -d, 1)
G = {'G1 piece reckoned, still light': piece & (L >= 110), 'G2 skin reckoned, still dark, by the piece': skin & (L < 60) & grow(piece, 3), 'G3 skin reckoned, still light, piece on both sides': skin & (L >= 110) & lft & rgt}
print(f"{tier}, tick {tick} (head {sys.argv[3].split('/')[-1]}):")
for nm, (x0, y0, x1, y1) in {"picture's left corner (his right)": (372, 330, 432, 380), "picture's right corner (his left)": (618, 330, 678, 380)}.items():
    sl = (slice(y0 - 310, y1 - 310), slice(x0 - 360, x1 - 360))
    for gn, gm in G.items():
        m = gm[sl]; n = int(m.sum())
        if not n: print(f"  {nm}: {gn}: 0 px"); continue
        ys, xs = np.nonzero(m); tc = collections.Counter(T[sl][m].tolist()).most_common(5)
        print(f"  {nm}: {gn}: {n} px, x {xs.min() + x0} to {xs.max() + x0}, y {ys.min() + y0} to {ys.max() + y0}; head triangles ({len(set(T[sl][m].tolist()))}):")
        for t, c in tc:
            print(f"      {t} ({c} px) part {sorted(set(part[I[t]].tolist()))}, colours {' '.join('%d,%d,%d' % tuple(C[i]) for i in I[t])}, middle at rest {np.round(R[I[t]].mean(0), 1).tolist()} mm")
