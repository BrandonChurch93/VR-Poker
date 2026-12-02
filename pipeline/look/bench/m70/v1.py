#!/usr/bin/env python3
"""V1 from the seat on each tier, before and after, beside a COPY of the approved V1 (the seventh look builder, M70).

  python3 pipeline/look/bench/m70/v1.py OUT.jpg COPY_OF_V1.png BEFORE_DIR AFTER_DIR

A row a tier (film, preview, rough): the still before (DIR/before.v1.TIER.png), the still after
(DIR/after.v1.TIER.png), the copy of the approved picture, each at 640 by 360. It prints, a tier, how many pixels of
the still differ between before and after and by how much at most (0 to 255, any channel). It opens files for
reading only; the approved picture itself is never handed to it, only its copy in out/work/.
"""
import sys

import numpy as np
from PIL import Image, ImageDraw

TIERS = ("film", "preview", "rough")


def main():
    out, ref, before, after = sys.argv[1:5]
    copy = Image.open(ref).convert("RGB").resize((640, 360), Image.LANCZOS)
    sheet = Image.new("RGB", (3 * 640 + 32, len(TIERS) * (360 + 22) + 6), (24, 24, 24))
    draw = ImageDraw.Draw(sheet)
    for i, tier in enumerate(TIERS):
        a = Image.open(f"{before}/before.v1.{tier}.png").convert("RGB")
        b = Image.open(f"{after}/after.v1.{tier}.png").convert("RGB")
        gap = np.abs(np.asarray(a, dtype=int) - np.asarray(b, dtype=int)).max(axis=2)
        print(f"{tier}: {a.size[0]}x{a.size[1]}, {int((gap > 0).sum())} pixels differ between before and after, the largest difference {int(gap.max())} of 255")
        y = i * (360 + 22) + 6
        for k, (label, im) in enumerate(((f"{tier}, BEFORE", a), (f"{tier}, AFTER", b), ("a COPY of the approved V1", copy))):
            x = 8 + k * 648
            draw.text((x, y), label, fill=(235, 235, 235))
            sheet.paste(im.resize((640, 360), Image.LANCZOS), (x, y + 14))
    sheet.save(out, quality=90)


if __name__ == "__main__":
    main()
