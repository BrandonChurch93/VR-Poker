#!/usr/bin/env python3
"""Counts the lamp's highlight in the eyes of a still (the look builder's bench; the fifth owner, for M46's readings).

  python3 src/world/bench/eyes.py close STILL.png [more.png ...]   a close still of bench/men.mjs: both eyes of its man
  python3 src/world/bench/eyes.py v1 STILL.png [more.png ...]      the seat's still of bench/men.mjs (--views v1): both eyes of the three men
  python3 src/world/bench/eyes.py box STILL.png NAME x,y,w,h [NAME x,y,w,h ...]   boxes given in pixels (a copy of an approved picture)

An eye's box is the one of men.mjs: 26 mm wide and 10 mm high about the point (0.04, 0, 0.014) m of the head's
file, his left (L) and his right (R), put through the still's camera. `close` and `v1` read the `.boxes.json`
beside the still for where the heads stand; `v1` uses the seat's camera of src/scenes/room (views.V1: from the
seat's eye, 10.1 degrees down, an upright field of 70 degrees), given again here as --from, --down, --fov.
A row: the box, its pixels, the pixels at 255 in any channel and in all three, the largest joined spot of pixels
at 255 (count, width x height in pixels; joined by an edge or a corner), the same for pixels of L* 90 and more
(a highlight that does not clip), and the lightest pixel's L*.
It opens stills for reading only. Never hand it a file inside references/approved/: copy first.
"""
import json
import math
import sys

import numpy as np
from PIL import Image

EYE = {"at": (0.04, 0.0, 0.014), "mm": (26, 10)}
SEAT = {"from": (0.0, 1.2, 0.9), "down": 10.1, "fov": 70.0}


def linear(v):
    v = v.astype(np.float64) / 255.0
    return np.where(v <= 0.04045, v / 12.92, ((v + 0.055) / 1.055) ** 2.4)


def lightness(part):
    y = linear(part) @ np.array([0.2126729, 0.7151522, 0.072175])
    return np.where(y > 216 / 24389, 116 * np.cbrt(y) - 16, (24389 / 27) * y)


def largest(mask):
    """The largest group of true pixels joined by an edge or a corner: (count, width, height)."""
    seen = np.zeros(mask.shape, dtype=bool)
    best = (0, 0, 0)
    for y0, x0 in zip(*np.nonzero(mask)):
        if seen[y0, x0]:
            continue
        stack, cells = [(y0, x0)], []
        seen[y0, x0] = True
        while stack:
            y, x = stack.pop()
            cells.append((y, x))
            for dy in (-1, 0, 1):
                for dx in (-1, 0, 1):
                    yy, xx = y + dy, x + dx
                    if 0 <= yy < mask.shape[0] and 0 <= xx < mask.shape[1] and mask[yy, xx] and not seen[yy, xx]:
                        seen[yy, xx] = True
                        stack.append((yy, xx))
        ys, xs = [c[0] for c in cells], [c[1] for c in cells]
        if len(cells) > best[0]:
            best = (len(cells), max(xs) - min(xs) + 1, max(ys) - min(ys) + 1)
    return best


def count(pixels, x, y, w, h):
    part = pixels[max(0, y) : y + h, max(0, x) : x + w, :3]
    any255 = (part == 255).any(axis=2)
    all255 = (part == 255).all(axis=2)
    ls = lightness(part)
    return {"box": (x, y, w, h), "pixels": int(part.shape[0] * part.shape[1]), "any255": int(any255.sum()), "all255": int(all255.sum()), "spot255": largest(any255), "light90": int((ls >= 90).sum()), "spot90": largest(ls >= 90), "lightest": round(float(ls.max()), 1)}


def say(still, name, r):
    s, t = r["spot255"], r["spot90"]
    print(f"| {still} | {name} | {r['box'][2]}x{r['box'][3]} at {r['box'][0]},{r['box'][1]} | {r['pixels']} | {r['any255']} | {r['all255']} | {s[0]} ({s[1]}x{s[2]}) | {r['light90']} | {t[0]} ({t[1]}x{t[2]}) | {r['lightest']} |")


def unit(p):
    n = math.sqrt(sum(v * v for v in p)) or 1.0
    return [v / n for v in p]


def cross(p, q):
    return [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]]


def project(point, place, aim, fov, width, height):
    f = unit([aim[i] - place[i] for i in range(3)])
    r = unit(cross(f, [0, 1, 0]))
    u = cross(r, f)
    d = [point[i] - place[i] for i in range(3)]
    z = sum(d[i] * f[i] for i in range(3))
    t = math.tan(fov * math.pi / 360)
    return ((sum(d[i] * r[i] for i in range(3)) / (z * t * (width / height)) + 1) / 2 * width, (1 - sum(d[i] * u[i] for i in range(3)) / (z * t)) / 2 * height, height / (2 * z * t))


def eye_boxes(stood, place, aim, fov, width, height):
    out = {}
    for side, tag in ((1, "L"), (-1, "R")):
        p = (EYE["at"][0] * side, EYE["at"][1], EYE["at"][2])
        at, turn = stood["at"], stood["turn"]
        room = [at[0] + p[0] * math.cos(turn) + p[2] * math.sin(turn), at[1] + p[1], at[2] - p[0] * math.sin(turn) + p[2] * math.cos(turn)]
        x, y, per = project(room, place, aim, fov, width, height)
        w, h = round(EYE["mm"][0] / 1000 * per), round(EYE["mm"][1] / 1000 * per)
        out[tag] = (round(x - w / 2), round(y - h / 2), w, h)
    return out


def main():
    args = sys.argv[1:]
    seat = dict(SEAT)
    for key in ("from", "down", "fov"):
        if f"--{key}" in args:
            i = args.index(f"--{key}")
            seat[key] = tuple(float(v) for v in args[i + 1].split(",")) if key == "from" else float(args[i + 1])
            del args[i : i + 2]
    verb, rest = args[0], args[1:]
    print("| still | eye | box | pixels | at 255, any channel | at 255, all three | largest spot at 255 | L* 90 and more | largest spot of L* 90 and more | lightest L* |")
    print("| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |")
    if verb == "box":
        pixels = np.asarray(Image.open(rest[0]).convert("RGB"))
        for i in range(1, len(rest), 2):
            say(rest[0], rest[i], count(pixels, *(int(float(v)) for v in rest[i + 1].split(","))))
        return
    for still in rest:
        pixels = np.asarray(Image.open(still).convert("RGB"))
        with open(still[:-4] + ".boxes.json") as f:
            j = json.load(f)
        if verb == "close":
            cam = j["camera"]
            for tag, box in eye_boxes(j["stood"][j["man"]], cam["place"], cam["aim"], cam["fov"], j["width"], j["height"]).items():
                say(still, f"{j['man']} {tag}", count(pixels, *box))
        elif verb == "v1":
            down = math.radians(seat["down"])
            aim = [seat["from"][0], seat["from"][1] - math.sin(down), seat["from"][2] - math.cos(down)]
            for man in ("sal", "vince", "donnie"):
                for tag, box in eye_boxes(j["stood"][man], seat["from"], aim, seat["fov"], j["width"], j["height"]).items():
                    say(still, f"{man} {tag}", count(pixels, *box))
        else:
            raise SystemExit(__doc__)


if __name__ == "__main__":
    main()
