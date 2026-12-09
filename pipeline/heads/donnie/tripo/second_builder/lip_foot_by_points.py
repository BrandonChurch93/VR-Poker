#!/usr/bin/env python3
"""lip_foot_by_points.py: a READER on a head file's own points (numpy; no render, nothing judged). Written for B4151 (2).

    python3 -B second_builder/lip_foot_by_points.py --head NAME=HEAD.glb:TIER [--head ...] [--says "..."] [--hold '{"shape":w,..}'] --out OUT.json

--hold (B4412): the hold's shapes as JSON, read in place of the hold with no jaw; without it the reading is as it always was.

For each head file (TIER film or rough; the file as the builder writes it, before the join's fit) and for two faces, the laugh's
hold (smile 0.75, cheekSquint 0.5, mouthLowerDown 0.4) and the laugh's peak (jawOpen 0.6, smile 1, cheekSquint 0.75,
mouthLowerDown 1, mouthUpperUp 0.25), with the draw 'head''s points put where the shapes at those weights put them (mm, the
head's frame): THE UPPER SIDE = the points that jawOpen at 1 moves down by under 15 mm, rest y from -93 to -66, rest z over 0;
of them THE FRONT = those within 14 mm (z, in the face) of the foremost point within 2.5 mm of their x. THE FOOT at a face x
(-30, -15, 0, 15, 30) = the lowest front point within 2.5 mm of that x. THE CORNER LINE = the line through the two corner points
(film 2111 and 2342, rough 524 and 475: the points at the rest places -36.5,-91.2,17.3 and 37.4,-91.0,16.6) in the same face.
Printed: the foot's y and how many mm it stands under the corner line (under 0 = over the line). This is lip_middle_with_smile.py's
own print, made a reader. It reads points, not px: a point it takes may be hidden in a picture."""
import argparse, hashlib, json, os, subprocess, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import glbedit
HOLD = {"mouthSmileLeft": 0.75, "mouthSmileRight": 0.75, "cheekSquintLeft": 0.5, "cheekSquintRight": 0.5, "mouthLowerDownLeft": 0.4, "mouthLowerDownRight": 0.4}
PEAK = {"jawOpen": 0.6, "mouthSmileLeft": 1, "mouthSmileRight": 1, "cheekSquintLeft": 0.75, "cheekSquintRight": 0.75, "mouthLowerDownLeft": 1, "mouthLowerDownRight": 1, "mouthUpperUpLeft": 0.25, "mouthUpperUpRight": 0.25}
CORNERS = {'film': (2111, 2342), 'rough': (524, 475)}; PLACES = ((-36.5, -91.2, 17.3), (37.4, -91.0, 16.6)); XS = (-30, -15, 0, 15, 30)
ap = argparse.ArgumentParser(); ap.add_argument('--head', action='append', required=True); ap.add_argument('--says', default=''); ap.add_argument('--out', required=True); ap.add_argument('--hold'); a = ap.parse_args()
if a.hold: HOLD = json.loads(a.hold)   # B4412: the hold's shapes as JSON in place of the hold with no jaw (the json's faces.hold says which was read)
here = os.path.dirname(os.path.abspath(__file__)); git = lambda *c: subprocess.run(('git', '-C', here) + c, capture_output=True, text=True).stdout.strip(); sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
def read(spec):
    name, rest = spec.split('=', 1); path, tier = rest.rsplit(':', 1); assert '/references/' not in os.path.abspath(path); ca, cb = CORNERS[tier]
    J, B = glbedit.load(path); m = glbedit.read(J, B, 'head'); names = list(m['names']); P = np.asarray(m['P'], np.float64) * 1000; S = np.asarray(m['S'], np.float64) * 1000; jo = S[names.index('jawOpen')][:, 1]
    for c, pl in zip((ca, cb), PLACES): assert np.abs(P[c] - np.array(pl)).max() < 0.5, 'corner point %d stands at %s' % (c, P[c].round(1))
    def foot(face):
        F = P + sum(v * S[names.index(n)] for n, v in face.items()); iu = np.nonzero((jo > -15.0) & (P[:, 1] >= -93.0) & (P[:, 1] <= -66.0) & (P[:, 2] > 0))[0]
        zf = np.array([F[iu[np.abs(F[iu, 0] - F[i, 0]) <= 2.5], 2].max() for i in iu]); iu = iu[F[iu, 2] >= zf - 14.0]; out = {}
        for x in XS:
            near = iu[np.abs(F[iu, 0] - x) <= 2.5]; j = near[np.argmin(F[near, 1])]; line = F[ca, 1] + (F[cb, 1] - F[ca, 1]) * (x - F[ca, 0]) / (F[cb, 0] - F[ca, 0])
            out[str(x)] = dict(point=int(j), footYMm=round(float(F[j, 1]), 2), mmUnderTheCornerLine=round(float(line - F[j, 1]), 2))
        return out
    r = dict(file=os.path.basename(path), sha256=sha(path), bytes=os.path.getsize(path), tier=tier, cornerPoints=[ca, cb], points=int(len(P)), hold=foot(HOLD), peak=foot(PEAK))
    print('%s %s %s: hold foot under the corner line at face x 0: %.2f mm; peak foot y at -30..30: %s' % (name, tier, r['sha256'][:8], r['hold']['0']['mmUnderTheCornerLine'], [r['peak'][str(x)]['footYMm'] for x in XS])); return name, r
rep = dict(tool='pipeline/heads/donnie/tripo/second_builder/lip_foot_by_points.py', says=a.says, faces=dict(hold=HOLD, peak=PEAK), faceXMm=list(XS),
           checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--short').splitlines() if l.strip()])), heads=dict(read(h) for h in a.head))
json.dump(rep, open(a.out, 'w'), indent=1)
