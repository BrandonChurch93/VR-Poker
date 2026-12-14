# B7827 5 (iv): the light's builder's front-cheek point, given in the ROOM,
# brought to the head's rest position by the fit of B7328 (still A, rest,
# film), and set against my boxes. A SUM on my own files; no start.
# usage: python3 -B b7827.frontcheek.py <fit.npz> <fit.json> <out.json> x y z
import json, sys
import numpy as np
fnpz, fjson, ojson = sys.argv[1:4]; w = np.array([float(v) for v in sys.argv[4:7]])
q = np.array(json.load(open(fjson))["q"]); t, r, s = q[:3], q[3:6], q[6]
def rot(r):
    th = np.linalg.norm(r)
    if th < 1e-12: return np.eye(3)
    k = r / th; K = np.array([[0, -k[2], k[1]], [k[2], 0, -k[0]], [-k[1], k[0], 0]])
    return np.eye(3) + np.sin(th) * K + (1 - np.cos(th)) * K @ K
R0 = np.array([[0, 0, -1], [0, 1, 0], [1, 0, 0]], float)
Rm = rot(r) @ R0
p = Rm.T @ (w - t) / s                      # world = s * Rm p + t
back = s * (Rm @ p) + t
W, H, FOV = 1920, 1080, 70.0; eye = np.array([0, 1.2, 0.9]); aim = np.array([0.79, 1.25, 0.0])
fz = (aim - eye) / np.linalg.norm(aim - eye); fx = np.cross(fz, [0, 1, 0]); fx /= np.linalg.norm(fx)
fy = np.cross(fx, fz); foc = (H / 2) / np.tan(np.radians(FOV / 2))
d = w - eye; zc = d @ fz; px = W / 2 + foc * (d @ fx) / zc; py = H / 2 - foc * (d @ fy) / zc
z = np.load(fnpz); C0, C1, Y0, Y1 = [int(v) for v in z["box"]]
X, Y, Z, cnt = z["x"], z["y"], z["z"], z["samples"]; seen = cnt > 0
P = np.stack([X[seen], Y[seen], Z[seen]], 1)
dist = np.linalg.norm(P - p, axis=1); i = int(dist.argmin())
BOX = {"cheek": (0.050, 0.090, -0.056, -0.038), "jaw": (0.030, 0.070, -0.118, -0.100),
       "under": (0.030, 0.070, -0.142, -0.124), "outer": (0.070, 0.110, -0.110, -0.092)}
def flat(pt, b):
    cx, cy = (b[0] + b[1]) / 2, (b[2] + b[3]) / 2
    ex = max(b[0] - pt[0], 0, pt[0] - b[1]); ey = max(b[2] - pt[1], 0, pt[1] - b[3])
    return {"inside": bool(ex == 0 and ey == 0), "toMiddle_m": round(float(np.hypot(pt[0] - cx, pt[1] - cy)), 4),
            "toNearestEdge_m": round(float(np.hypot(ex, ey)), 4), "dx_m": round(float(pt[0] - cx), 4), "dy_m": round(float(pt[1] - cy), 4)}
out = {"what": "B7827 5 (iv): his front-cheek point in the head's rest position by the fit of still A; a MODEL",
       "hisPointRoom": [float(v) for v in w], "fit": {"place": [round(float(v), 4) for v in t], "turn": [round(float(v), 4) for v in r], "size": round(float(s), 4)},
       "hisPointHead_m": [round(float(v), 4) for v in p], "backToRoom": [round(float(v), 6) for v in back],
       "onStillA_px": [round(float(px), 2), round(float(py), 2)], "fromEye_m": round(float(np.linalg.norm(d)), 4),
       "nearestSeenSkin": {"at_m": [round(float(v), 4) for v in P[i]], "away_m": round(float(dist[i]), 4), "seenPx": int(seen.sum())}}
xi, yi = int(np.floor(px)), int(np.floor(py))
if C0 <= xi <= C1 and Y0 <= yi <= Y1 and seen[yi - Y0, xi - C0]:
    sk = np.array([X[yi - Y0, xi - C0], Y[yi - Y0, xi - C0], Z[yi - Y0, xi - C0]])
    out["skinUnderHisPointOnStillA"] = {"at_m": [round(float(v), 4) for v in sk], "hisPointBeforeSkin_m": round(float(np.linalg.norm(sk * s @ Rm.T + t - eye) - np.linalg.norm(d)), 4),
                                        "boxes": {k: flat(sk, b) for k, b in BOX.items()}}
else:
    out["skinUnderHisPointOnStillA"] = None
out["hisPointItself"] = {k: flat(p, b) for k, b in BOX.items()}
out["nearestSeenSkinBoxes"] = {k: flat(P[i], b) for k, b in BOX.items()}
m = seen & (X >= 0.050) & (X <= 0.090) & (Y >= -0.056) & (Y <= -0.038)
mid = np.array([X[m].mean(), Y[m].mean(), Z[m].mean()]); ys, xs = np.nonzero(m)
out["myCheekBox"] = {"px": int(m.sum()), "middleOnSkin_m": [round(float(v), 4) for v in mid], "middleOnStillA_px": [round(float(xs.mean() + C0), 2), round(float(ys.mean() + Y0), 2)],
                     "middleRoom": [round(float(v), 4) for v in (s * (Rm @ mid) + t)], "hisPointToMiddle3d_m": round(float(np.linalg.norm(p - mid)), 4),
                     "nearestSkinToMiddle3d_m": round(float(np.linalg.norm(P[i] - mid)), 4),
                     "hisPointToNearestBoxPx3d_m": round(float(np.linalg.norm(np.stack([X[m], Y[m], Z[m]], 1) - p, axis=1).min()), 4)}
json.dump(out, open(ojson, "w"), indent=1); print(json.dumps(out, indent=1))
