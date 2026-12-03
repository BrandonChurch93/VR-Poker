#!/usr/bin/env python3
"""Call 237 (M144) — Trial L6 consistent median-colour box measurement.

ONE consistent measure throughout (identical to call215_light & call230_light):
  For every box, compute the per-channel median sRGB [R, G, B] of the box pixels,
  then compute CIE L*, a*, b*, C*, h (D65) directly from that exact median sRGB colour.

Per M144 point 5: no numbers from Vince or Donnie stand-in eggs / block bodies.
"""

import json
import math
import pathlib
import sys
import numpy as np
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parents[4]
RAW = ROOT / "pipeline/look/bench/call237_light/raw"
REFS = ROOT / "out/work/call237_refs"
OUT = ROOT / "pipeline/look/bench/call237_light"


def srgb_to_linear(v):
    v = np.asarray(v, dtype=np.float64) / 255.0
    return np.where(v <= 0.04045, v / 12.92, ((v + 0.055) / 1.055) ** 2.4)


def srgb_to_lab_lch(rgb):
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
    return {
        "L": round(float(L), 1),
        "a": round(float(a), 1),
        "b": round(float(b), 1),
        "C": round(float(C), 1),
        "h": round(float(h), 1),
    }


def read_box_median(arr, x, y, w, h):
    H, W = arr.shape[:2]
    part = arr[max(0, y):min(H, y + h), max(0, x):min(W, x + w), :3]
    med = np.median(part.reshape(-1, 3), axis=0)
    med_int = [int(round(med[0])), int(round(med[1])), int(round(med[2]))]
    lab = srgb_to_lab_lch(med)
    return {
        "box": [x, y, w, h],
        "srgb": med_int,
        **lab,
    }


def read_felt_whole(arr, x0, y0, x1, y1):
    part = arr[y0:y1, x0:x1, :3].astype(np.float64)
    r, g, b = part[:, :, 0], part[:, :, 1], part[:, :, 2]
    mask = (g > r + 10) & (g > b + 4) & (r < 235) & (g > 25)
    pts = part[mask]
    if len(pts) < 100:
        return {"box": [x0, y0, x1 - x0, y1 - y0], "px": int(len(pts)), "srgb": [0, 0, 0], "L": 0.0, "a": 0.0, "b": 0.0, "C": 0.0, "h": 0.0}
    med = np.median(pts, axis=0)
    med_int = [int(round(med[0])), int(round(med[1])), int(round(med[2]))]
    lab = srgb_to_lab_lch(med)
    return {
        "box": [x0, y0, x1 - x0, y1 - y0],
        "px": int(len(pts)),
        "srgb": med_int,
        **lab,
    }


# Identical pixel boxes to call215_light / call230_light (egg boxes excluded per M144 pt 5)
SEAT_BOXES = {
    "dome":               (1328, 430, 56, 26),
    "forehead":           (1330, 464, 52, 22),
    "nose":               (1344, 522, 24, 20),
    "cheek_L":            (1292, 534, 28, 22),
    "cheek_R":            (1392, 534, 28, 22),
    "chin":               (1332, 594, 48, 22),
    "collar_leaf":        (1290, 670, 26, 26),
    "tie_blade":          (1348, 706, 24, 34),
    "shirt_front":        (1322, 704, 20, 26),
    "jacket_upper":       (1224, 678, 46, 36),
    "jacket_mid":         (1254, 742, 46, 36),
    "jacket_lower":       (1308, 800, 44, 34),
    "hand_L":             (1224, 854, 44, 36),
    "hand_R":             (1408, 804, 48, 36),
    "felt_mid":           (1280, 1140, 120, 60),
    "felt_near_R":        (1930, 1190, 75, 55),
    "rail_R":             (2070, 1320, 70, 70),
    "prop_stack_bills":   (725, 1265, 70, 32),
    "prop_stack_band":    (822, 1265, 32, 32),
    "prop_lighter":       (2032, 1280, 26, 26),
    "prop_whiskey_liq":   (1740, 1300, 70, 36),
    "prop_whiskey_glass": (1742, 1242, 46, 24),
    "prop_cards_back":    (1318, 1442, 80, 60),
    "prop_ashtray":       (1142, 1152, 56, 26),
    "prop_dice":          (1522, 1170, 24, 22),
}

V1_BOXES = {
    "dome":               (1324, 418, 56, 26),
    "forehead":           (1326, 452, 52, 22),
    "nose":               (1352, 536, 28, 22),
    "cheek_L":            (1294, 534, 26, 22),
    "cheek_R":            (1396, 534, 26, 22),
    "chin":               (1342, 636, 46, 22),
    "collar_leaf":        (1270, 674, 24, 34),
    "tie_blade":          (1358, 796, 26, 36),
    "shirt_front":        (1318, 766, 22, 26),
    "jacket_upper":       (1186, 686, 46, 36),
    "jacket_mid":         (1260, 780, 46, 36),
    "jacket_lower":       (1266, 864, 46, 36),
    "hand_L":             (1075, 920, 56, 42),
    "hand_R":             (1545, 905, 65, 42),
    "felt_mid":           (1325, 1295, 120, 55),
    "felt_near_R":        (1735, 1340, 90, 55),
    "rail_R":             (2290, 1320, 90, 80),
    "prop_stack_bills":   (1910, 1218, 70, 26),
    "prop_stack_band":    (2008, 1218, 36, 26),
    "prop_lighter":       (2114, 1268, 32, 48),
    "prop_whiskey_liq":   (1930, 1412, 70, 36),
    "prop_whiskey_glass": (1915, 1325, 65, 28),
    "prop_cards_back":    (1310, 1405, 95, 70),
    "prop_ashtray":       (625, 1252, 56, 26),
    "prop_dice":          (1618, 1098, 40, 32),
}

FELT_WHOLE_RECT = (640, 930, 2080, 1480)

GATES = [
    ("dome", 4.0),
    ("forehead", 4.0),
    ("nose", 4.0),
    ("chin", 4.0),
    ("jacket_upper", 4.0),
    ("jacket_mid", 4.0),
    ("jacket_lower", 4.0),
    ("felt_mid", 2.0),
    ("felt_near_R", 2.0),
    ("rail_R", 2.0),
    ("prop_stack_bills", 2.0),
]


def measure_image(path, boxes):
    arr = np.asarray(Image.open(path).convert("RGB"))
    out = {k: read_box_median(arr, *rect) for k, rect in boxes.items()}
    out["felt_whole"] = read_felt_whole(arr, *FELT_WHOLE_RECT)
    out["dome_minus_chin"] = round(out["dome"]["L"] - out["chin"]["L"], 1)
    return out


def main():
    tiers = sys.argv[1].split(",") if len(sys.argv) > 1 else ["film", "rough"]
    trials = sys.argv[2].split(",") if len(sys.argv) > 2 else ["L6a", "L6b", "L6c", "L6d"]

    v1_path = REFS / "V1.png"
    res = {
        "measure": "median sRGB -> CIE L*/a*/b*/C*/h of that median colour (D65)",
        "assets": {
            "sal": "origin/agent/scene-sal-body cfda21a5 (479fa27c D3 body + b1867823 E1 head)",
            "table_and_props": "origin/agent/blender-table 36e13bb4 (table + table_props, film & rough)",
        },
        "note": "No measurements from Vince or Donnie stand-in eggs / block bodies (M144 pt 5).",
        "V1": measure_image(v1_path, V1_BOXES),
        "tiers": {},
    }

    for tier in tiers:
        res["tiers"][tier] = {}
        for pose in ["rest", "knock_sal", "max_donnie"]:
            res["tiers"][tier][pose] = {}
            for tr in trials:
                p = RAW / f"{pose}.{tr}.{tier}.png"
                if p.exists():
                    res["tiers"][tier][pose][tr] = measure_image(p, SEAT_BOXES)
        p_off = RAW / f"lamp_out.L6c.{tier}.png"
        if p_off.exists():
            res["tiers"][tier]["lamp_out"] = measure_image(p_off, SEAT_BOXES)

    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / "metrics.json").write_text(json.dumps(res, indent=2) + "\n")

    keys = [
        "dome", "forehead", "nose", "cheek_L", "cheek_R", "chin",
        "collar_leaf", "tie_blade", "shirt_front",
        "jacket_upper", "jacket_mid", "jacket_lower",
        "hand_L", "hand_R",
        "felt_mid", "felt_whole", "felt_near_R", "rail_R",
        "prop_stack_bills", "prop_stack_band", "prop_lighter",
        "prop_whiskey_liq", "prop_whiskey_glass",
        "prop_cards_back", "prop_ashtray", "prop_dice",
    ]
    v1 = res["V1"]
    for tier in tiers:
        if not res["tiers"][tier]["rest"]:
            continue
        print(f"\n=== REST ({tier}) — L* (a*) of median sRGB ===")
        hdr = f"{'Box':<19} {'V1':>13}" + "".join(f" {tr:>14}" for tr in trials)
        print(hdr)
        print("-" * len(hdr))
        for k in keys:
            row = f"{k:<19} {v1[k]['L']:5.1f} ({v1[k]['a']:+5.1f})"
            for tr in trials:
                d = res["tiers"][tier]["rest"].get(tr)
                if d:
                    row += f" {d[k]['L']:6.1f} ({d[k]['a']:+5.1f})"
                else:
                    row += f" {'-':>14}"
            print(row)
        dmc_row = f"{'dome-chin':<19} {v1['dome_minus_chin']:5.1f}        "
        for tr in trials:
            d = res["tiers"][tier]["rest"].get(tr)
            if d:
                dmc_row += f" {d['dome_minus_chin']:6.1f}        "
        print(dmc_row)

        # Gate check for L6c
        if "L6c" in res["tiers"][tier]["rest"]:
            d = res["tiers"][tier]["rest"]["L6c"]
            print(f"\n--- Gate check L6c ({tier}) ---")
            all_ok = True
            for k, tol in GATES:
                delta = round(d[k]["L"] - v1[k]["L"], 1)
                ok = abs(delta) <= tol
                all_ok = all_ok and ok
                print(f"  {k:<18} built={d[k]['L']:5.1f}  V1={v1[k]['L']:5.1f}  dL={delta:+5.1f}  (tol +-{tol:.0f})  {'PASS' if ok else 'FAIL'}")
            dmc = d["dome_minus_chin"]
            dmc_ok = 14.0 <= dmc <= 22.0
            all_ok = all_ok and dmc_ok
            print(f"  {'dome-chin':<18} built={dmc:5.1f}  V1={v1['dome_minus_chin']:5.1f}  range [14,22]  {'PASS' if dmc_ok else 'FAIL'}")
            if "lamp_out" in res["tiers"][tier]:
                lo = res["tiers"][tier]["lamp_out"]["dome"]["L"]
                print(f"  {'lamp_out dome':<18} built={lo:5.1f}  (M144 ref 6.9)")
            print(f"  OVERALL: {'ALL PASS' if all_ok else 'SOME FAILED'}")


if __name__ == "__main__":
    main()
