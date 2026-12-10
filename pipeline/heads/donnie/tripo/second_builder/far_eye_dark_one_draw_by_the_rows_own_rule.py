"""far_eye_dark_one_draw_by_the_rows_own_rule.py: far_eye_dark.py's own rule on ONE still (no 'held in two draws of three'): the dark =
px of lum under 40 inside --box (x1 and y1 not counted) joined by their sides to the box's darkest px; set inside = a px of the box that
is not of the dark and has the dark on three or four of its four sides. Lum = 0.2126 R + 0.7152 G + 0.0722 B. It is not the row: one
draw, any page commit; it stands against no bar and says nothing of how the eye looks.

    python3 far_eye_dark_one_draw_by_the_rows_own_rule.py --box x0,y0,x1,y1 --out O.json NAME=STILL.png [NAME=STILL.png ...]
"""
import argparse, hashlib, json, os
import numpy as np
from PIL import Image

ap = argparse.ArgumentParser()
ap.add_argument('--box', required=True)
ap.add_argument('--out', required=True)
ap.add_argument('stills', nargs='+')
a = ap.parse_args()
x0, y0, x1, y1 = [int(v) for v in a.box.split(',')]
rows = {}
for s in a.stills:
    name, still = s.split('=', 1)
    rec = json.load(open(still + '.record.json'))
    px = np.asarray(Image.open(still).convert('RGB')).astype(float)
    lum = (0.2126 * px[..., 0] + 0.7152 * px[..., 1] + 0.0722 * px[..., 2])[y0:y1, x0:x1]
    h, w = lum.shape
    sy, sx = np.unravel_index(int(np.argmin(lum)), lum.shape)
    dark = np.zeros(lum.shape, bool); todo = [(sy, sx)]
    while todo:
        y, x = todo.pop()
        if y < 0 or x < 0 or y >= h or x >= w or dark[y, x] or lum[y, x] >= 40: continue
        dark[y, x] = True; todo += [(y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)]
    inside = []
    for y in range(h):
        for x in range(w):
            if dark[y, x]: continue
            n = sum(1 for (yy, xx) in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)) if 0 <= yy < h and 0 <= xx < w and dark[yy, xx])
            if n >= 3: inside.append({'px': [x0 + x, y0 + y], 'lum': round(float(lum[y, x]), 1), 'colour': [int(v) for v in px[y0 + y, x0 + x]], 'darkSides': n})
    rows[name] = {'still': still, 'stillSha256': hashlib.sha256(open(still, 'rb').read()).hexdigest(), 'headSha256': rec['head']['sha256'],
                  'pageCommit': rec['checkout']['commit'], 'filesThatDifferFromTheCommit': rec['checkout']['filesThatDifferFromTheCommit'],
                  'drawerAsked': rec.get('drawerAsked'), 'fovDeg': rec['camera']['fovDeg'], 'pageEyeLookKept': rec['eyeballs'].get('pageEyeLookKept'),
                  'darkPx': int(dark.sum()), 'setInsideTheDark': inside, 'overLum100SetInsideTheDark': [p for p in inside if p['lum'] > 100],
                  'lumOver100InTheBox': int((lum > 100).sum())}
    r = rows[name]
    print(name, r['headSha256'][:8], r['pageCommit'][:8], 'dark', r['darkPx'], 'set inside', len(inside), 'of them over lum 100', len(r['overLum100SetInsideTheDark']),
          [(p['px'], p['lum']) for p in inside][:6])
json.dump({'tool': 'pipeline/heads/donnie/tripo/second_builder/far_eye_dark_one_draw_by_the_rows_own_rule.py',
           'says': 'one draw a name; the rule of far_eye_dark.py without held; no bar', 'box': [x0, y0, x1, y1], 'rows': rows}, open(a.out, 'w'), indent=1)
