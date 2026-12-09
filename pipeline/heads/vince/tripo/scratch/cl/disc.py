"""scratch: the share of each ball's disc (inside the iris's rim ring) that the head's skin leaves seen, straight on along the head's +z, at rest. disc.py <glb> <tier>"""
import sys, json, struct, numpy as np
DT = {5126: "<f4", 5121: "u1", 5123: "<u2", 5125: "<u4"}; W = {"SCALAR": 1, "VEC3": 3, "VEC4": 4, "VEC2": 2}
def quat(q):
    x, y, z, w = q; return np.array([[1-2*(y*y+z*z), 2*(x*y-z*w), 2*(x*z+y*w)], [2*(x*y+z*w), 1-2*(x*x+z*z), 2*(y*z-x*w)], [2*(x*z-y*w), 2*(y*z+x*w), 1-2*(x*x+y*y)]])
def load(src):
    raw = open(src, "rb").read(); jl = struct.unpack_from("<I", raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
    def dense(i):
        ac = g["accessors"][i]; bv = g["bufferViews"][ac["bufferView"]]; st = bv.get("byteStride"); k = W[ac["type"]]; dt = np.dtype(DT[ac["componentType"]]); o = b0 + bv.get("byteOffset", 0) + ac.get("byteOffset", 0)
        if st and st != dt.itemsize * k: return np.array([np.frombuffer(raw, dt, k, o + st * j) for j in range(ac["count"])]).astype(np.float64)
        return np.frombuffer(raw, dt, ac["count"] * k, o).reshape(-1, k).astype(np.float64)
    out = {}
    for nd in g["nodes"]:
        if "mesh" not in nd: continue
        R = quat(nd.get("rotation", [0, 0, 0, 1])); t = np.array(nd.get("translation", [0, 0, 0])); s = np.array(nd.get("scale", [1, 1, 1])); Ps = []; Ts = []; base = 0
        for pr in g["meshes"][nd["mesh"]]["primitives"]:
            P = dense(pr["attributes"]["POSITION"]); Ps.append(P); Ts.append(dense(pr["indices"]).reshape(-1, 3).astype(int) + base); base += len(P)
        P = np.vstack(Ps); out[nd.get("name")] = dict(local=P, world=(P * s) @ R.T + t, tris=np.vstack(Ts), R=R, t=t)
    return out
def zbuf(parts, cx, cy, half, pxm):
    n = int(2 * half * pxm); zb = np.full((n, n), -1e9); who = np.full((n, n), -1)
    for pi, (Q, T) in enumerate(parts):
        X = (Q[:, 0] - cx + half) * pxm; Y = (cy + half - Q[:, 1]) * pxm; Z = Q[:, 2]
        near = (np.abs(Q[:, 0] - cx) < half * 1.5) & (np.abs(Q[:, 1] - cy) < half * 1.5); T = T[near[T].all(1)]
        for t in T:
            xs = X[t]; ys = Y[t]; zs = Z[t]; xa, xb = int(max(np.floor(xs.min()), 0)), int(min(np.ceil(xs.max()), n - 1)); ya, yb = int(max(np.floor(ys.min()), 0)), int(min(np.ceil(ys.max()), n - 1))
            if xb < xa or yb < ya: continue
            d = (ys[1] - ys[2]) * (xs[0] - xs[2]) + (xs[2] - xs[1]) * (ys[0] - ys[2])
            if abs(d) < 1e-12: continue
            gx, gy = np.meshgrid(np.arange(xa, xb + 1) + 0.5, np.arange(ya, yb + 1) + 0.5)
            l0 = ((ys[1] - ys[2]) * (gx - xs[2]) + (xs[2] - xs[1]) * (gy - ys[2])) / d; l1 = ((ys[2] - ys[0]) * (gx - xs[2]) + (xs[0] - xs[2]) * (gy - ys[2])) / d; l2 = 1 - l0 - l1
            m = (l0 >= 0) & (l1 >= 0) & (l2 >= 0); z = l0 * zs[0] + l1 * zs[1] + l2 * zs[2]; sub = zb[ya:yb + 1, xa:xb + 1]; m &= z > sub
            sub[m] = z[m]; who[ya:yb + 1, xa:xb + 1][m] = pi
    return who
if __name__ == "__main__":
    M = load(sys.argv[1]); print(sys.argv[1][-40:], {k: len(v["local"]) for k, v in M.items()})
    for name in ("eyeball_L", "eyeball_R"):
        b = M[name]; L = b["local"]; r = np.linalg.norm(L, axis=1); ang = np.degrees(np.arccos(np.clip(L[:, 2] / r, -1, 1)))
        # the iris's rim: the doubled places
        key = {}
        for i, p in enumerate(L): key.setdefault(tuple(np.round(p, 6)), []).append(i)
        D = L[[l[0] for l in key.values() if len(l) > 1]]; nn = np.linalg.solve(D.T @ D, D.sum(0)); ax = nn / np.linalg.norm(nn); ang = np.degrees(np.arccos(np.clip(L @ ax / r, -1, 1))); rim = float(np.degrees(np.arccos(np.clip(D @ ax / np.linalg.norm(D, axis=1), -1, 1))).max()); inside = ang <= rim + 1e-3; T = b["tris"]; disc = T[inside[T].all(1)]
        c = b["t"]; half = 0.03; pxm = 20000
        alone = zbuf([(b["world"], disc)], c[0], c[1], half, pxm); others = [(v["world"], v["tris"]) for k, v in M.items() if k != name]
        full = zbuf(others + [(b["world"], T[~inside[T].all(1)]), (b["world"], disc)], c[0], c[1], half, pxm); k = len(others) + 1
        print(name, "rim deg %.2f" % rim, "disc px alone", int((alone >= 0).sum()), "seen", int((full == k).sum()), "share %.3f" % ((full == k).sum() / max((alone >= 0).sum(), 1)), flush=True)
