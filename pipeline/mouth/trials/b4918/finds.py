#!/usr/bin/env python3
"""finds.py <lit still> [<out png>]: B4918 (4), the readers' five finds on m393 (alike in both cells, absent from the copy), each named by the part that
draws it, on one lit still and the flat part colours beside it (<name>.parts.png). A print, no mend, no draw. Lum = 0.2126 R + 0.7152 G + 0.0722 B.
The mouth's box = the box of the rows', tongue's and gums' paint grown by 12 px; W = the upper row's width.
(1) THE LOWER TEETH DARKER THAN THE UPPER, IN BLOCKS PARTED BY DARK LINES: median Lum of the lower row's px and of the upper row's; the lower row's
    columns whose mean Lum stands 8 percent or more under the median of the columns within 8 px (a dark line = a run of such columns inside the row), each with the paint of
    its darkest px.
(2) BRIGHT RED: px with R 150 or more, G and B 80 or less, in the box: joined pieces of 10 px or more, each with its box, its mean colour, its px by part,
    and whether it lies under the lower row (its top under the row's lowest px in its columns) or at the lower left.
(3) THE LEFT CORNER (from the opening's leftmost px 0.16 W to the right; the opening = the joined piece of the hollow's paint at the upper row): px by part; rows of px in which the hollow's paint stands in two or more runs (a slit between fins), the
    greatest count of runs in a row, and the paint of the runs between them (the fins)."""
import sys, numpy as np
from PIL import Image, ImageDraw
from collections import Counter
PAL = {'skin': (208, 191, 191), 'upper row': (255, 15, 19), 'lower row': (156, 221, 86), 'tongue': (242, 219, 102), 'gums': (255, 39, 221), 'hollow': (239, 219, 219)}
def near(m, c): return np.abs(m - np.array(c)).max(2) < 14
def part(c):
    for n, p in PAL.items():
        if max(abs(int(a) - b) for a, b in zip(c, p)) < 14: return n
    return 'mixed'
def pieces(mask):
    seen = np.zeros(mask.shape, bool); out = []
    for y, x in zip(*np.nonzero(mask)):
        if seen[y, x]: continue
        st = [(y, x)]; seen[y, x] = True; pc = []
        while st:
            a, b = st.pop(); pc.append((a, b))
            for dy in (-1, 0, 1):
                for dx in (-1, 0, 1):
                    q = (a + dy, b + dx)
                    if 0 <= q[0] < mask.shape[0] and 0 <= q[1] < mask.shape[1] and mask[q] and not seen[q]: seen[q] = True; st.append(q)
        out.append(pc)
    return out
f = sys.argv[1]; L = np.array(Image.open(f).convert('RGB')).astype(float); M = np.array(Image.open(f[:-4] + '.parts.png').convert('RGB')).astype(int); lum = L @ np.array([0.2126, 0.7152, 0.0722])
P = {n: near(M, c) for n, c in PAL.items()}; mouth = P['upper row'] | P['lower row'] | P['tongue'] | P['gums']; ys, xs = np.nonzero(mouth)
# the tongue's and gums' paint may stand elsewhere in the still: keep the piece round the upper row
uy, ux = np.nonzero(P['upper row']); W = ux.max() - ux.min() + 1; keep = (xs > ux.min() - W) & (xs < ux.max() + W) & (ys > uy.min() - W) & (ys < uy.max() + W); ys, xs = ys[keep], xs[keep]
# the hollow's paint: the joined piece that touches the upper row (the opening), so that the corners stand inside the box
hp = None
for pc in pieces(P['hollow'] & (np.abs(np.arange(lum.shape[1])[None, :] - ux.mean()) < 1.5 * W) & (np.abs(np.arange(lum.shape[0])[:, None] - uy.mean()) < 1.5 * W)):
    if hp is None or len(pc) > len(hp): hp = pc
hp = np.array(hp); opening = np.zeros(lum.shape, bool); opening[hp[:, 0], hp[:, 1]] = True
xs = np.concatenate([xs, hp[:, 1]]); ys = np.concatenate([ys, hp[:, 0]])
x0, x1, y0, y1 = xs.min() - 12, xs.max() + 12, ys.min() - 12, ys.max() + 12; box = np.zeros(lum.shape, bool); box[y0:y1 + 1, x0:x1 + 1] = True
print(f"{f.split('/')[-2]}/{f.split('/')[-1]}: the box x {x0}..{x1}, y {y0}..{y1}; W {W} px"); marks = []
low, up = P['lower row'] & box, P['upper row'] & box; ml, mu = np.median(lum[low]), np.median(lum[up])
print(f"(1) lower row px {int(low.sum())}, median Lum {ml:.1f}, mean RGB {[int(v) for v in L[low].mean(0)]}; upper row px {int(up.sum())}, median Lum {mu:.1f}, mean RGB {[int(v) for v in L[up].mean(0)]}; lower over upper {ml / mu:.3f}")
cols = np.nonzero(low.any(0))[0]; cm = np.array([lum[:, x][low[:, x]].mean() for x in cols]); loc = np.array([np.median(cm[max(0, i - 8):i + 9]) for i in range(len(cm))]); dark = cm < 0.92 * loc; runs = []; i = 0
while i < len(cols):
    if dark[i]:
        j = i
        while j + 1 < len(cols) and dark[j + 1] and cols[j + 1] == cols[j] + 1: j += 1
        runs.append((cols[i], cols[j])); i = j + 1
    else: i += 1
inner = [r for r in runs if r[0] > cols[0] + 2 and r[1] < cols[-1] - 2]
print(f"    the lower row's columns x {cols[0]}..{cols[-1]}; runs of columns 8 percent or more under the median of the columns within 8 px: {len(runs)}, of them inside the row {len(inner)}")
for a, b in inner:
    sub = low[:, a:b + 1]; yy, xx = np.nonzero(sub); k = np.argmin(lum[:, a:b + 1][sub]); y, x = yy[k], xx[k] + a; col = [int(lum[:, c][low[:, c]].mean()) for c in range(a, b + 1)]
    print(f"      x {a}..{b} ({b - a + 1} columns, their mean Lum {col}): the px carry the lower row's paint; the darkest x {x}, y {y}, lit {tuple(int(v) for v in L[y, x])}; px in these columns' span between the row's top and bottom that carry another paint: {dict(Counter(part(M[q, c]) for c in range(a, b + 1) for q in range(np.nonzero(low[:, c])[0].min(), np.nonzero(low[:, c])[0].max() + 1) if not low[q, c]))}"); marks.append((a, np.nonzero(low[:, a:b + 1].any(1))[0].min(), b, np.nonzero(low[:, a:b + 1].any(1))[0].max()))
red = (L[..., 0] >= 150) & (L[..., 1] <= 80) & (L[..., 2] <= 80) & box; ps = [p for p in pieces(red) if len(p) >= 10]
print(f"(2) bright red px in the box {int(red.sum())}, by part {dict(Counter(part(M[y, x]) for y, x in zip(*np.nonzero(red))))}; pieces of 10 px or more: {len(ps)}")
for pc in sorted(ps, key=lambda p: -len(p)):
    a = np.array(pc); under = all((not low[:, x].any()) or y > np.nonzero(low[:, x])[0].max() for y, x in pc) and any(low[:, x].any() for _, x in pc)
    print(f"      {len(pc)} px, x {a[:, 1].min()}..{a[:, 1].max()}, y {a[:, 0].min()}..{a[:, 0].max()}, mean RGB {[int(v) for v in L[a[:, 0], a[:, 1]].mean(0)]}, by part {dict(Counter(part(M[p]) for p in pc))}; {'under the lower row' if under else 'left of the lower row' if a[:, 1].max() < cols[0] else 'right of the lower row' if a[:, 1].min() > cols[-1] else 'beside or over the lower row'}; its middle at {(a[:, 1].mean() - ux.min()) / W:.2f} W from the upper row's left end"); marks.append((a[:, 1].min(), a[:, 0].min(), a[:, 1].max(), a[:, 0].max()))
hol = opening; hy, hx = np.nonzero(hol); cx0 = hx.min(); cx1 = cx0 + int(0.16 * W); cor = np.zeros_like(box); cor[y0:y1 + 1, cx0:cx1 + 1] = True
print(f"(3) the left corner x {cx0}..{cx1}: px by part {dict(Counter(part(M[y, x]) for y, x in zip(*np.nonzero(cor))))}"); two = 0; most = 0; fins = Counter(); finlit = []
for y in range(y0, y1 + 1):
    row = hol[y, cx0:cx1 + 1]; idx = np.nonzero(row)[0]
    if len(idx) == 0: continue
    r = 1 + int((np.diff(idx) > 1).sum()); most = max(most, r)
    if r >= 2:
        two += 1
        for g in np.nonzero(np.diff(idx) > 1)[0]:
            for x in range(idx[g] + 1, idx[g + 1]): fins[part(M[y, cx0 + x])] += 1; finlit.append(L[y, cx0 + x])
print(f"    rows of px with the hollow's paint in two or more runs: {two}; the greatest count of runs in a row: {most}; the px between the runs (the fins) by part: {dict(fins)}" + (f", their mean lit colour {[int(v) for v in np.mean(finlit, 0)]}" if finlit else "")); marks.append((cx0, y0, cx1, y1))
if len(sys.argv) > 2:
    s = 4; b = (x0, y0, x1 + 1, y1 + 1); out = Image.new('RGB', ((x1 - x0 + 1) * s * 2 + 8, (y1 - y0 + 1) * s + 20), (24, 24, 24)); dr = ImageDraw.Draw(out)
    for k, suf in enumerate(('', '.parts')):
        im = Image.open(f[:-4] + suf + '.png').convert('RGB').crop(b); im = im.resize((im.width * s, im.height * s), Image.NEAREST); d2 = ImageDraw.Draw(im)
        for a0, b0, a1, b1 in marks: d2.rectangle([(a0 - x0) * s - 2, (b0 - y0) * s - 2, (a1 + 1 - x0) * s + 1, (b1 + 1 - y0) * s + 1], outline=(255, 255, 255))
        out.paste(im, (k * (im.width + 8), 18))
    dr.text((6, 3), f"{f.split('/')[-2]}/{f.split('/')[-1]}, lit and flat part colours, 4x; white frames: the lower row's dark lines, the bright red pieces, the left corner's box", fill=(235, 235, 235)); out.save(sys.argv[2]); print(out.size)
