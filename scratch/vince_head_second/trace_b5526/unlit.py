#!/usr/bin/env python3
"""unlit.py <in.glb> <out.glb>: the trace of B5526 (2), "flat stored colours". Writes a COPY of a head file in which the
material clay_head alone is named unlit (KHR_materials_unlit: the page's loader then draws it as its stored colours,
the points' COLOR_0 times its base colour picture, with no light). The binary part is not touched; the JSON differs in
the material's one key and in extensionsUsed. The copy is for one draw in /tmp and is never a make, never placed."""
import json, struct, sys, hashlib
src, dst = sys.argv[1], sys.argv[2]
b = open(src, "rb").read(); n = struct.unpack("<I", b[12:16])[0]; j = json.loads(b[20:20 + n]); rest = b[20 + n:]
m = [x for x in j["materials"] if x.get("name") == "clay_head"]; assert len(m) == 1
m[0].setdefault("extensions", {})["KHR_materials_unlit"] = {}
j["extensionsUsed"] = sorted(set(j.get("extensionsUsed", [])) | {"KHR_materials_unlit"})
t = json.dumps(j, separators=(",", ":")).encode(); t += b" " * (-len(t) % 4)
out = b[:8] + struct.pack("<I", 12 + 8 + len(t) + len(rest)) + struct.pack("<I", len(t)) + b"JSON" + t + rest
open(dst, "wb").write(out)
print(f"{src}: {len(b)} B -> {dst}: {len(out)} B; binary part sha256 the same {hashlib.sha256(rest).hexdigest() == hashlib.sha256(out[20 + len(t):]).hexdigest()}; material clay_head unlit; nothing else changed")
