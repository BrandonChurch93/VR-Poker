#!/usr/bin/env python3
"""Call 215 pt 4 & pt 5 (M129) consistent median-colour box measurement.

ONE consistent measure throughout (M127 pt 5):
  For every box, compute the per-channel median sRGB [R, G, B] of the box pixels,
  then compute CIE L*, C*, h (D65) directly from that exact median sRGB colour.

Includes all Call 213/214 boxes PLUS 8 new table_props boxes (36e13bb4) beside V1,
plus lamp_out measurements.
"""

import json
import math
import pathlib
import sys
import numpy as np
from PIL import Image, ImageDraw

ROOT = pathlib.Path(__file__).resolve().parents[4]
WORK = ROOT / "out/work/call215_light"
REFS = ROOT / "out/work/call215_refs"
OUT = ROOT / "pipeline/look/bench/call215_light"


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
    mask = (g > r + 10) & (g > b + 4) & (r < 235) & (g > 25)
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
        col = (255, 80, 220) if name.startswith("prop_") else (0, 255, 128)
        dr.rectangle([x, y, x + w, y + h], outline=col, width=3)
        dr.text((x + 3, max(0, y - 14)), name, fill=(255, 255, 0))
    im.save(out_path)


# Boxes on 2720x1530 seat v1 render (built Sal cfda21a5 + FIXED 36e13bb4 table & table_props)
SEAT_BOXES = {
    # Sal head (identical to Call 213)
    "dome":             (1328, 430, 56, 26),
    "forehead":         (1330, 464, 52, 22),
    "nose":             (1344, 522, 24, 20),
    "cheek_L":          (1292, 534, 28, 22),
    "cheek_R":          (1392, 534, 28, 22),
    "chin":             (1332, 594, 48, 22),
    # Sal cloth & hands (identical to Call 213)
    "collar_leaf":      (1290, 670, 26, 26),
    "tie_blade":        (1348, 706, 24, 34),
    "shirt_front":      (1322, 704, 20, 26),
    "jacket_upper":     (1224, 678, 46, 36),
    "jacket_mid":       (1254, 742, 46, 36),
    "jacket_lower":     (1308, 800, 44, 34),
    "hand_L":           (1224, 854, 44, 36),
    "hand_R":           (1408, 804, 48, 36),
    # Other men (identical to Call 213)
    "vince_dome":       (240, 140, 120, 80),
    "donnie_dome":      (2340, 250, 120, 80),
    "vince_trunk":      (240, 840, 140, 140),
    "donnie_trunk":     (2220, 840, 140, 140),
    # Built table felt & rail (identical to Call 213)
    "felt_mid":         (1280, 1140, 120, 60),
    "felt_near_R":      (1930, 1190, 75, 55),
    "rail_R":           (2070, 1320, 70, 70),
    # NEW Call 215 pt 4 table_props boxes (36e13bb4)
    "prop_stack_bills": (725, 1265, 70, 32),   # Front-left banded stack engraved bill face
    "prop_stack_band":  (822, 1265, 32, 32),   # Tan paper band on front-left stack
    "prop_lighter":     (2032, 1280, 26, 26),  # Open upright brass lighter body (right)
    "prop_whiskey_liq": (1740, 1300, 70, 36),  # Amber whiskey liquid in front-right glass
    "prop_whiskey_glass": (1742, 1242, 46, 24),# Clear upper wall of front-right glass over felt
    "prop_cards_back":  (1318, 1442, 80, 60),  # Player's middle card ornate lattice back
    "prop_ashtray":     (1142, 1152, 56, 26),  # Pressed-glass ashtray upper-right rim
    "prop_dice":        (1522, 1170, 24, 22),  # Right white die near center pot
}

# Boxes on 2720x1530 approved V1.png
V1_BOXES = {
    "dome":             (1324, 418, 56, 26),
    "forehead":         (1326, 452, 52, 22),
    "nose":             (1352, 536, 28, 22),
    "cheek_L":          (1294, 534, 26, 22),
    "cheek_R":          (1396, 534, 26, 22),
    "chin":             (1342, 636, 46, 22),
    "collar_leaf":      (1270, 674, 24, 34),
    "tie_blade":        (1358, 796, 26, 36),
    "shirt_front":      (1318, 766, 22, 26),
    "jacket_upper":     (1186, 686, 46, 36),
    "jacket_mid":       (1260, 780, 46, 36),
    "jacket_lower":     (1266, 864, 46, 36),
    "hand_L":           (1075, 920, 56, 42),
    "hand_R":           (1545, 905, 65, 42),
    "vince_dome":       (465, 495, 70, 40),
    "donnie_dome":      (2260, 520, 70, 40),
    "vince_trunk":      (340, 860, 120, 120),
    "donnie_trunk":     (2290, 870, 90, 90),
    "felt_mid":         (1325, 1295, 120, 55),
    "felt_near_R":      (1735, 1340, 90, 55),
    "rail_R":           (2290, 1320, 90, 80),
    # NEW Call 215 pt 4 table_props boxes on V1
    "prop_stack_bills": (1910, 1218, 70, 26),  # Right-side banded stack top bill face
    "prop_stack_band":  (2008, 1218, 36, 26),  # Tan paper band on right-side stack
    "prop_lighter":     (2114, 1268, 32, 48),  # Brass lighter body on right edge
    "prop_whiskey_liq": (1930, 1412, 70, 36),  # Amber whiskey liquid in front-right glass
    "prop_whiskey_glass": (1915, 1325, 65, 28),# Clear upper wall of front-right glass over felt
    "prop_cards_back":  (1310, 1405, 95, 70),  # Player's middle card ornate lattice back
    "prop_ashtray":     (625, 1252, 56, 26),   # Clear pressed-glass ashtray rim (left)
    "prop_dice":        (1618, 1098, 40, 32),  # Ivory die right of Sal's glass
}

FELT_WHOLE_RECT = (640, 930, 2080, 1480)


def measure_image(path, boxes):
    arr = np.asarray(Image.open(path).convert("RGB"))
    out = {k: read_box_median(arr, *rect) for k, rect in boxes.items()}
    out["felt_whole"] = read_felt_whole(arr, *FELT_WHOLE_RECT)
    return out


def main():
    tiers = sys.argv[1].split(",") if len(sys.argv) > 1 else ["film", "rough"]
    trials = sys.argv[2].split(",") if len(sys.argv) > 2 else ["L3", "L4a", "L4b", "L4c"]

    v1_path = REFS / "V1.png"
    res = {
        "measure": "median sRGB -> CIE L*/C*/h of that median colour (M127 pt 5)",
        "assets": {
            "sal": "origin/agent/scene-sal-body cfda21a5 (479fa27c D3 body + b1867823 E1 head)",
            "table_and_props": "origin/agent/blender-table 36e13bb4 (fixed sRGB table + table_props, film & rough)",
        },
        "V1": measure_image(v1_path, V1_BOXES),
        "tiers": {},
    }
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
        p_off = WORK / f"lamp_out.{tier}.png"
        if p_off.exists():
            res["tiers"][tier]["lamp_out"] = measure_image(p_off, SEAT_BOXES)

    out_json = WORK / "metrics.json"
    out_json.write_text(json.dumps(res, indent=2) + "\n")
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / "metrics.json").write_text(json.dumps(res, indent=2) + "\n")

    tier0 = tiers[0]
    keys = [
        "dome", "forehead", "nose", "cheek_L", "cheek_R", "chin",
        "collar_leaf", "tie_blade", "shirt_front",
        "jacket_upper", "jacket_mid", "jacket_lower",
        "hand_L", "hand_R",
        "vince_dome", "donnie_dome",
        "felt_mid", "felt_whole", "felt_near_R", "rail_R",
        "prop_stack_bills", "prop_stack_band", "prop_lighter",
        "prop_whiskey_liq", "prop_whiskey_glass",
        "prop_cards_back", "prop_ashtray", "prop_dice",
    ]
    print(f"\n=== REST ({tier0}) — L* (C*) of median sRGB ===")
    hdr = f"{'Box':<19} {'V1':>13}" + "".join(f" {tr:>14}" for tr in trials)
    print(hdr)
    print("-" * len(hdr))
    for k in keys:
        v1 = res["V1"][k]
        row = f"{k:<19} {v1['L']:5.1f} ({v1['C']:4.1f})"
        for tr in trials:
            d = res["tiers"][tier0]["rest"].get(tr, {}).get(k)
            row += f" {d['L']:6.1f} ({d['C']:4.1f})" if d else f" {'--':>14}"
        print(row)

    print(f"\n=== SWUNG ({tier0}) — L* of median sRGB ===")
    for pose, box in [
        ("knock_sal", "chin"),
        ("knock_sal", "jacket_mid"),
        ("knock_sal", "felt_mid"),
        ("knock_sal", "prop_stack_bills"),
        ("max_donnie", "donnie_dome"),
        ("max_donnie", "felt_mid"),
    ]:
        row = f"{pose + '.' + box:<28}"
        for tr in trials:
            d_rest = res["tiers"][tier0]["rest"].get(tr, {}).get(box)
            d_sw = res["tiers"][tier0][pose].get(tr, {}).get(box)
            if d_rest and d_sw:
                row += f"  {tr}: {d_rest['L']:4.1f}->{d_sw['L']:4.1f}"
        print(row)


if __name__ == "__main__":
    main()
