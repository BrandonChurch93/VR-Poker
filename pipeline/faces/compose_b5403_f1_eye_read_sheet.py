#!/usr/bin/env python3
"""B5403 (3): Compose copy-only reading sheet of F1 (rest face + laughing face at native 1:1 px,
plus 8x nearest-neighbor enlarged eye cuts with nothing smoothed).

No built picture, no bar, no number, and no question is printed on the image.
Input F1 must be a temporary copy in /dev/shm or /tmp, deleted immediately after.
"""
import argparse
import hashlib
import json
import os
from PIL import Image, ImageDraw

PAD = 24
HEADER_H = 34
SCALE = 8

# Native 1:1 face cuts from F1 (2400x1792):
# Face 1 = top-left (rest), Face 2 = top-right (laughing)
FACE1_CROP = (152, 0, 1048, 896)      # 896x896 native
FACE2_CROP = (1352, 0, 2248, 896)     # 896x896 native

# Native 112x56 eye cuts -> 8x NEAREST = 896x448 (exact whole-number zoom, nothing smoothed)
EYE_CUTS = {
    "face1_left":  (452, 322, 564, 378),   # 112x56 -> 896x448
    "face1_right": (636, 322, 748, 378),   # 112x56 -> 896x448
    "face2_left":  (1650, 316, 1762, 372), # 112x56 -> 896x448
    "face2_right": (1838, 316, 1950, 372), # 112x56 -> 896x448
}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--f1-copy", required=True)
    ap.add_argument("--out-png", required=True)
    args = ap.parse_args()

    f1 = Image.open(args.f1_copy).convert("RGB")
    face1 = f1.crop(FACE1_CROP)
    face2 = f1.crop(FACE2_CROP)

    eyes = {}
    for k, box in EYE_CUTS.items():
        cut = f1.crop(box)
        eyes[k] = cut.resize((cut.width * SCALE, cut.height * SCALE), Image.NEAREST)

    col_w = face1.width  # 896
    width = PAD * 3 + col_w * 2
    row1_h = HEADER_H + face1.height
    row2_h = HEADER_H + eyes["face1_left"].height
    row3_h = HEADER_H + eyes["face2_left"].height
    height = PAD * 4 + row1_h + row2_h + row3_h

    sheet = Image.new("RGB", (width, height), (26, 26, 28))
    draw = ImageDraw.Draw(sheet)

    x_left = PAD
    x_right = PAD * 2 + col_w

    # Row 1: native 1:1 faces (no numbers printed)
    y1 = PAD
    draw.text((x_left + 6, y1 + 9), "Face A", fill=(230, 230, 230))
    draw.text((x_right + 6, y1 + 9), "Face B", fill=(230, 230, 230))
    sheet.paste(face1, (x_left, y1 + HEADER_H))
    sheet.paste(face2, (x_right, y1 + HEADER_H))

    # Row 2: Face A enlarged eye cuts (no numbers printed)
    y2 = y1 + row1_h + PAD
    draw.text((x_left + 6, y2 + 9), "Face A - Viewer-Left Eye", fill=(230, 230, 230))
    draw.text((x_right + 6, y2 + 9), "Face A - Viewer-Right Eye", fill=(230, 230, 230))
    sheet.paste(eyes["face1_left"], (x_left, y2 + HEADER_H))
    sheet.paste(eyes["face1_right"], (x_right, y2 + HEADER_H))

    # Row 3: Face B enlarged eye cuts (no numbers printed)
    y3 = y2 + row2_h + PAD
    draw.text((x_left + 6, y3 + 9), "Face B - Viewer-Left Eye", fill=(230, 230, 230))
    draw.text((x_right + 6, y3 + 9), "Face B - Viewer-Right Eye", fill=(230, 230, 230))
    sheet.paste(eyes["face2_left"], (x_left, y3 + HEADER_H))
    sheet.paste(eyes["face2_right"], (x_right, y3 + HEADER_H))

    os.makedirs(os.path.dirname(os.path.abspath(args.out_png)), exist_ok=True)
    sheet.save(args.out_png, format="PNG")
    data = open(args.out_png, "rb").read()
    sha = hashlib.sha256(data).hexdigest()
    print(json.dumps({
        "bytes": len(data),
        "sha256": sha,
        "width": width,
        "height": height,
        "scale_eye_cuts": SCALE,
        "filter_eye_cuts": "Pillow Image.NEAREST (unsmoothed)",
        "face_a_crop": list(FACE1_CROP),
        "face_b_crop": list(FACE2_CROP),
        "eye_cuts": {k: list(v) for k, v in EYE_CUTS.items()},
    }, indent=2))


if __name__ == "__main__":
    main()
