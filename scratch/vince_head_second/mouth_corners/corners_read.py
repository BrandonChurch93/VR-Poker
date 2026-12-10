#!/usr/bin/env python3
# corners_read.py: THE MOUTH'S CORNERS AT REST, the read of mouth_corners.bars (second writing, 8:27:36 PM MT, Dec 9, 2026; lead's B5592 (C)).
# It reads ONE picture and one box given by hand; it builds nothing, draws nothing and writes no file.
#   python3 -B corners_read.py <picture> <x0> <x1> <y0> <y1> [--scale f] [--name words]
# The box is columns x0..x1 and rows y0..y1, both ends in. With --scale f the whole picture is first brought to round(w f) x round(h f) px by the
# mean over each px's area (PIL BOX) and the box's four numbers are multiplied by f and rounded; both boxes are printed before any number.
# The recipe, word for word from the bars:
#   luma is Rec. 709 of the 8 bit values; W is the box's width; near = max(1, round(0.03 W)); beside = max(2, round(0.06 W));
#   in each column the line's px is the px of least luma in the box; the lips beside it are the mean of the px `beside` rows over and under it;
#   the column's depth is 1 - line / lips beside; the line's row there is the middle of weight of (lips beside - luma), where over 0, within
#   `near` rows of the line's px;
#   the line is the longest run of columns with depth 0.15 or more that holds the box's middle column; its two ends are the corners;
#   a corner's row is the mean of the line's rows in its 3 outermost columns; the middle's row is the mean over the 3 columns midway between the ends;
#   a corner's height = (the middle's row less the corner's row) over the columns between the two ends; above is +.
import sys, hashlib
import numpy as np
from PIL import Image

def main():
    a = sys.argv[1:]; scale = None; name = ''
    if '--scale' in a: i = a.index('--scale'); scale = float(a[i + 1]); del a[i:i + 2]
    if '--name' in a: i = a.index('--name'); name = a[i + 1]; del a[i:i + 2]
    pic = a[0]; x0, x1, y0, y1 = [int(v) for v in a[1:5]]
    raw = open(pic, 'rb').read(); im = Image.open(pic).convert('RGB')
    print(f'picture: {name or pic}; {len(raw)} bytes, sha256 {hashlib.sha256(raw).hexdigest()[:16]}, {im.size[0]} x {im.size[1]} px')
    print(f'box given by hand: x {x0}..{x1}, y {y0}..{y1}')
    if scale is not None:
        w, h = im.size; im = im.resize((round(w * scale), round(h * scale)), Image.BOX)
        x0, x1, y0, y1 = [round(v * scale) for v in (x0, x1, y0, y1)]
        print(f'scale {scale:.4f}: picture brought to {im.size[0]} x {im.size[1]} px; box x {x0}..{x1}, y {y0}..{y1}')
    p = np.asarray(im).astype(float); L = 0.2126 * p[..., 0] + 0.7152 * p[..., 1] + 0.0722 * p[..., 2]; H = L.shape[0]
    W = x1 - x0 + 1; near = max(1, round(0.03 * W)); beside = max(2, round(0.06 * W)); mid = (x0 + x1) // 2
    print(f'W {W}, near {near}, beside {beside}, the box\'s middle column {mid}')
    depth = {}; rowof = {}
    for x in range(x0, x1 + 1):
        col = L[y0:y1 + 1, x]; yl = y0 + int(np.argmin(col)); line = L[yl, x]
        lips = (L[max(0, yl - beside), x] + L[min(H - 1, yl + beside), x]) / 2
        depth[x] = 1 - line / lips if lips > 0 else 0.0
        ys = list(range(max(0, yl - near), min(H - 1, yl + near) + 1)); wt = [max(0.0, lips - L[y, x]) for y in ys]
        rowof[x] = sum(y * w for y, w in zip(ys, wt)) / sum(wt) if sum(wt) > 0 else float(yl)
    if depth[mid] < 0.15:
        print(f'NO LINE: the middle column\'s depth is {depth[mid]:.3f}, under 0.15'); return
    a0 = mid
    while a0 - 1 >= x0 and depth[a0 - 1] >= 0.15: a0 -= 1
    b0 = mid
    while b0 + 1 <= x1 and depth[b0 + 1] >= 0.15: b0 += 1
    n = b0 - a0
    print(f'the line: columns {a0}..{b0} ({n + 1} columns, {n} between the two ends); ' + ('the left end stands on the box\'s edge; ' if a0 == x0 else '') + ('the right end stands on the box\'s edge; ' if b0 == x1 else '') + f'depth least {min(depth[x] for x in range(a0, b0 + 1)):.3f}, middle value {float(np.median([depth[x] for x in range(a0, b0 + 1)])):.3f}')
    if n < 8:
        print('TOO SHORT: fewer than 9 columns; no height is given'); return
    m = (a0 + b0) // 2; mr = float(np.mean([rowof[x] for x in (m - 1, m, m + 1)]))
    lr = float(np.mean([rowof[x] for x in range(a0, a0 + 3)])); rr = float(np.mean([rowof[x] for x in range(b0 - 2, b0 + 1)]))
    print(f'rows: left end {lr:.2f} (columns {a0}..{a0 + 2}), middle {mr:.2f} (columns {m - 1}..{m + 1}), right end {rr:.2f} (columns {b0 - 2}..{b0})')
    print(f'HEIGHTS above the middle, over the {n} columns: left end {(mr - lr) / n:+.4f}, right end {(mr - rr) / n:+.4f}')
    print('the line\'s rows, column by column: ' + ' '.join(f'{rowof[x]:.1f}' for x in range(a0, b0 + 1)))
    print('depth, column by column over the box: ' + ' '.join(f'{depth[x]:.2f}' for x in range(x0, x1 + 1)))

main()
