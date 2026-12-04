#!/usr/bin/env python3
"""Table & Props Pass 8 (M160 Call 251 / Join 37 main light + G3) Lab measurement script.

Measures per-channel median sRGB -> CIE L*, a*, b*, C*, h (D65) for every exact [x0, y0, x1, y1]
pixel box on:
  - 2720x1530 room.v1 film still (main Join 37 light + G3)
  - 2720x1530 room.v1 rough still (main Join 37 light + G3 — parity check for M153 4k)
  - 2720x1530 room.v1 film neon-off still (4d pink-neon diagnostic)
  - 2720x1530 room.v1 film lamp-out still (zero-emissive whiskey <= 1.0 L* & no pink ring)
  - 1280x720 close-ups (glass veil over dark, ashtray veil over felt, lighter, cutter, bowl, etc.)
  - Approved references (VR Poker - R4 V1 - 2720x1530.png, R4 V2, R4 V3)

Includes the EXACT pixel boxes from origin/agent/world-light:pipeline/look/bench/call242_light/measure.py
(SEAT_BOXES lines 79-82 and V1_BOXES lines 102-105).

Run from repo root:
  python3 pipeline/look/bench/table_pass8/measure.py
"""

from __future__ import annotations

import json
import math
import pathlib
import numpy as np
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parents[4]
OUT = ROOT / "pipeline/look/bench/table_pass9"
RAW = OUT / "raw"
REF = ROOT / "references/approved"

V1_PATH = REF / "VR Poker - R4 V1 - 2720x1530.png"
V2_PATH = REF / "VR Poker - R4 V2 - 2720x1530.png"
V3_PATH = REF / "VR Poker - R4 V3 - 2720x1530.png"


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


# Exact boxes from origin/agent/world-light:pipeline/look/bench/call242_light/measure.py
# Converted from (x, y, w, h) -> [x0, y0, x1, y1]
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

# Additional Pass 6 boxes on 2720x1530 room.v1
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

# Close-up boxes (1280x720)
CLOSEUP_BOXES: list[tuple[str, str, list[int]]] = [
    ("close_glass_over_dark.png", "glass_wall_over_dark", [675, 290, 705, 345]),
    ("close_glass_over_dark.png", "adj_dark_bg", [800, 290, 845, 345]),
    ("close_whiskey_glass.png", "whiskey_top_close", [540, 320, 680, 390]),
    ("close_whiskey_glass.png", "whiskey_side_close", [540, 440, 680, 500]),
    ("close_ashtray.png", "ashtray_rim_over_felt_close", [420, 240, 510, 300]),
    ("close_ashtray.png", "ashtray_adj_felt_close", [160, 380, 240, 440]),
    ("close_ashtray.png", "ashtray_ash_close", [540, 380, 630, 440]),
    ("close_lighter.png", "lighter_brass_close", [670, 380, 800, 465]),
    ("close_cigar_cutter.png", "cigar_cutter_steel_close", [520, 315, 575, 355]),
    ("close_peanut_bowl.png", "peanut_bowl_wall_close", [480, 345, 530, 405]),
    ("close_side_table.png", "side_table_wood_close", [470, 470, 570, 540]),
    ("close_crate_top.png", "crate_wood_close", [740, 420, 840, 490]),
    ("close_matchbook.png", "matchbook_cover_close", [560, 290, 720, 390]),
    ("close_matchbook_lamp_out.png", "matchbook_lamp_out_close", [560, 290, 720, 390]),
    ("close_roll.png", "roll_paper_close", [575, 310, 645, 385]),
]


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
    neon_off_img = load_rgb(RAW / "room_v1_film_neon_off_2720x1530.png")
    lamp_out_img = load_rgb(RAW / "room_v1_film_lamp_out_2720x1530.png")

    all_seat_boxes = {**CALL242_SEAT_BOXES, **PASS5_SEAT_EXTRA_BOXES}

    metrics = {
        "v1_approved": {},
        "room_v1_film": {},
        "room_v1_rough": {},
        "room_v1_film_neon_off": {},
        "room_v1_film_lamp_out": {},
        "closeups": {},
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
        ("ROOM.V1 FILM NEON-OFF (2720x1530, 4d probe)", "room_v1_film_neon_off", neon_off_img),
        ("ROOM.V1 FILM LAMP-OUT (2720x1530, zero-emissive)", "room_v1_film_lamp_out", lamp_out_img),
    ]:
        print(f"\n=== {label} ===")
        for k, box in all_seat_boxes.items():
            m = measure_box(arr, box)
            metrics[key][k] = m
            print(fmt_row(k, m))

    print("\n=== CLOSE-UPS (1280x720, main Join 37 light + G3) ===")
    cache: dict[str, np.ndarray] = {}
    for fname, name, box in CLOSEUP_BOXES:
        p = RAW / fname
        if not p.exists():
            continue
        if fname not in cache:
            cache[fname] = load_rgb(p)
        m = measure_box(cache[fname], box)
        m["file"] = fname
        metrics["closeups"][name] = m
        print(fmt_row(f"{name} ({fname})", m))

    # Derived checks
    d = metrics["derived"]
    d["film_vs_rough_delta_L"] = {
        k: round(metrics["room_v1_rough"][k]["L"] - metrics["room_v1_film"][k]["L"], 2)
        for k in ["felt_mid", "felt_near_R", "rail_R", "whiskey_near_top", "prop_stack_bills"]
    }
    d["rail_neon_delta"] = {
        k: {
            "dL": round(metrics["room_v1_film"][k]["L"] - metrics["room_v1_film_neon_off"][k]["L"], 2),
            "da": round(metrics["room_v1_film"][k]["a"] - metrics["room_v1_film_neon_off"][k]["a"], 2),
            "db": round(metrics["room_v1_film"][k]["b"] - metrics["room_v1_film_neon_off"][k]["b"], 2),
        }
        for k in ["rail_R", "rail_far_mid", "rail_far_R"]
    }
    d["ashtray_veil_over_felt_seat_dL"] = round(
        metrics["room_v1_film"]["ashtray_glass_over_felt"]["L"]
        - metrics["room_v1_film"]["ashtray_adj_felt"]["L"],
        2,
    )
    if "ashtray_rim_over_felt_close" in metrics["closeups"] and "ashtray_adj_felt_close" in metrics["closeups"]:
        d["ashtray_veil_over_felt_close_dL"] = round(
            metrics["closeups"]["ashtray_rim_over_felt_close"]["L"]
            - metrics["closeups"]["ashtray_adj_felt_close"]["L"],
            2,
        )
    if "glass_wall_over_dark" in metrics["closeups"] and "adj_dark_bg" in metrics["closeups"]:
        d["glass_veil_over_dark_dL"] = round(
            metrics["closeups"]["glass_wall_over_dark"]["L"]
            - metrics["closeups"]["adj_dark_bg"]["L"],
            2,
        )
    d["whiskey_lamp_out_near_top_L"] = metrics["room_v1_film_lamp_out"]["whiskey_near_top"]["L"]
    d["whiskey_lamp_out_far_R_top_L"] = metrics["room_v1_film_lamp_out"]["whiskey_far_R_top"]["L"]
    d["house_card_lit_L"] = metrics["room_v1_film"]["house_card"]["L"]
    d["house_card_lamp_out_L"] = metrics["room_v1_film_lamp_out"]["house_card"]["L"]
    d["ranking_card_lit_L"] = metrics["room_v1_film"]["ranking_card"]["L"]
    d["ranking_card_lamp_out_L"] = metrics["room_v1_film_lamp_out"]["ranking_card"]["L"]

    print("\n=== DERIVED CHECKS ===")
    print(json.dumps(d, indent=2))

    out_json = OUT / "metrics.json"
    out_json.write_text(json.dumps(metrics, indent=2) + "\n")
    print(f"\nSaved {out_json}")


if __name__ == "__main__":
    main()
