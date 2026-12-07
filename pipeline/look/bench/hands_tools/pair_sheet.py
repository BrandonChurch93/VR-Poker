#!/usr/bin/env python3
"""Two sets of run_views' stretch frames side by side, plain, cut to the hand (ruling B1138, 2): rows the chip's
pinch, the fan, the glass; columns: left hand of --a, left hand of --b, right hand of --a, right hand of --b. The cut
is the same box for both sets (from --a's marks). No word is drawn on the picture; its record says which set is which.

  python3 pipeline/look/bench/hands_tools/pair_sheet.py --a <frames> --b <frames> --out <sheet.jpg> [--tier rough] [--cell 1400]
"""
import argparse, json, os
import numpy as np
from PIL import Image

ap = argparse.ArgumentParser()
ap.add_argument("--a", required=True); ap.add_argument("--b", required=True); ap.add_argument("--out", required=True)
ap.add_argument("--tier", default="rough"); ap.add_argument("--cell", type=int, default=1400)
a = ap.parse_args()
marks = json.load(open(os.path.join(a.a, f"stretch_marks_{a.tier}.json")))
GAP, C = 16, a.cell
sheet = Image.new("RGB", (4 * C + 5 * GAP, 3 * C + 4 * GAP), (255, 255, 255))
numbers = {}
for r, grip in enumerate(["chip", "fan", "glass"]):
    for s, side in enumerate(["left", "right"]):
        m = marks[f"stretch_{grip}_{side}"]
        pair = [Image.open(os.path.join(d, m["frame"])).convert("RGB") for d in (a.a, a.b)]
        W, H = pair[0].size
        x0, y0, x1, y1 = m["clayBoxPx"]
        cx, cy = (max(0, x0) + min(W, x1)) // 2, (max(0, y0) + min(H, y1)) // 2
        left, top = min(max(0, cx - C // 2), max(0, W - C)), min(max(0, cy - C // 2), max(0, H - C))
        box = (left, top, min(W, left + C), min(H, top + C))
        for k, img in enumerate(pair):
            cell = Image.new("RGB", (C, C), (214, 214, 216)); cell.paste(img.crop(box), (0, 0))
            sheet.paste(cell, (GAP + (s * 2 + k) * (C + GAP), GAP + r * (C + GAP)))
        d = np.abs(np.asarray(pair[0].crop(box)).astype(int) - np.asarray(pair[1].crop(box)).astype(int)).max(axis=2)
        numbers[f"{grip}_{side}"] = {"boxPx": list(box), "pixelsDifferingByOver8": int((d > 8).sum()), "byOver60": int((d > 60).sum()), "ofPixels": int(d.size)}
os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
sheet.save(a.out, quality=90)
json.dump(numbers, open(a.out + ".json", "w"), indent=1)
print(f"[pair] {a.out}: {sheet.size[0]}x{sheet.size[1]}, {os.path.getsize(a.out) / 1048576:.2f} MB")
for k, v in numbers.items(): print(f"[pair] {k}: {v['pixelsDifferingByOver8']} of {v['ofPixels']} pixels differ by over 8, {v['byOver60']} by over 60 (read from the frames' PNGs)")
