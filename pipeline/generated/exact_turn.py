"""Writes a .glb turned by a whole-number rotation, exactly: the float32 values of POSITION, NORMAL and TANGENT are
moved between x, y, z and their signs changed, nothing is computed. usage: exact_turn.py in.glb out.glb <z|x>
  z: our +y (up) goes to the file's +z, our +z (front) to the file's -y, +x stays
  x: our +y goes to +x, +z to +y, +x to +z
Stops if a node carries a transform (the test files carry none)."""
import sys, json, struct, numpy as np
src, out, up = sys.argv[1:4]
R = {"z": np.array([[1, 0, 0], [0, 0, -1], [0, 1, 0]]), "x": np.array([[0, 1, 0], [0, 0, 1], [1, 0, 0]])}[up]      # file = R @ ours
assert round(np.linalg.det(R)) == 1
b = bytearray(open(src, "rb").read()); magic, ver, total = struct.unpack_from("<III", b, 0); assert magic == 0x46546C67
jl, jt = struct.unpack_from("<II", b, 12); j = json.loads(bytes(b[20:20 + jl])); bo = 20 + jl + 8
for n in j["nodes"]: assert not any(k in n for k in ("matrix", "translation", "rotation", "scale")), "a node carries a transform"
done = set()
def turn(ai):
    if ai in done: return
    done.add(ai); a = j["accessors"][ai]; assert a["componentType"] == 5126; bv = j["bufferViews"][a["bufferView"]]; nc = {"VEC3": 3, "VEC4": 4}[a["type"]]
    st = bv.get("byteStride", 4 * nc); o = bo + bv.get("byteOffset", 0) + a.get("byteOffset", 0)
    v = np.ndarray((a["count"], nc), "<f4", b, o, (st, 4)); x = v[:, :3].copy(); new = np.empty_like(x)
    for r in range(3):
        c = int(np.argmax(np.abs(R[r]))); new[:, r] = x[:, c] if R[r, c] > 0 else -x[:, c]
    v[:, :3] = new
    if "min" in a:
        lo = new.min(0); hi = new.max(0); a["min"][:3] = [float(t) for t in lo]; a["max"][:3] = [float(t) for t in hi]
for m in j["meshes"]:
    for p in m["primitives"]:
        for k in ("POSITION", "NORMAL", "TANGENT"):
            if k in p["attributes"]: turn(p["attributes"][k])
        for t in p.get("targets", []):
            for k in ("POSITION", "NORMAL", "TANGENT"):
                if k in t: turn(t[k])
js = json.dumps(j, separators=(",", ":")).encode(); js += b" " * (-len(js) % 4); rest = bytes(b[20 + jl:])
o = struct.pack("<III", magic, ver, 12 + 8 + len(js) + len(rest)) + struct.pack("<II", len(js), jt) + js + rest
open(out, "wb").write(o); print("EXACT TURN", out, "up along", up, len(o), "bytes;", len(done), "accessors turned")
