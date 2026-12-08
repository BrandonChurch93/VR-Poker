#!/usr/bin/env python3
"""eye_axis.py: each eyeball turned about its own middle so that its forward lies on the head's forward with no aim laid (numpy).

    python3 eye_axis.py --glb donnie-head.rough.glb --out /tmp/TRIAL.glb [--report r.json]

WHY: B1919 (2) (a). The page turns each ball from the head's forward (+z; src/faces/head.ts applyFace) by the look's angles. The file's
balls stand turned already: eyes_from_his.py turned each ball's axis onto his painted disc's middle, so with no aim laid the forwards
lie 6.1 and 4.4 degrees from +z and 10.5 apart, and every look the page lays lands that far off its line.
WHAT IT DOES: per ball, the least turn about the node's own origin (the ball's middle) that takes the ball's forward (the middle of
the pupil's points, pupil_mark.py's rule) onto +z, laid on every POSITION and NORMAL of the ball. The ball is the same solid in the
same place (its middle, its radius, its bulge, its colours by point, its triangles are as they were); what moves is where its painted
disc stands on it with no aim laid: toward the nose by the ball's radius times the turn.
It changes nothing else in the file. It stops if a ball carries shapes or a node turn. What it does NOT do: move a lid, a rim or his
painted disc's place in the socket back; with no aim laid the disc no longer stands on his painted disc's middle (said in the report).
"""
import argparse, hashlib, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
LUM = np.array([0.2126, 0.7152, 0.0722]); sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); unit = lambda v: v / np.linalg.norm(v)

def turn_onto(f, z):
    v = np.cross(f, z); s = np.linalg.norm(v); c = float(f @ z)
    if s < 1e-12: return np.eye(3)
    K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]]); return np.eye(3) + K + K @ K * ((1 - c) / s ** 2)

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--out', required=True); ap.add_argument('--report'); a = ap.parse_args()
    import glbio
    J, B = glbio.load(a.glb); rep = dict(tool='pipeline/heads/donnie/tripo/eye_axis.py', read=dict(file=os.path.basename(a.glb), sha256=sha(a.glb), bytes=os.path.getsize(a.glb)), eyes={})
    for name in ('eyeball_L', 'eyeball_R'):
        nd = next(n for n in J['nodes'] if n.get('name') == name); pr = J['meshes'][nd['mesh']]['primitives'][0]
        assert not pr.get('targets') and 'rotation' not in nd and 'matrix' not in nd, 'the ball carries shapes or a node turn'
        P = np.asarray(glbio.acc(J, B, pr['attributes']['POSITION']), float); N = np.asarray(glbio.acc(J, B, pr['attributes']['NORMAL']), float); C = glbio.acc(J, B, pr['attributes']['COLOR_0']).astype(float) / 65535.0
        pup = (C[:, :3] @ LUM) < 0.006; f = unit(P[pup].mean(0)); R = turn_onto(f, np.array([0, 0, 1.0])); P2 = P @ R.T; N2 = N @ R.T; r = np.linalg.norm(P, axis=1)
        glbio.put(J, B, pr['attributes']['POSITION'], P2.astype(np.float32)); glbio.put(J, B, pr['attributes']['NORMAL'], N2.astype(np.float32))
        ac = J['accessors'][pr['attributes']['POSITION']]; ac['min'] = [float(v) for v in P2.astype(np.float32).min(0)]; ac['max'] = [float(v) for v in P2.astype(np.float32).max(0)]
        f2 = unit(P2[pup].mean(0)); deg = float(np.degrees(np.arccos(np.clip(f[2], -1, 1))))
        rep['eyes'][name] = dict(points=len(P), forwardWasToHisLeftDeg=round(float(np.degrees(np.arctan2(f[0], f[2]))), 2), forwardWasDownDeg=round(float(np.degrees(np.arcsin(-f[1]))), 2), turnedDeg=round(deg, 2),
                                 forwardIsFromTheHeadsForwardDeg=round(float(np.degrees(np.arccos(np.clip(f2[2], -1, 1)))), 3), ballsRadiusMm=round(float(np.median(r)) * 1000, 2),
                                 thePaintedDiscsMiddleMovedOnTheBallMm=round(float(np.linalg.norm((f2 - f) * np.median(r))) * 1000, 2), radiiLeastMiddleMostMmBeforeAndAfter=[[round(float(v) * 1000, 3) for v in (q.min(), np.median(q), q.max())] for q in (r, np.linalg.norm(P2, axis=1))])
    glbio.save(a.out, J, B); rep.update(wrote=dict(file=os.path.basename(a.out), sha256=sha(a.out), bytes=os.path.getsize(a.out)), everythingElse='as it was: the head, its shapes, the mouth, the hair, the pictures, the balls\' middles, colours and triangles'); print(json.dumps(rep))
    if a.report: json.dump(rep, open(a.report, 'w'), indent=1)

if __name__ == '__main__':
    main()
