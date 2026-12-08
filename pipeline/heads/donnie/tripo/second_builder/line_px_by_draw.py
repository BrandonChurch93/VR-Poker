#!/usr/bin/env python3
"""line_px_by_draw.py: a READER. The dark px of the line above the tooth tops (line_above_the_tooth_tops.py's own px: in each column
with a tooth's top, those of the 4 px right above it under Lum 40) on one still of a head file that carries no _PART (a film or rough
head file as this folder holds it, its own mouth draws in it), each named by the triangle the page draws there (trace_box.py's trace
of the same still and head file). line_px_by_part.py does this for a fitted file; this one names by draw and, in the draw head, by
whether the triangle is a skin's (its row under the json's fit.linings.trianglesThatOwnTexels) or one of the head's own lining rows.
It changes nothing and judges nothing.

    python3 -B second_builder/line_px_by_draw.py --still S.png --trace T.json --glb HEAD.glb --json HEAD.json [--box 700,515,885,615] [--out r.json]
"""
import argparse, collections, hashlib, json, os, subprocess, sys, tempfile
import numpy as np
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, HERE)
import glbio
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('--still', required=True); ap.add_argument('--trace', required=True); ap.add_argument('--glb', required=True); ap.add_argument('--json', required=True)
ap.add_argument('--box', default='700,515,885,615'); ap.add_argument('--out'); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
T = json.load(open(a.trace)); assert T['still']['sha256'] == sha(a.still) and T['head']['sha256'] == sha(a.glb), 'the trace is of another still or head file'
hj = json.load(open(a.json)); assert hj['sha256'] == sha(a.glb), 'the json is of another head file'; own = hj['fit']['linings']['trianglesThatOwnTexels']
t = tempfile.mktemp(suffix='.json'); subprocess.run([sys.executable, '-B', os.path.join(HERE, 'line_above_the_tooth_tops.py'), '--still', a.still, '--box', a.box, '--out', t], capture_output=True, text=True, check=True); L = json.load(open(t)); os.remove(t)
lum = np.asarray(Image.open(a.still).convert('RGB')).astype(float) @ np.array([0.2126, 0.7152, 0.0722]); by = {tuple(p['at']): p for p in T['px']}
J, B = glbio.load(a.glb); C = glbio.read_mesh(J, B, 'head').get('C')
kinds = collections.Counter(); cols = collections.defaultdict(set); px = []
for c in L['columns']:
    for y in range(c['toothsTopY'] - L['pxReadAboveTheTop'], c['toothsTopY']):
        if lum[y, c['x']] >= L['darkIsLumUnder']: continue
        n = by[(c['x'], y)].get('drawnByThatRule')
        if not n: k = 'nothing'
        elif n['draw'] != 'head': k = 'the draw ' + n['draw']
        else: k = "the head's skin" if n['triangleRow'] < own else "the head's own lining rows"
        kinds[k] += 1; cols[k].add(c['x'])
        e = dict(at=[c['x'], y], toothsTopY=c['toothsTopY'], lum=round(float(lum[y, c['x']]), 1), kind=k)
        if n and n['draw'] == 'head':
            e.update(triangleRow=n['triangleRow'], paintThere=n.get('coloursOfTheHeadsOwnPictureThere'), meanVertexColour=[round(float(v), 2) for v in C[n['points'], :3].mean(0)] if C is not None else None, pointsAtRestMm=n.get('pointsAtRestMm'), faces=n.get('faces'))
        px.append(e)
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/line_px_by_draw.py', says='a reader; it lays no bar and judges nothing', still=dict(file=os.path.basename(a.still), sha256=sha(a.still)), head=dict(file=os.path.basename(a.glb), sha256=sha(a.glb)), box=[int(v) for v in a.box.split(',')],
           trianglesThatOwnTexels=own, columnsWithATeethsTop=L['columnsWithATeethsTop'], columnsWithALine=L['columnsWithALine'], linesDarkPx=L['linesDarkPx'], pxByKind=dict(kinds), columnsByKind={k: sorted(v) for k, v in cols.items()}, px=px)
if a.out: open(a.out, 'w').write(json.dumps(out, indent=1))
print(json.dumps(dict(columnsWithALine=out['columnsWithALine'], linesDarkPx=out['linesDarkPx'], pxByKind=out['pxByKind'], columnsByKind=out['columnsByKind'])))
