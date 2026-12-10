"""copy_read_v1_v2.py   (a copy of F2 at /dev/shm/f2/f2.png, 2400 x 1792, deleted after; no picture inside references/approved/ is named)

The copy's numbers for bars V1 and V2 of scratch/upper_lip_red_3.bars.txt (89b7e8da). A read; it decides nothing.
THE RECIPE, written before any px of the copy's laugh panel was read by a tool of mine for a height, and before V1's ratios
were read on the copy (this file's first commit on scratch said 6:57 PM here, a time I had not read: struck. The clock, read after that
commit's push and before any run of this file: 6:56:13 PM MT, Dec 9, 2026). What I had read on the copy before: its
rest panel's q table and lip heights (skin_paint/lips_rest_outline.out.txt, lines 85 on); the cells as pictures on my sheets.

V1 (rest). The rest panel is the copy's left upper 1200 x 896. Its box (530.3, 519.7, 668.1, 616.3) is brought to 40 x 28 px by
  the mean of the px each new px covers (PIL's BOX): the same box and the same px across the mouth as lips_rest_outline's read.
  The line's row is the row of 11..17 whose mean luma (Rec. 709) over the 11 middle columns (13..23) is least; it is said, and
  the earlier read's row was 14. The upper lip's px are the 3 rows above the line's row (the sum's v1rest takes the same 3).
  R over G of a px is R / max(G, 1). The two ratios: the mean R over G of the 11 middle columns (13..23), over the same of the
  columns left of them (0..12), and over the same of the columns right of them among the 28 free of the stick (24..27).
V2 (laugh). The laugh panel is the copy's right upper 1200 x 896 (x 1200..2399, y 0..895). q = 100 (R - G) / (R + G + B).
  A px belongs to the OPENING when its luma is under 70 (the mouth's dark) or when its q is under 6.0 and its luma over 140
  (a tooth). In the box x 1490..2129, y 365..764 of the copy (the sheets' laugh cell, middle 1810, 565) the opening is the
  greatest group of such px joined by their sides that touches no edge of the box. Its least and greatest column are the two
  corners; the mouth's width is their distance plus 1. The box is then brought, by PIL's BOX mean, to the scale at which that
  width is 356 px (film's laugh still: corners x 349 and 704 by skin_paint/corners_read.out.txt), the opening found again there
  by the same rule. In each column between the corners: the edge is the opening's top px of the column; the skin's redness is
  the mean q of the px 38, 39 and 40 rows above the edge; the peak is the greatest q of the px 1 to 30 rows above the edge; the
  threshold is the skin's redness plus half of (the peak less the skin's redness); where the peak stands less than 2.0 over
  the skin's redness the column has no lip read (height 0, counted and said); otherwise the run starts at the first px, 1 to
  3 rows above the edge, whose q is at or over the threshold (none: height 0), and the height is the count of rows from the
  edge's row up to the last px of the run of px at or over the threshold. Printed: the middle value, least and greatest of the
  heights over all columns between the corners, the count with none, the same over the middle half of the columns; the height
  in parts of the mouth's width; and what V2's bar then asks of film's still (356 px wide) and of rough's (351 px: corners
  x 353 and 703): the copy's height brought to that width, less 1 px. Columns that hold the stick are not taken out; said.
"""
import numpy as np
from PIL import Image
from scipy import ndimage
P = '/dev/shm/f2/f2.png'; im = Image.open(P).convert('RGB'); assert im.size == (2400, 1792), im.size
lum = lambda A: 0.2126 * A[..., 0] + 0.7152 * A[..., 1] + 0.0722 * A[..., 2]
qf = lambda A: np.where(A.sum(2) > 0, 100 * (A[..., 0] - A[..., 1]) / np.maximum(A.sum(2), 1), 0)
# V1
rest = im.crop((0, 0, 1200, 896)).resize((40, 28), Image.BOX, box=(530.3, 519.7, 668.1, 616.3)); A = np.asarray(rest).astype(float); L = lum(A)
rows = list(range(11, 18)); row = rows[int(np.argmin([L[y, 13:24].mean() for y in rows]))]
rg = lambda v: (v[..., 0] / np.maximum(v[..., 1], 1)).mean(); a = A[row - 3:row]
m, l, r = rg(a[:, 13:24]), rg(a[:, 0:13]), rg(a[:, 24:28])
print('V1, the copy at rest: the line\'s row is y %d (the earlier read: 14) | mean R over G of the upper lip\'s 3 rows: 11 middle columns %.4f, the 13 left of them %.4f, the 4 right of them %.4f | middle over left %.3f, middle over right %.3f | the greater of the two: %.3f' % (row, m, l, r, m / l, m / r, max(m / l, m / r)))
# V2
def opening(A):
    Lm = lum(A); Q = qf(A); op = (Lm < 70) | ((Q < 6.0) & (Lm > 140)); lab, n = ndimage.label(op); best = None
    for i, sl in enumerate(ndimage.find_objects(lab), 1):
        ys, xs = sl
        if ys.start == 0 or xs.start == 0 or ys.stop == A.shape[0] or xs.stop == A.shape[1]: continue
        c = int((lab[sl] == i).sum())
        if best is None or c > best[0]: best = (c, i, xs.start, xs.stop - 1, ys.start, ys.stop - 1)
    return lab == best[1], best, Q
box = (1490, 365, 2130, 765); B = np.asarray(im.crop(box)).astype(float); op, b, _ = opening(B); w0 = b[3] - b[2] + 1
print('V2, the copy at the laugh, its own px: the opening %d px, corners x %d and %d (of the copy), y %d..%d | the mouth\'s width %d px' % (b[0], box[0] + b[2], box[0] + b[3], box[1] + b[4], box[1] + b[5], w0))
k = 356.0 / w0; W2, H2 = int(round(640 * k)), int(round(400 * k)); C = np.asarray(im.crop(box).resize((W2, H2), Image.BOX)).astype(float); op, b, Q = opening(C); w1 = b[3] - b[2] + 1
print('   brought to %d x %d px (%.4f px to a px of the copy): the opening %d px, corners x %d and %d, y %d..%d | the mouth\'s width %d px' % (W2, H2, k, b[0], b[2], b[3], b[4], b[5], w1))
hts = []
for x in range(b[2], b[3] + 1):
    ys = np.nonzero(op[:, x])[0]; e = int(ys.min())
    if e - 40 < 0: hts.append(0); continue
    skin = Q[e - 40:e - 37, x].mean(); peak = Q[e - 30:e, x].max(); thr = skin + (peak - skin) / 2; h = 0
    if peak - skin >= 2.0:
        st = [j for j in (1, 2, 3) if Q[e - j, x] >= thr]
        if st:
            j = st[0]
            while e - j - 1 >= 0 and Q[e - j - 1, x] >= thr: j += 1
            h = j
    hts.append(h)
hts = np.array(hts); n = len(hts); midh = hts[n // 4: n - n // 4]
st = lambda v: 'middle %.1f, least %d, greatest %d, columns with none %d of %d' % (np.median(v), v.min(), v.max(), int((v == 0).sum()), len(v))
print('   the upper lip\'s height up from the opening\'s upper edge, px at that width: all columns between the corners: %s | the middle half of them: %s' % (st(hts), st(midh)))
hp = float(np.median(hts)) / w1
print('   the copy\'s height in parts of the mouth\'s width: %.4f | V2 then asks, the middle value no less than: film (356 px wide) %.1f px, rough (351 px wide) %.1f px' % (hp, hp * 356 - 1, hp * 351 - 1))
print('   by tens of columns from the left corner, the middle height: ' + ' '.join('%.0f' % np.median(hts[i:i + 10]) for i in range(0, n, 10)))
