#!/usr/bin/env python3
"""Reads a .glb without Blender and prints how it is built: nodes, skins, meshes, materials, named points, clips.
  python3 pipeline/generated/read_glb.py public/assets/men/sal-body.film.glb [--json out.json]
"""
import sys, json, struct, hashlib, os
def read(path):
    b = open(path, "rb").read()
    assert b[:4] == b"glTF"
    n = struct.unpack("<I", b[12:16])[0]
    j = json.loads(b[20:20 + n])
    return j, b
def summary(path):
    j, b = read(path)
    acc = j.get("accessors", [])
    out = {"file": path, "bytes": len(b), "sha256": hashlib.sha256(b).hexdigest(), "extensionsUsed": j.get("extensionsUsed", []),
           "nodes": len(j.get("nodes", [])), "skins": [], "meshes": [], "materials": [], "namedPoints": [], "animations": len(j.get("animations", [])),
           "images": len(j.get("images", [])), "textures": len(j.get("textures", []))}
    nodes = j.get("nodes", [])
    joints = set()
    for s in j.get("skins", []):
        out["skins"].append({"name": s.get("name"), "joints": len(s["joints"]), "jointNames": [nodes[i]["name"] for i in s["joints"]]})
        joints |= set(s["joints"])
    tris_total = 0
    for i, nd in enumerate(nodes):
        if "mesh" in nd:
            m = j["meshes"][nd["mesh"]]
            tris = 0; verts = 0; mats = []; attrs = set(); targets = 0
            for p in m["primitives"]:
                tris += (acc[p["indices"]]["count"] if "indices" in p else acc[p["attributes"]["POSITION"]]["count"]) // 3
                verts += acc[p["attributes"]["POSITION"]]["count"]; attrs |= set(p["attributes"])
                targets = max(targets, len(p.get("targets", [])))
                if "material" in p: mats.append(j["materials"][p["material"]].get("name"))
            tris_total += tris
            out["meshes"].append({"node": nd.get("name"), "mesh": m.get("name"), "tris": tris, "verts": verts, "materials": mats, "skinned": "skin" in nd,
                                  "attributes": sorted(attrs), "shapes": targets, "shapeNames": (m.get("extras") or {}).get("targetNames", [])})
        elif i not in joints and "children" not in nd:
            parent = next((nodes[k].get("name") for k, x in enumerate(nodes) if i in x.get("children", [])), None)
            out["namedPoints"].append({"node": nd.get("name"), "parent": parent, "translation": nd.get("translation"), "rotation": nd.get("rotation")})
    out["tris"] = tris_total
    for m in j.get("materials", []):
        pbr = m.get("pbrMetallicRoughness", {})
        out["materials"].append({"name": m.get("name"), "baseColorFactor": pbr.get("baseColorFactor"), "baseColorTexture": "baseColorTexture" in pbr,
                                 "roughness": pbr.get("roughnessFactor"), "metallic": pbr.get("metallicFactor"), "normalTexture": "normalTexture" in m})
    an = j.get("animations", [])
    out["animationNames"] = [a.get("name") for a in an]
    paths = {}; interp = {}; targets = set()
    for a in an:
        for c in a["channels"]:
            paths[c["target"]["path"]] = paths.get(c["target"]["path"], 0) + 1; targets.add(nodes[c["target"]["node"]]["name"])
        for s in a["samplers"]: interp[s.get("interpolation", "LINEAR")] = interp.get(s.get("interpolation", "LINEAR"), 0) + 1
    out["animationChannels"] = paths; out["animationInterpolation"] = interp; out["animatedNodes"] = sorted(targets)
    out["scenes"] = [[nodes[i].get("name") for i in s["nodes"]] for s in j.get("scenes", [])]
    return out
if __name__ == "__main__":
    s = summary(sys.argv[1])
    if "--json" in sys.argv: json.dump(s, open(sys.argv[sys.argv.index("--json") + 1], "w"), indent=1)
    short = dict(s); short["animationNames"] = f"{len(s['animationNames'])} names, first {s['animationNames'][:3]}"
    for sk in short["skins"]: sk["jointNames"] = " ".join(sk["jointNames"])
    for m in short["meshes"]: m["shapeNames"] = len(m["shapeNames"])
    print(json.dumps(short, indent=1))
