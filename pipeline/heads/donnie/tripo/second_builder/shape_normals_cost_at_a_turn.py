#!/usr/bin/env python3
"""shape_normals_cost_at_a_turn.py: shape_normals_cost.py with the turn that counts as a number (--turn-deg); that reader is left as it stands behind its sent numbers. A COUNT (B4571): what NORMAL rows for named shapes of the head's draw would cost in bytes. It writes no
head file, changes nothing and judges nothing.

    python3 -B second_builder/shape_normals_cost_at_a_turn.py --glb HEAD.glb --shapes mouthSmileLeft,mouthSmileRight [--limit 10000000] [--turn-deg 0.5] [--says ".."] --out r.json

For each named shape: the points its POSITION row moves (any part over 1e-9 m), and the points whose normal would turn: the
normal worked from the triangles (each triangle's flat normal times its area, summed at every point that stands at the same
place at rest, so a seam's twins share one) at rest and with the shape laid at weight 1; a point counts when the two stand
--turn-deg (0.5) or more apart. The row a file would carry is that turn laid onto the file's own normal at rest (not worked here). Bytes of
one shape's NORMAL row, three ways: sparse float (12 B a point + 2 B an index when the draw has under 65,536 points, else 4 B),
sparse signed bytes (KHR_mesh_quantization: 4 B a point, padded, + the index), whole float (12 B for every point of the draw).
Beside them: the draw's shapes that would each need a NORMAL row of their own though empty (three's GLTFLoader gives a shape
with no NORMAL the draw's own normal as its row once any shape has one), counted at 200 B of JSON each (an estimate, not
measured), and the file's bytes now against --limit. numpy and this folder's glbio.py (one folder up)."""
import argparse, hashlib, json, os, subprocess, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--shapes', required=True); ap.add_argument('--limit', type=int, default=10000000); ap.add_argument('--turn-deg', type=float, default=0.5); ap.add_argument('--says', default=''); ap.add_argument('--out', required=True); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); J, B = glbio.load(a.glb); me = next(m for m in J['meshes'] if m.get('name') == 'head'); pr = me['primitives'][0]
P = np.asarray(glbio.acc(J, B, pr['attributes']['POSITION']), float); I = np.asarray(glbio.acc(J, B, pr['indices'])).astype(int).reshape(-1, 3); names = me['extras']['targetNames']
_, place = np.unique(np.round(P, 7), axis=0, return_inverse=True); place = place.reshape(-1)
def normals(Q):
    f = np.cross(Q[I[:, 1]] - Q[I[:, 0]], Q[I[:, 2]] - Q[I[:, 0]]); s = np.zeros((place.max() + 1, 3))
    for k in range(3): np.add.at(s, place[I[:, k]], f)
    n = s[place]; return n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-20)
N0 = normals(P); idx = 2 if len(P) < 65536 else 4; rows = []
for nm in a.shapes.split(','):
    D = np.asarray(glbio.acc(J, B, pr['targets'][names.index(nm)]['POSITION']), float); moved = int((np.abs(D).max(1) > 1e-9).sum()); N1 = normals(P + D)
    ang = np.degrees(np.arccos(np.clip((N0 * N1).sum(1), -1, 1))); n = int((ang >= a.turn_deg).sum())
    rows.append(dict(shape=nm, pointsItsPositionRowMoves=moved, pointsWhoseNormalTurnsThatFarOrMore=n, greatestTurnDeg=round(float(ang.max()), 1), medianTurnOfThoseDeg=round(float(np.median(ang[ang >= a.turn_deg])), 1) if n else None,
                     bytesSparseFloat=n * (12 + idx), bytesSparseSignedBytes=n * (4 + idx), bytesWholeFloat=len(P) * 12))
others = len(names) - len(rows); size = os.path.getsize(a.glb); tot = lambda k: sum(r[k] for r in rows) + others * 200
root = subprocess.run(['git', 'rev-parse', '--show-toplevel'], capture_output=True, text=True, cwd=os.path.dirname(os.path.abspath(__file__))).stdout.strip()
ck = dict(commit=subprocess.run(['git', '-C', root, 'rev-parse', 'HEAD'], capture_output=True, text=True).stdout.strip(), filesThatDifferFromTheCommit=len(subprocess.run(['git', '-C', root, 'status', '--short'], capture_output=True, text=True).stdout.splitlines())) if root else None
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/shape_normals_cost_at_a_turn.py', toolSha256=sha(os.path.abspath(__file__)), says=a.says, how=__doc__.split('\n\n', 2)[2], head=dict(file=os.path.basename(a.glb), sha256=sha(a.glb), bytes=size), limitBytes=a.limit, turnDeg=a.turn_deg, bytesUnderTheLimitNow=a.limit - size,
           headsDraw=dict(points=len(P), triangles=len(I), shapes=len(names), shapesCarry=sorted(pr['targets'][0].keys())), shapes=rows, otherShapesThatWouldNeedAnEmptyNormalRow=others, estimateBytesOfThoseEmptyRows=others * 200,
           inAll=dict(sparseFloat=tot('bytesSparseFloat'), sparseSignedBytes=tot('bytesSparseSignedBytes'), wholeFloat=tot('bytesWholeFloat')),
           bytesUnderTheLimitAfter=dict(sparseFloat=a.limit - size - tot('bytesSparseFloat'), sparseSignedBytes=a.limit - size - tot('bytesSparseSignedBytes'), wholeFloat=a.limit - size - tot('bytesWholeFloat')), checkout=ck)
json.dump(out, open(a.out, 'w'), indent=1); print(json.dumps({k: out[k] for k in ('head', 'bytesUnderTheLimitNow', 'headsDraw', 'shapes', 'otherShapesThatWouldNeedAnEmptyNormalRow', 'inAll', 'bytesUnderTheLimitAfter')}))
