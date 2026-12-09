"""scratch: rim_tuck.py <in.glb> <out.glb> <back mm> [<names of ring points>]: the rest places of the named points of the upper lip's rim
(with every copy at the same place) and of the hidden fold's places within reach of them go back along z; nothing else changes."""
import sys, json, struct, numpy as np
DT = {5126: "<f4", 5121: "u1", 5123: "<u2", 5125: "<u4"}; W = {"SCALAR": 1, "VEC3": 3, "VEC4": 4, "VEC2": 2}
src, dst, back = sys.argv[1], sys.argv[2], float(sys.argv[3]) * 1e-3; named = [int(a) for a in sys.argv[4:]]
raw = bytearray(open(src, "rb").read()); jl = struct.unpack_from("<I", raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
head = [n for n in g["nodes"] if n.get("name") == "head"][0]; mesh = g["meshes"][head["mesh"]]; pr = mesh["primitives"][0]; ex = {**head.get("extras", {}), **mesh.get("extras", {})}
def view(i):
    ac = g["accessors"][i]; bv = g["bufferViews"][ac["bufferView"]]; o = b0 + bv.get("byteOffset", 0) + ac.get("byteOffset", 0)
    assert "sparse" not in ac and not bv.get("byteStride"); return o, ac
o, ac = view(pr["attributes"]["POSITION"]); n = ac["count"]; P = np.frombuffer(bytes(raw), "<f4", n * 3, o).reshape(-1, 3).copy()
op, acp = view(pr["attributes"]["_PART"]); part = np.frombuffer(bytes(raw), DT[acp["componentType"]], n, op).round().astype(int)
sb = np.zeros(n, bool); sb[np.asarray(ex["skinBehindTheLips"], int)] = True
place = lambda i: np.nonzero((part == 0) & (np.abs(P - P[i]).max(1) < 1e-6))[0]
mv = np.zeros(n, bool)
for i in named: mv[place(i)] = True
rim = np.nonzero(mv)[0]; hid = np.nonzero(sb & (part == 0))[0]; d = np.linalg.norm(P[hid][:, None] - P[rim][None], axis=2).min(1)
share = np.clip((0.004 - d) / 0.002, 0, 1); zb = np.zeros(n); zb[rim] = back; zb[hid] = np.maximum(zb[hid], back * share)
hard = np.nonzero(np.isin(part, (1, 2, 3)))[0]; m = np.nonzero(zb > 0)[0]
near = lambda X: float(np.linalg.norm(X[m][:, None] - P[hard][None], axis=2).min()) * 1e3
P2 = P.copy(); P2[:, 2] -= zb.astype(np.float32); before = near(P); after = near(P2)
raw[o:o + n * 12] = P2.astype("<f4").tobytes(); open(dst, "wb").write(bytes(raw))
print(json.dumps({"rimPointsMoved": int(len(rim)), "hiddenPointsMoved": int((zb[hid] > 0).sum()), "ofThemWhole": int((zb[hid] >= back - 1e-9).sum()), "backMm": back * 1e3, "nearestToothGumOrTonguePointMmBeforeAndAfter": [round(before, 2), round(after, 2)], "accessorMinMaxZ": [ac["min"][2], ac["max"][2]], "leastZAfter": float(P2[:, 2].min()), "bytes": len(raw)}))
