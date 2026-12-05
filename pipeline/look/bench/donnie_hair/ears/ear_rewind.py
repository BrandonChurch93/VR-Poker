"""A mend of the ears of a head file that moves no point (B1158 (3)(b)): the ear's triangles whose winding opposes the file's own normals are wound the other way.

    python3 ear_rewind.py --in <head>.glb --out <head>.glb [--mesh head] [--mmAUnit 529.262] [--box 50,-34,38,-98,-44] [--skinPartNot 6] [--report x.json] [--dry 1]

The rule, by place and not by row, so it holds after the file's points are counted anew: in the mesh --mesh, a triangle none of whose points is of _PART
--skinPartNot (the hair, where the mesh carries _PART), whose middle lies in the ear's box (mm in the file's frame: |x| over 50, y -34 to 38 up from the eye
line, z -98 to -44 forward) and whose winding normal has a negative dot with the mean of its three points' normals, has its second and third index swapped.
Nothing else in the file is touched: the index bytes are written over in place. No point is added, removed, moved or reordered; no normal, picture place,
colour, shape or picture changes; the file's length is the same. The tool checks all of that itself and stops if one does not hold.

Why it changes the look: the file's material is two-sided, and the page (three's normal_fragment_begin) turns the normal of a triangle that faces away from the
eye by its winding. A triangle folded over under its neighbours faces away by its winding while its points' normals (the mean of the place's triangles) face the
eye: its normal is turned away from the light and it is drawn dark. Wound the other way it is lit as its neighbours. The fold itself (where the points stand)
stays. The normal picture was drawn for a triangle that faces the eye (bake_normal.py frame()), so it reads as drawn after the mend and not before.
"""
import json, struct, sys, hashlib
import numpy as np
a = sys.argv[1:]; arg = dict(zip(a[0::2], a[1::2])); U = float(arg.get("--mmAUnit", 529.262)); BX = [float(v) for v in arg.get("--box", "50,-34,38,-98,-44").split(",")]; NAME = arg.get("--mesh", "head"); HAIR = float(arg.get("--skinPartNot", 6))
CT = {5120: "i1", 5121: "u1", 5122: "<i2", 5123: "<u2", 5125: "<u4", 5126: "<f4"}; NC = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}
raw = open(arg["--in"], "rb").read(); jl = struct.unpack("<I", raw[12:16])[0]; J = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8; B = bytearray(raw[b0:])
def where(i):
    A = J["accessors"][i]; assert "sparse" not in A; v = J["bufferViews"][A["bufferView"]]; n = NC[A["type"]]; dt = np.dtype(CT[A["componentType"]]); assert not v.get("byteStride") or v["byteStride"] == dt.itemsize * n
    return v.get("byteOffset", 0) + A.get("byteOffset", 0), A["count"], n, dt
def acc(i):
    off, cnt, n, dt = where(i); return np.frombuffer(bytes(B[off:off + cnt * n * dt.itemsize]), dt).reshape(cnt, n).copy()
mi = next(i for i, m in enumerate(J["meshes"]) if m["name"] == NAME); pr = J["meshes"][mi]["primitives"][0]; at = pr["attributes"]
P = acc(at["POSITION"]).astype(np.float64) * U; N = acc(at["NORMAL"]).astype(np.float64); T = acc(pr["indices"]).reshape(-1, 3).astype(np.int64)
skin = np.ones(len(T), bool) if "_PART" not in at else ~(acc(at["_PART"]).ravel()[T] == HAIR).any(1)
c = P[T].mean(1); g = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); area = np.linalg.norm(g, axis=1) / 2; opp = (g * N[T].mean(1)).sum(1) < 0
rep = dict(file=arg["--in"].split("/")[-1], bytesBefore=len(raw), sha256Before=hashlib.sha256(raw).hexdigest(), mesh=NAME, points=int(len(P)), triangles=int(len(T)), shapes=len(pr.get("targets", [])), box_mm=BX, ears={})
T2 = T.copy()
for nm, sg in (("hisLeft", 1.0), ("hisRight", -1.0)):
    e = skin & (sg * c[:, 0] > BX[0]) & (c[:, 1] > BX[1]) & (c[:, 1] < BX[2]) & (c[:, 2] > BX[3]) & (c[:, 2] < BX[4]); m = e & opp
    T2[m] = T2[m][:, [0, 2, 1]]; rep["ears"][nm] = dict(trianglesInTheBox=int(e.sum()), woundTheOtherWay=int(m.sum()), their_mm2=round(float(area[m].sum()), 2), largest_mm2=round(float(area[m].max()), 2) if m.any() else 0.0)
g2 = np.cross(P[T2[:, 1]] - P[T2[:, 0]], P[T2[:, 2]] - P[T2[:, 0]]); rep["opposedInTheBoxesAfter"] = int(sum(((g2 * N[T2].mean(1)).sum(1) < 0)[skin & (sg * c[:, 0] > BX[0]) & (c[:, 1] > BX[1]) & (c[:, 1] < BX[2]) & (c[:, 2] > BX[3]) & (c[:, 2] < BX[4])].sum() for sg in (1.0, -1.0)))
off, cnt, n, dt = where(pr["indices"]); new = T2.reshape(-1).astype(dt).tobytes(); assert len(new) == cnt * dt.itemsize; B[off:off + len(new)] = new
out = raw[:b0] + bytes(B); assert len(out) == len(raw)
# what must be the same: every byte outside the index block; the same triangles as sets of points
diff = np.nonzero(np.frombuffer(out, np.uint8) != np.frombuffer(raw, np.uint8))[0]; assert len(diff) == 0 or (diff.min() >= b0 + off and diff.max() < b0 + off + len(new))
assert (np.sort(T2, 1) == np.sort(T, 1)).all()
rep.update(bytesAfter=len(out), sha256After=hashlib.sha256(out).hexdigest(), bytesChanged=int(len(diff)), bytesChangedAllInsideTheIndexBlock=True, pointRowsChanged=0)
if arg.get("--dry", "0") != "1": open(arg["--out"], "wb").write(out)
if "--report" in arg: json.dump(rep, open(arg["--report"], "w"), indent=1)
print(json.dumps(rep))
