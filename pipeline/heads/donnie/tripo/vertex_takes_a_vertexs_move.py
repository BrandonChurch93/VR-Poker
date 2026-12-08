#!/usr/bin/env python3
"""vertex_takes_a_vertexs_move.py: a TRIAL on a COPY of a head file under /tmp. In the shape named, each vertex V of the head draw takes
the move of the vertex W that stands on its place at rest, so the two stand together at every weight of that shape. Nothing at rest
changes: no rest place, no normal, no colour, no picture; only POSITION of the shape named, at V's entry of its sparse list.

    python3 -B vertex_takes_a_vertexs_move.py --glb IN.glb --shape jawOpen --pairs "V=W;V=W" --out /tmp/x/OUT.glb [--report r.json]

It stops if V and W do not stand within 0.0001 mm of one another at rest, or if V has no entry in the shape's sparse list.
WHY (B3388): a lining row's vertex that stands on a skin vertex at rest and is carried from it at jawOpen opens a gap in the mouth's
inside (gap_at_one_rest_place.py reads it). points_ride_with_points.py cannot close it: it moves every vertex at V's place, W too.
What it cannot say: what the page shows (a still and the rows say that)."""
import argparse, hashlib, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.dont_write_bytecode = True
import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--shape', required=True); ap.add_argument('--pairs', required=True); ap.add_argument('--out', required=True); ap.add_argument('--report'); a = ap.parse_args()
if not os.path.abspath(a.out).startswith('/tmp/'): sys.exit('copies go under /tmp only')
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
J, B = glbio.load(a.glb); B = bytearray(B); nd = next(n for n in J['nodes'] if n.get('name') == 'head'); m = J['meshes'][nd['mesh']]; pr = m['primitives'][0]
names = (m.get('extras') or {}).get('targetNames') or (pr.get('extras') or {}).get('targetNames')
P = np.asarray(glbio.acc(J, B, pr['attributes']['POSITION']), float); s = 1000.0 if np.abs(P).max() < 1 else 1.0
ai = pr['targets'][names.index(a.shape)]['POSITION']; T = np.asarray(glbio.acc(J, B, ai)); ac = J['accessors'][ai]
if 'sparse' not in ac or 'bufferView' in ac: sys.exit(a.shape + ': its moves are not a sparse list alone; this tool does not write that form')
sp = ac['sparse']; vi = J['bufferViews'][sp['indices']['bufferView']]; vv = J['bufferViews'][sp['values']['bufferView']]
idx = np.frombuffer(bytes(B), np.dtype(glbio.CT[sp['indices']['componentType']]), sp['count'], vi.get('byteOffset', 0) + sp['indices'].get('byteOffset', 0)).astype(np.int64)
voff = vv.get('byteOffset', 0) + sp['values'].get('byteOffset', 0); val = np.frombuffer(bytes(B), '<f4', sp['count'] * 3, voff).reshape(-1, 3).copy()
where = {int(q): j for j, q in enumerate(idx)}; said = []
for pair in a.pairs.split(';'):
    v, w = (int(x) for x in pair.split('='))
    if np.abs(P[v] - P[w]).max() * s > 1e-4: sys.exit('vertices %d and %d do not stand on one place at rest' % (v, w))
    if v not in where: sys.exit('vertex %d has no entry in the sparse list of %s' % (v, a.shape))
    said.append(dict(vertex=v, takesTheMoveOf=w, restMm=[round(float(x) * s, 2) for x in P[v]], moveBeforeMm=[round(float(x) * s, 3) for x in T[v]], moveAfterMm=[round(float(x) * s, 3) for x in T[w]], apartBeforeMm=round(float(np.linalg.norm(T[v].astype(float) - T[w].astype(float))) * s, 3)))
    val[where[v]] = T[w].astype('<f4')
B[voff:voff + val.nbytes] = val.astype('<f4').tobytes()
if 'min' in ac:
    lo = np.minimum(val.min(0), 0 if sp['count'] < ac['count'] else np.inf); hi = np.maximum(val.max(0), 0 if sp['count'] < ac['count'] else -np.inf); ac['min'] = [float(v) for v in lo]; ac['max'] = [float(v) for v in hi]
glbio.save(a.out, J, bytes(B))
rep = dict(tool='pipeline/heads/donnie/tripo/vertex_takes_a_vertexs_move.py', read=dict(file=os.path.basename(a.glb), sha256=sha(a.glb), bytes=os.path.getsize(a.glb)), shape=a.shape, pairs=said, restPlacesMoved=0, wrote=dict(file=a.out, sha256=sha(a.out), bytes=os.path.getsize(a.out)))
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
print(a.shape, '; '.join('%d as %d (%.2f mm)' % (q['vertex'], q['takesTheMoveOf'], q['apartBeforeMm']) for q in said), '| wrote', a.out, rep['wrote']['sha256'][:8], rep['wrote']['bytes'], 'B')
