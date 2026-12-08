"""lip_shade.py <folder with vince-head.{film,rough}.glb> <out folder> [<record json> [<json of a trial's numbers>]]

The corners' trial the readers read in the sheet m82 (lead's B2964: the head's base from here), made on a pair that is
already built: the vertex colour (COLOR_0, its three colours, not its fourth number) of the head's skin behind the lips'
line (the points the file names in extras.skinBehindTheLips, part 0) is multiplied by tripo.json's fit.lipShade.factor,
but for the points that go with the jaw (jawOpen's move under goesWithTheJawUnderM) and stand within keepLowerMiddleWithinM
of the middle at rest: the lower lip's middle, where lip_band.py's step lies, keeps its colour. No point is added, no place,
no move and no texel changes, and each file keeps its count of bytes. The line's own points (those of the skin behind that
share a triangle with the skin before it, places taken as one across a seam) keep their colour (lead's B2956 (4), B3009
(1)); lip_shade_row.py is the row. Where fit.lipShade.keepsWhatGoesWithTheJawUnderM names a tier, that tier's points whose
jawOpen move goes down by more than that keep their colour too, at any place (the lower lip's own wall out to the corners:
on rough they drew px under the right corner's box).
A fourth word is a JSON of a trial's own numbers, laid over tripo.json's and written into the record."""
import sys, os, json, struct, hashlib, subprocess
import numpy as np
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
C = json.load(open(os.path.join(HERE, "tripo.json")))["fit"]["lipShade"]
if len(sys.argv) > 4: C = {**C, **json.loads(sys.argv[4])}   # a trial's own numbers over the tool's, written into the record
DT = {5126: "<f4", 5121: "u1", 5123: "<u2", 5125: "<u4"}; W = {"SCALAR": 1, "VEC3": 3, "VEC4": 4, "VEC2": 2}


def one(src, dst, tier):
    raw = bytearray(open(src, "rb").read()); jl = struct.unpack_from("<I", raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
    head = [n for n in g["nodes"] if n.get("name") == "head"][0]; mesh = g["meshes"][head["mesh"]]; pr = mesh["primitives"][0]; ex = {**head.get("extras", {}), **mesh.get("extras", {})}
    def where(i):
        ac = g["accessors"][i]; bv = g["bufferViews"][ac["bufferView"]]; assert "sparse" not in ac and not bv.get("byteStride"); return b0 + bv.get("byteOffset", 0) + ac.get("byteOffset", 0), ac
    def dense(i):
        o, ac = where(i); return np.frombuffer(bytes(raw), DT[ac["componentType"]], ac["count"] * W[ac["type"]], o).reshape(-1, W[ac["type"]])
    P = dense(pr["attributes"]["POSITION"]).astype(np.float64); part = dense(pr["attributes"]["_PART"]).ravel().round().astype(int); n = len(P)
    names = list(mesh["extras"]["targetNames"]); ac = g["accessors"][pr["targets"][names.index("jawOpen")]["POSITION"]]; J = np.zeros((n, 3))
    assert "bufferView" not in ac, "jawOpen with dense moves: not read here"
    if "sparse" in ac:
        sp = ac["sparse"]; bi = g["bufferViews"][sp["indices"]["bufferView"]]; bv = g["bufferViews"][sp["values"]["bufferView"]]
        ix = np.frombuffer(bytes(raw), DT[sp["indices"]["componentType"]], sp["count"], b0 + bi.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0)).astype(int)
        J[ix] = np.frombuffer(bytes(raw), "<f4", sp["count"] * 3, b0 + bv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0)).reshape(-1, 3)
    sb = np.zeros(n, bool); sb[np.array(ex["skinBehindTheLips"], int)] = True; sb &= part == 0
    kept = sb & (J[:, 1] < C["goesWithTheJawUnderM"]) & (np.abs(P[:, 0]) < C["keepLowerMiddleWithinM"])
    if tier in C.get("keepsWhatGoesWithTheJawUnderM", {}): kept |= sb & (J[:, 1] < C["keepsWhatGoesWithTheJawUnderM"][tier])
    tris = dense(pr["indices"]).reshape(-1, 3).astype(int); key = {}; grp = np.arange(n)
    for i in np.nonzero(part == 0)[0]: grp[i] = key.setdefault(tuple(np.round(P[i] * 1e6).astype(np.int64)), i)
    sbg = np.zeros(n, bool); np.logical_or.at(sbg, grp, sb); G = grp[tris[(part[tris] == 0).all(1)]]; mixed = G[sbg[G].any(1) & ~sbg[G].all(1)]
    line = np.zeros(n, bool); line[mixed.ravel()] = True; line = line[grp] & sbg[grp] & (part == 0)
    f = np.ones(n); f[sb & ~kept & ~line] = C["factor"]
    o, ac = where(pr["attributes"]["COLOR_0"]); assert ac["componentType"] == 5121 and ac["type"] == "VEC4"
    col = np.frombuffer(bytes(raw), "u1", n * 4, o).reshape(-1, 4).copy(); was = col.copy(); col[:, :3] = np.round(col[:, :3] * f[:, None]).astype(np.uint8); raw[o:o + n * 4] = col.tobytes()
    open(dst, "wb").write(bytes(raw))
    return {"skinBehindTheLips": int(sb.sum()), "keptAtTheLowerMiddle": int(kept.sum()), "theLinesOwnPointsKept": int((line & sb & ~kept).sum()), "pointsWhoseColourChanged": int((col != was).any(1).sum()), "pointsWhoseColourChangedOutsideTheSkinBehind": int(((col != was).any(1) & ~sb).sum()),
            "bytesBeforeAndAfter": [os.path.getsize(src), os.path.getsize(dst)], "gitBlobBeforeAndAfter": [subprocess.check_output(["git", "hash-object", p]).decode().strip() for p in (src, dst)],
            "sha256After": hashlib.sha256(open(dst, "rb").read()).hexdigest()}


if __name__ == "__main__":
    src, dst = sys.argv[1], sys.argv[2]; os.makedirs(dst, exist_ok=True); out = {"lipShade": {k: v for k, v in C.items() if k != "note"}}
    for t in ("film", "rough"): out[t] = one(os.path.join(src, "vince-head.%s.glb" % t), os.path.join(dst, "vince-head.%s.glb" % t), t)
    if len(sys.argv) > 3: json.dump(out, open(sys.argv[3], "w"), indent=1)
    print(json.dumps(out))
