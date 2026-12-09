#!/usr/bin/env python3
"""Where a sheet's cell lies in a still of mine: the offset (dx, dy) at which
the cell's px match the still's px best (least mean absolute difference of
the three channels), searched over a square of offsets about a first guess.
Reads only; writes one JSON. Says nothing of a look.

  --sheet PNG --cell x,y,w,h   the cell, or a part of one, in the sheet's px
  --origin x,y                 the whole cell's top left in the sheet's px
                               (default: the part's own top left); dx, dy are
                               then counted so: still px = cell px + (dx, dy)
  --still PNG                  my still
  --about dx,dy --reach N      offsets dx-N..dx+N, dy-N..dy+N
  --says TEXT --out JSON
"""
import argparse, hashlib, json
import numpy as np
from PIL import Image

def sha(p):
    return hashlib.sha256(open(p, 'rb').read()).hexdigest()

ap = argparse.ArgumentParser()
ap.add_argument('--sheet', required=True)
ap.add_argument('--cell', required=True)
ap.add_argument('--still', required=True)
ap.add_argument('--origin', default=None)
ap.add_argument('--about', required=True)
ap.add_argument('--reach', type=int, default=60)
ap.add_argument('--says', default='')
ap.add_argument('--out', required=True)
a = ap.parse_args()
cx, cy, cw, ch = [int(v) for v in a.cell.split(',')]
ax, ay = [int(v) for v in a.about.split(',')]
ox, oy = [int(v) for v in a.origin.split(',')] if a.origin else (cx, cy)
px, py = cx - ox, cy - oy   # the part's top left in the cell's px
sh = np.asarray(Image.open(a.sheet).convert('RGB')).astype(np.int16)
st = np.asarray(Image.open(a.still).convert('RGB')).astype(np.int16)
cell = sh[cy:cy + ch, cx:cx + cw]
assert cell.shape[:2] == (ch, cw), cell.shape
H, W = st.shape[:2]
rows = []
for dy in range(ay - a.reach, ay + a.reach + 1):
    if dy + py < 0 or dy + py + ch > H:
        continue
    for dx in range(ax - a.reach, ax + a.reach + 1):
        if dx + px < 0 or dx + px + cw > W:
            continue
        d = np.abs(st[dy + py:dy + py + ch, dx + px:dx + px + cw] - cell)
        rows.append((float(d.mean()), int(d.max()), dx, dy))
rows.sort()
best = rows[0]
at_about = [r for r in rows if r[2] == ax and r[3] == ay]
out = {
    'says': a.says,
    'sheet': {'sha256': sha(a.sheet), 'px': [int(sh.shape[1]), int(sh.shape[0])]},
    'partInSheetPx': {'x': cx, 'y': cy, 'w': cw, 'h': ch},
    'wholeCellsTopLeftInSheetPx': [ox, oy],
    'partInCellPx': {'x': px, 'y': py, 'w': cw, 'h': ch},
    'still': {'sha256': sha(a.still), 'px': [W, H]},
    'offsetsRead': len(rows),
    'best': {'dx': best[2], 'dy': best[3],
             'meanAbsDifference': round(best[0], 3), 'greatestDifference': best[1]},
    'nextBest': [{'dx': r[2], 'dy': r[3], 'meanAbsDifference': round(r[0], 3)}
                 for r in rows[1:4]],
    'atTheFirstGuess': ({'dx': ax, 'dy': ay,
                         'meanAbsDifference': round(at_about[0][0], 3),
                         'greatestDifference': at_about[0][1]} if at_about else None),
    'aCellPxToAStillPx': 'still x = cell x + %d ; still y = cell y + %d' % (best[2], best[3]),
}
json.dump(out, open(a.out, 'w'), indent=1)
print('best dx %d dy %d mean %.3f greatest %d ; at the first guess mean %s ; next %s' % (
    best[2], best[3], best[0], best[1],
    out['atTheFirstGuess'] and out['atTheFirstGuess']['meanAbsDifference'],
    [(r['dx'], r['dy'], r['meanAbsDifference']) for r in out['nextBest']]))
