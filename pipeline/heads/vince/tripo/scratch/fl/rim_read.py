"""scratch: rim_read.py <glb> [side -1|1]: the showing triangles at the upper lip's rim at the laugh's peak: where they face, at rest and at the laugh."""
import sys, json, struct, numpy as np
DT = {5126: "<f4", 5121: "u1", 5123: "<u2", 5125: "<u4"}; W = {"SCALAR": 1, "VEC3": 3, "VEC4": 4, "VEC2": 2}
raw = open(sys.argv[1], "rb").read(); side = int(sys.argv[2]) if len(sys.argv) > 2 else -1
jl = struct.unpack_from("<I", raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
head = [n for n in g["nodes"] if n.get("name") == "head"][0]; mesh = g["meshes"][head["mesh"]]; pr = mesh["primitives"][0]; ex = {**head.get("extras", {}), **mesh.get("extras", {})}
def dense(i):
    ac = g["accessors"][i]; n = ac["count"] * W[ac["type"]]; a = np.zeros((ac["count"], W[ac["type"]]))
    if "bufferView" in ac:
        bv = g["bufferViews"][ac["bufferView"]]; a = np.frombuffer(raw, DT[ac["componentType"]], n, b0 + bv.get("byteOffset", 0) + ac.get("byteOffset", 0)).reshape(-1, W[ac["type"]]).astype(np.float64)
    if "sparse" in ac:
        sp = ac["sparse"]; bi = g["bufferViews"][sp["indices"]["bufferView"]]; bv = g["bufferViews"][sp["values"]["bufferView"]]
        ix = np.frombuffer(raw, DT[sp["indices"]["componentType"]], sp["count"], b0 + bi.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0)).astype(int)
        a = a.copy(); a[ix] = np.frombuffer(raw, "<f4", sp["count"] * 3, b0 + bv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0)).reshape(-1, 3)
    return a
names = list(mesh["extras"]["targetNames"]); P = dense(pr["attributes"]["POSITION"]); part = dense(pr["attributes"]["_PART"]).ravel().round().astype(int); tris = dense(pr["indices"]).reshape(-1, 3).astype(int)
T = lambda n: dense(pr["targets"][names.index(n)]["POSITION"]); J = T("jawOpen")
LAUGH = {"jawOpen": 0.5, "mouthSmileLeft": 1.0, "mouthSmileRight": 1.0, "mouthLowerDownLeft": 0.5, "mouthLowerDownRight": 0.5, "mouthUpperUpLeft": 0.16, "mouthUpperUpRight": 0.16, "cheekSquintLeft": 0.5, "cheekSquintRight": 0.5, "noseSneerLeft": 0.11, "noseSneerRight": 0.11}
Q = P.copy()
for k, w in LAUGH.items(): Q += w * T(k)
n = len(P); sb = np.zeros(n, bool); sb[np.asarray(ex["skinBehindTheLips"], int)] = True
key = {}; grp = np.arange(n)
for i in np.nonzero(part == 0)[0]: grp[i] = key.setdefault(tuple(np.round(P[i] * 1e6).astype(np.int64)), i)
sbg = np.zeros(n, bool); np.logical_or.at(sbg, grp, sb); sk = tris[(part[tris] == 0).all(1)]; G = grp[sk]
mixed = G[sbg[G].any(1) & ~sbg[G].all(1)]; ring = np.zeros(n, bool); ring[mixed.ravel()] = True; ring &= ~sbg
jaw = J[:, 1] < -0.008; upring = ring & ~jaw
show = G[~sbg[G].any(1)]; t1 = show[upring[show].any(1)]; r1 = np.zeros(n, bool); r1[t1.ravel()] = True; t2 = show[r1[show].any(1) & ~upring[show].any(1)]
def nrm(X, t):
    c = np.cross(X[t[:, 1]] - X[t[:, 0]], X[t[:, 2]] - X[t[:, 0]]); a = np.linalg.norm(c, axis=1); return c / np.maximum(a[:, None], 1e-15), a / 2
print("upper rim's ring places", int(upring.sum()), "showing triangles at it", len(t1), "the row over them", len(t2))
for nm, t in (("at the rim", t1), ("the row over", t2)):
    cx = Q[t].mean(1)[:, 0]; m = (cx * side > 0.004); n0, a0 = nrm(P, t[m]); n1, a1 = nrm(Q, t[m]); o = np.argsort(cx[m] * side)
    print(nm, "triangles on that side", int(m.sum()))
    bins = np.linspace(0.004, 0.036, 9)
    for lo, hi in zip(bins[:-1], bins[1:]):
        s = (cx[m] * side >= lo) & (cx[m] * side < hi)
        if s.any(): print(f"   |x| {lo*1e3:.0f}-{hi*1e3:.0f}: {int(s.sum())} tris, area mm2 {a1[s].sum()*1e6:.2f}; facing at the laugh (down, forward) middle {np.median(-n1[s,1]):.2f} {np.median(n1[s,2]):.2f}; at rest {np.median(-n0[s,1]):.2f} {np.median(n0[s,2]):.2f}; facing down over 0.5 at the laugh {int((-n1[s,1] > 0.5).sum())}, turned over (forward under 0) {int((n1[s,2] < 0).sum())}")
if len(sys.argv) > 3:
    print("ring points on that side, by |x|: place at the laugh (thousandths), and to its nearest showing neighbour over it (dy, dz) at the laugh and at rest; the first ring behind it (dy, dz)")
    nb = {}
    for t in show:
        for a in t:
            for b_ in t:
                if a != b_: nb.setdefault(int(a), set()).add(int(b_))
    nbh = {}
    for t in mixed:
        for a in t:
            for b_ in t:
                if a != b_: nbh.setdefault(int(a), set()).add(int(b_))
    rp = [i for i in np.nonzero(upring)[0] if Q[i, 0] * side > 0.004]; rp.sort(key=lambda i: Q[i, 0] * side)
    for i in rp:
        up = [j for j in nb.get(i, ()) if not upring[j]]; bh = [j for j in nbh.get(i, ()) if sbg[j]]
        if not up: continue
        j = max(up, key=lambda j: Q[j, 1]); k = min(bh, key=lambda k: np.linalg.norm(Q[k] - Q[i])) if bh else None
        print(f"   {i}: x {Q[i,0]*1e3:.1f} y {Q[i,1]*1e3:.1f} z {Q[i,2]*1e3:.1f} | over it: laugh ({(Q[j,1]-Q[i,1])*1e3:.2f}, {(Q[j,2]-Q[i,2])*1e3:.2f}) rest ({(P[j,1]-P[i,1])*1e3:.2f}, {(P[j,2]-P[i,2])*1e3:.2f})" + (f" | behind it: laugh ({(Q[k,1]-Q[i,1])*1e3:.2f}, {(Q[k,2]-Q[i,2])*1e3:.2f}) rest ({(P[k,1]-P[i,1])*1e3:.2f}, {(P[k,2]-P[i,2])*1e3:.2f})" if k is not None else ""))
if len(sys.argv) > 4:
    lowring = ring & jaw
    for i in rp:
        ch = [i]
        for _ in range(4):
            up = [j for j in nb.get(ch[-1], ()) if j not in ch and not upring[j] and P[j, 1] > P[ch[-1], 1] and abs(P[j, 0] - P[i, 0]) < 0.003]
            if not up: break
            ch.append(min(up, key=lambda j: abs(P[j, 0] - P[i, 0]) + 0.3 * abs(P[j, 1] - P[ch[-1], 1])))
        lr = np.nonzero(lowring)[0]; l = lr[np.argmin(np.abs(P[lr, 0] - P[i, 0]))]
        print(f"   {i} x {P[i,0]*1e3:.1f} REST profile up from the rim (y, z): " + " ".join(f"({P[j,1]*1e3:.1f}, {P[j,2]*1e3:.1f})" for j in ch) + f" | lower lip's rim there ({P[l,1]*1e3:.1f}, {P[l,2]*1e3:.1f})")
