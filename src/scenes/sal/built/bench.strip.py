#!/usr/bin/env python3
# ONE STRIP OF EVERY TICK, IN LINES BY LETTER, FOR A FRESH REVIEWER (the lead, Dec 2, 2026, 4:16 and 4:38 PM MT).
# Not for Brandon.
#
#   python3 src/scenes/sal/built/bench.strip.py <out folder> <name> <across> <folder of line A> <folder of line B> ... [--png]
#
# Each folder is one run of `bench.shots.mjs --only beat` over the same ticks (with `--across none|fall|steps|ticks`
# or `--beat off`). The stills are laid `across` to a row, line A over line B over line C, tick after tick; a
# block of lines, then the next ticks. Every tile carries the letter of its line and the number of its tick in
# the strip (A1, B1, C1, A2, ...) and nothing else: which line is which, and every number, is in <name>.key.txt,
# apart from the pictures. The sheets are JPEGs (PNGs with `--png`) at most 1568 pixels wide and at most 1568
# high: <name>.1.jpg, <name>.2.jpg and so on. A still is never made larger: with 4 across a still of 390 is a tile
# of 390. <name>.joints.txt, apart too, holds for every tick and line the height in pixels of each shoulder joint
# in its tile (from the tile's top edge, so a smaller number is higher). Numbers only: nothing here says how a
# picture looks.
import json
import os
import sys

from PIL import Image, ImageDraw, ImageFont

out, name, across = sys.argv[1], sys.argv[2], int(sys.argv[3])
png = "--png" in sys.argv
folders = [f for f in sys.argv[4:] if f != "--png"]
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
still = shots[0][0]["numbers"]["size"][0]
cell = min(W // across, still)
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
            im = Image.open(os.path.join(folders[line], s["picture"])).convert("RGB")
            if im.size != (cell, cell):
                im = im.resize((cell, cell), Image.LANCZOS)
            x0, y0 = (j % across) * cell, (j // across) * block + line * cell
            sheet.paste(im, (x0, y0))
            label = "%s%d" % (chr(65 + line), i + 1)
            d.rectangle((x0, y0, x0 + 10 * len(label) + 8, y0 + 20), fill=(0, 0, 0))
            d.text((x0 + 4, y0 + 2), label, fill=(255, 255, 255), font=font)
    file = "%s.%02d.%s" % (name, len(sheets) + 1, "png" if png else "jpg")
    sheet.save(os.path.join(out, file), **({} if png else {"quality": 90}))
    sheets.append("%s: %d by %d pixels, ticks %d to %d of the strip" % (file, sheet.width, sheet.height, ticks[0] + 1, ticks[-1] + 1))

a = shots[0][0]["asked"]
key = [
    "KEY of %s. Keep it apart from the pictures." % name,
    ("The script's row %s said while an action of the game runs (each line's action is named below), from the player's eye, aimed %s, %s degrees high, the face on its steps. No rings." % (a["id"], a.get("aimed", "where his chest is at rest"), a["degrees"]))
    if a.get("action")
    else "The body's row %s under the script's row %s, from the player's eye, aimed %s, %s degrees high, the face on its steps. No rings." % (a["row"], a["id"], a.get("aimed", "where his chest is at rest"), a["degrees"]),
    "Each tile is %d pixels of a still of %d." % (cell, still),
]
for line in range(lines):
    key.append("Line %s (tiles %s1, %s2, ...): %s" % (chr(65 + line), chr(65 + line), chr(65 + line), sets[line]["url"].split("bench.html?")[1]))
    act = shots[line][0]["asked"].get("action")
    if act:
        rows = []
        for p in shots[line]:
            if p["numbers"]["performance"] not in rows:
                rows.append(p["numbers"]["performance"])
        if act["name"] == "idle":
            key.append("   the line alone: no action runs, he holds the home pose. The body's row: %s." % ", ".join(rows))
        else:
            key.append("   the game's action \"%s\", variant %d, begun %d ticks before the line's first tick, drawn as the game draws it (the beat is taken away at the action's takes and let-goes). The body's rows in these ticks: %s; its steps at the first and the last tick: %d and %d." % (act["name"], act["variant"], -act["since"], ", ".join(rows), shots[line][0]["numbers"]["step"], shots[line][-1]["numbers"]["step"]))
key += [
    "   (`across=none`: the face's own beat, held for the face's step, as it is drawn today. `across=steps`: the mean of this face step's beat and the one before's. `across=fall`: the face's own beat wherever it is above 0; where it falls to 0 and stays 0 for the config's `lineEaseSeconds` (0.2 s, three face steps), the fall is spread over those steps by the folder's ease curve, on the face's steps. `across=falls`: as `fall`, and also eases a fall to 0 between two pulses of one laugh over the same 0.2 s, rise untouched. `beat=off`: no beat is laid on.)",
] + sheets + ["", "tick of the strip  tick of the line  second  puppet step (of the line's clock)  the face's beat  " + "  ".join("laid on line %s" % chr(65 + l) for l in range(lines))]
for i in range(n):
    p = shots[0][i]
    key.append("%17d  %16d  %6.3f  %11d  %15.4f  " % (i + 1, p["asked"]["tick"], p["numbers"]["second"], p["asked"]["step"], p["numbers"]["beat"]) + "  ".join("%14.4f" % shots[l][i]["numbers"]["beatLaid"] for l in range(lines)))
open(os.path.join(out, "%s.key.txt" % name), "w").write("\n".join(key) + "\n")

# The shoulder joints' heights in the tile: for the lead, not for the reviewer.
scale = cell / still
names = ["upper_arm_L", "upper_arm_R"]
table = [
    "SHOULDER JOINTS of %s, in pixels from the top edge of the tile (a tile is %d pixels high; a smaller number is higher). Keep it apart from the pictures." % (name, cell),
    "L is his left shoulder joint (the bone upper_arm_L's head), R his right. Lines by letter as in %s.key.txt." % name,
    "",
    "tick of the strip  tick of the line  " + "  ".join("%s: L      R" % chr(65 + l) for l in range(lines)),
]
for i in range(n):
    table.append("%17d  %16d  " % (i + 1, shots[0][i]["asked"]["tick"]) + "  ".join("%7.1f %6.1f" % tuple(shots[l][i]["numbers"]["joints"][j]["px"][1] * scale for j in names) for l in range(lines)))
table.append("")
for l in range(lines):
    for j, word in zip(names, ["L", "R"]):
        ys = [shots[l][i]["numbers"]["joints"][j]["px"][1] * scale for i in range(n)]
        steps = [abs(ys[i] - ys[i - 1]) for i in range(1, n)]
        table.append("Line %s, %s: highest %.1f, lowest %.1f, the largest change from one tick to the next %.1f pixels (to tick %d of the strip)." % (chr(65 + l), word, min(ys), max(ys), max(steps), steps.index(max(steps)) + 2))
open(os.path.join(out, "%s.joints.txt" % name), "w").write("\n".join(table) + "\n")
print("\n".join(sheets))
