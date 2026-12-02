#!/usr/bin/env python3
# ONE STRIP OF EVERY TICK, IN LINES BY LETTER, FOR A FRESH REVIEWER (the lead, Dec 2, 2026, 4:16 and 4:38 PM MT).
# Not for Brandon.
#
#   python3 src/scenes/sal/built/bench.strip.py <out folder> <name> <across> <folder of line A> <folder of line B> ...
#
# Each folder is one run of `bench.shots.mjs --only beat` over the same ticks (with `--across none|steps|ticks`
# or `--beat off`). The stills are laid `across` to a row, line A over line B over line C, tick after tick; a
# block of lines, then the next ticks. Every tile carries the letter of its line and the number of its tick in
# the strip (A1, B1, C1, A2, ...) and nothing else: which line is which, and every number, is in <name>.key.txt,
# apart from the pictures. The sheets are JPEGs at most 1568 pixels wide and at most 1568 high: <name>.1.jpg,
# <name>.2.jpg and so on. Numbers only: nothing here says how a picture looks.
import json
import os
import sys

from PIL import Image, ImageDraw, ImageFont

out, name, across = sys.argv[1], sys.argv[2], int(sys.argv[3])
folders = sys.argv[4:]
sets = [json.load(open(os.path.join(f, "shots.json"))) for f in folders]
shots = [s["sets"]["beat"] for s in sets]
for other in shots[1:]:
    if [a["asked"]["tick"] for a in shots[0]] != [b["asked"]["tick"] for b in other]:
        sys.exit("bench.strip: the folders do not hold the same ticks")
os.makedirs(out, exist_ok=True)
try:
    font = ImageFont.truetype("DejaVuSans-Bold.ttf", 14)
except OSError:
    font = ImageFont.load_default()
W = 1568
cell = W // across
gap = 12
lines = len(folders)
block = lines * cell + gap
blocks_a_sheet = max(1, 1568 // block)
n = len(shots[0])

sheets = []
for first in range(0, n, across * blocks_a_sheet):
    ticks = range(first, min(n, first + across * blocks_a_sheet))
    rows = (len(ticks) + across - 1) // across
    sheet = Image.new("RGB", (cell * across, rows * block - gap), (0, 0, 0))
    d = ImageDraw.Draw(sheet)
    for j, i in enumerate(ticks):
        for line in range(lines):
            s = shots[line][i]
            im = Image.open(os.path.join(folders[line], s["picture"])).convert("RGB").resize((cell, cell), Image.LANCZOS)
            x0, y0 = (j % across) * cell, (j // across) * block + line * cell
            sheet.paste(im, (x0, y0))
            label = "%s%d" % (chr(65 + line), i + 1)
            d.rectangle((x0, y0, x0 + 10 * len(label) + 8, y0 + 20), fill=(0, 0, 0))
            d.text((x0 + 4, y0 + 2), label, fill=(255, 255, 255), font=font)
    file = "%s.%d.jpg" % (name, len(sheets) + 1)
    sheet.save(os.path.join(out, file), quality=90)
    sheets.append("%s: %d by %d pixels, ticks %d to %d of the strip" % (file, sheet.width, sheet.height, ticks[0] + 1, ticks[-1] + 1))

a = shots[0][0]["asked"]
key = [
    "KEY of %s. Keep it apart from the pictures." % name,
    "The body's row %s under the script's row %s, from the player's eye, aimed at where his chest is at rest, %s degrees high, the face on its steps. No rings." % (a["row"], a["id"], a["degrees"]),
    "Each tile is %d pixels of a still of %d." % (cell, shots[0][0]["numbers"]["size"][0]),
]
for line in range(lines):
    key.append("Line %s (tiles %s1, %s2, ...): %s" % (chr(65 + line), chr(65 + line), chr(65 + line), sets[line]["url"].split("bench.html?")[1]))
key += [
    "   (`across=none`: the face's own beat, held for the face's step, as it is drawn today. `across=steps`: the mean of this face step's beat and the one before's. `beat=off`: no beat is laid on.)",
] + sheets + ["", "tick of the strip  tick of the line  second  puppet step  the face's beat  " + "  ".join("laid on line %s" % chr(65 + l) for l in range(lines))]
for i in range(n):
    p = shots[0][i]
    key.append("%17d  %16d  %6.3f  %11d  %15.4f  " % (i + 1, p["asked"]["tick"], p["numbers"]["second"], p["asked"]["step"], p["numbers"]["beat"]) + "  ".join("%14.4f" % shots[l][i]["numbers"]["beatLaid"] for l in range(lines)))
open(os.path.join(out, "%s.key.txt" % name), "w").write("\n".join(key) + "\n")
print("\n".join(sheets))
