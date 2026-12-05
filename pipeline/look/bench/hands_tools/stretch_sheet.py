#!/usr/bin/env python3
"""One sheet of the grips' most stretched edges (ruling B1065, 2).

  python3 pipeline/look/bench/hands_tools/stretch_sheet.py --raw <folder> --out <sheet.jpg> [--tier film] [--cell 1400]

Reads run_views.ts' frames stretch_<grip>_<side>_<tier>.png and stretch_marks.mts' stretch_marks_<tier>.json. Three
rows: the fan of five, the glass wrapped, the chip pinched. Four columns: the left hand plain, the same frame with the
marks, the right hand plain, the same with the marks. Every cell is the frame's own pixels (no scaling), cut to a
square of --cell pixels about the middle of the hand's clay on the frame. A mark is a line along the edge and a ring
about its middle. The line is red where a ray from the eye reaches it, blue where the hand's own surface lies in front
of it, yellow where the held thing does (11 places tried along each edge); the ring is red when any part of the edge
is reached. No words are drawn.
"""
import argparse
import json
import os

from PIL import Image, ImageDraw

ap = argparse.ArgumentParser()
ap.add_argument("--raw", required=True)
ap.add_argument("--out", required=True)
ap.add_argument("--tier", default="film")
ap.add_argument("--cell", type=int, default=1400)
a = ap.parse_args()
marks = json.load(open(os.path.join(a.raw, f"stretch_marks_{a.tier}.json")))
GAP, PAPER = 16, (255, 255, 255)
RED, BLUE, YELLOW = (255, 40, 40), (60, 140, 255), (255, 220, 0)
C = a.cell
sheet = Image.new("RGB", (4 * C + 5 * GAP, 3 * C + 4 * GAP), PAPER)
for r, grip in enumerate(["fan", "glass", "chip"]):
    for s, side in enumerate(["left", "right"]):
        m = marks[f"stretch_{grip}_{side}"]
        plain = Image.open(os.path.join(a.raw, m["frame"])).convert("RGB")
        W, H = plain.size
        x0, y0, x1, y1 = m["clayBoxPx"]
        cx, cy = (max(0, x0) + min(W, x1)) // 2, (max(0, y0) + min(H, y1)) // 2
        left, topy = min(max(0, cx - C // 2), max(0, W - C)), min(max(0, cy - C // 2), max(0, H - C))
        box = (left, topy, min(W, left + C), min(H, topy + C))
        marked = plain.copy()
        d = ImageDraw.Draw(marked)
        for e in m["top"]:
            (ax, ay), (bx, by) = e["px"]
            mx, my = e["middlePx"]
            n = len(e["parts"])
            for k, part in enumerate(e["parts"]):
                # each tried place colours its own stretch of the line (the ends' twentieths go with the nearest)
                f0, f1 = (0 if k == 0 else 0.05 + 0.9 * (k - 0.5) / (n - 1)), (1 if k == n - 1 else 0.05 + 0.9 * (k + 0.5) / (n - 1))
                col = RED if part == "seen" else BLUE if part == "hand" else YELLOW if part == "thing" else None
                if col:
                    d.line([(ax + (bx - ax) * f0, ay + (by - ay) * f0), (ax + (bx - ax) * f1, ay + (by - ay) * f1)], fill=col, width=3)
            ring = RED if e["seenFromTheEye"] else BLUE if all(x == "hand" for x in e["parts"]) else YELLOW
            d.ellipse([mx - 18, my - 18, mx + 18, my + 18], outline=ring, width=3)
        for k, img in enumerate([plain, marked]):
            cell = Image.new("RGB", (C, C), (214, 214, 216))
            cell.paste(img.crop(box), (0, 0))
            sheet.paste(cell, (GAP + (s * 2 + k) * (C + GAP), GAP + r * (C + GAP)))
os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
sheet.save(a.out, quality=90)
print(f"[sheet] {a.out}: {sheet.size[0]}x{sheet.size[1]}, {os.path.getsize(a.out) / 1048576:.2f} MB")
