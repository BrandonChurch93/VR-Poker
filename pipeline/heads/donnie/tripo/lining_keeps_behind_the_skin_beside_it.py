#!/usr/bin/env python3
"""lining_keeps_behind_the_skin_beside_it.py: a TRIAL on a COPY (B2834 (1), film's skin drawn inside the opening at the widest speech).
Read first (box_px_what.py on the film file of sha256 e4ee031d, and the trace it reads): 28 of the 45 px are skin of the lower lip that
stands between the opening and a line one px wide of lining rows (19482, 19483, 19493, 19494, 19691, 19498) drawn 2 to 6 mm in front of
the lip's skin; the lining points of those rows that are not at a place the skin holds move 1.2 to 3.5 mm less far back (the head's z)
in viseme_aa than the skin points they lie 0.9 to 2.4 mm from at rest, so at the widest speech they stand out in front of the lip.

In the named shapes, each point of the head's draw that (a) no triangle that owns texels holds and that stands at no place the skin
holds (a point of the lining alone), (b) lies in a box at rest, and (c) in that shape moves along the head's z further FORWARD by more
than --forward-mm than the skin beside it, takes the move of the skin beside it. The skin beside it: the places the skin holds that the
LINING'S OWN ROWS join the point to in the fewest steps (a step is a side of a row that owns no texels; so a point of the lower lip's
lining is not set beside the upper lip's skin that lies a mm from it while the lips are shut), each weighed by one over its mm from the
point at rest; their weighed mean move. Points of the lining at one place take the same move. With --all-in-the-box (c) is not asked.

    python3 lining_keeps_behind_the_skin_beside_it.py --glb IN.glb --json HEAD.json --shapes viseme_aa,jawOpen
            --box-mm "x0,x1,y0,y1,z0,z1[;...]" [--forward-mm 0.5] [--all-in-the-box] --out /tmp/OUT.glb [--report r.json]

It moves no point at rest, no point at a place the skin holds, no row, no normal, no shape it is not given, and no draw but the head's.
It says: the points changed per shape, how far each shape's move of a point changed (middle, most), how far forward of the skin beside
it each changed point's move stood before and stands after, and what differs in the file written. What it cannot say: what a px shows."""
import argparse, json, os, sys, hashlib
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbedit
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--json', required=True); ap.add_argument('--shapes', required=True)
ap.add_argument('--box-mm', required=True); ap.add_argument('--forward-mm', type=float, default=0.5)
ap.add_argument('--all-in-the-box', action='store_true'); ap.add_argument('--out', required=True); ap.add_argument('--report'); a = ap.parse_args()
assert '/references/' not in os.path.abspath(a.glb) and os.path.abspath(a.out).startswith('/tmp/'), 'a trial copy is written under /tmp'
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
J, B = glbedit.load(a.glb); m = glbedit.read(J, B, 'head'); names = list(m['names']); T = np.asarray(m['T']).reshape(-1, 3).astype(np.int64)
S0 = np.asarray(m['S'], np.float64); S = S0.copy(); P = np.asarray(m['P'], np.float64) * 1000
own = json.load(open(a.json))['fit']['linings']['trianglesThatOwnTexels']
_, grp = np.unique(np.round(P * 1e3).astype(np.int64), axis=0, return_inverse=True); grp = grp.reshape(-1)
sg = np.zeros(int(grp.max()) + 1, bool); sg[grp[np.unique(T[:own])]] = True          # places the skin holds
rep = np.zeros(int(grp.max()) + 1, np.int64); rep[grp] = np.arange(len(P))            # one point of each place
nb = {}
for t in grp[T[own:]]:
    for i in range(3):
        nb.setdefault(int(t[i]), set()).update((int(t[(i + 1) % 3]), int(t[(i + 2) % 3])))
def beside(g):
    seen = {g}; front = [g]; steps = 0
    while front:
        steps += 1; nxt = sorted({h for f in front for h in nb.get(f, ()) if h not in seen}); hit = [h for h in nxt if sg[h]]
        if hit: return hit, steps
        seen.update(nxt); front = nxt
    return [], 0
inbox = np.zeros(len(P), bool)
for bx in a.box_mm.split(';'):
    b = [float(v) for v in bx.split(',')]; inbox |= (P[:, 0] >= b[0]) & (P[:, 0] <= b[1]) & (P[:, 1] >= b[2]) & (P[:, 1] <= b[3]) & (P[:, 2] >= b[4]) & (P[:, 2] <= b[5])
cand = sorted({int(grp[p]) for p in np.nonzero(inbox & ~sg[grp])[0]})
si = [names.index(s) for s in a.shapes.split(',')]; shapes = a.shapes.split(',')
changed = {s: [] for s in shapes}; moved = {s: [] for s in shapes}; before = {s: [] for s in shapes}; pts = set(); rows = []
for g in cand:
    ps = np.nonzero(grp == g)[0]; hit, steps = beside(g)
    if not hit: continue
    q = rep[hit]; d = np.linalg.norm(P[q] - P[ps[0]], axis=1); w = 1 / np.maximum(d, 1e-3); w = w / w.sum()
    e = dict(points=[int(p) for p in ps], atRestMm=[round(float(v), 2) for v in P[ps[0]]], skinBesideIt=[int(v) for v in q], stepsToThem=steps, mmToThem=[round(float(v), 2) for v in d], shapes={})
    for s, i in zip(shapes, si):
        new = (S0[i][q] * w[:, None]).sum(0); fwd = float((S0[i][ps[0]][2] - new[2]) * 1000)
        if not a.all_in_the_box and fwd <= a.forward_mm: continue
        S[i][ps] = new; pts.update(int(p) for p in ps); changed[s].extend(int(p) for p in ps); moved[s].append(float(np.linalg.norm(new - S0[i][ps[0]]) * 1000)); before[s].append(fwd)
        e['shapes'][s] = dict(mmForwardOfTheSkinBesideItBefore=round(fwd, 2), moveBeforeMm=[round(float(v) * 1000, 2) for v in S0[i][ps[0]]], moveAfterMm=[round(float(v) * 1000, 2) for v in new])
    if e['shapes']: rows.append(e)
r3 = lambda v: round(float(v), 3); mm = lambda v: dict(middle=r3(np.median(v)), most=r3(np.max(v)), least=r3(np.min(v))) if len(v) else None
out = dict(tool='pipeline/heads/donnie/tripo/lining_keeps_behind_the_skin_beside_it.py', read=dict(file=os.path.basename(a.glb), sha256=sha(a.glb), bytes=os.path.getsize(a.glb)),
           shapes=shapes, boxMm=a.box_mm, forwardMm=a.forward_mm, allInTheBox=bool(a.all_in_the_box), placesOfTheLiningAloneInTheBox=len(cand),
           pointsChanged={s: len(v) for s, v in changed.items()}, mmEachShapesMoveOfAPointChanged={s: mm(v) for s, v in moved.items()},
           mmForwardOfTheSkinBesideItBefore={s: mm(v) for s, v in before.items()}, afterItIs='0 by the rule: a changed point takes the move of the skin beside it', thePoints=rows)
m2 = dict(m); m2['S'] = S.astype(np.asarray(m['S']).dtype); J2, B2 = glbedit.replace(J, B, 'head', m2); glbedit.save(a.out, J2, B2)
J3, B3 = glbedit.load(a.out); m3 = glbedit.read(J3, B3, 'head'); S3 = np.asarray(m3['S'], np.float64); other = [i for i in range(len(names)) if i not in si]; isP = np.zeros(len(P), bool); isP[sorted(pts)] = True
out.update(wrote=dict(file=os.path.basename(a.out), sha256=sha(a.out), bytes=os.path.getsize(a.out)), mostAnyOtherShapeChanged=float(np.abs(S3[other] - S0[other]).max()),
           mostAnyOtherPointsMoveChanged=float(np.abs(S3[:, ~isP] - S0[:, ~isP]).max()), mostAPointAtASkinsPlaceChanged=float(np.abs(S3[:, sg[grp]] - S0[:, sg[grp]]).max()),
           pointsAtRestMovedMost=float(np.abs(np.asarray(m3['P'], np.float64) - np.asarray(m['P'], np.float64)).max()), trianglesSame=bool(np.array_equal(np.asarray(m3['T']), np.asarray(m['T']))),
           normalsSame=bool(np.array_equal(np.asarray(m3['N']), np.asarray(m['N']))), everyOtherDrawsBytesSame='not read here: glb_rows_diff.py reads it', is_='a trial copy for reading, never a head file')
if a.report: json.dump(out, open(a.report, 'w'), indent=1)
print(json.dumps({k: v for k, v in out.items() if k != 'thePoints'})[:1800])
