#!/usr/bin/env python3
"""The three heads' numbers (the manager's M90): one row a still of src/world/bench/men.mjs (--passes 1).

  python3 pipeline/look/bench/m90/measure.py OUT.json LABEL=STILL.png [LABEL=STILL.png ...]

For each still, from the `.boxes.json` beside it (the head's own points put through the still's camera):
  the face's box     from the brows' line to under the lower lip, cheek to cheek: the head's points
                     (+-0.055, +0.040, 0.020) and (+-0.055, -0.105, 0.020) m, the box round the four
  each eye's box     26 mm by 10 mm about (+-0.040, 0, 0.014) m (the box of src/world/bench/eyes.py)
  under the brow     men.mjs's own box `underBrow`: 10 mm about (+-0.040, 0.014, 0.027) m, on each side
The mean luma of a box is the mean of 0.2126 R + 0.7152 G + 0.0722 B over its pixels, on the still's own 8-bit
numbers (0 to 255). Pixels at 255: a pixel with 255 in any channel. The pass's own draws and triangles a sample:
`drawn.passes["shadow of world.light.lamp-wide"]` of the `.boxes.json`; none when that light casts no shadow.
It opens stills for reading only.
"""
import json
import math
import sys

import numpy as np
from PIL import Image

EYE = {"at": (0.04, 0.0, 0.014), "mm": (26, 10)}
BROW = {"at": (0.04, 0.014, 0.027), "mm": (10, 10)}
FACE = [(0.055, 0.040, 0.020), (-0.055, 0.040, 0.020), (0.055, -0.105, 0.020), (-0.055, -0.105, 0.020)]
WIDE = "shadow of world.light.lamp-wide"
LAMP = "shadow of world.light.lamp"


def unit(p):
    n = math.sqrt(sum(v * v for v in p)) or 1.0
    return [v / n for v in p]


def cross(p, q):
    return [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]]


def project(point, cam, width, height):
    place, aim, fov = cam["place"], cam["aim"], cam["fov"]
    f = unit([aim[i] - place[i] for i in range(3)])
    r = unit(cross(f, [0, 1, 0]))
    u = cross(r, f)
    d = [point[i] - place[i] for i in range(3)]
    z = sum(d[i] * f[i] for i in range(3))
    t = math.tan(fov * math.pi / 360)
    return ((sum(d[i] * r[i] for i in range(3)) / (z * t * (width / height)) + 1) / 2 * width, (1 - sum(d[i] * u[i] for i in range(3)) / (z * t)) / 2 * height, height / (2 * z * t))


def room(p, stood):
    at, turn = stood["at"], stood["turn"]
    return [at[0] + p[0] * math.cos(turn) + p[2] * math.sin(turn), at[1] + p[1], at[2] - p[0] * math.sin(turn) + p[2] * math.cos(turn)]


def sided(spec, j):
    out = {}
    for side, tag in ((1, "L"), (-1, "R")):
        p = (spec["at"][0] * side, spec["at"][1], spec["at"][2])
        x, y, per = project(room(p, j["stood"][j["man"]]), j["camera"], j["width"], j["height"])
        w, h = round(spec["mm"][0] / 1000 * per), round(spec["mm"][1] / 1000 * per)
        out[tag] = (round(x - w / 2), round(y - h / 2), w, h)
    return out


def face_box(j):
    pts = [project(room(p, j["stood"][j["man"]]), j["camera"], j["width"], j["height"]) for p in FACE]
    xs, ys = [p[0] for p in pts], [p[1] for p in pts]
    x0, y0, x1, y1 = round(min(xs)), round(min(ys)), round(max(xs)), round(max(ys))
    return (x0, y0, x1 - x0, y1 - y0)


def read(pixels, box):
    x, y, w, h = box
    part = pixels[max(0, y) : y + h, max(0, x) : x + w, :3].astype(np.float64)
    luma = part @ np.array([0.2126, 0.7152, 0.0722])
    return {"box": [x, y, w, h], "pixels": int(part.shape[0] * part.shape[1]), "meanLuma": round(float(luma.mean()), 2), "at255": int((part == 255).any(axis=2).sum())}


def main():
    out, rows = sys.argv[1], {}
    for arg in sys.argv[2:]:
        label, still = arg.split("=", 1)
        pixels = np.asarray(Image.open(still).convert("RGB"))
        with open(still[:-4] + ".boxes.json") as f:
            j = json.load(f)
        eyes, brows = sided(EYE, j), sided(BROW, j)
        drawn = j.get("drawn") or {}
        passes = drawn.get("passes", {})
        wide = passes.get(WIDE)
        heads = (wide or {}).get("by", {}).get("a head stood by the bench")
        rows[label] = {
            "still": still, "man": j["man"], "tier": j.get("tier"), "head": j.get("head"), "size": [j["width"], j["height"]],
            "face": read(pixels, face_box(j)),
            "eyeL": read(pixels, eyes["L"]), "eyeR": read(pixels, eyes["R"]),
            "browL": read(pixels, brows["L"]), "browR": read(pixels, brows["R"]),
            "whole": round(float((pixels[:, :, :3].astype(np.float64) @ np.array([0.2126, 0.7152, 0.0722])).mean()), 2),
            "samples": drawn.get("samples"), "perSample": drawn.get("perSample"), "textures": drawn.get("textures"),
            "widePass": {"draws": wide["draws"], "triangles": wide["triangles"]} if wide else None,
            "widePassHeads": heads,
            "widePassBy": (wide or {}).get("by"),
            "lampPass": {k: passes[LAMP][k] for k in ("draws", "triangles")} if LAMP in passes else None,
            "view": {k: passes["view"][k] for k in ("draws", "triangles")} if "view" in passes else None,
        }
    with open(out, "w") as f:
        json.dump(rows, f, indent=1)
        f.write("\n")
    for label, r in rows.items():
        w = r["widePass"]
        print(f"{label}: face {r['face']['meanLuma']} | eye L {r['eyeL']['meanLuma']} ({r['eyeL']['at255']} at 255) | eye R {r['eyeR']['meanLuma']} ({r['eyeR']['at255']} at 255) | under brow L {r['browL']['meanLuma']} R {r['browR']['meanLuma']} | the wide light's pass {('%g draws, %g triangles' % (w['draws'], w['triangles'])) if w else 'none'}")


if __name__ == "__main__":
    main()
