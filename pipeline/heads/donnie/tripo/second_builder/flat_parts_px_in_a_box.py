#!/usr/bin/env python3
"""flat_parts_px_in_a_box.py (second builder; B5863 (3), Dec 10): which draw covers each px of a box of a still.

  python3 -B flat_parts_px_in_a_box.py --still LIT.png --box x0,y0,x1,y1 [--dark N] --out OUT.json

Reads LIT.png, LIT.flat.png and LIT.png.record.json as ring_still_that_names_the_root_on_any_tip.mjs --flat wrote them: the same frame
drawn with every seen part of the scene in one flat colour of its own (16+32k a channel by the part's number). For every px of the box
(both ends counted) the part is the one whose colour stands within 12 of the px on every channel; a px that is no part's colour (an
edge between two, or no draw) is counted apart. With over 511 parts a colour is shared and every part that holds it is named.
Printed and written for each part met: its px in the box, how many of them are dark in LIT.png (mean of r, g, b under --dark, default
40), the mean of LIT's r, g, b over its px, its name, kind, what it hangs under, its material's name and point count. Reads only.
"""
import argparse, json, hashlib
import numpy as np
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('--still', required=True); ap.add_argument('--box', required=True); ap.add_argument('--dark', type=float, default=40.0); ap.add_argument('--out', required=True)
a = ap.parse_args()
flat_path = a.still[:-4] + '.flat.png'; rec = json.load(open(a.still + '.record.json'))
lit = np.asarray(Image.open(a.still).convert('RGB')).astype(np.int32); flat = np.asarray(Image.open(flat_path).convert('RGB')).astype(np.int32)
x0, y0, x1, y1 = [int(v) for v in a.box.split(',')]
L = lit[y0:y1 + 1, x0:x1 + 1]; F = flat[y0:y1 + 1, x0:x1 + 1]
k = np.clip(np.rint((F - 16) / 32.0), 0, 7).astype(np.int32); near = np.abs(F - (16 + 32 * k)).max(axis=2) <= 12
code = k[..., 0] + 8 * k[..., 1] + 64 * k[..., 2]
parts = rec['flat']['parts']; by_code = {}
for p in parts: by_code.setdefault(p['i'] % 512, []).append(p)
mean = L.mean(axis=2); dark = mean < a.dark
rows = []
for c in np.unique(code[near]):
    m = near & (code == c); ps = by_code.get(int(c), [])
    ys, xs = np.nonzero(m)
    rows.append({'px': int(m.sum()), 'darkPx': int((m & dark).sum()), 'litMeanRgb': [round(float(v), 1) for v in L[m].mean(axis=0)], 'boxOfItsPx': [int(xs.min()) + x0, int(ys.min()) + y0, int(xs.max()) + x0, int(ys.max()) + y0],
                 'parts': [{'number': p['i'], 'name': p['name'], 'kind': p['kind'], 'under': p['under'], 'material': p['material'], 'points': p['points']} for p in ps] or 'no part holds this colour'})
rows.sort(key=lambda r: -r['px'])
sha = lambda f: hashlib.sha256(open(f, 'rb').read()).hexdigest()
out = {'tool': 'pipeline/heads/donnie/tripo/second_builder/flat_parts_px_in_a_box.py', 'still': a.still, 'stillSha256': sha(a.still), 'flat': flat_path, 'flatSha256': sha(flat_path), 'checkout': rec['checkout'], 'head': rec['head'], 'state': rec['state'], 'face': rec.get('face', {}).get('name') if isinstance(rec.get('face'), dict) else None,
       'box': [x0, y0, x1, y1], 'pxInTheBox': int(near.size), 'pxOfNoPartsColour': int((~near).sum()), 'darkUnder': a.dark, 'darkPxInTheBox': int(dark.sum()), 'darkPxOfNoPartsColour': int((dark & ~near).sum()), 'partsInTheScene': len(parts), 'coloursShared': len(parts) > 511, 'rows': rows}
json.dump(out, open(a.out, 'w'), indent=1)
print('box', out['box'], 'px', out['pxInTheBox'], 'no part', out['pxOfNoPartsColour'], 'dark', out['darkPxInTheBox'], 'parts in the scene', len(parts))
for r in rows[:12]:
    n = r['parts'] if isinstance(r['parts'], str) else ' | '.join('%s (%s; under %s)' % (p['name'], p['material'], p['under'][:70]) for p in r['parts'][:3])
    print(r['px'], 'dark', r['darkPx'], 'mean', r['litMeanRgb'], n[:230])
