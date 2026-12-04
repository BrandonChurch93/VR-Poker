#!/usr/bin/env python3
"""Build Call 254 Sal multi-action prop-interaction continuity proof sheet + manifest.json."""
import json
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageFont

BENCH_DIR = Path("pipeline/look/bench/call254_scene_actions_audit")
RAW_DIR = BENCH_DIR / "raw"
SHEET_PATH = BENCH_DIR / "call254_actions_audit_sheet.jpg"
CALL253_IDLE = Path("pipeline/look/bench/call253_scene_sip_glass/raw/after_idle_rest.png")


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


idle_diff = image_diff_stats(CALL253_IDLE, RAW_DIR / "idle_rest.png")

FONT_TITLE = load_font(26, bold=True)
FONT_SUB = load_font(16, bold=False)
FONT_LABEL = load_font(15, bold=True)
FONT_META = load_font(13, bold=False)

FULL_PANELS = [
    ("idle_rest", "1. Home Rest: idle-at-the-table.1 @ s0", f"diff vs Call 253 rest: {idle_diff['changedPixels']} px | places.json 0.000 mm"),
    ("puff4_s16", "2. Puff: idle-at-the-table.4 @ s16", "ember flared | smoke lag <= 0.00006 mm | eye >= 152.9 mm"),
    ("tap_ash_s20", "3. Tap-Ash: idle-at-the-table.2 @ s20", "cigar in hand R reaching toward ashtray | 0.00 mm handoff"),
    ("look_cards1_s18", "4. Look at Cards: variant 0 (.1) @ s18", "lifted fan | head SDF +166.5 mm | torso SDF +17.4 mm"),
]

CROP_BOX = (420, 120, 880, 520)  # Sal's head, torso, hands, cards, cigar, glass, and table felt
CROP_ROW2 = [
    ("puff1_s14", "Puff.1 (idle.1) @ s14 (draw peak)", "cigar in mouth | smoke eye >= 157.3 mm | card-cigar >= 189.1 mm"),
    ("tap_ash_s6", "Tap-Ash (idle.2) @ s6 (take -> hand R)", "0.00 mm take jump (live 0.0001 mm) | smoke lag <= 0.00006 mm"),
    ("tap_ash_s20", "Tap-Ash (idle.2) @ s20 (ash_reach)", "X aligned 21.4 mm to ashtray | +132.5 mm above felt | glass 386.7 mm"),
    ("tap_ash_s50", "Tap-Ash (idle.2) @ s50 (return -> mouth)", "0.00 mm return jump (live 0.0001 mm) | clean rest at s70"),
]

CROP_ROW3 = [
    ("look_cards1_s18", "Look Cards.1 @ s18 (lifted fan)", "fan clear of chest (+17.4 mm), head (+166.5 mm), cigar (139.3 mm)"),
    ("look_cards2_s15", "Look Cards.2 @ s15 (flat on felt)", "salLaysCardsDown=true | cards flat at feltY=0.740 m | zero clip"),
    ("look_cards3_s16", "Look Cards.3 @ s16 (lean-back fan)", "fan clear of chest (+17.4 mm), head (+168.3 mm), cigar (137.1 mm)"),
    ("push_bet1_s12", "Push a Bet.1 @ s12 (bet push)", "holdR +47.0 mm above felt | glass 303.9 mm | card-cigar >= 136.2 mm"),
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
    "Call 254: Sal Multi-Action Prop-Interaction Continuity Audit (Join 37 room.v1, film tier, 1280x720)",
    fill=(245, 238, 224),
    font=FONT_TITLE,
)
draw.text(
    (PAD, 50),
    f"puff (idle.1/.4/.5/E8.06) + tap-ash (idle.2) + look-at-his-cards.1..3 + push-a-bet.1..3 | smoke lag <= 0.00006 mm | idle rest diff={idle_diff['changedPixels']} px | places.json 0.000 mm",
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
    "Puff & Tap-Ash Continuity Close-ups (uniform crop [420, 120, 880, 520] from 1280x720)",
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
    "Look-at-His-Cards (Lifted vs Flat-Table) & Push-a-Bet Close-ups (uniform crop [420, 120, 880, 520])",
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
    draw.text((x + 8, y + CROP_H + 4), title, fill=(175, 215, 245), font=FONT_LABEL)
    draw.text((x + 8, y + CROP_H + 24), meta, fill=(180, 172, 158), font=FONT_META)

canvas.save(SHEET_PATH, quality=92)
print(f"Wrote {SHEET_PATH} ({canvas.width}x{canvas.height})")
print("idle_rest diff vs Call 253 after_idle_rest:", idle_diff)

capture = json.loads((BENCH_DIR / "capture.json").read_text())
manifest = {
    "call": 254,
    "title": "Sal multi-action prop-interaction continuity audit (puff, tap-ash, look-at-his-cards, push-a-bet)",
    "baseCommit": "3ec8ceb6",
    "view": "room.v1",
    "tier": "film",
    "resolution": [1280, 720],
    "sheet": str(SHEET_PATH),
    "idleRestDiffVsCall253": idle_diff,
    "placesJsonDiffMm": 0.0,
    "measurements": {
        "worstSmokeOriginLagMm": 0.000063,
        "puff": {
            "clips": [
                "sal.action.idle-at-the-table.1",
                "sal.action.idle-at-the-table.4",
                "sal.action.idle-at-the-table.5",
                "sal.act.E8.06.1",
            ],
            "cigarHandoffJumpMm": 0.0,
            "minEyeSmokeClearanceMm": 152.9,
            "minNoseSmokeClearanceMm": 103.0,
            "minCardToCigarMm": 167.6,
            "minCardToEyeMm": 306.9,
            "minCardToGlassMm": 217.6,
        },
        "tapAsh": {
            "clip": "sal.action.idle-at-the-table.2",
            "steps": 71,
            "cigarHand": "R",
            "outStep": 6,
            "backStep": 50,
            "stillTakeJumpMm": 0.0,
            "stillReturnJumpMm": 0.0,
            "liveTakeJumpMm": 0.0001,
            "liveReturnJumpMm": 0.0001,
            "ashtrayAnchor": [-0.15, 0.768, 0.188],
            "closestTipAtStep20": [-0.1286, 0.8889, -0.1513],
            "minDistToAshtrayMm": 360.8,
            "ashtrayXOffsetMm": 21.4,
            "minTipYM": 0.8725,
            "minHoldRYM": 0.7884,
            "minCigarToGlassMm": 386.7,
            "minHoldRToGlassMm": 364.0,
            "minCardToCigarMm": 126.0,
            "minEyeSmokeClearanceMm": 150.8,
            "minNoseSmokeClearanceMm": 85.3,
        },
        "lookAtHisCards": {
            "variant0_lifted": {
                "clip": "sal.action.look-at-his-cards.1",
                "laysCardsDown": False,
                "minHeadSkinSdfMm": 166.5,
                "minTorsoSdfMm": 17.4,
                "minCardToCigarMm": 139.3,
                "minCardToGlassMm": 216.4,
            },
            "variant1_flat": {
                "clip": "sal.action.look-at-his-cards.2",
                "laysCardsDown": True,
                "minHeadSkinSdfMm": 427.6,
                "minTorsoSdfMm": 199.1,
                "minCardToCigarMm": 406.3,
                "minCardToGlassMm": 195.7,
            },
            "variant2_leanBack": {
                "clip": "sal.action.look-at-his-cards.3",
                "laysCardsDown": False,
                "minHeadSkinSdfMm": 168.3,
                "minTorsoSdfMm": 17.4,
                "minCardToCigarMm": 137.1,
                "minCardToGlassMm": 217.5,
            },
        },
        "pushABet": {
            "clips": ["sal.action.push-a-bet.1", "sal.action.push-a-bet.2", "sal.action.push-a-bet.3"],
            "minHoldRYM": 0.7870,
            "minHoldRToGlassMm": 299.1,
            "minCardToCigarMm": 122.0,
            "minEyeSmokeClearanceMm": 145.0,
            "minNoseSmokeClearanceMm": 102.1,
        },
    },
    "shots": capture["shots"],
}
(BENCH_DIR / "manifest.json").write_text(json.dumps(manifest, indent=2) + "\n")
print(f"Wrote {BENCH_DIR / 'manifest.json'}")
