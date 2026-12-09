#!/usr/bin/env python3
"""line_island_triangles_onto_their_neighbours_rows.py: a TRIAL tool (it lands nothing and writes no named file). In a head
file it changes the three point ROWS that some skin triangles are drawn with, and nothing else: no point is moved, no row is
added, taken out or written, no paint is changed, no shape's row is written.

    python3 -B second_builder/line_island_triangles_onto_their_neighbours_rows.py --glb ROUGH.glb --json ROUGH.json
            --out /dev/shm/t/K.rough.glb [--at 38.0,-90.6,16.2] [--within 10] [--across 1.5] [--triangle 3959,...] [--report r.json]

THE SKIN, AN ISLAND, A LINE ISLAND, NEAR: as paint_line_islands_at_a_place.py says them (islands of the paint coordinates by
shared rows; a line island is under --across texels on its shorter side; near = the triangle's middle within --within mm of
--at). THE TRIANGLES TAKEN: the near triangles of line islands (or those of --triangle among them). For each, at each of its
three places (points within 0.001 mm) the rows of islands that are not line islands are the choices; a triangle is changed
only if every place has a choice and every choice stands at the same place and moves alike in every shape (within 0.000001
mm). Of the choices it takes the three rows whose paint triangle has the shortest way round, in the same turn as before.
THE REPORT: each triangle's rows before and after, its texels long and wide before and after, the paint's Lum at ten steps
from its sharpest point to the far edge's middle before and after; the turn between a taken row's rest normal and the old
row's; rows that no triangle draws after; what else in the file differs. numpy, PIL, glbio.py, glbedit.py (one folder up).
"""
import argparse, collections, copy, hashlib, io, itertools, json, os, sys
import numpy as np
from PIL import Image
sys.dont_write_bytecode = True; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); import glbio, glbedit
ap = argparse.ArgumentParser()
for k in ('glb', 'json', 'out'): ap.add_argument('--' + k, required=True)
ap.add_argument('--at', default='38.0,-90.6,16.2'); ap.add_argument('--within', type=float, default=10.0); ap.add_argument('--across', type=float, default=1.5); ap.add_argument('--triangle', default=''); ap.add_argument('--report', default=''); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); at = np.array(a.at.split(','), float); r2 = lambda v: round(float(v), 2); assert '/dev/shm/' in os.path.abspath(a.out) or os.path.abspath(a.out).startswith('/tmp/'), 'a trial file is written outside the tree'
tj = json.load(open(a.json)); assert tj['sha256'] == sha(a.glb), '--json is not of --glb'; n = tj['fit']['linings']['trianglesThatOwnTexels']
J, B = glbio.load(a.glb); J0 = copy.deepcopy(J); B0 = bytes(B); B = bytearray(B); mi, pr = glbio.mesh(J, B, 'head'); A = pr['attributes']; P = np.asarray(glbio.acc(J, B, A['POSITION'])).astype(float) * 1000; N = np.asarray(glbio.acc(J, B, A['NORMAL'])).astype(float); I0 = np.asarray(glbio.acc(J, B, pr['indices'])); I = I0.astype(int).reshape(-1, 3).copy(); T = I[:n]
im = J['images'][J['textures'][J['materials'][pr['material']]['pbrMetallicRoughness']['baseColorTexture']['index']]['source']]; img = Image.open(io.BytesIO(glbedit._views(J, bytes(B))[im['bufferView']])).convert('RGB'); W, H = img.size; px = np.asarray(img).astype(float); UV = np.asarray(glbio.acc(J, B, A['TEXCOORD_0'])).astype(float) * np.array([W, H])
D = [np.asarray(glbio.acc(J, B, t['POSITION'])).astype(float) * 1000 for t in pr.get('targets', [])]; par = np.arange(len(P))
def f(x):
    while par[x] != x: par[x] = par[par[x]]; x = par[x]
    return x
for t in T: r = f(t[0]); par[f(t[1])] = r; par[f(t[2])] = r
ids, inv = np.unique(np.array([f(t[0]) for t in T]), return_inverse=True); box = np.zeros((len(ids), 2))
for i in range(len(ids)): uu = UV[np.unique(T[inv == i])]; box[i] = np.sort(uu.max(0) - uu.min(0))
tl = (box[:, 0] < a.across)[inv]; near = np.linalg.norm(P[T].mean(1) - at, axis=1) <= a.within; _, pl = np.unique(np.round(P / 1e-3).astype(np.int64), axis=0, return_inverse=True); pl = pl.reshape(-1)
rowLine = np.zeros(len(P), bool); rowLine[np.unique(T[tl])] = True; skinRow = np.zeros(len(P), bool); skinRow[np.unique(T)] = True; alt = collections.defaultdict(list)
for r in np.nonzero(skinRow & ~rowLine)[0]: alt[pl[r]].append(int(r))
take = [int(t) for t in np.nonzero(near & tl)[0]]; asked = [int(x) for x in a.triangle.split(',') if x]; assert all(t in take for t in asked), 'a --triangle is not a near triangle of a line island'; take = asked or take
lum = lambda c: 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; way = lambda r: sum(np.linalg.norm(UV[r[k]] - UV[r[(k + 1) % 3]]) for k in range(3))
def paint(r):
    e = [np.linalg.norm(UV[r[k]] - UV[r[(k + 1) % 3]]) for k in range(3)]; k = int(np.argmin(e)); tip = r[(k + 2) % 3]; far = (UV[r[k]] + UV[r[(k + 1) % 3]]) / 2
    return [round(float(lum(px[int(np.clip(np.floor(q[1]), 0, H - 1)), int(np.clip(np.floor(q[0]), 0, W - 1))]))) for q in (UV[tip] * (1 - s) + far * s for s in np.linspace(0.05, 0.95, 10))]
def size(r):
    e = [np.linalg.norm(UV[r[k]] - UV[r[(k + 1) % 3]]) for k in range(3)]; d1 = UV[r[1]] - UV[r[0]]; d2 = UV[r[2]] - UV[r[0]]; return r2(max(e)), r2(abs(d1[0] * d2[1] - d1[1] * d2[0]) / max(max(e), 1e-9))
ang = lambda u, v: float(np.degrees(np.arccos(np.clip(np.dot(u, v) / max(np.linalg.norm(u) * np.linalg.norm(v), 1e-20), -1, 1)))); rows = []
for t in take:
    old = [int(x) for x in T[t]]; c = [alt[pl[r]] for r in old]; same = all(max([float(np.abs(d[r] - d[q]).max()) for d in D] + [float(np.abs(P[r] - P[q]).max())]) <= 1e-6 for r, qs in zip(old, c) for q in qs)
    if not all(c) or not same: rows.append(dict(triangleRow=t, rowsBefore=old, changed=False, why='a place has no row of a wide island' if not all(c) else 'a choice moves otherwise')); continue
    new = list(min(itertools.product(*c), key=way)); (lb, wb), (la, wa) = size(old), size(new); I[t] = new
    rows.append(dict(triangleRow=t, changed=True, rowsBefore=old, rowsAfter=new, texelsLongBefore=lb, texelsWideBefore=wb, texelsLongAfter=la, texelsWideAfter=wa, paintLumBefore=paint(old), paintLumAfter=paint(new), normalsTurnDeg=[round(ang(N[r], N[q]), 1) for r, q in zip(old, new)]))
glbio.put(J, B, pr['indices'], I.reshape(I0.shape).astype(I0.dtype)); glbio.save(a.out, J, bytes(B)); J2, B2 = glbio.load(a.out); mi2, pr2 = glbio.mesh(J2, B2, 'head'); I2 = np.asarray(glbio.acc(J2, B2, pr2['indices'])).astype(int).reshape(-1, 3)
differ = [i for i in range(len(J0['accessors'])) if not np.array_equal(np.asarray(glbio.acc(J0, B0, i)), np.asarray(glbio.acc(J2, B2, i)))]; v0 = glbedit._views(J0, B0); v2 = glbedit._views(J2, bytes(B2)); used0 = np.unique(I0); used2 = np.unique(I2)
rep = dict(tool='pipeline/heads/donnie/tripo/second_builder/line_island_triangles_onto_their_neighbours_rows.py', toolSha256=sha(os.path.abspath(__file__)), how=__doc__.split('\n\n', 2)[2].strip(), landed=False, of=dict(file=os.path.basename(a.glb), sha256=sha(a.glb), bytes=os.path.getsize(a.glb)), out=dict(file=os.path.basename(a.out), sha256=sha(a.out), bytes=os.path.getsize(a.out)), atMm=at.tolist(), withinMm=a.within, acrossTexels=a.across,
           nearTrianglesOfLineIslands=int((near & tl).sum()), taken=len(take), changed=int(sum(x['changed'] for x in rows)), triangles=rows, trianglesWhoseRowsDiffer=int((I2 != I0.astype(int).reshape(-1, 3)).any(1).sum()), rowsNoTriangleDrawsAfter=[int(x) for x in np.setdiff1d(used0, used2)], pointsMoved=0,
           whatElseDiffers=dict(accessorsThatDiffer=differ, theIndicesAccessor=pr['indices'], imagesThatDiffer=[x.get('name') for x in J0['images'] if v0[x['bufferView']] != v2[x['bufferView']]], points=[int(len(P)), int(J2['accessors'][pr2['attributes']['POSITION']]['count'])], triangles=[int(len(I)), int(len(I2))]))
if a.report: json.dump(rep, open(a.report, 'w'), indent=1, allow_nan=False)
[print({k: x.get(k) for k in ('triangleRow', 'changed', 'rowsBefore', 'rowsAfter', 'texelsLongBefore', 'texelsWideBefore', 'texelsLongAfter', 'texelsWideAfter', 'normalsTurnDeg')}, '\n    paint', x.get('paintLumBefore'), '>', x.get('paintLumAfter')) for x in rows]; print({k: rep[k] for k in ('nearTrianglesOfLineIslands', 'taken', 'changed', 'trianglesWhoseRowsDiffer', 'rowsNoTriangleDrawsAfter', 'whatElseDiffers')}, rep['out']['sha256'][:8], rep['out']['bytes'])
