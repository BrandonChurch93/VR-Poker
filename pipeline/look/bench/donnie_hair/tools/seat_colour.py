"""Donnie's hair from the seat in the game's light beside V1's own hair (B923 (1)).

    python3 pipeline/look/bench/donnie_hair/tools/seat_colour.py --seat <room.v1 still, 1280 x 720> [--seat ...] --out <file.json> [--debug <folder>]

V1 is read from a copy (/tmp/ref/V1.png, 2720 x 1530). Two readings of each picture:
  mine:  one hand-set shape that lies wholly inside the roll of the hair (no wall, no fringe, no skin): the mean
         R, G, B of the picture's own 8-bit values, and red over blue.
  his:   the box of the light's owner (tools/seat-4bars.py at 6cbf4b85 on agent/wrap-and-salhand-trials: Donnie's
         crop and hair patch, copied here as numbers so that my row sits beside his): the same means, and the
         brightest 1 in 100 by luma, which is his bar. His box holds some wall at its upper corners on both pictures.
The seat's still is the call he reads his bars on: view room.v1, preset hand.whole, seed 42, rough, 1280 x 720, tick 2000.
"""
import argparse
import json
import os

import numpy as np
from PIL import Image, ImageDraw

MINE = {"V1": [(2240, 442), (2295, 420), (2360, 422), (2405, 445), (2405, 467), (2240, 467)],
        "seat": [(1103, 128), (1133, 118), (1193, 111), (1205, 113), (1205, 133), (1103, 135)]}
HIS = {"V1": ((2121, 367, 2475, 673), (0.26, 0.16, 0.82, 0.34)), "seat": ((998, 60, 1230, 316), (0.40, 0.18, 0.90, 0.31))}


def luma(a):
    return 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]


def row(px):
    m = px.mean(0)
    return dict(pixels=int(len(px)), meanRgb=[round(float(v), 1) for v in m], redOverBlue=round(float(m[0] / max(m[2], 1e-6)), 2),
                meanLuma=round(float(luma(px).mean()), 1), brightest1in100Luma=round(float(np.percentile(luma(px), 99)), 1))


def read(path, which, debug=""):
    im = Image.open(path).convert("RGB"); a = np.asarray(im).astype(float)
    mk = Image.new("L", im.size, 0); ImageDraw.Draw(mk).polygon(MINE[which], fill=255)
    crop, rel = HIS[which]
    cw, ch = crop[2] - crop[0], crop[3] - crop[1]
    box = (int(crop[0] + rel[0] * cw), int(crop[1] + rel[1] * ch), int(crop[0] + rel[2] * cw), int(crop[1] + rel[3] * ch))
    if debug:
        os.makedirs(debug, exist_ok=True)
        d = im.copy(); dr = ImageDraw.Draw(d); dr.polygon(MINE[which], outline=(0, 255, 0)); dr.rectangle(box, outline=(255, 255, 0))
        pad = 60
        d.crop((crop[0] - pad, crop[1] - pad, crop[2] + pad, crop[3] + pad)).save(os.path.join(debug, os.path.basename(path)[:-4] + ".shapes.jpg"), quality=90)
    return dict(file=os.path.basename(path), size=list(im.size), mine=dict(shapePx=MINE[which], **row(a[np.asarray(mk) > 0])),
                his=dict(boxPx=list(box), **row(a[box[1]:box[3], box[0]:box[2]].reshape(-1, 3))))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--seat", action="append", required=True); ap.add_argument("--v1", default="/tmp/ref/V1.png")
    ap.add_argument("--out", required=True); ap.add_argument("--debug", default="")
    a = ap.parse_args()
    out = dict(V1=read(a.v1, "V1", a.debug), seat=[read(p, "seat", a.debug) for p in a.seat])
    v = np.array(out["V1"]["mine"]["meanRgb"])
    for s in out["seat"]:
        s["mine"]["offV1In100"] = [round(float(100.0 * (x - y) / y), 1) for x, y in zip(s["mine"]["meanRgb"], v)]
        s["his"]["brightest1in100OffV1In100"] = round(100.0 * (s["his"]["brightest1in100Luma"] - out["V1"]["his"]["brightest1in100Luma"]) / out["V1"]["his"]["brightest1in100Luma"], 1)
    json.dump(out, open(a.out, "w"), indent=1)
    print("V1  ", out["V1"]["mine"]["meanRgb"], out["V1"]["mine"]["redOverBlue"], "| his box", out["V1"]["his"]["meanRgb"], "p99", out["V1"]["his"]["brightest1in100Luma"])
    for s in out["seat"]:
        print(s["file"], s["mine"]["meanRgb"], s["mine"]["redOverBlue"], "off V1 in 100", s["mine"]["offV1In100"], "| his box", s["his"]["meanRgb"], "p99", s["his"]["brightest1in100Luma"], s["his"]["brightest1in100OffV1In100"])


if __name__ == "__main__":
    main()
