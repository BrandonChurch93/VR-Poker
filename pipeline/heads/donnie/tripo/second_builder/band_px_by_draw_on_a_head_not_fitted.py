#!/usr/bin/env python3
"""band_px_by_draw_on_a_head_not_fitted.py: a READER. It changes nothing and judges nothing.

    python3 -B second_builder/band_px_by_draw_on_a_head_not_fitted.py --still S.png --trace T.json --glb HEAD.glb --json HEAD.json [--box 700,515,885,615] [--out r.json]

It is line_px_by_draw_on_a_head_not_fitted.py's naming laid on another reader's px (that file is not changed behind its sent
numbers). THE PX are the first builder's: band_over_the_tooth_tops.py run unchanged on the still (in each column with a tooth's
top, the one run of px under Lum 40 right above it; a column whose run is over its reach is left out by him and is not read here).
Each px of a band is named by trace_box.py's trace of the same still and head file (checked by sha256), by the nearest triangle
the trace says is drawn there:
  "the head's draw, a row that owns texels (skin)"      draw head, triangleRow under fit.linings.trianglesThatOwnTexels of HEAD.json
  "the head's draw, a row that owns no texels (lining)"  draw head, any other row
  "the draw NAME"                                        another draw of the head file (its own mouth draws)
  "nothing"                                              no triangle
THE READ IS OF A HEAD FILE NOT FITTED: no step of the join's fit ran. It is not laid beside a read of a fitted file."""
import argparse, hashlib, json, os, subprocess, sys, tempfile
HERE = os.path.dirname(os.path.abspath(__file__)); UP = os.path.dirname(HERE); sys.dont_write_bytecode = True
ap = argparse.ArgumentParser(); ap.add_argument('--still', required=True); ap.add_argument('--trace', required=True); ap.add_argument('--glb', required=True); ap.add_argument('--json', required=True)
ap.add_argument('--box', default='700,515,885,615'); ap.add_argument('--out'); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
T = json.load(open(a.trace)); assert T['still']['sha256'] == sha(a.still) and T['head']['sha256'] == sha(a.glb), 'the trace is of another still or head file'
HJ = json.load(open(a.json)); assert HJ['sha256'] == sha(a.glb), 'the json is of another head file'; own = HJ['fit']['linings']['trianglesThatOwnTexels']
t = tempfile.mktemp(suffix='.json'); subprocess.run([sys.executable, '-B', os.path.join(UP, 'band_over_the_tooth_tops.py'), '--still', a.still, '--box', a.box, '--out', t], capture_output=True, text=True, check=True); L = json.load(open(t)); os.remove(t)
by = {tuple(p['at']): p for p in T['px']}; kinds = {}; cols = {}; percol = []
for c in L['columns']:
    if c['bandPx'] < 1: continue
    m = {}
    for y in range(c['toothsTopY'] - c['bandPx'], c['toothsTopY']):
        n = (by.get((c['x'], y)) or {}).get('drawnByThatRule')
        if (c['x'], y) not in by: k = 'outside the trace'
        elif not n or not n.get('draw'): k = 'nothing'
        elif n['draw'] == 'head': k = "the head's draw, a row that owns texels (skin)" if n['triangleRow'] < own else "the head's draw, a row that owns no texels (lining)"
        else: k = 'the draw ' + n['draw']
        kinds[k] = kinds.get(k, 0) + 1; cols.setdefault(k, set()).add(c['x']); m[k] = m.get(k, 0) + 1
    percol.append(dict(x=c['x'], bandPx=c['bandPx'], toothsTopY=c['toothsTopY'], pxByKind=m))
tot = sum(kinds.values())
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/band_px_by_draw_on_a_head_not_fitted.py', firstLine='A READ OF A HEAD FILE NOT FITTED: no step of the join\'s fit ran (no neck step, no mouth\'s piece).',
           still=T['still'], head=T['head'], trianglesThatOwnTexels=own, box=a.box, columnsWithAToothsTop=L['columnsWithATeethsTop'], columnsLeftOutByHisReaderForARunOverTheReach=L.get('columnsLeftOutForARunOverTheReach'),
           columnsWithABand=L['columnsWithABand'], bandPxByHisReader=L['bandPx'], bandPxNamedHere=tot, pxByKind=dict(sorted(kinds.items(), key=lambda kv: -kv[1])), columnsByKind={k: len(v) for k, v in cols.items()}, columns=percol)
if a.out: json.dump(out, open(a.out, 'w'), indent=1)
print(out['head']['sha256'][:8], 'columns with a band', out['columnsWithABand'], 'band px', L['bandPx'], 'named', tot, json.dumps(out['pxByKind']), json.dumps(out['columnsByKind']))
