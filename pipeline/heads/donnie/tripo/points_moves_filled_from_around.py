#!/usr/bin/env python3
"""points_moves_filled_from_around.py: a TRIAL on a COPY (B2957 (5), B2966: rough's skin drawn inside the opening at his laugh).
Read first, on the candidate rough sha256 1e80142c: at each mouth corner a few points of the lip's loop carry a jawOpen move 5 to 12 mm
deeper (z) than the skin points 2 mm beside them, and a viseme_aa move as much shallower, so at the widest speech (viseme_aa 1 +
jawOpen 0.749) they stand with their neighbours but at the laugh (jawOpen 0.6, no viseme_aa) the rows between them and their neighbours
stretch from 1.4-5 mm2 to 31-50 mm2 into the opening (rows_stretch_at_a_mix.py).
In --shape, the named points take the smooth fill of the moves of the skin points around them: each named place's move is the mean of
the moves of the places it shares a skin row with, the places not named kept as they are (solved by 500 sweeps). With --other B --k K
each named point also takes in B the added move K x (its old move in --shape less its new one), so at the mix B 1 + shape K it stands
where it stood. Points that share a place at rest (the lining's twin of a loop point too) take the same move.

    python3 points_moves_filled_from_around.py --glb IN.glb --json TIER.json --shape jawOpen --points 2804,6534 [--other viseme_aa --k 0.749] --out /tmp/OUT.glb [--report r.json]

It moves no point at rest, no row, no normal, no colour, no shape it is not given and no draw but the head's. What it cannot say: what a px shows."""
import argparse, hashlib, json, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--json', required=True); ap.add_argument('--shape', required=True); ap.add_argument('--points', required=True)
ap.add_argument('--other'); ap.add_argument('--k', type=float, default=0.0); ap.add_argument('--out', required=True); ap.add_argument('--report'); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
if '/references/' in os.path.abspath(a.out) or '/references/' in os.path.abspath(a.glb): sys.exit('never under references/')
own = json.load(open(a.json))['fit']['linings']['trianglesThatOwnTexels']
J, B = glbio.load(a.glb); B = bytes(B); m = glbio.read_mesh(J, B, 'head'); names = list(m['names']); S0 = np.asarray(m['S']).astype(np.float64); S = S0.copy(); P = np.asarray(m['P']); T = np.asarray(m['T']).reshape(-1, 3)
place = {}; rep = np.zeros(len(P), int)
for i, p in enumerate(P): rep[i] = place.setdefault(tuple(np.round(p.astype(float), 6)), i)
nb = {}
for t in T[:own]:
    for x in range(3):
        for y in range(3):
            if rep[t[x]] != rep[t[y]]: nb.setdefault(int(rep[t[x]]), set()).add(int(rep[t[y]]))
named = sorted({int(rep[int(v)]) for v in a.points.split(',')}); i = names.index(a.shape); M = S[i].copy()
for v in named: assert v in nb, 'point %d is on no skin row' % v
for _ in range(500):
    for v in named: M[v] = M[sorted(nb[v])].mean(0)
said = []
for v in named:
    same = np.nonzero(rep == v)[0]; d = M[v] - S[i][v]
    for q in same:
        S[i][q] = M[v]
        if a.other: j = names.index(a.other); S[j][q] = S[j][q] - a.k * d
    said.append(dict(point=v, pointsAtItsPlace=[int(q) for q in same], placeAtRestMm=[round(float(c) * 1000, 1) for c in P[v]], addedMoveMm=[round(float(c) * 1000, 2) for c in d], mm=round(float(np.linalg.norm(d)) * 1000, 2), placesAroundIt=len(nb[v])))
new = S.astype(np.float32).astype(np.float64); mi, pr = glbio.mesh(J, B, 'head')
def view(x):
    v = J['bufferViews'][x]; o = v.get('byteOffset', 0); return B[o:o + v['byteLength']]
blobs = [view(x) for x in range(len(J['bufferViews']))]; used = {}
for x, ac in enumerate(J['accessors']):
    for b in ([ac['bufferView']] if 'bufferView' in ac else []) + ([ac['sparse']['indices']['bufferView'], ac['sparse']['values']['bufferView']] if 'sparse' in ac else []): used.setdefault(b, []).append(x)
changed = []; n = len(P)
for k, t in enumerate(pr['targets']):
    if np.abs(new[k] - S0[k]).max() == 0: continue
    ac = J['accessors'][t['POSITION']]
    if 'sparse' not in ac or 'bufferView' in ac: sys.exit('a shape is not a sparse list')
    for which in ('indices', 'values'):
        s_ = ac['sparse'][which]
        if s_.get('byteOffset', 0) or used[s_['bufferView']] != [t['POSITION']]: sys.exit('a shape shares its bytes')
    d = new[k].astype(np.float32); idx = np.nonzero(np.abs(d).max(1) > 1e-9)[0]
    if not len(idx): idx = np.zeros(1, np.int64)
    ct = 5123 if n < 65536 else 5125
    blobs[ac['sparse']['indices']['bufferView']] = idx.astype('<u2' if ct == 5123 else '<u4').tobytes(); ac['sparse']['indices']['componentType'] = ct
    blobs[ac['sparse']['values']['bufferView']] = d[idx].astype('<f4').tobytes(); ac['sparse']['count'] = int(len(idx))
    ac['min'] = d.min(0).tolist(); ac['max'] = d.max(0).tolist(); changed.append(names[k])
out = bytearray()
for x, v in enumerate(J['bufferViews']):
    while len(out) % 4: out.append(0)
    v['byteOffset'] = len(out); v['byteLength'] = len(blobs[x]); out += blobs[x]
while len(out) % 4: out.append(0)
J['buffers'][0]['byteLength'] = len(out); glbio.save(a.out, J, bytes(out))
J2, B2 = glbio.load(a.out); r2 = glbio.read_mesh(J2, B2, 'head')
if not np.array_equal(r2['P'], m['P']) or not np.array_equal(r2['T'], m['T']) or np.abs(np.asarray(r2['S']) - new).max() > 1e-9: sys.exit('read back: the file is not the one asked for')
for k in ('N', 'UV', 'C', 'part'):
    if k in m and not np.array_equal(r2[k], m[k]): sys.exit('read back: ' + k + ' changed')
rep_ = dict(tool='pipeline/heads/donnie/tripo/points_moves_filled_from_around.py', read=dict(file=os.path.basename(a.glb), sha256=sha(a.glb), bytes=os.path.getsize(a.glb)), shape=a.shape, other=a.other, k=a.k, named=said,
            shapesWhoseBytesChanged=changed, pointsAtRestMoved=0, wrote=dict(file=os.path.basename(a.out), sha256=sha(a.out), bytes=os.path.getsize(a.out)), everyOtherDrawsBytesSame='not read here: glb_rows_diff.py reads it')
if a.report: json.dump(rep_, open(a.report, 'w'), indent=1)
print(json.dumps(dict(wrote=rep_['wrote'], changed=changed, points=[(s['point'], s['addedMoveMm']) for s in said])))
