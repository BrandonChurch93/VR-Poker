#!/usr/bin/env python3
"""eye_back.py: a TRIAL. Each ball's node moved straight back along the head's forward (z) by a said number of mm, and nothing else
(the lead, B2072 (3): the eye that reads wider open on the trial under his disc brought to the other, row first; the row is
shapes.test.mjs "B2072 (3)", read by eye_opening.py).

    python3 eye_back.py --glb IN.glb --out /tmp/OUT.glb --back eyeball_L=1.4,eyeball_R=0.7 [--report r.json]

Why z alone: on the trial under his disc each ball's middle went sideways (eyeball_L 2.6 mm outward, eyeball_R 1.8 mm) so that its disc
stands under his painted disc with the ball's forward on the head's forward. A ball's face slopes back toward the eye's corners, so the
sideways move brought the white forward through the lid's skin at the outer corner; a move straight back takes it behind that skin again
and leaves the disc's middle where it is seen from the front (x and y unchanged) and the ball's forward where it points.
No point of a ball, no lid, no skin point, no shape, no picture is touched (B1961/B1971: no point of the ball is moved, the disc keeps
its bulge). What it costs, and the tool prints it: behind the lids' rims the skin now stands further in front of the ball.
"""
import argparse, hashlib, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbio
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--out', required=True); ap.add_argument('--back', required=True); ap.add_argument('--report'); a = ap.parse_args()
J, B = glbio.load(a.glb); rep = dict(tool='pipeline/heads/donnie/tripo/eye_back.py', **{'in': dict(file=os.path.basename(a.glb), sha256=sha(a.glb))}, eyes={})
for kv in a.back.split(','):
    name, mm = kv.split('='); mm = float(mm); assert name in ('eyeball_L', 'eyeball_R') and 0 <= mm <= 3.0, kv
    nd = next(n for n in J['nodes'] if n.get('name') == name); assert 'rotation' not in nd and 'matrix' not in nd and 'scale' not in nd, 'the ball carries a node turn or scale'
    kids = [n for n in J['nodes'] if J['nodes'].index(nd) in (n.get('children') or [])]; assert all('rotation' not in k and 'scale' not in k and 'matrix' not in k for k in kids), 'the ball hangs under a turned or scaled node'
    t = np.array(nd.get('translation') or [0, 0, 0], float); t2 = t - [0, 0, mm / 1000]; nd['translation'] = [float(v) for v in t2]
    rep['eyes'][name] = dict(backMm=mm, nodeWasMm=[round(float(v) * 1000, 3) for v in t], nodeNowMm=[round(float(v) * 1000, 3) for v in t2])
glbio.save(a.out, J, B); rep.update(wrote=dict(file=os.path.basename(a.out), sha256=sha(a.out), bytes=os.path.getsize(a.out)), everythingElse='as in --glb: only the two balls\' node translations differ, in z'); print(json.dumps(rep))
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
