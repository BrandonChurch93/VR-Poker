#!/usr/bin/env python3
"""Measure Call 207 (M119 pt 3): L*, C*, h on Sal, Vince, Donnie head boxes + suit chests
across V1, main, K (Call 203 L1), and L3 (Call 207 live config/look.json) on rough & film,
plus max |dL*| vs K, all four Call 203 hard constraints, smoke uSoft check, and I2 catchlights."""

import json
import math
import pathlib
import numpy as np
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parents[4]
OUT = ROOT / "pipeline/look/bench/call207"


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


def read_box_lch(arr, x, y, w, h):
    H, W = arr.shape[:2]
    part = arr[max(0, y):min(H, y + h), max(0, x):min(W, x + w), :3]
    mean_lin = srgb_to_linear(part).reshape(-1, 3).mean(axis=0)
    return linear_rgb_to_lch(mean_lin)


def count_catchlights(arr, box):
    """Count distinct bright specular catchlight blobs inside the central iris region."""
    x, y, w, h = box["x"], box["y"], box["w"], box["h"]
    x0 = max(0, x + w // 5)
    x1 = min(arr.shape[1], x + w - w // 5)
    y0 = max(0, y + h // 6)
    y1 = min(arr.shape[0], y + h - h // 6)
    patch = arr[y0:y1, x0:x1, :3]
    lum = 0.2126 * patch[:, :, 0] + 0.7152 * patch[:, :, 1] + 0.0722 * patch[:, :, 2]
    iris = lum < 95
    if iris.sum() < 20:
        return {"count": 0, "peak": int(lum.max())}
    ys, xs = np.where(iris)
    iy0, iy1 = max(0, ys.min() + 2), min(lum.shape[0], ys.max() - 2)
    ix0, ix1 = max(0, xs.min() + 2), min(lum.shape[1], xs.max() - 2)
    if iy1 <= iy0 or ix1 <= ix0:
        return {"count": 0, "peak": int(lum.max())}
    sub = lum[iy0:iy1, ix0:ix1]
    bright = sub > 165
    visited = np.zeros_like(bright, dtype=bool)
    blobs = 0
    for r in range(bright.shape[0]):
        for c in range(bright.shape[1]):
            if bright[r, c] and not visited[r, c]:
                stack = [(r, c)]
                visited[r, c] = True
                sz = 0
                while stack:
                    cr, cc = stack.pop()
                    sz += 1
                    for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                        nr, nc = cr + dr, cc + dc
                        if 0 <= nr < bright.shape[0] and 0 <= nc < bright.shape[1] and bright[nr, nc] and not visited[nr, nc]:
                            visited[nr, nc] = True
                            stack.append((nr, nc))
                if sz >= 3:
                    blobs += 1
    return {"count": blobs, "peak": int(round(float(sub.max())))}


# 1. Measure V1 reference (copy in out/work/refs/V1.png)
v1_arr = np.asarray(Image.open(ROOT / "out/work/refs/V1.png").convert("RGB"))
V1_BOXES = {
    "sal": {
        "dome":     (1188 + 165, 395 + 22, 28, 22),
        "forehead": (1188 + 168, 395 + 68, 26, 20),
        "nose":     (1188 + 174, 395 + 150, 22, 22),
        "cheek.L":  (1188 + 115, 395 + 165, 24, 24),
        "cheek.R":  (1188 + 222, 395 + 160, 24, 24),
        "chin":     (1188 + 168, 395 + 240, 26, 20),
    },
    "vince": {
        "dome":     (280 + 195, 360 + 95, 24, 18),
        "forehead": (280 + 195, 360 + 118, 24, 18),
        "nose":     (280 + 210, 360 + 218, 22, 22),
        "cheek.L":  (280 + 135, 360 + 235, 24, 24),
        "cheek.R":  (280 + 250, 360 + 225, 22, 22),
        "chin":     (280 + 195, 360 + 315, 24, 18),
    },
    "donnie": {
        "dome":     (2130 + 145, 390 + 115, 24, 18),
        "forehead": (2130 + 145, 390 + 135, 24, 18),
        "nose":     (2130 + 130, 390 + 205, 22, 22),
        "cheek.L":  (2130 + 92,  390 + 218, 22, 22),
        "cheek.R":  (2130 + 195, 390 + 220, 24, 24),
        "chin":     (2130 + 132, 390 + 300, 24, 18),
    },
}

# Suit chest boxes on 3566x2006 v1 seat view
SUIT_BOXES_V1 = {
    "sal":    (1680, 960, 200, 180),
    "vince":  (100, 840, 280, 240),
    "donnie": (3140, 920, 260, 220),
}

metrics = {"v1": {}, "tiers": {}, "maxDeltaLvsK": {}, "constraints": {}}
for man, bmap in V1_BOXES.items():
    metrics["v1"][man] = {k: read_box_lch(v1_arr, *xywh) for k, xywh in bmap.items()}

# 2. Measure rough & film trials
HEAD_KEYS = ["dome", "forehead", "browGap", "upperLid.L", "upperLid.R", "nose", "cheek.L", "cheek.R", "chin"]

for tier in ["rough", "film"]:
    tdir = ROOT / f"out/work/call207/final_{tier}"
    metrics["tiers"][tier] = {}
    for trial in ["main", "K", "L3"]:
        td = {"men": {}, "suits": {}, "catchlights": {}, "draws": {}}
        for man in ["sal", "vince", "donnie"]:
            im = np.asarray(Image.open(tdir / f"{trial}.on.{man}.png").convert("RGB"))
            meta = json.load(open(tdir / f"{trial}.on.{man}.boxes.json"))
            boxes = meta["boxes"]
            td["draws"][man] = meta["stats"]["perSample"]["calls"]
            td["wideCastShadow"] = meta["lightCheck"]["wideCastShadow"]
            td["wideY"] = meta["lightCheck"]["widePosY"]
            td["lampAngleDeg"] = meta["lightCheck"]["lampAngleDeg"]
            td["lampPenumbra"] = meta["lightCheck"]["lampPenumbra"]
            td["lampShadowFocus"] = meta["lightCheck"]["lampShadowFocus"]
            td["lightGroupChildren"] = meta["lightCheck"]["lightGroupChildren"]
            td["smokeSoft"] = meta["lightCheck"]["smokeSoft"]
            mvals = {}
            for k in HEAD_KEYS:
                if k in boxes:
                    b = boxes[k]
                    mvals[k] = read_box_lch(im, b["x"], b["y"], b["w"], b["h"])
            td["men"][man] = mvals
            cinfo = {}
            for ek in ["eye.L", "eye.R"]:
                if ek in boxes:
                    cinfo[ek] = count_catchlights(im, boxes[ek])
            td["catchlights"][man] = cinfo
        # V1 draw count + suit chests
        v1_im = np.asarray(Image.open(tdir / f"{trial}.on.v1.png").convert("RGB"))
        v1_meta = json.load(open(tdir / f"{trial}.on.v1.boxes.json"))
        td["draws"]["v1"] = v1_meta["stats"]["perSample"]["calls"]
        for man, (x, y, w, h) in SUIT_BOXES_V1.items():
            td["suits"][man] = read_box_lch(v1_im, x, y, w, h)
        metrics["tiers"][tier][trial] = td

    # Compute max |dL*| of L3 vs K across EVERY head box
    max_dl = 0.0
    max_where = None
    per_man = {}
    eye_min_vs_main = 999.0
    eye_min_where = None
    for man in ["sal", "vince", "donnie"]:
        per_man[man] = {}
        k_boxes = metrics["tiers"][tier]["K"]["men"][man]
        l3_boxes = metrics["tiers"][tier]["L3"]["men"][man]
        m_boxes = metrics["tiers"][tier]["main"]["men"][man]
        for box_name in k_boxes:
            dl = round(abs(l3_boxes[box_name]["L"] - k_boxes[box_name]["L"]), 2)
            per_man[man][box_name] = dl
            if dl > max_dl:
                max_dl = dl
                max_where = f"{tier}.{man}.{box_name}"
            if box_name.startswith("browGap") or box_name.startswith("upperLid"):
                diff_m = round(l3_boxes[box_name]["L"] - m_boxes[box_name]["L"], 2)
                if diff_m < eye_min_vs_main:
                    eye_min_vs_main = diff_m
                    eye_min_where = f"{tier}.{man}.{box_name}"
    metrics["maxDeltaLvsK"][tier] = {
        "maxAbsDeltaL": max_dl,
        "at": max_where,
        "perMan": per_man,
        "eyeMinDeltaVsMain": eye_min_vs_main,
        "eyeMinAt": eye_min_where,
    }

# 3. Room / table / wall diff (film v1 3566x2006) & lamp-off diff (rough v1 3566x2006)
m_v1_film = np.asarray(Image.open(ROOT / "out/work/call207/final_film/main.on.v1.png").convert("RGB"), dtype=np.float32)
H, W = m_v1_film.shape[:2]
room_boxes = {
    "wall_left_top":  (0.02, 0.02, 0.14, 0.10),
    "ceiling_fan":    (0.24, 0.03, 0.39, 0.14),
    "lamp_shade":     (0.41, 0.01, 0.59, 0.13),
    "wall_phone":     (0.71, 0.22, 0.77, 0.34),
    "wall_right":     (0.88, 0.05, 0.99, 0.18),
    "table_felt_ctr": (0.44, 0.68, 0.56, 0.78),
    "table_felt_frt": (0.32, 0.92, 0.68, 0.99),
    "table_cards":    (0.38, 0.93, 0.62, 0.99),
    "table_chips_r":  (0.64, 0.56, 0.70, 0.80),
}
metrics["constraints"]["room_diff_film_v1"] = {}
for trial in ["K", "L3"]:
    t_v1 = np.asarray(Image.open(ROOT / f"out/work/call207/final_film/{trial}.on.v1.png").convert("RGB"), dtype=np.float32)
    diff = np.abs(t_v1 - m_v1_film).mean(axis=2)
    metrics["constraints"]["room_diff_film_v1"][trial] = {
        k: {"mean": round(float(diff[int(y0*H):int(y1*H), int(x0*W):int(x1*W)].mean()), 3),
            "max": round(float(diff[int(y0*H):int(y1*H), int(x0*W):int(x1*W)].max()), 1)}
        for k, (x0, y0, x1, y1) in room_boxes.items()
    }

m_off = np.asarray(Image.open(ROOT / "out/work/call207/lamp_off/main.off.v1.png").convert("RGB"), dtype=np.float32)
metrics["constraints"]["lamp_off_diff_rough_v1"] = {}
for trial in ["K", "L3"]:
    t_off = np.asarray(Image.open(ROOT / f"out/work/call207/lamp_off/{trial}.off.v1.png").convert("RGB"), dtype=np.float32)
    d = np.abs(t_off - m_off)
    metrics["constraints"]["lamp_off_diff_rough_v1"][trial] = {
        "mean": round(float(d.mean()), 6),
        "max": round(float(d.max()), 1),
        "nonzero_pct": round(float((d > 0).mean() * 100.0), 4),
    }

# Verify smoke uSoft matches 72 deg / 0.55 softness
cos72 = math.cos(math.radians(72.0))
soft72 = 0.5 * 0.55 * (1.0 - cos72)
l3_smoke = metrics["tiers"]["film"]["L3"]["smokeSoft"]
metrics["constraints"]["smoke_uSoft_check"] = {
    "measured": l3_smoke,
    "expected_cos72": round(cos72, 6),
    "expected_soft72": round(soft72, 6),
    "matches_72_055": bool(l3_smoke and abs(l3_smoke[2] - cos72) < 1e-5 and abs(l3_smoke[3] - soft72) < 1e-5),
}

(OUT / "metrics.json").write_text(json.dumps(metrics, indent=2) + "\n")
print("Wrote", OUT / "metrics.json")

print("\n=== MAX |dL*| OF L3 VS K (ALL HEAD BOXES) ===")
for tier in ["film", "rough"]:
    d = metrics["maxDeltaLvsK"][tier]
    print(f"  {tier}: max |dL*| = {d['maxAbsDeltaL']} (at {d['at']}); min eye vs main = {d['eyeMinDeltaVsMain']:+.1f} L* (at {d['eyeMinAt']})")

print("\n=== SUIT CHESTS (L* / C* / h) ===")
for tier in ["film", "rough"]:
    print(f"  {tier}:")
    for trial in ["main", "K", "L3"]:
        s = metrics["tiers"][tier][trial]["suits"]
        print(f"    {trial:4s}: " + ", ".join(f"{m}={v['L']}/{v['C']}/{v['h']}" for m, v in s.items()))

print("\n=== CATCHLIGHTS (film & rough) ===")
for tier in ["film", "rough"]:
    for trial in ["main", "K", "L3"]:
        print(f"  {tier} {trial:4s}:", metrics["tiers"][tier][trial]["catchlights"])

print("\n=== CONSTRAINTS ===")
print("  smoke_uSoft_check:", metrics["constraints"]["smoke_uSoft_check"])
print("  lamp_off_diff_rough_v1:", metrics["constraints"]["lamp_off_diff_rough_v1"])
print("  room_diff_film_v1 L3:", metrics["constraints"]["room_diff_film_v1"]["L3"])
