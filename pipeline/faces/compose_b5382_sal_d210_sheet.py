#!/usr/bin/env python3
"""B5382 (4): Compose blind 5-row lot sheet (with 1 null row) for Sal D2.10 right beat squint trial vs base.

No key, tier, commit, or trial/base text appears anywhere on the sheet image.
Approved copy (F1 laughing face) must be passed from a temporary copy on /dev/shm and deleted after.
"""
import argparse
import hashlib
import json
import os
import random
from PIL import Image, ImageDraw

CELL = 640
PAD_X = 20
HEADER_H = 36
ROW_GAP = 20
TOP_PAD = 20
BOT_PAD = 20

# F1 laughing face (top-right quadrant of 2400x1792) crop box -> 896x896 -> 640x640 LANCZOS
F1_LAUGH_CROP = (1352, 0, 2248, 896)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--cells-dir", required=True)
    ap.add_argument("--f1-copy", required=True)
    ap.add_argument("--out-png", required=True)
    ap.add_argument("--out-key", required=True)
    ap.add_argument("--seed", type=int, default=5382)
    args = ap.parse_args()

    f1_im = Image.open(args.f1_copy).convert("RGB")
    f1_cut = f1_im.crop(F1_LAUGH_CROP)
    f1_cell = f1_cut.resize((CELL, CELL), Image.LANCZOS)

    rng = random.Random(args.seed)
    # 4 comparison rows (film/rough x close/seat) + 1 null row (film close, same cell twice px for px)
    specs = [
        ("film", "close", False),
        ("film", "seat", False),
        ("rough", "close", False),
        ("rough", "seat", False),
        ("film", "close", True),
    ]
    rng.shuffle(specs)

    rows_meta = []
    rows_imgs = []
    for idx, (tier, view, same_twice) in enumerate(specs, start=1):
        if same_twice:
            which = rng.choice(["base", "trial"])
            a_kind = b_kind = which
        else:
            if rng.random() < 0.5:
                a_kind, b_kind = "base", "trial"
            else:
                a_kind, b_kind = "trial", "base"
        a_im = Image.open(os.path.join(args.cells_dir, f"{a_kind}_{tier}_{view}.png")).convert("RGB")
        b_im = Image.open(os.path.join(args.cells_dir, f"{b_kind}_{tier}_{view}.png")).convert("RGB")
        rows_imgs.append((f1_cell, a_im, b_im))
        rows_meta.append({
            "row": idx,
            "tier": tier,
            "view": view,
            "A": a_kind,
            "B": b_kind,
            "same_twice": same_twice,
        })

    n = len(rows_imgs)
    width = PAD_X * 4 + CELL * 3
    row_h = HEADER_H + CELL + ROW_GAP
    height = TOP_PAD + n * row_h - ROW_GAP + BOT_PAD

    sheet = Image.new("RGB", (width, height), (26, 26, 28))
    draw = ImageDraw.Draw(sheet)

    for idx, (c_im, a_im, b_im) in enumerate(rows_imgs, start=1):
        y0 = TOP_PAD + (idx - 1) * row_h
        xs = [PAD_X, PAD_X * 2 + CELL, PAD_X * 3 + CELL * 2]
        labels = [f"Row {idx} - Copy", f"Row {idx} - A", f"Row {idx} - B"]
        for x, lbl, im in zip(xs, labels, (c_im, a_im, b_im)):
            draw.text((x + 6, y0 + 10), lbl, fill=(225, 225, 225))
            sheet.paste(im, (x, y0 + HEADER_H))

    os.makedirs(os.path.dirname(os.path.abspath(args.out_png)), exist_ok=True)
    sheet.save(args.out_png, format="PNG")
    data = open(args.out_png, "rb").read()
    sha = hashlib.sha256(data).hexdigest()

    key_obj = {
        "bytes": len(data),
        "sha256": sha,
        "width": width,
        "height": height,
        "copy_cuts": {
            "F1_laugh": {
                "src_size": list(f1_im.size),
                "crop_box": list(F1_LAUGH_CROP),
                "cut_px": [F1_LAUGH_CROP[2] - F1_LAUGH_CROP[0], F1_LAUGH_CROP[3] - F1_LAUGH_CROP[1]],
                "out_px": [CELL, CELL],
                "filter": "Pillow LANCZOS",
            }
        },
        "rows": rows_meta,
    }
    with open(args.out_key, "w") as f:
        json.dump(key_obj, f, indent=2)
    print(json.dumps({"bytes": len(data), "sha256": sha, "width": width, "height": height}))


if __name__ == "__main__":
    main()
