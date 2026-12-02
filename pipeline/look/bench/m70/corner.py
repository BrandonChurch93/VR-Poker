#!/usr/bin/env python3
"""The dark speck at Sal's mouth corner: a pair at 4 times and the dark pixels of one box (the seventh look builder, step 4).

  python3 pipeline/look/bench/m70/corner.py OUT.png x,y,w,h LABEL STILL.png LABEL STILL.png [...]

Each still's box at 4 times, nearest pixel, side by side under its label; and a row a still: the box's pixels of L*
under 70, under 60, under 50 and under 40, its darkest pixel and its mean L*. It opens stills for reading only.
"""
import os
import sys

import numpy as np
from PIL import Image, ImageDraw

sys.dont_write_bytecode = True
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "..", "src", "world", "bench"))
from eyes import lightness  # noqa: E402


def main():
    out = sys.argv[1]
    x, y, w, h = (int(n) for n in sys.argv[2].split(","))
    pairs = list(zip(sys.argv[3::2], sys.argv[4::2]))
    sheet = Image.new("RGB", (len(pairs) * (4 * w + 8) + 8, 4 * h + 22), (24, 24, 24))
    draw = ImageDraw.Draw(sheet)
    print(f"| still | box {w}x{h} at {x},{y} | L* under 70 | under 60 | under 50 | under 40 | darkest L* | mean L* |")
    print("| --- | --- | --- | --- | --- | --- | --- | --- |")
    for i, (label, still) in enumerate(pairs):
        im = Image.open(still).convert("RGB")
        part = im.crop((x, y, x + w, y + h))
        ls = lightness(np.asarray(part))
        draw.text((8 + i * (4 * w + 8), 4), label, fill=(235, 235, 235))
        sheet.paste(part.resize((4 * w, 4 * h), Image.NEAREST), (8 + i * (4 * w + 8), 18))
        print(f"| {label} | {w * h} px | {int((ls < 70).sum())} | {int((ls < 60).sum())} | {int((ls < 50).sum())} | {int((ls < 40).sum())} | {ls.min():.1f} | {ls.mean():.1f} |")
    sheet.save(out)


if __name__ == "__main__":
    main()
