#!/usr/bin/env python3
"""reread_lid_counted_px.py: lid_counted_px_off_the_edge_on_the_page.json read again for one tier (B3437 (2)).

    python3 -B reread_lid_counted_px.py --tier rough|film --draws R --root CHECKOUT --says "..." [--write]

R holds lid_edge_stills.mjs's folders lid.TIER.first.1..3 and lid.TIER.cards.1..3 (13.3, seed 2, three draws a frame) of this folder's
head file of the tier. lid_counted_px_row.py (as it stands) reads them into a scratch file; the tier's two readings are laid into the
file, the other tier's are kept as they stand, and what stood for this tier is kept under readAgain.before[TIER] (head's sha256 and
the count a frame). It stops unless both readings name this folder's head file. It draws nothing and judges nothing."""
import argparse, hashlib, json, os, subprocess, sys, tempfile
ap = argparse.ArgumentParser(); ap.add_argument('--tier', required=True); ap.add_argument('--draws', required=True); ap.add_argument('--root', required=True); ap.add_argument('--says', required=True); ap.add_argument('--write', action='store_true'); a = ap.parse_args()
H = os.path.dirname(os.path.abspath(__file__)); p = os.path.join(H, 'lid_counted_px_off_the_edge_on_the_page.json'); d = json.load(open(p)); own = hashlib.sha256(open(os.path.join(H, 'donnie-head.%s.glb' % a.tier), 'rb').read()).hexdigest(); t = tempfile.mktemp(suffix='.json')
spec = ';'.join('%s:%s:%s' % (a.tier, f, ','.join(os.path.join(a.draws, 'lid.%s.%s.%d' % (a.tier, f, i)) for i in (1, 2, 3))) for f in ('first', 'cards'))
r = subprocess.run([sys.executable, '-B', os.path.join(H, 'lid_counted_px_row.py'), '--draws', spec, '--root', a.root, '--out', t], capture_output=True, text=True); assert r.returncode == 0, r.stderr[-800:]
print(r.stdout.strip()); n = json.load(open(t))['readings'][a.tier]; os.remove(t); was = d['readings'][a.tier]
for f in ('first', 'cards'):
    assert n[f]['headSha256'] == own, (f, n[f]['headSha256'][:8]); print(a.tier, f, own[:8], 'count', n[f]['count'], '| before', was[f]['headSha256'][:8], 'count', was[f]['count'])
ra = d.get('readAgain') if isinstance(d.get('readAgain'), dict) else dict(says=str(d.get('readAgain')))
ra.setdefault('before', {})[a.tier] = {f: dict(headSha256=was[f]['headSha256'], count=was[f]['count'], touchNoneInTwoDrawsOfThree=was[f]['touchNoneInTwoDrawsOfThree']) for f in ('first', 'cards')}
ra['says'] = a.says + ' Said before: ' + ra.get('says', ''); d['readings'][a.tier] = n; d['readAgain'] = ra
if a.write: json.dump(d, open(p, 'w'), indent=1)
