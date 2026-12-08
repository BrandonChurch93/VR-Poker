#!/usr/bin/env python3
"""tz4read.py <stills dir> <kind> [<kind> ...]: B4002, the builder's own read of the lower strip by reader tz4's rules, taken from his own file
(tz4_m272.txt, 'RULES USED' and items 1, 2, 3, 8): on the sheet's own cells (ru2sheet.py's crops: close 390,475 +600x270; seat 490,508 +300x135 shown at
twice its size, LANCZOS), tooth px = G over 0.78 R, B over 0.5 R, Lum over 70, left of the cigar; upper row = joined tooth pieces ending at or above y112,
lower strip = the pieces below; width = the strip's box over the upper row's box; greatest height over the upper teeth's greatest; lower px over upper px;
the strip's heights in its last 20 px (the right end: 3 px or less at the last column and no upright cut); thread = pieces left of the tall part
(the largest piece) and their heights. 'Left of the cigar': tz4 names no number for it; here the cigar's left edge in a cell is env TZ4CIGAR
(x in cell px, close,seat; default 490,430: with it this file gives his own boxes and px for RU2's four cells, 1B 5403 and 1869 or 1870 px, x146-413 and x155-428). Bars (B4002): width 0.50 to 0.70; greatest 0.25 to 0.40;
px 0.11 to 0.20; right end 3 px or less with no upright cut; no thread left of the part 5 px tall. Prints each number beside its bar and NOT MET by name."""
import sys, os, numpy as np
from PIL import Image
from scipy import ndimage
D = sys.argv[1]; kinds = sys.argv[2:]
CIG = [int(v) for v in os.environ.get('TZ4CIGAR', '490,430').split(',')]
def cell(p, v):
    im = Image.open(p).convert('RGB')
    if v == 'seat6': return np.asarray(im.crop((390, 475, 990, 745))).astype(float)
    return np.asarray(im.crop((490, 508, 790, 643)).resize((600, 270), Image.LANCZOS)).astype(float)
def read(a, cig):
    R, G, B = a[..., 0], a[..., 1], a[..., 2]; lum = 0.2126 * R + 0.7152 * G + 0.0722 * B
    t = (G > 0.78 * R) & (B > 0.5 * R) & (lum > 70)
    if cig: t[:, cig:] = False
    lab, n = ndimage.label(t, structure=np.ones((3, 3))); up = np.zeros_like(t); lo = np.zeros_like(t); pieces = []
    for i, sl in enumerate(ndimage.find_objects(lab)):
        m = lab[sl] == i + 1; y1 = sl[0].stop - 1
        if m.sum() < 20: continue  # his counts keep a piece of 26 px and leave out pieces of 14 px and under (1B 1869, 2A 1818, 3A 1019)
        if y1 <= 112: up[sl] |= m
        else: lo[sl] |= m; pieces.append((int(m.sum()), sl[1].start, sl[0].start, sl[1].stop - 1, y1))
    return up, lo, sorted(pieces, reverse=True)
def box(m):
    ys, xs = np.nonzero(m); return xs.min(), ys.min(), xs.max(), ys.max()
def line(k, t, v, cig):
    a = cell(f'{D}/{k}/sal_{t}_{v}_F1.03_f124.png', v); up, lo, pieces = read(a, cig)
    ub = box(up); uh = up.sum(0); out = f'{k} {t} {"close" if v == "seat6" else "seat (2x)"}: upper {int(up.sum())} px x{ub[0]}-{ub[2]} y{ub[1]}-{ub[3]} greatest {int(uh.max())}'
    if not lo.any(): return out + '; lower strip NONE (0 px): width, height, px NOT MET'
    lb = box(lo); lh = lo.sum(0); w = (lb[2] - lb[0] + 1) / (ub[2] - ub[0] + 1); g = lh.max() / uh.max(); px = lo.sum() / up.sum()
    last = [int(lh[x]) for x in range(lb[2] - 19, lb[2] + 1)]; big = pieces[0]; thread = [p for p in pieces[1:] if p[3] < big[1]]
    tall5 = [p for p in thread if p[4] - p[2] + 1 >= 5]
    # upright cut: a fall of 8 px or more within 3 columns anywhere in the last 20 px
    cut = max(last[i] - min(last[i + 1:i + 4] + [0 if i + 3 >= len(last) else 99]) for i in range(len(last)))
    def b(val, lo_, hi): return 'MET' if lo_ <= val <= hi else 'NOT MET'
    out += (f'\n   lower {int(lo.sum())} px x{lb[0]}-{lb[2]} y{lb[1]}-{lb[3]}, pieces {pieces[:5]}'
            f'\n   width over the upper row {w:.2f} (bar 0.50 to 0.70: {b(w, 0.50, 0.70)}); greatest height {int(lh.max())} over {int(uh.max())} = {g:.2f} (bar 0.25 to 0.40: {b(g, 0.25, 0.40)}); lower px over upper px {px:.3f} (bar 0.11 to 0.20: {b(px, 0.11, 0.20)})'
            f'\n   right end, heights of its last 20 px {last}: last column {last[-1]} px, greatest fall within 3 px {cut} (bar: 3 px or less at the end, no upright cut: {"MET" if last[-1] <= 3 and cut < 8 else "NOT MET"})'
            f'\n   thread left of the tall part (x{big[1]}-{big[3]}): {len(thread)} pieces {[(p[1], p[3], p[4] - p[2] + 1) for p in thread]} (x from, x to, px tall) (bar: none 5 px tall: {"MET" if not tall5 else "NOT MET"})')
    return out
for k in kinds:
    for t in ('film', 'rough'):
        for i, v in enumerate(('seat6', 'seat')): print(line(k, t, v, CIG[i]))
