#!/usr/bin/env python3
"""Second builder, Dec 11. A READ OF TWO FITTED FILES BY THEIR POINTS: it calls nothing MET, draws nothing, runs no row.

    python3 -B this.py --a A.glb --b B.glb --weights name=w [name=w ...] --box x0 x1 y0 y1 --line y [--out r.json]

Both files' draw 'head' must hold the same count of points; points are taken IN THE FILES' OWN ORDER (no matching by place).
Printed:
- rest: how many points differ by more than 0.001 mm, and the largest (mm);
- every shape both name whose move differs at some point by more than 0.001 mm: over the whole draw (points, largest mm), over the
  skin alone (the fit's mark 'part' 0; points, largest mm), and the weight given for it here (0 when not named in --weights);
- AT THE WEIGHTS GIVEN, A less B, for the skin's points whose REST place in A stands in the box (mm, the head's own frame; z not
  asked), parted at --line into the upper lip's side (rest y at or over the line) and the lower lip's side (under it): how many
  points, how many stand apart by more than 0.01 mm, the largest distance apart (mm), the most plus and the most minus of y (plus =
  A higher), and each differing shape's own largest part of it (its weight times its largest difference in that side of the box).
The box is a box of rest places, not the lips' painted edge: a point in it may be skin beside the lip."""
import argparse, hashlib, json, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.dirname(HERE)); sys.dont_write_bytecode = True
import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--a', required=True); ap.add_argument('--b', required=True)
ap.add_argument('--weights', nargs='+', required=True); ap.add_argument('--box', nargs=4, type=float, required=True)
ap.add_argument('--line', type=float, required=True); ap.add_argument('--out'); a = ap.parse_args()
W = {s.split('=')[0]: float(s.split('=')[1]) for s in a.weights}
def read(p):
    J, B = glbio.load(p); H = glbio.read_mesh(J, B, 'head'); raw = open(p, 'rb').read(); assert 'part' in H, 'not a fitted file: ' + p
    part = np.round(np.asarray(H['part'], float).reshape(len(H['P']), -1)[:, 0]).astype(int)
    return H, part, dict(file=os.path.basename(p), sha256=hashlib.sha256(raw).hexdigest(), bytes=len(raw), points=int(len(H['P'])), shapes=len(H['names']))
HA, pa, ia = read(a.a); HB, pb, ib = read(a.b)
assert ia['points'] == ib['points'], 'the counts of points differ'; assert (pa == pb).all(), 'the marks differ'
na, nb = list(HA['names']), list(HB['names']); both = [n for n in na if n in nb]
PA = np.asarray(HA['P'], float) * 1000.0; PB = np.asarray(HB['P'], float) * 1000.0; dr = np.linalg.norm(PA - PB, axis=1); skin = pa == 0
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/' + os.path.basename(__file__),
           firstLine='A READ OF TWO FITTED FILES BY THEIR POINTS: it calls nothing MET. Points in the files\' own order; a box of rest places; not what a seat draws.',
           a=ia, b=ib, weights=W, weightsNamedThatAFileLacks=[n for n in W if n not in both],
           rest=dict(pointsApartOver0_001Mm=int((dr > 0.001).sum()), largestMm=round(float(dr.max()), 4)), shapesThatDiffer={})
D = {}
for n in both:
    d = (np.asarray(HA['S'][na.index(n)], float) - np.asarray(HB['S'][nb.index(n)], float)) * 1000.0; m = np.linalg.norm(d, axis=1)
    if (m > 0.001).any():
        D[n] = d; out['shapesThatDiffer'][n] = dict(weightGivenHere=W.get(n, 0.0), wholeDraw=dict(points=int((m > 0.001).sum()), largestMm=round(float(m.max()), 2)),
                                                    skinAlone=dict(points=int((m[skin] > 0.001).sum()), largestMm=round(float(m[skin].max()), 2)))
x0, x1, y0, y1 = a.box; inb = skin & (PA[:, 0] >= x0) & (PA[:, 0] <= x1) & (PA[:, 1] >= y0) & (PA[:, 1] <= y1)
T = PA - PB
for n, w in W.items():
    if n in both: T = T + w * (np.asarray(HA['S'][na.index(n)], float) - np.asarray(HB['S'][nb.index(n)], float)) * 1000.0
out['boxMm'] = dict(x=[x0, x1], y=[y0, y1], lineY=a.line); out['atTheWeights'] = {}
for side, sel in (("the upper lip's side", inb & (PA[:, 1] >= a.line)), ("the lower lip's side", inb & (PA[:, 1] < a.line))):
    t = T[sel]; m = np.linalg.norm(t, axis=1)
    out['atTheWeights'][side] = dict(points=int(sel.sum()), apartOver0_01Mm=int((m > 0.01).sum()), largestApartMm=round(float(m.max()), 2),
                                     yMostPlusMm=round(float(t[:, 1].max()), 2), yMostMinusMm=round(float(t[:, 1].min()), 2),
                                     eachShapesLargestPartMm={n: round(float(W.get(n, 0.0) * np.linalg.norm(D[n][sel], axis=1).max()), 2) for n in D})
print(ia['sha256'][:8], 'less', ib['sha256'][:8], 'points', ia['points'], 'rest', json.dumps(out['rest']))
for n, v in out['shapesThatDiffer'].items(): print(' differs:', n, json.dumps(v))
for s, v in out['atTheWeights'].items(): print(' ', s, json.dumps(v))
if a.out: json.dump(out, open(a.out, 'w'), indent=1); print('wrote', a.out)
