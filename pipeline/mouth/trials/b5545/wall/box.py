# box.py: where on the close laugh still (13.3 degrees) the triangles that hold row 6178 lie, before and after the move of 3.5 mm: the box for bar (L1)
import sys, json, math, numpy as np
sys.path.insert(0, "/dev/shm/mi/vh2"); import mouth_read as M
g = M.load("/dev/shm/mi/v79/VT90Rp/vince-head.rough.glb"); h = g["head"]; T = h["T"]; d = json.load(open("/dev/shm/mi/vh2/page_weights.laugh.rough.placed.json")); w = dict(d["shapes"]); P = M.posed(g, w); Mw = np.array(d["world"], float).reshape(4, 4).T
mid = h["P"][6165:6208].mean(0); dv = mid - h["P"][6178]; dv /= np.linalg.norm(dv); P2 = P.copy(); P2[6178] += dv * 0.0035
eye = np.array([0, 1.25, 0.898]); aim = np.array([-0.859, 1.23, 0.0]); f = aim - eye; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); t = math.tan(math.radians(13.3) / 2)
tri = np.nonzero((T == 6178).any(1))[0]; rows = np.unique(T[tri]); xs = []; ys = []
for Q in (P, P2):
    v = Q[rows] @ Mw[:3, :3].T + Mw[:3, 3] - eye; Z = v @ f; xs += list((v @ r / Z / (t * 1280 / 720) + 1) / 2 * 1280); ys += list((1 - v @ u / Z / t) / 2 * 720)
print(f"triangles that hold row 6178: {tri.tolist()}, their rows {rows.tolist()}; on the close laugh still, before and after: x {min(xs):.1f}..{max(xs):.1f}, y {min(ys):.1f}..{max(ys):.1f}; the direction of the move at rest (unit) {np.round(dv, 3).tolist()}")
