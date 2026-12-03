#!/usr/bin/env python3
"""The page of copies that goes beside the three heads' sheets (M90): F1's rest panel and V1's three faces, each
at the copy's own size (not scaled).

  python3 pipeline/look/bench/m90/refs.py F1_COPY.png V1_COPY.png OUT_PATH_WITHOUT_ENDING

The two pictures are COPIES under out/work/ (never the files in references/approved/). F1 is 2400 by 1792, its
rest panel the upper left quarter (1200 by 896). V1 is 2720 by 1530; the cuts are 480 by 480 about each face.
"""
import sys

from PIL import Image, ImageDraw

from sheet import font, save

GAP, BAR, TOP, CUT = 16, 30, 34, 480
V1 = [("V1, the man at the picture's left", (470, 545)), ("V1, the man in the middle", (1370, 530)), ("V1, the man at the picture's right", (2345, 590))]


def main():
    f1 = Image.open(sys.argv[1]).convert("RGB")
    v1 = Image.open(sys.argv[2]).convert("RGB")
    assert f1.size == (2400, 1792) and v1.size == (2720, 1530), (f1.size, v1.size)
    rest = f1.crop((0, 0, 1200, 896))
    wide = GAP * 4 + CUT * 3
    sheet = Image.new("RGB", (wide, TOP + BAR + 896 + BAR + CUT + GAP), (24, 24, 24))
    d = ImageDraw.Draw(sheet)
    d.text((GAP, 8), "Copies of the approved pictures F1 (its rest panel) and V1 (its three faces), not scaled.", fill=(235, 235, 235), font=font(17))
    d.text((GAP, TOP + 5), "F1, the rest panel: the upper left quarter, 1200 by 896 pixels", fill=(235, 235, 235), font=font(17))
    sheet.paste(rest, ((wide - 1200) // 2, TOP + BAR))
    y = TOP + BAR + 896
    for i, (words, (cx, cy)) in enumerate(V1):
        x = GAP + i * (CUT + GAP)
        d.text((x, y + 5), f"{words}: {CUT} by {CUT} pixels", fill=(235, 235, 235), font=font(17))
        sheet.paste(v1.crop((cx - CUT // 2, cy - CUT // 2, cx + CUT // 2, cy + CUT // 2)), (x, y + BAR))
    print(save(sheet, sys.argv[3]))


if __name__ == "__main__":
    main()
