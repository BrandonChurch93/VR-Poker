#!/usr/bin/env python3
"""line_islands_rows_take_their_twins_paint_coordinates.py: a TRIAL tool (B4732, trial e1; it lands nothing and writes no
named file). In a head file it writes the PAINT COORDINATES (TEXCOORD_0) of the point rows of some line islands, and nothing
else: no point is moved, no row is added or taken out, no triangle's rows change, no paint is changed, no shape's row is
written. So no row falls out of use and the fit meets the same points.

    python3 -B second_builder/line_islands_rows_take_their_twins_paint_coordinates.py --glb ROUGH.glb --json ROUGH.json
            --out /dev/shm/t/K.rough.glb --triangle 3959[,...] [--across 1.5] [--at 38.0,-90.6,16.2] [--report r.json]

THE SKIN, AN ISLAND, A LINE ISLAND: as paint_line_islands_at_a_place.py says them (islands of the paint coordinates by shared
rows; a line island is under --across texels on its shorter side). THE ISLANDS TAKEN: those of the --triangle rows, whole
(a row of an island is shared by its triangles, so one triangle cannot take other coordinates alone without a new row).
A row's TWIN: the one skin row of an island that is not a line island at the same place (within 0.001 mm). An island is
changed only if each of its rows has exactly one twin and the twin moves as the row in every shape (within 0.000001 mm);
then each row takes its twin's paint coordinates.
THE REPORT: each island's triangles and rows, each row's twin, mm from --at; each triangle's texels long and wide and the
paint's Lum at ten steps from its sharpest point to the far edge's middle, before and after; what else in the file differs.
numpy, PIL, glbio.py, glbedit.py (one folder up).
"""
import argparse, copy, hashlib, io, json, os, sys
import numpy as np
from PIL import Image
sys.dont_write_bytecode = True; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); import glbio, glbedit
ap = argparse.ArgumentParser()
for k in ('glb', 'json', 'out', 'triangle'): ap.add_argument('--' + k, required=True)
ap.add_argument('--at', default='38.0,-90.6,16.2'); ap.add_argument('--across', type=float, default=1.5); ap.add_argument('--report', default=''); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); at = np.array(a.at.split(','), float); r2 = lambda v: round(float(v), 2); assert '/dev/shm/' in os.path.abspath(a.out) or os.path.abspath(a.out).startswith('/tmp/'), 'a trial file is written outside the tree'
tj = json.load(open(a.json)); assert tj['sha256'] == sha(a.glb), '--json is not of --glb'; n = tj['fit']['linings']['trianglesThatOwnTexels']
J, B = glbio.load(a.glb); J0 = copy.deepcopy(J); B0 = bytes(B); B = bytearray(B); mi, pr = glbio.mesh(J, B, 'head'); A = pr['attributes']; P = np.asarray(glbio.acc(J, B, A['POSITION'])).astype(float) * 1000; U0 = np.asarray(glbio.acc(J, B, A['TEXCOORD_0'])); T = np.asarray(glbio.acc(J, B, pr['indices'])).astype(int).reshape(-1, 3)[:n]
im = J['images'][J['textures'][J['materials'][pr['material']]['pbrMetallicRoughness']['baseColorTexture']['index']]['source']]; img = Image.open(io.BytesIO(glbedit._views(J, bytes(B))[im['bufferView']])).convert('RGB'); W, H = img.size; px = np.asarray(img).astype(float); WH = np.array([W, H]); UV = U0.astype(float) * WH
D = [np.asarray(glbio.acc(J, B, t['POSITION'])).astype(float) * 1000 for t in pr.get('targets', [])]; par = np.arange(len(P))
def f(x):
    while par[x] != x: par[x] = par[par[x]]; x = par[x]
    return x
for t in T: r = f(t[0]); par[f(t[1])] = r; par[f(t[2])] = r
ids, inv = np.unique(np.array([f(t[0]) for t in T]), return_inverse=True); box = np.zeros((len(ids), 2))
for i in range(len(ids)): uu = UV[np.unique(T[inv == i])]; box[i] = np.sort(uu.max(0) - uu.min(0))
tl = (box[:, 0] < a.across)[inv]; _, pl = np.unique(np.round(P / 1e-3).astype(np.int64), axis=0, return_inverse=True); pl = pl.reshape(-1); rowLine = np.zeros(len(P), bool); rowLine[np.unique(T[tl])] = True; skinRow = np.zeros(len(P), bool); skinRow[np.unique(T)] = True; wide = skinRow & ~rowLine
lum = lambda c: 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
def look(uv):
    e = [np.linalg.norm(uv[k] - uv[(k + 1) % 3]) for k in range(3)]; k = int(np.argmin(e)); tip = uv[(k + 2) % 3]; far = (uv[k] + uv[(k + 1) % 3]) / 2; d1 = uv[1] - uv[0]; d2 = uv[2] - uv[0]
    return r2(max(e)), r2(abs(d1[0] * d2[1] - d1[1] * d2[0]) / max(max(e), 1e-9)), [round(float(lum(px[int(np.clip(np.floor(q[1]), 0, H - 1)), int(np.clip(np.floor(q[0]), 0, W - 1))]))) for q in (tip * (1 - s) + far * s for s in np.linspace(0.05, 0.95, 10))]
U = U0.copy(); asked = [int(x) for x in a.triangle.split(',') if x]; assert all(t < n and tl[t] for t in asked), 'a --triangle is not a skin triangle of a line island'; islands = []
for i in sorted({int(inv[t]) for t in asked}):
    ts = np.nonzero(inv == i)[0]; rows = np.unique(T[ts]); tw = {int(r): [int(q) for q in np.nonzero(wide & (pl == pl[r]))[0]] for r in rows}
    ok = all(len(v) == 1 for v in tw.values()) and all(max([float(np.abs(d[r] - d[v[0]]).max()) for d in D] + [float(np.abs(P[r] - P[v[0]]).max())]) <= 1e-6 for r, v in tw.items() if len(v) == 1)
    rec = dict(triangles=[int(t) for t in ts], changed=bool(ok), rows=[dict(row=int(r), twins=tw[int(r)], mmFromThePlace=r2(np.linalg.norm(P[r] - at)), texelBefore=[r2(x) for x in UV[r]], texelAfter=[r2(x) for x in UV[tw[int(r)][0]]] if ok else None) for r in rows], before=[dict(zip(('triangleRow', 'texelsLong', 'texelsWide', 'paintLum'), (int(t),) + look(UV[T[t]]))) for t in ts], mmOfTheTrianglesMiddlesFromThePlace=[r2(np.linalg.norm(P[T[t]].mean(0) - at)) for t in ts])
    if ok:
        for r in rows: U[r] = U0[tw[int(r)][0]]
        rec['after'] = [dict(zip(('triangleRow', 'texelsLong', 'texelsWide', 'paintLum'), (int(t),) + look(U[T[t]].astype(float) * WH))) for t in ts]
    islands.append(rec)
glbio.put(J, B, A['TEXCOORD_0'], U.astype(U0.dtype)); glbio.save(a.out, J, bytes(B)); J2, B2 = glbio.load(a.out); mi2, pr2 = glbio.mesh(J2, B2, 'head'); U2 = np.asarray(glbio.acc(J2, B2, pr2['attributes']['TEXCOORD_0']))
differ = [i for i in range(len(J0['accessors'])) if not np.array_equal(np.asarray(glbio.acc(J0, B0, i)), np.asarray(glbio.acc(J2, B2, i)))]; v0 = glbedit._views(J0, B0); v2 = glbedit._views(J2, bytes(B2))
rep = dict(tool='pipeline/heads/donnie/tripo/second_builder/line_islands_rows_take_their_twins_paint_coordinates.py', toolSha256=sha(os.path.abspath(__file__)), how=__doc__.split('\n\n', 2)[2].strip(), landed=False, of=dict(file=os.path.basename(a.glb), sha256=sha(a.glb), bytes=os.path.getsize(a.glb)), out=dict(file=os.path.basename(a.out), sha256=sha(a.out), bytes=os.path.getsize(a.out)), atMm=at.tolist(), acrossTexels=a.across, asked=asked, islands=islands,
           paintCoordinateRowsWritten=int((U2 != U0).any(1).sum()), pointsMoved=0, rowsAdded=0, trianglesWhoseRowsChange=0, whatElseDiffers=dict(accessorsThatDiffer=differ, thePaintCoordinatesAccessor=A['TEXCOORD_0'], imagesThatDiffer=[x.get('name') for x in J0['images'] if v0[x['bufferView']] != v2[x['bufferView']]], points=[int(len(P)), int(J2['accessors'][pr2['attributes']['POSITION']]['count'])]))
if a.report: json.dump(rep, open(a.report, 'w'), indent=1, allow_nan=False)
for x in islands:
    print('island of triangles', x['triangles'], 'changed', x['changed'], 'middles mm from the place', x['mmOfTheTrianglesMiddlesFromThePlace']); [print('   row', r['row'], 'twin', r['twins'], 'mm', r['mmFromThePlace'], r['texelBefore'], '>', r['texelAfter']) for r in x['rows']]; [print('   ', b['triangleRow'], 'texels', b['texelsLong'], b['texelsWide'], '>', c['texelsLong'], c['texelsWide'], '| paint', b['paintLum'], '>', c['paintLum']) for b, c in zip(x['before'], x.get('after', x['before']))]
print({k: rep[k] for k in ('paintCoordinateRowsWritten', 'whatElseDiffers')}, rep['out']['sha256'][:8], rep['out']['bytes'])
