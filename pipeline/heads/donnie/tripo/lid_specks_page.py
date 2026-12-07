"""The page's count of the ball's px along Donnie's lower lids at the look at his cards, on rough (the lead, B1961 (3), B1971 (3)).

The count is not this folder's: it is the page's builder's probe, tools/donnie-lid-probe.mjs on agent/ui-b1659-trial-e (commit and sha256
written into the reading). It draws the page's own frame of the look at his cards (hand.whole, seed 2, 1280x720, from the seat, the number
13.3 handed to the camera) four ways: the rough tier as it is (4 samples a px), each eyeball hidden in
turn, and 1 sample a px. A px is counted for a ball when the still at 1 sample reads as the still without that ball (within 6, summed over
r, g, b) and the still at 4 samples differs from both by 15 or more: the px's middle lies on the skin and some of its 4 samples fall on the ball.

This tool only writes the probe's json down beside the head file's sha256 and the checkout it was drawn on, so that the row in
shapes.test.mjs reads a count of this very head file. It draws nothing and counts nothing itself.

  python3 lid_specks_page.py --probe-json P.json --probe tools/donnie-lid-probe.mjs --probe-commit HASH --root CHECKOUT --out lid_specks_on_the_page.json
"""
import argparse, hashlib, json, os, subprocess
ap = argparse.ArgumentParser(); ap.add_argument('--probe-json', required=True); ap.add_argument('--probe', required=True); ap.add_argument('--probe-commit', required=True)
ap.add_argument('--root', required=True); ap.add_argument('--out', required=True); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); git = lambda *c: subprocess.run(['git', '-C', a.root, *c], capture_output=True, text=True).stdout.strip()
R = json.load(open(a.probe_json)); head = os.path.join(a.root, 'public/assets/men/donnie-head.%s.glb' % R['tier'])
doc = dict(tool='pipeline/heads/donnie/tripo/lid_specks_page.py', probe=dict(file='tools/donnie-lid-probe.mjs', branch='agent/ui-b1659-trial-e', commit=a.probe_commit, sha256=sha(a.probe)),
           checkout=dict(commit=git('rev-parse', 'HEAD'), parents=git('log', '-1', '--format=%P').split(), changedFiles=len([l for l in git('status', '--short').splitlines() if l.strip()])),
           tier=R['tier'], headSha256=sha(head), camera=dict(fovDeg=R['fov']), seed=R['seed'], tick=R.get('state', {}).get('tick'), headShapes=R.get('headMorphs'),
           balls={b: dict(px=R[b]['count'], at=[[p['x'], p['y']] for p in R[b]['pixels']]) for b in ('eyeball_L', 'eyeball_R')}, total=R['total'])
json.dump(doc, open(a.out, 'w'), indent=1); print(json.dumps({k: doc[k] for k in ('headSha256', 'total')}), {b: doc['balls'][b]['px'] for b in doc['balls']})
