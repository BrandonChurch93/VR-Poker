#!/usr/bin/env python3
"""Build Call 211 (M122 pt 3) lamp-swung comparison sheet (film tier, seat v1).

Compares `main (before Call 211)` beside `L3` across 5 lamp swing poses.
Output: pipeline/look/bench/call211_swing/call211_lamp_swung_film.jpg
"""

import json
import pathlib
from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[4]
IN_DIR = ROOT / "out/work/call211_swing"
OUT_PATH = ROOT / "pipeline/look/bench/call211_swing/call211_lamp_swung_film.jpg"

BG = (16, 16, 19)
PANEL = (26, 26, 30)
FG = (242, 242, 244)
MUTED = (176, 178, 186)
ACCENT = (245, 212, 140)
BORDER = (72, 74, 84)


def load_font(size, bold=True):
    candidates = (
        [
            "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
            "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        ]
        if bold
        else [
            "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
            "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        ]
    )
    for p in candidates:
        if pathlib.Path(p).exists():
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


F_TITLE = load_font(34, bold=True)
F_SUB = load_font(20, bold=False)
F_COL = load_font(26, bold=True)
F_COL_SUB = load_font(18, bold=False)
F_ROW = load_font(24, bold=True)
F_ROW_SUB = load_font(19, bold=False)


def main():
    meta = json.loads((IN_DIR / "run_stats.json").read_text())
    poses = meta["poses"]
    kp = meta["knockPeak"]

    pad = 24
    tw, th = 1200, 675  # 16:9 tiles
    W = pad + 2 * tw + pad + pad

    header_h = 148
    col_head_h = 68
    row_lbl_h = 62
    H = header_h + col_head_h + len(poses) * (row_lbl_h + th + pad) + pad

    canvas = Image.new("RGB", (W, H), BG)
    draw = ImageDraw.Draw(canvas)

    # Top header
    draw.text(
        (pad, 20),
        "Call 211 (M122 pt 3) — Lamp-Swung Comparison Sheet (seat v1, film tier, B + I2 head)",
        fill=FG,
        font=F_TITLE,
    )
    draw.text(
        (pad, 66),
        (
            f"lamp.knock kick = 0.5 / 0.95 rad/s (g=9.81, L=0.95, damping=0.25, 60 Hz): "
            f"damped peak = {kp['peak']:.5f} rad ({kp['peakDeg']:.2f} deg) at tick {kp['peakTick']} "
            f"[undamped ~9.38 deg]; maxSwing = {kp['maxSwing']:.3f} rad ({kp['maxSwingDeg']:.2f} deg)"
        ),
        fill=MUTED,
        font=F_SUB,
    )
    draw.text(
        (pad, 98),
        "Seats (layout.ts menSeatsFromT & picture.ts HEAD_CIRCLE_PX): Vince (-0.855, 0, 0) [-x]  |  Sal (0, 0, -0.855) [-z]  |  Donnie (+0.855, 0, 0) [+x]",
        fill=MUTED,
        font=F_SUB,
    )

    # Column headers
    cols = [
        (
            "main (before Call 211)",
            "spot 72 deg / softness 0.55 / focus 0.70  |  wide 3.0  |  bounce #4a382a / #5d6e48 @ 1.0",
            "main",
        ),
        (
            "L3",
            "live spot 48 deg / softness 0.12 / focus 0.95 (72/0.55 kept for smoke & bake)  |  wide 2.8  |  bounce #ffe6c2 / #000000 @ 1.4",
            "L3",
        ),
    ]
    cy = header_h
    for ci, (cname, csub, _) in enumerate(cols):
        x = pad + ci * (tw + pad)
        draw.rectangle([x, cy, x + tw - 1, cy + col_head_h - 6], fill=PANEL, outline=BORDER)
        draw.text((x + 16, cy + 8), cname, fill=ACCENT if ci == 1 else FG, font=F_COL)
        draw.text((x + 16, cy + 38), csub, fill=MUTED, font=F_COL_SUB)

    # Rows
    y = header_h + col_head_h + 6
    for pose in poses:
        draw.text((pad, y + 4), pose["label"], fill=FG, font=F_ROW)
        draw.text((pad, y + 34), pose["detail"], fill=MUTED, font=F_ROW_SUB)
        y += row_lbl_h
        for ci, (_, _, trial_name) in enumerate(cols):
            x = pad + ci * (tw + pad)
            img_path = IN_DIR / f"{pose['id']}.{trial_name}.v1.png"
            img = Image.open(img_path).convert("RGB").resize((tw, th), Image.LANCZOS)
            canvas.paste(img, (x, y))
            draw.rectangle([x, y, x + tw - 1, y + th - 1], outline=BORDER, width=1)
        y += th + pad

    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    canvas.save(OUT_PATH, quality=93, optimize=True)
    print(f"Saved {OUT_PATH} ({canvas.size[0]}x{canvas.size[1]}, {OUT_PATH.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
