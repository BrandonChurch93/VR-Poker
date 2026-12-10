#!/usr/bin/env python3
"""B5533 (2) & B5290 (4): Compose a 6-row blind lot sheet (Copy F2 | A | B) for Vince at rest.
Reads temporary copy of F2 from --f2-copy (caller deletes it after).
Writes PNG to --out-png and secret lot key JSON to --out-key (both on /dev/shm).
"""
import argparse
import hashlib
import json
import os
import random
from PIL import Image, ImageDraw

CELL = 640
GAP = 20
HEADER = 36
TOP_BANNER = 76
PAD = 20

QUESTIONS = [
    "Q1: For each row, which side (A, B, or same) matches F2's resting mouth, lips, brows, and toothpick bite better?",
    "Q2: Note any slit/teeth showing between the lips, unnatural lip/brow tension, or toothpick shift on A or B.",
]


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--cells-dir", required=True)
    ap.add_argument("--f2-copy", required=True)
    ap.add_argument("--out-png", required=True)
    ap.add_argument("--out-key", required=True)
    ap.add_argument("--seed", type=int, default=None)
    args = ap.parse_args()

    rng = random.Random(args.seed if args.seed is not None else int.from_bytes(os.urandom(8), "big"))

    # Crop F2 resting face (top-left panel of 2400x1792 sheet) without cutting the crown -> 640x640 LANCZOS.
    f2_full = Image.open(args.f2_copy).convert("RGB")
    f2_crop = f2_full.crop((152, 0, 1048, 896)).resize((CELL, CELL), Image.Resampling.LANCZOS)

    # 4 base-vs-trial rows + 1 swapped-sides repeat of film close + 1 same-twice row (rough close trial/trial).
    specs = []
    film_close_ab = ("trial", "base") if rng.random() < 0.5 else ("base", "trial")
    specs.append({"tier": "film", "view": "close", "A": film_close_ab[0], "B": film_close_ab[1], "same_twice": False, "swapped_pair": "primary"})
    specs.append({"tier": "film", "view": "close", "A": film_close_ab[1], "B": film_close_ab[0], "same_twice": False, "swapped_pair": "swapped"})
    for tier, view in (("film", "seat"), ("rough", "close"), ("rough", "seat")):
        ab = ("trial", "base") if rng.random() < 0.5 else ("base", "trial")
        specs.append({"tier": tier, "view": view, "A": ab[0], "B": ab[1], "same_twice": False, "swapped_pair": None})
    specs.append({"tier": "rough", "view": "close", "A": "trial", "B": "trial", "same_twice": True, "swapped_pair": None})
    rng.shuffle(specs)

    n_rows = len(specs)
    w = PAD + CELL + GAP + CELL + GAP + CELL + PAD  # 2000 px
    row_h = HEADER + CELL + GAP
    h = PAD + TOP_BANNER + n_rows * row_h + PAD - GAP

    canvas = Image.new("RGB", (w, h), (24, 24, 24))
    draw = ImageDraw.Draw(canvas)
    draw.text((PAD, PAD), "Vince at rest - blind comparison (Copy | A | B)", fill=(240, 240, 240))
    draw.text((PAD, PAD + 24), QUESTIONS[0], fill=(215, 215, 215))
    draw.text((PAD, PAD + 44), QUESTIONS[1], fill=(215, 215, 215))

    key_rows = []
    for idx, spec in enumerate(specs, start=1):
        y0 = PAD + TOP_BANNER + (idx - 1) * row_h
        a_img = Image.open(os.path.join(args.cells_dir, f"{spec['A']}_{spec['tier']}_{spec['view']}.png")).convert("RGB")
        b_img = Image.open(os.path.join(args.cells_dir, f"{spec['B']}_{spec['tier']}_{spec['view']}.png")).convert("RGB")

        x_copy = PAD
        x_a = PAD + CELL + GAP
        x_b = PAD + 2 * (CELL + GAP)
        draw.text((x_copy + 4, y0 + 8), f"Row {idx} - Copy", fill=(230, 230, 230))
        draw.text((x_a + 4, y0 + 8), f"Row {idx} - A", fill=(230, 230, 230))
        draw.text((x_b + 4, y0 + 8), f"Row {idx} - B", fill=(230, 230, 230))

        canvas.paste(f2_crop, (x_copy, y0 + HEADER))
        canvas.paste(a_img, (x_a, y0 + HEADER))
        canvas.paste(b_img, (x_b, y0 + HEADER))
        key_rows.append({"row": idx, **spec})

    canvas.save(args.out_png, format="PNG")
    raw = open(args.out_png, "rb").read()
    meta = {
        "bytes": len(raw),
        "sha256": hashlib.sha256(raw).hexdigest(),
        "width": w,
        "height": h,
        "questions": QUESTIONS,
        "copy_cuts": {
            "F2": {"src_size": list(f2_full.size), "crop_box": [152, 0, 1048, 896], "cut_px": [896, 896], "out_px": [CELL, CELL], "filter": "Pillow LANCZOS"},
        },
        "rows": key_rows,
    }
    with open(args.out_key, "w", encoding="utf-8") as f:
        json.dump(meta, f, indent=2)
    print(json.dumps({"bytes": meta["bytes"], "sha256": meta["sha256"], "width": w, "height": h}))


if __name__ == "__main__":
    main()
