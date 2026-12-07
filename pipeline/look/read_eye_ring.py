#!/usr/bin/env python3
"""Shared iris-ring and pupil CIELAB/RGB reader (B1714 / B1721).

Usage:
  python3 pipeline/look/read_eye_ring.py <png_path> <y0> <y1> <x0> <x1> [label]
  python3 pipeline/look/read_eye_ring.py <png_path> --man sal|vince|donnie [label]

Method (matches B1714 (4) table):
  - Isolates the dark iris+pupil disc inside the crop (`R < 115` and `G < 95`).
  - Estimates disc center `(cy, cx)` and outer radius `R` (95th percentile distance).
  - Excludes specular catchlight pixels (`G < 105` and `B < 95`).
  - Ring = outer iris annulus `0.48*R <= dist <= 0.84*R` inside disc.
  - Pupil = darkest 60% by Rec.709 luma of inner core `dist <= 0.38*R` inside disc.
  - Reports Ring RGB (0..255), Ring CIELAB (D65), Pupil L, and `dL = L_ring - L_pupil`.
"""
import argparse
import json
import sys
import numpy as np
from PIL import Image

# Default 640x640 fov=6.0 seat-camera eye boxes (y0, y1, x0, x1) on hand.before-draw seed 1987 tick 1260
# Camera from [0, 1.25, 0.898] aimed at sal [0, 1.26, -0.859], vince [-0.859, 1.33, 0], donnie [0.857, 1.26, 0] (B2252 (2)):
MAN_BOXES = {
    "sal": (185, 285, 5, 115),       # viewer-L eye
    "vince": (240, 350, 130, 270),   # viewer-L eye
    "donnie": (100, 220, 410, 530),  # viewer-R eye
}


def rgb_to_lab(rgb255: np.ndarray) -> np.ndarray:
    rgb = np.asarray(rgb255, dtype=np.float32) / 255.0
    lin = np.where(rgb <= 0.04045, rgb / 12.92, ((rgb + 0.055) / 1.055) ** 2.4)
    X = lin[..., 0] * 0.4124564 + lin[..., 1] * 0.3575761 + lin[..., 2] * 0.1804375
    Y = lin[..., 0] * 0.2126729 + lin[..., 1] * 0.7151522 + lin[..., 2] * 0.0721750
    Z = lin[..., 0] * 0.0193339 + lin[..., 1] * 0.1191920 + lin[..., 2] * 0.9503041
    def f(t):
        return np.where(t > 0.008856, np.cbrt(t), 7.787 * t + 16.0 / 116.0)
    fx, fy, fz = f(X / 0.95047), f(Y / 1.0), f(Z / 1.08883)
    return np.stack([116.0 * fy - 16.0, 500.0 * (fx - fy), 200.0 * (fy - fz)], axis=-1)


def measure_disc(box: np.ndarray) -> dict:
    disc = (box[..., 0] < 115) & (box[..., 1] < 95)
    ys, xs = np.where(disc)
    if len(ys) < 12:
        raise ValueError(f"No iris+pupil disc found in crop (dark px={len(ys)})")
    cy, cx = float(ys.mean()), float(xs.mean())
    r_all = np.hypot(ys - cy, xs - cx)
    R = float(np.percentile(r_all, 95))
    Y, X = np.ogrid[:box.shape[0], :box.shape[1]]
    dist = np.hypot(Y - cy, X - cx)
    no_spec = (box[..., 1] < 105) & (box[..., 2] < 95)
    ring_m = disc & no_spec & (dist >= 0.48 * R) & (dist <= 0.84 * R)
    pup_m = disc & no_spec & (dist <= 0.38 * R)
    if ring_m.sum() < 4 or pup_m.sum() < 4:
        ring_m = disc & no_spec & (dist >= 0.45 * R)
        pup_m = disc & no_spec & (dist < 0.45 * R)
    ring_px = box[ring_m]
    pup_px = box[pup_m]
    pup_luma = pup_px[..., 0] * 0.2126 + pup_px[..., 1] * 0.7152 + pup_px[..., 2] * 0.0722
    pup_dark = pup_px[pup_luma <= np.percentile(pup_luma, 60)]
    r_rgb = ring_px.mean(axis=0)
    p_rgb = pup_dark.mean(axis=0)
    r_lab = rgb_to_lab(r_rgb)
    p_lab = rgb_to_lab(p_rgb)
    return {
        "ring_rgb": [round(float(x), 1) for x in r_rgb],
        "ring_lab": [round(float(x), 1) for x in r_lab],
        "pupil_rgb": [round(float(x), 1) for x in p_rgb],
        "pupil_L": round(float(p_lab[0]), 1),
        "dL_ring_minus_pupil": round(float(r_lab[0] - p_lab[0]), 1),
        "radius_px": round(R, 1),
        "ring_px": int(ring_m.sum()),
        "pupil_px": int(len(pup_dark)),
    }


def main() -> int:
    ap = argparse.ArgumentParser(description="Measure iris ring RGB/CIELAB and pupil L from an eye crop.")
    ap.add_argument("image", help="Path to PNG/JPG image")
    ap.add_argument("coords", nargs="*", help="Optional y0 y1 x0 x1 [label] (or pass --man)")
    ap.add_argument("--man", choices=sorted(MAN_BOXES.keys()), help="Use default 640x640 fov=6.0 box for man")
    ap.add_argument("--json", action="store_true", help="Output JSON")
    args = ap.parse_args()

    im = np.asarray(Image.open(args.image).convert("RGB"), dtype=np.float32)
    if args.man:
        y0, y1, x0, x1 = MAN_BOXES[args.man]
        label = args.coords[0] if args.coords else f"{args.man} ({args.image})"
    elif len(args.coords) >= 4:
        y0, y1, x0, x1 = (int(args.coords[i]) for i in range(4))
        label = args.coords[4] if len(args.coords) > 4 else args.image
    else:
        y0, y1, x0, x1 = 0, im.shape[0], 0, im.shape[1]
        label = args.coords[0] if args.coords else args.image

    res = measure_disc(im[y0:y1, x0:x1])
    res["label"] = label
    res["box"] = [y0, y1, x0, x1]
    if args.json:
        print(json.dumps(res))
    else:
        r_rgb = res["ring_rgb"]
        r_lab = res["ring_lab"]
        print(
            f"{label:28s} | ring RGB=({r_rgb[0]:5.1f},{r_rgb[1]:5.1f},{r_rgb[2]:5.1f}) "
            f"Lab=({r_lab[0]:4.1f},{r_lab[1]:+5.1f},{r_lab[2]:+5.1f}) | "
            f"pup L={res['pupil_L']:4.1f} | dL={res['dL_ring_minus_pupil']:+5.1f} "
            f"[R={res['radius_px']:.1f}, nR={res['ring_px']}]"
        )
    return 0


if __name__ == "__main__":
    sys.exit(main())
