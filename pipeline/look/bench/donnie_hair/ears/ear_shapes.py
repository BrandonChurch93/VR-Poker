"""The shapes of a head file read at the ears (B1158 (3)(b)): how many shapes the head's mesh has, and the largest move of an ear's point at eyeBlink 1 and at the laugh.

    python3 ear_shapes.py <head>.glb [<head>.glb ...]

The ear's points: those of the triangles ear_rewind.py's box takes. eyeBlink: eyeBlinkLeft 1 and eyeBlinkRight 1. The laugh: the head builder's shots.json page_laugh
(jawOpen 0.5, mouthSmileLeft/Right 1.0, cheekSquintLeft/Right 0.75, mouthLowerDownLeft/Right 1.0). Missing names count as 0 and are said.
"""
import json, struct, sys, hashlib
import numpy as np
U = 529.262; BX = [50, -34, 38, -98, -44]; CT = {5120: "i1", 5121: "u1", 5122: "<i2", 5123: "<u2", 5125: "<u4", 5126: "<f4"}; NC = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}
LAUGH = dict(jawOpen=0.5, mouthSmileLeft=1.0, mouthSmileRight=1.0, cheekSquintLeft=0.75, cheekSquintRight=0.75, mouthLowerDownLeft=1.0, mouthLowerDownRight=1.0); BLINK = dict(eyeBlinkLeft=1.0, eyeBlinkRight=1.0)
def read(path):
    raw = open(path, "rb").read(); jl = struct.unpack("<I", raw[12:16])[0]; J = json.loads(raw[20:20 + jl]); B = raw[20 + jl + 8:]
    def flat(A, bv, off, cnt, n, dt): v = J["bufferViews"][bv]; return np.frombuffer(B, dt, cnt * n, v.get("byteOffset", 0) + off).reshape(cnt, n)
    def acc(i):
        A = J["accessors"][i]; n = NC[A["type"]]; dt = np.dtype(CT[A["componentType"]]); base = flat(A, A["bufferView"], A.get("byteOffset", 0), A["count"], n, dt).copy() if "bufferView" in A else np.zeros((A["count"], n), dt)
        if "sparse" in A:
            s = A["sparse"]; idx = flat(A, s["indices"]["bufferView"], s["indices"].get("byteOffset", 0), s["count"], 1, np.dtype(CT[s["indices"]["componentType"]])).ravel().astype(np.int64); base[idx] = flat(A, s["values"]["bufferView"], s["values"].get("byteOffset", 0), s["count"], n, dt)
        return base
    m = next(m for m in J["meshes"] if m["name"] == "head"); pr = m["primitives"][0]; at = pr["attributes"]; P = acc(at["POSITION"]).astype(np.float64) * U; T = acc(pr["indices"]).reshape(-1, 3).astype(np.int64)
    skin = np.ones(len(T), bool) if "_PART" not in at else ~(acc(at["_PART"]).ravel()[T] == 6).any(1); c = P[T].mean(1); names = m.get("extras", {}).get("targetNames", [])
    S = {nm: acc(t["POSITION"]).astype(np.float64) * U for nm, t in zip(names, pr.get("targets", []))}; out = dict(file=path.split("/")[-1], sha256=hashlib.sha256(raw).hexdigest(), bytes=len(raw), points=int(len(P)), triangles=int(len(T)), shapes=len(pr.get("targets", [])), shapeNames=len(names))
    for nm, sg in (("hisLeft", 1.0), ("hisRight", -1.0)):
        e = skin & (sg * c[:, 0] > BX[0]) & (c[:, 1] > BX[1]) & (c[:, 1] < BX[2]) & (c[:, 2] > BX[3]) & (c[:, 2] < BX[4]); pe = np.unique(T[e]); o = dict(points=int(len(pe)))
        for key, mix in (("eyeBlink1", BLINK), ("laugh", LAUGH)):
            d = sum(w * S[k] for k, w in mix.items() if k in S); miss = [k for k in mix if k not in S]; mv = np.linalg.norm(d[pe], axis=1) if not isinstance(d, int) else np.zeros(len(pe))
            o[key] = dict(largestMoveOfAnEarPoint_mm=round(float(mv.max()), 6), pointsThatMoveOver0_01mm=int((mv > 0.01).sum()), namesTheFileLacks=miss)
        out[nm] = o
    return out
if __name__ == "__main__":
    for p in sys.argv[1:]: print(json.dumps(read(p)))
