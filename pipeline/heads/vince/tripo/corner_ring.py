"""corner_ring.py <folder with vince-head.{film,rough}.glb> <out folder> [<record json>]

A trial at the mouth's corners (lead's B2956 (4)): places only, no colour, no point added, no shape's move changed, each
file keeps its count of bytes. The first ring behind the lips' line (the points of the skin behind the lips, part 0, that
share a triangle with the skin before the line) is moved, at the corners alone (rest |x| from overXM on), toward the line:
with the laugh's peak laid on (tripo.json's fit.cornerRing.laugh), each such point goes to the middle of the line's points
it shares triangles with, keeping the share `leave` of its way from there, and then backM away from the seat's eye (the
unit `towardTheEye`, in the head's own axes on the laugh's still), so that the triangles between the line and the ring
are narrow from the seat and lie behind the lip's edge. No point goes further than mostM, and the points of a triangle that
would turn over (at rest or at the laugh) go half as far until none does. The same move is written into
the rest place (every copy of a place moves alike), so every shape carries it."""
import sys, os, json, struct, hashlib, subprocess
import numpy as np
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
C = json.load(open(os.path.join(HERE, "tripo.json")))["fit"]["cornerRing"]
DT = {5126: "<f4", 5121: "u1", 5123: "<u2", 5125: "<u4"}; W = {"SCALAR": 1, "VEC3": 3, "VEC4": 4, "VEC2": 2}


def one(src, dst):
    raw = bytearray(open(src, "rb").read()); jl = struct.unpack_from("<I", raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
    head = [n for n in g["nodes"] if n.get("name") == "head"][0]; mesh = g["meshes"][head["mesh"]]; pr = mesh["primitives"][0]; ex = {**head.get("extras", {}), **mesh.get("extras", {})}
    def dense(i):
        ac = g["accessors"][i]; a = np.zeros((ac["count"], W[ac["type"]]))
        if "bufferView" in ac:
            bv = g["bufferViews"][ac["bufferView"]]; assert not bv.get("byteStride")
            a = np.frombuffer(bytes(raw), DT[ac["componentType"]], ac["count"] * W[ac["type"]], b0 + bv.get("byteOffset", 0) + ac.get("byteOffset", 0)).reshape(-1, W[ac["type"]]).astype(np.float64)
        if "sparse" in ac:
            sp = ac["sparse"]; bi = g["bufferViews"][sp["indices"]["bufferView"]]; bv = g["bufferViews"][sp["values"]["bufferView"]]
            ix = np.frombuffer(bytes(raw), DT[sp["indices"]["componentType"]], sp["count"], b0 + bi.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0)).astype(int)
            a = a.copy(); a[ix] = np.frombuffer(bytes(raw), "<f4", sp["count"] * 3, b0 + bv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0)).reshape(-1, 3)
        return a
    acp = g["accessors"][pr["attributes"]["POSITION"]]; bvp = g["bufferViews"][acp["bufferView"]]; op = b0 + bvp.get("byteOffset", 0) + acp.get("byteOffset", 0); assert "sparse" not in acp and not bvp.get("byteStride")
    n = acp["count"]; P32 = np.frombuffer(bytes(raw), "<f4", n * 3, op).reshape(-1, 3).copy(); P = P32.astype(np.float64)
    part = dense(pr["attributes"]["_PART"]).ravel().round().astype(int); tris = dense(pr["indices"]).reshape(-1, 3).astype(int); names = list(mesh["extras"]["targetNames"])
    Q = P.copy()
    for k, w in C["laugh"].items(): Q += w * dense(pr["targets"][names.index(k)]["POSITION"])
    sb = np.zeros(n, bool); sb[np.array(ex["skinBehindTheLips"], int)] = True; sb &= part == 0
    key = {}; grp = np.arange(n)
    for i in np.nonzero(part == 0)[0]: grp[i] = key.setdefault(tuple(np.round(P[i] * 1e6).astype(np.int64)), i)
    sbg = np.zeros(n, bool); np.logical_or.at(sbg, grp, sb); T = grp[tris[(part[tris] == 0).all(1)]]; mixed = T[sbg[T].any(1) & ~sbg[T].all(1)]
    near = {}
    for t in mixed:
        for a in t:
            if sbg[a]: near.setdefault(int(a), set()).update(int(b) for b in t if not sbg[b])
    e = np.array(C["towardTheEye"], float); e /= np.linalg.norm(e); move = np.zeros((n, 3)); went = []
    for a, fr in near.items():
        if abs(P[a, 0]) < C["overXM"]: continue
        q = Q[sorted(fr)].mean(0); d = (q + C["leave"] * (Q[a] - q) - C["backM"] * e) - Q[a]; L = np.linalg.norm(d)
        if L > C["mostM"]: d *= C["mostM"] / L
        move[a] = d; went.append(min(L, C["mostM"]))
    D = Q - P; nrm = lambda X: np.cross(X[tris[:, 1]] - X[tris[:, 0]], X[tris[:, 2]] - X[tris[:, 0]]); r0 = nrm(P); l0 = nrm(Q); halved = 0
    for _ in range(12):                                                 # no triangle may turn over, at rest or at the laugh: the points of one that does go half as far
        X = P + move[grp]; bad = ((r0 * nrm(X)).sum(1) < 0) | ((l0 * nrm(X + D)).sum(1) < 0)
        if not bad.any(): break
        hit = np.zeros(n, bool); hit[grp[tris[bad].ravel()]] = True; hit &= np.abs(move).max(1) > 0; move[hit] *= 0.5; halved += int(hit.sum())
    move = move[grp]; moved = np.abs(move).max(1) > 0; P32[moved] = (P[moved] + move[moved]).astype("<f4"); assert (part[moved] == 0).all()
    went = [float(np.linalg.norm(move[a])) for a in near if np.abs(move[a]).max() > 0]
    lo, hi = np.array(acp["min"]), np.array(acp["max"]); assert (P32.min(0) >= lo - 1e-9).all() and (P32.max(0) <= hi + 1e-9).all(), "a moved place leaves the box written in the file"
    raw[op:op + n * 12] = P32.tobytes(); open(dst, "wb").write(bytes(raw))
    X = P32.astype(np.float64); cs = (r0 * nrm(X)).sum(1); cl = (l0 * nrm(X + D)).sum(1)
    return {"firstRingPlaces": len(near), "ofThemAtTheCornersMoved": len(went), "pointsMovedWithTheirCopies": int(moved.sum()), "moveMmLeastMiddleMost": [round(float(v) * 1e3, 3) for v in (min(went), float(np.median(went)), max(went))] if went else None,
            "trianglesTurnedOverAtRestAndAtTheLaugh": [int((cs < 0).sum()), int((cl < 0).sum())], "timesAPointsMoveWasHalved": halved, "bytesBeforeAndAfter": [os.path.getsize(src), os.path.getsize(dst)],
            "gitBlobBeforeAndAfter": [subprocess.check_output(["git", "hash-object", p]).decode().strip() for p in (src, dst)], "sha256After": hashlib.sha256(open(dst, "rb").read()).hexdigest()}


if __name__ == "__main__":
    src, dst = sys.argv[1], sys.argv[2]; os.makedirs(dst, exist_ok=True); out = {"cornerRing": {k: v for k, v in C.items() if k != "note"}}
    for t in ("film", "rough"): out[t] = one(os.path.join(src, "vince-head.%s.glb" % t), os.path.join(dst, "vince-head.%s.glb" % t))
    if len(sys.argv) > 3: json.dump(out, open(sys.argv[3], "w"), indent=1)
    print(json.dumps(out))
