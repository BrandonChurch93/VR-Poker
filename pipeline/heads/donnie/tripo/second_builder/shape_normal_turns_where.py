#!/usr/bin/env python3
"""shape_normal_turns_where.py: a PRINT, read-only (B4600): for named shapes of the head's draw, the rows (points) whose normal
turns far at full weight, where they lie, and the bytes of a sparse signed-byte NORMAL row that holds the far ones alone. It
writes no head file, changes nothing and judges nothing.

    python3 -B second_builder/shape_normal_turns_where.py --glb HEAD.glb --shapes mouthSmileLeft,mouthSmileRight --lines L.json --trace T.json
            [--turns 10,20,30] [--hold-over 20] [--limit 10000000] [--says ".."] --out r.json

The turn of a row: as shape_normals_cost.py works it (the normal from the triangles, each flat normal times its area, summed at
every point that stands at the same place at rest; at rest and with the shape at weight 1; the angle between the two). A row is
counted at a turn when its angle is MORE than that many deg. WHERE: --lines is thin_pale_line_px_by_part.py's print of the
pale line at the picture-right corner and --trace the trace it read (of the fitted file of this head; its places at rest are in
the head's own frame, mm); THE LINE'S MIDDLE is the mean place at rest of the points of the triangles of the line px on the
skin. For each shape and turn: the rows, how many stand within 5, 10 and 20 mm of the line's middle at rest and how many
farther, how many on the picture's right (x over 0: his left) and left, and the reach of them in x, y, z (mm). BYTES: a sparse
signed-byte row (KHR_mesh_quantization, 4 B a row, padded, + 2 B an index under 65,536 points, else 4 B) holding the rows over
--hold-over deg alone, for each shape; with the draw's other shapes' empty rows at 200 B of JSON each (an estimate, not
measured: three's GLTFLoader gives a shape with no NORMAL the draw's own normal as its row once any shape has one); the file's
bytes now against --limit and what is left after. numpy and this folder's glbio.py (one folder up)."""
import argparse, hashlib, json, os, subprocess, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--shapes', required=True); ap.add_argument('--lines', required=True); ap.add_argument('--trace', required=True); ap.add_argument('--turns', default='10,20,30')
ap.add_argument('--hold-over', type=float, default=20.0); ap.add_argument('--limit', type=int, default=10000000); ap.add_argument('--says', default=''); ap.add_argument('--out', required=True); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); r1 = lambda v: [round(float(x), 1) for x in v]
J, B = glbio.load(a.glb); me = next(m for m in J['meshes'] if m.get('name') == 'head'); pr = me['primitives'][0]
P = np.asarray(glbio.acc(J, B, pr['attributes']['POSITION']), float); I = np.asarray(glbio.acc(J, B, pr['indices'])).astype(int).reshape(-1, 3); names = me['extras']['targetNames']
_, place = np.unique(np.round(P, 7), axis=0, return_inverse=True); place = place.reshape(-1)
def normals(Q):
    f = np.cross(Q[I[:, 1]] - Q[I[:, 0]], Q[I[:, 2]] - Q[I[:, 0]]); s = np.zeros((place.max() + 1, 3))
    for k in range(3): np.add.at(s, place[I[:, k]], f)
    n = s[place]; return n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-20)
L = json.load(open(a.lines)); T = json.load(open(a.trace)); assert L['still']['sha256'] == T['still']['sha256'], 'the lines are not of the trace\'s still'; by = {tuple(p['at']): p for p in T['px']}
pts = [q for r in L['rows'] if r['kind'] == "the head's skin" for q in by[tuple(r['px'])]['drawnByThatRule']['pointsAtRestMm']]; mid = np.mean(np.array(pts, float), axis=0)
N0 = normals(P); idx = 2 if len(P) < 65536 else 4; mm = P * 1000.0; dist = np.linalg.norm(mm - mid, axis=1); turns = [float(v) for v in a.turns.split(',')]; rows = []
for nm in a.shapes.split(','):
    D = np.asarray(glbio.acc(J, B, pr['targets'][names.index(nm)]['POSITION']), float); ang = np.degrees(np.arccos(np.clip((N0 * normals(P + D)).sum(1), -1, 1))); at = []
    for t in turns:
        m = ang > t; q = mm[m]
        at.append(dict(turnOverDeg=t, rows=int(m.sum()), within5MmOfTheLinesMiddle=int((dist[m] <= 5).sum()), within10Mm=int((dist[m] <= 10).sum()), within20Mm=int((dist[m] <= 20).sum()), fartherThan20Mm=int((dist[m] > 20).sum()),
                       onThePicturesRight=int((q[:, 0] > 0).sum()), onThePicturesLeft=int((q[:, 0] <= 0).sum()), reachMm=dict(x=r1([q[:, 0].min(), q[:, 0].max()]), y=r1([q[:, 1].min(), q[:, 1].max()]), z=r1([q[:, 2].min(), q[:, 2].max()])) if len(q) else None))
    held = int((ang > a.hold_over).sum()); rows.append(dict(shape=nm, rowsItsPositionRowMoves=int((np.abs(D).max(1) > 1e-9).sum()), greatestTurnDeg=round(float(ang.max()), 1), byTurn=at, rowsHeldOverThatTurn=held, bytesSparseSignedBytesOfThoseRows=held * (4 + idx)))
others = len(names) - len(rows); size = os.path.getsize(a.glb); tot = sum(r['bytesSparseSignedBytesOfThoseRows'] for r in rows) + others * 200
root = subprocess.run(['git', 'rev-parse', '--show-toplevel'], capture_output=True, text=True, cwd=os.path.dirname(os.path.abspath(__file__))).stdout.strip()
ck = dict(commit=subprocess.run(['git', '-C', root, 'rev-parse', 'HEAD'], capture_output=True, text=True).stdout.strip(), filesThatDifferFromTheCommit=len(subprocess.run(['git', '-C', root, 'status', '--short'], capture_output=True, text=True).stdout.splitlines())) if root else None
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/shape_normal_turns_where.py', toolSha256=sha(os.path.abspath(__file__)), says=a.says, how=__doc__.split('\n\n', 2)[2], head=dict(file=os.path.basename(a.glb), sha256=sha(a.glb), bytes=size),
           headsDraw=dict(points=len(P), triangles=len(I), shapes=len(names)), lines=dict(file=os.path.basename(a.lines), sha256=sha(a.lines), box=L['box'], tracesHead=T['head']['sha256']), theLinesMiddleAtRestMm=r1(mid), pointsOfTheLinesTriangles=len(pts),
           shapes=rows, holdOverDeg=a.hold_over, otherShapesThatWouldNeedAnEmptyNormalRow=others, estimateBytesOfThoseEmptyRows=others * 200, bytesInAll=tot, limitBytes=a.limit, bytesUnderTheLimitNow=a.limit - size, bytesUnderTheLimitAfter=a.limit - size - tot, checkout=ck)
json.dump(out, open(a.out, 'w'), indent=1)
for r in rows:
    print(r['shape'], 'held', r['rowsHeldOverThatTurn'], 'bytes', r['bytesSparseSignedBytesOfThoseRows'], '|', ' | '.join('>%g: %d (5mm %d, 10mm %d, 20mm %d, far %d; right %d left %d)' % (t['turnOverDeg'], t['rows'], t['within5MmOfTheLinesMiddle'], t['within10Mm'], t['within20Mm'], t['fartherThan20Mm'], t['onThePicturesRight'], t['onThePicturesLeft']) for t in r['byTurn']))
print('middle', out['theLinesMiddleAtRestMm'], 'in all', tot, 'left now', out['bytesUnderTheLimitNow'], 'left after', out['bytesUnderTheLimitAfter'])
