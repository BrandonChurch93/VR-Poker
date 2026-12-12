#!/usr/bin/env python3
"""one_face_rows_of_weight_1_scaled_beside_rows_made_at_the_face_s_bytes_by_sum_no_file_made.py (second builder; Dec 12, after
B6898): a READER BY SUM on ONE head file. NO head file is made, no trial; the only file written is its own record (--out). Run
from the folder above:

    PYTHONPATH=. python3 -B second_builder/one_face_rows_of_weight_1_scaled_beside_rows_made_at_the_face_s_bytes_by_sum_no_file_made.py \\
        --root TREE --head TIER.glb --json TIER.json --rows a,b,c --bytes '{"a": 136, "b": 84}' [--box=..] --out O.json

A NEW FILE; no reader of mine is changed. Its rows in memory, its wanted normal and its box are my shapes_whose_rows_stand_
together_at_the_further_off_point_frames_by_sum_over_every_frame.py's (a89c3747e; the lines down to the set are copied). It
reads NO frame. ONE face is laid: each named shape at its byte over 255 (jawOpen is NOT scaled here). At the skin's points in
the box that the face moves 0.05 mm or more it writes the mean off against the normal wanted under the whole face of FOUR
shaded normals: (0) the stored normal, no rows; (1) the stored normal with each shape's row of weight 1 times the shape's
weight added (what a file with rows would shade by); (2) the stored normal with, for each shape, a row MADE AT THE FACE'S OWN
WEIGHT added (the normal wanted under that shape alone at that weight, less the stored), at the same points as (1); (3) as (2)
at every point, with no floor of 5 degrees. (2) and (3) are sums of mine that no file format carries; they are read to part
the scaling of a row from the adding of rows, and are no plan of a mend. It is a sum, not a draw: it says nothing of a px,
supposes no cause, judges nothing and calls nothing MET."""
import argparse, base64, glob, hashlib, json, os, re, numpy as np, glbio, glbedit
ap = argparse.ArgumentParser(); ap.add_argument('--root', required=True); ap.add_argument('--head', required=True); ap.add_argument('--json', required=True)
ap.add_argument('--rows', required=True); ap.add_argument('--bytes', required=True); ap.add_argument('--box', default='-45,-110,45,-70'); ap.add_argument('--out', required=True); g = ap.parse_args()
m = re.search(r'const DONNIE_SPEECH_JAW_SCALE = ([0-9.]+);', open(os.path.join(g.root, 'src/faces/face.ts')).read())
if not m: raise SystemExit('DONNIE_SPEECH_JAW_SCALE not found in src/faces/face.ts')
scale = float(m.group(1))
J, B = glbio.load(g.head); mi, pr = glbio.mesh(J, B, 'head'); names = (J['meshes'][mi].get('extras') or {}).get('targetNames') or []
assert not any('NORMAL' in t for t in pr.get('targets', [])), 'this sum is for a file whose shapes carry POSITION alone'
P0 = glbio.acc(J, B, pr['attributes']['POSITION']).astype(float); N0 = glbio.acc(J, B, pr['attributes']['NORMAL']).astype(float); T = glbio.acc(J, B, pr['indices']).reshape(-1, 3).astype(int)
own = json.load(open(g.json))['fit']['linings']['trianglesThatOwnTexels']; TS = T[:own]
skin = np.zeros(len(P0), bool); skin[TS.ravel()] = True; skin &= np.linalg.norm(N0, axis=1) > 1e-6
N0 /= np.maximum(np.linalg.norm(N0, axis=1, keepdims=True), 1e-12); n0 = glbedit.normals(P0, TS); x0, y0, x1, y1 = [float(v) for v in g.box.split(',')]; mm = P0 * 1000
inbox = (mm[:, 0] >= x0) & (mm[:, 0] <= x1) & (mm[:, 1] >= y0) & (mm[:, 1] <= y1)
ang = lambda u, v: np.degrees(np.arccos(np.clip((u * v).sum(1), -1, 1)))
def wanted_under(P1):
    n1 = glbedit.normals(P1, TS); ax = np.cross(n0, n1); s_ = np.linalg.norm(ax, axis=1, keepdims=True); c_ = (n0 * n1).sum(1, keepdims=True); kx = ax / np.maximum(s_, 1e-12)
    w = N0 * c_ + np.cross(kx, N0) * s_ + kx * (kx * N0).sum(1, keepdims=True) * (1 - c_)
    return np.where(s_ < 1e-9, N0, w), n1
dP = {s: glbio.acc(J, B, pr['targets'][i]['POSITION']).astype(float) for i, s in enumerate(names)}
SETS = [[s for s in g.rows.split(',') if s]]
for F in SETS:
    for s in F: assert s in dP, 'no shape of the file: ' + s
MV = {s: np.linalg.norm(dP[s], axis=1) > 1e-9 for s in dP}; ROW = {}; KEEP = {}
for s in sorted(set(sum(SETS, []))):
    ws, ns = wanted_under(P0 + dP[s]); KEEP[s] = skin & MV[s] & (ang(n0, ns) > 5); ROW[s] = np.where(KEEP[s][:, None], ws - N0, 0.0)
F = set(SETS[0]); by = json.loads(g.bytes)
for s in by: assert s in dP and s in F, 'no shape of the set: ' + s
unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=1, keepdims=True), 1e-12)
P1 = P0.copy(); d1 = np.zeros_like(N0); d2 = np.zeros_like(N0); d3 = np.zeros_like(N0)
for s, b in by.items():
    w = b / 255; P1 += w * dP[s]; d1 += w * ROW[s]; ws, _ = wanted_under(P0 + w * dP[s]); d3 += ws - N0; d2 += np.where(KEEP[s][:, None], ws - N0, 0.0)
sel = skin & (np.linalg.norm(P1 - P0, axis=1) * 1000 >= 0.05) & inbox; wanted, _ = wanted_under(P1); wn = wanted[sel]
def said(n):
    o = ang(n[sel], wn); return dict(meanOffDeg=round(float(o.mean()), 2), offOver10Deg=int((o > 10).sum()), offOver30Deg=int((o > 30).sum()))
out = dict(tool=os.path.basename(__file__), firstLine='A SUM IN MEMORY; no head file made; no frame read; it calls nothing MET', head=os.path.basename(g.head),
           headSha256=hashlib.sha256(open(g.head, 'rb').read()).hexdigest(), boxMm=[x0, y0, x1, y1], bytes=by, pointsOfTheBoxTheFaceMoves=int(sel.sum()),
           noRows=said(N0), rowsOfWeight1Scaled=said(unit(N0 + d1)), rowsMadeAtTheFacesWeightsAtTheSamePoints=said(unit(N0 + d2)), rowsMadeAtTheFacesWeightsAtEveryPoint=said(unit(N0 + d3)))
json.dump(out, open(g.out, 'w'), indent=1)
print(out['headSha256'][:8], json.dumps(by), 'points', out['pointsOfTheBoxTheFaceMoves'], '| none', json.dumps(out['noRows']), '| scaled', json.dumps(out['rowsOfWeight1Scaled']), '| made at bytes', json.dumps(out['rowsMadeAtTheFacesWeightsAtTheSamePoints']), '| every point', json.dumps(out['rowsMadeAtTheFacesWeightsAtEveryPoint']))
