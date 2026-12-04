"""A reading, no build: how the shirt's collar meets the skin at each side of the neck, by ONE written rule on two pictures
of the same view (the COPY of P1 under out/work/sal/ref/, never the approved file, and the built man's still).

  python3 pipeline/blender/sal/neck_read.py <picture> <kind: p1|built> <x0,y0,x1,y1 the neck's box> <chin row> [out.png]

THE RULE (front view; every length also as a share of W):
  A pixel is SKIN, CREAM (the shirt), CLOTH (jacket or tie), GROUND or DARK by its colour alone (the numbers are in kind()).
  W   the neck's width: the widest unbroken run of SKIN through the box's middle column, in the rows from the chin row down
      to the first row where that run ends.
  At each side (picture left, picture right), in the box:
  RIM the highest CREAM pixel (with a second CREAM pixel outside it) that has SKIN within 0.06 W on its inner side in its row.
  N1  the widest run, in the rows from RIM down by 0.10 W, of pixels that are neither SKIN nor CREAM between the last SKIN
      pixel and the first CREAM pixel going outward: the dark band between skin and collar.
  N2  the chin row minus RIM's row: how far the rim stands OVER the chin's lowest row (negative: under it).
  N3  the highest CLOTH pixel (three in a row) within 0.25 W outside RIM, its row minus RIM's row: how far the shirt's rim stands OVER the
      jacket's collar beside it (negative: the jacket stands over the rim).
  C   (the eighth builder, Dec 2, 2026) the CREAM seen between the skin and the jacket. In each row from RIM down by
      0.45 W: from the first CREAM pixel outside the neck's last SKIN pixel, going outward, the count of CREAM pixels
      before the first three CLOTH pixels in a row (or 0.60 W, or the box's edge). Given for the row where it is widest,
      and as the mean of the rows that have any. On the built still this cream is the band, the leaf and the facing
      between the two collars together: a picture cannot tell them apart (neck_gap.py's rays can).
  D   in the same rows and over the same stretch, the count of DARK pixels (the inside of the jacket, a shadow or a
      seam: a picture cannot tell which), for the row where it is widest, and the count of rows that have any.
It judges nothing.

KNOWN LIMITS (MEASURED Dec 2, 2026, on the neck-close front still of `build_body.py --neckStills`): the chin row is given
by hand, as a number read on the picture; W moves with the picture (209 px before the collar's mend, 177 after), so the
shares are rough; at picture right (his left) the rule lands on a point of the collar's leaf under the cigar's side, the
same point before and after the mend, so that side is UNKNOWN by this rule on the built still. The rays of
`neck_gap.py` (words `between`, `seen`) read the built files themselves and do not have these limits."""
import sys, colorsys
import numpy as np
from PIL import Image, ImageDraw


def kind(p, which):
    r, g, b = [int(c) / 255 for c in p]
    h, s, v = colorsys.rgb_to_hsv(r, g, b)
    h *= 360
    if which == 'p1':
        if v > 0.80 and s < 0.08:
            return 'g'
        if v < 0.33:
            return 'd'
        if 28 <= h <= 70 and 0.08 <= s <= 0.45 and v > 0.55:
            return 'c'
        if (h < 28 or h >= 345) and s >= 0.20:
            return 's'
        return 'j'
    if s < 0.035:
        return 'g'
    if v < 0.33:
        return 'd'
    if 35 <= h <= 75 and s >= 0.08 and v > 0.5:
        return 'c'
    if (h < 30 or h >= 345) and s >= 0.12:
        return 's'
    return 'j'


def read(path, which, box, chin, out=None):
    im = Image.open(path).convert('RGB')
    a = np.array(im)
    x0, y0, x1, y1 = box
    K = np.array([[kind(a[y, x], which) for x in range(x0, x1)] for y in range(y0, y1)])
    mid = (x1 - x0) // 2

    def run(y):
        if K[y, mid] != 's':
            return None
        l = mid
        while l > 0 and K[y, l - 1] == 's':
            l -= 1
        r = mid
        while r < x1 - x0 - 1 and K[y, r + 1] == 's':
            r += 1
        return l, r
    W, wy = 0, None
    y = chin - y0
    while y < y1 - y0 and run(y):
        l, r = run(y)
        if r - l + 1 > W:
            W, wy = r - l + 1, y
        y += 1
    res = {'W px': W, 'W row': wy + y0}
    marks = []
    for side, step in (('picture left (his right)', -1), ('picture right (his left)', 1)):
        rim = None
        near = max(2, int(round(0.06 * W)))
        for y in range(0, y1 - y0):
            xs = [x for x in range(1, x1 - x0 - 1) if K[y, x] == 'c' and K[y, x + step] == 'c' and (x - mid) * step > 0]
            for x in sorted(xs, key=lambda x: (x - mid) * step):
                inner = [K[y, x - step * k] for k in range(1, near + 1) if 0 <= x - step * k < x1 - x0]
                if 's' in inner:
                    rim = (x, y)
                    break
            if rim:
                break
        if rim is None:
            res[side] = 'no rim found'
            continue
        n1, n1at = 0, None
        for y in range(rim[1], min(y1 - y0, rim[1] + int(round(0.10 * W)) + 1)):
            # the last skin pixel of the neck's run on this side, then outward to the first cream
            x = mid
            last = None
            while 0 <= x < x1 - x0:
                if K[y, x] == 's':
                    last = x
                elif K[y, x] == 'c':
                    break
                x += step
            if last is None or not (0 <= x < x1 - x0):
                continue
            gap = abs(x - last) - 1
            if gap > n1:
                n1, n1at = gap, (last, x, y)
        cl = None
        for y in range(0, y1 - y0):
            for k in range(1, int(round(0.25 * W)) + 1):
                x = rim[0] + step * k
                if 1 <= x < x1 - x0 - 1 and K[y, x] == 'j' and K[y, x - 1] == 'j' and K[y, x + 1] == 'j':
                    cl = (x, y)
                    break
            if cl:
                break
        cw, cat, crows, dw, dat, drows = 0, None, [], 0, None, 0
        for y in range(rim[1], min(y1 - y0, rim[1] + int(round(0.45 * W)) + 1)):
            x = mid
            last = None
            while 0 <= x < x1 - x0:
                if K[y, x] == 's':
                    last = x
                elif K[y, x] == 'c':
                    break
                x += step
            if last is None or not (0 <= x < x1 - x0):
                continue
            nc = nd = k = 0
            while 0 <= x < x1 - x0 and k <= 0.60 * W:
                if 1 <= x < x1 - x0 - 1 and K[y, x] == 'j' and K[y, x + step] == 'j' and K[y, x + 2 * step if 0 <= x + 2 * step < x1 - x0 else x] == 'j':
                    break
                nc += K[y, x] == 'c'
                nd += K[y, x] == 'd'
                x += step
                k += 1
            if nc:
                crows.append(nc)
            if nc > cw:
                cw, cat = nc, y
            drows += nd > 0
            if nd > dw:
                dw, dat = nd, y
        res[side] = {'RIM (x, y)': (rim[0] + x0, rim[1] + y0),
                     'C cream between skin and jacket, widest px': int(cw), 'C share of W': round(cw / W, 3), 'C row': (cat + y0) if cat is not None else None,
                     'C mean px over its rows': round(float(np.mean(crows)), 1) if crows else 0.0, 'C mean share of W': round(float(np.mean(crows)) / W, 3) if crows else 0.0, 'C rows': len(crows),
                     'D dark in the same stretch, widest px': int(dw), 'D share of W': round(dw / W, 3), 'D row': (dat + y0) if dat is not None else None, 'D rows': int(drows),
                     'N1 dark band px': n1, 'N1 share of W': round(n1 / W, 3), 'N1 at (skin x, cream x, y)': (n1at[0] + x0, n1at[1] + x0, n1at[2] + y0) if n1at else None,
                     'N2 rim over the chin row px': chin - (rim[1] + y0), 'N2 share of W': round((chin - (rim[1] + y0)) / W, 3),
                     'N3 rim over the jacket px': (cl[1] - rim[1]) if cl else None, 'N3 share of W': round((cl[1] - rim[1]) / W, 3) if cl else None}
        marks.append((rim, n1at, cl))
    if out:
        k = max(1, 900 // (x1 - x0))
        c = im.crop(box).resize(((x1 - x0) * k, (y1 - y0) * k), Image.NEAREST)
        d = ImageDraw.Draw(c)
        d.line([(0, (chin - y0) * k), (c.width, (chin - y0) * k)], fill=(0, 160, 255), width=1)
        d.line([(0, (wy) * k), (c.width, (wy) * k)], fill=(0, 255, 0), width=1)
        for rim, n1at, cl in marks:
            d.ellipse([rim[0] * k - 4, rim[1] * k - 4, rim[0] * k + 4, rim[1] * k + 4], outline=(255, 0, 0), width=2)
            if n1at:
                d.line([(n1at[0] * k, n1at[2] * k), (n1at[1] * k, n1at[2] * k)], fill=(255, 255, 0), width=3)
            if cl:
                d.ellipse([cl[0] * k - 4, cl[1] * k - 4, cl[0] * k + 4, cl[1] * k + 4], outline=(255, 0, 255), width=2)
        c.save(out)
        txt = '\n'.join(f'{y + y0:5d} ' + ''.join(K[y, ::max(1, (x1 - x0) // 150)]) for y in range(0, y1 - y0, max(1, (y1 - y0) // 60)))
        open(out.replace('.png', '.map.txt'), 'w').write(txt)
    return res


if __name__ == '__main__':
    import json
    box = [int(v) for v in sys.argv[3].split(',')]
    r = read(sys.argv[1], sys.argv[2], box, int(sys.argv[4]), sys.argv[5] if len(sys.argv) > 5 else None)
    print(json.dumps(r, indent=1))
