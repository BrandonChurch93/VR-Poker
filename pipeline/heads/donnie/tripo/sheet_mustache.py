#!/usr/bin/env python3
"""sheet_mustache.py: the mustache on a copy of the approved sheet F3, at rest and in the laugh: its px, width and height (reads only; numpy, PIL, scipy).

    python3 sheet_mustache.py --sheet /tmp/COPY_OF_F3.png [--rest-box 430,430,780,600] [--laugh-box 1640,420,2060,640] [--report r.json]

The sheet is never read in references/approved: copy it to /tmp first and hand the copy (rule 3). In each box the mustache's px are those
under 125 in luminance (Rec. 709 on the picture's own values) whose red stands under 45 over their blue (dark and grey-brown: the mouth's
inside is dark and red and falls out); joined px are one patch. At rest the mustache is the largest patch of its box; in the laugh's box the
largest patch is the hair beside the face and the mustache is the second (--laugh-pick). Said for each: px, box, width, mean colour and
luminance, and the mean height over the middle half of its width; then the laugh's numbers as parts of the rest's.
What it does not say: anything of a head file.
"""
import argparse, hashlib, json
import numpy as np
from PIL import Image
from scipy import ndimage as nd
ap = argparse.ArgumentParser(); ap.add_argument('--sheet', required=True); ap.add_argument('--rest-box', default='430,430,780,600'); ap.add_argument('--laugh-box', default='1640,420,2060,640')
ap.add_argument('--rest-pick', type=int, default=0); ap.add_argument('--laugh-pick', type=int, default=1); ap.add_argument('--report', default=''); a = ap.parse_args()
assert 'references/approved' not in a.sheet, 'hand a copy in /tmp'
F = np.asarray(Image.open(a.sheet).convert('RGB')).astype(float); lum = 0.2126 * F[..., 0] + 0.7152 * F[..., 1] + 0.0722 * F[..., 2]
def read(box, pick):
    x0, y0, x1, y1 = [int(v) for v in box.split(',')]; sub = F[y0:y1, x0:x1]; m = (lum[y0:y1, x0:x1] < 125) & ((sub[..., 0] - sub[..., 2]) < 45); lab, n = nd.label(m)
    k = int(np.argsort(nd.sum(m, lab, range(1, n + 1)))[::-1][pick]) + 1; p = lab == k; cs = np.nonzero(p.any(0))[0]; rs = np.nonzero(p.any(1))[0]; cx = (cs.min() + cs.max()) / 2.0; wd = int(cs.max() - cs.min() + 1)
    return dict(readInBoxPx=[x0, y0, x1, y1], patchPickedBySize=pick, px=int(p.sum()), boxPx=[int(cs.min()) + x0, int(rs.min()) + y0, int(cs.max()) + x0, int(rs.max()) + y0], widthPx=wd, meanColour=[int(round(v)) for v in sub[p].mean(0)],
                meanLuminance=round(float(lum[y0:y1, x0:x1][p].mean()), 1), meanHeightPxOverTheMiddleHalfOfTheWidth=round(float(p[:, int(round(cx - wd / 4)):int(round(cx + wd / 4)) + 1].sum(0).mean()), 2))
r = read(a.rest_box, a.rest_pick); l = read(a.laugh_box, a.laugh_pick)
out = dict(tool='pipeline/heads/donnie/tripo/sheet_mustache.py', sheetCopySha256=hashlib.sha256(open(a.sheet, 'rb').read()).hexdigest(), sheetPx=[F.shape[1], F.shape[0]], rest=r, laugh=l,
           laughAsPartsOfRest=dict(px=round(l['px'] / r['px'], 3), width=round(l['widthPx'] / r['widthPx'], 3), meanHeightOverTheMiddleHalf=round(l['meanHeightPxOverTheMiddleHalfOfTheWidth'] / r['meanHeightPxOverTheMiddleHalfOfTheWidth'], 3)))
if a.report: json.dump(out, open(a.report, 'w'), indent=1)
print(json.dumps(out['laughAsPartsOfRest']), r['meanColour'], r['meanLuminance'], l['meanColour'], l['meanLuminance'])
