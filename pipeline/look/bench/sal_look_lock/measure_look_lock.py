#!/usr/bin/env python3
"""Measure all Look-lock boxes (L*, C*, h, sRGB) across built Sal (film & rough),
V1 reference copy, lamp-off ember, catchlights across 4 expressions, and lamp-swung poses.
Writes pipeline/look/bench/sal_look_lock/metrics.json and debug box overlays to out/work/sal_look_lock/.
"""

import json
import math
import pathlib
import numpy as np
from PIL import Image, ImageDraw

ROOT = pathlib.Path(__file__).resolve().parents[4]
WORK = ROOT / "out/work/sal_look_lock"
REFS = ROOT / "out/work/look_lock_refs"
OUT_DIR = ROOT / "pipeline/look/bench/sal_look_lock"


def srgb_to_linear(v):
    v = np.asarray(v, dtype=np.float64) / 255.0
    return np.where(v <= 0.04045, v / 12.92, ((v + 0.055) / 1.055) ** 2.4)


def linear_rgb_to_lch(rgb):
    m = np.array([
        [0.4124564, 0.3575761, 0.1804375],
        [0.2126729, 0.7151522, 0.0721750],
        [0.0193339, 0.1191920, 0.9503041],
    ])
    xyz = m @ np.asarray(rgb, dtype=np.float64)
    t = xyz / np.array([0.95047, 1.0, 1.08883])
    f = np.where(t > 216 / 24389, np.cbrt(t), ((24389 / 27) * t + 16) / 116)
    L = 116.0 * f[1] - 16.0
    a = 500.0 * (f[0] - f[1])
    b = 200.0 * (f[1] - f[2])
    C = math.hypot(a, b)
    h = (math.degrees(math.atan2(b, a)) + 360.0) % 360.0
    return {"L": round(float(L), 1), "C": round(float(C), 1), "h": round(float(h), 1)}


def read_box(arr, x, y, w, h):
    H, W = arr.shape[:2]
    part = arr[max(0, y):min(H, y + h), max(0, x):min(W, x + w), :3]
    med = np.median(part.reshape(-1, 3), axis=0)
    mean_lin = srgb_to_linear(part).reshape(-1, 3).mean(axis=0)
    lch = linear_rgb_to_lch(mean_lin)
    return {
        "box": [x, y, w, h],
        "srgb_med": [int(round(med[0])), int(round(med[1])), int(round(med[2]))],
        "L": lch["L"],
        "C": lch["C"],
        "h": lch["h"],
    }


def draw_debug(img_path, boxes, out_path):
    im = Image.open(img_path).convert("RGB")
    dr = ImageDraw.Draw(im)
    for name, (x, y, w, h) in boxes.items():
        dr.rectangle([x, y, x + w, y + h], outline=(0, 255, 128), width=2)
        dr.text((x + 2, max(0, y - 12)), name, fill=(255, 255, 0))
    im.save(out_path)


# Boxes on 2720x1530 seat v1 (built Sal at center, Vince left, Donnie right)
# Coordinates visually verified against 2720x1530 v1_rest.{film,rough}.png
SEAT_V1_BOXES = {
    "dome":         (1328, 430, 56, 26),
    "forehead":     (1330, 464, 52, 22),
    "nose":         (1344, 522, 24, 20),
    "cheek_L":      (1292, 534, 28, 22),
    "cheek_R":      (1392, 534, 28, 22),
    "chin":         (1332, 594, 48, 22),
    "collar_leaf":  (1290, 670, 26, 26),
    "tie_blade":    (1348, 706, 24, 34),
    "shirt_front":  (1322, 704, 20, 26),
    "jacket_upper": (1224, 678, 46, 36),
    "jacket_mid":   (1254, 742, 46, 36),
    "jacket_lower": (1308, 800, 44, 34),
    "vince_trunk":  (240, 840, 140, 140),
    "donnie_trunk": (2220, 840, 140, 140),
}

# Boxes on 2720x1530 approved V1.png (Sal at center, Vince left, Donnie right)
REF_V1_BOXES = {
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
    "vince_trunk":  (340, 860, 120, 120),
    "donnie_trunk": (2290, 870, 90, 90),
}

# High-res boxes on 1024x1024 face_rest.{film,rough}.png (player's eye sightline)
FACE_1024_BOXES = {
    "dome":      (430, 80, 160, 70),
    "forehead":  (430, 210, 160, 60),
    "nose":      (465, 515, 90, 60),
    "cheek_L":   (240, 540, 95, 70),
    "cheek_R":   (685, 540, 95, 70),
    "chin":      (440, 800, 140, 65),
}

# Catchlight inspection boxes on 1024x1024 face_*.png (eye_L = viewer left, eye_R = viewer right)
EYE_1024_BOXES = {
    "eye_viewer_L": (285, 360, 130, 85),
    "eye_viewer_R": (600, 360, 130, 85),
}


def measure_eye_catchlight(arr, box):
    x, y, w, h = box
    patch = arr[y:y + h, x:x + w, :3]
    lum = 0.2126 * patch[:, :, 0] + 0.7152 * patch[:, :, 1] + 0.0722 * patch[:, :, 2]
    # Iris/pupil dark core (< 100) then find specular bright core inside bounding box of iris
    iris = lum < 95
    if iris.sum() < 50:
        return {"peak_luma": int(lum.max()), "px_gt_180": 0, "px_gt_200": 0}
    ys, xs = np.where(iris)
    iy0, iy1 = max(0, ys.min() + 3), min(lum.shape[0], ys.max() - 3)
    ix0, ix1 = max(0, xs.min() + 3), min(lum.shape[1], xs.max() - 3)
    sub = lum[iy0:iy1, ix0:ix1]
    return {
        "peak_luma": int(round(float(sub.max()))),
        "px_gt_180": int((sub > 180).sum()),
        "px_gt_200": int((sub > 200).sum()),
    }


def measure_ember(arr, x0, y0, x1, y1):
    patch = arr[y0:y1, x0:x1, :3]
    # Ember is bright warm orange (R >> B, high R)
    score = patch[:, :, 0].astype(np.float64) - 0.5 * patch[:, :, 2].astype(np.float64)
    idx = np.unravel_index(np.argmax(score), score.shape)
    peak_rgb = [int(patch[idx[0], idx[1], c]) for c in range(3)]
    ember_mask = (patch[:, :, 0] > 140) & (patch[:, :, 0] > patch[:, :, 2] * 2.5)
    if ember_mask.sum() > 0:
        mean_lin = srgb_to_linear(patch[ember_mask]).mean(axis=0)
        lch = linear_rgb_to_lch(mean_lin)
    else:
        lch = {"L": 0.0, "C": 0.0, "h": 0.0}
    return {"peak_srgb": peak_rgb, "ember_px": int(ember_mask.sum()), "ember_LCh": lch}


def measure_dome_dots(arr, box):
    """Measure local dark-dot dips (< -1.5 L* vs 7x7 local median) inside bare dome interior."""
    x, y, w, h = box
    part = arr[y:y + h, x:x + w, :3]
    lin = srgb_to_linear(part)
    # Approximate L* from Y
    Y = 0.2126729 * lin[:, :, 0] + 0.7151522 * lin[:, :, 1] + 0.0721750 * lin[:, :, 2]
    fY = np.where(Y > 216 / 24389, np.cbrt(Y), ((24389 / 27) * Y + 16) / 116)
    L = 116.0 * fY - 16.0
    # 5x5 local mean dip
    pad = np.pad(L, 2, mode="edge")
    acc = np.zeros_like(L)
    for dy in range(5):
        for dx in range(5):
            acc += pad[dy:dy + h, dx:dx + w]
    local_mean = acc / 25.0
    dip = L - local_mean
    return {
        "px_dip_lt_1_5": int((dip < -1.5).sum()),
        "min_dip_L": round(float(dip.min()), 2),
        "std_L": round(float(L.std()), 2),
    }


def main():
    metrics = {"seat_v1": {}, "face_1024": {}, "catchlights": {}, "lamp_off_ember": {}, "swing": {}, "dome_dots": {}}

    # 1. Measure V1 reference
    v1_arr = np.asarray(Image.open(REFS / "V1.png").convert("RGB"))
    metrics["seat_v1"]["V1"] = {k: read_box(v1_arr, *b) for k, b in REF_V1_BOXES.items()}
    draw_debug(REFS / "V1.png", REF_V1_BOXES, WORK / "debug_boxes_V1.png")

    for tier in ("film", "rough"):
        arr = np.asarray(Image.open(WORK / f"v1_rest.{tier}.png").convert("RGB"))
        metrics["seat_v1"][tier] = {k: read_box(arr, *b) for k, b in SEAT_V1_BOXES.items()}
        if tier == "film":
            draw_debug(WORK / f"v1_rest.{tier}.png", SEAT_V1_BOXES, WORK / "debug_boxes_seat_film.png")

        # Dome dots check on Sal built head vs Vince stand-in head (2720x1530)
        metrics["dome_dots"][tier] = {
            "sal_built_dome": measure_dome_dots(arr, SEAT_V1_BOXES["dome"]),
            "vince_standin_dome": measure_dome_dots(arr, (220, 260, 70, 40)),
        }

        # Close-up 1024 face skin boxes
        farr = np.asarray(Image.open(WORK / f"face_rest.{tier}.png").convert("RGB"))
        metrics["face_1024"][tier] = {k: read_box(farr, *b) for k, b in FACE_1024_BOXES.items()}
        if tier == "film":
            draw_debug(WORK / f"face_rest.{tier}.png", FACE_1024_BOXES, WORK / "debug_boxes_face_film.png")

        # Catchlights across all 4 expressions
        metrics["catchlights"][tier] = {}
        for expr in ("rest", "smile", "chuckle", "scowl"):
            earr = np.asarray(Image.open(WORK / f"face_{expr}.{tier}.png").convert("RGB"))
            metrics["catchlights"][tier][expr] = {
                side: measure_eye_catchlight(earr, box) for side, box in EYE_1024_BOXES.items()
            }

        # Lamp-off ember glow
        loff_seat = np.asarray(Image.open(WORK / f"v1_lamp_off.{tier}.png").convert("RGB"))
        loff_face = np.asarray(Image.open(WORK / f"face_lamp_off.{tier}.png").convert("RGB"))
        metrics["lamp_off_ember"][tier] = {
            "seat_v1": measure_ember(loff_seat, 1360, 560, 1480, 660),
            "face_1024": measure_ember(loff_face, 760, 640, 960, 820),
            "face_cheek_ambient": read_box(loff_face, *FACE_1024_BOXES["cheek_L"]),
        }

        # Lamp-swung metrics (1920x1080)
        sw_max = np.asarray(Image.open(WORK / f"swing_max_donnie.{tier}.png").convert("RGB"))
        sw_rest = np.asarray(Image.open(WORK / f"swing_rest.{tier}.png").convert("RGB"))
        sw_ksal = np.asarray(Image.open(WORK / f"swing_knock_sal.{tier}.png").convert("RGB"))
        metrics["swing"][tier] = {
            "donnie_dome_rest": read_box(sw_rest, 1650, 210, 90, 50),
            "donnie_dome_max_0_6rad": read_box(sw_max, 1650, 210, 90, 50),
            "sal_chin_rest": read_box(sw_rest, 938, 418, 36, 16),
            "sal_chin_knock_sal": read_box(sw_ksal, 938, 418, 36, 16),
            "sal_chest_mid_rest": read_box(sw_rest, 886, 520, 36, 28),
            "sal_chest_mid_knock_sal": read_box(sw_ksal, 886, 520, 36, 28),
        }

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    with open(OUT_DIR / "metrics.json", "w") as f:
        json.dump(metrics, f, indent=2)
    print(json.dumps(metrics, indent=2))


if __name__ == "__main__":
    main()
