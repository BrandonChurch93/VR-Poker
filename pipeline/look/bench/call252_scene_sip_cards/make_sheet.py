#!/usr/bin/env python3
"""Build Call 252 (M160 Call 251 standing order) Sal sip card-fan before/after proof sheet + manifest.json."""
import json
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageFont

BENCH_DIR = Path("pipeline/look/bench/call252_scene_sip_cards")
RAW_DIR = BENCH_DIR / "raw"
SHEET_PATH = BENCH_DIR / "call252_sip_cards_sheet.jpg"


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


idle_diff = image_diff_stats(RAW_DIR / "before_idle_rest.png", RAW_DIR / "after_idle_rest.png")
sip3_diff = image_diff_stats(RAW_DIR / "before_sip3_s16.png", RAW_DIR / "after_sip3_s16.png")
sip1_diff = image_diff_stats(RAW_DIR / "before_sip1_s20.png", RAW_DIR / "after_sip1_s20.png")

FONT_TITLE = load_font(26, bold=True)
FONT_SUB = load_font(16, bold=False)
FONT_LABEL = load_font(15, bold=True)
FONT_META = load_font(13, bold=False)

FULL_PANELS = [
    ("before_sip3_s16", "1. BEFORE (8d332fbe): sip.3 @ s16", "card fan stays on hand L -> blocks mouth/nose"),
    ("after_sip3_s16", "2. AFTER: sip.3 @ s16 (fixed)", "cards laid face-down in Sal's row on felt | mouth clear"),
    ("after_sip1_s20", "3. AFTER: sip.1 @ s20 (fixed)", "cards laid face-down on felt | cigar in hand R"),
    ("after_idle_rest", "4. AFTER: idle-at-the-table.1 @ s0", f"card fan held in hand L | diff vs before: {idle_diff['changedPixels']}px"),
]

CROP_BOX = (430, 120, 870, 500)  # includes Sal's face + chest + his card row on felt
CROP_PANELS = [
    ("before_sip3_s16", "Close-up BEFORE: sip.3 @ s16", "cards lifted across mouth/nose (8d332fbe catch)"),
    ("after_sip3_s16", "Close-up AFTER: sip.3 @ s16", "face clear | 5 cards laid flat face-down on felt"),
    ("after_sip2_s32", "Close-up AFTER: sip.2 @ s32", "long sip peak | face clear | cards flat on felt"),
    ("after_idle_rest", "Close-up AFTER: idle rest @ s0", "fan cleanly held in hand L | places.json 0.000mm"),
]

COLS = 4
PAD = 16
HEADER_H = 88
FULL_W, FULL_H = 560, 315
CROP_W, CROP_H = 560, 484
LABEL_H = 44

TOTAL_W = PAD + COLS * (FULL_W + PAD)
ROW1_Y = HEADER_H
ROW2_Y = ROW1_Y + FULL_H + LABEL_H + PAD + 28
TOTAL_H = ROW2_Y + CROP_H + LABEL_H + PAD

canvas = Image.new("RGB", (TOTAL_W, TOTAL_H), (18, 16, 15))
draw = ImageDraw.Draw(canvas)

draw.text(
    (PAD, 16),
    "Call 252 (M160): Sal Sip Card-Fan Fix — Before vs After Proof (Join 37 room.v1, film tier, 1280x720)",
    fill=(245, 238, 224),
    font=FONT_TITLE,
)
draw.text(
    (PAD, 50),
    f"sip.1..3 lay Sal's 5-card fan flat face-down on the felt (0 face/mouth entry) | idle rest diff={idle_diff['changedPixels']}px | places.json max diff 0.000mm | cigar smoke take/return 0.00mm",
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
    title_col = (240, 120, 110) if "BEFORE" in title else (155, 225, 170) if "AFTER" in title else (245, 238, 224)
    draw.text((x + 8, y + FULL_H + 4), title, fill=title_col, font=FONT_LABEL)
    draw.text((x + 8, y + FULL_H + 24), meta, fill=(180, 172, 158), font=FONT_META)

draw.text(
    (PAD, ROW2_Y - 26),
    "Sal Face + Card Row Close-ups (uniform crop [430, 120, 870, 500] from 1280x720) — before vs after",
    fill=(228, 212, 184),
    font=FONT_LABEL,
)

for col, (shot_id, title, meta) in enumerate(CROP_PANELS):
    x = PAD + col * (CROP_W + PAD)
    y = ROW2_Y
    im = Image.open(RAW_DIR / f"{shot_id}.png").convert("RGB")
    cropped = im.crop(CROP_BOX).resize((CROP_W, CROP_H), Image.Resampling.LANCZOS)
    canvas.paste(cropped, (x, y))
    draw.rectangle([x, y + CROP_H, x + CROP_W, y + CROP_H + LABEL_H], fill=(30, 26, 24))
    title_col = (240, 120, 110) if "BEFORE" in title else (155, 225, 170)
    draw.text((x + 8, y + CROP_H + 4), title, fill=title_col, font=FONT_LABEL)
    draw.text((x + 8, y + CROP_H + 24), meta, fill=(180, 172, 158), font=FONT_META)

canvas.save(SHEET_PATH, quality=92)

before_meta = json.loads((BENCH_DIR / "capture_before.json").read_text())
after_meta = json.loads((BENCH_DIR / "capture_after.json").read_text())

manifest = {
    "bench": "call252_scene_sip_cards",
    "milestone": "M160 Call 251 standing order",
    "baseCommit": "8d332fbe",
    "camera": "room.v1",
    "tier": "film",
    "resolution": [1280, 720],
    "sheet": str(SHEET_PATH),
    "pixelDiffs": {
        "idleRestBeforeVsAfter": idle_diff,
        "sip3S16BeforeVsAfter": sip3_diff,
        "sip1S20BeforeVsAfter": sip1_diff,
    },
    "shots": before_meta["shots"] + after_meta["shots"],
}

(BENCH_DIR / "manifest.json").write_text(json.dumps(manifest, indent=2) + "\n")
print(f"Wrote {SHEET_PATH} ({canvas.size[0]}x{canvas.size[1]})")
print(f"idle rest diff: {idle_diff}")
print(f"sip3_s16 diff:  {sip3_diff}")
print(f"sip1_s20 diff:  {sip1_diff}")
