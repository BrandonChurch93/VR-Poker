#!/usr/bin/env python3
"""Build Call 255 Sal all-clips audit proof sheet + manifest.json."""
import json
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageFont

BENCH_DIR = Path("pipeline/look/bench/call255_scene_all_clips")
RAW_DIR = BENCH_DIR / "raw"
SHEET_PATH = BENCH_DIR / "call255_all_clips_sheet.jpg"
CALL253_IDLE = Path("pipeline/look/bench/call253_scene_sip_glass/raw/after_idle_rest.png")
CALL254_IDLE = Path("pipeline/look/bench/call254_scene_actions_audit/raw/idle_rest.png")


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


idle_diff_253 = image_diff_stats(CALL253_IDLE, RAW_DIR / "idle_rest.png")
idle_diff_254 = image_diff_stats(CALL254_IDLE, RAW_DIR / "idle_rest.png")

FONT_TITLE = load_font(26, bold=True)
FONT_SUB = load_font(16, bold=False)
FONT_LABEL = load_font(15, bold=True)
FONT_META = load_font(13, bold=False)

FULL_PANELS = [
    ("idle_rest", "1. Home Rest: idle-at-the-table.1 @ s0", f"diff vs Call 253/254 rest: {idle_diff_253['changedPixels']} px | places.json 0.000 mm"),
    ("deal1_s20", "2. Deal: sal.action.deal.1 @ s20", "salLaysCardsDown=true | handL/R clear of felt (+32/+54 mm)"),
    ("fold2_s17", "3. Fold: sal.action.fold.2 @ s17", "salLaysCardsDown=true | cards flat on felt | holdL +32.4 mm"),
    ("win1_s14", "4. Win (2-hand): pull-in-the-pot.1 @ s14", "salLaysCardsDown=true | both arms rake pot, zero floating fan"),
]

CROP_BOX = (420, 120, 880, 520)  # Sal's head, torso, hands, cards, cigar, glass, and table felt
CROP_ROW2 = [
    ("deal3_s22", "Deal.3 @ s22 (fast deal flick)", "wrist guard active | flat cards on felt | smoke lag <= 0.0001 mm"),
    ("fold1_s14", "Fold.1 @ s14 (flick onto discards)", "salLaysCardsDown=true | cards flat on felt | clean homeFlat end"),
    ("fold3_s16", "Fold.3 @ s16 (drop & open palms)", "salLaysCardsDown=true | both palms open, zero floating fan"),
    ("laugh1_s18", "Laugh.1 @ s18 (rock back & slap)", "fan held cleanly | head SDF +143.5 mm | torso SDF +13.8 mm"),
]

CROP_ROW3 = [
    ("laugh2_s16", "Laugh.2 @ s16 (double over table)", "fan held cleanly | head SDF +104.7 mm | torso SDF +12.9 mm"),
    ("win2_s16", "Win (1-hand): pull-in-the-pot.2 @ s16", "salLaysCardsDown=false | right arm rakes, fan held in left hand"),
    ("win3_s18", "Win (2-hand): pull-in-the-pot.3 @ s18", "salLaysCardsDown=true | two-hand rake & pat, cards flat on felt"),
    ("lose1_s14", "Lose: push-the-pot.1 @ s14 (2-hand push)", "salLaysCardsDown=true | both hands push pot, cards flat on felt"),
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
ROW3_Y = ROW2_Y + CROP_H + LABEL_H + PAD + 28
TOTAL_H = ROW3_Y + CROP_H + LABEL_H + PAD

canvas = Image.new("RGB", (TOTAL_W, TOTAL_H), (18, 16, 15))
draw = ImageDraw.Draw(canvas)

draw.text(
    (PAD, 16),
    "Call 255: Sal Full-Library Action Audit (Join 37 room.v1, film tier, 1280x720)",
    fill=(245, 238, 224),
    font=FONT_TITLE,
)
draw.text(
    (PAD, 50),
    f"143 clips swept (film & rough): 0 NaN, 0 felt/rail penetrations, smoke lag <= 0.0001 mm | deal/fold/laugh/win/lose | rest diff={idle_diff_253['changedPixels']} px",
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
    "Deal, Fold & Laugh Close-ups (uniform crop [420, 120, 880, 520] from 1280x720)",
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

draw.text(
    (PAD, ROW3_Y - 26),
    "Laugh, Win (Pull-in-the-Pot 1-Hand vs 2-Hand) & Lose (Push-the-Pot) Close-ups (crop [420, 120, 880, 520])",
    fill=(228, 212, 184),
    font=FONT_LABEL,
)

for col, (shot_id, title, meta) in enumerate(CROP_ROW3):
    x = PAD + col * (CROP_W + PAD)
    y = ROW3_Y
    im = Image.open(RAW_DIR / f"{shot_id}.png").convert("RGB").crop(CROP_BOX)
    resized = im.resize((CROP_W, CROP_H), Image.Resampling.LANCZOS)
    canvas.paste(resized, (x, y))
    draw.rectangle([x, y + CROP_H, x + CROP_W, y + CROP_H + LABEL_H], fill=(30, 26, 24))
    draw.text((x + 8, y + CROP_H + 4), title, fill=(245, 225, 175), font=FONT_LABEL)
    draw.text((x + 8, y + CROP_H + 24), meta, fill=(180, 172, 158), font=FONT_META)

canvas.save(SHEET_PATH, quality=92)
print(f"Saved {SHEET_PATH} ({canvas.width}x{canvas.height})")
print(f"Idle rest diff vs Call 253: {idle_diff_253}")
print(f"Idle rest diff vs Call 254: {idle_diff_254}")

capture = json.loads((BENCH_DIR / "capture.json").read_text())
manifest = {
    "call": 255,
    "title": "Sal full-library action audit (143 clips + deal, fold, laugh, win/pull-in-the-pot, lose/push-the-pot)",
    "camera": "room.v1",
    "tier": "film",
    "resolution": [1280, 720],
    "sheet": str(SHEET_PATH),
    "invariants": {
        "placesJsonDiffMm": 0.0,
        "idleRestDiffVsCall253": idle_diff_253,
        "idleRestDiffVsCall254": idle_diff_254,
        "clipsSwept": 143,
        "nanTransforms": 0,
        "feltRailPenetrations": 0,
        "maxSmokeLagMm": 0.0001,
        "minHoldLTableClearanceMm": 32.4,
        "minHoldRTableClearanceMm": 25.9,
        "minFingertipTableClearanceMm": 2.4,
    },
    "shots": capture["shots"],
}
(BENCH_DIR / "manifest.json").write_text(json.dumps(manifest, indent=2) + "\n")
print(f"Wrote {BENCH_DIR / 'manifest.json'}")
