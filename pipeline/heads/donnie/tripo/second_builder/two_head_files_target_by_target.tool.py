# B7355 (6): TWO HEAD FILES, TARGET BY TARGET, BY FILE (no draw). Reads the mesh named "head" of two .glb files:
# its rest points, its place in the colour picture (TEXCOORD_0) and every target's moves (sparse rows are laid
# out in full). The two files may hold different counts of points, so points are PAIRED by TEXCOORD_0 (exact
# bytes; where several points share one place they are paired in order, as many as the lesser count); points
# not paired are counted and left out. A target DIFFERS where a paired point's move differs by more than
# <bound mm> (default 0.001); "mostMm" is the greatest length of the difference of the two moves. Units: the
# file's own (metres), times 1,000.
# usage: python3 two_head_files_target_by_target.tool.py <a.glb> <b.glb> <out.json> [bound mm]
import json, struct, sys
import numpy as np
CT = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
NC = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}
def load(p):
    d = open(p, "rb").read()
    n = struct.unpack("<I", d[12:16])[0]
    j = json.loads(d[20:20 + n])
    b = d[20 + n + 8:]
    def view(bv, ct, nc, count, off=0):
        v = j["bufferViews"][bv]
        dt = np.dtype(CT[ct]).newbyteorder("<")
        st = v.get("byteStride") or dt.itemsize * nc
        base = v.get("byteOffset", 0) + off
        if st == dt.itemsize * nc:
            return np.frombuffer(b, dt, count * nc, base).reshape(count, nc)
        return np.stack([np.frombuffer(b, dt, nc, base + i * st) for i in range(count)])
    def acc(i):
        a = j["accessors"][i]
        nc = NC[a["type"]]
        if "bufferView" in a:
            x = np.array(view(a["bufferView"], a["componentType"], nc, a["count"], a.get("byteOffset", 0)))
        else:
            x = np.zeros((a["count"], nc), CT[a["componentType"]])
        if "sparse" in a:
            s = a["sparse"]
            ix = view(s["indices"]["bufferView"], s["indices"]["componentType"], 1, s["count"], s["indices"].get("byteOffset", 0)).reshape(-1)
            x[ix.astype(np.int64)] = view(s["values"]["bufferView"], a["componentType"], nc, s["count"], s["values"].get("byteOffset", 0))
        return x
    m = [m for m in j["meshes"] if m["name"] == "head"]
    assert len(m) == 1 and len(m[0]["primitives"]) == 1
    pr = m[0]["primitives"][0]
    names = m[0].get("extras", {}).get("targetNames") or []
    assert len(names) == len(pr.get("targets", []))
    return {"pos": acc(pr["attributes"]["POSITION"]).astype(np.float64), "uv": acc(pr["attributes"]["TEXCOORD_0"]),
            "targets": {nm: acc(t["POSITION"]).astype(np.float64) for nm, t in zip(names, pr["targets"])}}
def pair(ua, ub):
    from collections import defaultdict
    da, db = defaultdict(list), defaultdict(list)
    for i, u in enumerate(ua): da[u.tobytes()].append(i)
    for i, u in enumerate(ub): db[u.tobytes()].append(i)
    ia, ib, shared = [], [], 0
    for k, la in da.items():
        lb = db.get(k)
        if not lb: continue
        n = min(len(la), len(lb))
        if len(la) > 1 or len(lb) > 1: shared += n
        ia += la[:n]; ib += lb[:n]
    return np.array(ia), np.array(ib), shared
A, B = load(sys.argv[1]), load(sys.argv[2])
bound = float(sys.argv[4]) if len(sys.argv) > 4 else 0.001
ia, ib, shared = pair(A["uv"], B["uv"])
rep = {"a": sys.argv[1], "b": sys.argv[2], "boundMm": bound, "pointsA": len(A["pos"]), "pointsB": len(B["pos"]), "paired": len(ia),
       "pairedWhereAPlaceIsHeldBySeveral": shared, "notPairedA": len(A["pos"]) - len(ia), "notPairedB": len(B["pos"]) - len(ib),
       "targetsA": len(A["targets"]), "targetsB": len(B["targets"]),
       "namesOnlyInA": sorted(set(A["targets"]) - set(B["targets"])), "namesOnlyInB": sorted(set(B["targets"]) - set(A["targets"]))}
ext = A["pos"].max(0) - A["pos"].min(0)
rep["extentOfAInFileUnits"] = [round(float(v), 4) for v in ext]
def cmp(x, y):
    dl = np.linalg.norm(x[ia] - y[ib], axis=1) * 1000.0
    k = int(dl.argmax())
    return {"pointsOverTheBound": int((dl > bound).sum()), "mostMm": round(float(dl.max()), 4), "atARestPointOfA_mm": [round(float(v) * 1000, 1) for v in A["pos"][ia[k]]]}
rep["rest"] = cmp(A["pos"], B["pos"])
rows = []
for nm in A["targets"]:
    if nm not in B["targets"]: continue
    c = cmp(A["targets"][nm], B["targets"][nm]); c["target"] = nm
    c["greatestMoveA_mm"] = round(float(np.linalg.norm(A["targets"][nm], axis=1).max()) * 1000, 3)
    c["greatestMoveB_mm"] = round(float(np.linalg.norm(B["targets"][nm], axis=1).max()) * 1000, 3)
    rows.append(c)
rows.sort(key=lambda c: -c["mostMm"])
rep["targetsCompared"] = len(rows)
rep["targetsThatDiffer"] = sum(1 for c in rows if c["pointsOverTheBound"] > 0)
rep["targetsTheSame"] = [c["target"] for c in rows if c["pointsOverTheBound"] == 0]
rep["differing"] = [c for c in rows if c["pointsOverTheBound"] > 0]
json.dump(rep, open(sys.argv[3], "w"), indent=1)
print(json.dumps({k: rep[k] for k in ("pointsA", "pointsB", "paired", "pairedWhereAPlaceIsHeldBySeveral", "notPairedA", "notPairedB", "targetsCompared", "targetsThatDiffer", "namesOnlyInA", "namesOnlyInB", "rest", "extentOfAInFileUnits")}))
for c in rep["differing"]:
    print("%-28s points %5d most %8.4f mm" % (c["target"], c["pointsOverTheBound"], c["mostMm"]))
