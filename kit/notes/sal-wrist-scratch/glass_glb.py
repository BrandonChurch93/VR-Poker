# Reading tool, no code of the game: the whiskey glass's mesh in the two tiers' table_props files, by the
# POSITION accessor's own min and max and the node's scale and place (GLB JSON chunk only).
import json, struct, sys
for tier in ("rough", "film"):
    p = f"public/models/table/table_props.{tier}.glb"
    b = open(p, "rb").read()
    n = struct.unpack_from("<I", b, 12)[0]
    j = json.loads(b[20:20 + n])
    for ni, node in enumerate(j["nodes"]):
        if "mesh" not in node: continue
        m = j["meshes"][node["mesh"]]
        if "glass" not in (m.get("name", "") + node.get("name", "")).lower(): continue
        for pi, prim in enumerate(m["primitives"]):
            a = j["accessors"][prim["attributes"]["POSITION"]]
            s = node.get("scale", [1, 1, 1]); t = node.get("translation", [0, 0, 0])
            lo = [a["min"][k] * s[k] + t[k] for k in range(3)]; hi = [a["max"][k] * s[k] + t[k] for k in range(3)]
            print(f"GLASSGLB {tier} node '{node.get('name')}' mesh '{m.get('name')}' prim {pi}: {a['count']} points, type {a['componentType']}, scale {s}, place {t}, rot {node.get('rotation')}; x {lo[0]*1000:.2f}..{hi[0]*1000:.2f} y {lo[1]*1000:.2f}..{hi[1]*1000:.2f} z {lo[2]*1000:.2f}..{hi[2]*1000:.2f} mm; ext {list(j.get('extensionsUsed', []))}")
