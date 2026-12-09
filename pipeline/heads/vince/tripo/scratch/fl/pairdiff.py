"""scratch: pairdiff.py <pair a> <pair b>: by part, the points whose rest place or whose shape's move differs."""
import sys, json, struct, numpy as np
DT = {5126: "<f4", 5121: "u1", 5123: "<u2", 5125: "<u4"}; W = {"SCALAR": 1, "VEC3": 3, "VEC4": 4, "VEC2": 2}
def rd(f):
    raw = open(f, "rb").read(); jl = struct.unpack_from("<I", raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
    head = [n for n in g["nodes"] if n.get("name") == "head"][0]; mesh = g["meshes"][head["mesh"]]; pr = mesh["primitives"][0]
    def dense(i):
        ac = g["accessors"][i]; n = ac["count"] * W[ac["type"]]
        if "bufferView" in ac:
            bv = g["bufferViews"][ac["bufferView"]]; a = np.frombuffer(raw, DT[ac["componentType"]], n, b0 + bv.get("byteOffset", 0) + ac.get("byteOffset", 0)).reshape(-1, W[ac["type"]]).astype(np.float64)
        else: a = np.zeros((ac["count"], W[ac["type"]]))
        if "sparse" in ac:
            sp = ac["sparse"]; bi = g["bufferViews"][sp["indices"]["bufferView"]]; bv = g["bufferViews"][sp["values"]["bufferView"]]
            ix = np.frombuffer(raw, DT[sp["indices"]["componentType"]], sp["count"], b0 + bi.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0)).astype(int)
            a = a.copy(); a[ix] = np.frombuffer(raw, "<f4", sp["count"] * 3, b0 + bv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0)).reshape(-1, 3)
        return a
    names = list(mesh["extras"]["targetNames"])
    return dense(pr["attributes"]["POSITION"]), dense(pr["attributes"]["_PART"]).ravel().round().astype(int), dense(pr["attributes"]["COLOR_0"]) if "COLOR_0" in pr["attributes"] else None, {n: dense(t["POSITION"]) for n, t in zip(names, pr["targets"])}, len(raw)
for t in ("film", "rough"):
    Pa, pa, ca, Ta, la = rd(f"{sys.argv[1]}/vince-head.{t}.glb"); Pb, pb, cb, Tb, lb = rd(f"{sys.argv[2]}/vince-head.{t}.glb")
    print(t, "bytes", la, "->", lb, "points", len(Pa), "->", len(Pb))
    if len(Pa) != len(Pb): continue
    parts = sorted(set(pa)); rest = np.abs(Pa - Pb).max(1) > 1e-9; col = (np.abs(ca - cb).max(1) > 0) if ca is not None and cb is not None else np.zeros(len(Pa), bool)
    mv = {n: np.abs(Ta[n] - Tb[n]).max(1) > 1e-9 for n in Ta}; anym = np.zeros(len(Pa), bool)
    for n in mv: anym |= mv[n]
    for p in parts:
        m = pa == p; print(f"  part {p}: {int(m.sum())} points; rest place differs {int((rest & m).sum())}; a shape's move differs {int((anym & m).sum())}; COLOR_0 differs {int((col & m).sum())}; _PART differs {int(((pa != pb) & m).sum())}")
    print("  shapes whose moves differ:", {n: int(v.sum()) for n, v in mv.items() if v.any()})
