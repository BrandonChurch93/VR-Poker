#!/usr/bin/env python3
"""lip_ends_points_print.py: a READER (B4037 (1)). Which points of the head stand under the px of the upper lip's two ends in a
still of the laugh, and what moved them. It changes nothing and judges nothing.

    python3 -B lip_ends_points_print.py --before FITTED_BEFORE.glb --trial FITTED_TRIAL.glb --end NAME=TRACE.json:x0,y0,x1,y1 [...] [--out r.json]

TRACE.json is held_px_trace.py's reading of the trial's still (the fitted trial file). Of every px in the end's box whose nearest
triangle (that reader's rule) is skin of the head (_PART 0 on its three points) with a point that the trial sets 3 mm or more from
the file before it in the laugh: its three points are counted. Per point: its place at rest (mm, head's frame, x to his left), its
place in the laugh in the file before, the trial's step in y, where that leaves it, its RING (the fewest triangle sides from it to
a point that a lining triangle, _PART over 0, also holds; places at one rest place are one point), and the y each shape gives it
at the laugh's weights in the file before. The laugh is laughPeakA62f without the brows."""
import argparse, json, os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import glbedit, glbio
LAUGH = {"jawOpen": 0.6, "mouthSmileLeft": 1, "mouthSmileRight": 1, "cheekSquintLeft": 0.75, "cheekSquintRight": 0.75, "mouthLowerDownLeft": 1, "mouthLowerDownRight": 1, "mouthUpperUpLeft": 0.25, "mouthUpperUpRight": 0.25}
ap = argparse.ArgumentParser(); ap.add_argument('--before', required=True); ap.add_argument('--trial', required=True); ap.add_argument('--end', action='append', required=True); ap.add_argument('--out', default=''); a = ap.parse_args()
def load(p):
    J, B = glbedit.load(p); m = glbedit.read(J, B, 'head'); names = list(m['names']); P = np.asarray(m['P'], np.float64) * 1000; S = np.asarray(m['S'], np.float64) * 1000; T = np.asarray(m['T']).reshape(-1, 3)
    mi, pr = glbio.mesh(J, B, 'head'); part = np.asarray(glbio.acc(J, B, pr['attributes']['_PART'])).reshape(-1)
    return P, S, T, P + sum(LAUGH[k] * S[names.index(k)] for k in LAUGH), names, part
P, S, T, F, names, part = load(a.before); P5, S5, T5, F5, _, _ = load(a.trial); assert np.array_equal(T, T5) and np.abs(P - P5).max() == 0
d = F5 - F; rep_ = np.arange(len(P)); key = {}
for i, p in enumerate(np.round(P, 3)): key.setdefault(tuple(p), []).append(i)
for idx in key.values(): rep_[idx] = idx[0]
Tr = rep_[T]; lin = (part[T] > 0).any(1); ring = np.full(len(P), -1); cur = np.unique(Tr[lin]); ring[cur] = 0; nb = {}
for t in Tr[~lin]:
    for x in t: nb.setdefault(int(x), set()).update(int(y) for y in t)
k = 0
while len(cur):
    k += 1; nxt = {y for x in cur for y in nb.get(int(x), ()) if ring[y] < 0}
    for y in nxt: ring[y] = k
    cur = np.array(sorted(nxt), int)
sh = lambda n, w=1.0: w * (S[names.index(n + 'Left')] + S[names.index(n + 'Right')])[:, 1]
by = {'mouthSmile': sh('mouthSmile'), 'jawOpen': 0.6 * S[names.index('jawOpen')][:, 1], 'cheekSquint': sh('cheekSquint', 0.75), 'mouthUpperUp': sh('mouthUpperUp', 0.25), 'mouthLowerDown': sh('mouthLowerDown')}
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/lip_ends_points_print.py', before=os.path.basename(a.before), trial=os.path.basename(a.trial), ends={})
for e in a.end:
    name, rest = e.split('=', 1); f, bx = rest.rsplit(':', 1); x0, y0, x1, y1 = [int(v) for v in bx.split(',')]; t = json.load(open(f)); cnt = {}; npx = 0
    for p in t['px']:
        r = p.get('drawnByThatRule'); x, y = p['at']
        if r and r['draw'] == 'head' and max(r['parts']) == 0 and x0 <= x <= x1 and y0 <= y <= y1 and np.abs(d[r['points']]).max() >= 3:
            npx += 1
            for i in r['points']: cnt[i] = cnt.get(i, 0) + 1
    rows = [dict(point=int(i), px=c, ring=int(ring[rep_[i]]), restMm=[round(float(v), 1) for v in P[i]], laughBeforeMm=[round(float(v), 1) for v in F[i]], trialsStepYMm=round(float(d[i, 1]), 2), laughInTheTrialYMm=round(float(F5[i, 1]), 1),
                 yByShapeAtTheLaughsWeightsMm={n: round(float(v[i]), 1) for n, v in by.items()}) for i, c in sorted(cnt.items(), key=lambda kv: -kv[1])]
    out['ends'][name] = dict(trace=os.path.basename(f), box=[x0, y0, x1, y1], px=npx, points=len(rows), byRing={str(k): sum(1 for r in rows if r['ring'] == k) for k in sorted({r['ring'] for r in rows})}, rows=rows)
    print(name, 'box', [x0, y0, x1, y1], 'px', npx, 'points', len(rows), 'by ring', out['ends'][name]['byRing'])
    print('  point px ring | rest x,y,z | laugh before x,y,z | trial step y | y in the trial | y by shape: smile jaw0.6 squint.75 upperUp.25 lowerDown')
    for r in rows: print('  %5d %3d %2d | %s | %s | %6.2f | %6.1f | %s' % (r['point'], r['px'], r['ring'], r['restMm'], r['laughBeforeMm'], r['trialsStepYMm'], r['laughInTheTrialYMm'], ' '.join('%5.1f' % v for v in r['yByShapeAtTheLaughsWeightsMm'].values())))
if a.out: json.dump(out, open(a.out, 'w'), indent=1)
