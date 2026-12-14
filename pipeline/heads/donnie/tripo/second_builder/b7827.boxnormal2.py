# B7827 5 (v), first entry, third way: the boxes' normals from the MESH
# itself (the home tree's film head, read only): triangles whose middle
# lies in the box flat (x, y) and within 0.004 m of a seen px of that box;
# their own vertex normals and their face normals, each weighted by area.
# usage: python3 -B b7827.boxnormal2.py <fit.npz> <fit.json> <tree> <first sum's json> <out.json>
import json, os, sys
import numpy as np
from scipy.spatial import cKDTree
z = np.load(sys.argv[1]); q = np.array(json.load(open(sys.argv[2]))["q"]); t, r, s = q[:3], q[3:6], q[6]
tree = sys.argv[3]; first = json.load(open(sys.argv[4]))["boxes"]
sys.path.insert(0, os.path.join(tree, "pipeline/mouth")); import glbio
def rot(r):
    th = np.linalg.norm(r)
    if th < 1e-12: return np.eye(3)
    k = r / th; K = np.array([[0, -k[2], k[1]], [k[2], 0, -k[0]], [-k[1], k[0], 0]])
    return np.eye(3) + np.sin(th) * K + (1 - np.cos(th)) * K @ K
Rm = rot(r) @ np.array([[0, 0, -1], [0, 1, 0], [1, 0, 0]], float); eye = np.array([0, 1.2, 0.9])
g, b = glbio.load(os.path.join(tree, "public/assets/men/donnie-head.film.glb")); D = glbio.read_draw(g, b, "head"); At = D["attrs"]
P = np.asarray(At["POSITION"], float); N = np.asarray(At["NORMAL"], float)
idx = np.asarray(glbio.acc(g, b, D["prim"]["indices"])).reshape(-1, 3).astype(np.int64)
X, Y, Z, cnt = z["x"], z["y"], z["z"], z["samples"]; seen = cnt > 0
allseen = np.stack([X[seen], Y[seen], Z[seen]], 1)
dchk = cKDTree(P).query(allseen[::37])[0]
tri = P[idx]; mid = tri.mean(1); fn = np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0]); area = np.linalg.norm(fn, axis=1) / 2
fnu = fn / np.maximum(np.linalg.norm(fn, axis=1), 1e-20)[:, None]; vn = N[idx].mean(1); vn /= np.maximum(np.linalg.norm(vn, axis=1), 1e-20)[:, None]
BOX = {"cheek": (0.050, 0.090, -0.056, -0.038), "jaw": (0.030, 0.070, -0.118, -0.100),
       "under": (0.030, 0.070, -0.142, -0.124), "outer": (0.070, 0.110, -0.110, -0.092)}
def ang(a, c): return float(np.degrees(np.arccos(np.clip(a @ c / np.linalg.norm(a) / np.linalg.norm(c), -1, 1))))
def unit(v): return v / np.linalg.norm(v)
out = {"what": "my boxes' normals from the mesh itself, on the seen skin of still A by the fit; a MODEL",
       "check": {"seenPxToNearestVertex_m_median_max": [round(float(np.median(dchk)), 5), round(float(dchk.max()), 5)], "vertices": int(len(P)), "triangles": int(len(idx))}, "boxes": {}}
for k, bx in BOX.items():
    m = seen & (X >= bx[0]) & (X <= bx[1]) & (Y >= bx[2]) & (Y <= bx[3]); S = np.stack([X[m], Y[m], Z[m]], 1)
    inb = (mid[:, 0] >= bx[0]) & (mid[:, 0] <= bx[1]) & (mid[:, 1] >= bx[2]) & (mid[:, 1] <= bx[3])
    near = np.zeros(len(mid), bool); near[inb] = cKDTree(S).query(mid[inb])[0] <= 0.004
    a = area[near]; nv = unit((vn[near] * a[:, None]).sum(0)); nf = unit((fnu[near] * a[:, None]).sum(0))
    midR = s * (Rm @ S.mean(0)) + t; toEye = eye - midR; pl = np.array(first[k]["planeNormalHead"])
    spread = np.degrees(np.arccos(np.clip(vn[near] @ nv, -1, 1)))
    out["boxes"][k] = {"triangles": int(near.sum()), "inBoxFlatAll": int(inb.sum()), "area_cm2": round(float(a.sum() * 1e4), 3),
                       "vertexNormalHead": [round(float(v), 4) for v in nv], "vertexNormalRoom": [round(float(v), 4) for v in Rm @ nv],
                       "faceNormalHead": [round(float(v), 4) for v in nf], "faceNormalRoom": [round(float(v), 4) for v in Rm @ nf],
                       "vertexToFace_deg": round(ang(nv, nf), 2), "vertexToPlane_deg": round(ang(nv, pl), 2), "faceToPlane_deg": round(ang(nf, pl), 2),
                       "vertexNormalToSeat_deg": round(ang(Rm @ nv, toEye), 2), "spreadOfTrianglesAboutTheMean_deg_median_max": [round(float(np.median(spread)), 2), round(float(spread.max()), 2)]}
json.dump(out, open(sys.argv[5], "w"), indent=1); print(json.dumps(out["check"]))
for k, v in out["boxes"].items(): print(k, json.dumps(v))
