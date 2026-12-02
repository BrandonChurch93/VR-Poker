#!/usr/bin/env python3
"""The three heads under the lamp with their eye boxes, a row a tree (the seventh look builder, for join 32, file b).

  python3 pipeline/look/bench/m70/heads.py OUT.jpg LABEL DIR [LABEL DIR ...]

DIR holds the close stills of `src/world/bench/men.mjs --views close --lamp 1` (built.on.sal.png, built.on.vince.png,
built.on.donnie.png, 1280 by 1280). A row a DIR; for each man the still at 320 by 320
with the two eye boxes drawn on it, then his right and his left box at 2 times, nearest pixel. The boxes and the
counts are `python3 src/world/bench/eyes.py close STILL...`'s (EYES below is its print for these stills, Dec 2, 2026). It opens stills for reading only.
"""
import sys

from PIL import Image, ImageDraw

MEN = ("sal", "vince", "donnie")
EYES = {"sal": ((404, 435, 116, 45), (761, 435, 116, 45)), "vince": ((719, 405, 118, 46), (954, 443, 113, 43)), "donnie": ((210, 447, 113, 44), (439, 423, 119, 46))}


def main():
    out, pairs = sys.argv[1], list(zip(sys.argv[2::2], sys.argv[3::2]))
    cell = 320 + 2 * 244 + 16
    sheet = Image.new("RGB", (len(MEN) * cell + 8, len(pairs) * 342 + 6), (24, 24, 24))
    draw = ImageDraw.Draw(sheet)
    for r, (label, d) in enumerate(pairs):
        y = r * 342 + 6
        for c, man in enumerate(MEN):
            still = f"{d}/built.on.{man}.png"
            im = Image.open(still).convert("RGB")
            x = 8 + c * cell
            draw.text((x, y), f"{label}: {man}", fill=(235, 235, 235))
            small = im.resize((320, 320), Image.LANCZOS)
            mark = ImageDraw.Draw(small)
            crops = []
            for bx, by, bw, bh in EYES[man]:
                mark.rectangle((bx / 4, by / 4, (bx + bw) / 4, (by + bh) / 4), outline=(0, 255, 0))
                crops.append((bx, im.crop((bx, by, bx + bw, by + bh)).resize((bw * 2, bh * 2), Image.NEAREST)))
            sheet.paste(small, (x, y + 14))
            for k, (_, crop) in enumerate(sorted(crops, key=lambda t: t[0])):
                sheet.paste(crop, (x + 328 + k * 244, y + 14))
    sheet.save(out, quality=90)


if __name__ == "__main__":
    main()
