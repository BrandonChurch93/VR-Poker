#!/usr/bin/env python3
"""area_over_10_off_by_points_of_each_triangle_in_the_box.py: read only.

    python3 -B area_over_10_off_by_points_of_each_triangle_in_the_box.py \
        --head TIER.glb --his-record R.json [--json TIER.json] --out O.json

The first builder's reader pipeline/heads/donnie/tripo/shape_normals.py
(2138a2829) says, for a face, the mm2 of the skin's triangles whose three
points' mean off is over 10 degrees: in all of the head, and "in the box",
which by its line 37 is the triangles with ALL THREE points in the box.
This reader does the same sum with the same lines of arithmetic (copied
from his reader, lines 28 to 52; his file is a script and cannot be
imported) and splits it by how many of a triangle's points are in the box:
0, 1, 2 or 3. The face and the box are taken from his reader's own record
(--his-record), and his two numbers there are set beside this reader's:
the four classes' sum against his allOfTheHead, class 3 against his
inTheBox. It changes nothing; it says nothing of how a px looks.
"""
import argparse, hashlib, json, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
import glbio, glbedit
ap = argparse.ArgumentParser()
ap.add_argument('--head', required=True); ap.add_argument('--his-record', required=True)
ap.add_argument('--json', default=''); ap.add_argument('--out', required=True)
a = ap.parse_args()
R = json.load(open(a.his_record))
sha = hashlib.sha256(open(a.head, 'rb').read()).hexdigest()
assert R['headSha256'] == sha, 'his record is of another file'
x0, y0, x1, y1 = R['boxMm']
J, B = glbio.load(a.head); mi, pr = glbio.mesh(J, B, 'head')
names = (J['meshes'][mi].get('extras') or {}).get('targetNames') or []
P0 = glbio.acc(J, B, pr['attributes']['POSITION']).astype(float)
N0 = glbio.acc(J, B, pr['attributes']['NORMAL']).astype(float)
T = glbio.acc(J, B, pr['indices']).reshape(-1, 3).astype(int)
tj = a.json or a.head[:-4] + '.json'
own = json.load(open(tj))['fit']['linings']['trianglesThatOwnTexels'] if os.path.exists(tj) else len(T)
assert own == R['skinTriangles'], 'not the skin triangles his record read'
TS = T[:own]
N0 /= np.maximum(np.linalg.norm(N0, axis=1, keepdims=True), 1e-12)
n0 = glbedit.normals(P0, TS); mm = P0 * 1000
inbox = (mm[:, 0] >= x0) & (mm[:, 0] <= x1) & (mm[:, 1] >= y0) & (mm[:, 1] <= y1)
ang = lambda u, v: np.degrees(np.arccos(np.clip((u * v).sum(1), -1, 1)))
out = {}
for k, f in R['faces'].items():
    sh = f['shapes']; P1 = P0.copy(); dN = np.zeros_like(N0)
    for s, w in sh.items():
        if s not in names or not w: continue
        t = pr['targets'][names.index(s)]
        P1 += w * glbio.acc(J, B, t['POSITION']).astype(float)
        if 'NORMAL' in t: dN += w * glbio.acc(J, B, t['NORMAL']).astype(float)
    shaded = N0 + dN; shaded /= np.linalg.norm(shaded, axis=1, keepdims=True)
    n1 = glbedit.normals(P1, TS)
    ax = np.cross(n0, n1); s_ = np.linalg.norm(ax, axis=1, keepdims=True)
    c_ = (n0 * n1).sum(1, keepdims=True); kx = ax / np.maximum(s_, 1e-12)
    wanted = N0 * c_ + np.cross(kx, N0) * s_ + kx * (kx * N0).sum(1, keepdims=True) * (1 - c_)
    wanted = np.where(s_ < 1e-9, N0, wanted)
    off = ang(shaded, wanted)
    area = np.linalg.norm(np.cross(P1[TS[:, 1]] - P1[TS[:, 0]], P1[TS[:, 2]] - P1[TS[:, 0]]), axis=1) / 2 * 1e6
    toff = off[TS].mean(1); nin = inbox[TS].sum(1); over = toff > 10
    cls = {}
    for c in (0, 1, 2, 3):
        m = nin == c
        cls['%dOfItsPointsInTheBox' % c] = dict(triangles=int(m.sum()), trianglesOver10Deg=int((m & over).sum()),
                                                mm2Over10DegUnrounded=float(area[m & over].sum()), mm2Over10Deg=round(float(area[m & over].sum()), 1))
    tot = float(area[over].sum()); his_all = f['allOfTheHead']['mm2OfTrianglesWhoseMeanOffIsOver10Deg']; his_box = f['inTheBox']['mm2OfTrianglesWhoseMeanOffIsOver10Deg']
    out[k] = dict(shapes=sh, byPointsInTheBox=cls, sumOfTheFourClassesMm2=round(tot, 1), hisAllOfTheHeadMm2=his_all,
                  sumLessHisAllMm2=round(tot - his_all, 2), class3Mm2=cls['3OfItsPointsInTheBox']['mm2Over10Deg'], hisInTheBoxMm2=his_box,
                  class3LessHisBoxMm2=round(cls['3OfItsPointsInTheBox']['mm2Over10DegUnrounded'] - his_box, 2),
                  classes1And2Mm2=round(cls['1OfItsPointsInTheBox']['mm2Over10DegUnrounded'] + cls['2OfItsPointsInTheBox']['mm2Over10DegUnrounded'], 1))
    print(k, json.dumps({c: [v['triangles'], v['trianglesOver10Deg'], v['mm2Over10Deg']] for c, v in cls.items()}),
          '| sum', out[k]['sumOfTheFourClassesMm2'], 'his all', his_all, '| class 3', out[k]['class3Mm2'], 'his box', his_box, '| classes 1+2', out[k]['classes1And2Mm2'])
rep = dict(tool='pipeline/heads/donnie/tripo/second_builder/area_over_10_off_by_points_of_each_triangle_in_the_box.py',
           head=os.path.basename(a.head), headSha256=sha, hisRecord=os.path.basename(a.his_record), boxMm=[x0, y0, x1, y1],
           skinTriangles=int(own), pointsInTheBox=int(inbox.sum()), faces=out)
json.dump(rep, open(a.out, 'w'), indent=1)
