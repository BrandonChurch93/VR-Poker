#!/usr/bin/env python3
"""lower_lip_top_band.py: a READER (the lead's B2419 (3)). The top band of the lower lip on one of ring_still.mjs's stills, across the
lip's width and not on three columns alone: what the page drew there, what the head's own colour picture holds there with no light,
and how the skin there leans (numpy, PIL; held_px_trace.py does the tracing). It changes nothing and judges nothing.

    python3 lower_lip_top_band.py --still S.png --glb HEAD.glb --lips LIPS.json [--json TIER.json] [--half 0.20] [--rows 4]
                                  [--also name=OTHER.png,name=OTHER2.png] [--out r.json]

LIPS.json is lips_on_the_page.py's own output for that still and that head file: its middle column's x, the lower lip's rows on its
three columns, the mustache's rest width in px and its rules (which paint is lip, how far jawOpen carries the lower lip) are taken from
it, so a px is named here as it is named there.
THE PX TRACED: every px column from --half (0.20) of the mustache's rest width left of the mouth's middle column to as far right of it,
on the rows from 15 px over the highest top of the lower lip on the three columns to 5 px under its lowest row.
THE BAND: on each column, the first --rows (4) rows from the top that are named lowerLip (the head's skin whose own paint's red less
green is the rule's or more, near the lips' line, carried down by jawOpen), on columns that show at least twice --rows such rows.
THE BODY: the lower lip's other rows on those columns.
SAID of the band and of the body: how many px; on the still their mean colour, mean lum (0.2126 R + 0.7152 G + 0.0722 B), the part of
them whose red is 255 and whose red is 250 or more; the head's own paint under the same px (the colour picture where the ray meets
the skin, before any light): mean colour and lum; how far the skin there leans up from level in the room (mean, least, most).
--also: other stills of the SAME view and the same shapes (light_parts_still.mjs's stills with one part of the light taken away, or a
still of a trial copy that differs in a picture alone): the same px are read in each, by place, and the same on-the-still numbers are
said. The px are not traced again in them: where another still's shape differs, its numbers are of other skin and say nothing.
WHAT IT DOES NOT SAY: whether a lip looks right, and which of the paint, the shape and the light is at fault: it gives each one's
number on the same px, on one tier beside the other.
"""
import argparse, hashlib, json, os, subprocess, sys, tempfile
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
ap = argparse.ArgumentParser(); ap.add_argument('--still', required=True); ap.add_argument('--glb', required=True); ap.add_argument('--lips', required=True); ap.add_argument('--json')
ap.add_argument('--half', type=float, default=0.20); ap.add_argument('--rows', type=int, default=4); ap.add_argument('--also', default=''); ap.add_argument('--out'); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); LUM = np.array([0.2126, 0.7152, 0.0722])
lips = json.load(open(a.lips)); R = lips['rules']
if lips['stillSha256'] != sha(a.still): sys.exit('LIPS.json is of another still than --still')
if lips.get('headSha256') and lips['headSha256'] != sha(a.glb): sys.exit('LIPS.json is of another head file than --glb')
own = json.load(open(a.json or a.glb[:-4] + '.json'))['fit']['linings']['trianglesThatOwnTexels']
sys.path.insert(0, HERE); import glbio
_m = glbio.read_mesh(*glbio.load(a.glb), 'head'); JAW = np.asarray(_m['S'])[_m['names'].index('jawOpen')][:, 1] * 1000.0
cols3 = [c for c in lips['columns'].values() if 'lowerLip' in c]
if len(cols3) < 3: sys.exit('LIPS.json names no lower lip on one of its three columns')
xm = lips['columns']['middle']['x']; wpx = lips['columns']['middle']['mustacheRestWidthPx']; hw = int(round(a.half * wpx))
y0 = min(c['lowerLip']['y'][0] for c in cols3) - 15; y1 = max(c['lowerLip']['y'][1] for c in cols3) + 5
def trace(pxs):
    out = []
    for i in range(0, len(pxs), 6000):
        with tempfile.NamedTemporaryFile(suffix='.json', delete=False) as t: f = t.name
        r = subprocess.run([sys.executable, os.path.join(HERE, 'held_px_trace.py'), '--still', a.still, '--glb', a.glb, '--px', ';'.join('%d,%d' % p for p in pxs[i:i + 6000]), '--out', f], capture_output=True, text=True)
        if r.returncode: sys.exit('held_px_trace.py: ' + r.stderr[-600:])
        out += json.load(open(f))['px']; os.unlink(f)
    return out
def name(p):
    t = p.get('drawnByThatRule')
    if not t: return 'nothing'
    if t['draw'] != 'head': return t['draw']
    if t['triangleRow'] >= own: return 'lining'
    c = np.array(t['coloursOfTheHeadsOwnPictureThere'][:3], float); y = float(np.mean([q[1] for q in t['pointsAtRestMm']]))
    if c @ LUM < R['mustachePaintLumUnder'] and y > R['lipsLineRestYMm']: return 'mustache'
    if c[0] - c[1] >= R['lipPaintRedLessGreenAtLeast'] and R['lipsLineRestYMm'] - R['lipsReachFromTheLineMm'] < y < R['lipsLineRestYMm'] + R['lipsReachFromTheLineMm']:
        return 'lowerLip' if float(JAW[t['points']].mean()) < -R['lowerLipIsCarriedDownByJawOpenAtLeastMm'] else 'upperLip'
    return 'skin'
px = trace([(x, y) for x in range(xm - hw, xm + hw + 1) for y in range(y0, y1 + 1)])
bycol = {}
for p in px:
    if name(p) == 'lowerLip': bycol.setdefault(p['at'][0], []).append(p)
band, body, tops = [], [], {}
for x, ps in sorted(bycol.items()):
    ps.sort(key=lambda p: p['at'][1])
    if len(ps) < 2 * a.rows: continue
    band += ps[:a.rows]; body += ps[a.rows:]; tops[x] = ps[0]['at'][1]
if not band: sys.exit('no column shows %d rows of the lower lip' % (2 * a.rows))
def on(im, ps):
    c = np.array([im[p['at'][1], p['at'][0]] for p in ps], float)
    return dict(meanColour=c.mean(0).round(1).tolist(), lum=round(float((c @ LUM).mean()), 1), partWhoseRedIs255=round(float((c[:, 0] >= 255).mean()), 3), partWhoseRedIs250OrMore=round(float((c[:, 0] >= 250).mean()), 3),
                greenOverRed=round(float(c[:, 1].mean() / c[:, 0].mean()), 3))
def said(ps, im):
    paint = np.array([p['drawnByThatRule']['coloursOfTheHeadsOwnPictureThere'][:3] for p in ps], float); lean = np.array([p['drawnByThatRule']['leansUpDeg'] for p in ps], float)
    return dict(px=len(ps), onTheStill=on(im, ps), theHeadsOwnPaintThere=dict(meanColour=paint.mean(0).round(1).tolist(), lum=round(float((paint @ LUM).mean()), 1), greenOverRed=round(float(paint[:, 1].mean() / paint[:, 0].mean()), 3)),
                leansUpDeg=dict(mean=round(float(lean.mean()), 1), least=round(float(lean.min()), 1), most=round(float(lean.max()), 1)))
im = np.asarray(Image.open(a.still).convert('RGB'))
out = dict(tool='pipeline/heads/donnie/tripo/lower_lip_top_band.py', still=os.path.basename(a.still), stillSha256=sha(a.still), head=os.path.basename(a.glb), headSha256=sha(a.glb), lipsFrom=os.path.basename(a.lips),
           rules=dict(halfWidthAsPartOfTheMustachesRestWidth=a.half, halfWidthPx=hw, mustacheRestWidthPx=wpx, middleColumnX=xm, bandRows=a.rows, tracedRowsY=[y0, y1], pxTraced=len(px), lipsRules=R),
           columnsWithTheBand=len(tops), columnsTraced=2 * hw + 1, bandsTopY=dict(least=min(tops.values()), most=max(tops.values())),
           band=said(band, im), body=said(body, im))
out['bandOverBody'] = dict(lumOnTheStill=round(out['band']['onTheStill']['lum'] / out['body']['onTheStill']['lum'], 3), lumOfThePaint=round(out['band']['theHeadsOwnPaintThere']['lum'] / out['body']['theHeadsOwnPaintThere']['lum'], 3))
if a.also:
    out['theSamePxInOtherStillsOfTheSameView'] = {}
    for item in a.also.split(','):
        n, f = item.split('=', 1); o = np.asarray(Image.open(f).convert('RGB'))
        if o.shape != im.shape: sys.exit(f'{f} is of another size than --still')
        out['theSamePxInOtherStillsOfTheSameView'][n] = dict(still=os.path.basename(f), stillSha256=sha(f), band=on(o, band), body=on(o, body))
if a.out: json.dump(out, open(a.out, 'w'), indent=1)
b = out['band']; d = out['body']
print(f"{out['still']}: band {b['px']} px on {out['columnsWithTheBand']} of {out['columnsTraced']} columns: on the still {b['onTheStill']}; paint {b['theHeadsOwnPaintThere']}; leans {b['leansUpDeg']}")
print(f"   body {d['px']} px: on the still {d['onTheStill']}; paint {d['theHeadsOwnPaintThere']}; leans {d['leansUpDeg']}; band over body {out['bandOverBody']}")
for n, v in out.get('theSamePxInOtherStillsOfTheSameView', {}).items(): print(f"   {n}: band {v['band']}; body {v['body']}")
