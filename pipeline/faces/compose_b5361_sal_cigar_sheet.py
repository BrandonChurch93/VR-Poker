#!/usr/bin/env python3
"""B5361 (3) & B5290 (4): Compose a 9-row blind lot sheet (Copy | A | B) from rendered 640x640 cells.
Reads temporary copies of the approved pictures from --f1-copy and --v1-copy (caller deletes them after).
Writes the PNG to --out-png and the secret lot key JSON to --out-key (both on /dev/shm).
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
PAD = 20


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--cells-dir", required=True)
    ap.add_argument("--f1-copy", required=True)
    ap.add_argument("--v1-copy", required=True)
    ap.add_argument("--out-png", required=True)
    ap.add_argument("--out-key", required=True)
    ap.add_argument("--seed", type=int, default=None)
    args = ap.parse_args()

    rng = random.Random(args.seed if args.seed is not None else int.from_bytes(os.urandom(8), "big"))

    # Crop approved copies (temporary copies on /dev/shm) and downscale to 640x640 via LANCZOS.
    f1_full = Image.open(args.f1_copy).convert("RGB")
    f1_crop = f1_full.crop((152, 0, 1048, 896)).resize((CELL, CELL), Image.Resampling.LANCZOS)
    v1_full = Image.open(args.v1_copy).convert("RGB")
    v1_crop = v1_full.crop((960, 120, 1760, 920)).resize((CELL, CELL), Image.Resampling.LANCZOS)

    # 8 differing rows (film & rough x 4 views) + 1 same-twice row (film enlarged trial/trial).
    specs = []
    for tier in ("film", "rough"):
        for view in ("enlarged", "right_34", "left_34", "page_size"):
            ab = ("trial", "base") if rng.random() < 0.5 else ("base", "trial")
            specs.append({"tier": tier, "view": view, "A": ab[0], "B": ab[1], "same_twice": False})
    specs.append({"tier": "film", "view": "enlarged", "A": "trial", "B": "trial", "same_twice": True})
    rng.shuffle(specs)

    n_rows = len(specs)
    w = PAD + CELL + GAP + CELL + GAP + CELL + PAD  # 20 + 640 + 20 + 640 + 20 + 640 + 20 = 2000 (let's use 2020 like m454? 2000 is exact!)
    row_h = HEADER + CELL + GAP
    h = PAD + n_rows * row_h + PAD - GAP

    canvas = Image.new("RGB", (w, h), (24, 24, 24))
    draw = ImageDraw.Draw(canvas)

    key_rows = []
    for idx, spec in enumerate(specs, start=1):
        y0 = PAD + (idx - 1) * row_h
        copy_img = v1_crop if spec["view"] == "page_size" else f1_crop
        a_img = Image.open(os.path.join(args.cells_dir, f"{spec['A']}_{spec['tier']}_{spec['view']}.png")).convert("RGB")
        b_img = Image.open(os.path.join(args.cells_dir, f"{spec['B']}_{spec['tier']}_{spec['view']}.png")).convert("RGB")

        x_copy = PAD
        x_a = PAD + CELL + GAP
        x_b = PAD + 2 * (CELL + GAP)
        draw.text((x_copy + 4, y0 + 8), f"Row {idx} - Copy", fill=(230, 230, 230))
        draw.text((x_a + 4, y0 + 8), f"Row {idx} - A", fill=(230, 230, 230))
        draw.text((x_b + 4, y0 + 8), f"Row {idx} - B", fill=(230, 230, 230))

        canvas.paste(copy_img, (x_copy, y0 + HEADER))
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
        "copy_cuts": {
            "F1": {"src_size": list(f1_full.size), "crop_box": [152, 0, 1048, 896], "cut_px": [896, 896], "out_px": [CELL, CELL], "filter": "Pillow LANCZOS"},
            "V1": {"src_size": list(v1_full.size), "crop_box": [960, 120, 1760, 920], "cut_px": [800, 800], "out_px": [CELL, CELL], "filter": "Pillow LANCZOS"},
        },
        "rows": key_rows,
    }
    with open(args.out_key, "w", encoding="utf-8") as f:
        json.dump(meta, f, indent=2)
    print(json.dumps({"bytes": meta["bytes"], "sha256": meta["sha256"], "width": w, "height": h}))


if __name__ == "__main__":
    main()
