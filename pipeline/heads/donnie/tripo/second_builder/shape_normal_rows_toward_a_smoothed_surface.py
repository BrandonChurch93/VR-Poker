#!/usr/bin/env python3
"""shape_normal_rows_toward_a_smoothed_surface.py: writes a TRIAL head file (never a head file of the tree): NORMAL rows for ONE
shape, for the points round a pale line alone, that carry each point's normal to the normal of the SMOOTHED surface as the
shape lays it. The rest skin's normals are not changed (B4600); no point is moved.

    python3 -B second_builder/shape_normal_rows_toward_a_smoothed_surface.py --glb HEAD.glb --json TIER.json --shape mouthSmileLeft
            --lines L.json --trace T.json [--full-mm 2] [--none-mm 5] [--smooth-mm 4] --out OUT.glb --report r.json

WHY: the pale line's row (shapes.test.mjs, red on rough) reads px lit apart from their neighbours; by print the skin there is
FOLDED at rest (corner_fold_at_the_hold.py: on rough 14 of 126 edges fold by more than 60 deg at rest), the points' rest normals
stand apart from their neighbours', and the surface's own normal under the face is folded too (trial z2 read redder).
WHERE: the CENTRES are the rest places of the three points of the triangle under each line px of --lines (the px on the skin
with both neighbours across on the skin; --trace is the trace --lines read, of the fitted file of --glb). A skin point of --glb
gets a row if it lies within --none-mm of a centre at rest; its SHARE is 1 within --full-mm and falls to 0 at --none-mm
(3t^2 - 2t^3).
A ROW (what the page adds to the rest normal at weight 1): share x (S - the file's own rest normal), S = the smoothed surface's
normal at the point with the shape at weight 1: the sum of area x flat normal of the SKIN triangles (the first
fit.linings.trianglesThatOwnTexels of --json) whose middle lies within --smooth-mm of the point or that use the point's place, taken twice: all of them, then
only those that face the first sum's way (a triangle folded under is left out), made one long. Written as 32-bit floats in one
sparse accessor; every other shape of the draw points at ONE shared accessor of one row of zeros. No extension is added.
THE REPORT: the centres, the rows, the angle from the rest normal to S (median, greatest), and over the pairs of row points
that share a skin triangle's edge the angle between the two points' normals: as the file holds them at rest, and as the page
has them with the shape at 0.75 and at 1 (rest normal + weight x row, made one long): median and greatest; the bytes; and a
check read back: every accessor --glb had reads the same, the row reads as written. numpy, scipy and this folder's glbio.py
(one folder up).
"""
import argparse, hashlib, json, os, subprocess, sys
import numpy as np
from scipy.spatial import cKDTree
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--json', required=True); ap.add_argument('--shape', required=True); ap.add_argument('--lines', required=True); ap.add_argument('--trace', required=True)
ap.add_argument('--full-mm', type=float, default=2.0); ap.add_argument('--none-mm', type=float, default=5.0); ap.add_argument('--smooth-mm', type=float, default=4.0); ap.add_argument('--out', required=True); ap.add_argument('--report', required=True); a = ap.parse_args()
assert os.path.abspath(a.glb) != os.path.abspath(a.out) and '/references/approved/' not in os.path.abspath(a.out)
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); J, B = glbio.load(a.glb); B = bytearray(B[:J['buffers'][0]['byteLength']]); nacc0 = len(J['accessors']); nview0 = len(J['bufferViews'])
mi, pr = glbio.mesh(J, B, 'head'); names = J['meshes'][mi]['extras']['targetNames']; assert a.shape in names and all('NORMAL' not in t for t in pr['targets'])
P = np.asarray(glbio.acc(J, B, pr['attributes']['POSITION']), float); N = np.asarray(glbio.acc(J, B, pr['attributes']['NORMAL']), float); I = np.asarray(glbio.acc(J, B, pr['indices'])).astype(int).reshape(-1, 3); assert len(P) < 65536
tj = json.load(open(a.json)); assert tj['sha256'] == sha(a.glb), '--json is not of --glb'; own = tj['fit']['linings']['trianglesThatOwnTexels']; TS = I[:own]; skin = np.zeros(len(P), bool); skin[TS.ravel()] = True; skin &= np.linalg.norm(N, axis=1) > 1e-6
L = json.load(open(a.lines)); T = json.load(open(a.trace)); assert L['trace']['head']['sha256'] == T['head']['sha256'], '--lines did not read --trace'
at = {tuple(p['at']): p.get('drawnByThatRule') or {} for p in T['px']}; C = []
for r in L['rows']:
    if r['kind'] == "the head's skin" and all(n == "the head's skin" for n in r['neighbours']): C += at[tuple(r['px'])]['pointsAtRestMm']
C = np.unique(np.array(C, float), axis=0); assert len(C), 'no centre'
dist = cKDTree(C).query(P * 1000)[0]; t = np.clip((a.none_mm - dist) / (a.none_mm - a.full_mm), 0, 1); share = t * t * (3 - 2 * t); idx = np.nonzero(skin & (share > 0))[0]; assert len(idx), 'no point round the centres'
D = np.asarray(glbio.acc(J, B, pr['targets'][names.index(a.shape)]['POSITION']), float); Q = P + D
fn = np.cross(Q[TS[:, 1]] - Q[TS[:, 0]], Q[TS[:, 2]] - Q[TS[:, 0]]); mid = Q[TS].mean(1) * 1000; tree = cKDTree(mid); unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-20)
_, place = np.unique(np.round(P, 7), axis=0, return_inverse=True); place = place.reshape(-1); ring = {}
for ti, tr in enumerate(TS):
    for v in tr: ring.setdefault(int(place[v]), []).append(ti)
S = np.zeros((len(idx), 3)); used = []
for k, i in enumerate(idx):
    ts = sorted(set(tree.query_ball_point(Q[i] * 1000, a.smooth_mm)) | set(ring[int(place[i])])); assert ts, 'no triangle round a point'
    f = fn[ts]; n1 = unit(f.sum(0)); keep = f @ n1 > 0; S[k] = unit(f[keep].sum(0)); used.append(int(keep.sum()))
row = (share[idx][:, None] * (S - N[idx])).astype('<f4'); ang = lambda u, v: np.degrees(np.arccos(np.clip((unit(u) * unit(v)).sum(-1), -1, 1)))
def view(data, align):
    B.extend(b'\x00' * ((-len(B)) % align)); J['bufferViews'].append(dict(buffer=0, byteOffset=len(B), byteLength=len(data))); B.extend(data); return len(J['bufferViews']) - 1
def row_acc(ix, val):
    J['accessors'].append(dict(componentType=5126, count=len(P), type='VEC3', sparse=dict(count=int(len(ix)), indices=dict(bufferView=view(ix.astype('<u2').tobytes(), 2), componentType=5123), values=dict(bufferView=view(val.astype('<f4').tobytes(), 4))))); return len(J['accessors']) - 1
pr['targets'][names.index(a.shape)]['NORMAL'] = row_acc(idx, row); empty = row_acc(np.zeros(1, int), np.zeros((1, 3)))
for tg in pr['targets']:
    if 'NORMAL' not in tg: tg['NORMAL'] = empty
glbio.save(a.out, J, B)
inr = np.zeros(len(P), bool); inr[idx] = True; rep_of = {}
for i in idx: rep_of.setdefault(int(place[i]), int(i))
pairs = set()
for tr in TS:
    for k in range(3):
        u, v = int(tr[k]), int(tr[(k + 1) % 3])
        if inr[u] and inr[v] and place[u] != place[v]: pairs.add(tuple(sorted((rep_of[int(place[u])], rep_of[int(place[v])]))))
pairs = np.array(sorted(pairs)); full = np.zeros((len(P), 3)); full[idx] = row
def between(w):
    M = N + w * full; g = ang(M[pairs[:, 0]], M[pairs[:, 1]]); return dict(medianDeg=round(float(np.median(g)), 1), greatestDeg=round(float(g.max()), 1), over10Deg=int((g > 10).sum()))
toS = ang(N[idx], S)
J2, B2 = glbio.load(a.out); Jo, Bo = glbio.load(a.glb); pr2 = glbio.mesh(J2, B2, 'head')[1]; same = all(np.array_equal(glbio.acc(Jo, Bo, i), glbio.acc(J2, B2, i)) for i in range(nacc0)); back = True
for k, tg in enumerate(pr2['targets']):
    v = np.asarray(glbio.acc(J2, B2, tg['NORMAL'])); exp = np.zeros((len(P), 3), np.float32)
    if names[k] == a.shape: exp[idx] = row
    back = back and v.dtype == np.float32 and np.array_equal(v, exp)
root = subprocess.run(['git', 'rev-parse', '--show-toplevel'], capture_output=True, text=True, cwd=os.path.dirname(os.path.abspath(__file__))).stdout.strip()
ck = dict(commit=subprocess.run(['git', '-C', root, 'rev-parse', 'HEAD'], capture_output=True, text=True).stdout.strip(), filesThatDifferFromTheCommit=len(subprocess.run(['git', '-C', root, 'status', '--short'], capture_output=True, text=True).stdout.splitlines())) if root else None
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/shape_normal_rows_toward_a_smoothed_surface.py', toolSha256=sha(os.path.abspath(__file__)), how=__doc__.split('\n\n', 2)[2].strip(), read=dict(file=os.path.basename(a.glb), sha256=sha(a.glb), bytes=os.path.getsize(a.glb)),
           json=dict(file=os.path.basename(a.json), sha256=sha(a.json)), lines=dict(file=os.path.basename(a.lines), sha256=sha(a.lines)), trace=dict(file=os.path.basename(a.trace), sha256=sha(a.trace), head=T['head']['sha256'], still=T['still']['sha256']),
           written=dict(file=os.path.basename(a.out), sha256=sha(a.out), bytes=os.path.getsize(a.out)), bytesAdded=os.path.getsize(a.out) - os.path.getsize(a.glb), shape=a.shape, fullMm=a.full_mm, noneMm=a.none_mm, smoothMm=a.smooth_mm,
           centres=int(len(C)), centresBoxMm=[np.round(C.min(0), 1).tolist(), np.round(C.max(0), 1).tolist()], rows=int(len(idx)), rowsAtFullShare=int((share[idx] >= 1).sum()), skinTrianglesInASmoothing=dict(least=int(min(used)), median=float(np.median(used))),
           restNormalToTheSmoothedSurfacesDeg=dict(median=round(float(np.median(toS)), 1), greatest=round(float(toS.max()), 1)), pairsOfRowPointsOnAnEdge=int(len(pairs)),
           angleBetweenTwoRowPointsNormals=dict(atRestAsTheFileHoldsThem=between(0.0), withTheShapeAt0_75=between(0.75), withTheShapeAt1=between(1.0)), otherShapesPointingAtTheOneEmptyRow=len(names) - 1,
           accessorsAdded=len(J['accessors']) - nacc0, bufferViewsAdded=len(J['bufferViews']) - nview0, extensionsRequired=J.get('extensionsRequired', []), readBack=dict(everyAccessorTheFileHadReadsTheSame=bool(same), everyShapesNormalReadsAsWritten=bool(back)), checkout=ck)
json.dump(out, open(a.report, 'w'), indent=1, allow_nan=False)
print(out['written']['sha256'][:8], out['written']['bytes'], 'B, added', out['bytesAdded'], '| centres', out['centres'], out['centresBoxMm'], 'rows', out['rows'], 'full', out['rowsAtFullShare'], 'tris', out['skinTrianglesInASmoothing'], '| to S', out['restNormalToTheSmoothedSurfacesDeg'], '| pairs', out['pairsOfRowPointsOnAnEdge'], out['angleBetweenTwoRowPointsNormals'], out['readBack'])
