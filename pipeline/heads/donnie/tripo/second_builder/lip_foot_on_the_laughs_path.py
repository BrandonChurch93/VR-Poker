#!/usr/bin/env python3
"""lip_foot_on_the_laughs_path.py: a READER on a head file's own points (numpy; no render, nothing judged). Written for B4245.

    python3 -B second_builder/lip_foot_on_the_laughs_path.py --head NAME=HEAD.glb:TIER [--head ...] [--lift 0,0.5,0.75] [--says "..."] --out OUT.json

WHY: the lead's B4245 takes mouthUpperUp at the laugh's hold as a trial of the faces' mix (no head file changes), and B4217 asks for
a lift that falls as the laugh opens. On the join's tip 01cede1a src/faces/live.ts lays Donnie's laugh as hold + p x pulse (p the
sound's burst, 0 to 1): hold = smile 0.75, cheekSquint 0.5, mouthLowerDown 0.4, no mouthUpperUp; pulse = jawOpen 0.6, smile 0.25,
cheekSquint 0.25, mouthLowerDown 0.6, mouthUpperUp 0.25. A hold with mouthUpperUp v keeps the peak (p 1) as it stands only with the
pulse's mouthUpperUp at 0.25 - v. This reader says, for each v of --lift and each p of 0, 0.25, 0.5, 0.75, 1, with mouthUpperUp at
v + p x (0.25 - v) and the other shapes at hold + p x pulse, where lip_foot_by_points.py's FOOT at face x 0 stands (its rule, word
for word: the upper side, the front, the lowest front point within 2.5 mm of x 0) and how many mm it stands under the corner line.
It reads points, not px: a point it takes may be hidden in a picture. It does not say that the faces' code takes a pulse under 0."""
import argparse, hashlib, json, os, subprocess, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import glbedit
HOLD = {"mouthSmileLeft": 0.75, "mouthSmileRight": 0.75, "cheekSquintLeft": 0.5, "cheekSquintRight": 0.5, "mouthLowerDownLeft": 0.4, "mouthLowerDownRight": 0.4}
PULSE = {"jawOpen": 0.6, "mouthSmileLeft": 0.25, "mouthSmileRight": 0.25, "cheekSquintLeft": 0.25, "cheekSquintRight": 0.25, "mouthLowerDownLeft": 0.6, "mouthLowerDownRight": 0.6}
PEAK_LIFT = 0.25; PS = (0, 0.25, 0.5, 0.75, 1)
CORNERS = {'film': (2111, 2342), 'rough': (524, 475)}; PLACES = ((-36.5, -91.2, 17.3), (37.4, -91.0, 16.6))
ap = argparse.ArgumentParser(); ap.add_argument('--head', action='append', required=True); ap.add_argument('--lift', default='0,0.5,0.75'); ap.add_argument('--says', default=''); ap.add_argument('--out', required=True); a = ap.parse_args()
here = os.path.dirname(os.path.abspath(__file__)); git = lambda *c: subprocess.run(('git', '-C', here) + c, capture_output=True, text=True).stdout.strip(); sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
lifts = [float(x) for x in a.lift.split(',')]
def read(spec):
    name, rest = spec.split('=', 1); path, tier = rest.rsplit(':', 1); assert '/references/' not in os.path.abspath(path); ca, cb = CORNERS[tier]
    J, B = glbedit.load(path); m = glbedit.read(J, B, 'head'); names = list(m['names']); P = np.asarray(m['P'], np.float64) * 1000; S = np.asarray(m['S'], np.float64) * 1000; jo = S[names.index('jawOpen')][:, 1]
    for c, pl in zip((ca, cb), PLACES): assert np.abs(P[c] - np.array(pl)).max() < 0.5, 'corner point %d stands at %s' % (c, P[c].round(1))
    def foot(face):
        F = P + sum(v * S[names.index(n)] for n, v in face.items()); iu = np.nonzero((jo > -15.0) & (P[:, 1] >= -93.0) & (P[:, 1] <= -66.0) & (P[:, 2] > 0))[0]
        zf = np.array([F[iu[np.abs(F[iu, 0] - F[i, 0]) <= 2.5], 2].max() for i in iu]); iu = iu[F[iu, 2] >= zf - 14.0]
        near = iu[np.abs(F[iu, 0]) <= 2.5]; j = near[np.argmin(F[near, 1])]; line = F[ca, 1] + (F[cb, 1] - F[ca, 1]) * (0 - F[ca, 0]) / (F[cb, 0] - F[ca, 0])
        return dict(point=int(j), footYMm=round(float(F[j, 1]), 2), mmUnderTheCornerLine=round(float(line - F[j, 1]), 2))
    by = {}
    for v in lifts:
        steps = []
        for p in PS:
            f = dict(HOLD)
            for n, w in PULSE.items(): f[n] = round(f.get(n, 0) + p * w, 6)
            u = round(v + p * (PEAK_LIFT - v), 6); f['mouthUpperUpLeft'] = u; f['mouthUpperUpRight'] = u; steps.append(dict(p=p, mouthUpperUp=u, **foot(f)))
        by['%g' % v] = dict(pulsesMouthUpperUp=round(PEAK_LIFT - v, 6), steps=steps)
        print('%s %s %s, hold lift %g: foot y at p 0..1 %s; mm under the corner line %s' % (name, tier, sha(path)[:8], v, [s['footYMm'] for s in steps], [s['mmUnderTheCornerLine'] for s in steps]))
    return name, dict(file=os.path.basename(path), sha256=sha(path), bytes=os.path.getsize(path), tier=tier, cornerPoints=[ca, cb], points=int(len(P)), byHoldsMouthUpperUp=by)
rep = dict(tool='pipeline/heads/donnie/tripo/second_builder/lip_foot_on_the_laughs_path.py', toolSha256=sha(os.path.abspath(__file__)), says=a.says, hold=HOLD, pulse=PULSE, peaksMouthUpperUp=PEAK_LIFT, p=list(PS), faceXMm=0,
           checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--short').splitlines() if l.strip()])), heads=dict(read(h) for h in a.head))
json.dump(rep, open(a.out, 'w'), indent=1)
