#!/usr/bin/env python3
"""Table & Props Pass 13 (Clean-Commit Rail Clearance & Physics Proof) Lab measurement script.

Measures per-channel median sRGB -> CIE L*, a*, b*, C*, h (D65) for every exact [x0, y0, x1, y1]
pixel box on:
  - 2720x1530 room.v1 film still (main Join 37 light + G3)
  - 2720x1530 room.v1 rough still (main Join 37 light + G3 — parity check, max |dL| <= 0.6)
  - 2720x1530 room.v1 film lamp-out still (?lamp=0 zero-emissive whiskey check)
  - Approved reference VR Poker - R4 V1 - 2720x1530.png

Compares directly against Pass 9 metrics (pipeline/look/bench/table_pass9/metrics.json)
to verify zero regression.

Run from repo root:
  python3 pipeline/look/bench/table_pass13_rail_clearance/measure.py
"""

from __future__ import annotations

import json
import math
import pathlib
import numpy as np
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parents[4]
OUT = ROOT / "pipeline/look/bench/table_pass13_rail_clearance"
RAW = OUT / "raw"
REF = ROOT / "references/approved"
PASS9_METRICS = ROOT / "pipeline/look/bench/table_pass9/metrics.json"

V1_PATH = REF / "VR Poker - R4 V1 - 2720x1530.png"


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
        "L": round(float(L), 2),
        "a": round(float(a), 2),
        "b": round(float(b), 2),
        "C": round(float(C), 2),
        "h": round(float(h), 2),
    }


def measure_box(img_arr: np.ndarray, box: list[int]) -> dict:
    x0, y0, x1, y1 = box
    crop = img_arr[y0:y1, x0:x1, :3]
    med = np.median(crop.reshape(-1, 3), axis=0)
    lab = srgb_to_lab_lch(med)
    return {
        "box": [x0, y0, x1, y1],
        "rgb": [round(float(c), 1) for c in med],
        **lab,
    }


def load_rgb(path: pathlib.Path) -> np.ndarray:
    return np.asarray(Image.open(path).convert("RGB"))


# Exact boxes from call242_light & Pass 9
CALL242_SEAT_BOXES: dict[str, list[int]] = {
    "felt_mid": [1280, 1140, 1400, 1200],
    "felt_near_R": [1930, 1190, 2005, 1245],
    "rail_R": [2070, 1320, 2140, 1390],
    "prop_stack_bills": [725, 1265, 795, 1297],
    "prop_dice": [1522, 1170, 1546, 1192],
}

CALL242_V1_BOXES: dict[str, list[int]] = {
    "felt_mid": [1325, 1295, 1445, 1350],
    "felt_near_R": [1735, 1340, 1825, 1395],
    "rail_R": [2290, 1320, 2380, 1400],
    "prop_stack_bills": [1910, 1218, 1980, 1244],
    "prop_dice": [1618, 1098, 1658, 1130],
}

PASS5_SEAT_EXTRA_BOXES: dict[str, list[int]] = {
    "rail_far_mid": [1220, 898, 1340, 916],
    "rail_far_R": [1600, 918, 1690, 938],
    "whiskey_near_top": [1740, 1285, 1805, 1320],
    "whiskey_near_side": [1740, 1330, 1800, 1362],
    "whiskey_far_R_top": [1732, 982, 1776, 1004],
    "lighter_brass": [2036, 1248, 2068, 1290],
    "ashtray_glass_over_felt": [1170, 1140, 1215, 1172],
    "ashtray_adj_felt": [1255, 1148, 1295, 1180],
    "ashtray_ash": [1118, 1192, 1168, 1222],
    "house_card": [1370, 1295, 1525, 1360],
    "ranking_card": [1880, 1315, 1950, 1365],
}


def fmt_row(name: str, m: dict) -> str:
    b = m["box"]
    return (
        f"  {name:<28s} box=[{b[0]:4d}, {b[1]:4d}, {b[2]:4d}, {b[3]:4d}]  "
        f"L*={m['L']:6.2f}  a*={m['a']:6.2f}  b*={m['b']:6.2f}  C*={m['C']:6.2f}  h={m['h']:6.1f}  "
        f"RGB={m['rgb']}"
    )


def main():
    v1_img = load_rgb(V1_PATH)
    film_img = load_rgb(RAW / "room_v1_film_2720x1530.png")
    rough_img = load_rgb(RAW / "room_v1_rough_2720x1530.png")
    lamp_out_img = load_rgb(RAW / "room_v1_film_lamp_out_2720x1530.png")

    all_seat_boxes = {**CALL242_SEAT_BOXES, **PASS5_SEAT_EXTRA_BOXES}

    metrics = {
        "v1_approved": {},
        "room_v1_film": {},
        "room_v1_rough": {},
        "room_v1_film_lamp_out": {},
        "derived": {},
    }

    print("=== APPROVED V1 (2720x1530, call242_light V1_BOXES) ===")
    for k, box in CALL242_V1_BOXES.items():
        m = measure_box(v1_img, box)
        metrics["v1_approved"][k] = m
        print(fmt_row(k, m))

    for label, key, arr in [
        ("ROOM.V1 FILM (2720x1530, main Join 37 light + G3)", "room_v1_film", film_img),
        ("ROOM.V1 ROUGH (2720x1530, main Join 37 light + G3)", "room_v1_rough", rough_img),
        ("ROOM.V1 FILM LAMP-OUT (2720x1530, ?lamp=0)", "room_v1_film_lamp_out", lamp_out_img),
    ]:
        print(f"\n=== {label} ===")
        for k, box in all_seat_boxes.items():
            m = measure_box(arr, box)
            metrics[key][k] = m
            print(fmt_row(k, m))

    # Post-nudge surface-centered boxes (adjusted by the Pass 10 screen-space shift of `lighter` and `money.You`)
    POST_NUDGE_PARITY_BOXES: dict[str, list[int]] = {
        "felt_mid": [1280, 1140, 1400, 1200],
        "felt_near_R": [1880, 1190, 1955, 1245],
        "rail_R": [2110, 1320, 2180, 1390],
        "whiskey_near_top": [1740, 1285, 1805, 1320],
        "prop_stack_bills": [740, 1255, 810, 1287],
    }

    parity_keys = ["felt_mid", "felt_near_R", "rail_R", "whiskey_near_top", "prop_stack_bills"]
    d = metrics["derived"]
    d["film_vs_rough_delta_L_post_nudge"] = {}
    metrics["post_nudge_parity_boxes"] = {}
    for k, box in POST_NUDGE_PARITY_BOXES.items():
        mf = measure_box(film_img, box)
        mr = measure_box(rough_img, box)
        metrics["post_nudge_parity_boxes"][k] = {"film": mf, "rough": mr}
        d["film_vs_rough_delta_L_post_nudge"][k] = round(mr["L"] - mf["L"], 2)
    d["film_vs_rough_max_abs_dL_post_nudge"] = round(
        max(abs(v) for v in d["film_vs_rough_delta_L_post_nudge"].values()), 2
    )

    d["film_vs_rough_delta_L_legacy_boxes"] = {
        k: round(metrics["room_v1_rough"][k]["L"] - metrics["room_v1_film"][k]["L"], 2)
        for k in parity_keys
    }
    d["film_vs_rough_max_abs_dL_legacy_boxes"] = round(
        max(abs(v) for v in d["film_vs_rough_delta_L_legacy_boxes"].values()), 2
    )
    d["ashtray_veil_over_felt_seat_dL"] = round(
        metrics["room_v1_film"]["ashtray_glass_over_felt"]["L"]
        - metrics["room_v1_film"]["ashtray_adj_felt"]["L"],
        2,
    )
    d["whiskey_lamp_out_near_top_L"] = metrics["room_v1_film_lamp_out"]["whiskey_near_top"]["L"]
    d["whiskey_lamp_out_far_R_top_L"] = metrics["room_v1_film_lamp_out"]["whiskey_far_R_top"]["L"]
    d["house_card_lit_L"] = metrics["room_v1_film"]["house_card"]["L"]
    d["house_card_lamp_out_L"] = metrics["room_v1_film_lamp_out"]["house_card"]["L"]
    d["ranking_card_lit_L"] = metrics["room_v1_film"]["ranking_card"]["L"]
    d["ranking_card_lamp_out_L"] = metrics["room_v1_film_lamp_out"]["ranking_card"]["L"]

    if PASS9_METRICS.exists():
        p9 = json.loads(PASS9_METRICS.read_text())
        d["delta_vs_pass9_film_L"] = {
            k: round(metrics["room_v1_film"][k]["L"] - p9["room_v1_film"][k]["L"], 2)
            for k in ["felt_mid", "felt_near_R", "rail_R", "whiskey_near_top", "house_card", "ranking_card"]
        }
        d["pass9_whiskey_lamp_out_near_top_L"] = p9["derived"]["whiskey_lamp_out_near_top_L"]
        d["pass9_film_vs_rough_max_abs_dL"] = round(
            max(abs(v) for v in p9["derived"]["film_vs_rough_delta_L"].values()), 2
        )

    print("\n=== DERIVED CHECKS ===")
    print(json.dumps(d, indent=2))

    out_json = OUT / "metrics.json"
    out_json.write_text(json.dumps(metrics, indent=2) + "\n")
    print(f"\nSaved {out_json}")


if __name__ == "__main__":
    main()
