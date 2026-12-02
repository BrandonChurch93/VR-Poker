#!/usr/bin/env python3
"""The sheet of both eyes of the built Sal, before and after, lamp on and lamp off (the seventh look builder, M70).

  python3 pipeline/look/bench/m70/sheet.py OUT.png LABEL STILL.png LABEL STILL.png ...

A row a still: its label, then the band of the still that holds both eyes (x 330 to 950, y 580 to 700 of a close
still of 1280 by 1280 made by shoot.mjs) at 2 times, then each eye's box (116 by 45: his right at 370,618, his left
at 794,618) at 4 times, nearest pixel, so that a pixel of the still is 4 by 4 on the sheet. It opens stills for
reading only and writes a PNG (no pixel is changed by packing).
"""
import sys

from PIL import Image, ImageDraw

BAND = (330, 580, 950, 700)
BOXES = (("his right", (370, 618, 486, 663)), ("his left", (794, 618, 910, 663)))


def main():
    out, pairs = sys.argv[1], list(zip(sys.argv[2::2], sys.argv[3::2]))
    bw, bh = (BAND[2] - BAND[0]) * 2, (BAND[3] - BAND[1]) * 2
    ew, eh = 116 * 4, 45 * 4
    row = max(bh, eh) + 26
    sheet = Image.new("RGB", (bw + 2 * ew + 40, row * len(pairs) + 6), (24, 24, 24))
    draw = ImageDraw.Draw(sheet)
    for i, (label, still) in enumerate(pairs):
        im = Image.open(still).convert("RGB")
        y = i * row + 6
        draw.text((8, y), label, fill=(235, 235, 235))
        sheet.paste(im.crop(BAND).resize((bw, bh), Image.NEAREST), (8, y + 16))
        for k, (name, box) in enumerate(BOXES):
            x = bw + 20 + k * (ew + 8)
            draw.text((x, y), f"{name}: the box {box[0]},{box[1]} 116x45, 4 times", fill=(235, 235, 235))
            sheet.paste(im.crop(box).resize((ew, eh), Image.NEAREST), (x, y + 16))
    sheet.save(out)


if __name__ == "__main__":
    main()
