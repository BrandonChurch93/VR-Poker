#!/usr/bin/env python3
"""line_px_by_part_row.py: writes line_px_on_the_join_by_part.json for the head's test (B3406 (2)). It runs line_px_by_part.py (the
reader) on two stills of the laugh's peak from the seat, 26.3 handed to setCamera, 1600x900, one per drawer, drawn by ring_still.mjs
with --head FITTED, where FITTED is this folder's rough head file put through the join's own mouth fit (pipeline/mouth of --tree, as
neck_rows_on_the_join.py does it; /tmp/nk/fit.sh), and on trace_box.py's traces of those stills. It stops if a still's record names
another head file than FITTED, another camera or changed files. It judges nothing.

    python3 -B line_px_by_part_row.py --tree JOIN_TREE --fitted FITTED.glb --gl S.png:T.json --ss S.png:T.json"""
import argparse, hashlib, json, os, subprocess, sys
ap = argparse.ArgumentParser(); ap.add_argument('--tree', required=True); ap.add_argument('--fitted', required=True); ap.add_argument('--gl', required=True); ap.add_argument('--ss', required=True); a = ap.parse_args()
H = os.path.dirname(os.path.abspath(__file__)); sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
git = lambda *c: subprocess.run(['git', '-C', a.tree] + list(c), capture_output=True, text=True, check=True).stdout.strip()
doc = dict(tool='pipeline/heads/donnie/tripo/line_px_by_part_row.py', reader='pipeline/heads/donnie/tripo/line_px_by_part.py',
           what="at the laugh's peak from the seat (place 0,1.25,0.898, aim 0.827,1.26,0), 26.3 handed to setCamera, 1600x900, box 700,515,885,615, this folder's rough head file put through the join's own mouth fit: the dark px of the line above the tooth tops (line_above_the_tooth_tops.py's px), each named by the triangle the page draws there. Parts of the fitted draw head: 0 the head's skin as handed to the fit, 3 the piece's tongue, 4 its gums, 5 its inside (pipeline/mouth/fit_mouth.py of the tree).",
           rawSha256=sha(os.path.join(H, 'donnie-head.rough.glb')), fittedSha256=sha(a.fitted), joinsTree=git('rev-parse', 'HEAD'), drawers={})
for d in ('gl', 'ss'):
    still, trace = getattr(a, d).split(':'); rec = json.load(open(still + '.record.json')); ck = rec['checkout']; df = ck['filesThatDifferFromTheCommit']
    assert rec['head']['sha256'] == doc['fittedSha256'] and rec['tier'] == 'rough' and rec['drawerAsked'] == d and rec['px'] == [1600, 900] and abs(rec['camera']['fovDeg'] - 26.3) < 1e-6 and not (any(df) if isinstance(df, list) else df), "not the row's still: " + d
    r = json.loads(subprocess.run([sys.executable, '-B', os.path.join(H, 'line_px_by_part.py'), '--still', still, '--trace', trace, '--glb', a.fitted], capture_output=True, text=True, check=True).stdout)
    doc['drawers'][d] = dict(still=dict(file=os.path.basename(still), sha256=sha(still)), checkout=ck['commit'], face=(rec.get('face') or {}).get('name'), **{k: r[k] for k in ('box', 'columnsWithATeethsTop', 'columnsWithALine', 'linesDarkPx', 'pxByKind', 'columnsByKind', 'byKind', 'theHeadsSkin')})
json.dump(doc, open(os.path.join(H, 'line_px_on_the_join_by_part.json'), 'w'), indent=1)
print('raw', doc['rawSha256'][:8], 'fitted', doc['fittedSha256'][:8], 'tree', doc['joinsTree'][:8], '|', ' ; '.join('%s: line %d px in %d columns, by kind %s' % (d, e['linesDarkPx'], e['columnsWithALine'], json.dumps(e['pxByKind'])) for d, e in doc['drawers'].items()))
