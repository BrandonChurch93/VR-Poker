"""The mustache's outline in a front pair made by compose_pack.py, by one rule on both halves (the sheet's tile left,
the render right).

    python3 pipeline/heads/donnie/measure_mustache.py --pair <rest_front pair.png> [--mask out.png] [--step 6]

A pixel is mustache when it is dark (luminance under 124) and brown rather than red (red minus green under 54:
lips, the line between them, nostrils and skin in shade are redder or lighter), inside the box round the mouth,
which begins 59 mm under the eye line so that the shadow under the nose is not taken with it. In each column the
mustache is the longest run of such pixels, a break of up to 5 pixels allowed inside it (a light strand), and at
least 3 pixels long; columns are kept from 6 mm beside the middle, outward and then inward, while each column's run
touches the rows of the column before it (within 4 pixels), until 3 columns in a row do not. For every `step`
millimetres from the middle the patch's top and bottom are given in millimetres under the eye line (2 pixels a
millimetre, eye line at row 250, middle at column 300), with its height there. Also: where each half ends (the
outermost column and the lowest row), the gap between the two halves at the middle (columns within 12 mm of the
middle that hold no mustache pixel between the patch's top and bottom there), how square the end is (the height of
the patch 3 mm before its outer end as a share of its height 12 mm before it: 1 is a square cut, toward 0 a point),
the band of skin under it (rows between the mustache's lower edge and the first lip-coloured pixel under it, lip
being redder than the skin: red minus green over 62 with luminance over 135), and the stripes: along a line across
each half, half way between top and bottom, the count of dark-to-light turns and their mean spacing in millimetres.
"""
import argparse
import json

import numpy as np
from PIL import Image

PX = 2.0
EYE_ROW, MID = 250, 300
BOX = (130, 368, 470, 560)                 # columns and rows of a half that may hold the mustache


def lum(a):
    return 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]


def biggest(mask):
    lab = -np.ones(mask.shape, int); best = None; n = 0
    for y0, x0 in zip(*np.where(mask)):
        if lab[y0, x0] >= 0:
            continue
        stack = [(y0, x0)]; lab[y0, x0] = n; got = []
        while stack:
            y, x = stack.pop(); got.append((y, x))
            for dy in (-1, 0, 1):
                for dx in (-1, 0, 1):
                    yy, xx = y + dy, x + dx
                    if 0 <= yy < mask.shape[0] and 0 <= xx < mask.shape[1] and mask[yy, xx] and lab[yy, xx] < 0:
                        lab[yy, xx] = n; stack.append((yy, xx))
        if best is None or len(got) > len(best):
            best = got
        n += 1
    out = np.zeros(mask.shape, bool)
    if best:
        yy, xx = zip(*best); out[list(yy), list(xx)] = True
    return out


def half(a, step):
    L = lum(a)
    m = np.zeros(L.shape, bool)
    x0, y0, x1, y1 = BOX
    sub = a[y0:y1, x0:x1]
    raw = np.zeros(L.shape, bool)
    raw[y0:y1, x0:x1] = (L[y0:y1, x0:x1] < 124) & (sub[..., 0] - sub[..., 1] < 54)
    runs = {}
    for c in range(x0, x1):
        rows = np.where(raw[:, c])[0]
        k = 0
        while k < len(rows):
            j = k
            while j + 1 < len(rows) and rows[j + 1] - rows[j] <= 6:
                j += 1
            if rows[j] - rows[k] + 1 >= 3 and (c not in runs or rows[j] - rows[k] > runs[c][1] - runs[c][0]):
                runs[c] = (rows[k], rows[j])
            k = j + 1
    for sgn in (-1, 1):
        seed = MID + sgn * 12
        for step_ in (sgn, -sgn):                          # from 6 mm beside the middle outward, then back in to the middle
            c = seed if step_ == sgn else seed - sgn; miss = 0; last = runs.get(seed)
            while x0 <= c < x1 and miss < 3 and (c - MID) * sgn >= 0:
                r = runs.get(c)
                if r is not None and (last is None or (r[0] <= last[1] + 4 and r[1] >= last[0] - 4)):
                    m[r[0]:r[1] + 1, c] = raw[r[0]:r[1] + 1, c]; m[r[0], c] = m[r[1], c] = True; miss = 0; last = r
                else:
                    miss += 1
                c += step_
    cols = np.where(m.any(0))[0]
    out = dict(pixels=int(m.sum()))
    if not len(cols):
        return out, m
    top = {int(c): int(np.where(m[:, c])[0].min()) for c in cols}
    bot = {int(c): int(np.where(m[:, c])[0].max()) for c in cols}
    mm = lambda r: round((r - EYE_ROW) / PX, 1)
    prof = {}
    for x in np.arange(-60, 60 + 1e-6, step):
        c = int(round(MID + x * PX))
        if c in top:
            prof[str(int(x))] = dict(topMm=mm(top[c]), bottomMm=mm(bot[c]), heightMm=round((bot[c] - top[c] + 1) / PX, 1))
    out["underTheEyeLineByMmFromTheMiddle"] = prof
    ends = {}
    for name, sgn in (("leftOfPicture", -1), ("rightOfPicture", 1)):
        cs = [c for c in cols if (c - MID) * sgn > 0]
        if not cs:
            continue
        end = max(cs, key=lambda c: (c - MID) * sgn)
        low = max(cs, key=lambda c: bot[c])
        h = lambda back: (bot[end - sgn * int(back * PX)] - top[end - sgn * int(back * PX)] + 1) if (end - sgn * int(back * PX)) in top else None
        h3, h12 = h(3), h(12)
        ends[name] = dict(outerEndMmFromMiddle=round(abs(end - MID) / PX, 1), lowestMm=mm(bot[low]), lowestAtMmFromMiddle=round(abs(low - MID) / PX, 1),
                          heightAt3mmBeforeTheEndOverAt12mm=round(h3 / h12, 2) if h3 and h12 else None)
    out["ends"] = ends
    # the gap at the middle
    near = [c for c in range(MID - 24, MID + 25)]
    t0 = min(top[c] for c in near if c in top); b0 = max(bot[c] for c in near if c in top)
    empty = [c for c in near if not m[t0:b0 + 1, c].any()]
    part = [c for c in near if m[t0:b0 + 1, c].sum() < 0.5 * max(m[t0:b0 + 1, k].sum() for k in near)]
    out["gapAtTheMiddle"] = dict(columnsWithNoMustachePx=len(empty), columnsUnderHalfHeightPx=len(part))
    # the band of skin between its lower edge and the lip
    band = {}
    lip = (a[..., 0] - a[..., 1] > 62) & (L > 135)
    for x in (-30, -20, -10, 10, 20, 30):
        c = int(round(MID + x * PX))
        if c in bot:
            rows = np.where(lip[bot[c] + 1:bot[c] + 60, c])[0]
            band[str(x)] = round(float(rows[0]) / PX, 1) if len(rows) else None
    out["skinBetweenItsLowerEdgeAndTheLipMm"] = band
    # stripes across each half, half way between top and bottom
    st = {}
    for name, sgn in (("leftOfPicture", -1), ("rightOfPicture", 1)):
        cs = sorted(c for c in cols if 8 < (c - MID) * sgn < 90)
        if len(cs) < 20:
            continue
        v = np.array([L[(top[c] + bot[c]) // 2, c] for c in cs])
        sm = np.convolve(v, np.ones(3) / 3, mode="same")
        turns = int(((sm[1:-1] > sm[:-2]) & (sm[1:-1] >= sm[2:]) & (sm[1:-1] > np.median(sm) + 2)).sum())
        st[name] = dict(lightCrests=turns, meanSpacingMm=round(len(cs) / PX / max(turns, 1), 2), luminanceLowHigh=[round(float(np.percentile(v, 5)), 1), round(float(np.percentile(v, 95)), 1)])
    out["stripesAcrossTheMiddleOfEachHalf"] = st
    idx = m & (L < 135)
    out["meanColour"] = [int(round(float(a[..., k][idx].mean()))) for k in range(3)]
    return out, m


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--pair", required=True); ap.add_argument("--mask"); ap.add_argument("--step", type=float, default=6)
    g = ap.parse_args()
    im = np.asarray(Image.open(g.pair).convert("RGB")).astype(float)
    W = im.shape[1] - 600
    s, ms = half(im[:, :600], g.step); r, mr = half(im[:, W:W + 600], g.step)
    print(json.dumps(dict(pair=g.pair, rule=__doc__.split("\n\n")[2].replace("\n", " "), sheet=s, render=r), indent=1))
    if g.mask:
        o = np.zeros((im.shape[0], im.shape[1], 3), np.uint8)
        o[:, :600][ms] = 255; o[:, W:W + 600][mr] = 255
        Image.fromarray(o).save(g.mask)


if __name__ == "__main__":
    main()
