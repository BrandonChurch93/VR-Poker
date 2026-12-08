#!/usr/bin/env python3
"""mustache_ends_against_the_corners.py: a READER (B2878 (5): "each end's height against its mouth corner in px"). It sets the lowest
row of each end of the mustache, as mustache_on_the_page.json holds it (mustache_on_the_page.py's ends.*.lowestY at the laugh), beside
the mouth corner's row on the same picture. It changes nothing and judges nothing.

    python3 mustache_ends_against_the_corners.py --trace T.json [--out r.json]                       (a still of the page, by its trace)
    python3 mustache_ends_against_the_corners.py --sheet /tmp/COPY_OF_F3.png --box x0,y0,x1,y1 [--out r.json]

THE MOUTH CORNER
  on a still   the opening is every traced px whose drawn triangle is not the head's skin (the head's own lining or another draw);
               its largest 4-joined patch; a corner is the patch's outermost two columns on that side, its row their px' mean row.
  on the sheet a sheet has no triangles: px under lum --lum (60) whose red stands --red (45) or more over their blue (dark and red:
               the mouth's inside, not the grey-brown mustache), 4-joined patches of --least (20) px or more in the box; a corner is
               the outermost two columns of all those patches on that side. The two rules are not one rule.
SAID per side (pictureLeft, pictureRight): the corner's column and row, the end's lowest row, and endUnderTheCornerPx = the end's lowest
row less the corner's row (over 0: the end hangs lower than the corner)."""
import argparse, hashlib, json, os
import numpy as np
from scipy import ndimage
ap = argparse.ArgumentParser(); ap.add_argument('--trace'); ap.add_argument('--sheet'); ap.add_argument('--box'); ap.add_argument('--lum', type=float, default=60); ap.add_argument('--red', type=float, default=45); ap.add_argument('--least', type=int, default=20); ap.add_argument('--out'); a = ap.parse_args()
here = os.path.dirname(os.path.abspath(__file__)); MU = json.load(open(os.path.join(here, 'mustache_on_the_page.json')))
def corners(M, x0, y0):
    P = np.argwhere(M); xs = P[:, 1]; lo, hi = xs.min(), xs.max()
    return dict(pictureLeft=dict(column=int(lo + x0), row=round(float(P[xs <= lo + 1][:, 0].mean() + y0), 1)), pictureRight=dict(column=int(hi + x0), row=round(float(P[xs >= hi - 1][:, 0].mean() + y0), 1)))
if a.trace:
    T = json.load(open(a.trace)); tier = 'film' if 'film' in T['head']['file'] else 'rough'; own = json.load(open(os.path.join(here, 'donnie-head.%s.json' % tier)))['fit']['linings']['trianglesThatOwnTexels']
    at = np.array([p['at'] for p in T['px']]); x0, y0 = at.min(0); w, h = at.max(0) - at.min(0) + 1; M = np.zeros((h, w), bool)
    for p in T['px']:
        d = p.get('drawnByThatRule')
        if d and not (d['draw'] == 'head' and d['triangleRow'] < own): M[p['at'][1] - y0, p['at'][0] - x0] = True
    lab, n = ndimage.label(M); sz = ndimage.sum(M, lab, range(1, n + 1)); M = lab == (int(np.argmax(sz)) + 1); mu = MU['tiers'][tier]['laugh']
    assert mu['headSha256'] == T['head']['sha256'] and mu['stillSha256'] == T['still']['sha256'], "mustache_on_the_page.json's laugh reading is of another still or head file"
    doc = dict(picture=dict(still=T['still'], head=T['head'], trace=dict(file=os.path.basename(a.trace), sha256=hashlib.sha256(open(a.trace, 'rb').read()).hexdigest()), tracedBox=[int(x0), int(y0), int(x0 + w), int(y0 + h)]), rule="the opening: traced px not drawn by the head's skin, the largest joined patch (%d px)" % int(M.sum()))
else:
    from PIL import Image
    assert '/references/' not in os.path.abspath(a.sheet), 'a copy under /tmp, never the approved file'
    x0, y0, x1, y1 = [int(v) for v in a.box.split(',')]; im = np.asarray(Image.open(a.sheet).convert('RGB'), np.float64)[y0:y1, x0:x1]; L = 0.2126 * im[..., 0] + 0.7152 * im[..., 1] + 0.0722 * im[..., 2]
    D = (L < a.lum) & (im[..., 0] - im[..., 2] >= a.red); lab, n = ndimage.label(D); sz = ndimage.sum(D, lab, range(1, n + 1)); M = np.isin(lab, [i + 1 for i, s in enumerate(sz) if s >= a.least]); mu = MU['sheetF3']['laugh']
    assert mu['sheetCopySha256'] == hashlib.sha256(open(a.sheet, 'rb').read()).hexdigest(), "mustache_on_the_page.json's sheet reading is of another copy"
    doc = dict(picture=dict(sheetCopy=os.path.basename(a.sheet), sha256=mu['sheetCopySha256'], box=[x0, y0, x1, y1]), rule='the inside: px under lum %s with red %s or more over blue, joined patches of %d px or more (%d px in %d patches)' % (a.lum, a.red, a.least, int(M.sum()), int((sz >= a.least).sum())))
C = corners(M, x0, y0); doc = dict(tool='pipeline/heads/donnie/tripo/mustache_ends_against_the_corners.py', **doc, mustacheFrom='mustache_on_the_page.json (the laugh)', mustacheWidthPx=mu['widthPx'], mustacheBoxPx=mu['boxPx'])
for s in ('pictureLeft', 'pictureRight'):
    e = mu['ends'][s]['lowestY']; doc[s] = dict(cornerColumn=C[s]['column'], cornerRow=C[s]['row'], endsLowestRow=e, endUnderTheCornerPx=round(e - C[s]['row'], 1))
if a.out: json.dump(doc, open(a.out, 'w'), indent=1)
print(json.dumps({k: doc[k] for k in ('rule', 'mustacheWidthPx', 'pictureLeft', 'pictureRight')}))
