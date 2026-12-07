#!/usr/bin/env python3
"""sheet_lip_rows.py: a READER of a /tmp copy of an approved sheet (never the file under references/approved): on upright px columns through
a mouth, the rows of the upper lip between the mustache's lower edge and the lips' seam, and how many of them are lit (numpy, PIL).

    python3 sheet_lip_rows.py --sheet /tmp/ref/F3.png --columns 577,605,633 --rows 480,580 [--mustache-px 187] [--lit 0.6] [--out r.json]

Per column (the mean of 3 px across), top to bottom inside --rows:
    the seam                   the darkest row that is darker than --seam (lum 62) and whose red less green is --red (50) or more (the mustache's
                               rows are dark too, but grey-brown), with the dark rows that touch it
    the upper lip              the rows over the seam, going up, while red less green is --hair (38) or more
    the mustache's lower edge  the row over them
    the lower lip              the rows under the seam's dark run (lum under --seam) down to the first of two rows whose red less green is under 60
    the skin under it          the next 40 rows; its middle lum (the median)
A row of the upper lip is LIT when its lum is --lit (0.6) of that skin's or more: lips_on_the_page.py's rule, so the two can be set side by side.
With --open a,b (a laugh: no seam): the upper lip is the first run of rows, from the top of --rows, whose red less green is 45 or more and whose
lum is --seam or more; what lies next under it is said (teeth or pale, or dark with its count of rows); the skin's lum is the median of rows a to b.
It names by colour alone; it cannot say what a row is made of. It judges nothing.
"""
import argparse, hashlib, json, os, sys
import numpy as np
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('--sheet', required=True); ap.add_argument('--columns', required=True); ap.add_argument('--rows', required=True); ap.add_argument('--mustache-px', type=float)
ap.add_argument('--lit', type=float, default=0.6); ap.add_argument('--hair', type=float, default=38.0); ap.add_argument('--seam', type=float, default=62.0); ap.add_argument('--red', type=float, default=50.0); ap.add_argument('--open', help='a,b: the mouth is open; the px rows a to b are the skin under the lower lip'); ap.add_argument('--out'); a = ap.parse_args()
if 'references/approved' in os.path.abspath(a.sheet): sys.exit('never a file under references/approved: copy it to /tmp first')
im = np.asarray(Image.open(a.sheet).convert('RGB')).astype(float); y0, y1 = [int(v) for v in a.rows.split(',')]; LUM = np.array([0.2126, 0.7152, 0.0722])
out = dict(tool='pipeline/heads/donnie/tripo/sheet_lip_rows.py', sheetCopySha256=hashlib.sha256(open(a.sheet, 'rb').read()).hexdigest(), rows=[y0, y1], rules=dict(mustacheIsRedLessGreenUnder=a.hair, seamLumUnder=a.seam, seamRedLessGreenAtLeast=a.red, litIsThisPartOfTheSkinUnderTheLowerLip=a.lit), mustachePx=a.mustache_px, columns={})
for x in [int(v) for v in a.columns.split(',')]:
    c = im[y0:y1, x - 1:x + 2].mean(1); lum = c @ LUM; rg = c[:, 0] - c[:, 1]
    if a.open:
        sa, sb = [int(v) for v in a.open.split(',')]; skin = float(np.median(im[sa:sb, x - 1:x + 2].mean(1) @ LUM)); i = 0
        while i < len(lum) and rg[i] < 45: i += 1
        j = i
        while j < len(lum) and rg[j] >= 45 and lum[j] >= a.seam: j += 1
        up = lum[i:j]; lit = int((up >= a.lit * skin).sum()); under = 'teeth or pale' if j < len(lum) and lum[j] >= a.seam else 'dark'; k = j
        while k < len(lum) and lum[k] < a.seam: k += 1
        part = (lambda n: round(n / a.mustache_px, 4)) if a.mustache_px else (lambda n: None)
        out['columns'][str(x)] = dict(mustacheLowerEdgeY=y0 + i - 1, upperLip=dict(y=[y0 + i, y0 + j - 1], rows=int(len(up)), lit=lit, dark=int(len(up) - lit), litOfItsRows=round(lit / max(1, len(up)), 3), rowsAsPartOfTheMustachesWidth=part(len(up)), litAsPartOfTheMustachesWidth=part(lit), lum=round(float(up.mean()), 1) if len(up) else None),
            nextUnderTheUpperLip=under, darkRowsNextUnderTheUpperLip=int(k - j) if under == 'dark' else 0, skinUnderTheLowerLip=dict(rows=[sa, sb], lum=round(skin, 1))); continue
    dark = np.nonzero((lum < a.seam) & (rg >= a.red))[0]
    if not len(dark): out['columns'][str(x)] = dict(says='no seam on this column'); continue
    s = int(dark[np.argmin(lum[dark])]); top = s
    while top - 1 >= 0 and lum[top - 1] < a.seam: top -= 1
    bot = s
    while bot + 1 < len(lum) and lum[bot + 1] < a.seam: bot += 1
    i = top - 1
    while i >= 0 and rg[i] >= a.hair: i -= 1
    j = bot + 1
    while j + 1 < len(lum) and not (rg[j] < 60 and rg[j + 1] < 60): j += 1
    skin = float(np.median(lum[j:j + 40])); up = lum[i + 1:top]; lo = lum[bot + 1:j]; lit = int((up >= a.lit * skin).sum()); part = (lambda n: round(n / a.mustache_px, 4)) if a.mustache_px else (lambda n: None)
    out['columns'][str(x)] = dict(mustacheLowerEdgeY=y0 + i, upperLip=dict(y=[y0 + i + 1, y0 + top - 1], rows=int(len(up)), lit=lit, dark=int(len(up) - lit), litOfItsRows=round(lit / max(1, len(up)), 3), rowsAsPartOfTheMustachesWidth=part(len(up)), litAsPartOfTheMustachesWidth=part(lit), lum=round(float(up.mean()), 1) if len(up) else None),
        seam=dict(y=[y0 + top, y0 + bot], rows=bot - top + 1, lum=round(float(lum[top:bot + 1].mean()), 1)), lowerLip=dict(y=[y0 + bot + 1, y0 + j - 1], rows=int(len(lo)), lum=round(float(lo.mean()), 1) if len(lo) else None, rowsAsPartOfTheMustachesWidth=part(len(lo))),
        skinUnderTheLowerLip=dict(lum=round(skin, 1)), lowerLipsLumOverTheSkins=round(float(lo.mean()) / skin, 3) if len(lo) else None)
if a.out: json.dump(out, open(a.out, 'w'), indent=1)
print(json.dumps(out['columns']))
