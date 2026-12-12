#!/usr/bin/env python3
"""two_shapes_each_at_1_rows_summed_beside_the_normal_wanted_under_both_by_sum_no_file_made.py (second builder; Dec 12, after
B6884): a READER BY SUM on ONE head file. NO head file is made, no trial; the only file written is its own record (--out). Run
from the folder above:

    PYTHONPATH=. python3 -B second_builder/two_shapes_each_at_1_rows_summed_beside_the_normal_wanted_under_both_by_sum_no_file_made.py \\
        --root TREE --head TIER.glb --json TIER.json --rows a,b,c --twos "a+b;c+d" [--box=..] --out O.json

A NEW FILE; no reader of mine is changed. Its rows in memory (a row where the shape alone turns the normal over 5 degrees) and
its wanted normal are my shapes_whose_rows_stand_together_at_the_further_off_point_frames_by_sum_over_every_frame.py's
(a89c3747e; the lines down to the set are copied). It reads NO frame: each named two is laid with both shapes at weight 1 (not a
weight any line file holds; jawOpen is NOT scaled here). At the points in the box where both hold a row it writes the means of:
the angle between the two rows; the turn each row alone gives the stored normal; the turn the two rows summed give it; the turn
wanted under both shapes; the off of the summed rows against the wanted under both; the off with no rows; and counts the
points where the summed rows stand further off than no rows by over 10 degrees and where they turn over 10 degrees further
than wanted. It is a sum, not a draw: it says nothing of a px, supposes no cause, judges nothing and calls nothing MET."""
import argparse, base64, glob, hashlib, json, os, re, numpy as np, glbio, glbedit
ap = argparse.ArgumentParser(); ap.add_argument('--root', required=True); ap.add_argument('--head', required=True); ap.add_argument('--json', required=True)
ap.add_argument('--rows', required=True); ap.add_argument('--twos', required=True); ap.add_argument('--box', default='-45,-110,45,-70'); ap.add_argument('--out', required=True); g = ap.parse_args()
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
F = set(SETS[0]); TW = [tuple(t.split('+')) for t in g.twos.split(';') if t]
unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=1, keepdims=True), 1e-12); r2 = lambda x: round(float(x), 2)
twos = []
for t in TW:
    if len(t) != 2 or t[0] not in dP or t[1] not in dP or t[0] not in F or t[1] not in F: raise SystemExit('a two is not two shapes of the set: ' + '+'.join(t))
    a, b = t; p = KEEP[a] & KEEP[b] & inbox; row = dict(shapes=[a, b], pointsInTheBoxWhereBothHoldARow=int(p.sum()))
    if p.any():
        wab, _ = wanted_under(P0 + dP[a] + dP[b]); n = N0[p]; sa = unit(n + ROW[a][p]); sb = unit(n + ROW[b][p]); ss = unit(n + ROW[a][p] + ROW[b][p]); w = wab[p]
        tw = ang(n, w); ts = ang(n, ss); off = ang(ss, w)
        row.update(meanAngleBetweenTheTwoRows=r2(ang(unit(ROW[a][p]), unit(ROW[b][p])).mean()), meanTurnByTheFirstRowAlone=r2(ang(n, sa).mean()), meanTurnByTheSecondRowAlone=r2(ang(n, sb).mean()),
                   meanTurnByTheTwoRowsSummed=r2(ts.mean()), meanTurnWantedUnderBoth=r2(tw.mean()), meanOffOfTheSummedRows=r2(off.mean()), meanOffWithNoRows=r2(tw.mean()),
                   pointsFurtherOffThanNoRowsByOver10=int((off > tw + 10).sum()), pointsNearerThanNoRowsByOver10=int((off < tw - 10).sum()), pointsWhereTheSumTurnsOver10FurtherThanWanted=int((ts > tw + 10).sum()))
    twos.append(row)
out = dict(tool=os.path.basename(__file__), firstLine='A SUM IN MEMORY; no head file made; no frame read; both shapes at weight 1; it calls nothing MET', head=os.path.basename(g.head),
           headSha256=hashlib.sha256(open(g.head, 'rb').read()).hexdigest(), boxMm=[x0, y0, x1, y1], rowsNamed=len(SETS[0]), twos=twos)
json.dump(out, open(g.out, 'w'), indent=1)
print(out['headSha256'][:8])
for r in twos: print(' ', '+'.join(r['shapes']), [v for k, v in r.items() if k != 'shapes'])
