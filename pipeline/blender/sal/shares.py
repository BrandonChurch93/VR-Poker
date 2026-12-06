"""Sal's proportions put to a measure, like for like: the COPY of P1 (front figure) against the built standing front still.

  python3 pipeline/blender/sal/shares.py out/work/sal [film]

Every number is a share, so the two pictures need no common scale. The same rules read both pictures:
  the figure      every pixel that differs from the plain ground (as outline.py)
  standing height top row of the figure to its lowest row
  neck row        the narrowest row between 0.10 and 0.30 of the height: under the ears, above the shoulders
  head height     top row to the neck row;   head width: the widest row above the neck row (the head's own widest row,
                  at the ears). Until Dec 2, 7:38 AM MT the rule took the widest row of the top 0.18 of the height, which
                  on P1 is the last row of that window, where the collar and the shoulders begin (found by the head's
                  builder): that read the collar line as the head's width. Mended here; the lead's ruling B104.
  shoulder width  the figure's width at 0.24 of the standing height (the height of the shoulder joints; the row the first
                  rule read on both pictures). A second number, the width 0.06 of the height under the neck row, is kept
                  as shoulderUnderNeck: it tells how soon under the head the figure reaches its shoulders' width
  hand            the skin-coloured pixels (red over blue by more than 35, red over 120) between 0.35 and 0.80 of the
                  height and outside the middle third of the figure's width: its height as it hangs, top to lowest tip.
                  This is the hand as it hangs in the picture, fingers curled as they are, not a hand laid flat.
It writes out/work/sal/shares.json and prints the table. Where a share is more than 0.05 off P1 it says so.

THE ONE RULE (HANDOVER.md A.6.1; the lead's B258: "the smoke out, the chin and not the neck row"), read by this code
since Dec 2, 3:10 PM MT. The rules above stay as the first table, for the record: on P1 their head width holds 43 px of
plain ground and cigar smoke and their head height stops on the jowls, 53 px over the chin. The second table is read so:
  the head run    in one row, the unbroken run of pixels that are not plain ground and that holds the head's middle
                  column (gaps under 0.004 of the height are closed: a highlight). Skin counts: the bar is 40 on P1
                  (pale skin is 76 off its ground), 14 on the still. Smoke beside the head is not in the run: plain
                  ground lies between. The middle column is the middle of the run at the neck row.
  neck row        the narrowest head run between 0.10 of the height and the row where the run, going down from its
                  widest row of the top 0.13, is first 1.05 of that (the shoulders are reached)
  with the ears   the widest head run over the neck row
  ear tops        from the first row where the run is 0.85 of that, down to the widest row: the row before the largest
                  growth of the run over 0.008 of the height
  under the lobes from the widest row down to the neck row: the row after the largest fall of the run over 0.008 of the height
  over the ears   the widest head run from the crown to the ear tops (the hair band is in it)
  without the ears  the widest head run from under the lobes to the neck row, in the rows that lie evenly about the
                  middle column (the two halves differ by no more than 0.015 of the run): a cigar at the mouth makes a
                  row uneven, and is left out so
  crown to chin   the top row of the head to the chin's row. A.6.1 rule 4 names two ways and both are here:
                  'fold' (P1, a drawing): the darkest row of the middle columns (0.02 of the height each side) from
                  the neck row down 0.04 of the height; 'narrowest' (the still, which has no fold): the neck row,
                  where the outline stops narrowing
  shoulder corners  the whole outline, each side, going down from the neck row: the first row where the edge, having
                  gone out by more than 1.5 px a row, goes out by less than 1 px a row over the next 0.01 of the height
Six ruled lines come from it (with the ears, without, over the ears, crown, chin, shoulder corners): rule_sheet.py draws them.
"""
import json
import os
import sys
import numpy as np
from PIL import Image

sys.path.insert(0, os.path.dirname(__file__))
OUT = sys.argv[1]
LEVEL = sys.argv[2] if len(sys.argv) > 2 else 'film'
P1_DIFF, BUILT_DIFF = 80, 14


def mask_of(im, diff):
    a = np.asarray(im.convert('RGB')).astype(int)
    ground = np.median(np.vstack([a[:8].reshape(-1, 3), a[:, :8].reshape(-1, 3), a[:, -8:].reshape(-1, 3)]), axis=0)
    return np.abs(a - ground).sum(2) > diff, a


def figures(m, min_w):
    cols = m.sum(0) > max(3, m.shape[0] * 0.004)
    out, start = [], None
    for x, c in enumerate(list(cols) + [False]):
        if c and start is None:
            start = x
        if not c and start is not None:
            if x - start >= min_w:
                out.append((start, x))
            start = None
    return out


def measure(m, a):
    rows = np.where(m.sum(1) > max(2, m.shape[1] * 0.01))[0]
    top, bot = int(rows.min()), int(rows.max())
    h = bot - top + 1

    def span(r):
        xs = np.where(m[r])[0]
        return (int(xs.min()), int(xs.max())) if len(xs) else (0, 0)
    wid = np.array([span(r)[1] - span(r)[0] + 1 for r in range(top, bot + 1)], float)
    lim = int(h * 0.30)
    lo = int(h * 0.10)
    k_neck = lo + int(np.argmin(wid[lo:lim]))                    # the narrowest row under the ears
    k_head = int(np.argmax(wid[:k_neck + 1]))                    # the head's own widest row, above it
    head_h, head_w = k_neck + 1, float(wid[k_head])
    k_sh = int(round(h * 0.24))
    sh_w = float(wid[k_sh])
    under = float(wid[k_neck + int(round(h * 0.06))])
    # the hands
    x0, x1 = span(top + int(h * 0.5))
    cols = np.where(m.any(0))[0]
    fx0, fx1 = int(cols.min()), int(cols.max())
    third = (fx1 - fx0) / 3
    skin = (a[:, :, 0] - a[:, :, 2] > 35) & (a[:, :, 0] > 120) & m
    skin[:top + int(h * 0.35)] = False
    skin[top + int(h * 0.80):] = False
    skin[:, int(fx0 + third):int(fx1 - third)] = False
    hands = []
    for lo, hi in ((fx0, int(fx0 + third)), (int(fx1 - third), fx1 + 1)):
        part = skin[:, lo:hi]
        rr = np.where(part.sum(1) >= 3)[0]
        if len(rr):
            hands.append(int(rr.max() - rr.min() + 1))
    hand = float(np.mean(hands)) if hands else 0.0
    return {'heightPx': h, 'headHeightPx': head_h, 'headWidthPx': head_w, 'shoulderWidthPx': sh_w, 'handPx': hand, 'handsPx': hands,
            'neckRowShare': round(k_neck / h, 4), 'neckWidthPx': float(wid[k_neck]), 'headWidestRowShare': round(k_head / h, 4),
            'headWidth/headHeight': round(head_w / head_h, 4),
            'shoulderUnderNeck/standingHeight': round(under / h, 4),
            'headHeight/standingHeight': round(head_h / h, 4),
            'headWidth/shoulderWidth': round(head_w / sh_w, 4),
            'hand/headHeight': round(hand / head_h, 4),
            'hand/standingHeight': round(hand / h, 4),
            'shoulderWidth/standingHeight': round(sh_w / h, 4),
            'headWidth/standingHeight': round(head_w / h, 4)}


def one_rule(im, diff, chin, x0=0, x1=None):
    """The one rule of A.6.1 on one picture. Returns each length as px, its row and its two ends (the whole picture's x, y)."""
    m, a = mask_of(im, diff)
    x1 = x1 or m.shape[1]
    keep = np.zeros_like(m)
    keep[:, x0:x1] = m[:, x0:x1]
    m = keep
    rows = np.where(m.sum(1) > max(2, (x1 - x0) * 0.01))[0]
    top, bot = int(rows.min()), int(rows.max())
    h = bot - top + 1
    gap = max(2, int(round(h * 0.004)))

    def runs(r):
        xs = np.where(m[r])[0]
        out = []
        if len(xs):
            s0 = p0 = int(xs[0])
            for x in xs[1:]:
                x = int(x)
                if x - p0 > gap:
                    out.append((s0, p0))
                    s0 = x
                p0 = x
            out.append((s0, p0))
        return out

    def run_at(r, c):
        for s0, e0 in runs(r):
            if s0 <= c <= e0:
                return s0, e0
        return None
    # the head's middle column: twice, from the longest run at 0.08 of the height, then from the neck row
    r0 = top + int(h * 0.08)
    s0, e0 = max(runs(r0), key=lambda t: t[1] - t[0])
    c = (s0 + e0) // 2
    for _ in range(2):
        head = {r: run_at(r, c) for r in range(top, top + int(h * 0.30) + 1)}
        wid = {r: (v[1] - v[0] + 1) if v else 0 for r, v in head.items()}
        r_w = max((r for r in head if r <= top + int(h * 0.13)), key=lambda r: wid[r])     # the ears stand in the top 0.13
        reach = next((r for r in head if r > r_w and wid[r] > 1.05 * wid[r_w]), max(head))   # the shoulders are reached
        band = [r for r in head if top + int(h * 0.10) <= r < reach and wid[r] > 0]
        neck = min(band, key=lambda r: wid[r])
        c = (head[neck][0] + head[neck][1]) // 2
    crown = min(r for r in head if wid[r] > 0)
    k = max(2, int(round(h * 0.008)))
    over_neck = [r for r in head if crown <= r < neck]
    r_w = max(over_neck, key=lambda r: wid[r])
    first = min(r for r in over_neck if wid[r] >= 0.85 * wid[r_w])
    ear_top = max(range(first, max(first + 1, r_w - k + 1)), key=lambda r: wid[r + k] - wid[r])
    lobe = min(range(r_w, neck - k + 1), key=lambda r: wid[r + k] - wid[r]) + k
    r_over = max(range(crown, ear_top + 1), key=lambda r: wid[r])
    even = [r for r in range(lobe, neck + 1) if wid[r] and abs((head[r][1] - c) - (c - head[r][0])) <= 0.015 * wid[r]]
    r_no = max(even, key=lambda r: wid[r]) if even else neck
    if chin == 'fold':
        half = int(round(h * 0.02))
        lum = {r: float(a[r, c - half:c + half + 1].sum()) for r in range(neck, neck + int(h * 0.04) + 1)}
        r_chin = min(lum, key=lambda r: lum[r])
    else:
        r_chin = neck
    # the shoulder corners, on the whole outline
    def edge(r, side):
        xs = np.where(m[r])[0]
        return int(xs.min()) if side < 0 else int(xs.max())
    n = max(2, int(round(h * 0.01)))
    corners = []
    for side in (-1, 1):
        fast, at = False, None
        for r in range(neck, top + int(h * 0.45)):
            out1 = (edge(r + 1, side) - edge(r, side)) * side
            outn = (edge(r + n, side) - edge(r, side)) * side / n
            if out1 > 1.5 or (edge(r + 3, side) - edge(r, side)) * side / 3 > 1.5:
                fast = True
            elif fast and outn < 1.0:
                at = (edge(r, side), r)
                break
        corners.append(at)

    def line(r):
        return {'px': wid[r], 'y': int(r), 'x': [int(head[r][0]), int(head[r][1])]}
    res = {'standingPx': h, 'rows': [top, bot], 'middleColumn': int(c), 'neckRow': int(neck), 'earTopsRow': int(ear_top), 'underTheLobesRow': int(lobe),
           'withTheEars': line(r_w), 'withoutTheEars': line(r_no), 'overTheEars': line(r_over),
           'crownToChin': {'px': r_chin - crown + 1, 'y': [int(crown), int(r_chin)], 'chinBy': chin},
           'shoulderCorners': {'px': corners[1][0] - corners[0][0] + 1, 'left': list(corners[0]), 'right': list(corners[1])}}
    res['shares of standing'] = {kk: round(res[kk]['px'] / h, 4) for kk in ('withTheEars', 'withoutTheEars', 'overTheEars', 'crownToChin', 'shoulderCorners')}
    res['withTheEars/shoulderCorners'] = round(res['withTheEars']['px'] / res['shoulderCorners']['px'], 4)
    return res


p1 = Image.open(os.path.join(OUT, 'ref', 'P1.png'))
m, a = mask_of(p1, P1_DIFF)
figs = figures(m, p1.width * 0.08)
x0, x1 = figs[0]
res = {'P1': measure(m[:, x0:x1], a[:, x0:x1])}
im = Image.open(os.path.join(OUT, 'stills', f'standing.{LEVEL}.front.png'))
mm, aa = mask_of(im, BUILT_DIFF)
res['built'] = measure(mm, aa)
keys = ['headHeight/standingHeight', 'headWidth/shoulderWidth', 'hand/headHeight', 'hand/standingHeight',
        'shoulderWidth/standingHeight', 'headWidth/standingHeight', 'headWidth/headHeight',
        'shoulderUnderNeck/standingHeight', 'neckRowShare', 'headWidestRowShare']
res['gaps (built minus P1)'] = {k: round(res['built'][k] - res['P1'][k], 4) for k in keys}
res['over 0.05 off P1'] = [k for k in keys if abs(res['gaps (built minus P1)'][k]) > 0.05]
res['oneRule'] = {'P1': one_rule(p1, 40, 'fold', x0, x1), 'built': one_rule(im, BUILT_DIFF, 'narrowest')}
json.dump(res, open(os.path.join(OUT, 'shares.json'), 'w'), indent=1)
print('SHARE'.ljust(34), 'P1'.rjust(8), 'built'.rjust(8), 'gap'.rjust(8))
for k in keys:
    g = res['gaps (built minus P1)'][k]
    print(k.ljust(34), f"{res['P1'][k]:8.4f} {res['built'][k]:8.4f} {g:+8.4f}", 'MORE THAN 0.05 OFF' if abs(g) > 0.05 else '')
print('pixels P1', {k: v for k, v in res['P1'].items() if k.endswith('Px')})
print('pixels built', {k: v for k, v in res['built'].items() if k.endswith('Px')})

# the one rule of A.6.1, read by code on both pictures (MEASURED by this run; the rows are the whole picture's)
R = res['oneRule']
print()
print('THE ONE RULE (A.6.1): each length in px (row y, x to x), its share of the standing height, P1 over built')
print('LENGTH'.ljust(20), 'P1 px (row, ends)'.ljust(30), 'share'.rjust(7), ' ', 'built px (row, ends)'.ljust(30), 'share'.rjust(7), 'P1/built'.rjust(9))
for kk in ('withTheEars', 'withoutTheEars', 'overTheEars', 'crownToChin', 'shoulderCorners'):
    cells = []
    for who in ('P1', 'built'):
        v = R[who][kk]
        if kk == 'crownToChin':
            t = f"{v['px']} (y {v['y'][0]} to {v['y'][1]}, {v['chinBy']})"
        elif kk == 'shoulderCorners':
            t = f"{v['px']} (y {v['left'][1]}/{v['right'][1]}, x {v['left'][0]} to {v['right'][0]})"
        else:
            t = f"{v['px']} (y {v['y']}, x {v['x'][0]} to {v['x'][1]})"
        cells.append((t, R[who]['shares of standing'][kk]))
    print(kk.ljust(20), cells[0][0].ljust(30), f'{cells[0][1]:7.4f}', ' ', cells[1][0].ljust(30), f'{cells[1][1]:7.4f}', f'{cells[0][1] / cells[1][1]:9.3f}')
print('head with the ears over shoulder corners: P1', R['P1']['withTheEars/shoulderCorners'], ' built', R['built']['withTheEars/shoulderCorners'])
print('rows: P1 standing', R['P1']['rows'], 'neck', R['P1']['neckRow'], 'ear tops', R['P1']['earTopsRow'], 'under the lobes', R['P1']['underTheLobesRow'],
      '| built standing', R['built']['rows'], 'neck', R['built']['neckRow'], 'ear tops', R['built']['earTopsRow'], 'under the lobes', R['built']['underTheLobesRow'])
