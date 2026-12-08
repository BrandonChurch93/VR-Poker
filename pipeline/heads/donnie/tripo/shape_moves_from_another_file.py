#!/usr/bin/env python3
"""shape_moves_from_another_file.py: a TRIAL on a COPY of a head file under /tmp. For the shapes named, every vertex of the head draw
whose move differs from the same vertex's move in another file (same index, same rest place within 0.001 mm) takes the other file's
move. Nothing at rest changes: no rest place, no normal, no colour, no picture; only POSITION of the shapes named.

    python3 -B shape_moves_from_another_file.py --glb IN.glb --from OTHER.glb --shapes jawOpen,viseme_aa --out /tmp/x/OUT.glb [--report r.json] [--where-differs B.glb] [--only-x-under MM] [--only-x-over MM]

--where-differs B.glb: only the vertices whose move in OTHER differs from their move in B (the step from OTHER to B alone is taken
back; what later steps did to other vertices stays). --only-x-under / --only-x-over: only vertices whose rest x (mm) is under / over.

WHY (B3354): the join's neck rows (tests/scene.donnie.mouth-neck.test.ts, rough) turned red with the rough file of 08250668, whose
steps w3 and w4 changed the moves of jawOpen (39 vertices), viseme_aa (50), mouthSmileRight (25), mouthLowerDownRight (25),
mouthUpperUpRight (25) and mouthSmileLeft (1) against the file of b4aebe5a (sha256 22389dbb). This tool tells which of those moves
carries the px, one shape at a time. What it cannot say: what a px shows (the row and a still say that)."""
import argparse, hashlib, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.dont_write_bytecode = True
import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--from', dest='other', required=True); ap.add_argument('--shapes', required=True)
ap.add_argument('--where-differs'); ap.add_argument('--only-x-under', type=float); ap.add_argument('--only-x-over', type=float); ap.add_argument('--out', required=True); ap.add_argument('--report'); a = ap.parse_args()
if not os.path.abspath(a.out).startswith('/tmp/'): sys.exit('copies go under /tmp only')
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
def head(p):
    J, B = glbio.load(p); nd = next(n for n in J['nodes'] if n.get('name') == 'head'); m = J['meshes'][nd['mesh']]; pr = m['primitives'][0]
    return J, bytearray(B), pr, m.get('extras', {}).get('targetNames') or pr.get('extras', {}).get('targetNames')
J, B, pr, names = head(a.glb); Jo, Bo, pro, nameso = head(a.other)
P = np.asarray(glbio.acc(J, B, pr['attributes']['POSITION']), float); Po = np.asarray(glbio.acc(Jo, Bo, pro['attributes']['POSITION']), float); s = 1000.0 if np.abs(P).max() < 1 else 1.0
n = min(len(P), len(Po)); same = np.linalg.norm(P[:n] - Po[:n], axis=1) * s < 0.001
if a.only_x_under is not None: same &= P[:n, 0] * s < a.only_x_under
if a.only_x_over is not None: same &= P[:n, 0] * s > a.only_x_over
said = {}
if a.where_differs: Jw, Bw, prw, namesw = head(a.where_differs)
for name in a.shapes.split(','):
    ai = pr['targets'][names.index(name)]['POSITION']; T = np.asarray(glbio.acc(J, B, ai)); To = np.asarray(glbio.acc(Jo, Bo, pro['targets'][nameso.index(name)]['POSITION']))
    d = np.linalg.norm(T[:n].astype(float) - To[:n].astype(float), axis=1) * s; take = same & (d > 1e-4)
    if a.where_differs: Tw = np.asarray(glbio.acc(Jw, Bw, prw['targets'][namesw.index(name)]['POSITION'])); take &= np.linalg.norm(Tw[:n].astype(float) - To[:n].astype(float), axis=1) * s > 1e-4
    ac = J['accessors'][ai]
    if 'sparse' not in ac or 'bufferView' in ac: sys.exit(name + ': its moves are not a sparse list alone; this tool does not write that form')
    sp = ac['sparse']; vi = J['bufferViews'][sp['indices']['bufferView']]; vv = J['bufferViews'][sp['values']['bufferView']]
    idx = np.frombuffer(bytes(B), np.dtype(glbio.CT[sp['indices']['componentType']]), sp['count'], vi.get('byteOffset', 0) + sp['indices'].get('byteOffset', 0)).astype(np.int64)
    voff = vv.get('byteOffset', 0) + sp['values'].get('byteOffset', 0); val = np.frombuffer(bytes(B), '<f4', sp['count'] * 3, voff).reshape(-1, 3).copy()
    where = {int(q): j for j, q in enumerate(idx)}; ch = np.where(take)[0]; miss = [int(q) for q in ch if int(q) not in where]
    if miss: sys.exit('%s: %d vertices to change are not in its sparse list (the first %s)' % (name, len(miss), miss[:5]))
    for q in ch: val[where[int(q)]] = To[q].astype('<f4')
    B[voff:voff + val.nbytes] = val.astype('<f4').tobytes()
    if 'min' in ac:
        lo = np.minimum(val.min(0), 0 if sp['count'] < ac['count'] else np.inf); hi = np.maximum(val.max(0), 0 if sp['count'] < ac['count'] else -np.inf); ac['min'] = [float(v) for v in lo]; ac['max'] = [float(v) for v in hi]
    said[name] = dict(verticesTaken=int(take.sum()), farthestMm=round(float(d[take].max()), 2) if take.any() else 0.0, restXMm=[round(float(P[:n][take, 0].min() * s), 1), round(float(P[:n][take, 0].max() * s), 1)] if take.any() else None, vertices=np.where(take)[0].tolist())
glbio.save(a.out, J, bytes(B))
rep = dict(tool='pipeline/heads/donnie/tripo/shape_moves_from_another_file.py', read=dict(file=os.path.basename(a.glb), sha256=sha(a.glb), bytes=os.path.getsize(a.glb)), other=dict(file=os.path.basename(a.other), sha256=sha(a.other)),
           whereDiffers=dict(file=os.path.basename(a.where_differs), sha256=sha(a.where_differs)) if a.where_differs else None, onlyXUnderMm=a.only_x_under, onlyXOverMm=a.only_x_over, shapes=said, restPlacesMoved=0, wrote=dict(file=a.out, sha256=sha(a.out), bytes=os.path.getsize(a.out)))
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
print(' '.join('%s %d (to %.2f mm)' % (k, v['verticesTaken'], v['farthestMm']) for k, v in said.items()), '| wrote', a.out, rep['wrote']['sha256'][:8], rep['wrote']['bytes'], 'B')
