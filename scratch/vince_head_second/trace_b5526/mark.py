#!/usr/bin/env python3
"""mark.py <in.glb> <out.glb>: the trace of B5526 (2), PROPOSED draws 5 and 6 (not drawn without the lead's word). Writes a COPY of a head
file whose head mesh's extras carry mouthInside (the key the page reads as userData.mouthInside, src/world/lights.ts line 793); the binary
part is not touched and nothing else of the JSON. The copy is for one draw in /tmp, never a make, never placed."""
import json, struct, sys, hashlib
src, dst = sys.argv[1], sys.argv[2]
b = open(src, "rb").read(); n = struct.unpack("<I", b[12:16])[0]; j = json.loads(b[20:20 + n]); rest = b[20 + n:]
hn = [x for x in j["nodes"] if x.get("name") == "head"]; assert len(hn) == 1
j["meshes"][hn[0]["mesh"]].setdefault("extras", {})["mouthInside"] = {"trace": "B5526 (2)"}
t = json.dumps(j, separators=(",", ":")).encode(); t += b" " * (-len(t) % 4)
out = b[:8] + struct.pack("<I", 12 + 8 + len(t) + len(rest)) + struct.pack("<I", len(t)) + b"JSON" + t + rest
open(dst, "wb").write(out)
print(f"{src}: {len(b)} B -> {dst}: {len(out)} B; binary part sha256 the same {hashlib.sha256(rest).hexdigest() == hashlib.sha256(out[20 + len(t):]).hexdigest()}; head mesh extras.mouthInside set; nothing else changed")
