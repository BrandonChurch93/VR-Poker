#!/usr/bin/env python3
"""shape_normals_points_that_part_between_two_files.py: a READER (second builder). It changes nothing and judges nothing.

    python3 -B shape_normals_points_that_part_between_two_files.py --a A.film.glb --b B.film.glb --shapes '{"viseme_aa": 1, ..}'
        [--name N] [--over 10] [--report r.json]

WHY: shape_normals.py says, for one head file under a face, HOW MANY skin points the page shades more than 5, 10, 20, 30 degrees
off the moved surface's normal. When that count parts between two files by a few, this says WHICH points part: it takes
shape_normals.py's own sum point by point (its lines 30 to 49, copied: stored, shaded, wanted, off, moved, skin) on file A and
on file B, and lists every point that is counted over --over degrees in one file and not in the other, or is moved in one and
not in the other, with its place at rest (mm, the head's frame), its off in each file, and what of it differs between the files:
its rest POSITION (mm), its rest NORMAL (degrees; counted as differing only where the stored numbers differ), its place under
the face (mm), and the surface's own normal there at rest and under the face (degrees). It also says how many points of the draw
`head` differ at rest between the two files in POSITION and in NORMAL, with the box of those points (mm), so that a listed
point can be laid beside the part of the head a change touched. The two files must hold the same count of points and the same
triangles in the draw `head`; it stops if not. Each file's json beside it (TIER.json) gives the triangles that own texels, as
shape_normals.py takes them.
"""
import argparse, hashlib, json, os, sys
import numpy as np
H = os.path.dirname(os.path.abspath(__file__))
for d in (H, os.path.dirname(H), os.environ.get('TRIPO_DIR', '')):
    if d and os.path.exists(os.path.join(d, 'glbio.py')): sys.path.insert(0, d); break
import glbio, glbedit
ap = argparse.ArgumentParser(); ap.add_argument('--a', required=True); ap.add_argument('--b', required=True); ap.add_argument('--a-json', default=''); ap.add_argument('--b-json', default='')
ap.add_argument('--shapes', required=True); ap.add_argument('--name', default='face'); ap.add_argument('--over', type=float, default=10.0); ap.add_argument('--report', default=''); a = ap.parse_args()
sh = json.loads(a.shapes); ang = lambda u, v: np.degrees(np.arccos(np.clip((u * v).sum(1), -1, 1)))
def read(head, tj):
    J, B = glbio.load(head); mi, pr = glbio.mesh(J, B, 'head'); names = (J['meshes'][mi].get('extras') or {}).get('targetNames') or []
    P0 = glbio.acc(J, B, pr['attributes']['POSITION']).astype(float); N0 = glbio.acc(J, B, pr['attributes']['NORMAL']).astype(float); T = glbio.acc(J, B, pr['indices']).reshape(-1, 3).astype(int)
    tj = tj or head[:-4] + '.json'; own = json.load(open(tj))['fit']['linings']['trianglesThatOwnTexels'] if os.path.exists(tj) else len(T); TS = T[:own]
    skin = np.zeros(len(P0), bool); skin[TS.ravel()] = True; skin &= np.linalg.norm(N0, axis=1) > 1e-6
    Ns = N0.copy(); N0 = N0 / np.maximum(np.linalg.norm(N0, axis=1, keepdims=True), 1e-12); n0 = glbedit.normals(P0, TS)
    P1 = P0.copy(); dN = np.zeros_like(N0)
    for s, w in sh.items():
        if s not in names or not w: continue
        t = pr['targets'][names.index(s)]; P1 += w * glbio.acc(J, B, t['POSITION']).astype(float)
        if 'NORMAL' in t: dN += w * glbio.acc(J, B, t['NORMAL']).astype(float)
    shaded = N0 + dN; shaded /= np.maximum(np.linalg.norm(shaded, axis=1, keepdims=True), 1e-12); n1 = glbedit.normals(P1, TS)
    ax = np.cross(n0, n1); s_ = np.linalg.norm(ax, axis=1, keepdims=True); c_ = (n0 * n1).sum(1, keepdims=True); kx = ax / np.maximum(s_, 1e-12)
    wanted = N0 * c_ + np.cross(kx, N0) * s_ + kx * (kx * N0).sum(1, keepdims=True) * (1 - c_); wanted = np.where(s_ < 1e-9, N0, wanted)
    off = ang(shaded, wanted); moved = skin & (np.linalg.norm(P1 - P0, axis=1) * 1000 >= 0.05)
    return dict(Ns=Ns, P0=P0, N0=N0, T=T, own=int(own), skin=skin, P1=P1, off=off, moved=moved, n0=n0, n1=n1, sha=hashlib.sha256(open(head, 'rb').read()).hexdigest(), json=tj if os.path.exists(tj) else None)
A = read(a.a, a.a_json); B = read(a.b, a.b_json)
if len(A['P0']) != len(B['P0']) or A['T'].shape != B['T'].shape or (A['T'] != B['T']).any() or A['own'] != B['own']:
    print('the two files do not hold the same points and triangles in the draw head; stopped'); sys.exit(2)
cA = A['moved'] & (A['off'] > a.over); cB = B['moved'] & (B['off'] > a.over); part = np.nonzero((cA != cB) | (A['moved'] != B['moved']))[0]
dP = np.linalg.norm(A['P0'] - B['P0'], axis=1) * 1000; rawN = np.abs(A['Ns'] - B['Ns']).max(1); dN = np.where(rawN > 1e-7, ang(A['N0'], B['N0']), 0.0); dP1 = np.linalg.norm(A['P1'] - B['P1'], axis=1) * 1000
dn0 = ang(A['n0'], B['n0']); dn1 = ang(A['n1'], B['n1'])
pd = np.nonzero(dP > 1e-6)[0]; nd = np.nonzero(rawN > 1e-7)[0]; r3 = lambda v: [round(float(x), 3) for x in v]
box = lambda ix: None if not len(ix) else dict(min=r3(A['P0'][ix].min(0) * 1000), max=r3(A['P0'][ix].max(0) * 1000))
rows = []
for i in part:
    i = int(i); tri = np.nonzero((A['T'][:A['own']] == i).any(1))[0]
    rows.append(dict(point=i, restMmInA=r3(A['P0'][i] * 1000), movedInA=bool(A['moved'][i]), movedInB=bool(B['moved'][i]), offDegInA=round(float(A['off'][i]), 4), offDegInB=round(float(B['off'][i]), 4),
                     countedOverInA=bool(cA[i]), countedOverInB=bool(cB[i]), restPositionDiffersMm=round(float(dP[i]), 4), restNormalDiffersDeg=round(float(dN[i]), 4), placeUnderTheFaceDiffersMm=round(float(dP1[i]), 4),
                     surfacesOwnNormalAtRestDiffersDeg=round(float(dn0[i]), 4), surfacesOwnNormalUnderTheFaceDiffersDeg=round(float(dn1[i]), 4), skinTrianglesOnThePoint=[int(t) for t in tri[:12]],
                     pointsOfThoseTrianglesWhoseRestPositionDiffers=sorted({int(p) for t in tri for p in A['T'][t] if dP[p] > 1e-6})[:12]))
rep = dict(tool='pipeline/heads/donnie/tripo/second_builder/shape_normals_points_that_part_between_two_files.py', face=a.name, shapes=sh, overDeg=a.over,
           a=dict(file=os.path.basename(a.a), sha256=A['sha'], json=A['json'], pointsTheFaceMoves=int(A['moved'].sum()), countedOver=int(cA.sum())),
           b=dict(file=os.path.basename(a.b), sha256=B['sha'], json=B['json'], pointsTheFaceMoves=int(B['moved'].sum()), countedOver=int(cB.sum())),
           points=int(len(A['P0'])), pointsWhoseRestPositionDiffers=int(len(pd)), theirBoxMm=box(pd), greatestRestPositionDifferenceMm=round(float(dP.max()), 4),
           pointsWhoseRestNormalDiffers=int(len(nd)), theirBoxMmOfNormals=box(nd), greatestRestNormalDifferenceDeg=round(float(dN.max()), 4),
           pointsWhosePlaceUnderTheFaceDiffers=int((dP1 > 1e-6).sum()), pointsThatPart=rows)
print(a.name, 'counted over', a.over, 'deg: A', rep['a']['countedOver'], 'B', rep['b']['countedOver'], '; moved: A', rep['a']['pointsTheFaceMoves'], 'B', rep['b']['pointsTheFaceMoves'])
print('rest POSITION differs at', len(pd), 'points, box mm', rep['theirBoxMm'], 'greatest', rep['greatestRestPositionDifferenceMm'], 'mm; rest NORMAL differs at', len(nd), 'points, greatest', rep['greatestRestNormalDifferenceDeg'], 'deg')
for r in rows: print(' point', r['point'], 'rest mm', r['restMmInA'], 'off A', r['offDegInA'], 'B', r['offDegInB'], '| rest pos differs', r['restPositionDiffersMm'], 'mm, rest normal', r['restNormalDiffersDeg'], 'deg, own normal at rest', r['surfacesOwnNormalAtRestDiffersDeg'], 'under the face', r['surfacesOwnNormalUnderTheFaceDiffersDeg'], '| neighbours moved', r['pointsOfThoseTrianglesWhoseRestPositionDiffers'])
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
