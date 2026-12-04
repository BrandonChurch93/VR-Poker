#!/usr/bin/env python3
"""
Generate uniform-scale (sx == sy) before/after comparison sheets and Lab/sRGB
metrics for room faults room-004 through room-009 on agent/room-unit.
Also verifies clean-commit provenance (zero +changes) and M161 lamp/dartboard invariants.
"""
from __future__ import annotations

import glob
import json
import os
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

BENCH_DIR = Path(__file__).resolve().parent
REPO_ROOT = BENCH_DIR.parents[3]
REF_DIR = REPO_ROOT / "references" / "approved"

VIEWS = {
    "v1": {
        "ref": REF_DIR / "VR Poker - R4 V1 - 2720x1530.png",
        "before": BENCH_DIR / "before_v1_film.png",
        "after": BENCH_DIR / "after_v1_film.png",
        "label": "V1 (Table / Back Wall)",
    },
    "v2": {
        "ref": REF_DIR / "VR Poker - R4 V2 - 2720x1530.png",
        "before": BENCH_DIR / "before_v2_film.png",
        "after": BENCH_DIR / "after_v2_film.png",
        "label": "V2 (Right Wall / Phone / Keg)",
    },
    "v3": {
        "ref": REF_DIR / "VR Poker - R4 V3 - 2720x1530.png",
        "before": BENCH_DIR / "before_v3_film.png",
        "after": BENCH_DIR / "after_v3_film.png",
        "label": "V3 (Left Wall / Kegs / Crates)",
    },
}

# Region boxes [x0, y0, x1, y1] in 2720x1530 coordinates
V1_METRICS_BOXES = {
    "room-006_wall_above_board": (1080, 195, 1180, 240),
    "room-006_wall_right_of_door": (1920, 220, 2120, 340),
    "room-007_door_jamb_left": (1465, 420, 1485, 580),
    "room-007_door_jamb_right": (1838, 420, 1865, 580),
    "room-007_door_head": (1560, 185, 1780, 215),
    "room-008_phone_body": (2000, 385, 2060, 480),
    "room-008_phone_handset": (1955, 390, 1985, 480),
    "room-009_keg_steel_top": (920, 520, 1020, 560),
    "room-009_keg_yellow_band": (920, 580, 1020, 625),
    "room-005_fan_hub": (865, 95, 905, 130),
}

# Uniform-scale crop definitions in V1 (2720x1530) for the 6 fault rows
CROP_ROWS = [
    ("room-004  Lamp Pull Cord & Cone Handle", (1050, 90, 1310, 610)),
    ("room-005  Ceiling Fan Placement & Finish", (620, 0, 1120, 260)),
    ("room-006  Walls (Olive-Ochre Plaster & Peel)", (1880, 120, 2380, 620)),
    ("room-007  Door Frame (Dark Moulded Wood)", (1420, 130, 1920, 630)),
    ("room-008  Wall Phone (Dark Handset & Cord)", (1900, 330, 2160, 700)),
    ("room-009  Beer Kegs (Stainless + Yellow Band)", (820, 450, 1160, 960)),
]


def srgb_to_lab(rgb: np.ndarray) -> np.ndarray:
    c = rgb.astype(np.float64) / 255.0
    lin = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    M = np.array([
        [0.4124564, 0.3575761, 0.1804375],
        [0.2126729, 0.7151522, 0.0721750],
        [0.0193339, 0.1191920, 0.9503041],
    ])
    xyz = (lin @ M.T) / np.array([0.95047, 1.00000, 1.08883])
    eps = 216.0 / 24389.0
    kappa = 24389.0 / 27.0
    f = np.where(xyz > eps, np.cbrt(xyz), (kappa * xyz + 16.0) / 116.0)
    return np.stack([116.0 * f[..., 1] - 16.0, 500.0 * (f[..., 0] - f[..., 1]), 200.0 * (f[..., 1] - f[..., 2])], axis=-1)


def region_stats(arr: np.ndarray, box: tuple[int, int, int, int]) -> dict:
    x0, y0, x1, y1 = box
    patch = arr[y0:y1, x0:x1].reshape(-1, 3)
    rgb = np.median(patch, axis=0)
    lab = np.median(srgb_to_lab(patch), axis=0)
    return {
        "rgb": [round(float(v), 1) for v in rgb],
        "lab": [round(float(v), 2) for v in lab],
    }


def uniform_fit(im: Image.Image, max_w: int, max_h: int) -> Image.Image:
    """Resize with strict uniform scale (sx == sy) fitting inside (max_w, max_h)."""
    w, h = im.size
    scale = min(max_w / w, max_h / h)
    nw = max(1, int(round(w * scale)))
    nh = max(1, int(round(h * scale)))
    # Assert uniform scale within 1 pixel rounding
    sx = nw / w
    sy = nh / h
    assert abs(sx - sy) < 0.01, f"Non-uniform scale detected: sx={sx:.4f}, sy={sy:.4f}"
    return im.resize((nw, nh), Image.Resampling.LANCZOS)


def load_font(size: int) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    for path in (
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
    ):
        if os.path.exists(path):
            return ImageFont.truetype(path, size)
    return ImageFont.load_default()


def check_m161_lamp_and_dartboard(after_v1: np.ndarray, before_v1: np.ndarray) -> dict:
    """Verify M161 lamp shade & dartboard geometry/materials remain unchanged vs before_v1 (11aab654)."""
    # Lamp green outer dome (right half clear of pull cord: x=1360..1620, y=5..170)
    lamp_diff = np.abs(after_v1[5:170, 1360:1620].astype(np.float64) - before_v1[5:170, 1360:1620].astype(np.float64))
    # Right half of dartboard (clear of pull cord: x=1195..1285, y=250..440)
    board_diff = np.abs(after_v1[250:440, 1195:1285].astype(np.float64) - before_v1[250:440, 1195:1285].astype(np.float64))
    return {
        "lamp_dome_mean_abs_diff_rgb": round(float(np.mean(lamp_diff)), 3),
        "lamp_dome_max_abs_diff_rgb": round(float(np.max(lamp_diff)), 1),
        "dartboard_right_half_mean_abs_diff_rgb": round(float(np.mean(board_diff)), 3),
        "dartboard_right_half_max_abs_diff_rgb": round(float(np.max(board_diff)), 1),
    }


def main() -> None:
    # 1. Verify clean-commit records
    records = {}
    all_clean = True
    for rec_path in sorted(glob.glob(str(BENCH_DIR / "*.record.json"))):
        name = Path(rec_path).name
        data = json.load(open(rec_path))
        commit = str(data.get("commit", data.get("code", "")))
        clean = bool(commit) and ("+changes" not in commit)
        records[name] = {"commit": commit, "clean": clean}
        if not clean:
            all_clean = False

    # 2. Load images
    imgs = {}
    arrs = {}
    for k, spec in VIEWS.items():
        imgs[k] = {
            "ref": Image.open(spec["ref"]).convert("RGB"),
            "before": Image.open(spec["before"]).convert("RGB"),
            "after": Image.open(spec["after"]).convert("RGB"),
        }
        arrs[k] = {role: np.array(im) for role, im in imgs[k].items()}

    # 3. Compute V1 Lab/sRGB region metrics
    region_metrics = {}
    for name, box in V1_METRICS_BOXES.items():
        r = region_stats(arrs["v1"]["ref"], box)
        b = region_stats(arrs["v1"]["before"], box)
        a = region_stats(arrs["v1"]["after"], box)
        de_before = float(np.linalg.norm(np.array(b["lab"]) - np.array(r["lab"])))
        de_after = float(np.linalg.norm(np.array(a["lab"]) - np.array(r["lab"])))
        region_metrics[name] = {
            "box": list(box),
            "ref": r,
            "before": b,
            "after": a,
            "dE_before": round(de_before, 2),
            "dE_after": round(de_after, 2),
            "dE_improvement": round(de_before - de_after, 2),
        }

    m161_check = check_m161_lamp_and_dartboard(arrs["v1"]["after"], arrs["v1"]["before"])

    metrics_out = {
        "all_records_clean": all_clean,
        "records": records,
        "m161_invariants": m161_check,
        "v1_regions": region_metrics,
        "room_003_status": "deferred per kit/FAULTS.md ('read when smoke stands') and room-002 dartboard freeze",
    }
    (BENCH_DIR / "metrics.json").write_text(json.dumps(metrics_out, indent=2) + "\n")

    # 4. Build Sheet 1: V1/V2/V3 full-frame overview (uniform scale sx == sy)
    tile_w, tile_h = 800, 450  # exact 16:9 matching 2720x1530 (sx == sy == 800/2720)
    pad = 16
    header_h = 56
    row_label_h = 34
    cols = 3
    rows = 3
    sheet_w = pad + cols * (tile_w + pad)
    sheet_h = header_h + rows * (row_label_h + tile_h + pad) + pad
    sheet1 = Image.new("RGB", (sheet_w, sheet_h), (20, 20, 22))
    draw1 = ImageDraw.Draw(sheet1)
    f_title = load_font(26)
    f_sub = load_font(20)

    col_titles = ["Approved Reference (2720x1530)", "Before (b96e0386 / 11aab654)", "After (f926c6b9 — room-004..009)"]
    for ci, title in enumerate(col_titles):
        x = pad + ci * (tile_w + pad)
        draw1.text((x + 8, 14), title, fill=(235, 235, 235), font=f_title)

    for ri, k in enumerate(["v1", "v2", "v3"]):
        y_top = header_h + ri * (row_label_h + tile_h + pad)
        draw1.text((pad + 8, y_top + 4), VIEWS[k]["label"], fill=(210, 200, 175), font=f_sub)
        for ci, role in enumerate(["ref", "before", "after"]):
            x = pad + ci * (tile_w + pad)
            y = y_top + row_label_h
            fitted = uniform_fit(imgs[k][role], tile_w, tile_h)
            sheet1.paste(fitted, (x, y))

    sheet1.save(BENCH_DIR / "v1_v2_v3_overview_comparison.jpg", quality=92)

    # 5. Build Sheet 2: 6-row detail crop sheet for room-004..room-009 (uniform scale sx == sy)
    crop_cell_w, crop_cell_h = 460, 340
    header2_h = 54
    row2_label_h = 32
    sheet2_w = pad + 3 * (crop_cell_w + pad)
    sheet2_h = header2_h + len(CROP_ROWS) * (row2_label_h + crop_cell_h + pad) + pad
    sheet2 = Image.new("RGB", (sheet2_w, sheet2_h), (20, 20, 22))
    draw2 = ImageDraw.Draw(sheet2)

    for ci, title in enumerate(["Approved V1 Reference", "Before (b96e0386 / 11aab654)", "After (f926c6b9)"]):
        x = pad + ci * (crop_cell_w + pad)
        draw2.text((x + 8, 14), title, fill=(235, 235, 235), font=f_title)

    for ri, (label, box) in enumerate(CROP_ROWS):
        y_top = header2_h + ri * (row2_label_h + crop_cell_h + pad)
        draw2.text((pad + 8, y_top + 4), label, fill=(225, 210, 170), font=f_sub)
        for ci, role in enumerate(["ref", "before", "after"]):
            x = pad + ci * (crop_cell_w + pad)
            y = y_top + row2_label_h
            # Dark tile backdrop so uniform-scale crops are centered with zero distortion
            draw2.rectangle([x, y, x + crop_cell_w, y + crop_cell_h], fill=(30, 30, 34))
            crop = imgs["v1"][role].crop(box)
            fitted = uniform_fit(crop, crop_cell_w, crop_cell_h)
            ox = x + (crop_cell_w - fitted.width) // 2
            oy = y + (crop_cell_h - fitted.height) // 2
            sheet2.paste(fitted, (ox, oy))

    sheet2.save(BENCH_DIR / "room_faults_004_009_crops.jpg", quality=92)

    print(json.dumps(metrics_out, indent=2))


if __name__ == "__main__":
    main()
