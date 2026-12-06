"""ridge_in.py: the ridge over his upper lip (his moustache's ridge) stood on a tier whose net steps over it (system python: numpy, scipy).

    python3 ridge_in.py --glb FIT.glb --src DIR_WITH_src_P.npy_AND_src_N.npy --out OUT.glb [--report x.json]
                        [--near-mm 5.5] [--slide-mm 3.0] [--box x0,x1,y0,y1]

His surface has a ridge over the upper lip that stands foremost of everything under his nose (--box, mm in the head's frame, the ridge's place).
A coarse net has a row of points above the ridge and a row below it and none on it, so its triangles pass under his surface there (MEASURED on
the rough tier before this step: its foremost point in the box 38.79 mm against his 40.18 and the film tier's 39.78). The points of the 'head'
draw within --near-mm of the ridge's top slide ALONG his surface, by at most --slide-mm, to the highest place his surface has that near them, and
take his facing there. No point leaves his surface; no shape's move, no UV and no triangle is changed; the pictures have to be baked again.
A point is left where it is (and said) if a triangle that uses it would turn by more than 45 degrees.
"""
import argparse, json, os, sys, hashlib
import numpy as np
from scipy.spatial import cKDTree
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--src', required=True); ap.add_argument('--out', required=True); ap.add_argument('--report')
ap.add_argument('--near-mm', type=float, default=5.5); ap.add_argument('--slide-mm', type=float, default=3.0); ap.add_argument('--box', default='-20,20,-80,-68'); ap.add_argument('--mesh', default='head')
a = ap.parse_args()
x0, x1, y0, y1 = [float(v) for v in a.box.split(',')]
S = np.load(os.path.join(a.src, 'src_P.npy')); Sn = np.load(os.path.join(a.src, 'src_N.npy'))
b = (S[:, 0] > x0 - 10) & (S[:, 0] < x1 + 10) & (S[:, 1] > y0 - 10) & (S[:, 1] < y1 + 10) & (S[:, 2] > 20); S = S[b]; Sn = Sn[b]; tree = cKDTree(S)
inb = (S[:, 0] > x0) & (S[:, 0] < x1) & (S[:, 1] > y0) & (S[:, 1] < y1); top = S[inb][np.argmax(S[inb][:, 2])]
J, B = glbio.load(a.glb); before = hashlib.sha256(open(a.glb, 'rb').read()).hexdigest()
mi, pr = glbio.mesh(J, B, a.mesh); ap_, an_ = pr['attributes']['POSITION'], pr['attributes']['NORMAL']
P = glbio.acc(J, B, ap_).astype(np.float64) * 1000.0; N = glbio.acc(J, B, an_).astype(np.float64); T = glbio.acc(J, B, pr['indices']).reshape(-1, 3).astype(np.int64)
def tn(Q):
    n = np.cross(Q[T[:, 1]] - Q[T[:, 0]], Q[T[:, 2]] - Q[T[:, 0]]); return n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)
def fore(Q):
    k = (Q[:, 0] > x0) & (Q[:, 0] < x1) & (Q[:, 1] > y0) & (Q[:, 1] < y1); return float(Q[k, 2].max())
n0 = tn(P); Q = P.copy(); Nq = N.copy(); moved = []; left = []
near = np.where(np.linalg.norm(P - top, axis=1) <= a.near_mm)[0]
done = set()
for i in near:
    if i in done: continue
    same = np.where(np.abs(P - P[i]).max(1) < 1e-6)[0]; done.update(same.tolist())      # a seam's points stand at one place and go together
    nb = tree.query_ball_point(P[i], a.slide_mm); j = nb[int(np.argmax(S[nb][:, 2]))]
    if S[j, 2] <= P[i, 2]: left.append(dict(point=int(i), why='his surface stands no further forward near it')); continue
    try_ = Q.copy(); try_[same] = S[j]; use = np.isin(T, same).any(1); n1 = tn(try_)
    if ((n0[use] * n1[use]).sum(1) < np.cos(np.radians(45))).any(): left.append(dict(point=int(i), why='a triangle would turn by more than 45 degrees')); continue
    Q = try_; Nq[same] = Sn[j] / np.linalg.norm(Sn[j])
    moved.append(dict(points=[int(v) for v in same], wasMm=np.round(P[i], 3).tolist(), isMm=np.round(S[j], 3).tolist(), slidMm=round(float(np.linalg.norm(S[j] - P[i])), 3), forwardMm=round(float(S[j, 2] - P[i, 2]), 3)))
glbio.put(J, B, ap_, Q / 1000.0); glbio.put(J, B, an_, Nq); glbio.save(a.out, J, B)
rep = dict(tool='ridge_in.py', file=os.path.basename(a.out), sha256Before=before, sha256=hashlib.sha256(open(a.out, 'rb').read()).hexdigest(), boxMm=[x0, x1, y0, y1], nearMm=a.near_mm, slideMm=a.slide_mm,
           hisRidgesTopMm=np.round(top, 3).tolist(), foremostInTheBoxMm=dict(his=round(float(top[2]), 3), tierBefore=round(fore(P), 3), tierAfter=round(fore(Q), 3)), moved=moved, leftWhereTheyWere=left)
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
print(json.dumps(rep))
