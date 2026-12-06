#!/usr/bin/env python3
"""Call 248 (M157) — Real game-pipeline G3 grade ([1.13, 0.93, 0.93]) + max_sal stop measurement.

ONE consistent measure throughout (identical to call215/call230/call237/call242):
  For every box, compute the per-channel median sRGB [R, G, B] of the box pixels,
  then compute CIE L*, a*, b*, C*, h (D65) directly from that exact median sRGB colour.

Updates from M157:
- Pt 2(b): vince_top redrawn on the rig-lit part (360, 260, 80, 60) and vince_side (300, 520, 60, 50)
  matching M151's boxes.
- Pt 2(e): measures max_sal (swingZ = -maxSwing = -0.60, rig_on and rig_off, film and rough) plus
  clipping stats (>= 250/255 % and max channel) on Sal's head (1240, 400, 260, 240) and torso
  (1180, 640, 300, 260).
- Pt 3(a): compares every rendered G3 box on rest.rig_on.{film,rough} against Call 242's
  post-recoloured G3 frame (L*, a*, b*) and flags any delta > 0.5.
- Pt 5: dome_minus_chin gated at 14.0 <= val <= 22.0 (M144 4(a)).
"""

import json
import math
import pathlib
import numpy as np
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parents[4]
OUT = ROOT / "pipeline/look/bench/call248_g3"
RAW = OUT / "raw"
CALL242_RAW = ROOT / "pipeline/look/bench/call242_light/raw"
V1_PATH = ROOT / "references/approved/VR Poker - R4 V1 - 2720x1530.png"

G3_GAIN = np.array([1.13, 0.93, 0.93], dtype=np.float64)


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


def clip_stats(arr, x, y, w, h):
    part = arr[y:y + h, x:x + w, :3]
    px_max = part.max(axis=2)
    pct_250 = round(float((px_max >= 250).mean() * 100.0), 3)
    pct_255 = round(float((px_max >= 255).mean() * 100.0), 3)
    return {"box": [x, y, w, h], "pct_ge_250": pct_250, "pct_255": pct_255, "max_val": int(part.max())}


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
    # Redrawn Vince stand-in boxes on the rig-lit part (M157 pt 2(b), matching M151 boxes)
    "vince_top":          (360, 260, 80, 60),
    "vince_side":         (300, 520, 60, 50),
    # Donnie stand-in boxes (M157 pt 2(e) lit top + Call 242 side)
    "donnie_top":         (2300, 270, 100, 40),
    "donnie_side":        (2360, 500, 80, 60),
    # Wall right of doorway (M157 pt 3(c) info)
    "wall_right_door":    (2020, 210, 80, 80),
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
    "wall_right_door":    (2020, 210, 80, 80),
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

SAL_HEAD_CLIP_BOX = (1240, 400, 260, 240)
SAL_TORSO_CLIP_BOX = (1180, 640, 300, 260)


def measure_arr(arr, boxes):
    out = {k: read_box_median(arr, *rect) for k, rect in boxes.items()}
    out["dome_minus_chin"] = round(out["dome"]["L"] - out["chin"]["L"], 2)
    return out


def measure_image(path, boxes):
    arr = np.asarray(Image.open(path).convert("RGB"))
    return measure_arr(arr, boxes), arr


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


def main():
    v1, _ = measure_image(V1_PATH, V1_BOXES)
    out = {
        "v1_source": str(V1_PATH.relative_to(ROOT)),
        "v1": v1,
        "seat_boxes": SEAT_BOXES,
        "v1_boxes": V1_BOXES,
        "states": {},
        "rest_gates": {},
        "swing_gates": {},
        "clip_stats": {},
        "lamp_out_byte_equal": {},
        "g3_rendered_vs_recoloured": {},
    }

    for tier in ["film", "rough"]:
        out["states"][tier] = {}
        out["clip_stats"][tier] = {}
        for state in ["rest", "knock_sal", "max_sal", "max_donnie", "lamp_out"]:
            for rig in ["rig_on", "rig_off"]:
                p = RAW / f"{state}.{rig}.{tier}.png"
                if not p.exists():
                    continue
                m, arr = measure_image(p, SEAT_BOXES)
                key = f"{state}.{rig}"
                out["states"][tier][key] = m
                if state in ("rest", "knock_sal", "max_sal"):
                    out["clip_stats"][tier][key] = {
                        "sal_head": clip_stats(arr, *SAL_HEAD_CLIP_BOX),
                        "sal_torso": clip_stats(arr, *SAL_TORSO_CLIP_BOX),
                    }

        lo_on = RAW / f"lamp_out.rig_on.{tier}.png"
        lo_off = RAW / f"lamp_out.rig_off.{tier}.png"
        if lo_on.exists() and lo_off.exists():
            out["lamp_out_byte_equal"][tier] = lo_on.read_bytes() == lo_off.read_bytes()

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

            ms_info = {}
            if "max_sal.rig_on" in out["states"][tier] and "max_sal.rig_off" in out["states"][tier]:
                ms_on = out["states"][tier]["max_sal.rig_on"]
                ms_off = out["states"][tier]["max_sal.rig_off"]
                rest_off = out["states"][tier].get("rest.rig_off", {})
                for k in ["dome", "forehead", "nose", "chin", "shirt_front", "jacket_upper", "jacket_mid", "jacket_lower", "felt_mid"]:
                    ms_info[k] = {
                        "rest_on_L": rest[k]["L"],
                        "max_sal_on_L": ms_on[k]["L"],
                        "delta_on_L": round(ms_on[k]["L"] - rest[k]["L"], 2),
                        "rest_off_L": rest_off[k]["L"] if k in rest_off else None,
                        "max_sal_off_L": ms_off[k]["L"],
                        "delta_off_L": round(ms_off[k]["L"] - rest_off[k]["L"], 2) if k in rest_off else None,
                    }
                ms_info["dome_minus_chin_on"] = ms_on["dome_minus_chin"]
                ms_info["dome_minus_chin_off"] = ms_off["dome_minus_chin"]

            out["swing_gates"][tier] = {
                "knock_sal_sal_head": ks_sal,
                "knock_sal_all_pass": all(v["pass"] for v in ks_sal.values()),
                "max_donnie_vince": md_vince,
                "max_donnie_vince_all_pass": all(v["pass"] for v in md_vince.values()),
                "max_donnie_donnie_info": md_donnie,
                "max_sal_info": ms_info,
                "lamp_out_sal_dome_L": lo["dome"]["L"],
            }

        # Compare rendered G3 rest.rig_on against Call 242's recoloured G3 (M157 pt 3(a))
        c242_base = CALL242_RAW / f"rest.rig_on.{tier}.png"
        if c242_base.exists() and "rest.rig_on" in out["states"][tier]:
            base_arr = np.asarray(Image.open(c242_base).convert("RGB"))
            recol_arr = np.round(linear_to_srgb(srgb_to_linear(base_arr) * G3_GAIN)).astype(np.uint8)
            recol_m = measure_arr(recol_arr, SEAT_BOXES)
            rend_m = out["states"][tier]["rest.rig_on"]
            diffs = {}
            over_05 = []
            for name in SEAT_BOXES.keys():
                dL = round(rend_m[name]["L"] - recol_m[name]["L"], 2)
                da = round(rend_m[name]["a"] - recol_m[name]["a"], 2)
                db = round(rend_m[name]["b"] - recol_m[name]["b"], 2)
                max_abs = round(max(abs(dL), abs(da), abs(db)), 2)
                diffs[name] = {
                    "rendered": {"L": rend_m[name]["L"], "a": rend_m[name]["a"], "b": rend_m[name]["b"]},
                    "recoloured": {"L": recol_m[name]["L"], "a": recol_m[name]["a"], "b": recol_m[name]["b"]},
                    "delta": {"dL": dL, "da": da, "db": db, "max_abs": max_abs},
                    "exceeds_0_5": max_abs > 0.5,
                }
                if max_abs > 0.5:
                    over_05.append(name)
            out["g3_rendered_vs_recoloured"][tier] = {
                "boxes": diffs,
                "any_exceeds_0_5": len(over_05) > 0,
                "exceeding_boxes": over_05,
                "max_abs_delta_all_boxes": round(max(v["delta"]["max_abs"] for v in diffs.values()), 2),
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
            print(f"[{tier}] SWING: knock_sal={sg['knock_sal_all_pass']}  max_donnie_vince={sg['max_donnie_vince_all_pass']}  vince_top_dL={sg['max_donnie_vince']['vince_top']['delta_L']}  lamp_out_dome={sg['lamp_out_sal_dome_L']}")
        if tier in out["g3_rendered_vs_recoloured"]:
            gv = out["g3_rendered_vs_recoloured"][tier]
            print(f"[{tier}] G3 RENDERED vs RECOLOURED: max_abs={gv['max_abs_delta_all_boxes']}  exceeding(>0.5)={gv['exceeding_boxes']}")


if __name__ == "__main__":
    main()
