#!/usr/bin/env python3
"""
Puts named pictures of freshly built hand files into the hand files that stand, and touches nothing else in them.

  python3 pipeline/blender/hands/swap_sheets.py --from <folder of a fresh build> --into public/models/hands \
      --names denim_color,rough_sheet_colour

Why: the files in public/models/hands are build_hands.py's, mended after it by pipeline/hands_intake/web.py and cut
again by recut.py (pipeline/hands_intake/INTAKE.md); a fresh build does not hold those two and gives other clay. A
change that is only a sheet's is therefore carried over as that sheet's bytes. Every other byte range of the file
(each mesh's points, normals, UVs, weights, indices, the bones' matrices, every other picture) is copied as it lies;
the tool reads them back and refuses to write if one differs. Only the views' offsets, the picture's own length and
the buffer's length change in the file's JSON. The file's new length goes into build.<tier>.json beside it.
"""
import hashlib
import json
import os
import struct
import sys


def read(path):
    d = open(path, "rb").read()
    assert d[:4] == b"glTF", path
    n = struct.unpack("<I", d[12:16])[0]
    j = json.loads(d[20:20 + n])
    o = 20 + n
    m = struct.unpack("<I", d[o:o + 4])[0]
    return j, d[o + 8:o + 8 + m]


def view_bytes(j, b, i):
    v = j["bufferViews"][i]
    o = v.get("byteOffset", 0)
    return b[o:o + v["byteLength"]]


def write(path, j, views):
    out = bytearray()
    for i, data in enumerate(views):
        while len(out) % 4:
            out.append(0)
        j["bufferViews"][i]["byteOffset"] = len(out)
        j["bufferViews"][i]["byteLength"] = len(data)
        out += data
    while len(out) % 4:
        out.append(0)
    j["buffers"][0]["byteLength"] = len(out)
    js = json.dumps(j, separators=(",", ":")).encode("utf8")
    while len(js) % 4:
        js += b" "
    total = 12 + 8 + len(js) + 8 + len(out)
    with open(path, "wb") as f:
        f.write(b"glTF" + struct.pack("<II", 2, total))
        f.write(struct.pack("<I", len(js)) + b"JSON" + js)
        f.write(struct.pack("<I", len(out)) + b"BIN\x00" + bytes(out))
    return total


def main():
    opt = {}
    a = sys.argv[1:]
    for k in range(0, len(a), 2):
        opt[a[k].lstrip("-")] = a[k + 1]
    names = opt["names"].split(",")
    for file in sorted(os.listdir(opt["into"])):
        if not file.endswith(".glb"):
            continue
        j, b = read(os.path.join(opt["into"], file))
        nj, nb = read(os.path.join(opt["from"], file))
        if len(j["buffers"]) != 1:
            raise SystemExit(f"{file}: more than one buffer")
        views = [view_bytes(j, b, i) for i in range(len(j["bufferViews"]))]
        before = [hashlib.sha256(v).hexdigest() for v in views]
        swapped = []
        for image in j.get("images", []):
            if image["name"] not in names:
                continue
            fresh = next((i for i in nj["images"] if i["name"] == image["name"]), None)
            if fresh is None:
                raise SystemExit(f"{file}: the fresh build holds no picture named {image['name']}")
            data = view_bytes(nj, nb, fresh["bufferView"])
            users = [i for i in j["images"] if i["bufferView"] == image["bufferView"]]
            if len(users) != 1:
                raise SystemExit(f"{file}: {image['name']}'s bytes are shared with another picture")
            was = len(views[image["bufferView"]])
            views[image["bufferView"]] = data
            swapped.append((image["name"], image["bufferView"], was, len(data), hashlib.sha256(data).hexdigest()[:12]))
        if not swapped:
            print(f"{file}: none of the named pictures; left as it is")
            continue
        path = os.path.join(opt["into"], file)
        was_bytes = os.path.getsize(path)
        total = write(path, j, views)
        j2, b2 = read(path)
        after = [hashlib.sha256(view_bytes(j2, b2, i)).hexdigest() for i in range(len(j2["bufferViews"]))]
        changed = [i for i in range(len(before)) if before[i] != after[i]]
        if sorted(changed) != sorted(s[1] for s in swapped if before[s[1]] != hashlib.sha256(views[s[1]]).hexdigest()):
            raise SystemExit(f"{file}: a byte range that is not a named picture's changed: {changed}")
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
        print(f"{file}: {was_bytes} to {total} bytes; " + "; ".join(f"{n} {w} to {l} bytes, sha256 {h}" for n, _, w, l, h in swapped)
              + f"; {len(before) - len(changed)} of {len(before)} byte ranges as they lay")


if __name__ == "__main__":
    main()
