#!/usr/bin/env python3
"""The three heads' sheets (the manager's M90): cuts at the still's own size, never scaled.

  python3 pipeline/look/bench/m90/sheet.py NUMBERS.json OUT_DIR NAME "HEAD'S WORDS" [SEED]
  PLACES=sal  only these places (a comma between them); PAGE0=3 LINE0=6  count pages and rows on from these

NUMBERS.json is measure.py's, with labels `TREE.TIER.MAN` (TREE: main or branch; TIER: film or rough; MAN: sal,
vince or donnie). A page a place: two trees across, two tiers down, each cut CUT by CUT pixels of the 1280 by 1280
still about the middle of the face's box. Two forms of every page:
  NAME.plain.N.png   every cut says its place, tree and tier
  NAME.coded.N.png   letters and numbers only; which tree stands left is drawn again for every row from SEED
and NAME.key.json (apart): what every code is. A JPEG of each page is written beside it (quality 92, 4:4:4), the
same pixels, not scaled. The pages are at most 1568 wide and high.
"""
import json
import os
import random
import sys

from PIL import Image, ImageDraw, ImageFont

CUT = 720
GAP = 16
BAR = 30
TOP = 34
PLACES = [("sal", "Sal's place (straight ahead of the seat)"), ("vince", "Vince's place (to the seat's left)"), ("donnie", "Donnie's place (to the seat's right)")]
TIERS = [("film", "film tier"), ("rough", "rough tier")]


def font(size):
    for name in ("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", "/usr/share/fonts/dejavu/DejaVuSans.ttf"):
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            pass
    return ImageFont.load_default()


def cut_of(row):
    still = Image.open(row["still"]).convert("RGB")
    x, y, w, h = row["face"]["box"]
    cx, cy = x + w // 2, y + h // 2
    x0 = min(max(0, cx - CUT // 2), still.width - CUT)
    y0 = min(max(0, cy - CUT // 2), still.height - CUT)
    return still.crop((x0, y0, x0 + CUT, y0 + CUT)), (x0, y0)


def page(title, cells):
    """cells: two rows of two (label, picture)."""
    wide = GAP * 3 + CUT * 2
    high = TOP + 2 * (BAR + CUT) + GAP
    sheet = Image.new("RGB", (wide, high), (24, 24, 24))
    d = ImageDraw.Draw(sheet)
    d.text((GAP, 8), title, fill=(235, 235, 235), font=font(17))
    for r, row in enumerate(cells):
        for c, (label, picture) in enumerate(row):
            x, y = GAP + c * (CUT + GAP), TOP + r * (BAR + CUT)
            d.text((x, y + 5), label, fill=(235, 235, 235), font=font(17))
            sheet.paste(picture, (x, y + BAR))
    return sheet


def save(sheet, path):
    sheet.save(path + ".png")
    sheet.save(path + ".jpg", quality=92, subsampling=0)
    return sheet.size


def main():
    numbers, out, name, head = sys.argv[1:5]
    seed = int(sys.argv[5]) if len(sys.argv) > 5 else 90
    with open(numbers) as f:
        rows = json.load(f)
    rng = random.Random(seed)
    key = {"seed": seed, "head": head, "cutPx": CUT, "pages": {}}
    line = int(os.environ.get("LINE0", "0"))
    only = [m for m in os.environ.get("PLACES", "").split(",") if m]
    places = [p for p in PLACES if not only or p[0] in only]
    for n, (man, place) in enumerate(places, start=1 + int(os.environ.get("PAGE0", "0"))):
        plain, coded = [], []
        for tier, tier_words in TIERS:
            line += 1
            cuts = {}
            for tree in ("main", "branch"):
                picture, at = cut_of(rows[f"{tree}.{tier}.{man}"])
                cuts[tree] = (picture, at)
            plain.append([(f"{place.split(' (')[0]} | {'main' if tree == 'main' else 'agent/world'} | {tier_words}", cuts[tree][0]) for tree in ("main", "branch")])
            order = ["main", "branch"]
            rng.shuffle(order)
            coded.append([(f"{line}{'AB'[c]}", cuts[tree][0]) for c, tree in enumerate(order)])
            for c, tree in enumerate(order):
                key["pages"][f"{line}{'AB'[c]}"] = {"page": n, "place": man, "tier": tier, "tree": tree, "still": rows[f"{tree}.{tier}.{man}"]["still"], "cutAt": list(cuts[tree][1])}
        size = save(page(f"{place}. {head}. Cuts of {CUT} by {CUT} pixels of the still, not scaled.", plain), f"{out}/{name}.plain.{n}")
        save(page(f"Page {n}. Cuts of {CUT} by {CUT} pixels, not scaled.", coded), f"{out}/{name}.coded.{n}")
        print(f"page {n}: {size[0]} by {size[1]}")
    with open(f"{out}/{name}.key.json", "w") as f:
        json.dump(key, f, indent=1)
        f.write("\n")


if __name__ == "__main__":
    main()
