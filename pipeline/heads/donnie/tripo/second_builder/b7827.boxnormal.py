# B7827 5 (v), first entry (owed by 5 (iv)): my boxes' middles and normals
# in the ROOM, by the fit of B7328 (still A). Own files; no start.
# Two ways: a plane laid through the box's seen px (x, y, z) by least
# squares; and the mean of the mesh's own normals kept by the fit (nx, nz;
# ny by 1 = nx^2 + ny^2 + nz^2, its sign from the plane's).
# usage: python3 -B b7827.boxnormal.py <fit.npz> <fit.json> <out.json>
import json, sys
import numpy as np
z = np.load(sys.argv[1]); q = np.array(json.load(open(sys.argv[2]))["q"]); t, r, s = q[:3], q[3:6], q[6]
def rot(r):
    th = np.linalg.norm(r)
    if th < 1e-12: return np.eye(3)
    k = r / th; K = np.array([[0, -k[2], k[1]], [k[2], 0, -k[0]], [-k[1], k[0], 0]])
    return np.eye(3) + np.sin(th) * K + (1 - np.cos(th)) * K @ K
Rm = rot(r) @ np.array([[0, 0, -1], [0, 1, 0], [1, 0, 0]], float)
eye = np.array([0, 1.2, 0.9])
X, Y, Z, NX, NZ, cnt = z["x"], z["y"], z["z"], z["nx"], z["nz"], z["samples"]; seen = cnt > 0
BOX = {"cheek": (0.050, 0.090, -0.056, -0.038), "jaw": (0.030, 0.070, -0.118, -0.100),
       "under": (0.030, 0.070, -0.142, -0.124), "outer": (0.070, 0.110, -0.110, -0.092)}
def ang(a, b): return float(np.degrees(np.arccos(np.clip(a @ b / np.linalg.norm(a) / np.linalg.norm(b), -1, 1))))
out = {"what": "my boxes' middles and normals in the room by the fit of still A; a MODEL", "boxes": {}}
for k, b in BOX.items():
    m = seen & (X >= b[0]) & (X <= b[1]) & (Y >= b[2]) & (Y <= b[3])
    P = np.stack([X[m], Y[m], Z[m]], 1); mid = P.mean(0)
    u, sv, vt = np.linalg.svd(P - mid, full_matrices=False); npl = vt[2]
    midR = s * (Rm @ mid) + t; toEye = eye - midR
    if (Rm @ npl) @ toEye < 0: npl = -npl
    nx, nz = float(NX[m].mean()), float(NZ[m].mean()); ny2 = max(0.0, 1 - nx * nx - nz * nz)
    nsh = np.array([nx, np.sign(npl[1]) * np.sqrt(ny2), nz]); nsh /= np.linalg.norm(nsh)
    out["boxes"][k] = {"px": int(m.sum()), "middleHead_m": [round(float(v), 4) for v in mid], "middleRoom": [round(float(v), 4) for v in midR],
                       "planeNormalHead": [round(float(v), 4) for v in npl], "planeNormalRoom": [round(float(v), 4) for v in Rm @ npl],
                       "planeRoughness_m": round(float(sv[2] / np.sqrt(len(P))), 5),
                       "meshNormalHead": [round(float(v), 4) for v in nsh], "meshNormalRoom": [round(float(v), 4) for v in Rm @ nsh],
                       "meshNxNzLength": round(float(np.hypot(nx, nz)), 4),
                       "twoWaysApart_deg": round(ang(npl, nsh), 2), "planeNormalToSeat_deg": round(ang(Rm @ npl, toEye), 2), "meshNormalToSeat_deg": round(ang(Rm @ nsh, toEye), 2)}
json.dump(out, open(sys.argv[3], "w"), indent=1)
for k, v in out["boxes"].items(): print(k, json.dumps(v))
