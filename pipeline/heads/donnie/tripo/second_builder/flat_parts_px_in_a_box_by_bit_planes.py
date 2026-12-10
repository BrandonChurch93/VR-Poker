#!/usr/bin/env python3
"""flat_parts_px_in_a_box_by_bit_planes.py (second builder; B5863 (3), Dec 10): which draw covers each px of a box of a still.

  python3 -B flat_parts_px_in_a_box_by_bit_planes.py --still LIT.png --box x0,y0,x1,y1 [--dark N] --out OUT.json

Reads LIT.png, LIT.flat.bK.png, LIT.flat.all.png and LIT.png.record.json as ring_still_root_named_flat_by_bit_planes.mjs --flat wrote
them: the same frame drawn once for each bit K of the parts' numbers, a part white where that bit is 1 and black where 0, and once with
every part white. For a px the mean of r, g, b of each plane is read: over 160 is white, under 96 is black, between is an edge (two
parts in one px) and that px is counted apart as not sure. A px black in the all-white plane is no part's draw. The part's number is
the sum of its white bits. Printed and written for each part met in the box (both ends counted): its px, how many of them are dark in
LIT.png (mean of r, g, b under --dark, default 40), LIT's mean r, g, b over its px, the box of its px, its name, kind, what it hangs
under, its material's name and point count. Also the lightest black and darkest white met in the planes over the whole still, so the
two can be seen to stand apart. Reads only.
"""
import argparse, json, hashlib
import numpy as np
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('--still', required=True); ap.add_argument('--box', required=True); ap.add_argument('--dark', type=float, default=40.0); ap.add_argument('--out', required=True)
a = ap.parse_args()
base = a.still[:-4]; rec = json.load(open(a.still + '.record.json')); parts = rec['flat']['parts']; nb = rec['flat']['bitPlanes']
mean_of = lambda f: np.asarray(Image.open(f).convert('RGB')).astype(np.float64).mean(axis=2)
lit = np.asarray(Image.open(a.still).convert('RGB')).astype(np.float64)
planes = [mean_of('%s.flat.b%d.png' % (base, b)) for b in range(nb)]; allp = mean_of(base + '.flat.all.png')
x0, y0, x1, y1 = [int(v) for v in a.box.split(',')]
cut = lambda m: m[y0:y1 + 1, x0:x1 + 1]
L = cut(lit); A = cut(allp); P = [cut(p) for p in planes]
edge = (A >= 96) & (A <= 160)
for p in P: edge |= (p >= 96) & (p <= 160)
drawn = (A > 160) & ~edge; none = (A < 96) & ~edge
num = np.zeros(A.shape, dtype=np.int32)
for b, p in enumerate(P): num += (p > 160).astype(np.int32) << b
mean = L.mean(axis=2); dark = mean < a.dark; by = {p['i']: p for p in parts}
rows = []
for c in np.unique(num[drawn]):
    m = drawn & (num == c); p = by.get(int(c)); ys, xs = np.nonzero(m)
    rows.append({'px': int(m.sum()), 'darkPx': int((m & dark).sum()), 'litMeanRgb': [round(float(v), 1) for v in L[m].mean(axis=0)], 'boxOfItsPx': [int(xs.min()) + x0, int(ys.min()) + y0, int(xs.max()) + x0, int(ys.max()) + y0],
                 'part': {'number': p['i'], 'name': p['name'], 'kind': p['kind'], 'under': p['under'], 'material': p['material'], 'points': p['points']} if p else 'no part has the number %d' % int(c)})
rows.sort(key=lambda r: -r['px'])
whole = np.concatenate([p.ravel() for p in planes] + [allp.ravel()])
sha = lambda f: hashlib.sha256(open(f, 'rb').read()).hexdigest()
out = {'tool': 'pipeline/heads/donnie/tripo/second_builder/flat_parts_px_in_a_box_by_bit_planes.py', 'still': a.still, 'stillSha256': sha(a.still), 'planes': nb, 'checkout': rec['checkout'], 'head': rec['head'], 'state': rec['state'],
       'face': rec['face'].get('name') if isinstance(rec.get('face'), dict) else None, 'box': [x0, y0, x1, y1], 'pxInTheBox': int(A.size), 'pxOfNoDraw': int(none.sum()), 'pxAtAnEdgeNotSure': int(edge.sum()),
       'darkUnder': a.dark, 'darkPxInTheBox': int(dark.sum()), 'darkPxAtAnEdgeNotSure': int((dark & edge).sum()), 'darkPxOfNoDraw': int((dark & none).sum()), 'partsInTheScene': len(parts),
       'wholeStillPlanes': {'lightestBlackUnder96': round(float(whole[whole < 96].max()), 1) if (whole < 96).any() else None, 'darkestWhiteOver160': round(float(whole[whole > 160].min()), 1) if (whole > 160).any() else None, 'pxBetween': int(((whole >= 96) & (whole <= 160)).sum())}, 'rows': rows}
json.dump(out, open(a.out, 'w'), indent=1)
print('box', out['box'], 'px', out['pxInTheBox'], 'no draw', out['pxOfNoDraw'], 'edge', out['pxAtAnEdgeNotSure'], 'dark', out['darkPxInTheBox'], 'dark at edge', out['darkPxAtAnEdgeNotSure'], 'planes', out['wholeStillPlanes'])
for r in rows[:10]:
    p = r['part']; n = p if isinstance(p, str) else '%d %s (%s; %s points; under %s)' % (p['number'], p['name'], p['material'], p['points'], p['under'][:60])
    print(r['px'], 'dark', r['darkPx'], 'mean', r['litMeanRgb'], 'box', r['boxOfItsPx'], n[:200])
