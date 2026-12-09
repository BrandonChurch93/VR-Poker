"""scratch: aa_read.py <glb>: the upper lip's fold points against the rim at their x, at rest and in viseme_aa at 1."""
import sys, json, struct, numpy as np
DT = {5126: "<f4", 5121: "u1", 5123: "<u2", 5125: "<u4"}; W = {"SCALAR": 1, "VEC3": 3, "VEC4": 4, "VEC2": 2}
raw = open(sys.argv[1], "rb").read(); jl = struct.unpack_from("<I", raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
head = [n for n in g["nodes"] if n.get("name") == "head"][0]; mesh = g["meshes"][head["mesh"]]; pr = mesh["primitives"][0]; ex = {**head.get("extras", {}), **mesh.get("extras", {})}
def dense(i):
    ac = g["accessors"][i]; n = ac["count"] * W[ac["type"]]
    a = np.zeros((ac["count"], W[ac["type"]]))
    if "bufferView" in ac:
        bv = g["bufferViews"][ac["bufferView"]]; a = np.frombuffer(raw, DT[ac["componentType"]], n, b0 + bv.get("byteOffset", 0) + ac.get("byteOffset", 0)).reshape(-1, W[ac["type"]]).astype(np.float64)
    if "sparse" in ac:
        sp = ac["sparse"]; bi = g["bufferViews"][sp["indices"]["bufferView"]]; bv = g["bufferViews"][sp["values"]["bufferView"]]
        ix = np.frombuffer(raw, DT[sp["indices"]["componentType"]], sp["count"], b0 + bi.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0)).astype(int)
        a = a.copy(); a[ix] = np.frombuffer(raw, "<f4", sp["count"] * 3, b0 + bv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0)).reshape(-1, 3)
    return a
names = list(mesh["extras"]["targetNames"]); P = dense(pr["attributes"]["POSITION"]); part = dense(pr["attributes"]["_PART"]).ravel().round().astype(int); tris = dense(pr["indices"]).reshape(-1, 3).astype(int)
T = lambda n: dense(pr["targets"][names.index(n)]["POSITION"]); J = T("jawOpen"); A = T("viseme_aa")
n = len(P); sb = np.zeros(n, bool); sb[np.asarray(ex["skinBehindTheLips"], int)] = True
key = {}; grp = np.arange(n)
for i in np.nonzero(part == 0)[0]: grp[i] = key.setdefault(tuple(np.round(P[i] * 1e6).astype(np.int64)), i)
sbg = np.zeros(n, bool); np.logical_or.at(sbg, grp, sb); G = grp[tris[(part[tris] == 0).all(1)]]
mixed = G[sbg[G].any(1) & ~sbg[G].all(1)]; ring = np.zeros(n, bool); ring[mixed.ravel()] = True; ring &= ~sbg
jaw = J[:, 1] < -0.008; up_ring = np.nonzero(ring & ~jaw)[0]; up_fold = np.unique(grp[np.nonzero(sb & ~jaw)[0]])
print("points", n, "behind", int(sb.sum()), "upper fold places", len(up_fold), "upper rim's ring points", len(up_ring), "lower fold", int((sb & jaw).sum()))
for nm, Q in (("rest", P), ("viseme_aa", P + A)):
    o = np.argsort(Q[up_ring, 0]); rx = Q[up_ring[o], 0]; ry = Q[up_ring[o], 1]; rz = Q[up_ring[o], 2]
    und = np.interp(Q[up_fold, 0], rx, ry) - Q[up_fold, 1]; beh = np.interp(Q[up_fold, 0], rx, rz) - Q[up_fold, 2]
    first = np.zeros(n, bool); first[mixed.ravel()] = True; f1 = first[up_fold]
    print(nm, "under the rim over 0.5 mm:", int((und > 5e-4).sum()), "deepest mm", round(float(und.max() * 1e3), 2), "| first ring", int(f1.sum()), "of them under", int((und[f1] > 5e-4).sum()))
    if nm == "viseme_aa":
        for i in np.argsort(-und)[:22]: print("   point", int(up_fold[i]), "x mm", round(float(Q[up_fold[i], 0] * 1e3), 1), "under mm", round(float(und[i] * 1e3), 2), "behind mm", round(float(beh[i] * 1e3), 2), "first ring" if f1[i] else "", "aa's move mm", np.round(A[up_fold[i]] * 1e3, 2).tolist())
