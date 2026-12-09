#!/usr/bin/env python3
"""probe_t.py <in.glb> <out.glb> <black|scale> [number]: PROBE_t.md's two copies (B5362 (4)(b)). A copy of the film head file with ONE change on
the tongue's own rows (_PART 3) of the head's draw and nowhere else: `black` sets their COLOR_0 red, green and blue to 0; `scale n` multiplies them
by n and rounds to the stored step. The alpha is left. It stops, writing nothing, if the paths lie under references/approved, and after writing
it reads the copy back: the same size as the in file, and every differing byte inside COLOR_0 on the tongue's rows; else it removes the copy."""
import sys, os, json, struct, hashlib
import numpy as np
src, out, how = sys.argv[1:4]; num = float(sys.argv[4]) if how == "scale" else 0.0
for p in (src, out): assert "/references/approved/" not in os.path.realpath(p) + "/", "STOPPED: under references/approved"
b = bytearray(open(src, "rb").read()); n = struct.unpack("<I", b[12:16])[0]; j = json.loads(bytes(b[20:20 + n])); bin0 = 20 + n + 8
node = [x for x in j["nodes"] if x.get("name") == "head"][0]; pr = j["meshes"][node["mesh"]]["primitives"][0]; at = pr["attributes"]
def view(i):
    a = j["accessors"][i]; bv = j["bufferViews"][a["bufferView"]]; nc = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[a["type"]]; dt = {5126: "<f4", 5123: "<u2", 5121: "u1", 5125: "<u4"}[a["componentType"]]
    o = bin0 + bv.get("byteOffset", 0) + a.get("byteOffset", 0); st = bv.get("byteStride", 0) or np.dtype(dt).itemsize * nc
    return a, o, st, nc, dt
a, o, st, nc, dt = view(at["_PART"]); part = np.array([np.frombuffer(bytes(b[o + k * st:o + k * st + np.dtype(dt).itemsize]), dt)[0] for k in range(a["count"])])
rows = np.where(part == 3)[0]; assert len(rows), "no tongue rows"
a, o, st, nc, dt = view(at["COLOR_0"]); isz = np.dtype(dt).itemsize; lo, hi = o + rows.min() * st, o + rows.max() * st + nc * isz; changed = 0
for k in rows:
    v = np.frombuffer(bytes(b[o + k * st:o + k * st + nc * isz]), dt).copy(); w = v.copy()
    w[:3] = 0 if how == "black" else (np.rint(v[:3].astype(float) * num) if dt != "<f4" else v[:3] * num)
    if (w != v).any(): changed += 1
    b[o + k * st:o + k * st + nc * isz] = w.astype(dt).tobytes()
open(out, "wb").write(bytes(b)); s = open(src, "rb").read(); t = open(out, "rb").read()
d = np.where(np.frombuffer(s, "u1") != np.frombuffer(t, "u1"))[0] if len(s) == len(t) else None
ok = d is not None and len(d) and d.min() >= lo and d.max() < hi and np.isin((d - o) // st, rows).all()
if not ok: os.remove(out); sys.exit(f"STOPPED: the copy is not the in file with the tongue's COLOR_0 alone changed; removed")
print(f"{how}{'' if how == 'black' else ' ' + str(num)}: in {hashlib.sha256(s).hexdigest()[:12]} {len(s)} B; out {hashlib.sha256(t).hexdigest()[:12]} {len(t)} B; the tongue's rows {len(rows)} ({rows.min()}..{rows.max()}), changed {changed}; COLOR_0 stored as {dt} x {nc}; bytes that differ {len(d)}, all inside COLOR_0 on those rows")
