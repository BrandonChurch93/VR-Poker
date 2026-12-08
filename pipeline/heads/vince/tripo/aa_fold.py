"""aa_fold.py <folder with vince-head.{film,rough}.glb> <out folder> [<record json> [<json of a trial's numbers>]]

A trial by places (lead's B3009 (2), B3084 (3), B3121 (7): rough's speechAa, in viseme_aa's move alone), made on a pair
that is already built. With viseme_aa whole, on the tiers named, the points of the skin behind the lips that do not go
with the jaw (jawOpen's move not under jawUnderM: the upper lip's fold) and stand under the upper lip's rim are lifted,
in viseme_aa's move alone, to stand leaveM under it (a leaveM under 0: over it). The rim is the points of the skin
before the line that share a triangle with the line's own and do not go with the jaw, as viseme_aa puts them, read
across the mouth by x; a fold point outside the rim's width stays. Places are taken as one across a seam. No point is
added, no rest place, no colour and no texel changes; each file keeps its count of bytes (the least and greatest
written beside viseme_aa's moves in the file's text are left as they were). A point that is not in viseme_aa's list
stays. A tier not named is copied byte for byte.
A fourth word is a JSON of a trial's own numbers, laid over the ones below and written into the record."""
import sys, os, json, struct, hashlib, subprocess
import numpy as np
sys.dont_write_bytecode = True
C = {"tiers": ["rough"], "leaveM": -0.0005, "jawUnderM": -0.008}
if len(sys.argv) > 4: C = {**C, **json.loads(sys.argv[4])}
DT = {5126: "<f4", 5121: "u1", 5123: "<u2", 5125: "<u4"}; W = {"SCALAR": 1, "VEC3": 3, "VEC4": 4, "VEC2": 2}


def one(src, dst):
    raw = bytearray(open(src, "rb").read()); jl = struct.unpack_from("<I", raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
    head = [n for n in g["nodes"] if n.get("name") == "head"][0]; mesh = g["meshes"][head["mesh"]]; pr = mesh["primitives"][0]; ex = {**head.get("extras", {}), **mesh.get("extras", {})}
    def dense(i):
        ac = g["accessors"][i]; bv = g["bufferViews"][ac["bufferView"]]; assert "sparse" not in ac and not bv.get("byteStride")
        return np.frombuffer(bytes(raw), DT[ac["componentType"]], ac["count"] * W[ac["type"]], b0 + bv.get("byteOffset", 0) + ac.get("byteOffset", 0)).reshape(-1, W[ac["type"]])
    P = dense(pr["attributes"]["POSITION"]).astype(np.float64); part = dense(pr["attributes"]["_PART"]).ravel().round().astype(int); tris = dense(pr["indices"]).reshape(-1, 3).astype(int); n = len(P)
    names = list(mesh["extras"]["targetNames"])
    def moves(nm):
        ac = g["accessors"][pr["targets"][names.index(nm)]["POSITION"]]; assert "sparse" in ac and "bufferView" not in ac, nm + "'s moves are not a sparse list: not this tool's to change"
        sp = ac["sparse"]; bi = g["bufferViews"][sp["indices"]["bufferView"]]; bv = g["bufferViews"][sp["values"]["bufferView"]]; o = b0 + bv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0)
        ix = np.frombuffer(bytes(raw), DT[sp["indices"]["componentType"]], sp["count"], b0 + bi.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0)).astype(int)
        return ix, np.frombuffer(bytes(raw), "<f4", sp["count"] * 3, o).reshape(-1, 3).copy(), o
    jx, jv, _ = moves("jawOpen"); ix, val, o = moves("viseme_aa"); slot = np.full(n, -1); slot[ix] = np.arange(len(ix)); J = np.zeros((n, 3)); J[jx] = jv; A = np.zeros((n, 3)); A[ix] = val
    sb = np.zeros(n, bool); sb[np.array(ex["skinBehindTheLips"], int)] = True; sb &= part == 0
    key = {}; grp = np.arange(n)
    for i in np.nonzero(part == 0)[0]: grp[i] = key.setdefault(tuple(np.round(P[i] * 1e6).astype(np.int64)), i)
    sbg = np.zeros(n, bool); np.logical_or.at(sbg, grp, sb); G = grp[tris[(part[tris] == 0).all(1)]]; mixed = G[sbg[G].any(1) & ~sbg[G].all(1)]
    rim = np.zeros(n, bool); rim[mixed.ravel()] = True; rim &= ~sbg; jaw = J[:, 1] < C["jawUnderM"]; fold = sbg[grp] & (part == 0) & ~jaw[grp]
    Q = P + A; r = np.nonzero(rim & ~jaw)[0]; r = r[np.argsort(Q[r, 0])]; under = np.interp(Q[:, 0], Q[r, 0], Q[r, 1]) - Q[:, 1]
    lift = np.where(fold & (Q[:, 0] > Q[r, 0].min()) & (Q[:, 0] < Q[r, 0].max()), np.clip(under - C["leaveM"], 0, None), 0.0)[grp] * (part == 0)   # copies go with their place
    want = lift > 1e-9; mv = want & (slot >= 0); val[slot[mv], 1] += lift[mv].astype("<f4"); raw[o:o + val.nbytes] = val.astype("<f4").tobytes()
    open(dst, "wb").write(bytes(raw))
    return {"theUpperRimsPlaces": int(len(r)), "foldPoints": int(fold.sum()), "pointsLifted": int(mv.sum()), "pointsNotInVisemeAasListThatStay": int((want & (slot < 0)).sum()), "greatestLiftM": float(lift[mv].max()) if mv.any() else 0.0, "coloursChanged": 0,
            "bytesBeforeAndAfter": [os.path.getsize(src), os.path.getsize(dst)], "gitBlobBeforeAndAfter": [subprocess.check_output(["git", "hash-object", p]).decode().strip() for p in (src, dst)], "sha256After": hashlib.sha256(open(dst, "rb").read()).hexdigest()}


def copy(src, dst):
    open(dst, "wb").write(open(src, "rb").read())
    return {"copiedByteForByte": True, "bytesBeforeAndAfter": [os.path.getsize(src), os.path.getsize(dst)], "gitBlobBeforeAndAfter": [subprocess.check_output(["git", "hash-object", p]).decode().strip() for p in (src, dst)]}


if __name__ == "__main__":
    src, dst = sys.argv[1], sys.argv[2]; os.makedirs(dst, exist_ok=True); HERE = os.path.dirname(os.path.abspath(__file__)); git = lambda *a: subprocess.run(["git", "-C", HERE, *a], capture_output=True, text=True).stdout.strip()
    out = {"what": __doc__.split("\n", 2)[2].strip().replace("\n", " "), "commit": git("rev-parse", "HEAD"), "changes": "zero +changes" if not git("status", "--porcelain") else "+changes", "headMirrored": False, "step": dict(C)}
    for t in ("film", "rough"): out[t] = (one if t in C["tiers"] else copy)(os.path.join(src, "vince-head.%s.glb" % t), os.path.join(dst, "vince-head.%s.glb" % t))
    if len(sys.argv) > 3: json.dump(out, open(sys.argv[3], "w"), indent=1)
    print(json.dumps({k: v for k, v in out.items() if k != "what"}))
