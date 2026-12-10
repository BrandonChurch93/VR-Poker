# B5915 (2) blind sheet composer: Sal cigar jaw-only (extraJawYM -0.0050, seatOffsetM 0) vs parent (768131a5f)
import hashlib
import json
import os
import random
import sys
from PIL import Image, ImageDraw, ImageFont

base_dir, trial_dir, f1_copy_path, out_png, out_key = sys.argv[1:6]

CELL = 640
PAD = 20
HDR_H = 120
ROW_LBL_H = 32

f1 = Image.open(f1_copy_path).convert("RGB")
CROP_REST = (152, 0, 1048, 896)
CROP_LAUGH = (1352, 0, 2248, 896)
copy_rest = f1.crop(CROP_REST).resize((CELL, CELL), Image.Resampling.LANCZOS)
copy_laugh = f1.crop(CROP_LAUGH).resize((CELL, CELL), Image.Resampling.LANCZOS)

rng = random.Random(5915)

# 14 rows:
# - 12 unique rows: {film, rough} x {rest, smile, laugh} x {close, seat70}
# - 1 same-picture-twice control row (film smile close)
# - 1 sides-changed repeat of an earlier row (film laugh close — chosen where cells differ!)
specs = [
    {"tier": "film", "pose": "rest", "view": "close", "copy": "rest", "kind": "normal"},
    {"tier": "film", "pose": "rest", "view": "seat70", "copy": "rest", "kind": "normal"},
    {"tier": "film", "pose": "smile", "view": "close", "copy": "rest", "kind": "normal"},
    {"tier": "film", "pose": "smile", "view": "seat70", "copy": "rest", "kind": "normal"},
    {"tier": "film", "pose": "laugh", "view": "close", "copy": "laugh", "kind": "primary"},
    {"tier": "film", "pose": "laugh", "view": "close", "copy": "laugh", "kind": "swapped"},
    {"tier": "film", "pose": "laugh", "view": "seat70", "copy": "laugh", "kind": "normal"},
    {"tier": "rough", "pose": "rest", "view": "close", "copy": "rest", "kind": "normal"},
    {"tier": "rough", "pose": "rest", "view": "seat70", "copy": "rest", "kind": "normal"},
    {"tier": "rough", "pose": "smile", "view": "close", "copy": "rest", "kind": "normal"},
    {"tier": "rough", "pose": "smile", "view": "seat70", "copy": "rest", "kind": "normal"},
    {"tier": "rough", "pose": "laugh", "view": "close", "copy": "laugh", "kind": "normal"},
    {"tier": "rough", "pose": "laugh", "view": "seat70", "copy": "laugh", "kind": "normal"},
    {"tier": "rough", "pose": "smile", "view": "close", "copy": "rest", "kind": "same_twice"},
]

primary_a = rng.choice(["base", "trial"])
primary_b = "trial" if primary_a == "base" else "base"

rows = []
for s in specs:
    if s["kind"] == "primary":
        a, b = primary_a, primary_b
    elif s["kind"] == "swapped":
        a, b = primary_b, primary_a
    elif s["kind"] == "same_twice":
        pick = rng.choice(["base", "trial"])
        a, b = pick, pick
    else:
        a = rng.choice(["base", "trial"])
        b = "trial" if a == "base" else "base"
    rows.append({**s, "A": a, "B": b})

rng.shuffle(rows)

QUESTIONS = [
    "Q1: For each row, which side (A, B, or same) matches F1's cigar angle and lip-to-cigar hold better?",
    "Q2: Note any cigar-lip gap, clipping, or unnatural cigar tilt on A or B at rest, smile, or laugh.",
]

W = PAD + CELL + PAD + CELL + PAD + CELL + PAD
H = HDR_H + len(rows) * (ROW_LBL_H + CELL + PAD) + PAD

sheet = Image.new("RGB", (W, H), (22, 22, 24))
draw = ImageDraw.Draw(sheet)
font = ImageFont.load_default()

draw.text((PAD, 16), "Sal cigar hold - blind comparison (Copy | A | B)", fill=(235, 235, 235), font=font)
for idx, q in enumerate(QUESTIONS):
    draw.text((PAD, 42 + idx * 24), q, fill=(210, 210, 210), font=font)

def load_cell(which, tier, pose, view):
    d = base_dir if which == "base" else trial_dir
    return Image.open(os.path.join(d, f"{which}_{tier}_{pose}_{view}.png")).convert("RGB")

key_rows = []
for i, r in enumerate(rows):
    y0 = HDR_H + i * (ROW_LBL_H + CELL + PAD)
    x_copy = PAD
    x_a = PAD + CELL + PAD
    x_b = PAD + CELL + PAD + CELL + PAD
    draw.text((x_copy, y0 + 8), f"Row {i+1} - Copy", fill=(200, 200, 200), font=font)
    draw.text((x_a, y0 + 8), f"Row {i+1} - A", fill=(200, 200, 200), font=font)
    draw.text((x_b, y0 + 8), f"Row {i+1} - B", fill=(200, 200, 200), font=font)

    cp_img = copy_laugh if r["copy"] == "laugh" else copy_rest
    img_a = load_cell(r["A"], r["tier"], r["pose"], r["view"])
    img_b = load_cell(r["B"], r["tier"], r["pose"], r["view"])

    sheet.paste(cp_img, (x_copy, y0 + ROW_LBL_H))
    sheet.paste(img_a, (x_a, y0 + ROW_LBL_H))
    sheet.paste(img_b, (x_b, y0 + ROW_LBL_H))

    key_rows.append({
        "row": i + 1,
        "tier": r["tier"],
        "pose": r["pose"],
        "view": r["view"],
        "A": r["A"],
        "B": r["B"],
        "same_twice": r["kind"] == "same_twice",
        "swapped_pair": r["kind"] if r["kind"] in ("primary", "swapped") else None,
    })

sheet.save(out_png, format="PNG", optimize=True, compress_level=9)
raw_bytes = open(out_png, "rb").read()
sha256 = hashlib.sha256(raw_bytes).hexdigest()

key_doc = {
    "bytes": len(raw_bytes),
    "sha256": sha256,
    "width": W,
    "height": H,
    "questions": QUESTIONS,
    "copy_cuts": {
        "F1_rest": {"src_size": list(f1.size), "crop_box": list(CROP_REST), "cut_px": [896, 896], "out_px": [CELL, CELL], "filter": "Pillow LANCZOS"},
        "F1_laugh": {"src_size": list(f1.size), "crop_box": list(CROP_LAUGH), "cut_px": [896, 896], "out_px": [CELL, CELL], "filter": "Pillow LANCZOS"},
    },
    "rows": key_rows,
}
with open(out_key, "w") as fp:
    json.dump(key_doc, fp, indent=2)
print(json.dumps({"bytes": len(raw_bytes), "sha256": sha256, "width": W, "height": H}))
