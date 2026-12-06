#!/usr/bin/env python3
"""Assemble Call 213 (M127 pt 4) Sal 5-action comparison sheet from the player's seat on rough tier."""
import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

WORK = Path("out/work/call213_scene")
OUT = Path("pipeline/look/bench/call213_scene/call213_sal_actions_rough.jpg")

manifest = json.loads((WORK / "manifest.json").read_text())

# 1:1 crop from 1280x720 seat ("eyes") camera covering Sal's head, sleeve-caps, jacket, both hands, cigar, cards, chips, and table edge.
CROP = (300, 0, 980, 480)  # 680 x 480
PW, PH = CROP[2] - CROP[0], CROP[3] - CROP[1]
PAD = 18
LABEL_H = 44
TITLE_H = 56
COLS, ROWS = 3, 2

W = PAD + COLS * (PW + PAD)
H = TITLE_H + PAD + ROWS * (PH + LABEL_H + PAD)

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
font_label = get_font(16)
font_sub = get_font(13)

draw.text(
    (PAD, 16),
    "Call 213 (M127 pt 4) — Sal built (D3 body + E1 head) 5 live actions from player's seat (rough, 1280x720 crop x=300..980 y=0..480)",
    fill=(235, 228, 218),
    font=font_title,
)

for idx, item in enumerate(manifest):
    col = idx % COLS
    row = idx // COLS
    x = PAD + col * (PW + PAD)
    y = TITLE_H + PAD + row * (PH + LABEL_H + PAD)

    im = Image.open(item["file"]).convert("RGB").crop(CROP)
    canvas.paste(im, (x, y))
    draw.rectangle([x, y, x + PW - 1, y + PH - 1], outline=(70, 65, 62), width=1)

    ly = y + PH + 4
    draw.text((x + 4, ly), item["label"], fill=(245, 238, 225), font=font_label)
    sub = f"night/hand.whole seed 2 | tick {item['tick']} [{item['actionSince']}..{item['actionUntil']}] | variant #{item['variant']} | draws {item['draws']}"
    draw.text((x + 4, ly + 22), sub, fill=(175, 168, 158), font=font_sub)

# Slot 6: info card
col, row = 2, 1
x = PAD + col * (PW + PAD)
y = TITLE_H + PAD + row * (PH + LABEL_H + PAD)
draw.rectangle([x, y, x + PW - 1, y + PH + LABEL_H - 1], fill=(32, 30, 30), outline=(70, 65, 62), width=1)
lines = [
    "SHEET KEY & CAPTURE PARAMETERS",
    "",
    "Branch: agent/scene-sal-body (join-ready, NOT on main)",
    "Assets: D3 body (479fa27c) + E1 head (b1867823)",
    "Tier: rough (public/assets/men/sal-*.rough.glb)",
    "Camera: player's seat (window.vrPoker.still('eyes'))",
    "Preset: hand.whole (seed 2, autoplay: true)",
    "Crop: 1:1 native pixels (x=300..980, y=0..480 of 1280x720)",
    "",
    "Panels:",
    "  1. look at his cards #0 (tick 4576) — sleeve-cap from seat",
    "  2. deal the draw #0 (tick 6004)",
    "  3. push a bet #0 (tick 11062)",
    "  4. shuffle #2 (tick 3970)",
    "  5. puff his cigar #0 (tick 2316)",
]
ty = y + 20
for i, line in enumerate(lines):
    f = font_label if i == 0 else font_sub
    c = (245, 238, 225) if i == 0 else (200, 194, 184)
    draw.text((x + 18, ty), line, fill=c, font=f)
    ty += 26 if i == 0 else 22

OUT.parent.mkdir(parents=True, exist_ok=True)
canvas.save(OUT, quality=92)
print(f"Wrote {OUT} ({OUT.stat().st_size} bytes, {W}x{H})")
