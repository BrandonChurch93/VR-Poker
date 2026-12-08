#!/usr/bin/env python3
"""eye_under_disc.py: a TRIAL. Each ball's middle moved so that its painted disc, with the ball's forward on the head's forward, stands
where the disc stood before the turn (the lead, B2009 (2)).

    python3 eye_under_disc.py --before donnie-head.rough.glb --turned /tmp/TURNED.glb --out /tmp/TRIAL.glb [--report r.json]

--before is the head whose painted discs stand on his painted discs' middles (eyes_from_his.py) but whose balls' forwards part;
--turned is eye_axis.py's output from that very file (each ball turned about its own middle onto the head's forward, so its disc slid
toward the nose). This tool changes one thing in --turned: each ball's node translation, by the difference between the middle of the
pupil's points before the turn and after it (pupil_mark.py's rule, as eye_axis.py), so the disc's middle is back in its old place in the
head and the ball's middle lies straight behind it. No point of a ball, no lid, no shape, no picture is touched; the socket's skin stays
where it was, so the ball's white now stands further out at the outer corner and further in at the nose corner by the same move.
"""
import argparse, hashlib, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbio
LUM = np.array([0.2126, 0.7152, 0.0722]); sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
ap = argparse.ArgumentParser(); ap.add_argument('--before', required=True); ap.add_argument('--turned', required=True); ap.add_argument('--out', required=True); ap.add_argument('--report'); a = ap.parse_args()
J0, B0 = glbio.load(a.before); J, B = glbio.load(a.turned); rep = dict(tool='pipeline/heads/donnie/tripo/eye_under_disc.py', before=dict(file=os.path.basename(a.before), sha256=sha(a.before)), turned=dict(file=os.path.basename(a.turned), sha256=sha(a.turned)), eyes={})
def mid(Jx, Bx, name):
    nd = next(n for n in Jx['nodes'] if n.get('name') == name); pr = Jx['meshes'][nd['mesh']]['primitives'][0]; assert 'rotation' not in nd and 'matrix' not in nd and 'scale' not in nd, 'the ball carries a node turn or scale'
    P = np.asarray(glbio.acc(Jx, Bx, pr['attributes']['POSITION']), float); C = glbio.acc(Jx, Bx, pr['attributes']['COLOR_0']).astype(float) / 65535.0; pup = (C[:, :3] @ LUM) < 0.006
    return nd, P[pup].mean(0), np.array(nd.get('translation') or [0, 0, 0], float)
for name in ('eyeball_L', 'eyeball_R'):
    n0, m0, t0 = mid(J0, B0, name); n1, m1, t1 = mid(J, B, name); assert np.allclose(t0, t1), 'the two files\' balls do not stand in the same place'
    kids = [n for n in J['nodes'] if J['nodes'].index(n1) in (n.get('children') or [])]; assert all('rotation' not in k and 'scale' not in k and 'matrix' not in k for k in kids), 'the ball hangs under a turned or scaled node'
    d = m0 - m1; n1['translation'] = [float(v) for v in (t1 + d)]
    rep['eyes'][name] = dict(ballsMiddleMovedMm=[round(float(v) * 1000, 3) for v in d], byMm=round(float(np.linalg.norm(d)) * 1000, 3), discsMiddleBeforeMm=[round(float(v) * 1000, 3) for v in (t0 + m0)], discsMiddleNowMm=[round(float(v) * 1000, 3) for v in (t1 + d + m1)])
glbio.save(a.out, J, B); rep.update(wrote=dict(file=os.path.basename(a.out), sha256=sha(a.out), bytes=os.path.getsize(a.out)), everythingElse='as in --turned: only the two balls\' node translations differ'); print(json.dumps(rep))
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
