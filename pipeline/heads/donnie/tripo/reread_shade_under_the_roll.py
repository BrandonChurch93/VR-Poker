#!/usr/bin/env python3
"""reread_shade_under_the_roll.py: shade_under_the_roll_at_the_laugh_on_the_page.json read again for one tier (B3437 (2)).

    python3 -B reread_shade_under_the_roll.py --tier rough|film --stills E [--write]

E holds ring_still.mjs's stills of the laugh's peak from the seat at 13.3, 1280 x 720, with their records: n13.TIER.laugh.png (gl) and
n13ss.TIER.laugh.png (ss). Each is read by lum_under_in_box.py, box 775,288,816,305, Lum under 120 (the file's own rule), and laid
under tiers.TIER.gl / .ss; what stood there is kept under `before` (head's sha256, px under the Lum). It stops unless each still's
record names this folder's head file of the tier. It draws nothing and judges nothing."""
import argparse, hashlib, json, os, subprocess, sys, tempfile
ap = argparse.ArgumentParser(); ap.add_argument('--tier', required=True); ap.add_argument('--stills', required=True); ap.add_argument('--write', action='store_true'); a = ap.parse_args()
H = os.path.dirname(os.path.abspath(__file__)); p = os.path.join(H, 'shade_under_the_roll_at_the_laugh_on_the_page.json'); d = json.load(open(p)); own = hashlib.sha256(open(os.path.join(H, 'donnie-head.%s.glb' % a.tier), 'rb').read()).hexdigest()
for dr, n in (('gl', 'n13.%s.laugh.png' % a.tier), ('ss', 'n13ss.%s.laugh.png' % a.tier)):
    t = tempfile.mktemp(suffix='.json'); subprocess.run([sys.executable, '-B', os.path.join(H, 'lum_under_in_box.py'), '--still', os.path.join(a.stills, n), '--box', '775,288,816,305', '--lum', '120', '--out', t], check=True, capture_output=True, text=True)
    r = json.load(open(t)); os.remove(t); was = d['tiers'][a.tier][dr]; assert r['headSha256'] == own and r['drawer'] == dr and set(r) >= set(k for k in was if k != 'before'), (n, r['headSha256'][:8], sorted(set(was) - set(r)))
    cnt = [k for k in r if isinstance(r[k], int) and 'nder' in k]; r['before'] = dict(headSha256=was['headSha256'], **{k: was[k] for k in cnt if k in was}); d['tiers'][a.tier][dr] = r
    print(a.tier, dr, own[:8], {k: r[k] for k in cnt}, 'before', r['before']['headSha256'][:8], {k: was.get(k) for k in cnt})
if a.write: json.dump(d, open(p, 'w'), indent=1)
