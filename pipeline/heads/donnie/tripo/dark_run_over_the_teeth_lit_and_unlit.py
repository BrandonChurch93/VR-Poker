#!/usr/bin/env python3
"""dark_run_over_the_teeth_lit_and_unlit.py: a READER (B3675). The px that stand straight above the upper teeth at one face from the
seat, said by what draws them, each as the page lit it and as its own paint stands unlit. Read from trace_box.py's trace of one still
(every triangle each px's ray meets, nearest first). It changes nothing and judges nothing.

    python3 -B dark_run_over_the_teeth_lit_and_unlit.py --trace T.json --record STILL.png.record.json --glb HEAD.glb [--dark 100] [--out r.json]

KINDS, THE UPPER TEETH, A COLUMN OVER THE UPPER TEETH and THE BAND: lip_inner_face_band.py's own rules, word for word in the code
(the band: the unbroken run of px straight above the topmost px of the upper teeth that is drawn by none of the head's rows that own
texels seen from their front; it ends at the first px of the skin's front).
THE DARK RUN of a column: the band, and above it the unbroken run of px whose lum as lit is under --dark (100): it ends at the first
px at or over --dark, or at the box's top. Lum is 0.2126 r + 0.7152 g + 0.0722 b of 0..255.
LIT: the px's colour on the still. UNLIT: for a px drawn by the head's draw, the head's own picture's colour at that place of the
triangle (held_px_trace.py's coloursOfTheHeadsOwnPictureThere) times the mean of the triangle's three points' COLOR_0, the product
taken in linear light and said as sRGB 0..255; for a px of another draw, the mean of its triangle's three points' COLOR_0 as sRGB.
No light, no shadow and no tone step is in it: it is the paint alone, not what any drawer would show.
SAID for the band, for the dark run above the band, and for both together, by kind: px, the lit colour's mean and lum (least,
middle, most), the unlit paint's mean and lum (middle), lit lum over unlit lum (middle), how the triangle faces (facesTheCamera
middle, leansUpDeg middle; under 0 it faces down), and what stands next behind it on the ray (draw, mm behind, middle). For measure, the same of every other px of the box
that the skin's front draws (the mustache's paint is among them).
MENDED Dec 8 (second builder): on a file the join's fit has laid the mouth in, the fit's piece stands in the head's own draw at the
END of its triangle rows with _PART 3, 4 or 5, so the rule "a row at or over trianglesThatOwnTexels is the head's own lining" named
the mouth's piece the head's lining (every such px of the fitted traces read till now). A px of the head's draw whose three points
are all of part 3, 4 or 5 is now named the mouth's piece, with its part. On a raw head file no point of the head's draw has those
parts, so nothing it says of a raw file changes. No px count changes; a name does."""
import argparse, collections, hashlib, json, os, statistics, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbedit
ap = argparse.ArgumentParser(); ap.add_argument('--trace', required=True); ap.add_argument('--record', required=True); ap.add_argument('--glb', required=True); ap.add_argument('--dark', type=float, default=100.0); ap.add_argument('--out'); a = ap.parse_args()
assert '/references/' not in os.path.abspath(a.glb); sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
T = json.load(open(a.trace)); rec = json.load(open(a.record)); tier = T['head']['tier']; assert rec['pngSha256'] == T['still']['sha256'], 'the record is of another still'; assert sha(a.glb) == T['head']['sha256'], 'the trace is of another head file'
own = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'donnie-head.%s.json' % tier)))['fit']['linings']['trianglesThatOwnTexels']
P = {tuple(p['at']): p for p in T['px']}; xs = sorted({x for x, y in P}); ys = sorted({y for x, y in P})
def kind(p):
    r = p.get('drawnByThatRule') or {}
    if not r: return 'no triangle'
    if r['draw'] == 'head':
        pp = sorted({int(q) for q in r.get('parts') or [0]})
        if pp and all(q in (3, 4, 5) for q in pp): return "the mouth's piece laid by the join's fit, part " + ' and '.join(str(q) for q in pp)
        if r['triangleRow'] >= own: return "the head's own lining"
        return 'the skin' if r.get('faces') == 'front' else "the skin's back"
    if r['draw'] == 'teeth_upper' or (r['draw'] == 'mouth' and all(q == 1 for q in r.get('parts') or [0])): return 'the upper teeth'
    if r['draw'] == 'gums': return 'the gums'
    if r['draw'] in ('mouth', 'teeth_lower'): return "the mouth's other parts"
    return 'another draw: ' + r['draw']
lum = lambda c: 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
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
band = []; above = []; cols = 0; noSkin = 0
for x in xs:
    top = next((y for y in ys if kind(P[(x, y)]) == 'the upper teeth'), None)
    if top is None: continue
    cols += 1; run = []; y = top - 1
    while (x, y) in P and kind(P[(x, y)]) != 'the skin': run.append(P[(x, y)]); y -= 1
    if (x, y) not in P: noSkin += 1; continue
    band += run
    while (x, y) in P and lum(P[(x, y)]['colour']) < a.dark: above.append(P[(x, y)]); y -= 1
mid = lambda v: None if not v else round(float(statistics.median(v)), 2)
def said(px):
    by = collections.defaultdict(list)
    for p in px: by[kind(p)].append(p)
    o = {}
    for k, v in sorted(by.items(), key=lambda kv: -len(kv[1])):
        L = [lum(p['colour']) for p in v]; U = [u for u in (unlit(p) for p in v) if u is not None]; UL = [lum(u) for u in U]
        ratio = [lum(p['colour']) / lum(u) for p in v for u in [unlit(p)] if u is not None and lum(u) > 0]
        R = [p['drawnByThatRule'] for p in v if p.get('drawnByThatRule')]; nxt = collections.Counter((p['behindIt'][0]['draw'] + (' back' if p['behindIt'][0]['faces'] == 'back' else ' front')) if p.get('behindIt') else 'nothing' for p in v)
        o[k] = dict(px=len(v), draws=dict(collections.Counter(r['draw'] for r in R)), litMeanColour=[round(float(np.mean([p['colour'][i] for p in v])), 1) for i in range(3)], litLum=dict(least=round(min(L), 1), middle=mid(L), most=round(max(L), 1)),
                    pxWithUnlitPaint=len(U), unlitMeanColour=None if not U else [round(float(np.mean([u[i] for u in U])), 1) for i in range(3)], unlitLumMiddle=mid(UL), litLumOverUnlitLumMiddle=mid(ratio),
                    facesTheCameraMiddle=mid([r['facesTheCamera'] for r in R if r.get('facesTheCamera') is not None]), leansUpDegMiddle=mid([r['leansUpDeg'] for r in R if r.get('leansUpDeg') is not None]),
                    nextBehindOnTheRay=dict(nxt.most_common(4)), mmToTheNextBehindMiddle=mid([p['behindIt'][0]['mmBehindTheNearest'] for p in v if p.get('behindIt')]))
    return o
out = dict(tool='pipeline/heads/donnie/tripo/dark_run_over_the_teeth_lit_and_unlit.py', trace=dict(file=os.path.basename(a.trace), sha256=sha(a.trace)), still=T['still'], head=T['head'], tier=tier, drawer=rec['drawerAsked'], camera=T['camera'], face=rec.get('face'),
           checkout=rec.get('checkout'), box=[xs[0], ys[0], xs[-1] + 1, ys[-1] + 1], rowsThatOwnTexels=own, darkIsLumUnder=a.dark, columnsOverTheUpperTeeth=cols, columnsWhoseRunLeavesTheBoxBeforeTheSkinNotCounted=noSkin,
           bandPx=len(band), darkPxAboveTheBand=len(above), theBand=said(band), theDarkRunAboveTheBand=said(above), bothTogether=said(band + above), theBoxsOtherPxOfTheSkinForMeasure=said([q for q in T['px'] if kind(q) == 'the skin' and id(q) not in {id(z) for z in above}]))
if a.out: json.dump(out, open(a.out, 'w'), indent=1, allow_nan=False)
print(json.dumps(dict(drawer=out['drawer'], bandPx=out['bandPx'], darkPxAboveTheBand=out['darkPxAboveTheBand'])))
for nm in ('theBand', 'theDarkRunAboveTheBand', 'theBoxsOtherPxOfTheSkinForMeasure'):
    for k, v in out[nm].items(): print(' ', nm, '|', k, '|', v['px'], 'px | lit', v['litMeanColour'], 'lum', v['litLum'], '| unlit', v['unlitMeanColour'], 'lum', v['unlitLumMiddle'], '| lit/unlit', v['litLumOverUnlitLumMiddle'], '| faces', v['facesTheCameraMiddle'], 'leans', v['leansUpDegMiddle'], '| behind', v['nextBehindOnTheRay'], v['mmToTheNextBehindMiddle'])
