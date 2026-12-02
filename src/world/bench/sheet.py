#!/usr/bin/env python3
"""Stills side by side in one JPEG, each with a line of words under it, for a mail (at most 1568 pixels wide).

  python3 src/world/bench/sheet.py OUT.jpg --cols N [--wide 1568] [--crop x,y,w,h] STILL=words STILL=words ...

Every still is cut by --crop first (shares of the still, 0 to 1), then made the same width; the rows are filled left
to right. The words are the caller's: say what the still is (which try, lamp on or off), never how it looks.
"""
import sys
from PIL import Image, ImageDraw, ImageFont


def main():
    args = sys.argv[1:]
    out = args.pop(0)
    cols, wide, crop, items = 3, 1568, None, []
    while args:
        a = args.pop(0)
        if a == "--cols":
            cols = int(args.pop(0))
        elif a == "--wide":
            wide = int(args.pop(0))
        elif a == "--crop":
            crop = [float(v) for v in args.pop(0).split(",")]
        else:
            path, _, words = a.partition("=")
            items.append((path, words))
    cell = wide // cols
    try:
        font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", max(12, cell // 34))
    except OSError:
        font = ImageFont.load_default()
    band = max(18, cell // 22)
    tiles = []
    for path, words in items:
        im = Image.open(path).convert("RGB")
        if crop:
            w, h = im.size
            im = im.crop((int(crop[0] * w), int(crop[1] * h), int((crop[0] + crop[2]) * w), int((crop[1] + crop[3]) * h)))
        im = im.resize((cell, round(im.size[1] * cell / im.size[0])), Image.LANCZOS)
        tile = Image.new("RGB", (cell, im.size[1] + band), (0, 0, 0))
        tile.paste(im, (0, 0))
        ImageDraw.Draw(tile).text((6, im.size[1] + 2), words, fill=(255, 255, 255), font=font)
        tiles.append(tile)
    rows = [tiles[i:i + cols] for i in range(0, len(tiles), cols)]
    sheet = Image.new("RGB", (cell * cols, sum(max(t.size[1] for t in r) for r in rows)), (0, 0, 0))
    y = 0
    for r in rows:
        for c, t in enumerate(r):
            sheet.paste(t, (c * cell, y))
        y += max(t.size[1] for t in r)
    sheet.save(out, quality=88)
    print(out, sheet.size)


if __name__ == "__main__":
    main()
