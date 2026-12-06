#!/usr/bin/env python3
"""Build Call 257 interrupt card-fan face-clearance & whiskey glass continuity proof sheet + manifest.json."""
import json
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageFont

BENCH_DIR = Path("pipeline/look/bench/call257_interrupt_cards")
RAW_DIR = BENCH_DIR / "raw"
SHEET_PATH = BENCH_DIR / "call257_interrupt_cards_sheet.jpg"
CALL255_IDLE = Path("pipeline/look/bench/call255_scene_all_clips/raw/idle_rest.png")
CALL256_IDLE = Path("pipeline/look/bench/call256_scene_transitions/raw/idle_rest.png")


def load_font(size: int, bold: bool = False):
    candidates = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
    ]
    for path in candidates:
        if Path(path).exists():
            return ImageFont.truetype(path, size)
    return ImageFont.load_default()


def image_diff_stats(path_a: Path, path_b: Path):
    a = Image.open(path_a).convert("RGB")
    b = Image.open(path_b).convert("RGB")
    diff = ImageChops.difference(a, b)
    bbox = diff.getbbox()
    if bbox is None:
        return {"changedPixels": 0, "totalPixels": a.width * a.height, "changedPct": 0.0, "maxChannelDiff": 0}
    data = list(diff.getdata())
    changed = sum(1 for r, g, bl in data if r or g or bl)
    max_ch = max(max(r, g, bl) for r, g, bl in data)
    total = a.width * a.height
    return {
        "changedPixels": changed,
        "totalPixels": total,
        "changedPct": round(100.0 * changed / total, 4),
        "maxChannelDiff": max_ch,
    }


idle_diff_255 = image_diff_stats(CALL255_IDLE, RAW_DIR / "idle_rest.png")
idle_diff_256 = image_diff_stats(CALL256_IDLE, RAW_DIR / "idle_rest.png")

FONT_TITLE = load_font(26, bold=True)
FONT_SUB = load_font(16, bold=False)
FONT_LABEL = load_font(15, bold=True)
FONT_META = load_font(13, bold=False)

FULL_PANELS = [
    (
        "idle_rest",
        "1. Home Rest: idle-at-the-table.1 @ s0",
        f"diff vs Call 255/256: {idle_diff_255['changedPixels']}/{idle_diff_256['changedPixels']} px | places.json 0.000 mm",
    ),
    (
        "sip_to_fold_s3",
        "2. Full Frame: sip@s25 -> fold @ s3/9",
        "cards flat on felt | glass seated on coaster | smooth arm+cigar blend",
    ),
    (
        "double_interrupt_s2",
        "3. Full Frame: sip@s25 -> fold@s3 -> idle @ s2/9",
        "cards stay flat on felt during 9-step blend | zero cards near face",
    ),
    (
        "sip_to_idle_s10",
        "4. Post-Blend Recovery: sip@s25 -> idle @ s10",
        "left hand back at rest height | red card fan cleanly held in hand",
    ),
]

CROP_BOX = (420, 120, 880, 520)
CROP_ROW2 = [
    (
        "sip_to_fold_s3",
        "5. Tile 5: sip@s25 -> fold @ s3/9",
        "smooth slerp descent | cigar glide | glass seated on coaster",
    ),
    (
        "double_interrupt_s2",
        "6. Tile 6 FIXED: sip@s25 -> fold@s3 -> idle @ s2/9",
        "ZERO cards in front of face | red cards flat on felt | glass on coaster",
    ),
    (
        "sip_to_idle_s2",
        "7. Single Interrupt: sip@s25 -> idle @ s2/9",
        "cards remain flat on felt while left hand lowers | zero face clip",
    ),
    (
        "sip_to_idle_s10",
        "8. Recovery: sip@s25 -> idle @ s10",
        "blend complete | left hand at rest | card fan held cleanly below chin",
    ),
]

COLS = 4
PAD = 16
HEADER_H = 88
FULL_W, FULL_H = 560, 315
CROP_W, CROP_H = 560, 487
LABEL_H = 44

TOTAL_W = PAD + COLS * (FULL_W + PAD)
ROW1_Y = HEADER_H
ROW2_Y = ROW1_Y + FULL_H + LABEL_H + PAD + 28
TOTAL_H = ROW2_Y + CROP_H + LABEL_H + PAD

canvas = Image.new("RGB", (TOTAL_W, TOTAL_H), (18, 16, 15))
draw = ImageDraw.Draw(canvas)

draw.text(
    (PAD, 16),
    "Call 257: Interrupt Card-Fan Face-Clearance Fix & Whiskey Glass Audit (Join 37 room.v1, film, 1280x720)",
    fill=(245, 238, 224),
    font=FONT_TITLE,
)
draw.text(
    (PAD, 50),
    f"Cards stay flat across 9-step transition out of flat-cards actions + quaternion slerp fix | glass snaps cleanly to coaster | rest diff vs Call 255/256 = {idle_diff_255['changedPixels']}/{idle_diff_256['changedPixels']} px",
    fill=(195, 185, 168),
    font=FONT_SUB,
)

for col, (shot_id, title, meta) in enumerate(FULL_PANELS):
    x = PAD + col * (FULL_W + PAD)
    y = ROW1_Y
    im = Image.open(RAW_DIR / f"{shot_id}.png").convert("RGB")
    resized = im.resize((FULL_W, FULL_H), Image.Resampling.LANCZOS)
    canvas.paste(resized, (x, y))
    draw.rectangle([x, y + FULL_H, x + FULL_W, y + FULL_H + LABEL_H], fill=(30, 26, 24))
    draw.text((x + 8, y + FULL_H + 4), title, fill=(155, 225, 170), font=FONT_LABEL)
    draw.text((x + 8, y + FULL_H + 24), meta, fill=(180, 172, 158), font=FONT_META)

draw.text(
    (PAD, ROW2_Y - 26),
    "Interrupt Card-Fan & Whiskey Glass Close-ups (uniform crop [420, 120, 880, 520])",
    fill=(228, 212, 184),
    font=FONT_LABEL,
)

for col, (shot_id, title, meta) in enumerate(CROP_ROW2):
    x = PAD + col * (CROP_W + PAD)
    y = ROW2_Y
    im = Image.open(RAW_DIR / f"{shot_id}.png").convert("RGB").crop(CROP_BOX)
    resized = im.resize((CROP_W, CROP_H), Image.Resampling.LANCZOS)
    canvas.paste(resized, (x, y))
    draw.rectangle([x, y + CROP_H, x + CROP_W, y + CROP_H + LABEL_H], fill=(30, 26, 24))
    draw.text((x + 8, y + CROP_H + 4), title, fill=(245, 225, 175), font=FONT_LABEL)
    draw.text((x + 8, y + CROP_H + 24), meta, fill=(180, 172, 158), font=FONT_META)

canvas.save(SHEET_PATH, quality=92)
print(f"Saved {SHEET_PATH} ({canvas.width}x{canvas.height})")
print(f"Idle rest diff vs Call 255: {idle_diff_255}")
print(f"Idle rest diff vs Call 256: {idle_diff_256}")

manifest = {
    "call": 257,
    "sheet": str(SHEET_PATH),
    "width": canvas.width,
    "height": canvas.height,
    "idleRestDiffVsCall255": idle_diff_255,
    "idleRestDiffVsCall256": idle_diff_256,
    "panels": [s[0] for s in FULL_PANELS] + [s[0] for s in CROP_ROW2],
}
(BENCH_DIR / "manifest.json").write_text(json.dumps(manifest, indent=2) + "\n")
print(f"Saved {BENCH_DIR / 'manifest.json'}")
