#!/usr/bin/env python3
"""chin_depth_and_dark_band.py: the chin's depth and the dark band on the chin's underside, each over the
mouth's width, on one still of the open mouth and on a copy of F3, by the rules reader ty8 wrote for sheet
m223 (his answer of Dec 8; the lead's 6:23 AM mail puts both on the list as rows red first).

  python3 -B chin_depth_and_dark_band.py --still S.png [--box 600,520,1040,760] --copy /tmp/ap/F3.png
        [--copy-box 1589,493,2029,733] [--says "..."] --out OUT.json

The copy is a COPY of F3 outside the tree (never a file inside references/approved/).
Lum = mean of R, G, B. Everything is read inside the box (the cell), origin at its top left corner.

The reader's rules, as this tool does them (the same in every cell):
  W      the mouth's width: the x extent of the joined piece inside the mouth. Cell: px with Lum < 25, the
         largest joined piece that touches neither side nor the foot of the cell and whose middle lies in
         the cell's upper half (the rough tier's glossy black collar is a larger piece, lower down). Copy: px with Lum < 80 and
         G < 0.5 R, the largest joined piece.
  xm     the middle of W; a band 7 px wide round it is averaged row by row for all up-down readings.
  lip    the lower lip's upper edge: cell: the first row under the black with R >= 245; copy: the first
         row under the dark inside, below the lower teeth, where G/R falls under 0.70. Its lower edge: the
         lowest row of the lip's reddest stretch (G/R within 0.02 of its least value, joined rows).
  edge   the chin's lower edge. Cell: the strongest up-down Lum step from dark to lighter (3 rows under
         less 3 rows over), over 18 Lum, skin colour under it, followed column by column from xm while it
         moves 3 px or less a column. Copy (no hard step): the sharpest Lum valley (Lum smoothed 1.5 px, the
         greatest second difference, over 3 Lum deep), followed the same way. The chin's lowest point: the
         lowest point of that line inside the mouth's width.
  depth  the chin's lowest point less the lip's lower edge, over W.
  band   the fold: the darkest row between the chin's brightest row and the chin's lower edge at xm (3 rows
         under it too). Its shoulder: going up from the darkest row, the highest Lum reached before Lum (smoothed
         1.5 px for this one test) falls more than 3 under its own highest so far. The band: the joined rows round the darkest row whose Lum is under halfway
         between the darkest row and the shoulder. Its height over W. (On the reader's cells the shoulder is
         the chin's brightest row; on the copy it is the roll just over the crease. One rule gives both of
         his numbers, MEASURED on the copy (0.035 W; his 0.035) and on the pair's film laugh (0.09 to
         0.10 W; his row 12, 0.10 to 0.11).)
  bandByTheChinsBrightestRow: the same joined rows with halfway taken between the darkest row and the chin's
         brightest row (the reader's own words for his cells). It is written beside the band, because the
         shoulder's walk can stop short of the brightest row (it does on the rough laugh) and because on the
         copy this second rule runs on down the neck: the two rules are not one, and each is said.
Numbers are written as numbers or null; nothing here says pass or fail.
"""
import argparse, hashlib, json, os, subprocess, sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

HERE = os.path.dirname(os.path.abspath(__file__))


def sha(p):
    return hashlib.sha256(open(p, 'rb').read()).hexdigest()


def piece(mask, free_sides):
    lab, n = ndi.label(mask)
    best = None
    h, w = mask.shape
    for i in range(1, n + 1):
        ys, xs = np.nonzero(lab == i)
        if free_sides and (xs.min() == 0 or xs.max() == w - 1 or ys.max() == h - 1 or ys.mean() >= h / 2):
            continue
        if best is None or len(xs) > best[0]:
            best = (len(xs), int(xs.min()), int(xs.max()), int(ys.min()), int(ys.max()))
    return best


def read(a, kind):
    L = a.mean(2)
    h, w = L.shape
    if kind == 'cell':
        p = piece(L < 25, True)
    else:
        p = piece((L < 80) & (a[..., 1] < 0.5 * a[..., 0]), False)
    if p is None:
        return {'W': None, 'why': 'no joined piece inside the mouth'}
    n, x0, x1, y0, y1 = p
    W = x1 - x0 + 1
    xm = (x0 + x1) // 2
    b = a[:, xm - 3:xm + 4].mean(1)
    bl = b.mean(1)
    gr = b[:, 1] / np.maximum(b[:, 0], 1)
    # the foot of the inside at xm
    if kind == 'cell':
        ins = np.nonzero(L[:, xm - 3:xm + 4].mean(1) < 25)[0]
    else:
        ins = np.nonzero((bl < 80) & (gr < 0.5))[0]
    if len(ins) == 0:
        return {'W': W, 'xm': xm, 'why': 'no inside at the middle column'}
    top, foot = int(ins.min()), int(ins.max())
    lip_up = None
    if kind == 'cell':
        for y in range(foot + 1, h):
            if b[y, 0] >= 245:
                lip_up = y
                break
    else:
        # below the lower teeth: the teeth are the rows with G/R over 0.75 under the inside
        y = foot + 1
        seen_teeth = False
        while y < h:
            if gr[y] > 0.75:
                seen_teeth = True
            elif seen_teeth and gr[y] < 0.70:
                lip_up = y
                break
            y += 1
    if lip_up is None:
        return {'W': W, 'xm': xm, 'why': 'no lower lip under the inside'}
    # the lip's reddest stretch: least G/R in the 0.35 W under the lip's upper edge
    span = slice(lip_up, min(h, lip_up + int(0.35 * W)))
    least = float(gr[span].min())
    yl = lip_up + int(np.argmin(gr[span]))
    lo = yl
    while lo + 1 < h and gr[lo + 1] <= least + 0.02:
        lo += 1
    lip_low = lo

    def skin(px):
        return px[0] > 120 and px[0] > px[1] > px[2] and 0.5 < px[1] / max(px[0], 1) < 0.9

    Ls = ndi.gaussian_filter1d(L, 1.5, axis=0)

    def edge_at(x, near=None):
        col = L[:, x]
        best = None
        ya = lip_low + int(0.15 * W) if near is None else max(3, near - 3)
        yb = h - 5 if near is None else min(h - 5, near + 3)
        for y in range(ya, yb + 1):
            if kind == 'cell':
                s = col[y + 1:y + 4].mean() - col[y - 2:y + 1].mean()
                if s > 18 and skin(a[min(h - 1, y + 3), x]) and (best is None or s > best[0]):
                    best = (float(s), y)
            else:
                c = Ls[:, x]
                if a[y, x, 1] / max(a[y, x, 0], 1) > 0.8:
                    continue
                s = c[y - 3] + c[y + 3] - 2 * c[y]
                if s > 3 and c[y] <= c[y - 1] and c[y] <= c[y + 1] and (best is None or s > best[0]):
                    best = (float(s), y)
        return best

    e = edge_at(xm)
    if e is None:
        return {'W': W, 'xm': xm, 'lipLowerEdgeY': lip_low, 'why': 'no lower edge of the chin at the middle column'}
    line = {xm: e[1]}
    for step in (-1, 1):
        x, y = xm, e[1]
        while x0 <= x + step <= x1:
            x += step
            f = edge_at(x, y)
            if f is None:
                break
            y = f[1]
            line[x] = y
    xs = sorted(line)
    low_x = max(xs, key=lambda x: line[x])
    low_y = line[low_x]
    # the fold
    bright_y = lip_low + int(np.argmax(bl[lip_low:e[1] + 1]))
    seg = slice(bright_y, min(h, e[1] + 4))
    dark_y = bright_y + int(np.argmin(bl[seg]))
    dark = float(bl[dark_y])
    sm = ndi.gaussian_filter1d(bl, 1.5)
    top_s, top_l, y, worst = float(sm[dark_y]), dark, dark_y, 0.0
    while y - 1 >= lip_low:
        y -= 1
        if sm[y] > top_s:
            top_s = float(sm[y])
        elif y < dark_y - 2 and sm[y] < top_s - 3:
            break
        elif y < dark_y - 2:
            worst = max(worst, top_s - float(sm[y]))
        top_l = max(top_l, float(bl[y]))
    half = (dark + top_l) / 2
    ya = yb = dark_y
    while ya - 1 >= 0 and bl[ya - 1] < half:
        ya -= 1
    while yb + 1 < h and bl[yb + 1] < half:
        yb += 1
    half2 = (dark + float(bl[bright_y])) / 2
    yc = yd = dark_y
    while yc - 1 >= 0 and bl[yc - 1] < half2:
        yc -= 1
    while yd + 1 < h and bl[yd + 1] < half2:
        yd += 1
    return {
        'bandByTheChinsBrightestRow': {'halfway': round(half2, 1), 'rowsFromTo': [int(yc), int(yd)], 'px': int(yd - yc + 1),
                                       'overW': round((yd - yc + 1) / W, 3)},
        'W': W, 'insideXFromTo': [x0, x1], 'xm': xm, 'insideYAtXmFromTo': [top, foot],
        'lipUpperEdgeY': lip_up, 'lipLowerEdgeY': lip_low, 'lipLeastGOverR': round(least, 3),
        'lowerLipHeightOverW': round((lip_low - lip_up + 1) / W, 3),
        'chinEdgeYAtXm': e[1], 'chinEdgeFollowedXFromTo': [xs[0], xs[-1]],
        'chinLowestPoint': [int(low_x), int(low_y)],
        'depthPx': int(low_y - lip_low), 'depthOverW': round((low_y - lip_low) / W, 3),
        'chinBrightestRow': [int(bright_y), round(float(bl[bright_y]), 1)],
        'foldDarkestRow': [int(dark_y), round(dark, 1)],
        'foldOverBrightest': round(dark / float(bl[bright_y]), 3),
        'shoulderLum': round(top_l, 1), 'greatestFallOnTheWayUpThatDidNotStopIt': round(worst, 2), 'halfway': round(half, 1),
        'bandRowsFromTo': [int(ya), int(yb)], 'bandPx': int(yb - ya + 1),
        'bandOverW': round((yb - ya + 1) / W, 3),
    }


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--still', action='append', required=True, help='name=path; may be given more than once')
    ap.add_argument('--box', default='600,520,1040,760')
    ap.add_argument('--copy', required=True)
    ap.add_argument('--copy-box', default='1589,493,2029,733')
    ap.add_argument('--says', default='')
    ap.add_argument('--out', required=True)
    o = ap.parse_args()
    if '/references/approved/' in os.path.abspath(o.copy):
        sys.exit('the copy must be a copy outside the tree')
    box = [int(v) for v in o.box.split(',')]
    cbox = [int(v) for v in o.copy_box.split(',')]
    git = lambda *c: subprocess.run(['git', '-C', HERE] + list(c), capture_output=True, text=True).stdout
    doc = {
        'tool': 'pipeline/heads/donnie/tripo/chin_depth_and_dark_band.py', 'toolSha256': sha(os.path.abspath(__file__)),
        'says': o.says,
        'rules': "reader ty8's for sheet m223, as this tool's text writes them",
        'checkout': {'commit': git('rev-parse', 'HEAD').strip(),
                     'filesThatDifferFromTheCommit': len([l for l in git('status', '--short').splitlines() if l.strip()])},
        'copy': {'still': os.path.basename(o.copy), 'sha256': sha(o.copy), 'box': cbox,
                 'reading': read(np.asarray(Image.open(o.copy).convert('RGB').crop(cbox)).astype(float), 'copy')},
        'box': box, 'stills': {},
    }
    for s in o.still:
        name, path = s.split('=', 1)
        d = {'still': os.path.basename(path), 'sha256': sha(path)}
        rec = path + '.record.json'
        if os.path.exists(rec):
            r = json.load(open(rec))
            d['head'] = r.get('head')
            d['drawerAsked'] = r.get('drawerAsked')
            d['pageCheckout'] = r.get('checkout')
            d['face'] = r.get('face')
        d['reading'] = read(np.asarray(Image.open(path).convert('RGB').crop(box)).astype(float), 'cell')
        doc['stills'][name] = d
    json.dump(doc, open(o.out, 'w'), indent=1, allow_nan=False)
    c = doc['copy']['reading']
    print('copy: W', c.get('W'), 'depth/W', c.get('depthOverW'), 'band/W', c.get('bandOverW'), 'fold', c.get('foldOverBrightest'), 'lip/W', c.get('lowerLipHeightOverW'))
    for k, d in doc['stills'].items():
        r = d['reading']
        print(k + ': W', r.get('W'), 'depth/W', r.get('depthOverW'), 'band/W', r.get('bandOverW'), 'fold', r.get('foldOverBrightest'), 'lip/W', r.get('lowerLipHeightOverW'), r.get('why', ''))


if __name__ == '__main__':
    main()
