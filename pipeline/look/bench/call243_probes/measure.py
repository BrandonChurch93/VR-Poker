#!/usr/bin/env python3
"""Call 243 (M152) — Measure Probe (a) shadow attachment & acne and Probe (b) outside-cone light.

Uses the exact same CIE L*a*b* (D65) median-sRGB measurement convention as call242_light/measure.py.
Outputs pipeline/look/bench/call243_probes/metrics.json.
"""

import json
import math
from pathlib import Path
import numpy as np
from PIL import Image

OUT = Path(__file__).resolve().parent
ROOT = OUT.parents[3]
RAW_A = OUT / "raw_a"
RAW_B = OUT / "raw_b"

V1_PATH = ROOT / "references/approved/VR Poker - R4 V1 - 2720x1530.png"
V2_PATH = ROOT / "references/approved/VR Poker - R4 V2 - 2720x1530.png"
V3_PATH = ROOT / "references/approved/VR Poker - R4 V3 - 2720x1530.png"


def srgb_to_linear(v):
    v = np.asarray(v, dtype=np.float64) / 255.0
    return np.where(v <= 0.04045, v / 12.92, ((v + 0.055) / 1.055) ** 2.4)


def srgb_to_lab(rgb):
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
    return {"L": round(float(L), 2), "a": round(float(a), 2), "b": round(float(b), 2)}


def arr_to_L(arr):
    lin = srgb_to_linear(arr)
    y = 0.2126729 * lin[..., 0] + 0.7151522 * lin[..., 1] + 0.0721750 * lin[..., 2]
    f = np.where(y > 216 / 24389, np.cbrt(y), ((24389 / 27) * y + 16) / 116)
    return 116.0 * f - 16.0


def box_xywh(arr, x, y, w, h):
    part = arr[y:y + h, x:x + w, :3]
    med = np.median(part.reshape(-1, 3), axis=0)
    return {"box_xywh": [x, y, w, h], "srgb": [int(round(c)) for c in med], **srgb_to_lab(med)}


def box_xyxy(arr, x0, y0, x1, y1):
    return box_xywh(arr, x0, y0, x1 - x0, y1 - y0)


# Identical 2720x1530 seat boxes to call242_light/measure.py
SEAT_BOXES = {
    "dome":             (1328, 430, 56, 26),
    "forehead":         (1330, 464, 52, 22),
    "nose":             (1344, 522, 24, 20),
    "chin":             (1332, 594, 48, 22),
    "jacket_upper":     (1224, 678, 46, 36),
    "jacket_mid":       (1254, 742, 46, 36),
    "jacket_lower":     (1308, 800, 44, 34),
    "felt_mid":         (1280, 1140, 120, 60),
    "felt_near_R":      (1930, 1190, 75, 55),
    "rail_R":           (2070, 1320, 70, 70),
    "prop_stack_bills": (725, 1265, 70, 32),
}


def measure_probe_a():
    meta = json.loads((OUT / "probe_a_meta.json").read_text())
    out = {"tiers": {}}
    for tier, tdata in meta["tiers"].items():
        ns_felt = arr_to_L(np.asarray(Image.open(RAW_A / f"A0_noshadow_{tier}_seat_felt.png").convert("RGB")))
        ns_tight = arr_to_L(np.asarray(Image.open(RAW_A / f"A0_noshadow_{tier}_lighter_tight.png").convert("RGB")))

        tier_out = {}
        for cid, cdata in tdata["cases"].items():
            im_felt = arr_to_L(np.asarray(Image.open(RAW_A / f"{cid}_{tier}_seat_felt.png").convert("RGB")))
            im_tight = arr_to_L(np.asarray(Image.open(RAW_A / f"{cid}_{tier}_lighter_tight.png").convert("RGB")))

            # Unshadowed felt & curved-rail ROIs for acne detection vs noshadow
            d_felt1 = np.abs(im_felt[580:680, 500:780] - ns_felt[580:680, 500:780])
            d_felt2 = np.abs(im_felt[430:490, 800:880] - ns_felt[430:490, 800:880])
            d_rail = np.abs(im_felt[380:480, 120:180] - ns_felt[380:480, 120:180])
            d_tfelt = np.abs(im_tight[380:520, 150:350] - ns_tight[380:520, 150:350])

            # Shadow attachment box right along the lighter's rail contact edge in lighter_tight:
            # x=565..605, y=425..465 is the gap between the lighter base and the detached patches in A0_baseline.
            gap_shadow_drop = ns_tight[425:465, 565:605] - im_tight[425:465, 565:605]
            contact_median_drop = round(float(np.median(gap_shadow_drop)), 2)
            contact_p90_drop = round(float(np.percentile(gap_shadow_drop, 90)), 2)

            s_close = cdata["shots"]["lighter_close"]
            tier_out[cid] = {
                "spec": cdata["spec"],
                "cost": {
                    "calls": s_close["calls"],
                    "triangles": s_close["triangles"],
                    "shadowMaps": s_close["shadowMaps"],
                    "mapPx": cdata["spec"]["mapPx"],
                    "shadowVramMB": round((cdata["spec"]["mapPx"] ** 2 * 4) / (1024 * 1024), 2) if cdata["spec"]["castShadow"] else 0.0,
                    "warmMs": s_close["warmMs"],
                },
                "acneVsNoShadow": {
                    "felt1_maxL": round(float(d_felt1.max()), 2),
                    "felt1_p99L": round(float(np.percentile(d_felt1, 99)), 2),
                    "felt2_maxL": round(float(d_felt2.max()), 2),
                    "rail_maxL": round(float(d_rail.max()), 2),
                    "rail_p99L": round(float(np.percentile(d_rail, 99)), 2),
                    "tightFelt_maxL": round(float(d_tfelt.max()), 2),
                },
                "lighterContactDropL": {
                    "box_xyxy": [565, 425, 605, 465],
                    "medianDropL": contact_median_drop,
                    "p90DropL": contact_p90_drop,
                },
            }
        out["tiers"][tier] = tier_out
    return out


def measure_probe_b():
    meta = json.loads((OUT / "probe_b_meta.json").read_text())
    out = {"tiers": {}, "targets": {"V2_side_table_top_L": 43.3, "V3_side_crate_top_L": 52.5, "lamp_out_sal_dome_M144": 6.95}}

    for tier, tdata in meta["tiers"].items():
        side_cases = tdata["side"]["cases"]
        seat_cases = (tdata.get("seat") or {}).get("cases", {})

        b0_seat_L = None
        if "B0_baseline" in seat_cases:
            b0_arr = np.asarray(Image.open(RAW_B / f"B0_baseline_{tier}_seat_rest.png").convert("RGB"))
            b0_seat_L = {k: box_xywh(b0_arr, *rect)["L"] for k, rect in SEAT_BOXES.items()}

        tier_out = {}
        for cid, cdata in side_cases.items():
            v2 = np.asarray(Image.open(RAW_B / f"{cid}_{tier}_side_table_V2.png").convert("RGB"))
            v3 = np.asarray(Image.open(RAW_B / f"{cid}_{tier}_side_crate_V3.png").convert("RGB"))
            v2_off = np.asarray(Image.open(RAW_B / f"{cid}_{tier}_side_table_V2_lamp_out.png").convert("RGB"))

            # Manager's exact M152 boxes on 1280x720 raw_side_table_V2 & raw_side_crate_V3:
            side_tbl = box_xyxy(v2, 700, 480, 780, 520)
            crate_1 = box_xyxy(v3, 860, 520, 940, 560)
            crate_2 = box_xyxy(v3, 560, 420, 640, 450)
            side_tbl_off = box_xyxy(v2_off, 700, 480, 780, 520)

            # Props on side table & crate: matchbook [765, 390, 815, 412], cigar box front [440, 295, 510, 325], 6-pack front [480, 275, 550, 320]
            prop_matchbook = box_xyxy(v2, 765, 390, 815, 412)
            prop_cigarbox = box_xyxy(v2, 440, 295, 510, 325)
            prop_sixpack = box_xyxy(v3, 480, 275, 550, 320)

            # Calibrated mid-wood swatch (#8c6244, L*~45 sRGB) if captured on rough
            swatch_tbl = None
            swatch_crt = None
            sw_v2_path = RAW_B / f"{cid}_{tier}_side_table_V2_swatch.png"
            sw_v3_path = RAW_B / f"{cid}_{tier}_side_crate_V3_swatch.png"
            if sw_v2_path.exists():
                v2s = np.asarray(Image.open(sw_v2_path).convert("RGB"))
                m = np.abs(v2s.astype(float) - v2.astype(float)).sum(axis=2) > 15
                if m.sum() > 20:
                    med = np.median(v2s[m], axis=0)
                    swatch_tbl = {"pixels": int(m.sum()), "srgb": [int(round(x)) for x in med], **srgb_to_lab(med)}
            if sw_v3_path.exists():
                v3s = np.asarray(Image.open(sw_v3_path).convert("RGB"))
                m = np.abs(v3s.astype(float) - v3.astype(float)).sum(axis=2) > 15
                if m.sum() > 20:
                    med = np.median(v3s[m], axis=0)
                    swatch_crt = {"pixels": int(m.sum()), "srgb": [int(round(x)) for x in med], **srgb_to_lab(med)}

            seat_entry = None
            if cid in seat_cases:
                r_arr = np.asarray(Image.open(RAW_B / f"{cid}_{tier}_seat_rest.png").convert("RGB"))
                o_arr = np.asarray(Image.open(RAW_B / f"{cid}_{tier}_seat_lamp_out.png").convert("RGB"))
                rest_boxes = {k: box_xywh(r_arr, *rect) for k, rect in SEAT_BOXES.items()}
                deltas = {k: round(rest_boxes[k]["L"] - b0_seat_L[k], 2) for k in SEAT_BOXES} if b0_seat_L else {}
                off_dome = box_xywh(o_arr, *SEAT_BOXES["dome"])
                seat_entry = {
                    "rest": rest_boxes,
                    "dome_minus_chin": round(rest_boxes["dome"]["L"] - rest_boxes["chin"]["L"], 2),
                    "deltaVsBaselineL": deltas,
                    "lamp_out_dome": off_dome,
                    "cost": seat_cases[cid],
                }

            s_v2 = cdata["shots"]["side_table_V2"]
            tier_out[cid] = {
                "spec": cdata["spec"],
                "cost_side": {
                    "calls": s_v2["calls"],
                    "triangles": s_v2["triangles"],
                    "shadowMaps": s_v2["shadowMaps"],
                    "activeSpots": s_v2["activeSpots"],
                    "warmMs": s_v2["warmMs"],
                },
                "side_boxes": {
                    "side_table_top": side_tbl,
                    "side_crate_box1": crate_1,
                    "side_crate_box2": crate_2,
                    "side_table_lamp_out": side_tbl_off,
                    "prop_matchbook": prop_matchbook,
                    "prop_cigarbox": prop_cigarbox,
                    "prop_sixpack": prop_sixpack,
                    "calibrated_midwood_side_table": swatch_tbl,
                    "calibrated_midwood_side_crate": swatch_crt,
                },
                "seat": seat_entry,
            }
        out["tiers"][tier] = tier_out
    return out


def main():
    metrics = {
        "call": 243,
        "mail": "M152",
        "baseCommit": "5a49c07f",
        "tableAssetsCommit": "5c7c287e",
        "salAssetsCommit": "8082d570",
        "probe_a": measure_probe_a(),
        "probe_b": measure_probe_b(),
    }
    out_path = OUT / "metrics.json"
    out_path.write_text(json.dumps(metrics, indent=2))
    print(f"Wrote {out_path}")

    # Print concise summary for Probe (b) B4c_side_spots_v2v3 (rough & film)
    for tier in ["rough", "film"]:
        if tier in metrics["probe_b"]["tiers"]:
            print(f"\n--- Probe (b) {tier} summary ---")
            for cid, d in metrics["probe_b"]["tiers"][tier].items():
                sb = d["side_boxes"]
                swt = sb["calibrated_midwood_side_table"]["L"] if sb["calibrated_midwood_side_table"] else None
                swc = sb["calibrated_midwood_side_crate"]["L"] if sb["calibrated_midwood_side_crate"] else None
                seat = d["seat"]
                max_t = max(abs(seat["deltaVsBaselineL"][k]) for k in ["felt_mid", "felt_near_R", "rail_R", "prop_stack_bills"]) if seat else None
                max_s = max(abs(seat["deltaVsBaselineL"][k]) for k in ["dome", "forehead", "nose", "chin"]) if seat else None
                off_d = seat["lamp_out_dome"]["L"] if seat else None
                print(
                    f"  {cid:22s} | Tbl={sb['side_table_top']['L']:5.2f} (sw={str(swt):>5s}) "
                    f"Crt={sb['side_crate_box1']['L']:5.2f}/{sb['side_crate_box2']['L']:5.2f} (sw={str(swc):>5s}) "
                    f"| max|dTbl|={str(max_t):>5s} max|dSal|={str(max_s):>5s} OffDome={str(off_d):>5s} "
                    f"| calls={d['cost_side']['calls']} maps={d['cost_side']['shadowMaps']} spots={d['cost_side']['activeSpots']}"
                )


if __name__ == "__main__":
    main()
