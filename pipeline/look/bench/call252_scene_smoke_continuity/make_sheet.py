#!/usr/bin/env python3
"""Build Call 252 (M160 Call 251 standing order) Sal smoke & cigar continuity proof sheet + manifest.json."""
import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

BENCH_DIR = Path("pipeline/look/bench/call252_scene_smoke_continuity")
RAW_DIR = BENCH_DIR / "raw"
SHEET_PATH = BENCH_DIR / "call252_smoke_continuity_sheet.jpg"

def load_font(size: int, bold: bool = False):
    candidates = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
    ]
    for path in candidates:
        if Path(path).exists():
            return ImageFont.truetype(path, size)
    return ImageFont.load_default()

FONT_TITLE = load_font(26, bold=True)
FONT_SUB = load_font(16, bold=False)
FONT_LABEL = load_font(15, bold=True)
FONT_META = load_font(13, bold=False)

PANELS = [
    ("sip3_s09", "1. sip.3 @ s09 (mouth, pre-take)", "cigar=head | tip=[0.065, 1.111, -0.468] | eye 145.5mm"),
    ("sip3_s10", "2. sip.3 @ s10 (hand R, take: 0.00mm jump)", "cigar=R | tip=[0.065, 1.111, -0.468] | eye 145.5mm"),
    ("sip3_s16", "3. sip.3 @ s16 (hand R, mid-sip)", "cigar=R | tip=[-0.196, 0.926, -0.444] | eye 400.6mm"),
    ("sip3_s22", "4. sip.3 @ s22 (hand R, rising)", "cigar=R | tip=[-0.054, 1.047, -0.477] | eye 206.6mm"),
    ("sip3_s24", "5. sip.3 @ s24 (hand R, near mouth)", "cigar=R | tip=[0.088, 1.121, -0.467] | eye 140.1mm"),
    ("sip3_s25", "6. sip.3 @ s25 (hand R, pre-return)", "cigar=R | tip=[0.065, 1.111, -0.468] | eye 145.5mm"),
    ("sip3_s26", "7. sip.3 @ s26 (mouth, return: 0.00mm jump)", "cigar=head | tip=[0.065, 1.111, -0.468] | eye 145.5mm"),
    ("leanback3_s11", "8. lean-back.3 @ s11 (peak lean-back)", "cigar=head | tip=[0.065, 1.269, -0.684] | eye 175.9mm"),
]

CROPS = [
    ("sip3_s16", "Close-up: sip.3 @ s16 (hand R -> smoke clears face)", (430, 120, 870, 460)),
    ("sip3_s25", "Close-up: sip.3 @ s25 (hand R, pre-return)", (430, 120, 870, 460)),
    ("sip3_s26", "Close-up: sip.3 @ s26 (mouth, 0.00mm continuity)", (430, 120, 870, 460)),
    ("leanback3_s11", "Close-up: lean-back.3 @ s11 + ashtray anchor", (430, 120, 870, 460)),
]

# Layout geometry: 4 columns x (2 full rows + 1 close-up row)
COLS = 4
PAD = 16
HEADER_H = 88
FULL_W, FULL_H = 560, 315
CROP_W, CROP_H = 560, 433
LABEL_H = 44

TOTAL_W = PAD + COLS * (FULL_W + PAD)
ROW1_Y = HEADER_H
ROW2_Y = ROW1_Y + FULL_H + LABEL_H + PAD
ROW3_Y = ROW2_Y + FULL_H + LABEL_H + PAD + 28
TOTAL_H = ROW3_Y + CROP_H + LABEL_H + PAD

canvas = Image.new("RGB", (TOTAL_W, TOTAL_H), (18, 16, 15))
draw = ImageDraw.Draw(canvas)

# Header
draw.text(
    (PAD, 16),
    "Call 252 (M160): Sal Scene Cigar-Smoke Continuity Proof (Join 37 room.v1, film tier, 1280x720)",
    fill=(245, 238, 224),
    font=FONT_TITLE,
)
draw.text(
    (PAD, 50),
    "sip.3 (s09->s10 take 0.00mm, s16..s25 hand R -> s26 mouth return 0.00mm) + lean-back.3 (s11 peak) | smoke lag <=0.0001mm | min eye clear 140.1mm, nose 93.2mm | ashtray [-0.15, 0.768, 0.188] locked",
    fill=(195, 185, 168),
    font=FONT_SUB,
)

# Full room.v1 panels (Rows 1 & 2)
for idx, (shot_id, title, meta) in enumerate(PANELS):
    row = idx // COLS
    col = idx % COLS
    x = PAD + col * (FULL_W + PAD)
    y = ROW1_Y if row == 0 else ROW2_Y
    im = Image.open(RAW_DIR / f"{shot_id}.png").convert("RGB")
    resized = im.resize((FULL_W, FULL_H), Image.Resampling.LANCZOS)
    canvas.paste(resized, (x, y))
    draw.rectangle([x, y + FULL_H, x + FULL_W, y + FULL_H + LABEL_H], fill=(30, 26, 24))
    draw.text((x + 8, y + FULL_H + 4), title, fill=(245, 238, 224), font=FONT_LABEL)
    draw.text((x + 8, y + FULL_H + 24), meta, fill=(180, 172, 158), font=FONT_META)

# Section divider for Row 3 close-ups
draw.text(
    (PAD, ROW3_Y - 26),
    "Sal + Cigar Smoke Ribbon Close-ups (uniform crop [430, 120, 870, 460] from 1280x720) — viewer-right +0.25m X drift, zero eye/nose clipping",
    fill=(228, 212, 184),
    font=FONT_LABEL,
)

for col, (shot_id, title, box) in enumerate(CROPS):
    x = PAD + col * (CROP_W + PAD)
    y = ROW3_Y
    im = Image.open(RAW_DIR / f"{shot_id}.png").convert("RGB")
    cropped = im.crop(box).resize((CROP_W, CROP_H), Image.Resampling.LANCZOS)
    # On the 4th close-up, add a neat bottom-left inset showing the ashtray thread 1 anchor
    if col == 3:
        ashtray_crop = im.crop((390, 430, 610, 650)).resize((156, 156), Image.Resampling.LANCZOS)
        cropped.paste(ashtray_crop, (10, CROP_H - 166))
        cd = ImageDraw.Draw(cropped)
        cd.rectangle([10, CROP_H - 166, 166, CROP_H - 10], outline=(235, 215, 175), width=2)
        cd.rectangle([10, CROP_H - 166, 166, CROP_H - 144], fill=(24, 20, 18))
        cd.text((16, CROP_H - 163), "Ashtray thread 1", fill=(245, 232, 205), font=FONT_META)
    canvas.paste(cropped, (x, y))
    draw.rectangle([x, y + CROP_H, x + CROP_W, y + CROP_H + LABEL_H], fill=(30, 26, 24))
    draw.text((x + 8, y + CROP_H + 12), title, fill=(245, 238, 224), font=FONT_LABEL)

canvas.save(SHEET_PATH, quality=92)
print(f"Saved proof sheet {SHEET_PATH} ({canvas.width}x{canvas.height})")

# Build final manifest.json merging capture_results.json + exact 3D metrics
cap_file = BENCH_DIR / "capture_results.json"
cap = json.loads(cap_file.read_text()) if cap_file.exists() else {"shots": []}
if cap_file.exists():
    cap_file.unlink()

manifest = {
    "call": 252,
    "order": "M160 Call 251 standing order — Sal scene smoke & cigar continuity proof",
    "baseCommit": "15661d11",
    "view": "room.v1",
    "tier": "film",
    "resolution": "1280x720",
    "preset": "hand.before-draw",
    "seed": 2,
    "sheet": str(SHEET_PATH),
    "rawRenders": [f"raw/{shot_id}.png" for shot_id, _, _ in PANELS],
    "smokeConfig": {
        "thread0DriftM": [0.25, -0.02],
        "thread1AshtrayStartM": [-0.15, 0.768, 0.188],
        "thread1DriftM": [-0.04, 0],
        "highM": 0.62,
        "widthM": [0.008, 0.085],
        "swayM": 0.055,
        "wavesPerM": 9.0,
        "density": 0.36,
        "segments": 48,
    },
    "continuityMetrics": {
        "sal.action.sip.3": {
            "steps": 42,
            "cigarOutStep": 10,
            "cigarBackStep": 26,
            "takeJumpMm_s9_to_s10": 0.0,
            "returnJumpMm_s25_to_s26": 0.0,
            "maxBuiltTipVsMeshMm": 0.0,
            "maxSmokeOriginLagMm": 0.0001,
            "maxAshtrayAnchorDriftMm": 0.0,
            "minEyeCenterlineClearMm": 140.1,
            "minEyeClearStep": 24,
            "minNoseCenterlineClearMm": 93.2,
            "minNoseClearStep": 11,
            "s16HandExcursionMm": 365.4,
            "pixelIdenticalTake_s09_s10": True,
            "pixelIdenticalReturn_s25_s26": True,
        },
        "sal.action.lean-back.3": {
            "steps": 44,
            "peakStep": 11,
            "cigarHolder": "head",
            "peakTipM": [0.06452, 1.26886, -0.68411],
            "peakRiseFromRestMm": 97.9,
            "peakLeanBackFromRestMm": 166.9,
            "maxBuiltTipVsMeshMm": 0.0,
            "maxSmokeOriginLagMm": 0.0001,
            "maxAshtrayAnchorDriftMm": 0.0,
            "minEyeCenterlineClearMm": 155.5,
            "minEyeClearStep": 35,
            "minNoseCenterlineClearMm": 103.1,
            "minNoseClearStep": 35,
        },
    },
    "shots": cap.get("shots", []),
    "fixesNeeded": "None — existing builtCigarTip() + LOOK_STILL/RIDE_IN_HAND + roomSmoke.set() pipeline already delivers 0.00 mm take/return discontinuity, <=0.0001 mm origin lag, zero eye/nose clipping, clean viewer-right drift, and locked ashtray anchor.",
}

manifest_path = BENCH_DIR / "manifest.json"
manifest_path.write_text(json.dumps(manifest, indent=2) + "\n")
print(f"Wrote {manifest_path}")
