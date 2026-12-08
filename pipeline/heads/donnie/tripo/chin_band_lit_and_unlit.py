#!/usr/bin/env python3
"""chin_band_lit_and_unlit.py: a READER. The dark band on the chin's underside (reader ty8's fold, sheet m223), said by what draws
its px, each as the page lit it and as its own paint stands unlit. Read from trace_box.py's trace of one still and from
chin_depth_and_dark_band.py's reading of the same still. It changes nothing and judges nothing.

    python3 -B chin_band_lit_and_unlit.py --trace T.json --record STILL.png.record.json --glb HEAD.glb --reading R.json --name NAME [--out r.json]

THE BAND's px: inside the mouth's width (the reading's insideXFromTo), from 0.2 W over the reading's band to 3 px under the chin's
lowest point, every traced px whose Lum (mean of R, G, B, the reader's Lum) is under the reading's halfway.
THE CHIN'S PAD, for measure: every other traced px inside the mouth's width between the lower lip's lower edge and the band's top row.
UNDER THE EDGE, for measure: the traced px inside the mouth's width under the band's px of their column.
KINDS: the skin (the head's draw, its front), the skin's back, the head's own lining, the mouth's draws, no triangle (a px no
triangle of the head file draws: the body, the collar or the room).
LIT, UNLIT, the ratio, how the triangle faces: dark_run_over_the_teeth_lit_and_unlit.py's own rules (unlit = the head's own picture's
colour there times the mean of the triangle's three points' COLOR_0, in linear light, said as sRGB; no light, shadow or tone step).
Lum in LIT and UNLIT is 0.2126 r + 0.7152 g + 0.0722 b of 0..255."""
import argparse, collections, hashlib, json, os, statistics, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbedit
ap = argparse.ArgumentParser(); ap.add_argument('--trace', required=True); ap.add_argument('--record', required=True); ap.add_argument('--glb', required=True); ap.add_argument('--reading', required=True); ap.add_argument('--name', required=True); ap.add_argument('--out'); a = ap.parse_args()
assert '/references/' not in os.path.abspath(a.glb); sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
T = json.load(open(a.trace)); rec = json.load(open(a.record)); tier = T['head']['tier']; assert rec['pngSha256'] == T['still']['sha256'], 'the record is of another still'; assert sha(a.glb) == T['head']['sha256'], 'the trace is of another head file'
RD = json.load(open(a.reading)); S = RD['stills'][a.name]; assert S['sha256'] == T['still']['sha256'], 'the reading is of another still'; R = S['reading']; bx, by = RD['box'][0], RD['box'][1]
own = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'donnie-head.%s.json' % tier)))['fit']['linings']['trianglesThatOwnTexels']
P = {tuple(p['at']): p for p in T['px']}
def kind(p):
    r = p.get('drawnByThatRule') or {}
    if not r: return 'no triangle'
    if r['draw'] == 'head':
        if r['triangleRow'] >= own: return "the head's own lining"
        return 'the skin' if r.get('faces') == 'front' else "the skin's back"
    return "the mouth's draws: " + r['draw']
lum = lambda c: 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; Lum = lambda c: (c[0] + c[1] + c[2]) / 3
lin = lambda v: np.where(np.asarray(v, float) / 255 <= 0.04045, np.asarray(v, float) / 255 / 12.92, ((np.asarray(v, float) / 255 + 0.055) / 1.055) ** 2.4)
srgb = lambda l: 255 * np.where(np.asarray(l) <= 0.0031308, np.asarray(l) * 12.92, 1.055 * np.clip(l, 0, None) ** (1 / 2.4) - 0.055)
J, B = glbedit.load(a.glb); CT = {}
def tri_colour(draw, pts):
    if draw not in CT:
        m = glbedit.read(J, B, draw); CT[draw] = np.asarray(m['C'], float)[:, :3] if m.get('C') is not None else None
    return None if CT[draw] is None or pts is None else CT[draw][pts].mean(0)
def unlit(p):
    r = p.get('drawnByThatRule') or {}
    if not r: return None
    c = tri_colour(r['draw'], r.get('points')); pic = r.get('coloursOfTheHeadsOwnPictureThere')
    if r['draw'] == 'head' and pic is not None: return [float(v) for v in srgb(lin(pic) * (c if c is not None else 1.0))]
    return None if c is None else [float(v) for v in srgb(c)]
x0, x1 = R['insideXFromTo']; W = R['W']; half = R['halfway']; ya = R['bandRowsFromTo'][0] - int(round(0.2 * W)); yb = R['chinLowestPoint'][1] + 3; lip = R['lipLowerEdgeY']
band = []; pad = []; under = []; notTraced = 0
for x in range(x0, x1 + 1):
    low = None
    for y in range(lip + 1, yb + 13):
        p = P.get((bx + x, by + y))
        if p is None: notTraced += 1; continue
        if ya <= y <= yb and Lum(p['colour']) < half: band.append(p); low = y
        elif y < R['bandRowsFromTo'][0]: pad.append(p)
        elif low is not None and y > low: under.append(p)
mid = lambda v: None if not v else round(float(statistics.median(v)), 2)
def said(px):
    by_ = collections.defaultdict(list)
    for p in px: by_[kind(p)].append(p)
    o = {}
    for k, v in sorted(by_.items(), key=lambda kv: -len(kv[1])):
        L = [lum(p['colour']) for p in v]; U = [u for u in (unlit(p) for p in v) if u is not None]; UL = [lum(u) for u in U]
        ratio = [lum(p['colour']) / lum(u) for p in v for u in [unlit(p)] if u is not None and lum(u) > 0]
        Rr = [p['drawnByThatRule'] for p in v if p.get('drawnByThatRule')]; lean = [r['leansUpDeg'] for r in Rr if r.get('leansUpDeg') is not None]
        nxt = collections.Counter((p['behindIt'][0]['draw'] + (' back' if p['behindIt'][0]['faces'] == 'back' else ' front')) if p.get('behindIt') else 'nothing' for p in v)
        o[k] = dict(px=len(v), litMeanColour=[round(float(np.mean([p['colour'][i] for p in v])), 1) for i in range(3)], litLum=dict(least=round(min(L), 1), middle=mid(L), most=round(max(L), 1)),
                    pxWithUnlitPaint=len(U), unlitMeanColour=None if not U else [round(float(np.mean([u[i] for u in U])), 1) for i in range(3)], unlitLumMiddle=mid(UL), litLumOverUnlitLumMiddle=mid(ratio),
                    facesTheCameraMiddle=mid([r['facesTheCamera'] for r in Rr if r.get('facesTheCamera') is not None]), leansUpDeg=None if not lean else dict(least=round(min(lean), 1), middle=mid(lean), most=round(max(lean), 1)),
                    restYMmMiddle=mid([float(np.mean([q[1] for q in r['pointsAtRestMm']])) for r in Rr if r.get('pointsAtRestMm')]), restZMmMiddle=mid([float(np.mean([q[2] for q in r['pointsAtRestMm']])) for r in Rr if r.get('pointsAtRestMm')]),
                    nextBehindOnTheRay=dict(nxt.most_common(4)))
    return o
out = dict(tool='pipeline/heads/donnie/tripo/chin_band_lit_and_unlit.py', trace=dict(file=os.path.basename(a.trace), sha256=sha(a.trace)), reading=dict(file=os.path.basename(a.reading), sha256=sha(a.reading), name=a.name), still=T['still'], head=T['head'], tier=tier,
           drawer=rec['drawerAsked'], camera=T['camera'], face=rec.get('face'), checkout=rec.get('checkout'), cellsBox=RD['box'], mouthsWidthXFromTo=[x0, x1], halfway=half, bandRowsLookedAtFromTo=[ya, yb], rowsThatOwnTexels=own,
           pxNotTraced=notTraced, bandPx=len(band), theBand=said(band), theChinsPadForMeasure=said(pad), underTheEdgeForMeasure=said(under))
if a.out: json.dump(out, open(a.out, 'w'), indent=1, allow_nan=False)
print(json.dumps(dict(drawer=out['drawer'], bandPx=out['bandPx'], pxNotTraced=notTraced)))
for nm in ('theBand', 'theChinsPadForMeasure', 'underTheEdgeForMeasure'):
    for k, v in out[nm].items(): print(' ', nm, '|', k, '|', v['px'], 'px | lit lum', v['litLum']['middle'], '| unlit lum', v['unlitLumMiddle'], '| lit/unlit', v['litLumOverUnlitLumMiddle'], '| leans', v['leansUpDeg'], '| rest y,z mm', v['restYMmMiddle'], v['restZMmMiddle'], '| behind', v['nextBehindOnTheRay'])
