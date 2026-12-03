#!/usr/bin/env python3
"""Call 213 + Call 214 (M127 + M128) consistent median-colour box measurement.

ONE consistent measure throughout (M127 pt 5):
  For every box, compute the per-channel median sRGB [R, G, B] of the box pixels,
  then compute CIE L*, C*, h directly from that exact median sRGB colour.
"""

import json
import math
import pathlib
import sys
import numpy as np
from PIL import Image, ImageDraw

ROOT = pathlib.Path(__file__).resolve().parents[4]
WORK = ROOT / "out/work/call213_light"
REFS = ROOT / "out/work/call213_refs"


def srgb_to_linear(v):
    v = np.asarray(v, dtype=np.float64) / 255.0
    return np.where(v <= 0.04045, v / 12.92, ((v + 0.055) / 1.055) ** 2.4)


def srgb_to_lch(rgb):
    lin = srgb_to_linear(rgb)
    m = np.array([
        [0.4124564, 0.3575761, 0.1804375],
        [0.2126729, 0.7151522, 0.0721750],
        [0.0193339, 0.1191920, 0.9503041],
    ])
    xyz = m @ lin
    t = xyz / np.array([0.95047, 1.0, 1.08883])
    f = np.where(t > 216 / 24389, np.cbrt(t), ((24389 / 27) * t + 16) / 116)
    L = 116.0 * f[1] - 16.0
    a = 500.0 * (f[0] - f[1])
    b = 200.0 * (f[1] - f[2])
    C = math.hypot(a, b)
    h = (math.degrees(math.atan2(b, a)) + 360.0) % 360.0
    return {"L": round(float(L), 1), "C": round(float(C), 1), "h": round(float(h), 1)}


def read_box_median(arr, x, y, w, h):
    H, W = arr.shape[:2]
    part = arr[max(0, y):min(H, y + h), max(0, x):min(W, x + w), :3]
    med = np.median(part.reshape(-1, 3), axis=0)
    med_int = [int(round(med[0])), int(round(med[1])), int(round(med[2]))]
    lch = srgb_to_lch(med)
    return {
        "box": [x, y, w, h],
        "srgb": med_int,
        "L": lch["L"],
        "C": lch["C"],
        "h": lch["h"],
    }


def read_felt_whole(arr, x0, y0, x1, y1):
    """Measure the whole visible green felt inside the table bounding box,
    excluding white/cream/red/yellow props and player hands via green-dominant filter."""
    part = arr[y0:y1, x0:x1, :3].astype(np.float64)
    r, g, b = part[:, :, 0], part[:, :, 1], part[:, :, 2]
    # Green baize felt: G clearly above R and B, not near-white/grey props
    mask = (g > r + 10) & (g > b + 4) & (r < 120) & (g > 25)
    pts = part[mask]
    if len(pts) < 100:
        return {"box": [x0, y0, x1 - x0, y1 - y0], "px": int(len(pts)), "srgb": [0, 0, 0], "L": 0.0, "C": 0.0, "h": 0.0}
    med = np.median(pts, axis=0)
    med_int = [int(round(med[0])), int(round(med[1])), int(round(med[2]))]
    lch = srgb_to_lch(med)
    return {
        "box": [x0, y0, x1 - x0, y1 - y0],
        "px": int(len(pts)),
        "srgb": med_int,
        "L": lch["L"],
        "C": lch["C"],
        "h": lch["h"],
    }


def draw_debug(img_path, boxes, out_path):
    im = Image.open(img_path).convert("RGB")
    dr = ImageDraw.Draw(im)
    for name, (x, y, w, h) in boxes.items():
        dr.rectangle([x, y, x + w, y + h], outline=(0, 255, 128), width=3)
        dr.text((x + 3, max(0, y - 14)), name, fill=(255, 255, 0))
    im.save(out_path)


# Boxes on 2720x1530 seat v1 render (built Sal + table.film.glb)
SEAT_BOXES = {
    # Sal head (same boxes as sal_look_lock)
    "dome":         (1328, 430, 56, 26),
    "forehead":     (1330, 464, 52, 22),
    "nose":         (1344, 522, 24, 20),
    "cheek_L":      (1292, 534, 28, 22),
    "cheek_R":      (1392, 534, 28, 22),
    "chin":         (1332, 594, 48, 22),
    # Sal cloth & hands
    "collar_leaf":  (1290, 670, 26, 26),
    "tie_blade":    (1348, 706, 24, 34),
    "shirt_front":  (1322, 704, 20, 26),
    "jacket_upper": (1224, 678, 46, 36),
    "jacket_mid":   (1254, 742, 46, 36),
    "jacket_lower": (1308, 800, 44, 34),
    "hand_L":       (1224, 854, 44, 36),  # Sal's right hand resting on rail (viewer-left)
    "hand_R":       (1408, 804, 48, 36),  # Sal's left hand raised near chest (viewer-right)
    # Other men (Call 211 hold & maxSwing check)
    "vince_dome":   (240, 140, 120, 80),
    "donnie_dome":  (2340, 250, 120, 80),
    "vince_trunk":  (240, 840, 140, 140),
    "donnie_trunk": (2220, 840, 140, 140),
    # Built table.film.glb felt & rail (M128 Call 214)
    "felt_mid":     (1280, 1140, 120, 60),
    "felt_near_R":  (1930, 1190, 75, 55),
    "rail_R":       (2070, 1320, 70, 70),
}

# Boxes on 2720x1530 approved V1.png
V1_BOXES = {
    "dome":         (1324, 418, 56, 26),
    "forehead":     (1326, 452, 52, 22),
    "nose":         (1352, 536, 28, 22),
    "cheek_L":      (1294, 534, 26, 22),
    "cheek_R":      (1396, 534, 26, 22),
    "chin":         (1342, 636, 46, 22),
    "collar_leaf":  (1270, 674, 24, 34),
    "tie_blade":    (1358, 796, 26, 36),
    "shirt_front":  (1318, 766, 22, 26),
    "jacket_upper": (1186, 686, 46, 36),
    "jacket_mid":   (1260, 780, 46, 36),
    "jacket_lower": (1266, 864, 46, 36),
    "hand_L":       (1075, 920, 56, 42),  # Sal's viewer-left hand on rail in V1
    "hand_R":       (1545, 905, 65, 42),  # Sal's viewer-right hand holding cards in V1
    "vince_dome":   (465, 495, 70, 40),
    "donnie_dome":  (2260, 520, 70, 40),
    "vince_trunk":  (340, 860, 120, 120),
    "donnie_trunk": (2290, 870, 90, 90),
    "felt_mid":     (1325, 1295, 120, 55),
    "felt_near_R":  (1735, 1340, 90, 55),
    "rail_R":       (2290, 1320, 90, 80),
}

FELT_WHOLE_RECT = (640, 930, 2080, 1480)


def measure_image(path, boxes):
    arr = np.asarray(Image.open(path).convert("RGB"))
    out = {k: read_box_median(arr, *rect) for k, rect in boxes.items()}
    out["felt_whole"] = read_felt_whole(arr, *FELT_WHOLE_RECT)
    return out


def main():
    tiers = sys.argv[1].split(",") if len(sys.argv) > 1 else ["rough"]
    trials = sys.argv[2].split(",") if len(sys.argv) > 2 else ["L3", "L4_tight", "L4_tight_boost", "L4_tight_soft"]

    v1_path = REFS / "V1.png"
    res = {"measure": "median sRGB -> CIE L*/C*/h of that median colour (M127 pt 5)", "V1": measure_image(v1_path, V1_BOXES), "tiers": {}}
    draw_debug(v1_path, V1_BOXES, WORK / "debug_boxes_V1.png")

    for tier in tiers:
        res["tiers"][tier] = {}
        for pose in ["rest", "knock_sal", "max_donnie"]:
            res["tiers"][tier][pose] = {}
            for tr in trials:
                p = WORK / f"{pose}.{tr}.{tier}.png"
                if not p.exists():
                    continue
                res["tiers"][tier][pose][tr] = measure_image(p, SEAT_BOXES)
                if pose == "rest" and tr == trials[0]:
                    draw_debug(p, SEAT_BOXES, WORK / f"debug_boxes_{tr}_{tier}.png")

    out_json = WORK / "metrics.json"
    out_json.write_text(json.dumps(res, indent=2) + "\n")

    # Print clean summary table for rest + swung
    tier0 = tiers[0]
    keys = [
        "dome", "forehead", "nose", "cheek_L", "cheek_R", "chin",
        "collar_leaf", "tie_blade", "shirt_front",
        "jacket_upper", "jacket_mid", "jacket_lower",
        "hand_L", "hand_R",
        "vince_dome", "donnie_dome",
        "felt_mid", "felt_whole", "felt_near_R", "rail_R",
    ]
    print(f"\n=== REST ({tier0}) — L* (C*) of median sRGB ===")
    hdr = f"{'Box':<14} {'V1':>12}" + "".join(f" {tr:>14}" for tr in trials)
    print(hdr)
    print("-" * len(hdr))
    for k in keys:
        v1 = res["V1"][k]
        row = f"{k:<14} {v1['L']:5.1f} ({v1['C']:4.1f})"
        for tr in trials:
            d = res["tiers"][tier0]["rest"].get(tr, {}).get(k)
            row += f" {d['L']:6.1f} ({d['C']:4.1f})" if d else f" {'--':>14}"
        print(row)

    print(f"\n=== SWUNG ({tier0}) — L* of median sRGB ===")
    for pose, box in [("knock_sal", "chin"), ("knock_sal", "jacket_mid"), ("knock_sal", "felt_mid"), ("max_donnie", "donnie_dome")]:
        row = f"{pose + '.' + box:<24}"
        for tr in trials:
            d_rest = res["tiers"][tier0]["rest"].get(tr, {}).get(box)
            d_sw = res["tiers"][tier0][pose].get(tr, {}).get(box)
            if d_rest and d_sw:
                row += f"  {tr}: {d_rest['L']:4.1f}->{d_sw['L']:4.1f}"
        print(row)


if __name__ == "__main__":
    main()
