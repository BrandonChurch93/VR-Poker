#!/usr/bin/env python3
"""light_parts_read.py: reads px out of light_parts_still.mjs's stills (B2189 (3)).
  python3 light_parts_read.py --dir DIR [--dir2 DIR_WITH_NO_SCLERA_FILL] --px "x,y;x,y" --names "ball;lid" --out READING.json
For each px: the colour as the page draws it, and with each part taken away; the colour is also given back in linear light (sRGB curve
undone) so that parts can be compared (the page's tone curve is NOT undone: the numbers are what the picture holds, not the light's)."""
import argparse, json, os
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('--dir', required=True); ap.add_argument('--dir2'); ap.add_argument('--px', required=True); ap.add_argument('--names', default=''); ap.add_argument('--out')
a = ap.parse_args()
px = [tuple(int(v) for v in p.split(',')) for p in a.px.split(';')]; names = a.names.split(';') if a.names else [f'{x},{y}' for x, y in px]
lin = lambda c: round(((c / 255 + 0.055) / 1.055) ** 2.4 if c / 255 > 0.04045 else c / 255 / 12.92, 4)
lum = lambda c: round(0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2], 1)
def read(d, tag=''):
    rec = json.load(open(os.path.join(d, 'record.json'))); out = {}
    for part in rec['pngSha256']:
        f = os.path.join(d, part + '.png')
        if not os.path.exists(f): continue
        im = Image.open(f).convert('RGB')
        out[part + tag] = {n: {'colour': list(im.getpixel(p)), 'lum': lum(im.getpixel(p)), 'linear': [lin(c) for c in im.getpixel(p)]} for n, p in zip(names, px)}
    return rec, out
rec, parts = read(a.dir)
if a.dir2:
    rec2, p2 = read(a.dir2, '_and_sclera_fill_served_as_zero'); parts.update({k: v for k, v in p2.items() if k.startswith(('asis_and', 'no_lamp_and', 'no_shadows_and'))})
res = {'tool': 'pipeline/heads/donnie/tripo/light_parts_read.py', 'stills': {k: rec[k] for k in ('checkout', 'tier', 'head', 'camera', 'px', 'lookHeldOnM', 'state', 'drawerAsked', 'lookJsonSha256', 'lights', 'pageErrors')},
       'px': dict(zip(names, [list(p) for p in px])), 'parts': parts}
for part, v in parts.items(): print(f'{part:48s}', '  '.join(f"{n} {tuple(r['colour'])} lum {r['lum']}" for n, r in v.items()))
if a.out: json.dump(res, open(a.out, 'w'), indent=1)
