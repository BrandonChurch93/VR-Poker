#!/usr/bin/env python3
"""point_dark_twin.py: a TRIAL's writer under /tmp (B2711 (3)): ONE point more at the END of the head draw's point list, a twin of a
named skin point, for named rows alone (numpy).

    python3 point_dark_twin.py --glb TIER.glb --point 6511 --rows 3902,3903 --out /tmp/OUT.glb [--report r.json]

WHAT IT DOES: the head draw gets one point more, the last of its list. It carries everything the named point carries: its place, its
normal, its place in the pictures, its colour, _PART, _FLOW, _FLOWG and its move in every shape (each shape's sparse list gets the twin's
index at its end with the named point's own values, where the named point moves in that shape). The named --rows use the twin instead of
the named point; every other row keeps the named point. Nothing is coloured here: points_shade_in_place.py shades the twin afterwards
(--points TWIN,... --only-rows the same rows), so the rows that keep the named point keep its colour.
It STOPS if --out is not under /tmp, if a named row does not use the point, or if any view of the file is shared or overlaps.
The file is written again view by view in the same order: every view that is not the head draw's keeps its bytes (the mouth's, the
balls', the pictures); only byte offsets after the first grown view move. No other point changes its index, place, normal or shape.
What it cannot say: what the page draws with it."""
import argparse, hashlib, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--point', type=int, required=True); ap.add_argument('--rows', required=True); ap.add_argument('--out', required=True); ap.add_argument('--report'); a = ap.parse_args()
assert os.path.abspath(a.out).startswith('/tmp/'), 'a trial is written under /tmp only'
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); rows = [int(v) for v in a.rows.split(',')]; P = a.point
J, B = glbio.load(a.glb); mi, pr = glbio.mesh(J, B, 'head'); A = J['accessors']; V = J['bufferViews']; at = pr['attributes']; n = A[at['POSITION']]['count']; N = n
used = {}
def use(v):
    assert v not in used, 'a view is shared'; used[v] = True
for i, ac in enumerate(A):
    if 'bufferView' in ac: use(ac['bufferView'])
    if 'sparse' in ac: use(ac['sparse']['indices']['bufferView']); use(ac['sparse']['values']['bufferView'])
order = sorted(range(len(V)), key=lambda i: V[i].get('byteOffset', 0)); ends = 0
for i in order: assert V[i].get('byteOffset', 0) >= ends, 'views overlap'; ends = V[i].get('byteOffset', 0) + V[i]['byteLength']
raw = {i: bytes(B[V[i].get('byteOffset', 0):V[i].get('byteOffset', 0) + V[i]['byteLength']]) for i in range(len(V))}; grown = []
def dense(k):
    ac = A[k]; v = V[ac['bufferView']]; dt = np.dtype(glbio.CT[ac['componentType']]); c = glbio.NC[ac['type']]
    assert 'sparse' not in ac and not ac.get('byteOffset') and not v.get('byteStride') and ac['count'] == n and v['byteLength'] == n * c * dt.itemsize, 'not a plain view of its own'
    return ac, dt, c
for name, k in at.items():
    ac, dt, c = dense(k); arr = np.frombuffer(raw[ac['bufferView']], dt).reshape(n, c); raw[ac['bufferView']] = arr.tobytes() + arr[P].tobytes(); ac['count'] = n + 1; grown.append(name)
ia = A[pr['indices']]; iv = ia['bufferView']; idt = np.dtype(glbio.CT[ia['componentType']]); T = np.frombuffer(raw[iv], idt).reshape(-1, 3).copy(); assert N < np.iinfo(idt).max
for r in rows:
    assert (T[r] == P).sum() == 1, f'row {r} does not use point {P}'; T[r][T[r] == P] = N
raw[iv] = T.tobytes(); moved = []
names = J['meshes'][mi].get('extras', {}).get('targetNames', [])
for ti, t in enumerate(pr.get('targets', [])):
    assert list(t.keys()) == ['POSITION'], 'a shape carries more than places'
    ac = A[t['POSITION']]; assert ac['count'] == n and 'bufferView' not in ac and 'sparse' in ac, 'a shape is not a sparse list alone'; ac['count'] = n + 1
    s = ac['sparse']; xdt = np.dtype(glbio.CT[s['indices']['componentType']]); assert not s['indices'].get('byteOffset') and not s['values'].get('byteOffset') and N <= np.iinfo(xdt).max
    idx = np.frombuffer(raw[s['indices']['bufferView']], xdt)[:s['count']]; val = np.frombuffer(raw[s['values']['bufferView']], '<f4').reshape(-1, 3)[:s['count']]; at_ = np.nonzero(idx == P)[0]
    if len(at_):
        raw[s['indices']['bufferView']] = idx.tobytes() + np.array([N], xdt).tobytes(); raw[s['values']['bufferView']] = val.tobytes() + val[at_[0]].tobytes(); s['count'] += 1; moved.append(names[ti] if ti < len(names) else ti)
out = bytearray()
for i in order:
    out += b'\x00' * ((-len(out)) % 4); V[i]['byteOffset'] = len(out); V[i]['byteLength'] = len(raw[i]); out += raw[i]
glbio.save(a.out, J, out)
J2, B2 = glbio.load(a.out); m0 = glbio.read_mesh(*glbio.load(a.glb), 'head'); m1 = glbio.read_mesh(J2, B2, 'head'); T0 = m0['T']; T1 = m1['T']; same = lambda k: bool(np.array_equal(m0[k], m1[k][:n] if k != 'S' else m1[k][:, :n]))
twin = lambda k: bool(np.array_equal(m1[k][N], m1[k][P]) if k != 'S' else np.array_equal(m1[k][:, N], m1[k][:, P]))
others = {}; pics = lambda j, b: [hashlib.sha256(bytes(b[j['bufferViews'][im['bufferView']].get('byteOffset', 0):][:j['bufferViews'][im['bufferView']]['byteLength']])).hexdigest() for im in j.get('images', [])]
for nm in [m['name'] for m in J['meshes'] if m['name'] != 'head']:
    x0 = glbio.read_mesh(*glbio.load(a.glb), nm); x1 = glbio.read_mesh(J2, B2, nm); others[nm] = all(np.array_equal(x0[k], x1[k]) for k in ('P', 'T', 'S') if k in x0)
doc = dict(tool='pipeline/heads/donnie/tripo/point_dark_twin.py', read=dict(sha256=sha(a.glb), bytes=os.path.getsize(a.glb), headDrawsPoints=n), wrote=dict(file=os.path.basename(a.out), sha256=sha(a.out), bytes=os.path.getsize(a.out), headDrawsPoints=int(len(m1['P']))),
           twinOf=P, twinsIndex=N, rowsThatUseTheTwin=rows, rowsThatKeepThePoint=[int(r) for r in np.nonzero((T1 == P).any(1))[0]], attributesGrown=grown, shapesInWhichTheTwinMoves=moved,
           check=dict(everyOlderPointsPlaceNormalPictureplaceAndShapesTheSame=all(same(k) for k in ('P', 'N', 'UV', 'S')), theTwinCarriesThePointsPlaceNormalPictureplaceAndShapes=all(twin(k) for k in ('P', 'N', 'UV', 'S')),
                      rowsThatDiffer=[int(r) for r in np.nonzero((T0 != T1).any(1))[0]], rowsCountTheSame=bool(len(T0) == len(T1)), otherDrawsPlacesRowsAndShapesTheSame=others, picturesBytesTheSame=bool(pics(*glbio.load(a.glb)) == pics(J2, B2))))
if a.report: json.dump(doc, open(a.report, 'w'), indent=1)
print(json.dumps(doc))
