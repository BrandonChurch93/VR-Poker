#!/usr/bin/env python3
"""shape_normal_rows_signed_bytes.py: a WRITER of a TRIAL file (B4600, B4605): NORMAL rows for named shapes of the head's draw,
as sparse signed bytes. It writes a NEW file (--out); the file read is not touched.

    python3 -B second_builder/shape_normal_rows_signed_bytes.py --glb IN.glb --out OUT.glb --shapes mouthSmileLeft,mouthSmileRight --json TIER.json [--turn-deg 5] --report r.json

WHAT IT WRITES into the copy: for each named shape a NORMAL entry in that shape's target: one sparse accessor (BYTE, normalized,
VEC3, the draw's count of points; no bufferView under it, so every row not held is 0) holding the rows whose normal the shape
turns by MORE than --turn-deg at weight 1; every other shape of the draw gets a NORMAL entry that points at ONE shared accessor
of one row of zeros (glTF wants the same entries in every target of a draw, and three's GLTFLoader gives a shape with no NORMAL
the draw's own normal as its row once any shape has one). "KHR_mesh_quantization" is added to extensionsUsed and
extensionsRequired (signed-byte normals need it). The new bytes are added after the file's own. NOTHING ELSE changes: no point,
no rest NORMAL, no POSITION of a shape, no picture, no other draw.
A ROW'S NUMBER (what the page adds to the rest normal at weight 1): the file's own normal at rest, turned by the smallest turn
that takes the surface's normal at rest onto the surface's normal with that one shape at weight 1, less the file's own normal.
The surface's normal is worked as normals_into_shapes.py and shape_normals.py work it (glbedit.normals: each SKIN triangle's
flat normal times its area, summed at every point that stands at the same place; the skin triangles are the first
fit.linings.trianglesThatOwnTexels of --json, which must name --glb's sha256: the linings folded into the mouth are left out).
A row is held for a point a skin triangle uses, whose own normal in the file is not 0 long, that the shape moves, and whose
surface the shape turns by more than --turn-deg (normals_into_shapes.py's rule for a row). A signed byte holds -1 to 1: a row with a part beyond that is made shorter along
its own line until its greatest part is 1 (counted as rowsMadeShorter); each part is then rounded to 1/127.
THE REPORT: per shape the rows held, the rows made shorter, the greatest and mean angle between the normal the bytes give at
weight 1 (made one long) and the normal wanted; the accessors and bufferViews added; the bytes of both files and the bytes
added; and a check read back from the written file: every accessor the file had reads the same bytes, the head's points, rest
normals and every shape's POSITION are equal, and each shape's NORMAL read back equals what was written. numpy and this
folder's glbio.py (one folder up)."""
import argparse, hashlib, json, os, subprocess, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); import glbio, glbedit
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--out', required=True); ap.add_argument('--shapes', required=True); ap.add_argument('--json', required=True); ap.add_argument('--turn-deg', type=float, default=5.0); ap.add_argument('--report', required=True); a = ap.parse_args()
assert os.path.abspath(a.glb) != os.path.abspath(a.out) and '/references/approved/' not in os.path.abspath(a.out)
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); J, B = glbio.load(a.glb); B = bytearray(B[:J['buffers'][0]['byteLength']]); nacc0 = len(J['accessors']); nview0 = len(J['bufferViews'])
mi, pr = glbio.mesh(J, B, 'head'); names = J['meshes'][mi]['extras']['targetNames']; want = a.shapes.split(','); assert all(n in names for n in want) and all('NORMAL' not in t for t in pr['targets'])
P = np.asarray(glbio.acc(J, B, pr['attributes']['POSITION']), float); N = np.asarray(glbio.acc(J, B, pr['attributes']['NORMAL']), float); I = np.asarray(glbio.acc(J, B, pr['indices'])).astype(int).reshape(-1, 3); assert len(P) < 65536
tj = json.load(open(a.json)); assert tj['sha256'] == sha(a.glb), '--json is not of --glb'; own = tj['fit']['linings']['trianglesThatOwnTexels']; TS = I[:own]; skin = np.zeros(len(P), bool); skin[TS.ravel()] = True; skin &= np.linalg.norm(N, axis=1) > 1e-6
normals = lambda Q: glbedit.normals(Q, TS)
def turned(v, n0, n1):
    """v turned by the smallest turn that takes n0 onto n1 (row by row)"""
    ax = np.cross(n0, n1); s = np.linalg.norm(ax, axis=1, keepdims=True); c = (n0 * n1).sum(1, keepdims=True); k = ax / np.maximum(s, 1e-20)
    return v * c + np.cross(k, v) * s + k * (k * v).sum(1, keepdims=True) * (1 - c)
def view(data, align):
    B.extend(b'\x00' * ((-len(B)) % align)); J['bufferViews'].append(dict(buffer=0, byteOffset=len(B), byteLength=len(data))); B.extend(data); return len(J['bufferViews']) - 1
def row_acc(idx, val):
    J['accessors'].append(dict(componentType=5120, normalized=True, count=len(P), type='VEC3', sparse=dict(count=int(len(idx)), indices=dict(bufferView=view(idx.astype('<u2').tobytes(), 2), componentType=5123), values=dict(bufferView=view(val.astype('i1').tobytes(), 1))))); return len(J['accessors']) - 1
unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=1, keepdims=True), 1e-20); N0 = normals(P); wrote = {}; rep = []
for nm in want:
    D = np.asarray(glbio.acc(J, B, pr['targets'][names.index(nm)]['POSITION']), float); N1 = normals(P + D); ang = np.degrees(np.arccos(np.clip((N0 * N1).sum(1), -1, 1))); idx = np.nonzero(skin & (np.linalg.norm(D, axis=1) > 0) & (ang > a.turn_deg) & (np.linalg.norm(np.cross(N0, N1), axis=1) > 1e-9))[0]
    wantN = turned(N[idx], N0[idx], N1[idx]); d = wantN - N[idx]; big = np.abs(d).max(1); short = big > 1.0; d[short] /= big[short][:, None]; q = np.clip(np.round(d * 127.0), -127, 127).astype(np.int8)
    got = unit(N[idx] + q.astype(float) / 127.0); off = np.degrees(np.arccos(np.clip((got * unit(wantN)).sum(1), -1, 1))); wrote[nm] = (idx, q)
    pr['targets'][names.index(nm)]['NORMAL'] = row_acc(idx, q)
    rep.append(dict(shape=nm, rowsHeld=int(len(idx)), rowsMadeShorter=int(short.sum()), greatestTurnDeg=round(float(ang.max()), 1), bytesOfItsIndicesAndValues=int(len(idx)) * 5,
                    normalTheBytesGiveFromTheNormalWantedDeg=dict(greatest=round(float(off.max()), 2), mean=round(float(off.mean()), 3), ofTheRowsNotMadeShorterGreatest=round(float(off[~short].max()), 2) if (~short).any() else None)))
empty = row_acc(np.zeros(1, int), np.zeros((1, 3)))
for k, t in enumerate(pr['targets']):
    if 'NORMAL' not in t: t['NORMAL'] = empty
for key in ('extensionsUsed', 'extensionsRequired'):
    J[key] = sorted(set(J.get(key, [])) | {'KHR_mesh_quantization'})
glbio.save(a.out, J, B)
J2, B2 = glbio.load(a.out); Jo, Bo = glbio.load(a.glb); mi2, pr2 = glbio.mesh(J2, B2, 'head'); same = all(np.array_equal(glbio.acc(Jo, Bo, i), glbio.acc(J2, B2, i)) for i in range(nacc0))
po = glbio.mesh(Jo, Bo, 'head')[1]; eq = lambda x, y: bool(np.array_equal(glbio.acc(Jo, Bo, x), glbio.acc(J2, B2, y)))
back = True
for k, t in enumerate(pr2['targets']):
    v = np.asarray(glbio.acc(J2, B2, t['NORMAL'])); exp = np.zeros((len(P), 3), np.int8)
    if names[k] in wrote: exp[wrote[names[k]][0]] = wrote[names[k]][1]
    back = back and v.dtype == np.int8 and np.array_equal(v, exp)
root = subprocess.run(['git', 'rev-parse', '--show-toplevel'], capture_output=True, text=True, cwd=os.path.dirname(os.path.abspath(__file__))).stdout.strip()
ck = dict(commit=subprocess.run(['git', '-C', root, 'rev-parse', 'HEAD'], capture_output=True, text=True).stdout.strip(), filesThatDifferFromTheCommit=len(subprocess.run(['git', '-C', root, 'status', '--short'], capture_output=True, text=True).stdout.splitlines())) if root else None
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/shape_normal_rows_signed_bytes.py', toolSha256=sha(os.path.abspath(__file__)), how=__doc__.split('\n\n', 2)[2], read=dict(file=os.path.basename(a.glb), sha256=sha(a.glb), bytes=os.path.getsize(a.glb)),
           written=dict(file=os.path.basename(a.out), sha256=sha(a.out), bytes=os.path.getsize(a.out)), bytesAdded=os.path.getsize(a.out) - os.path.getsize(a.glb), turnOverDeg=a.turn_deg, headsDraw=dict(points=len(P), shapes=len(names), skinTriangles=int(own), skinPoints=int(skin.sum())), json=dict(file=os.path.basename(a.json), sha256=sha(a.json)),
           shapes=rep, otherShapesPointingAtTheOneEmptyRow=len(names) - len(want), accessorsAdded=len(J['accessors']) - nacc0, bufferViewsAdded=len(J['bufferViews']) - nview0, extensionsUsed=J['extensionsUsed'], extensionsRequired=J['extensionsRequired'],
           readBack=dict(everyAccessorTheFileHadReadsTheSame=bool(same), headsPointsEqual=eq(po['attributes']['POSITION'], pr2['attributes']['POSITION']), headsRestNormalsEqual=eq(po['attributes']['NORMAL'], pr2['attributes']['NORMAL']),
                         everyShapesPositionEqual=all(eq(x['POSITION'], y['POSITION']) for x, y in zip(po['targets'], pr2['targets'])), everyShapesNormalReadsAsWritten=bool(back), meshesAndMaterialsJsonEqualButTheHeadsTargets=bool(json.dumps(Jo['materials']) == json.dumps(J2['materials']) and len(Jo['meshes']) == len(J2['meshes']))), checkout=ck)
json.dump(out, open(a.report, 'w'), indent=1); print(json.dumps({k: out[k] for k in ('read', 'written', 'bytesAdded', 'shapes', 'accessorsAdded', 'bufferViewsAdded', 'readBack')}))
