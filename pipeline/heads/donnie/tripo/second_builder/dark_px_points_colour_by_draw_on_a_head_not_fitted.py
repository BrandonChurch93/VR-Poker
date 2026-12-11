#!/usr/bin/env python3
"""dark_px_points_colour_by_draw_on_a_head_not_fitted.py: a READER. It changes nothing and judges nothing.

    python3 -B second_builder/dark_px_points_colour_by_draw_on_a_head_not_fitted.py --which line|band --still S.png --trace T.json --glb HEAD.glb --json HEAD.json [--box 700,515,885,615] [--out r.json]

THE PX are the first builder's: --which line: line_above_the_tooth_tops.py's (the 4 px right above each tooth's top that are under
its Lum bar); --which band: band_over_the_tooth_tops.py's (the run under Lum 40 right above each tooth's top). Both run unchanged.
Each px is named as line_px_by_draw_on_a_head_not_fitted.py and band_px_by_draw_on_a_head_not_fitted.py name it (those files and
the two dark_px_* readers before this one are not changed behind their numbers). For a px of the head's draw this file reads, in
HEAD.glb, COLOR_0 of the three points of the nearest triangle the trace says is drawn there (glbio.read_mesh's `C`, 0 to 1; a
glTF material multiplies the base colour by it) and takes the mean of the three points' red, green and blue. Written by kind: px,
the mean Lum in the still, the mean of that points' colour, and how many px have it under 0.1 and how many 0.9 or over.
THE READ IS OF A HEAD FILE NOT FITTED: no step of the join's fit ran. It is not laid beside a read of a fitted file."""
import argparse, hashlib, json, os, subprocess, sys, tempfile
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); UP = os.path.dirname(HERE); sys.path.insert(0, UP); sys.dont_write_bytecode = True
import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--which', required=True, choices=['line', 'band']); ap.add_argument('--still', required=True); ap.add_argument('--trace', required=True); ap.add_argument('--glb', required=True)
ap.add_argument('--json', required=True); ap.add_argument('--box', default='700,515,885,615'); ap.add_argument('--out'); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
T = json.load(open(a.trace)); assert T['still']['sha256'] == sha(a.still) and T['head']['sha256'] == sha(a.glb), 'the trace is of another still or head file'
HJ = json.load(open(a.json)); assert HJ['sha256'] == sha(a.glb), 'the json is of another head file'; own = HJ['fit']['linings']['trianglesThatOwnTexels']
tool = 'line_above_the_tooth_tops.py' if a.which == 'line' else 'band_over_the_tooth_tops.py'
t = tempfile.mktemp(suffix='.json'); subprocess.run([sys.executable, '-B', os.path.join(UP, tool), '--still', a.still, '--box', a.box, '--out', t], capture_output=True, text=True, check=True); L = json.load(open(t)); os.remove(t)
from PIL import Image
lum = np.asarray(Image.open(a.still).convert('RGB')).astype(float) @ np.array([0.2126, 0.7152, 0.0722]); by = {tuple(p['at']): p for p in T['px']}
px = []; Jg, Bg = glbio.load(a.glb); M = glbio.read_mesh(Jg, Bg, 'head'); C = np.asarray(M['C'], float)[:, :3] if 'C' in M else None
for c in L['columns']:
    if a.which == 'line': px += [(c['x'], y) for y in range(c['toothsTopY'] - L['pxReadAboveTheTop'], c['toothsTopY']) if lum[y, c['x']] < L['darkIsLumUnder']]
    else: px += [(c['x'], y) for y in range(c['toothsTopY'] - c['bandPx'], c['toothsTopY'])]
cells = {}
for (x, y) in px:
    n = (by.get((x, y)) or {}).get('drawnByThatRule')
    if not n or not n.get('draw'): k = 'nothing'; side = None
    else:
        k = ("the head's draw, a row that owns texels (skin)" if n['triangleRow'] < own else "the head's draw, a row that owns no texels (lining)") if n['draw'] == 'head' else 'the draw ' + n['draw']; side = n.get('faces')
    c = cells.setdefault(k, dict(px=0, lum=[], f=[])); c['px'] += 1; c['lum'].append(float(lum[y, x])); 
    if n and n.get('draw') == 'head' and C is not None: c['f'].append(float(C[n['points']].mean()))
res = {k: dict(px=v['px'], meanLumInTheStill=round(float(np.mean(v['lum'])), 1), pxWithAPointsColour=len(v['f']), meanOfThePointsColour=(round(float(np.mean(v['f'])), 3) if v['f'] else None), pxWithItUnder0p1=int(sum(1 for q in v['f'] if q < 0.1)), pxWithIt0p9OrOver=int(sum(1 for q in v['f'] if q >= 0.9))) for k, v in sorted(cells.items(), key=lambda kv: -kv[1]['px'])}
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/dark_px_points_colour_by_draw_on_a_head_not_fitted.py', firstLine='A READ OF A HEAD FILE NOT FITTED: no step of the join\'s fit ran (no neck step, no mouth\'s piece).',
           which=a.which, pxFrom=tool, still=T['still'], head=T['head'], trianglesThatOwnTexels=own, box=a.box, pxInAll=len(px), byKind=res)
if a.out: json.dump(out, open(a.out, 'w'), indent=1)
print(a.which, out['head']['sha256'][:8], 'px', len(px), json.dumps(res))
