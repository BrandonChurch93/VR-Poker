#!/usr/bin/env python3
"""Call 242 (M151) — Game-code lighting rig, swing states, rig-off, and warmth/a* probe measurement.

ONE consistent measure throughout (identical to call215_light / call230_light / call237_light):
  For every box, compute the per-channel median sRGB [R, G, B] of the box pixels,
  then compute CIE L*, a*, b*, C*, h (D65) directly from that exact median sRGB colour.

Per M151 pt 3: Vince and Donnie stand-in boxes are measured for swing change only
(M144 pt 5 still stands for absolute levels).
"""

import json
import math
import pathlib
import sys
import numpy as np
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parents[4]
OUT = ROOT / "pipeline/look/bench/call242_light"
RAW = OUT / "raw"
V1_PATH = ROOT / "references/approved/VR Poker - R4 V1 - 2720x1530.png"


def srgb_to_linear(v):
    v = np.asarray(v, dtype=np.float64) / 255.0
    return np.where(v <= 0.04045, v / 12.92, ((v + 0.055) / 1.055) ** 2.4)


def linear_to_srgb(v):
    v = np.clip(v, 0.0, 1.0)
    return np.where(v <= 0.0031308, v * 12.92, 1.055 * (v ** (1.0 / 2.4)) - 0.055) * 255.0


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


def read_box_median(arr, x, y, w, h):
    H, W = arr.shape[:2]
    part = arr[max(0, y):min(H, y + h), max(0, x):min(W, x + w), :3]
    med = np.median(part.reshape(-1, 3), axis=0)
    med_int = [int(round(med[0])), int(round(med[1])), int(round(med[2]))]
    return {"box": [x, y, w, h], "srgb": med_int, **srgb_to_lab_lch(med)}


# Identical Sal & table boxes to call237_light, plus M151 pt 3 Vince & Donnie stand-in boxes (change only).
SEAT_BOXES = {
    "dome":               (1328, 430, 56, 26),
    "forehead":           (1330, 464, 52, 22),
    "nose":               (1344, 522, 24, 20),
    "cheek_L":            (1292, 534, 28, 22),
    "cheek_R":            (1392, 534, 28, 22),
    "chin":               (1332, 594, 48, 22),
    "shirt_front":        (1322, 704, 20, 26),
    "jacket_upper":       (1224, 678, 46, 36),
    "jacket_mid":         (1254, 742, 46, 36),
    "jacket_lower":       (1308, 800, 44, 34),
    "felt_mid":           (1280, 1140, 120, 60),
    "felt_near_R":        (1930, 1190, 75, 55),
    "rail_R":             (2070, 1320, 70, 70),
    "prop_stack_bills":   (725, 1265, 70, 32),
    "prop_dice":          (1522, 1170, 24, 22),
    # Vince & Donnie stand-in boxes (M151 pt 3: swing delta only; M144 pt 5 stands for levels)
    "vince_top":          (440, 365, 90, 45),
    "vince_side":         (240, 490, 80, 60),
    "donnie_top":         (2200, 365, 90, 45),
    "donnie_side":        (2360, 500, 80, 60),
}

V1_BOXES = {
    "dome":               (1324, 418, 56, 26),
    "forehead":           (1326, 452, 52, 22),
    "nose":               (1352, 536, 28, 22),
    "cheek_L":            (1294, 534, 26, 22),
    "cheek_R":            (1396, 534, 28, 22),
    "chin":               (1342, 636, 46, 22),
    "shirt_front":        (1318, 766, 22, 26),
    "jacket_upper":       (1186, 686, 46, 36),
    "jacket_mid":         (1260, 780, 46, 36),
    "jacket_lower":       (1266, 864, 46, 36),
    "felt_mid":           (1325, 1295, 120, 55),
    "felt_near_R":        (1735, 1340, 90, 55),
    "rail_R":             (2290, 1320, 90, 80),
    "prop_stack_bills":   (1910, 1218, 70, 26),
    "prop_dice":          (1618, 1098, 40, 32),
}

REST_GATES = [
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

GRADE_STEPS = [
    ("G0", [1.00, 1.00, 1.00]),
    ("G1", [1.05, 0.97, 0.97]),
    ("G2", [1.10, 0.94, 0.94]),
    ("G3", [1.13, 0.93, 0.93]),
    ("G4", [1.17, 0.91, 0.91]),
]


def measure_arr(arr, boxes):
    out = {k: read_box_median(arr, *rect) for k, rect in boxes.items()}
    out["dome_minus_chin"] = round(out["dome"]["L"] - out["chin"]["L"], 2)
    return out


def measure_image(path, boxes):
    arr = np.asarray(Image.open(path).convert("RGB"))
    return measure_arr(arr, boxes)


def evaluate_rest_gates(m, v1):
    gates = {}
    passed = 0
    for name, tol in REST_GATES:
        d = round(m[name]["L"] - v1[name]["L"], 2)
        ok = abs(d) <= tol
        gates[name] = {"L": m[name]["L"], "v1_L": v1[name]["L"], "delta_L": d, "tol": tol, "pass": ok}
        if ok:
            passed += 1
    dc = m["dome_minus_chin"]
    dc_ok = 14.0 <= dc <= 22.0
    gates["dome_minus_chin"] = {"val": dc, "v1_val": v1["dome_minus_chin"], "min": 14.0, "max": 22.0, "pass": dc_ok}
    if dc_ok:
        passed += 1
    return {"passed": passed, "total": len(REST_GATES) + 1, "all_pass": passed == len(REST_GATES) + 1, "gates": gates}


def evaluate_warmth_row(m, v1):
    tbl_deltas = {k: round(m[k]["L"] - v1[k]["L"], 2) for k in ["felt_mid", "felt_near_R", "rail_R", "prop_stack_bills"]}
    tbl_ok = all(abs(d) <= 2.0 for d in tbl_deltas.values())
    bills_a_ok = abs(m["prop_stack_bills"]["a"] - v1["prop_stack_bills"]["a"]) <= 2.0
    shirt_a_ok = abs(m["shirt_front"]["a"] - v1["shirt_front"]["a"]) <= 2.0
    return {
        "whites": {
            k: {"L": m[k]["L"], "a": m[k]["a"], "b": m[k]["b"], "v1_a": v1[k]["a"], "v1_b": v1[k]["b"]}
            for k in ["shirt_front", "prop_stack_bills", "prop_dice"]
        },
        "sal_skin_a": {k: m[k]["a"] for k in ["dome", "forehead", "nose", "chin"]},
        "table_L": {k: {"L": m[k]["L"], "delta_L": tbl_deltas[k]} for k in ["felt_mid", "felt_near_R", "rail_R", "prop_stack_bills"]},
        "table_a": {k: {"a": m[k]["a"], "v1_a": v1[k]["a"]} for k in ["felt_mid", "rail_R"]},
        "bills_a_within_2": bills_a_ok,
        "shirt_a_within_2": shirt_a_ok,
        "table_L_lock_pass": tbl_ok,
        "all_pass": bills_a_ok and shirt_a_ok and tbl_ok,
    }


def main():
    v1 = measure_image(V1_PATH, V1_BOXES)
    out = {
        "v1_source": str(V1_PATH.relative_to(ROOT)),
        "v1": v1,
        "seat_boxes": SEAT_BOXES,
        "v1_boxes": V1_BOXES,
        "states": {},
        "rest_gates": {},
        "swing_gates": {},
        "warmth_lamp_colour_rough": {},
        "warmth_grade_gain": {},
    }

    for tier in ["film", "rough"]:
        out["states"][tier] = {}
        for state in ["rest", "knock_sal", "max_donnie", "lamp_out"]:
            for rig in ["rig_on", "rig_off"]:
                p = RAW / f"{state}.{rig}.{tier}.png"
                if not p.exists():
                    continue
                out["states"][tier][f"{state}.{rig}"] = measure_image(p, SEAT_BOXES)

        if "rest.rig_on" in out["states"][tier]:
            out["rest_gates"][tier] = evaluate_rest_gates(out["states"][tier]["rest.rig_on"], v1)

        if all(k in out["states"][tier] for k in ["rest.rig_on", "knock_sal.rig_on", "max_donnie.rig_on", "lamp_out.rig_on"]):
            rest = out["states"][tier]["rest.rig_on"]
            ks = out["states"][tier]["knock_sal.rig_on"]
            md = out["states"][tier]["max_donnie.rig_on"]
            lo = out["states"][tier]["lamp_out.rig_on"]

            ks_sal = {}
            for k in ["dome", "forehead", "nose", "chin"]:
                d = round(ks[k]["L"] - rest[k]["L"], 2)
                ks_sal[k] = {"rest_L": rest[k]["L"], "L": ks[k]["L"], "delta_L": d, "pass": d >= -2.0}

            md_vince = {}
            for k in ["vince_top", "vince_side"]:
                d = round(md[k]["L"] - rest[k]["L"], 2)
                md_vince[k] = {"rest_L": rest[k]["L"], "L": md[k]["L"], "delta_L": d, "pass": d <= 2.0}

            md_donnie = {}
            for k in ["donnie_top", "donnie_side"]:
                d = round(md[k]["L"] - rest[k]["L"], 2)
                md_donnie[k] = {"rest_L": rest[k]["L"], "L": md[k]["L"], "delta_L": d}

            out["swing_gates"][tier] = {
                "knock_sal_sal_head": ks_sal,
                "knock_sal_all_pass": all(v["pass"] for v in ks_sal.values()),
                "max_donnie_vince": md_vince,
                "max_donnie_vince_all_pass": all(v["pass"] for v in md_vince.values()),
                "max_donnie_donnie_info": md_donnie,
                "lamp_out_sal_dome_L": lo["dome"]["L"],
            }

    # Warmth Mechanism A: live-rendered lamp group colour + bounce (W0..W4 on rough)
    warmth_meta_path = OUT / "warmth_meta.json"
    if warmth_meta_path.exists():
        wmeta = json.loads(warmth_meta_path.read_text())
        shots = wmeta.get("tiers", {}).get("rough", {}).get("shots", {})
        for step in wmeta.get("steps", []):
            name = step["id"]
            p = RAW / f"warmth.{name}.rough.png"
            if p.exists():
                m = measure_image(p, SEAT_BOXES)
                sh = shots.get(name, {})
                out["warmth_lamp_colour_rough"][name] = {
                    "hex": step["hex"],
                    "scale": step["scale"],
                    "spot": sh.get("spot"),
                    "bounce": sh.get("bounce"),
                    **evaluate_warmth_row(m, v1),
                }

    # Warmth Mechanism B: exact post-ACES grade.gain (src/core/sampler.ts:94) on film & rough
    for tier in ["film", "rough"]:
        base_p = RAW / f"rest.rig_on.{tier}.png"
        if not base_p.exists():
            continue
        base_lin = srgb_to_linear(np.asarray(Image.open(base_p).convert("RGB")))
        out["warmth_grade_gain"][tier] = {}
        for name, gain in GRADE_STEPS:
            arr = np.round(linear_to_srgb(base_lin * np.array(gain))).astype(np.uint8)
            if tier == "film":
                Image.fromarray(arr).save(RAW / f"warmth.{name}.film.png")
            m = measure_arr(arr, SEAT_BOXES)
            out["warmth_grade_gain"][tier][name] = {
                "gain": gain,
                **evaluate_warmth_row(m, v1),
            }

    out_path = OUT / "metrics.json"
    out_path.write_text(json.dumps(out, indent=2) + "\n")
    print(f"Wrote {out_path}")

    for tier in ["film", "rough"]:
        if tier in out["rest_gates"]:
            rg = out["rest_gates"][tier]
            print(f"[{tier}] REST GATES: {rg['passed']}/{rg['total']} (all_pass={rg['all_pass']})")
        if tier in out["swing_gates"]:
            sg = out["swing_gates"][tier]
            print(f"[{tier}] SWING GATES: knock_sal={sg['knock_sal_all_pass']}  max_donnie_vince={sg['max_donnie_vince_all_pass']}  lamp_out_dome={sg['lamp_out_sal_dome_L']}")


if __name__ == "__main__":
    main()
