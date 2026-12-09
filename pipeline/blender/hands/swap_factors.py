#!/usr/bin/env python3
"""
Puts named materials' own numbers (colour, roughness, metal: the factors, no picture) of freshly built hand files
into the hand files that stand, and touches nothing else in them.

  python3 pipeline/blender/hands/swap_factors.py --from <folder of a fresh build> --into public/models/hands \\
      --materials hand_brass

Why: as swap_sheets.py and swap_cloth.py say, the standing files are not fresh builds, so a change is carried over
as the bytes it changes. The film tier's brass button has a material of its own with no picture (hand_brass); its
colour, roughness and metal are three numbers in the file's JSON. (On the rough tier the button's colour and its
roughness and metal are patches of the one sheet: swap_sheets.py carries those.)

The tool refuses when a named material holds a picture in either file, when the standing file holds no such
material (it is then left as it is, and said), and it reads the file back after writing: every byte range is as it
lay, and the JSON differs only in the named materials' factors. The file's new length goes into build.<tier>.json.
"""
import copy
import hashlib
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from swap_sheets import read, view_bytes, write  # noqa: E402

FACTORS = ("baseColorFactor", "metallicFactor", "roughnessFactor")


def main():
    opt = {}
    a = sys.argv[1:]
    for k in range(0, len(a), 2):
        opt[a[k].lstrip("-")] = a[k + 1]
    names = opt["materials"].split(",")
    for file in sorted(os.listdir(opt["into"])):
        if not file.endswith(".glb"):
            continue
        path = os.path.join(opt["into"], file)
        j, b = read(path)
        nj, _ = read(os.path.join(opt["from"], file))
        was = copy.deepcopy(j)
        views = [view_bytes(j, b, i) for i in range(len(j["bufferViews"]))]
        before = [hashlib.sha256(v).hexdigest() for v in views]
        done = []
        for k, mat in enumerate(j.get("materials", [])):
            if mat["name"] not in names:
                continue
            fresh = next((m for m in nj["materials"] if m["name"] == mat["name"]), None)
            if fresh is None:
                raise SystemExit(f"{file}: the fresh build holds no material named {mat['name']}")
            for m in (mat, fresh):
                if any("Texture" in key for key in m.get("pbrMetallicRoughness", {})):
                    raise SystemExit(f"{file}: {mat['name']} holds a picture; its look is a sheet's, not three numbers")
            old = {key: mat["pbrMetallicRoughness"].get(key) for key in FACTORS}
            for key in FACTORS:
                if key in fresh["pbrMetallicRoughness"]:
                    mat["pbrMetallicRoughness"][key] = fresh["pbrMetallicRoughness"][key]
                else:
                    mat["pbrMetallicRoughness"].pop(key, None)
            done.append((k, mat["name"], old, {key: mat["pbrMetallicRoughness"].get(key) for key in FACTORS}))
        if not done:
            print(f"{file}: none of the named materials; left as it is")
            continue
        total = write(path, j, views)
        j2, b2 = read(path)
        after = [hashlib.sha256(view_bytes(j2, b2, i)).hexdigest() for i in range(len(j2["bufferViews"]))]
        if before != after:
            raise SystemExit(f"{file}: a byte range changed")
        for k, _, _, _ in done:
            for key in FACTORS:
                j2["materials"][k]["pbrMetallicRoughness"].pop(key, None)
                was["materials"][k]["pbrMetallicRoughness"].pop(key, None)
        for key in ("bufferViews", "buffers"):
            j2.pop(key); was.pop(key)
        if j2 != was:
            raise SystemExit(f"{file}: the JSON changed in more than the named materials' factors")
        level = file.split(".")[-2]
        manifest = os.path.join(opt["into"], f"build.{level}.json")
        if os.path.exists(manifest):
            m = json.load(open(manifest))
            for hand in m["hands"]:
                if os.path.basename(hand["file"]) == file:
                    hand["bytes"] = total
                    hand["kb"] = round(total / 1024.0, 1)
            with open(manifest, "w") as f:
                json.dump(m, f, indent=2)
                f.write("\n")
        for _, name, old, new in done:
            print(f"{file}: {name} {json.dumps(old)} -> {json.dumps(new)}; the file {total} bytes")


if __name__ == "__main__":
    main()
