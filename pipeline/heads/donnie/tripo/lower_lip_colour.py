#!/usr/bin/env python3
"""lower_lip_colour.py: on upright px columns through a mouth in a picture, the lower lip's colour against the skin under it, the lum of the
lip's rows from its top down (a bright rim shows as the top rows' lum over the body's), and its height (reads only; numpy, PIL).

    python3 lower_lip_colour.py --picture P.png --lips lips.json [--mustache-px W] [--out r.json]
    python3 lower_lip_colour.py --picture /tmp/ref/F3.png --cuts "605:548-569,577:546-566" --mustache-px 187 [--out r.json]

The rows of the lower lip come from elsewhere and are not found here: --lips is a json of lips_on_the_page.py (its columns' x and
lowerLip.y, which are named by the head file's own triangles) or of sheet_lip_rows.py (named by colour alone); --cuts gives them by hand
as x:top-bottom, or as x:from (one number): then the lip is found by colour as sheet_lip_rows.py finds it, from the first row at or under
`from` whose red less green is 60 or more down to the first of two rows under 60 (for a sheet's laugh, where that reader names no lower
lip; `from` is set in the teeth or the mouth's dark). The skin is the 40 rows next under the lip (--skin-rows). Each row is the mean of 3 px across. Per column:
    greenOverRed            the lip's rows' mean green over their mean red; the same of the skin; redderThanTheSkinBy = skin's less lip's
    lum                     the lip's mean lum, the skin's median lum, lip over skin
    rim                     the greatest row lum among the lip's top --rim-rows (4) rows, its y, and that lum
                            over the median lum of the lip's other rows (the body) and over the skin's
    rows                    the lip's height in px and as a part of --mustache-px
With a json of lips_on_the_page.py that keeps rowsFromTheLowerLipDown, also per column:
    inTheHeadsOwnPaint      green over red of the head's own paint (no light) on the lip's rows and on the skin's rows under it, and the
                            skin's less the lip's: what the file itself gives, to set beside what the page shows
    redAt250OrMore          how many of the lip's rows the still draws with red at 250 of 255 or more (a channel at its end no longer
                            follows the paint: green and blue still rise with the light, so green over red rises)
    leansUpDeg              the mean lean of the lip's rows and of the skin's (how far each faces up, toward a lamp overhead)
    rimInTheHeadsOwnPaint   on the rim's rows (the lip's top --rim-rows): the mean lum of the head's own paint, over the median of the paint
                            on the lip's other rows; how far the rim's rows lean up and how far the others do; how many of the rim's rows
                            the still draws with red at 250 or more
It names nothing by itself and judges nothing. Never a file under references/approved: copy it to /tmp first.
"""
import argparse, hashlib, json, os, sys
import numpy as np
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('--picture', required=True); ap.add_argument('--lips'); ap.add_argument('--cuts'); ap.add_argument('--mustache-px', type=float)
ap.add_argument('--skin-rows', type=int, default=40); ap.add_argument('--rim-rows', type=int, default=4); ap.add_argument('--out'); a = ap.parse_args()
if 'references/approved' in os.path.abspath(a.picture): sys.exit('never a file under references/approved: copy it to /tmp first')
im = np.asarray(Image.open(a.picture).convert('RGB')).astype(float); LUM = np.array([0.2126, 0.7152, 0.0722]); cuts = []; W = a.mustache_px
kept = {}
if a.lips:
    d = json.load(open(a.lips))
    for k, c in d['columns'].items():
        if c.get('rowsFromTheLowerLipDown'): kept[k] = c['rowsFromTheLowerLipDown']
        if 'lowerLip' in c and c['lowerLip'].get('y'): cuts.append((k, int(c.get('x', k)), c['lowerLip']['y'][0], c['lowerLip']['y'][1])); W = W or c.get('mustacheRestWidthPx')
if a.cuts:
    for s in a.cuts.split(','):
        x, r = s.split(':')
        if '-' in r: t, b = r.split('-')
        else:
            col = im[:, int(x) - 1:int(x) + 2].mean(1); rg = col[:, 0] - col[:, 1]; t = int(r)
            while rg[t] < 60: t += 1
            b = t
            while not (rg[b + 1] < 60 and rg[b + 2] < 60): b += 1
        cuts.append((x, int(x), int(t), int(b)))
out = dict(tool='pipeline/heads/donnie/tripo/lower_lip_colour.py', picture=a.picture, pictureSha256=hashlib.sha256(open(a.picture, 'rb').read()).hexdigest(), lipsRowsFrom=a.lips or 'given by hand', mustachePx=W, skinRows=a.skin_rows, rimRows=a.rim_rows, columns={})
for name, x, t, b in cuts:
    col = im[:, x - 1:x + 2].mean(1); lum = col @ LUM; lip = col[t:b + 1]; skin = col[b + 1:b + 1 + a.skin_rows]
    gl = float(lip[:, 1].mean() / lip[:, 0].mean()); gs = float(skin[:, 1].mean() / skin[:, 0].mean()); ls = float(np.median(lum[b + 1:b + 1 + a.skin_rows]))
    r0 = t; r1 = t + a.rim_rows; ry = int(r0 + np.argmax(lum[r0:r1])); body = float(np.median(lum[r1:b + 1]))
    out['columns'][name] = dict(x=x, lowerLipY=[t, b], rows=b - t + 1, rowsAsPartOfTheMustachesWidth=round((b - t + 1) / W, 4) if W else None,
        greenOverRed=dict(lip=round(gl, 3), skin=round(gs, 3), redderThanTheSkinBy=round(gs - gl, 3)), meanColour=dict(lip=[int(round(v)) for v in lip.mean(0)], skin=[int(round(v)) for v in skin.mean(0)]),
        lum=dict(lip=round(float(lum[t:b + 1].mean()), 1), skin=round(ls, 1), lipOverSkin=round(float(lum[t:b + 1].mean()) / ls, 3)),
        rim=dict(y=ry, lum=round(float(lum[ry]), 1), bodyLum=round(body, 1), overTheBody=round(float(lum[ry]) / body, 3), overTheSkin=round(float(lum[ry]) / ls, 3)),
        lumOfEachRowFromTwoOverTheLipDown=[int(round(v)) for v in lum[t - 2:b + 1]])
    if name in kept:
        rl = [r for r in kept[name] if r['name'] == 'lowerLip' and r['paint']]; rs = [r for r in kept[name] if r['name'] == 'skin' and r['y'] > b and r['paint']]
        pl = np.mean([r['paint'][:3] for r in rl], 0); ps = np.mean([r['paint'][:3] for r in rs], 0)
        out['columns'][name].update(inTheHeadsOwnPaint=dict(lip=round(float(pl[1] / pl[0]), 3), skin=round(float(ps[1] / ps[0]), 3), redderThanTheSkinBy=round(float(ps[1] / ps[0] - pl[1] / pl[0]), 3), meanPaint=dict(lip=[int(round(v)) for v in pl], skin=[int(round(v)) for v in ps])),
            redAt250OrMore=dict(lipRows=int(sum(r['colour'][0] >= 250 for r in rl)), ofRows=len(rl), skinRows=int(sum(r['colour'][0] >= 250 for r in rs)), ofSkinRows=len(rs)),
            leansUpDeg=dict(lip=round(float(np.mean([r['leansUpDeg'] for r in rl])), 1), skin=round(float(np.mean([r['leansUpDeg'] for r in rs])), 1)))
        L = lambda q: 0.2126 * q[0] + 0.7152 * q[1] + 0.0722 * q[2]
        rr = [r for r in rl if r0 <= r['y'] < r1]; rb = [r for r in rl if r['y'] >= r1]
        if rr and rb:
            pr = float(np.mean([L(r['paint']) for r in rr])); pb = float(np.median([L(r['paint']) for r in rb]))
            out['columns'][name].update(rimInTheHeadsOwnPaint=dict(lum=round(pr, 1), bodyLum=round(pb, 1), overTheBody=round(pr / pb, 3), leansUpDeg=round(float(np.mean([r['leansUpDeg'] for r in rr])), 1), bodyLeansUpDeg=round(float(np.mean([r['leansUpDeg'] for r in rb])), 1), redAt250OrMore=int(sum(r['colour'][0] >= 250 for r in rr)), ofRows=len(rr)))
    c = out['columns'][name]; print(name, 'x', x, 'rows', c['rows'], c['rowsAsPartOfTheMustachesWidth'], 'g/r', c['greenOverRed'], 'lum', c['lum'], 'rim', c['rim'], 'paint', c.get('inTheHeadsOwnPaint'), 'red>=250', c.get('redAt250OrMore'), 'leans', c.get('leansUpDeg'), 'rimPaint', c.get('rimInTheHeadsOwnPaint'))
if a.out: json.dump(out, open(a.out, 'w'), indent=1)
