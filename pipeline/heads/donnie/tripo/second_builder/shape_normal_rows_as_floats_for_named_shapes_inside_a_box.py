#!/usr/bin/env python3
"""shape_normal_rows_as_floats_for_named_shapes_inside_a_box.py: writes ONE SCRATCH head file (never a head file of the tree;
--out must lie under /dev/shm or /tmp) whose named shapes carry a NORMAL as sparse floats, on the lead's word B6609 (3).

    python3 -B second_builder/shape_normal_rows_as_floats_for_named_shapes_inside_a_box.py --glb HEAD.glb --json HEAD.json
        --shapes a,b,c --box=-45,-110,45,-70 [--turn-deg 5] --out /dev/shm/x/OUT.glb --report r.json

WHAT IT WRITES into a copy of --glb: for each named shape a NORMAL entry in that shape's target: one sparse accessor (FLOAT, VEC3,
the draw's count of points; no bufferView under it, so every row not held is 0; indices unsigned shorts) holding a row for each
skin point that RESTS inside --box (x0,y0,x1,y1, mm, by x and y), that the shape moves (over 1e-9) and whose surface that shape
alone at weight 1 turns by MORE than --turn-deg: the rule of shape_normal_rows_over_5_degrees_in_boxes_of_rest_places_for_named_
shapes.py (6a88dcff7) and of the sum's reader, in their lines. Every other shape of the draw gets a NORMAL entry that points at
ONE shared accessor of one row of zeros, and so does a named shape that holds no row inside the box (as my z1 and z2 files did: three's GLTFLoader wants a NORMAL in every shape of a draw
once one has it). No extension is added. The new bytes are added after the file's own. NOTHING ELSE changes: no point, no rest
NORMAL, no POSITION of a shape, no picture, no other draw.
A ROW'S NUMBER (what the page adds to the rest normal at weight 1), the sum's reader's own (shaded_normal_under_a_face_if_named_
shapes_carried_rows_by_sum_no_file_made.py, its lines 24 and 27 to 30): the file's own normal at rest made one long, turned by
the smallest turn that takes the surface's normal at rest onto the surface's normal with that one shape at weight 1, less the
file's own normal at rest made one long; the surface's normal by glbedit.normals over the triangles that own texels. Written as
32-bit floats.
THE REPORT: per shape the rows held and the bytes of its indices and values; the accessors and bufferViews added; the bytes of
both files and the bytes added; and a check read back from the written file: every accessor the file had reads the same, the
head's points, rest normals and every shape's POSITION are equal, and each shape's NORMAL read back equals what was written to
the last bit of a 32-bit float. It judges nothing and calls nothing MET. numpy and this folder's glbio.py and glbedit.py."""
import argparse, hashlib, json, os, subprocess, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); import glbio, glbedit
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--out', required=True); ap.add_argument('--shapes', required=True); ap.add_argument('--json', required=True)
ap.add_argument('--turn-deg', type=float, default=5.0); ap.add_argument('--box', required=True); ap.add_argument('--report', required=True); a = ap.parse_args()
o = os.path.abspath(a.out); assert os.path.abspath(a.glb) != o and (o.startswith('/dev/shm/') or o.startswith('/tmp/')) and '/references/approved/' not in o and not os.path.exists(o)
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); J, B = glbio.load(a.glb); B = bytearray(B[:J['buffers'][0]['byteLength']]); nacc0 = len(J['accessors']); nview0 = len(J['bufferViews'])
mi, pr = glbio.mesh(J, B, 'head'); names = J['meshes'][mi]['extras']['targetNames']; want = a.shapes.split(','); assert all(n in names for n in want) and all(set(t) == {'POSITION'} for t in pr['targets'])
P0 = np.asarray(glbio.acc(J, B, pr['attributes']['POSITION']), float); N0 = np.asarray(glbio.acc(J, B, pr['attributes']['NORMAL']), float); T = np.asarray(glbio.acc(J, B, pr['indices'])).astype(int).reshape(-1, 3); assert len(P0) < 65536
tj = json.load(open(a.json)); assert tj['sha256'] == sha(a.glb), '--json is not of --glb'; own = tj['fit']['linings']['trianglesThatOwnTexels']; TS = T[:own]
skin = np.zeros(len(P0), bool); skin[TS.ravel()] = True; skin &= np.linalg.norm(N0, axis=1) > 1e-6
N0 /= np.maximum(np.linalg.norm(N0, axis=1, keepdims=True), 1e-12); n0 = glbedit.normals(P0, TS); x0, y0, x1, y1 = [float(v) for v in a.box.split(',')]; mm = P0 * 1000
inbox = (mm[:, 0] >= x0) & (mm[:, 0] <= x1) & (mm[:, 1] >= y0) & (mm[:, 1] <= y1)
ang = lambda u, v: np.degrees(np.arccos(np.clip((u * v).sum(1), -1, 1)))
def wanted_under(P1):
    n1 = glbedit.normals(P1, TS); ax = np.cross(n0, n1); s_ = np.linalg.norm(ax, axis=1, keepdims=True); c_ = (n0 * n1).sum(1, keepdims=True); kx = ax / np.maximum(s_, 1e-12)
    w = N0 * c_ + np.cross(kx, N0) * s_ + kx * (kx * N0).sum(1, keepdims=True) * (1 - c_)
    return np.where(s_ < 1e-9, N0, w), n1
def view(data, align):
    B.extend(b'\x00' * ((-len(B)) % align)); J['bufferViews'].append(dict(buffer=0, byteOffset=len(B), byteLength=len(data))); B.extend(data); return len(J['bufferViews']) - 1
def row_acc(idx, val):
    J['accessors'].append(dict(componentType=5126, count=len(P0), type='VEC3', sparse=dict(count=int(len(idx)), indices=dict(bufferView=view(idx.astype('<u2').tobytes(), 2), componentType=5123), values=dict(bufferView=view(val.astype('<f4').tobytes(), 4))))); return len(J['accessors']) - 1
wrote = {}; rep = []
for nm in want:
    d = np.asarray(glbio.acc(J, B, pr['targets'][names.index(nm)]['POSITION']), float); ws, ns = wanted_under(P0 + d)
    keep = skin & (np.linalg.norm(d, axis=1) > 1e-9) & (ang(n0, ns) > a.turn_deg) & inbox; idx = np.nonzero(keep)[0]; val = (ws - N0)[idx].astype('<f4')
    rep.append(dict(shape=nm, rowsHeld=int(len(idx)), bytesOfItsIndicesAndValues=int(len(idx)) * 14, greatestTurnOfARowDeg=round(float(ang(n0, ns)[idx].max()), 1) if len(idx) else None))
    if len(idx): wrote[nm] = (idx, val); pr['targets'][names.index(nm)]['NORMAL'] = row_acc(idx, val)
empty = row_acc(np.zeros(1, int), np.zeros((1, 3)))
for t in pr['targets']:
    if 'NORMAL' not in t: t['NORMAL'] = empty
os.makedirs(os.path.dirname(o), exist_ok=True); glbio.save(a.out, J, B)
J2, B2 = glbio.load(a.out); Jo, Bo = glbio.load(a.glb); mi2, pr2 = glbio.mesh(J2, B2, 'head'); same = all(np.array_equal(glbio.acc(Jo, Bo, i), glbio.acc(J2, B2, i)) for i in range(nacc0))
po = glbio.mesh(Jo, Bo, 'head')[1]; eq = lambda x, y: bool(np.array_equal(glbio.acc(Jo, Bo, x), glbio.acc(J2, B2, y)))
back = True
for k, t in enumerate(pr2['targets']):
    v = np.asarray(glbio.acc(J2, B2, t['NORMAL'])); exp = np.zeros((len(P0), 3), np.float32)
    if names[k] in wrote: exp[wrote[names[k]][0]] = wrote[names[k]][1]
    back = back and v.dtype == np.float32 and np.array_equal(v, exp)
root = subprocess.run(['git', 'rev-parse', '--show-toplevel'], capture_output=True, text=True, cwd=os.path.dirname(os.path.abspath(__file__))).stdout.strip()
ck = dict(commit=subprocess.run(['git', '-C', root, 'rev-parse', 'HEAD'], capture_output=True, text=True).stdout.strip(), filesThatDifferFromTheCommit=len(subprocess.run(['git', '-C', root, 'status', '--short'], capture_output=True, text=True).stdout.splitlines())) if root else None
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/' + os.path.basename(__file__), toolSha256=sha(os.path.abspath(__file__)), firstLine='A SCRATCH FILE, NOT FITTED, on B6609 (3): it is a head file of record nowhere; it calls nothing MET',
           read=dict(file=os.path.basename(a.glb), sha256=sha(a.glb), bytes=os.path.getsize(a.glb)), written=dict(file=o, sha256=sha(a.out), bytes=os.path.getsize(a.out)), bytesAdded=os.path.getsize(a.out) - os.path.getsize(a.glb),
           underTenMillionBytesBy=10000000 - os.path.getsize(a.out), turnOverDeg=a.turn_deg, boxMm=[x0, y0, x1, y1], headsDraw=dict(points=len(P0), shapes=len(names), skinTriangles=int(own), skinPoints=int(skin.sum())), json=dict(file=os.path.basename(a.json), sha256=sha(a.json)),
           shapes=rep, rowsInAll=int(sum(r['rowsHeld'] for r in rep)), bytesOfAllRows=int(sum(r['rowsHeld'] for r in rep)) * 14, shapesPointingAtTheOneEmptyRow=len(names) - len(wrote), accessorsAdded=len(J['accessors']) - nacc0, bufferViewsAdded=len(J['bufferViews']) - nview0,
           extensionsUsed=J.get('extensionsUsed'), extensionsRequired=J.get('extensionsRequired'),
           readBack=dict(everyAccessorTheFileHadReadsTheSame=bool(same), headsPointsEqual=eq(po['attributes']['POSITION'], pr2['attributes']['POSITION']), headsRestNormalsEqual=eq(po['attributes']['NORMAL'], pr2['attributes']['NORMAL']),
                         everyShapesPositionEqual=all(eq(x['POSITION'], y['POSITION']) for x, y in zip(po['targets'], pr2['targets'])), everyShapesNormalReadsAsWritten=bool(back), shapesWithANormal=int(sum('NORMAL' in t for t in pr2['targets']))), checkout=ck)
json.dump(out, open(a.report, 'w'), indent=1); print(out['firstLine']); print(json.dumps({k: out[k] for k in ('read', 'written', 'bytesAdded', 'underTenMillionBytesBy', 'rowsInAll', 'bytesOfAllRows', 'accessorsAdded', 'bufferViewsAdded', 'readBack')}))
