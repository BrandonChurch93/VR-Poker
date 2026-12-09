#!/usr/bin/env python3
"""nomark.py <in.glb> <out.glb> : B4615 (1). Writes a copy of a fitted head with the mark `extras.mouthInside` taken off every node and mesh, and nothing
else changed (the binary chunk is copied byte for byte). The game reads the mark in src/world/lights.ts (headHasOwnMouthShade): with it the game's own
darkening of Vince's mouth box stays off, because the mouth's piece carries its own shade; without it the game's darkening is on. The copy is for a draw
only and is never named."""
import json, struct, sys
b = open(sys.argv[1], "rb").read(); magic, ver, total = struct.unpack("<4sII", b[:12]); jl, jt = struct.unpack("<I4s", b[12:20]); assert jt == b"JSON"
j = json.loads(b[20:20 + jl]); rest = b[20 + jl:]; took = []
for kind in ("nodes", "meshes", "scenes"):
    for i, o in enumerate(j.get(kind, [])):
        e = o.get("extras")
        if isinstance(e, dict) and "mouthInside" in e:
            took.append(f"{kind}[{i}] {o.get('name')}: {json.dumps(e['mouthInside'])[:120]}"); del e["mouthInside"]
            if not e: del o["extras"]
out = json.dumps(j, separators=(",", ":")).encode(); out += b" " * (-len(out) % 4)
open(sys.argv[2], "wb").write(struct.pack("<4sII", magic, ver, 12 + 8 + len(out) + len(rest)) + struct.pack("<I4s", len(out), b"JSON") + out + rest)
print(f"{sys.argv[1]} -> {sys.argv[2]}: marks taken {len(took)}"); [print("  " + t) for t in took]
print(f"  binary chunk: {len(rest)} B, the same bytes")
