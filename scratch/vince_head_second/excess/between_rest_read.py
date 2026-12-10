#!/usr/bin/env python3
"""between_rest_read.py  A READING by file alone (no draw, nothing changed): what the joined tip's "face between lines" for Vince
(src/faces/rest.ts at the tip: presets.json's faces.rest less the brow names) would lay on the placed head, and what my own rest stills
were drawn with. Reads: the clone's pipeline/heads/vince/presets.json; the clone's two placed head files' shape names (the glb's JSON
part alone); the weights my draws wrote beside their stills (weights.jsonl)."""
import json, re, struct, sys
P = json.load(open("pipeline/heads/vince/presets.json"))["faces"]["rest"]; B = {k: v for k, v in P.items() if not re.match(r"brow", k, re.I)}
print("presets.json faces.rest: %s" % json.dumps(P)); print("less the brow names (the tip's between-lines sheet for Vince): %s" % json.dumps(B))
for t in ("film", "rough"):
    raw = open("public/assets/men/vince-head.%s.glb" % t, "rb").read(); n = struct.unpack("<I", raw[12:16])[0]; j = json.loads(raw[20:20 + n]); names = set()
    for m in j["meshes"]:
        for nm in (m.get("extras") or {}).get("targetNames", []): names.add(nm)
    print("vince-head.%s.glb: %d shape names in the file | of the sheet's %d names the file carries: %s | does not carry: %s" % (t, len(names), len(B), sorted(k for k in B if k in names), sorted(k for k in B if k not in names)))
for f in sys.argv[1:]:
    rows = [json.loads(l) for l in open(f) if l.strip()]; print("%s: %d rows" % (f, len(rows)))
    for r in rows:
        s = json.dumps(r)
        if "rest" in s[:200]: print("   " + s[:600])
