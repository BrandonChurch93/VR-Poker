#!/usr/bin/env python3
"""line_px_by_draw_on_a_head_not_fitted.py: a READER (B6437 (3), read 4). It changes nothing and judges nothing.

    python3 -B second_builder/line_px_by_draw_on_a_head_not_fitted.py --still S.png --trace T.json --glb HEAD.glb --json HEAD.json [--box 700,515,885,615] [--out r.json]

WHY A NEW FILE: the first builder's line_px_by_part.py names a px by the _PART of its triangle's vertices, which only a FITTED
head file carries; on a head file as it is (not fitted) the trace gives parts null and that reader stops. His file is not changed.

THE PX are his own: line_above_the_tooth_tops.py run unchanged on the still (in each column with a tooth's top, those of the px
right above it that are under its Lum bar). Each px is named by trace_box.py's trace of the same still and head file (checked
by sha256), by the nearest triangle the trace says is drawn there:
  "the head's draw, a row that owns texels (skin)"      draw head, triangleRow under fit.linings.trianglesThatOwnTexels of HEAD.json
  "the head's draw, a row that owns no texels (lining)"  draw head, any other row
  "the draw NAME"                                        another draw of the head file (its own mouth draws)
  "nothing"                                              no triangle
(the naming rule is black_px_by_what_draws_them.py's own). For the skin px: how many lie on rows whose three points stand above
the lips' line at rest (--lips-line, -90.7 mm, lips_gap_by_parts.py's own for a raw file) and how many under it.
THE READ IS OF A HEAD FILE NOT FITTED: no step of the join's fit ran. It is not laid beside a read of a fitted file."""
import argparse, hashlib, json, os, subprocess, sys, tempfile
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); UP = os.path.dirname(HERE); sys.path.insert(0, UP); sys.dont_write_bytecode = True
import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--still', required=True); ap.add_argument('--trace', required=True); ap.add_argument('--glb', required=True); ap.add_argument('--json', required=True)
ap.add_argument('--box', default='700,515,885,615'); ap.add_argument('--lips-line', type=float, default=-90.7); ap.add_argument('--out'); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
T = json.load(open(a.trace)); assert T['still']['sha256'] == sha(a.still) and T['head']['sha256'] == sha(a.glb), 'the trace is of another still or head file'
HJ = json.load(open(a.json)); assert HJ['sha256'] == sha(a.glb), 'the json is of another head file'; own = HJ['fit']['linings']['trianglesThatOwnTexels']
t = tempfile.mktemp(suffix='.json'); subprocess.run([sys.executable, '-B', os.path.join(UP, 'line_above_the_tooth_tops.py'), '--still', a.still, '--box', a.box, '--out', t], capture_output=True, text=True, check=True); L = json.load(open(t)); os.remove(t)
from PIL import Image
lum = np.asarray(Image.open(a.still).convert('RGB')).astype(float) @ np.array([0.2126, 0.7152, 0.0722]); by = {tuple(p['at']): p for p in T['px']}
J, B = glbio.load(a.glb); d = glbio.read_mesh(J, B, 'head'); P = np.asarray(d['P'], float); P = P * (1000.0 if np.abs(P).max() < 5 else 1.0)
kinds = {}; cols = {}; above = under = across = 0
for c in L['columns']:
    for y in range(c['toothsTopY'] - L['pxReadAboveTheTop'], c['toothsTopY']):
        if lum[y, c['x']] >= L['darkIsLumUnder']: continue
        n = by[(c['x'], y)].get('drawnByThatRule')
        if not n or not n.get('draw'): k = 'nothing'
        elif n['draw'] == 'head': k = "the head's draw, a row that owns texels (skin)" if n['triangleRow'] < own else "the head's draw, a row that owns no texels (lining)"
        else: k = 'the draw ' + n['draw']
        kinds[k] = kinds.get(k, 0) + 1; cols.setdefault(k, set()).add(c['x'])
        if k.endswith('(skin)'):
            ys = P[n['points'], 1]
            if (ys > a.lips_line).all(): above += 1
            elif (ys < a.lips_line).all(): under += 1
            else: across += 1
tot = sum(kinds.values())
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/line_px_by_draw_on_a_head_not_fitted.py', firstLine='A READ OF A HEAD FILE NOT FITTED: no step of the join\'s fit ran (no neck step, no mouth\'s piece).',
           still=T['still'], head=T['head'], trianglesThatOwnTexels=own, box=a.box, columnsWithAToothsTop=len(L['columns']), darkPxOfTheLine=tot,
           columnsWithADarkPx=len(set().union(*cols.values())) if cols else 0, pxByKind=dict(sorted(kinds.items(), key=lambda kv: -kv[1])), columnsByKind={k: len(v) for k, v in cols.items()},
           skinPxByItsRowsRestPlace=dict(allThreePointsAboveTheLipsLine=above, allThreePointsUnderIt=under, acrossIt=across, lipsLineYmm=a.lips_line))
if a.out: json.dump(out, open(a.out, 'w'), indent=1)
print(out['head']['sha256'][:8], 'columns', out['columnsWithADarkPx'], 'dark px', tot, json.dumps(out['pxByKind']), json.dumps(out['skinPxByItsRowsRestPlace']))
