"""scratch: the laugh's own brow shape, tried on a built head (mm)."""
import sys, json, numpy as np
sys.path.insert(0,'/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo'); import mouth_read as mr
C = {"anEdgePartsAtMostM": 0.0039, "dropM": float(sys.argv[4]) if len(sys.argv) > 4 else 0.0074, "acrossM": [float(sys.argv[5]), float(sys.argv[6])] if len(sys.argv) > 6 else [-0.007, 0.005], "smoothM": 0.006, "followMost": 0.35, "outerM": [0.080, 0.102], "backM": [-0.030, -0.010], "foreheadFadeToYM": 0.095,
     "xM": [-0.008, 0.014, 0.020, 0.028, 0.036, 0.044, 0.052, 0.060, 0.068, 0.076, 0.084, 0.092, 0.110],
     "lidTopYM": [0.012, 0.014, 0.020, 0.025, 0.0275, 0.029, 0.0285, 0.0265, 0.025, 0.024, 0.020, 0.016, 0.016],
     "browLowYM": [0.031, 0.031, 0.036, 0.0385, 0.038, 0.0395, 0.045, 0.0455, 0.0455, 0.042, 0.034, 0.0285, 0.0285],
     "browTopYM": [0.049, 0.049, 0.0525, 0.0545, 0.058, 0.059, 0.063, 0.064, 0.065, 0.063, 0.057, 0.045, 0.045]}
ss = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))
def height(P, T, box, cell=0.0005):
    """the front skin's height over (x, y): the largest z of the triangles given, on a grid"""
    x0, x1, y0, y1 = box; nx = int(round((x1 - x0) / cell)) + 1; ny = int(round((y1 - y0) / cell)) + 1; Z = np.full((ny, nx), -np.inf)
    gx = (P[:, 0] - x0) / cell; gy = (P[:, 1] - y0) / cell
    for a, b, c in T:
        xs = gx[[a, b, c]]; ys = gy[[a, b, c]]
        i0 = max(int(np.ceil(xs.min())), 0); i1 = min(int(np.floor(xs.max())), nx - 1); j0 = max(int(np.ceil(ys.min())), 0); j1 = min(int(np.floor(ys.max())), ny - 1)
        if i0 > i1 or j0 > j1: continue
        den = (ys[1] - ys[2]) * (xs[0] - xs[2]) + (xs[2] - xs[1]) * (ys[0] - ys[2])
        if abs(den) < 1e-12: continue
        X, Y_ = np.meshgrid(np.arange(i0, i1 + 1), np.arange(j0, j1 + 1))
        w0 = ((ys[1] - ys[2]) * (X - xs[2]) + (xs[2] - xs[1]) * (Y_ - ys[2])) / den; w1 = ((ys[2] - ys[0]) * (X - xs[2]) + (xs[0] - xs[2]) * (Y_ - ys[2])) / den; w2 = 1 - w0 - w1
        ins = (w0 >= -1e-9) & (w1 >= -1e-9) & (w2 >= -1e-9); z = w0 * P[a, 2] + w1 * P[b, 2] + w2 * P[c, 2]
        sub = Z[j0:j1 + 1, i0:i1 + 1]; sub[ins] = np.maximum(sub[ins], z[ins])
    return Z, (x0, y0, cell)
def sample(Zg, x, y):
    Z, (x0, y0, cell) = Zg; fx = np.clip((x - x0) / cell, 0, Z.shape[1] - 1.001); fy = np.clip((y - y0) / cell, 0, Z.shape[0] - 1.001)
    i = fx.astype(int); j = fy.astype(int); u = fx - i; v = fy - j
    return Z[j, i] * (1 - u) * (1 - v) + Z[j, i + 1] * u * (1 - v) + Z[j + 1, i] * (1 - u) * v + Z[j + 1, i + 1] * u * v
def held(w, E, c):
    for _ in range(600):
        was = w.copy(); np.minimum.at(w, E[:, 0], w[E[:, 1]] + c); np.minimum.at(w, E[:, 1], w[E[:, 0]] + c)
        if np.abs(was - w).max() < 1e-9: break
    return w
def field(P, T, move, front, C):
    """move: the points that may move (showing skin and brow); front: the triangles of the showing skin. returns d (n,3) in m"""
    x, y, z = P[:, 0], P[:, 1], P[:, 2]
    lid = np.interp(x, C["xM"], C["lidTopYM"]) + 0.001; low = np.interp(x, C["xM"], C["browLowYM"]); top = np.interp(x, C["xM"], C["browTopYM"])
    wy = np.where(y < low, np.clip((y - lid) / (low - lid), 0, 1), np.where(y <= top, 1.0, 1 - ss(top, np.full_like(top, C["foreheadFadeToYM"]), y)))
    w = wy * ss(C["acrossM"][0], C["acrossM"][1], x) * (1 - ss(C["outerM"][0], C["outerM"][1], x)) * ss(C["backM"][0], C["backM"][1], z) * move
    Zg = height(P, T[front], (C["acrossM"][0] - 0.004, C["outerM"][1] + 0.004, 0.0, C["foreheadFadeToYM"] + 0.004))
    from scipy.ndimage import gaussian_filter
    Z, fr = Zg; has = np.isfinite(Z); s = C["smoothM"] / fr[2]; Z = gaussian_filter(np.where(has, Z, 0.0), s) / np.maximum(gaussian_filter(has.astype(float), s), 1e-9); Zg = (Z, fr)
    E = np.unique(np.sort(np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), axis=1), axis=0)
    w = held(w, E, C["anEdgePartsAtMostM"] / (C["dropM"] * np.sqrt(1 + C["followMost"] ** 2)))
    y2 = y - C["dropM"] * w; z0 = sample(Zg, x, y); z1 = sample(Zg, x, y2); ok = np.isfinite(z0) & np.isfinite(z1) & (w > 0)
    d = np.zeros((len(P), 3)); d[:, 1] = -C["dropM"] * w; d[ok, 2] = np.clip((z1 - z0)[ok], -C["followMost"] * C["dropM"] * w[ok], C["followMost"] * C["dropM"] * w[ok])
    return d, w, ok
if __name__ == "__main__":
    glb = sys.argv[1]; g = mr.load(glb); h = g["head"]; P = h["P"]; T = h["T"]; part = h["part"]; names = h["names"]
    laid = np.load(sys.argv[2]); from scipy.spatial import cKDTree
    dist, ii = cKDTree(laid["Y"]).query(P); st = np.where(dist < 2e-5, laid["st"][ii], -1)
    move = ((part == 0) & (st == 0)) | (part == 7); front = move[T].all(1)
    d, w, ok = field(P, T, move, front, C)
    iod = abs(g["eyeball_L"]["node"]["translation"][0] - g["eyeball_R"]["node"]["translation"][0])
    D = lambda nm: g["acc"](h["targets"][names.index(nm)]["POSITION"]).astype(float)
    out = {"iodMm": round(iod * 1e3, 2), "pointsMoved": int((np.linalg.norm(d, axis=1) > 2e-5).sum()), "noHeightUnder": int(((w > 0) & ~ok).sum()), "largestMoveMm": round(float(np.linalg.norm(d, axis=1).max() * 1e3), 2), "largestZMm": [round(float(d[:, 2].min() * 1e3), 2), round(float(d[:, 2].max() * 1e3), 2)]}
    for nm, sg in (("browDownLeft", 1), ("browDownRight", -1)):
        dd = D(nm); idx = np.where(P[:, 0] * sg > 0.005)[0]; top = idx[np.argsort(dd[idx, 1])[:15]]
        out[nm + "Top15ChangeOfIod"] = round(float(d[top, 1].mean() / iod), 4)
    E_ = np.unique(np.sort(np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), axis=1), axis=0); j = np.linalg.norm(d[E_[:, 0]] - d[E_[:, 1]], axis=1)
    out["anEdgesPartingMostMm"] = round(float(j.max() * 1e3), 2); out["edgesPartingOver4Mm"] = int((j > 0.004).sum())
    n0 = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); Q = P + d; n1 = np.cross(Q[T[:, 1]] - Q[T[:, 0]], Q[T[:, 2]] - Q[T[:, 0]])
    out["trianglesTurnedByTheShapeAlone"] = int(((n0 * n1).sum(1) < 0).sum())
    hair = part == 6; out["hairPointsMoved"] = int((hair & (np.linalg.norm(d, axis=1) > 0)).sum())
    eh = (hair[E_].any(1)) & ~(hair[E_].all(1)); out["mostMoveOfASkinPointOnAnEdgeToHairMm"] = round(float(np.linalg.norm(d[E_[eh]], axis=2).max() * 1e3), 3) if eh.any() else None
    bl = np.linalg.norm(D("eyeBlinkLeft"), axis=1); out["mostMoveOfAPointTheBlinkMovesOver1MmMm"] = round(float(np.linalg.norm(d[bl > 0.001], axis=1).max() * 1e3), 3)
    out["bytesSparse"] = int((np.linalg.norm(d, axis=1) > 2e-5).sum()) * (12 + (2 if len(P) < 65536 else 4))
    print(json.dumps(out)); np.savez(sys.argv[3], d=d, w=w) if len(sys.argv) > 3 else None
