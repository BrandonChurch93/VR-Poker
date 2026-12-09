#!/usr/bin/env python3
"""paint_line_islands_at_a_place.py: a READER on head files' own points and paint coordinates (a print after trial d1, B4698:
triangle row 3959 draws a 91-texel line of the paint over 9 mm). It draws nothing, changes no file and judges nothing.

    python3 -B second_builder/paint_line_islands_at_a_place.py --head NAME=HEAD.glb,TIER.json [--head ...]
            [--at 38.0,-90.6,16.2] [--within 10] [--across 1.5] [--says "..."] --out r.json

THE SKIN: the first fit.linings.trianglesThatOwnTexels triangles of the head draw (TIER.json must carry HEAD.glb's sha256).
AN ISLAND: skin triangles joined through the point ROWS they share (a row has one paint coordinate). A LINE ISLAND: an island
whose box in the paint (TEXCOORD_0 times the base colour picture's px) is under --across texels on its shorter side. NEAR: a
triangle whose middle lies within --within mm of --at, at rest. For each near triangle of a line island: its rows, its length
in mm and in texels, and for each of its three places (points within 0.001 mm) how many rows of islands that are NOT line
islands stand at that place; whether those rows carry the same place, and the same move in every shape, as the triangle's own
rows (the greatest difference in mm over all shapes). numpy, PIL, glbio.py, glbedit.py (one folder up).
"""
import argparse, collections, hashlib, io, json, os, sys
import numpy as np
from PIL import Image
sys.dont_write_bytecode = True; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); import glbio, glbedit
ap = argparse.ArgumentParser(); ap.add_argument('--head', action='append', required=True); ap.add_argument('--at', default='38.0,-90.6,16.2'); ap.add_argument('--within', type=float, default=10.0); ap.add_argument('--across', type=float, default=1.5); ap.add_argument('--says', default=''); ap.add_argument('--out', required=True); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); at = np.array(a.at.split(','), float); r2 = lambda v: round(float(v), 2); heads = {}
for h in a.head:
    name, rest = h.split('=', 1); glb, js = rest.split(','); tj = json.load(open(js)); assert tj['sha256'] == sha(glb), js + ' is not of ' + glb; n = tj['fit']['linings']['trianglesThatOwnTexels']
    J, B = glbio.load(glb); mi, pr = glbio.mesh(J, B, 'head'); A = pr['attributes']; P = np.asarray(glbio.acc(J, B, A['POSITION'])).astype(float) * 1000; T = np.asarray(glbio.acc(J, B, pr['indices'])).astype(int).reshape(-1, 3)[:n]
    im = J['images'][J['textures'][J['materials'][pr['material']]['pbrMetallicRoughness']['baseColorTexture']['index']]['source']]; W, H = Image.open(io.BytesIO(glbedit._views(J, bytes(B))[im['bufferView']])).size; UV = np.asarray(glbio.acc(J, B, A['TEXCOORD_0'])).astype(float) * np.array([W, H])
    D = [np.asarray(glbio.acc(J, B, t['POSITION'])).astype(float) * 1000 for t in pr.get('targets', [])]; par = np.arange(len(P))
    def f(x):
        while par[x] != x: par[x] = par[par[x]]; x = par[x]
        return x
    for t in T: r = f(t[0]); par[f(t[1])] = r; par[f(t[2])] = r
    ids, inv = np.unique(np.array([f(t[0]) for t in T]), return_inverse=True); box = np.zeros((len(ids), 2)); cnt = np.bincount(inv)
    for i in range(len(ids)): uu = UV[np.unique(T[inv == i])]; box[i] = np.sort(uu.max(0) - uu.min(0))
    line = box[:, 0] < a.across; tl = line[inv]; near = np.linalg.norm(P[T].mean(1) - at, axis=1) <= a.within; _, pl = np.unique(np.round(P / 1e-3).astype(np.int64), axis=0, return_inverse=True); pl = pl.reshape(-1)
    rowLine = np.zeros(len(P), bool); rowLine[np.unique(T[tl])] = True; skinRow = np.zeros(len(P), bool); skinRow[np.unique(T)] = True; alt = collections.defaultdict(list)
    for r in np.nonzero(skinRow & ~rowLine)[0]: alt[pl[r]].append(int(r))
    tris = []
    for t in np.nonzero(near & tl)[0]:
        e = [np.linalg.norm(P[T[t, k]] - P[T[t, (k + 1) % 3]]) for k in range(3)]; k = int(np.argmax(e)); c = [alt[pl[r]] for r in T[t]]; dif = max([max([float(np.abs(d[r] - d[q]).max()) for d in D] + [float(np.abs(P[r] - P[q]).max())]) for r, qs in zip(T[t], c) for q in qs] + [0.0])
        tris.append(dict(triangleRow=int(t), rows=T[t].tolist(), lengthMm=r2(e[k]), texelsLong=r2(np.linalg.norm(UV[T[t, k]] - UV[T[t, (k + 1) % 3]])), islandsTriangles=int(cnt[inv[t]]), rowsOfWideIslandsAtItsThreePlaces=[len(x) for x in c], allThreePlacesHaveOne=all(len(x) > 0 for x in c), greatestDifferenceOfThoseRowsFromItsOwnMm=round(dif, 6)))
    heads[name] = dict(file=os.path.basename(glb), sha256=sha(glb), paintPx=[W, H], points=int(len(P)), shapes=len(D), skinTriangles=int(n), islands=int(len(ids)), theLargestIslandsTriangles=int(cnt.max()), lineIslands=int(line.sum()), trianglesOfLineIslands=int(tl.sum()), skinTrianglesNear=int(near.sum()), nearTrianglesOfLineIslands=int((near & tl).sum()), ofThemWithARowOfAWideIslandAtAllThreePlaces=int(sum(x['allThreePlacesHaveOne'] for x in tris)), triangles=tris)
    print(name, {k: v for k, v in heads[name].items() if k not in ('triangles', 'sha256')}); [print('  ', {k: x[k] for k in ('triangleRow', 'lengthMm', 'texelsLong', 'rowsOfWideIslandsAtItsThreePlaces', 'greatestDifferenceOfThoseRowsFromItsOwnMm')}) for x in tris]
json.dump(dict(tool='pipeline/heads/donnie/tripo/second_builder/paint_line_islands_at_a_place.py', toolSha256=sha(os.path.abspath(__file__)), says=a.says, how=__doc__.split('\n\n', 2)[2].strip(), atMm=at.tolist(), withinMm=a.within, acrossTexels=a.across, heads=heads), open(a.out, 'w'), indent=1, allow_nan=False)
