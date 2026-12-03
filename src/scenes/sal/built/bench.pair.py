#!/usr/bin/env python3
# THE SAME STILLS OF TWO BUILDS, PAIR BY PAIR, BY LETTER (the lead, Dec 2, 2026, 7:34 PM MT). Not for Brandon.
#
#   python3 src/scenes/sal/built/bench.pair.py <out folder> <name> <set> <folder of A> <folder of B> [--png]
#        [--a "<what A is>"] [--b "<what B is>"]
#
# Each folder is one run of `bench.shots.mjs --only <set>` with the same stills asked (two bodies, two heads, two
# tips). Every still of A stands left of the same still of B, each with its letter and its number (A1, B1, A2,
# ...) and nothing else. NO STILL IS SCALED: a tile is the still, pixel for pixel. A sheet is at most 1568 wide
# and 1568 high: <name>.01.jpg and so on (PNGs with `--png`). <name>.key.txt, apart, says what each folder is (its
# page's address and its `--note`), what was asked for each pair, and how many pixels of the pair differ, how many
# by more than 8 of 255, and the box they lie in. Numbers only: nothing here says how a picture looks.
import json
import os
import random
import sys

from PIL import Image, ImageChops, ImageDraw, ImageFont

png = "--png" in sys.argv
words = {}
rest = []
argv = sys.argv[1:]
while argv:
    a = argv.pop(0)
    if a in ("--a", "--b", "--shuffle"):
        words[a] = argv.pop(0)
    elif a != "--png":
        rest.append(a)
out, name, which, fa, fb = rest[:5]
jobs = [json.load(open(os.path.join(f, "shots.json"))) for f in (fa, fb)]
shots = [j["sets"][which] for j in jobs]
if [json.dumps(s["asked"], sort_keys=True) for s in shots[0]] != [json.dumps(s["asked"], sort_keys=True) for s in shots[1]]:
    sys.exit("bench.pair: the two folders do not hold the same stills")
os.makedirs(out, exist_ok=True)
try:
    font = ImageFont.truetype("DejaVuSans-Bold.ttf", 14)
except OSError:
    font = ImageFont.load_default()
w, h = shots[0][0]["numbers"]["size"]
if 2 * w > 1568 or h > 1568:
    sys.exit("bench.pair: two stills of %d by %d do not fit a sheet of 1568 unscaled" % (w, h))
across = max(1, 1568 // (2 * w))
rows = max(1, 1568 // h)
n = len(shots[0])
shuffled = "--shuffle" in words
rng = random.Random(words["--shuffle"]) if shuffled else None
flips = [rng.choice([False, True]) for _ in range(n)] if shuffled else [False] * n
desc_a = words.get("--a") or jobs[0].get("note") or fa
desc_b = words.get("--b") or jobs[1].get("note") or fb
key = [
    "KEY of %s. Keep it apart from the pictures." % name,
    "The set `%s` of the bench, %d stills of %d by %d, none scaled. %s" % (which, n, w, h, "A and B are shuffled per pair (seed %s)." % words["--shuffle"] if shuffled else "A is left of B in every pair."),
    "Build 0: %s; the page's address: %s" % (desc_a, jobs[0]["url"].split("bench.html?")[1]),
    "Build 1: %s; the page's address: %s" % (desc_b, jobs[1]["url"].split("bench.html?")[1]),
    "",
]
sheets = 0
for first in range(0, n, across * rows):
    part = range(first, min(n, first + across * rows))
    sheet = Image.new("RGB", (2 * w * min(across, len(part)), h * ((len(part) + across - 1) // across)), (0, 0, 0))
    d = ImageDraw.Draw(sheet)
    for j, i in enumerate(part):
        order = (1, 0) if flips[i] else (0, 1)
        ims = [Image.open(os.path.join((fa, fb)[src], shots[src][i]["picture"])).convert("RGB") for src in order]
        for l, im in enumerate(ims):
            x0, y0 = (j % across) * 2 * w + l * w, (j // across) * h
            sheet.paste(im, (x0, y0))
            label = "%s%d" % ("AB"[l], i + 1)
            d.rectangle((x0, y0, x0 + 10 * len(label) + 8, y0 + 20), fill=(0, 0, 0))
            d.text((x0 + 4, y0 + 2), label, fill=(255, 255, 255), font=font)
        diff = ImageChops.difference(ims[0], ims[1])
        r, g, b = diff.split()
        most = ImageChops.lighter(ImageChops.lighter(r, g), b)
        any_ = most.point(lambda v: 255 if v > 0 else 0)
        over = most.point(lambda v: 255 if v > 8 else 0)
        box = any_.getbbox()
        who = "A=Build %d, B=Build %d; " % (order[0], order[1]) if shuffled else ""
        key.append("pair %d (A%d, B%d): %sasked %s; %d of %d pixels differ, %d by more than 8 of 255; %s" % (
            i + 1, i + 1, i + 1, who, json.dumps(shots[0][i]["asked"]), any_.histogram()[255], w * h, over.histogram()[255],
            "they lie in x %d to %d, y %d to %d" % (box[0], box[2] - 1, box[1], box[3] - 1) if box else "no pixel differs"))
    sheets += 1
    file = "%s.%02d.%s" % (name, sheets, "png" if png else "jpg")
    sheet.save(os.path.join(out, file), **({} if png else {"quality": 90}))
    key.append("   %s: %d by %d pixels, pairs %d to %d" % (file, sheet.width, sheet.height, part[0] + 1, part[-1] + 1))
open(os.path.join(out, "%s.key.txt" % name), "w").write("\n".join(key) + "\n")
print("bench.pair: %d sheet(s) of %s, %s.key.txt" % (sheets, name, name))
