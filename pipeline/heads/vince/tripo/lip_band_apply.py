"""lip_band_apply.py <folder with vince-head.{film,rough}.glb> <out folder> [<record json> [<json of a trial's numbers>]]

Makes lip_band.py's step (tripo.json's fit.lipBand) on a pair that is already built: the moves of the step's shapes are
changed in place in each file, no point is added, no rest place and no texel changes, and each file keeps its count of
bytes (the least and greatest written beside each shape's moves in the file's text are left as they were). For trials on a pair (lead's B2884 (3)(a), (4)); a named pair is built by fit_head.py."""
import sys, os, json, struct, hashlib, subprocess
import numpy as np
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import lip_band
C = json.load(open(os.path.join(HERE, "tripo.json")))["fit"]["lipBand"]
if len(sys.argv) > 4: C = {**C, **json.loads(sys.argv[4])}   # a trial's own numbers over the step's, written into the record's "step"
DT = {5126: "<f4", 5121: "u1", 5123: "<u2", 5125: "<u4"}; W = {"SCALAR": 1, "VEC3": 3, "VEC4": 4, "VEC2": 2}


def one(src, dst):
    raw = bytearray(open(src, "rb").read()); jl = struct.unpack_from("<I", raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
    head = [n for n in g["nodes"] if n.get("name") == "head"][0]; mesh = g["meshes"][head["mesh"]]; pr = mesh["primitives"][0]; ex = {**head.get("extras", {}), **mesh.get("extras", {})}
    def dense(i):
        ac = g["accessors"][i]; bv = g["bufferViews"][ac["bufferView"]]; assert bv.get("byteStride") is None or ac["type"] != "VEC3" or bv["byteStride"] == 12
        return np.frombuffer(bytes(raw), DT[ac["componentType"]], ac["count"] * W[ac["type"]], b0 + bv.get("byteOffset", 0) + ac.get("byteOffset", 0)).reshape(-1, W[ac["type"]])
    P = dense(pr["attributes"]["POSITION"]).astype(np.float64); part = dense(pr["attributes"]["_PART"]).ravel().round().astype(int); tris = dense(pr["indices"]).reshape(-1, 3).astype(int)
    names = list(mesh["extras"]["targetNames"]); tg = []; at = []
    for t in pr["targets"]:
        ac = g["accessors"][t["POSITION"]]
        if "sparse" not in ac:
            assert "bufferView" not in ac, "a shape with dense moves: not this step's to change"; tg.append((np.zeros(0, int), np.zeros((0, 3), "<f4"))); at.append(None); continue
        sp = ac["sparse"]; bi = g["bufferViews"][sp["indices"]["bufferView"]]; bv = g["bufferViews"][sp["values"]["bufferView"]]; o = b0 + bv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0)
        ix = np.frombuffer(bytes(raw), DT[sp["indices"]["componentType"]], sp["count"], b0 + bi.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0)).astype(int)
        tg.append((ix, np.frombuffer(bytes(raw), "<f4", sp["count"] * 3, o).reshape(-1, 3).copy())); at.append((o, ac))
    tg2, rec = lip_band.tuck(P, tris, part, ex["skinBehindTheLips"], tg, names, C)
    assert not any(v for v in rec["pointsNewToAShapesList"].values() if v), ("a moved point is not in a shape's list; the file would grow", rec["pointsNewToAShapesList"])
    for nm in C["shapes"]:
        k = names.index(nm); o, ac = at[k]; ix, d = tg2[k]; assert np.array_equal(ix, tg[k][0]); d = d.astype("<f4"); raw[o:o + d.nbytes] = d.tobytes()
    open(dst, "wb").write(bytes(raw))
    rec.update({"bytesBefore": os.path.getsize(src), "bytesAfter": os.path.getsize(dst), "sha256Before": hashlib.sha256(open(src, "rb").read()).hexdigest(), "sha256After": hashlib.sha256(open(dst, "rb").read()).hexdigest(), "points": int(len(P))})
    return rec


if __name__ == "__main__":
    src, dst = sys.argv[1:3]; os.makedirs(dst, exist_ok=True); out = {"what": "lip_band.py's step made on a built pair, in place (a trial)", "commit": subprocess.run(["git", "-C", HERE, "rev-parse", "HEAD"], capture_output=True, text=True).stdout.strip(),
                                                              "changes": "zero +changes" if not subprocess.run(["git", "-C", HERE, "status", "--porcelain"], capture_output=True, text=True).stdout.strip() else "+changes", "headMirrored": False, "step": C}
    for t in ("film", "rough"):
        out[t] = one(os.path.join(src, f"vince-head.{t}.glb"), os.path.join(dst, f"vince-head.{t}.glb"))
    if len(sys.argv) > 3:
        json.dump(out, open(sys.argv[3], "w"), indent=1)
    print(json.dumps({t: {k: out[t][k] for k in ("frontRowAndUnderItRaised", "bandLaidBehind", "bytesBefore", "bytesAfter")} for t in ("film", "rough")}))
