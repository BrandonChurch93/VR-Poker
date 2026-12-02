#!/usr/bin/env python3
# THE STRIPS OF THE SHOULDER BEAT, for a fresh reviewer (the lead, Dec 2, 2026). Not for Brandon.
#
#   python3 src/scenes/sal/built/bench.beat.py <folder of bench.shots.mjs --only beat> <out folder>
#
# Two JPEGs, each at most 1568 pixels wide: the stills side by side in the order they were asked, and the same
# stills again with a ring on each shoulder joint (the bones upper_arm_L and upper_arm_R, where the page says they
# are in the picture). Under each still: the row of the body, the row of the script, the second of the line, the
# step, face.breath.beat, and with the rings the joints' height in the room. Numbers only: nothing here says how it looks.
import json
import os
import sys

from PIL import Image, ImageDraw, ImageFont

src, out = sys.argv[1], sys.argv[2]
shots = json.load(open(os.path.join(src, "shots.json")))["sets"]["beat"]
os.makedirs(out, exist_ok=True)
try:
    font = ImageFont.truetype("DejaVuSans.ttf", 11)
except OSError:
    font = ImageFont.load_default()
W = 1568
n = len(shots)
cell = W // n
band = 64


def strip(rings):
    sheet = Image.new("RGB", (cell * n, cell + band), (0, 0, 0))
    d = ImageDraw.Draw(sheet)
    for i, s in enumerate(shots):
        im = Image.open(os.path.join(src, s["picture"])).convert("RGB")
        scale = cell / im.width
        im = im.resize((cell, cell), Image.LANCZOS)
        sheet.paste(im, (i * cell, 0))
        a, num = s["asked"], s["numbers"]
        lines = [a["row"], "under %s, %.3f s" % (a["id"], num["second"]), "step %d, beat %.3f" % (a["step"], num["beat"])]
        if rings:
            for name, colour in (("upper_arm_L", (255, 220, 0)), ("upper_arm_R", (0, 220, 255))):
                x, y = num["joints"][name]["px"]
                x, y = i * cell + x * scale, y * scale
                d.ellipse((x - 6, y - 6, x + 6, y + 6), outline=colour, width=2)
            lines.append("joints L %.4f m, R %.4f m high" % (num["joints"]["upper_arm_L"]["at"][1], num["joints"]["upper_arm_R"]["at"][1]))
        for j, t in enumerate(lines):
            d.text((i * cell + 4, cell + 3 + j * 14), t, fill=(255, 255, 255), font=font)
    return sheet


strip(False).save(os.path.join(out, "beat.stills.jpg"), quality=92)
strip(True).save(os.path.join(out, "beat.joints.jpg"), quality=92)
print(json.dumps([{"second": s["numbers"]["second"], "step": s["asked"]["step"], "beat": round(s["numbers"]["beat"], 4), "L": [round(v, 4) for v in s["numbers"]["joints"]["upper_arm_L"]["at"]], "R": [round(v, 4) for v in s["numbers"]["joints"]["upper_arm_R"]["at"]]} for s in shots]))
