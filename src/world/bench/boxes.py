#!/usr/bin/env python3
"""Reads boxes of a still as L* a* b* (the look builder's bench; the arithmetic of tools/lib/measures.mjs:
sRGB to linear light, the mean over the box, then L* a* b* under D65).

  python3 src/world/bench/boxes.py read STILL.png [more.png ...]     each still's `.boxes.json` (bench/men.mjs)
  python3 src/world/bench/boxes.py box STILL.png NAME x,y,w,h [NAME x,y,w,h ...]   boxes given in pixels
  python3 src/world/bench/boxes.py draw STILL.png OUT.jpg [NAME x,y,w,h ...]       the boxes drawn on a copy
  python3 src/world/bench/boxes.py table DIR on|off TRIAL [TRIAL ...]   one row a trial and a man from DIR/TRIAL.on.MAN.png:
      the lit boxes (forehead, cheek), the wall, the shadow boxes (under the brow, the nose, the chin), the pixels at
      255 in the skin's boxes, and M46's lines as yes or NO: lit above the wall; every shadow box under every lit box.

A read prints one row a box: L* a* b*, the count of pixels with 255 in any channel, the lightest and the
darkest pixel's L*. It opens stills for reading only. Never hand it a file inside references/approved/: copy first.
"""
import json
import sys

import numpy as np
from PIL import Image, ImageDraw


def linear(v):
    v = v.astype(np.float64) / 255.0
    return np.where(v <= 0.04045, v / 12.92, ((v + 0.055) / 1.055) ** 2.4)


def lab_of(rgb):
    m = np.array([[0.4124564, 0.3575761, 0.1804375], [0.2126729, 0.7151522, 0.072175], [0.0193339, 0.119192, 0.9503041]])
    xyz = m @ np.asarray(rgb, dtype=np.float64)
    white = np.array([0.95047, 1.0, 1.08883])
    t = xyz / white
    f = np.where(t > 216 / 24389, np.cbrt(t), ((24389 / 27) * t + 16) / 116)
    return 116 * f[1] - 16, 500 * (f[0] - f[1]), 200 * (f[1] - f[2])


def read_box(pixels, x, y, w, h):
    part = pixels[max(0, y) : y + h, max(0, x) : x + w, :3]
    lin = linear(part)
    L, a, b = lab_of(lin.reshape(-1, 3).mean(axis=0))
    Y = lin @ np.array([0.2126729, 0.7151522, 0.072175])
    Ls = np.where(Y > 216 / 24389, 116 * np.cbrt(Y) - 16, (24389 / 27) * Y)
    return {"L": round(float(L), 1), "a": round(float(a), 1), "b": round(float(b), 1), "at255": int((part == 255).any(axis=2).sum()), "pixels": int(part.shape[0] * part.shape[1]), "lightest": round(float(Ls.max()), 1), "darkest": round(float(Ls.min()), 1)}


def boxes_beside(still):
    with open(still[:-4] + ".boxes.json") as f:
        return {name: (b["x"], b["y"], b["w"], b["h"]) for name, b in json.load(f)["boxes"].items()}


def pairs(rest):
    return {rest[i]: tuple(int(float(v)) for v in rest[i + 1].split(",")) for i in range(0, len(rest), 2)}


def main():
    verb, rest = sys.argv[1], sys.argv[2:]
    if verb == "read":
        out = {}
        for still in rest:
            pixels = np.asarray(Image.open(still).convert("RGB"))
            out[still] = {name: read_box(pixels, *box) for name, box in boxes_beside(still).items()}
            for name, r in out[still].items():
                print(f"{still} {name}: L* {r['L']} a* {r['a']} b* {r['b']}; at 255: {r['at255']} of {r['pixels']}; lightest {r['lightest']}, darkest {r['darkest']}")
        return out
    if verb == "box":
        pixels = np.asarray(Image.open(rest[0]).convert("RGB"))
        for name, box in pairs(rest[1:]).items():
            r = read_box(pixels, *box)
            print(f"{rest[0]} {name} {box}: L* {r['L']} a* {r['a']} b* {r['b']}; at 255: {r['at255']} of {r['pixels']}; lightest {r['lightest']}, darkest {r['darkest']}")
        return None
    if verb == "draw":
        im = Image.open(rest[0]).convert("RGB")
        d = ImageDraw.Draw(im)
        try:
            boxes = boxes_beside(rest[0])
        except FileNotFoundError:
            boxes = {}
        boxes.update(pairs(rest[2:]))
        for name, (x, y, w, h) in boxes.items():
            d.rectangle([x, y, x + w, y + h], outline=(0, 255, 255), width=max(1, im.width // 640))
            d.text((x + w + 3, y), name, fill=(0, 255, 255))
        if im.width > 1568:
            im = im.resize((1568, round(im.height * 1568 / im.width)), Image.LANCZOS)
        im.save(rest[1], quality=90)
        return None
    if verb == "table":
        folder, lamp, names = rest[0], rest[1], rest[2:]
        print("| trial | man | forehead | cheek | wall | under brow | under nose | under chin | eye | at 255 | lit over wall | shadows under lit |")
        print("| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |")
        rows = []
        for trial in names:
            for man in ("sal", "vince", "donnie"):
                still = f"{folder}/{trial}.{lamp}.{man}.png"
                pixels = np.asarray(Image.open(still).convert("RGB"))
                r = {name: read_box(pixels, *box) for name, box in boxes_beside(still).items()}
                both = lambda key: [v for k, v in r.items() if k.split(".")[0] == key]
                lab = lambda key: " / ".join(f"{v['L']:.1f} ({v['a']:+.0f}, {v['b']:+.0f})" for v in both(key))
                lit = [v["L"] for k in ("forehead", "cheek") for v in both(k)]
                shadow = [v["L"] for k in ("underBrow", "underNose", "underChin") for v in both(k)]
                at255 = sum(v["at255"] for k, v in r.items() if k != "wall" and not k.startswith("eye"))
                over = min(lit) > r["wall"]["L"]
                under = max(shadow) < min(lit)
                rows.append({"trial": trial, "man": man, "lit": lit, "shadow": shadow, "wall": r["wall"]["L"], "at255": at255, "over": over, "under": under})
                print(f"| {trial} | {man} | {lab('forehead')} | {lab('cheek')} | {r['wall']['L']:.1f} | {lab('underBrow')} | {lab('underNose')} | {lab('underChin')} | {lab('eye')} | {at255} | {'yes' if over else 'NO'} | {'yes' if under else 'NO'} |")
        return rows
    raise SystemExit(__doc__)


if __name__ == "__main__":
    main()
