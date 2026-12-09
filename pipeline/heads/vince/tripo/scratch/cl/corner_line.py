"""corner_line.py <folder with vince-head.{film,rough}.glb> <out folder> [<record json> [<json of a trial's numbers>]]

A trial by places (lead's B3121 (7): one corner trial, the 2 px limit on the lips' outline lifted inside the two corner
boxes alone), made on a pair that is already built: at the two corners the line's own points (the points of
extras.skinBehindTheLips, part 0, that share a triangle with the skin before the line; places taken as one across a
seam) move, in jawOpen's move alone, toward the first ring behind the line (the points of the skin behind that share a
triangle with one of the line's own). From fromM to each side of the middle at rest the move begins, from fullM it is
whole. With the step whole (jawOpen 1 / share) a line point stands the share `toward` of the way from where jawOpen
alone puts it to the middle of where jawOpen alone puts its ring points: the row of triangles between the line and
the ring, the only row that carries the line's unshaded colour, is drawn that much narrower, and the skin before the
line reaches that much further in. With toward 0.5 the line stands on the ring at jawOpen 1 and does not pass it. The
ring keeps its places and its moves. Moved, not shaded: no colour changes (lead's B2956 (4)). No point is added, no
rest place and no texel changes; each file keeps its count of bytes (the least and greatest written beside jawOpen's
moves in the file's text are left as they were). A point that is not in jawOpen's list stays.
A fourth word is a JSON of a trial's own numbers, laid over the ones below and written into the record."""
import sys, os, json, struct, hashlib, subprocess
import numpy as np
sys.dont_write_bytecode = True
C = {"share": 2.0, "fromM": 0.014, "fullM": 0.022, "toward": 0.5}
if len(sys.argv) > 4: C = {**C, **json.loads(sys.argv[4])}
DT = {5126: "<f4", 5121: "u1", 5123: "<u2", 5125: "<u4"}; W = {"SCALAR": 1, "VEC3": 3, "VEC4": 4, "VEC2": 2}


def one(src, dst):
    raw = bytearray(open(src, "rb").read()); jl = struct.unpack_from("<I", raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
    head = [n for n in g["nodes"] if n.get("name") == "head"][0]; mesh = g["meshes"][head["mesh"]]; pr = mesh["primitives"][0]; ex = {**head.get("extras", {}), **mesh.get("extras", {})}
    def dense(i):
        ac = g["accessors"][i]; bv = g["bufferViews"][ac["bufferView"]]; assert "sparse" not in ac and not bv.get("byteStride")
        return np.frombuffer(bytes(raw), DT[ac["componentType"]], ac["count"] * W[ac["type"]], b0 + bv.get("byteOffset", 0) + ac.get("byteOffset", 0)).reshape(-1, W[ac["type"]])
    P = dense(pr["attributes"]["POSITION"]).astype(np.float64); part = dense(pr["attributes"]["_PART"]).ravel().round().astype(int); tris = dense(pr["indices"]).reshape(-1, 3).astype(int); n = len(P)
    names = list(mesh["extras"]["targetNames"]); ac = g["accessors"][pr["targets"][names.index("jawOpen")]["POSITION"]]; assert "sparse" in ac and "bufferView" not in ac, "jawOpen's moves are not a sparse list: not this tool's to change"
    sp = ac["sparse"]; bi = g["bufferViews"][sp["indices"]["bufferView"]]; bv = g["bufferViews"][sp["values"]["bufferView"]]; o = b0 + bv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0)
    ix = np.frombuffer(bytes(raw), DT[sp["indices"]["componentType"]], sp["count"], b0 + bi.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0)).astype(int)
    val = np.frombuffer(bytes(raw), "<f4", sp["count"] * 3, o).reshape(-1, 3).copy(); slot = np.full(n, -1); slot[ix] = np.arange(len(ix))
    sb = np.zeros(n, bool); sb[np.array(ex["skinBehindTheLips"], int)] = True; sb &= part == 0
    key = {}; grp = np.arange(n)
    for i in np.nonzero(part == 0)[0]: grp[i] = key.setdefault(tuple(np.round(P[i] * 1e6).astype(np.int64)), i)
    sbg = np.zeros(n, bool); np.logical_or.at(sbg, grp, sb); G = grp[tris[(part[tris] == 0).all(1)]]; mixed = G[sbg[G].any(1) & ~sbg[G].all(1)]
    lineg = np.zeros(n, bool); lineg[mixed.ravel()] = True; lineg &= sbg   # by the group's first point
    J = np.zeros((n, 3)); J[ix] = val; nb = {}
    for t in G[sbg[G].all(1) & lineg[G].any(1) & ~lineg[G].all(1)]:
        for a in t:
            if not lineg[a]: nb.setdefault(int(a), set()).update(int(b) for b in t if lineg[b])
    ring = {}
    for a, ls in nb.items():
        for l in ls: ring.setdefault(l, set()).add(a)
    X = P + J / C["share"]                                     # where jawOpen alone puts each point with the step whole
    dg = np.zeros((n, 3)); d = np.zeros((n, 3)); moved = 0; stays = 0; most = 0.0; upper = 0
    for a in np.nonzero(lineg)[0]:
        w = float(np.clip((abs(P[a, 0]) - C["fromM"]) / (C["fullM"] - C["fromM"]), 0, 1)); w = w * w * (3 - 2 * w)
        if w > 0 and int(a) in ring: dg[a] = w * C["toward"] * (X[sorted(ring[int(a)])].mean(0) - X[a]); upper += 1
    for a in np.nonzero(np.abs(dg).max(1) > 0)[0]:
        mem = np.nonzero((grp == a) & (part == 0))[0]
        if (slot[mem] < 0).any(): stays += 1; continue
        d[mem] = dg[a]; moved += 1; most = max(most, float(np.linalg.norm(dg[a])))
    mv = np.abs(d).max(1) > 0; val[slot[mv]] += (C["share"] * d[mv]).astype("<f4"); raw[o:o + val.nbytes] = val.astype("<f4").tobytes()
    open(dst, "wb").write(bytes(raw))
    return {"theLinesOwnPlaces": int(lineg.sum()), "ofThemAtTheCornersWithARingBehind": upper, "ringPlacesBehindTheLineThatStay": len(nb), "placesMoved": moved, "placesNotInJawOpensListThatStay": stays, "pointsMoved": int(mv.sum()), "greatestMoveWithTheStepWholeM": most, "coloursChanged": 0,
            "bytesBeforeAndAfter": [os.path.getsize(src), os.path.getsize(dst)], "gitBlobBeforeAndAfter": [subprocess.check_output(["git", "hash-object", p]).decode().strip() for p in (src, dst)], "sha256After": hashlib.sha256(open(dst, "rb").read()).hexdigest()}


if __name__ == "__main__":
    src, dst = sys.argv[1], sys.argv[2]; os.makedirs(dst, exist_ok=True); HERE = os.path.dirname(os.path.abspath(__file__)); git = lambda *a: subprocess.run(["git", "-C", HERE, *a], capture_output=True, text=True).stdout.strip()
    out = {"what": __doc__.split("\n", 2)[2].strip().replace("\n", " "), "commit": git("rev-parse", "HEAD"), "changes": "zero +changes" if not git("status", "--porcelain") else "+changes", "headMirrored": False, "step": dict(C)}
    for t in ("film", "rough"): out[t] = one(os.path.join(src, "vince-head.%s.glb" % t), os.path.join(dst, "vince-head.%s.glb" % t))
    if len(sys.argv) > 3: json.dump(out, open(sys.argv[3], "w"), indent=1)
    print(json.dumps({k: v for k, v in out.items() if k != "what"}))
