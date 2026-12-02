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
json.dump(res, open(os.path.join(OUT, 'shares.json'), 'w'), indent=1)
print('SHARE'.ljust(34), 'P1'.rjust(8), 'built'.rjust(8), 'gap'.rjust(8))
for k in keys:
    g = res['gaps (built minus P1)'][k]
    print(k.ljust(34), f"{res['P1'][k]:8.4f} {res['built'][k]:8.4f} {g:+8.4f}", 'MORE THAN 0.05 OFF' if abs(g) > 0.05 else '')
print('pixels P1', {k: v for k, v in res['P1'].items() if k.endswith('Px')})
print('pixels built', {k: v for k, v in res['built'].items() if k.endswith('Px')})
