#!/usr/bin/env python3
"""lips_on_the_page.py: a READER. The lips on one of ring_still.mjs's stills, column by column: which px rows show the upper lip's paint, the
lower lip's, the mustache's, the skin's or another draw, and how light the page drew each (numpy, PIL; held_px_trace.py does the tracing).
It changes nothing and judges nothing.

    python3 lips_on_the_page.py --still S.png --glb HEAD.glb --mustache-mm 111.75 [--beside 0.15] [--lit 0.6] [--out r.json]

THE COLUMNS: three upright px columns of the still: the mouth's middle (the px column on which the upper lip's skin stands at the rest
x of the place between the lips, --middle-mm, -1.36) and one each side of it, --beside parts of the mustache's rest width away along the
skin's rest x (0.15 of 111.75 mm = 16.8 mm). Each is found on the still itself: px of a level line through the upper lip are traced and the
column is the one whose triangle's rest x is nearest the asked x.
PER PX ROW of a column, from the nose's base to under the chin's fold, the triangle the page drew (held_px_trace.py's rule) is named:
    mustache   the head's skin (a triangle that owns texels) whose paint there is darker than --dark (lum 90 of 255), above the lips' line
    upperLip   the head's skin no more than --reach (16 mm) of rest y from the lips' line (--line-mm, -90.2) whose paint's red less green is
               --red (84) or more, and whose three points the shape jawOpen at 1 carries down less than --jaw (15 mm) in the mean
    lowerLip   the same, carried down by jawOpen that far or more (the lips' line is not level, so the jaw says which lip a triangle is of)
    skin       the head's other skin
    lining     the head's triangles that own no texels (the folds laid into the mouth)
    <draw>     another draw (mouth, teeth, a ball), by its name
and the still's colour and luminance (0.2126 R + 0.7152 G + 0.0722 B) on that row are kept.
WHAT IS COUNTED per column: the upper lip's rows, and of them the LIT ones: lum at least --lit (0.6) of the middle lum (the median) of the skin rows among the
40 px rows next under the lower lip (the column's own skin, so the count does not hang on a lamp's strength); the rows from the upper lip's lowest row to the
lower lip's highest by name; the lower lip's rows and mean lum; the skin's lum under it. Rows are also said as parts of the mustache's rest
width in px (the width in mm over the mm one px covers at the lip's distance from the camera, by the record's upright angle).
THE ROWS TRACED run from 70 px over the lips' line to 110 px under it at a still 720 px high, in that part of any other height, and 40
rows more below, so that the 40 rows of skin under the lower lip are whole in the laugh too. (Before this was written the window was
70 and 110 px at every height: on a still 900 px high the laugh's skin under the lower lip was cut to its 13 to 22 rows next under the
lip, which lie in the lip's shade, and the lip's lum over the skin's and the count of lit rows were read against those alone.)
KEPT PER ROW from the lower lip's top row to 40 rows under its lowest (rowsFromTheLowerLipDown): the still's colour, the head's own paint
there and how far the triangle leans up, for lower_lip_colour.py (the lip's colour against the skin's in the paint and on the page).
WHAT IT DOES NOT SAY: whether a lip looks right; which lamp, grade or shape made a row dark (held_px_trace.py's leansUpDeg and the paint
are kept per row for that question).
"""
import argparse, hashlib, json, math, os, subprocess, sys, tempfile
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
ap = argparse.ArgumentParser(); ap.add_argument('--still', required=True); ap.add_argument('--glb', required=True); ap.add_argument('--mustache-mm', type=float, required=True)
ap.add_argument('--beside', type=float, default=0.15); ap.add_argument('--lit', type=float, default=0.6); ap.add_argument('--dark', type=float, default=90.0); ap.add_argument('--red', type=float, default=84.0)
ap.add_argument('--reach', type=float, default=16.0); ap.add_argument('--jaw', type=float, default=15.0); ap.add_argument('--middle-mm', type=float, default=-1.36); ap.add_argument('--line-mm', type=float, default=-90.2); ap.add_argument('--json'); ap.add_argument('--out'); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); rec = json.load(open(a.still + '.record.json')); w, h = rec['px'] if isinstance(rec['px'], list) else (1280, 720)
own = json.load(open(a.json or a.glb[:-4] + '.json'))['fit']['linings']['trianglesThatOwnTexels']; LUM = np.array([0.2126, 0.7152, 0.0722])
sys.path.insert(0, HERE); import glbio
_m = glbio.read_mesh(*glbio.load(a.glb), 'head'); JAW = np.asarray(_m['S'])[_m['names'].index('jawOpen')][:, 1] * 1000.0     # how far jawOpen 1 carries each point down, mm
def trace(pxs):
    with tempfile.NamedTemporaryFile(suffix='.json', delete=False) as t: out = t.name
    r = subprocess.run([sys.executable, os.path.join(HERE, 'held_px_trace.py'), '--still', a.still, '--glb', a.glb, '--px', ';'.join('%d,%d' % p for p in pxs), '--out', out], capture_output=True, text=True)
    if r.returncode: sys.exit('held_px_trace.py: ' + r.stderr[-600:])
    d = json.load(open(out)); os.unlink(out); return d
def name(p):
    t = p.get('drawnByThatRule')
    if not t: return 'nothing'
    if t['draw'] != 'head': return t['draw']
    if t['triangleRow'] >= own: return 'lining'
    c = np.array(t['coloursOfTheHeadsOwnPictureThere'][:3], float); y = float(np.mean([q[1] for q in t['pointsAtRestMm']]))
    if c @ LUM < a.dark and y > a.line_mm: return 'mustache'
    if c[0] - c[1] >= a.red and a.line_mm - a.reach < y < a.line_mm + a.reach: return 'lowerLip' if float(JAW[t['points']].mean()) < -a.jaw else 'upperLip'
    return 'skin'
# 1. where the mouth stands: a coarse upright scan of the picture's middle third finds the rows of lip paint, then level lines through the upper lip find the columns
coarse = trace([(x, y) for x in range(w // 3, 2 * w // 3, 16) for y in range(h // 4, 3 * h // 4, 4)])
lipy = [p['at'][1] for p in coarse['px'] if name(p) == 'upperLip']
if not lipy: sys.exit('no px of the upper lip found in the middle of the still')
yl = int(round(float(np.median(lipy)))); line = trace([(x, y) for y in (yl - 2, yl, yl + 2) for x in range(w // 3, 2 * w // 3, 1)])
cols = {}
for p in line['px']:
    t = p.get('drawnByThatRule')
    if t and t['draw'] == 'head' and t['triangleRow'] < own: cols.setdefault(p['at'][0], []).append(float(np.mean([q[0] for q in t['pointsAtRestMm']])))
xs = sorted(cols); rx = np.array([np.mean(cols[x]) for x in xs])
def column(mm): return xs[int(np.argmin(np.abs(rx - mm)))]
side = a.beside * a.mustache_mm; want = {'middle': a.middle_mm, 'besideAtPlusX': a.middle_mm + side, 'besideAtMinusX': a.middle_mm - side}
out = dict(tool='pipeline/heads/donnie/tripo/lips_on_the_page.py', still=os.path.basename(a.still), stillSha256=sha(a.still), head=os.path.basename(a.glb), headSha256=sha(a.glb),
           checkout=rec.get('checkout'), tier=rec.get('tier'), camera=rec.get('camera'), face=rec.get('face'), lights=rec.get('lights'), check=coarse.get('check'),
           rules=dict(mustachePaintLumUnder=a.dark, lipPaintRedLessGreenAtLeast=a.red, lipsLineRestYMm=a.line_mm, lipsReachFromTheLineMm=a.reach, lowerLipIsCarriedDownByJawOpenAtLeastMm=a.jaw, litIsThisPartOfTheSkinUnderTheLowerLip=a.lit, besideIsThisPartOfTheMustachesRestWidth=a.beside, mustacheRestWidthMm=a.mustache_mm), columns={})
for nm, mm in want.items():
    x = column(mm); t = trace([(x, y) for y in range(max(0, yl - round(70 * h / 720)), min(h, yl + round(110 * h / 720) + 40))]); rows = []
    for p in t['px']:
        d = p.get('drawnByThatRule') or {}; c = p['colour'][:3]
        rows.append(dict(y=p['at'][1], name=name(p), lum=round(float(np.array(c, float) @ LUM), 1), colour=c, paint=d.get('coloursOfTheHeadsOwnPictureThere'), leansUpDeg=d.get('leansUpDeg'), mm=d.get('mmFromTheCamera')))
    up = [r for r in rows if r['name'] == 'upperLip']; lo = [r for r in rows if r['name'] == 'lowerLip']
    if not up or not lo: out['columns'][nm] = dict(x=x, restXMm=round(mm, 2), says='no upper lip or no lower lip on this column', runs=[]); continue
    under = [r for r in rows if lo[-1]['y'] < r['y'] <= lo[-1]['y'] + 40 and r['name'] == 'skin']; skin = float(np.median([r['lum'] for r in under])) if under else None
    dist = float(np.mean([r['mm'] for r in up])); mmpx = 2 * dist * math.tan(math.radians(rec['camera']['fovDeg']) / 2) / h; wpx = a.mustache_mm / mmpx
    lit = [r for r in up if skin and r['lum'] >= a.lit * skin]; runs = []
    for r in rows:
        if runs and runs[-1]['name'] == r['name']: runs[-1]['rows'].append(r)
        else: runs.append(dict(name=r['name'], rows=[r]))
    between = [r for r in rows if up[-1]['y'] < r['y'] < lo[0]['y']]; names = {}
    for r in between: names.setdefault(r['name'], []).append(r['lum'])
    part = lambda n: round(n / wpx, 4)
    out['columns'][nm] = dict(x=x, restXMm=round(mm, 2), mmOnePxCovers=round(mmpx, 4), mustacheRestWidthPx=round(wpx, 1),
        upperLip=dict(rows=len(up), y=[up[0]['y'], up[-1]['y']], lit=len(lit), dark=len(up) - len(lit), litOfItsRows=round(len(lit) / len(up), 3), rowsAsPartOfTheMustachesWidth=part(len(up)), litAsPartOfTheMustachesWidth=part(len(lit)),
                      lumOfTheLit=round(float(np.mean([r['lum'] for r in lit])), 1) if lit else None, lumOfTheDark=round(float(np.mean([r['lum'] for r in up if r not in lit])), 1) if len(lit) < len(up) else None,
                      meanColour=np.mean([r['colour'] for r in up], 0).round().astype(int).tolist(), leansUpDeg=[round(float(np.min([r['leansUpDeg'] for r in up])), 1), round(float(np.max([r['leansUpDeg'] for r in up])), 1)]),
        betweenTheLips=dict(rows=len(between), byName={k: dict(rows=len(v), lum=round(float(np.mean(v)), 1)) for k, v in names.items()}, rowsUnderLum40=int(sum(r['lum'] < 40 for r in between)), asPartOfTheMustachesWidth=part(len(between))),
        lowerLip=dict(rows=len(lo), y=[lo[0]['y'], lo[-1]['y']], lum=round(float(np.mean([r['lum'] for r in lo])), 1), meanColour=np.mean([r['colour'] for r in lo], 0).round().astype(int).tolist(), rowsAsPartOfTheMustachesWidth=part(len(lo)),
                      lit=int(sum(1 for r in lo if skin and r['lum'] >= a.lit * skin))),
        skinUnderTheLowerLip=dict(rows=len(under), lum=round(skin, 1) if skin else None), lowerLipsLumOverTheSkins=round(float(np.mean([r['lum'] for r in lo])) / skin, 3) if skin else None,
        runs=[dict(name=r['name'], y=[r['rows'][0]['y'], r['rows'][-1]['y']], rows=len(r['rows']), lum=round(float(np.mean([q['lum'] for q in r['rows']])), 1)) for r in runs],
        rowsFromTheLowerLipDown=[dict(y=r['y'], name=r['name'], colour=r['colour'], paint=r['paint'], leansUpDeg=r['leansUpDeg']) for r in rows if lo[0]['y'] <= r['y'] <= lo[-1]['y'] + 40])
if a.out: json.dump(out, open(a.out, 'w'), indent=1)
for nm, c in out['columns'].items():
    if 'upperLip' not in c: print(nm, c['says']); continue
    u = c['upperLip']; l = c['lowerLip']; b = c['betweenTheLips']
    print(f"{nm} x {c['x']} (mustache {c['mustacheRestWidthPx']} px): upper lip {u['rows']} rows, {u['lit']} lit (lum {u['lumOfTheLit']}), {u['dark']} dark (lum {u['lumOfTheDark']}), leans {u['leansUpDeg']}; between {b['rows']} rows {b['byName']}; lower lip {l['rows']} rows lum {l['lum']} ({c['lowerLipsLumOverTheSkins']} of the skin under it, {c['skinUnderTheLowerLip']['lum']})")
