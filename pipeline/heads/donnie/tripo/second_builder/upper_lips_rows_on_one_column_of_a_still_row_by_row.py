#!/usr/bin/env python3
"""upper_lips_rows_on_one_column_of_a_still_row_by_row.py: a READER. It changes nothing and judges nothing.

    python3 -B second_builder/upper_lips_rows_on_one_column_of_a_still_row_by_row.py --still S.png --glb HEAD.glb --lips LIPS.json
        --tier film --state rest [--column middle] [--says TEXT] [--out r.json]            (run from pipeline/heads/donnie/tripo)

WHY: the row "Donnie's upper lip is lit at the mouth's middle on the page (B2266 (5))" counts, on one px column of a still, the upper
lip's rows whose lum is --lit (0.6) or more of the skin's under the lower lip, as a part of the mustache's rest width in px.
lips_on_the_page.py keeps the count alone. This prints the column row by row, so that it can be said which row is the first not lit,
how far it is under the bar, and what the head file holds there.

WHAT IS READ: LIPS.json (a print of lips_on_the_page.py) gives the column's x, the upper lip's first and last y, the skin's lum under
the lower lip and the mustache's rest width in px for the tier and the state asked. For each px of that column from 4 rows over the
lip to 4 rows under it, held_px_trace.py (the folder's own tracer, the rule lips_on_the_page.py uses) names the triangle the page
drew; this reader writes the still's colour there, its lum (0.2126 R + 0.7152 G + 0.0722 B of the 8 bit values), the lum the row
needs to count as lit, the head's own paint there and its lum, the still's lum over the paint's (8 bit values both; not a light's
measure), the triangle's lean and its three points at rest. Then: the lit rows by this reader's own count, the rows the bar asks
(the least whole count that reaches --bar of the width), and for each row short, in order from the lit band's end, the lum it lacks.
WHAT IT CANNOT SAY: why a row is drawn as dark as it is (the page's lamps, the light's grade, the normals, the paint), nor whether
anyone sees it.
"""
import argparse, hashlib, json, math, os, subprocess, sys, tempfile
import numpy as np
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ap = argparse.ArgumentParser(); ap.add_argument('--still', required=True); ap.add_argument('--glb', required=True); ap.add_argument('--lips', required=True)
ap.add_argument('--tier', default='film'); ap.add_argument('--state', default='rest'); ap.add_argument('--column', default='middle'); ap.add_argument('--lit', type=float, default=0.6)
ap.add_argument('--bar', type=float, default=0.060); ap.add_argument('--says', default=''); ap.add_argument('--out'); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); LUM = np.array([0.2126, 0.7152, 0.0722])
lips = json.load(open(a.lips)); t = lips['tiers'][a.tier]; c = t[a.state]['columns'][a.column]; u = c['upperLip']
if t['headSha256'] != sha(a.glb): sys.exit('the lips json is not of this head file')
x = c['x']; y0, y1 = u['y']; skin = c['skinUnderTheLowerLip']['lum']; width = c['mustacheRestWidthPx']; need = a.lit * skin
with tempfile.NamedTemporaryFile(suffix='.json', delete=False) as f: tmp = f.name
r = subprocess.run([sys.executable, '-B', os.path.join(HERE, 'held_px_trace.py'), '--still', a.still, '--glb', a.glb, '--px', ';'.join('%d,%d' % (x, y) for y in range(y0 - 4, y1 + 5)), '--out', tmp], capture_output=True, text=True)
if r.returncode: sys.exit('held_px_trace.py: ' + r.stderr[-600:])
d = json.load(open(tmp)); os.unlink(tmp); rows = []
for p in d['px']:
    k = p.get('drawnByThatRule') or {}; col = p['colour'][:3]; lum = float(np.array(col, float) @ LUM); paint = k.get('coloursOfTheHeadsOwnPictureThere'); pl = float(np.array(paint[:3], float) @ LUM) if paint else None
    rows.append(dict(y=p['at'][1], inTheLipsRowsOfTheJson=bool(y0 <= p['at'][1] <= y1), draw=k.get('draw'), triangleRow=k.get('triangleRow'), points=k.get('points'), colour=col, lum=round(lum, 1),
                     lumOverTheLumALitRowNeeds=round(lum / need, 3), lumItLacks=round(max(0.0, need - lum), 1), paint=paint, paintLum=round(pl, 1) if pl is not None else None,
                     stillLumOverPaintLum=round(lum / pl, 3) if pl else None, leansUpDeg=k.get('leansUpDeg'), facesTheCamera=k.get('facesTheCamera'), pointsAtRestMm=k.get('pointsAtRestMm')))
lip = [q for q in rows if q['inTheLipsRowsOfTheJson']]; lit = [q for q in lip if q['lum'] >= need]; asked = math.ceil(a.bar * width - 1e-9); dark = [q for q in lip if q['lum'] < need]
short = sorted(dark, key=lambda q: q['lumItLacks'])[:max(0, asked - len(lit))]
rec = json.load(open(a.still + '.record.json'))
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/upper_lips_rows_on_one_column_of_a_still_row_by_row.py', says=a.says,
           checkout=dict(commit=subprocess.run(['git', 'rev-parse', 'HEAD'], capture_output=True, text=True, cwd=HERE).stdout.strip(),
                         filesThatDifferFromTheCommit=len([l for l in subprocess.run(['git', 'status', '--short'], capture_output=True, text=True, cwd=HERE).stdout.splitlines() if l.strip()])),
           still=dict(file=os.path.basename(a.still), sha256=sha(a.still), checkout=rec.get('checkout'), camera=rec.get('camera'), headSha256InItsRecord=(rec.get('head') or {}).get('sha256')),
           head=dict(file=os.path.basename(a.glb), sha256=sha(a.glb)), lipsJson=dict(file=os.path.basename(a.lips), sha256=sha(a.lips), tier=a.tier, state=a.state, column=a.column),
           column=dict(x=x, upperLipY=[y0, y1], rowsOfTheUpperLip=len(lip), skinUnderTheLowerLipLum=skin, litIsThisPartOfIt=a.lit, lumALitRowNeeds=round(need, 1), mustacheRestWidthPx=width,
                       litRowsInTheJson=u['lit'], litRowsByThisReader=len(lit), litAsPartOfTheWidth=round(len(lit) / width, 4), bar=a.bar, litRowsTheBarAsks=asked, rowsShort=max(0, asked - len(lit)),
                       theRowsNearestTheBarAmongTheDark=[dict(y=q['y'], lum=q['lum'], lumItLacks=q['lumItLacks'], paintLum=q['paintLum'], leansUpDeg=q['leansUpDeg'], triangleRow=q['triangleRow']) for q in short],
                       skinLumThatWouldCountThemLit=round(short[-1]['lum'] / a.lit, 1) if short else None),
           rows=rows)
if a.out: json.dump(out, open(a.out, 'w'), indent=1)
k = out['column']; print(f"x {x}, upper lip y {y0} to {y1} ({len(lip)} rows), skin {skin}, a lit row needs lum {k['lumALitRowNeeds']}; lit {len(lit)} (json {u['lit']}) = {k['litAsPartOfTheWidth']} of {width} px; the bar {a.bar} asks {asked} rows; short {k['rowsShort']}")
for q in rows: print(f"  y {q['y']} {'lip' if q['inTheLipsRowsOfTheJson'] else '   '} {str(q['draw'])[:6]:6} tri {q['triangleRow']} lum {q['lum']:6} lacks {q['lumItLacks']:5} paint lum {q['paintLum']} still/paint {q['stillLumOverPaintLum']} leans {q['leansUpDeg']}")
