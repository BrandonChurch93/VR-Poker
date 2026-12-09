#!/usr/bin/env python3
"""A man's body file with every draw painted one unlit colour (green unless named), for counting the body drawn
inside his open mouth.

A body whose neck runs up inside the head is drawn behind the teeth wherever the mouth's hollow does not close in
front of it. proof.mjs serves the file made here in the body's place (`--body`); the green pixels inside the lips'
outline of the game's still are the body seen in the mouth (count_body.py). The material's name is new, so the
game keeps it as the file has it. The file is a tool of the proof: written outside the tree and never shipped.

  body_probe.py --body public/assets/men/donnie-body.rough.glb --out /tmp/x/donnie-body.rough.glb [--colour 0,0,1]
"""
import sys, json, struct, argparse


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--body", required=True); ap.add_argument("--out", required=True)
    ap.add_argument("--colour", default="0,1,0")      # 0,0,1 where the same still also carries bake.py's green probe
    a = ap.parse_args()
    colour = [float(x) for x in a.colour.split(",")] + [1.0]
    raw = open(a.body, "rb").read()
    jl = struct.unpack_from("<I", raw, 12)[0]
    g = json.loads(raw[20:20 + jl]); rest = raw[20 + jl:]
    g.setdefault("materials", []).append({"name": "mouth_probe_body", "doubleSided": True,
                                          "pbrMetallicRoughness": {"baseColorFactor": colour, "metallicFactor": 0, "roughnessFactor": 1},
                                          "extensions": {"KHR_materials_unlit": {}}})
    used = g.setdefault("extensionsUsed", [])
    if "KHR_materials_unlit" not in used:
        used.append("KHR_materials_unlit")
    k = len(g["materials"]) - 1; n = 0
    for m in g["meshes"]:
        for pr in m["primitives"]:
            pr["material"] = k; n += 1
            pr["attributes"].pop("COLOR_0", None)
    js = json.dumps(g, separators=(",", ":")).encode()
    js += b" " * ((4 - len(js) % 4) % 4)
    out = b"glTF" + struct.pack("<II", 2, 12 + 8 + len(js) + len(rest)) + struct.pack("<I", len(js)) + b"JSON" + js + rest
    open(a.out, "wb").write(out)
    print(json.dumps({"draws painted": n, "out": a.out}))


if __name__ == "__main__":
    main()
