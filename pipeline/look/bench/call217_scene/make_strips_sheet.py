#!/usr/bin/env python3
"""Assemble Call 217 (M130 Scene) 5-action x 3-frame (start, middle, far point) strip sheets at 1:1 native pixel size."""
import json
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

tier = sys.argv[1] if len(sys.argv) > 1 and sys.argv[1] in ("rough", "film") else "rough"
WORK = Path(f"out/work/call217_scene/{tier}")
OUT = Path(f"pipeline/look/bench/call217_scene/call217_sal_strips_{tier}.jpg")

manifest = json.loads((WORK / "manifest.json").read_text())

# 1:1 native pixel crop from 1280x720 seat ("eyes") camera — ZERO scaling ("at the frame's own size").
CROP = (300, 0, 980, 480)  # 680 x 480
PW, PH = CROP[2] - CROP[0], CROP[3] - CROP[1]
PAD = 16
LABEL_H = 38
ROW_HEADER_H = 26
TITLE_H = 56
COLS = 3
ROWS = len(manifest)

W = PAD + COLS * (PW + PAD)
H = TITLE_H + PAD + ROWS * (ROW_HEADER_H + PH + LABEL_H + PAD)

canvas = Image.new("RGB", (W, H), (22, 20, 20))
draw = ImageDraw.Draw(canvas)

def get_font(size):
    for p in (
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    ):
        if Path(p).exists():
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()

font_title = get_font(22)
font_row = get_font(17)
font_label = get_font(14)

draw.text(
    (PAD, 16),
    f"Call 217 (M130 Scene) — Sal 5 live actions x 3 frames (start / middle / far) | {tier} tier | seat eyes 1:1 native crop (680x480)",
    fill=(235, 228, 218),
    font=font_title,
)

for r_idx, item in enumerate(manifest):
    ry = TITLE_H + PAD + r_idx * (ROW_HEADER_H + PH + LABEL_H + PAD)
    draw.text(
        (PAD, ry + 2),
        f"{item['label']}  (variant #{item['variant']}, span [{item['actionSince']}..{item['actionUntil']}], hand.whole seed 2)",
        fill=(245, 224, 180),
        font=font_row,
    )
    y = ry + ROW_HEADER_H
    for c_idx, fr in enumerate(item["frames"]):
        x = PAD + c_idx * (PW + PAD)
        im = Image.open(fr["file"]).convert("RGB").crop(CROP)
        canvas.paste(im, (x, y))
        draw.rectangle([x, y, x + PW - 1, y + PH - 1], outline=(70, 65, 62), width=1)
        ly = y + PH + 6
        lbl = f"{fr['slot'].upper()} | tick {fr['tick']} | {fr['action']} #{fr['variant']} | draws {fr['draws']}"
        draw.text((x + 4, ly), lbl, fill=(220, 214, 205), font=font_label)

OUT.parent.mkdir(parents=True, exist_ok=True)
canvas.save(OUT, quality=92)
print(f"Wrote {OUT} ({OUT.stat().st_size} bytes, {W}x{H})")
