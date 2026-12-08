#!/usr/bin/env python3
"""neck_rows_on_the_join.py: writes neck_px_in_the_mouth_on_the_join.json for the head's test (B3357).

The join's own two neck rows of rough (tests/scene.donnie.mouth-neck.test.ts in a tree of the join: at his 36 widest spoken mouths,
his laugh's peak and the peak of B2307 (4), his head as the frame stands it and 30 degrees down, 0 px of his body stand inside the
opening), read on a raw rough head file through the join's own mouth fit (pipeline/mouth of that tree, as its build.sh runs it:
the fit's tool, then teeth_nodes.py when the fit names teethNodes). The fitted file is written under /tmp, laid in the tree as
public/assets/men/donnie-head.rough.glb for the run and the tree's own file is put back after (git checkout of that one path).

    python3 -B neck_rows_on_the_join.py --tree /tmp/w/jn [--raw RAW.rough.glb] [--trial NAME]

Without --raw it reads this folder's donnie-head.rough.glb and writes the entry `landed`; with --raw and --trial NAME it writes
trials.NAME. The tree's tracked files must be clean (0 differ) before and after. It counts; it judges nothing."""
import argparse, hashlib, json, os, re, shutil, subprocess, sys, tempfile
ap = argparse.ArgumentParser(); ap.add_argument('--tree', required=True); ap.add_argument('--raw'); ap.add_argument('--trial'); a = ap.parse_args()
H = os.path.dirname(os.path.abspath(__file__)); sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); T = a.tree
git = lambda *c: subprocess.run(['git', '-C', T, *c], capture_output=True, text=True, check=True).stdout.strip()
raw = a.raw or os.path.join(H, 'donnie-head.rough.glb'); assert bool(a.raw) == bool(a.trial), 'a --raw other than the landed file needs --trial NAME, and the other way round'
assert git('status', '--short', '-uno') == '', 'the tree is not clean'
M = os.path.join(T, 'pipeline', 'mouth'); fit = json.load(open(os.path.join(M, 'fit', 'donnie.json'))); t = tempfile.mkdtemp(prefix='neckrow.', dir='/tmp'); laid = os.path.join(T, 'public/assets/men/donnie-head.rough.glb')
try:
    subprocess.run([sys.executable, '-B', os.path.join(M, fit.get('tool', 'fit_mouth.py')), '--man', 'donnie', '--tier', 'rough', '--in', raw, '--out', t + '/f.glb', '--report', t + '/r.json', '--from', 'trial'], capture_output=True, check=True)
    if fit.get('teethNodes'):
        subprocess.run([sys.executable, '-B', os.path.join(M, 'teeth_nodes.py'), t + '/f.glb', t + '/n.glb', '--material', fit['teethNodes'], '--report', t + '/nodes.json'], capture_output=True, check=True); shutil.copy(t + '/n.glb', t + '/f.glb')
    fitted = sha(t + '/f.glb'); shutil.copy(t + '/f.glb', laid)
    subprocess.run(['npx', 'vitest', 'run', '--project', 'unit', 'tests/scene.donnie.mouth-neck.test.ts', '-t', 'rough', '--reporter=json', '--outputFile=' + t + '/v.json'], cwd=T, capture_output=True)
    v = json.load(open(t + '/v.json'))
finally:
    git('checkout', 'HEAD', '--', 'public/assets/men/donnie-head.rough.glb'); shutil.rmtree(t, ignore_errors=True)
assert git('status', '--short', '-uno') == '', 'the tree is not clean after the run'
rows = {}
for r in v['testResults'][0]['assertionResults']:
    k = 'asTheFrameStandsIt' if 'as the frame stands it' in r['title'] else 'down30' if '30 degrees down' in r['title'] else None
    if k is None or r['status'] not in ('passed', 'failed'): continue
    msg = re.sub(r'\x1b\[[0-9;]*m', '', ' '.join(r.get('failureMessages') or [])).split(': expected [')[0]; px = [(int(n), w) for n, w in re.findall(r'(\d+) px at (.*?) \(chin', msg)]
    assert r['status'] == 'passed' or px, 'the row failed without a count: ' + msg[:300]
    rows[k] = dict(row=r['title'], status=r['status'], mouths=len(px), px=sum(n for n, _ in px), at=['%d px at %s' % q for q in px])
assert set(rows) == {'asTheFrameStandsIt', 'down30'}, 'the two rows were not both run'
e = dict(rawSha256=sha(raw), fittedSha256=fitted, joinsTree=git('rev-parse', 'HEAD'), rows=rows)
p = os.path.join(H, 'neck_px_in_the_mouth_on_the_join.json'); doc = json.load(open(p)) if os.path.exists(p) else dict(trials={})
doc.update(tool='pipeline/heads/donnie/tripo/neck_rows_on_the_join.py', what="the join's two neck rows of rough (tests/scene.donnie.mouth-neck.test.ts of the join's tree) on a raw rough head file through the join's own mouth fit: px of his body inside the opening at his 36 widest spoken mouths, his laugh's peak and the peak of B2307 (4), bar 0")
if a.trial: doc['trials'][a.trial] = e
else: doc['landed'] = e
json.dump(doc, open(p, 'w'), indent=1)
print(a.trial or 'landed', 'raw', e['rawSha256'][:8], 'fitted', fitted[:8], 'tree', e['joinsTree'][:8], '|', ' ; '.join('%s: %d mouths %d px' % (k, r['mouths'], r['px']) for k, r in sorted(rows.items())))
