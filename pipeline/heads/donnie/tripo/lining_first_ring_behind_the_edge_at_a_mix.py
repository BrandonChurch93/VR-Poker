#!/usr/bin/env python3
"""lining_first_ring_behind_the_edge_at_a_mix.py: a BUILDER of a trial file under /tmp (B3227 (2), rough's part). It changes shape moves
of lining points only: no point at rest, no normal, no colour, no triangle, no point a skin row uses (numpy).

    python3 lining_first_ring_behind_the_edge_at_a_mix.py --glb IN.glb --json TIER.json --mix '{"jawOpen":0.6,...}'
        --pair mouthSmileLeft,mouthSmileRight [--over 0.3] [--behind 1.0] [--reach 6] [--fade 40,48] [--eye 333.7,-46.3,1115.1]
        --out /tmp/OUT.glb [--report r.json]

WHY (MEASURED on rough at the laugh's peak from the seat, held_px_trace.py): the px under Lum 40 right above the upper teeth in the
middle columns are the head mesh's own lining rows seen from their front: the rows that hang from the upper lip's inner edge. On rough
they are few and wide (one lining point serves 4 to 8 places of the edge), and with the laugh laid that point stands under the edge and
behind it, so its rows fill the bow between the edge and their own chord, in front of the upper teeth, facing down.

WHAT IT DOES, in the head's frame (mm; x across, y up, z to the front), with --mix laid:
  THE LIP'S OWN EDGE: as upper_lip_strip_behind_the_front_at_a_mix.py takes it (the upper part of the inner lip loop, the lower join).
  THE BAND'S ROWS: the lining rows (rows of the draw `head` that own no texels) that use a place of the edge. THE FIRST RING: the places
  of those rows that no skin row uses, within --reach mm of the mean of their edge places at rest (the bag's deep points are left).
  Each place of the first ring is brought UP to --over mm over the highest of its edge places (never down) and BACK to --behind mm
  behind the hindmost of its edge places (never forward); x is not changed. So its rows stand behind the lip, over the edge, and are
  wound away from the seat. --fade A,B: the whole of the move where |x| with the mix laid is under A, none at B or over.
INTO THE SHAPES: the move is laid into --pair's two shapes, shared by the length of each side's own move at that point, over the
shape's weight in the mix. Every copy of a place takes the same.
THE FILE: each changed value is written into the shape's own sparse list in place (a point the shape does not list stops the tool), and
the list's least and most are said again; every other byte range stands.
What it cannot say: what a px shows.
"""
import argparse, hashlib, json, os, sys
from collections import defaultdict
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.dont_write_bytecode = True
import glbio
ap = argparse.ArgumentParser()
for k in ('--glb', '--json', '--mix', '--pair', '--out'): ap.add_argument(k, required=True)
ap.add_argument('--over', type=float, default=0.3); ap.add_argument('--behind', type=float, default=1.0); ap.add_argument('--reach', type=float, default=6.0)
ap.add_argument('--fade', default='40,48'); ap.add_argument('--eye', default='333.7,-46.3,1115.1'); ap.add_argument('--report'); a = ap.parse_args()
if not os.path.abspath(a.out).startswith('/tmp/'): sys.exit('a trial is written under /tmp only')
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
mix = json.loads(a.mix); pair = a.pair.split(','); fa, fb = [float(v) for v in a.fade.split(',')]; eye = np.array([float(v) for v in a.eye.split(',')])
J, B = glbio.load(a.glb); mi, pr = glbio.mesh(J, B, 'head'); m = glbio.read_mesh(J, B, 'head')
P = m['P'] * 1000; names = list(m['names']); S = m['S'] * 1000; T = m['T']
own = json.load(open(a.json))['fit']['linings']['trianglesThatOwnTexels']; skin = np.arange(len(T)) < own
Q = P + sum(v * S[names.index(k)] for k, v in mix.items())
_, w = np.unique(np.round(P * 1000).astype(np.int64), axis=0, return_inverse=True); w = w.ravel(); Tw = w[T]
mem = defaultdict(list)
for i, x in enumerate(w): mem[int(x)].append(i)
first = lambda x: mem[x][0]
es = defaultdict(lambda: [0, 0])
for i, t in enumerate(Tw):
    for p, q in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])): es[(min(p, q), max(p, q))][0 if skin[i] else 1] += 1
loop = set()
for (p, q), (s, l) in es.items():
    if s and l: loop.update((int(p), int(q)))
ofskin = {int(x) for t in Tw[skin] for x in t}
lp = [x for x in loop if abs(P[first(x), 0]) < 40 and -110 < P[first(x), 1] < -70 and P[first(x), 2] > 0]
li = np.array([first(x) for x in lp]); up = []
for x, i in zip(lp, li):
    nb = li[np.abs(Q[li, 0] - Q[i, 0]) < 8.0]
    if Q[nb, 1].max() - Q[nb, 1].min() > 4.0 and Q[i, 1] > (Q[nb, 1].max() + Q[nb, 1].min()) / 2: up.append(x)
upi = np.array([first(x) for x in up])
E_ = {x for x, i in zip(up, upi) if not np.any((np.abs(Q[upi, 0] - Q[i, 0]) < 5.0) & (Q[upi, 1] < Q[i, 1] - 2.0))}
band = [r for r in range(own, len(T)) if any(int(x) in E_ for x in Tw[r])]
ring = defaultdict(set)
for r in band:
    ed = [int(x) for x in Tw[r] if int(x) in E_]
    for x in Tw[r]:
        if int(x) not in E_ and int(x) not in ofskin: ring[int(x)].update(ed)
ring = {x: ed for x, ed in ring.items() if np.linalg.norm(P[first(x)] - P[[first(e) for e in ed]].mean(0)) <= a.reach}
def toward(Z, rows):      # rows wound toward the eye, the places Z
    A, Bb, C = Z[T[rows, 0]], Z[T[rows, 1]], Z[T[rows, 2]]; g = np.cross(Bb - A, C - A); return ((g * (eye - (A + Bb + C) / 3)).sum(1) > 0)
rows_of_ring = [r for r in band if any(int(x) in ring for x in Tw[r])]
fade = lambda x: float(np.clip((fb - abs(x)) / (fb - fa), 0, 1))
S2 = S.copy(); moved = {}
for x, ed in ring.items():
    i0 = first(x); ei = [first(e) for e in ed]; f = fade(Q[i0, 0])
    dy = max(0.0, Q[ei, 1].max() + a.over - Q[i0, 1]) * f; dz = min(0.0, Q[ei, 2].min() - a.behind - Q[i0, 2]) * f
    if dy < 1e-4 and dz > -1e-4: continue
    ln = np.array([np.linalg.norm(S[names.index(k)][i0]) * (1 if mix.get(k, 0) else 0) for k in pair]); ln = ln / ln.sum() if ln.sum() > 0 else np.array([1 if mix.get(k, 0) else 0 for k in pair]) / max(1, sum(1 for k in pair if mix.get(k, 0)))
    for k, sd in zip(pair, ln):
        if sd <= 0: continue
        S2[names.index(k)][mem[x], 1] += dy * sd / mix[k]; S2[names.index(k)][mem[x], 2] += dz * sd / mix[k]
    moved[x] = dict(point=int(i0), copies=len(mem[x]), edgePlaces=len(ed), upMm=round(dy, 3), backMm=round(-dz, 3), xAtTheMix=round(float(Q[i0, 0]), 1))
B = bytearray(B); said = {}
for k in pair:
    si = names.index(k); ch = np.nonzero(np.abs(S2[si] - S[si]).max(1) > 1e-9)[0]
    if not len(ch): said[k] = dict(pointsChanged=0, mostMm=0.0); continue
    ac = J['accessors'][pr['targets'][si]['POSITION']]
    if 'sparse' not in ac or 'bufferView' in ac: sys.exit(f'{k}: its moves are not a sparse list alone; this tool does not write that form')
    sp = ac['sparse']; vi = J['bufferViews'][sp['indices']['bufferView']]; vv = J['bufferViews'][sp['values']['bufferView']]
    idx = np.frombuffer(bytes(B), np.dtype(glbio.CT[sp['indices']['componentType']]), sp['count'], vi.get('byteOffset', 0) + sp['indices'].get('byteOffset', 0)).astype(np.int64)
    voff = vv.get('byteOffset', 0) + sp['values'].get('byteOffset', 0); val = np.frombuffer(bytes(B), '<f4', sp['count'] * 3, voff).reshape(-1, 3).copy()
    where = {int(p): j for j, p in enumerate(idx)}; miss = [int(p) for p in ch if int(p) not in where]
    if miss: sys.exit(f'{k}: {len(miss)} points to change are not in its sparse list (the first {miss[:5]})')
    for p in ch: val[where[int(p)]] = (S2[si][p] / 1000).astype('<f4')
    B[voff:voff + val.nbytes] = val.astype('<f4').tobytes()
    if 'min' in ac:
        lo = np.minimum(val.min(0), 0 if sp['count'] < ac['count'] else np.inf); hi = np.maximum(val.max(0), 0 if sp['count'] < ac['count'] else -np.inf)
        ac['min'] = [float(v) for v in lo]; ac['max'] = [float(v) for v in hi]
    said[k] = dict(pointsChanged=int(len(ch)), mostMm=round(float(np.abs(S2[si][ch] - S[si][ch]).max()), 3))
glbio.save(a.out, J, B)
J3, B3 = glbio.load(a.out); m3 = glbio.read_mesh(J3, B3, 'head'); P3 = m3['P'] * 1000; S3 = m3['S'] * 1000; Q3 = P3 + sum(v * S3[names.index(k)] for k, v in mix.items())
skinpts = np.array(sorted({int(i) for t in T[skin] for i in t}))
rep = dict(tool='pipeline/heads/donnie/tripo/lining_first_ring_behind_the_edge_at_a_mix.py', read=dict(file=os.path.basename(a.glb), sha256=sha(a.glb), bytes=os.path.getsize(a.glb)),
           mix=mix, pair=pair, overMm=a.over, behindMm=a.behind, reachMm=a.reach, fadeMm=[fa, fb], eyeMm=eye.tolist(),
           edgePlaces=len(E_), bandsRows=len(band), firstRingPlaces=len(ring), placesMoved=len(moved), moved=list(moved.values()),
           rowsOfTheFirstRing=len(rows_of_ring), ofThemWoundTowardTheEyeAtTheMix=dict(before=int(toward(Q, rows_of_ring).sum()), after=int(toward(Q3, rows_of_ring).sum())),
           byShape=said, mostAnyOtherShapeChangedMm=round(max((float(np.abs(S3[i] - S[i]).max()) for i, k in enumerate(names) if k not in pair), default=0.0), 6),
           pointsAtRestMovedMostMm=round(float(np.abs(P3 - P).max()), 6), pointsOfSkinRowsMovedAtTheMixMostMm=round(float(np.abs(Q3[skinpts] - Q[skinpts]).max()), 6),
           wrote=dict(file=os.path.basename(a.out), sha256=sha(a.out), bytes=os.path.getsize(a.out)))
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
print(json.dumps(rep))
