#!/usr/bin/env python3
"""
Generate uniform-scale (sx == sy) comparison sheets and Lab/sRGB + lamp-out metrics
for the left-wall room props polish (bottle shelf & 6 labels, rainbow-trout calendar,
brushed-chrome vintage radio) on agent/room-unit.

Outputs under pipeline/look/bench/room_props_left_wall/:
  - room_props_left_wall_comparison.jpg  (4-row detail crop sheet with M139 metadata)
  - v1_v3_overview_and_lamp0.jpg         (3-row V1/V3 + ?lamp=0 overview sheet with M139 metadata)
  - metrics.json                         (clean-commit provenance, M161 check, lamp-out proof, radio/props metrics)
"""
from __future__ import annotations

import json
import os
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

BENCH_DIR = Path(__file__).resolve().parent
REPO_ROOT = BENCH_DIR.parents[3]
P1_DIR = REPO_ROOT / "pipeline" / "look" / "bench" / "room_faults_003_009"
P2_DIR = REPO_ROOT / "pipeline" / "look" / "bench" / "room_faults_003_009_p2"
REF_DIR = REPO_ROOT / "references" / "approved"

V1_REF_NAME = "VR Poker - R4 V1 - 2720x1530.png"
V3_REF_NAME = "VR Poker - R4 V3 - 2720x1530.png"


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
    rgb = np.mean(patch, axis=0)
    med = np.median(patch, axis=0)
    lab = np.mean(srgb_to_lab(patch), axis=0)
    return {
        "mean_rgb": [round(float(v), 1) for v in rgb],
        "median_rgb": [round(float(v), 1) for v in med],
        "mean_lab": [round(float(v), 2) for v in lab],
    }


def uniform_fit(im: Image.Image, max_w: int, max_h: int) -> tuple[Image.Image, float]:
    """Resize with strict uniform scale (sx == sy) fitting inside (max_w, max_h). Returns (image, scale)."""
    w, h = im.size
    scale = min(max_w / w, max_h / h)
    nw = max(1, int(round(w * scale)))
    nh = max(1, int(round(h * scale)))
    sx = nw / w
    sy = nh / h
    assert abs(sx - sy) < 0.01, f"Non-uniform scale detected: sx={sx:.4f}, sy={sy:.4f}"
    return im.resize((nw, nh), Image.Resampling.LANCZOS), scale


def load_font(size: int, bold: bool = True) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    candidates = (
        (
            "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
            "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
        )
        if bold
        else (
            "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf",
            "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
            "/usr/share/fonts/truetype/liberation/LiberationMono-Regular.ttf",
        )
    )
    for path in candidates:
        if os.path.exists(path):
            return ImageFont.truetype(path, size)
    return ImageFont.load_default()


def check_m161_lamp_and_dartboard(after_v1: np.ndarray, baseline_11aab654_v1: np.ndarray) -> dict:
    """Verify M161 lamp shade & dartboard geometry/materials remain unchanged vs 11aab654."""
    lamp_diff = np.abs(after_v1[5:170, 1360:1620].astype(np.float64) - baseline_11aab654_v1[5:170, 1360:1620].astype(np.float64))
    board_diff = np.abs(after_v1[250:440, 1195:1285].astype(np.float64) - baseline_11aab654_v1[250:440, 1195:1285].astype(np.float64))
    return {
        "lamp_dome_mean_abs_diff_rgb": round(float(np.mean(lamp_diff)), 3),
        "lamp_dome_max_abs_diff_rgb": round(float(np.max(lamp_diff)), 1),
        "dartboard_right_half_mean_abs_diff_rgb": round(float(np.mean(board_diff)), 3),
        "dartboard_right_half_max_abs_diff_rgb": round(float(np.max(board_diff)), 1),
    }


def main() -> None:
    # 1. Verify clean-commit records across all before and after stills
    record_paths = [
        P1_DIR / "before_v1_film.png.record.json",
        P2_DIR / "after_v1_film.png.record.json",
        P2_DIR / "after_v3_film.png.record.json",
        BENCH_DIR / "before_left_wall_film.png.record.json",
        BENCH_DIR / "after_v1_film.png.record.json",
        BENCH_DIR / "after_v3_film.png.record.json",
        BENCH_DIR / "after_v1_lamp0_film.png.record.json",
        BENCH_DIR / "after_left_wall_film.png.record.json",
        BENCH_DIR / "after_left_wall_lamp0_film.png.record.json",
    ]
    records = {}
    all_clean = True
    after_commit = "unknown"
    for rec_path in record_paths:
        rel_key = f"{rec_path.parent.name}/{rec_path.name}"
        data = json.loads(rec_path.read_text())
        commit = str(data.get("commit", data.get("code", "")))
        clean = bool(commit) and ("+changes" not in commit)
        records[rel_key] = {"commit": commit, "clean": clean}
        if rec_path.name == "after_v1_film.png.record.json" and rec_path.parent == BENCH_DIR:
            after_commit = commit
        if not clean:
            all_clean = False

    # 2. Load images
    v1_ref = Image.open(REF_DIR / V1_REF_NAME).convert("RGB")
    v3_ref = Image.open(REF_DIR / V3_REF_NAME).convert("RGB")
    v1_11aab = Image.open(P1_DIR / "before_v1_film.png").convert("RGB")
    v1_before = Image.open(P2_DIR / "after_v1_film.png").convert("RGB")
    v3_before = Image.open(P2_DIR / "after_v3_film.png").convert("RGB")
    v1_after = Image.open(BENCH_DIR / "after_v1_film.png").convert("RGB")
    v3_after = Image.open(BENCH_DIR / "after_v3_film.png").convert("RGB")
    v1_lamp0 = Image.open(BENCH_DIR / "after_v1_lamp0_film.png").convert("RGB")
    lw_before = Image.open(BENCH_DIR / "before_left_wall_film.png").convert("RGB")
    lw_after = Image.open(BENCH_DIR / "after_left_wall_film.png").convert("RGB")
    lw_lamp0 = Image.open(BENCH_DIR / "after_left_wall_lamp0_film.png").convert("RGB")

    arr_v1_11aab = np.array(v1_11aab)
    arr_v1_before = np.array(v1_before)
    arr_v1_after = np.array(v1_after)
    arr_v1_lamp0 = np.array(v1_lamp0)
    arr_lw_after = np.array(lw_after)
    arr_lw_lamp0 = np.array(lw_lamp0)

    # 3. Compute M161 invariant check vs 11aab654
    m161 = check_m161_lamp_and_dartboard(arr_v1_after, arr_v1_11aab)

    # 4. Compute ?lamp=0 lamp-out proof metrics (1920x1080 left-wall close-up + 2720x1530 V1)
    # Left-wall close-up boxes (1920x1080):
    lw_boxes = {
        "bottle_labels_band": (660, 290, 1280, 405),
        "calendar_sheet_bottom": (745, 765, 995, 975),
        "calendar_trout_top": (745, 575, 995, 750),
        "radio_face_closeup": (1435, 910, 1680, 1075),
    }
    lamp_out_left_wall = {}
    for name, box in lw_boxes.items():
        on_s = region_stats(arr_lw_after, box)
        off_s = region_stats(arr_lw_lamp0, box)
        l_on = on_s["mean_lab"][0]
        l_off = off_s["mean_lab"][0]
        lamp_out_left_wall[name] = {
            "box": list(box),
            "lamp_on": on_s,
            "lamp_off": off_s,
            "L_drop": round(l_on - l_off, 2),
            "L_ratio_off_over_on": round(l_off / max(l_on, 1e-4), 3),
        }

    # V1 boxes (2720x1530): radio dial/grille + pink neon behind door
    v1_boxes = {
        "v1_radio_front": (660, 665, 845, 755),
        "v1_radio_dial": (770, 675, 835, 705),
        "v1_pink_neon_door": (1620, 300, 1790, 440),
    }
    lamp_out_v1 = {}
    for name, box in v1_boxes.items():
        on_s = region_stats(arr_v1_after, box)
        off_s = region_stats(arr_v1_lamp0, box)
        l_on = on_s["mean_lab"][0]
        l_off = off_s["mean_lab"][0]
        lamp_out_v1[name] = {
            "box": list(box),
            "lamp_on": on_s,
            "lamp_off": off_s,
            "L_drop": round(l_on - l_off, 2),
            "L_ratio_off_over_on": round(l_off / max(l_on, 1e-4), 3),
        }

    # Radio contrast improvement (before 881974a6 vs after): std-dev of luminance across radio front
    radio_box = (660, 665, 845, 755)
    radio_before_std = float(np.std(srgb_to_lab(arr_v1_before[radio_box[1]:radio_box[3], radio_box[0]:radio_box[2]].reshape(-1, 3))[:, 0]))
    radio_after_std = float(np.std(srgb_to_lab(arr_v1_after[radio_box[1]:radio_box[3], radio_box[0]:radio_box[2]].reshape(-1, 3))[:, 0]))

    metrics_out = {
        "after_commit": after_commit,
        "all_records_clean": all_clean,
        "records": records,
        "m161_invariants": m161,
        "radio_front_L_std_before_881974a6": round(radio_before_std, 2),
        "radio_front_L_std_after": round(radio_after_std, 2),
        "lamp_out_proof_left_wall": lamp_out_left_wall,
        "lamp_out_proof_v1": lamp_out_v1,
        "lamp_out_pass": (
            lamp_out_left_wall["bottle_labels_band"]["L_ratio_off_over_on"] < 0.55
            and lamp_out_left_wall["calendar_sheet_bottom"]["L_ratio_off_over_on"] < 0.50
            and lamp_out_v1["v1_radio_front"]["L_ratio_off_over_on"] < 0.25
            and lamp_out_v1["v1_pink_neon_door"]["lamp_off"]["mean_rgb"][0] > 140.0
        ),
    }
    (BENCH_DIR / "metrics.json").write_text(json.dumps(metrics_out, indent=2) + "\n")

    f_title = load_font(24, bold=True)
    f_sub = load_font(19, bold=True)
    f_meta = load_font(13, bold=False)

    # 5. Sheet 1: 4-row detail comparison (Bottle Shelf, Calendar, Radio, Lamp-Out Proof)
    pad = 16
    cell_w, cell_h = 600, 360
    header_h = 54
    row_label_h = 32
    meta_h = 38

    rows_spec = [
        {
            "label": "Bottle Shelf & 6 Liquor Bottles (Tinted Glass + Illustrated Parchment Labels)",
            "tiles": [
                (v3_ref.crop((780, 0, 1700, 440)), V3_REF_NAME, (780, 0, 1700, 440), True),
                (lw_before.crop((570, 120, 1390, 560)), "Before (8c7ef88e / 881974a6) — Left-Wall Close-Up", (570, 120, 1390, 560), False),
                (lw_after.crop((570, 120, 1390, 560)), f"After ({after_commit}) — Left-Wall Close-Up", (570, 120, 1390, 560), False),
            ],
        },
        {
            "label": "Wall Calendar (Rainbow Trout Illustration + Off-White October Month Grid)",
            "tiles": [
                (v1_ref.crop((15, 390, 290, 820)), V1_REF_NAME, (15, 390, 290, 820), True),
                (lw_before.crop((685, 535, 1055, 1020)), "Before (8c7ef88e / 881974a6) — Left-Wall Close-Up", (685, 535, 1055, 1020), False),
                (lw_after.crop((685, 535, 1055, 1020)), f"After ({after_commit}) — Left-Wall Close-Up", (685, 535, 1055, 1020), False),
            ],
        },
        {
            "label": "Vintage Radio on Kegs/Crates (Brushed Chrome Grille, Dark Dial Band, Cabinet Accents)",
            "tiles": [
                (v1_ref.crop((680, 560, 920, 790)), V1_REF_NAME, (680, 560, 920, 790), True),
                (v1_before.crop((630, 590, 870, 820)), "Before (881974a6) — V1 Film Still", (630, 590, 870, 820), False),
                (v1_after.crop((630, 590, 870, 820)), f"After ({after_commit}) — V1 Film Still", (630, 590, 870, 820), False),
            ],
        },
        {
            "label": "Lamp-Out Proof (?lamp=0): Zero Emissive Glow on Bottles, Calendar & Radio (Pink Neon Stays Lit)",
            "tiles": [
                (v1_lamp0, f"V1 ?lamp=0 ({after_commit}) — Pink Neon Lit, Room Dark", (0, 0, 2720, 1530), False),
                (lw_after, f"Left-Wall lamp=1 ({after_commit}) — Lit Reference", (0, 0, 1920, 1080), False),
                (lw_lamp0, f"Left-Wall ?lamp=0 ({after_commit}) — Zero Emissive", (0, 0, 1920, 1080), False),
            ],
        },
    ]

    sheet1_w = pad + 3 * (cell_w + pad)
    sheet1_h = header_h + len(rows_spec) * (row_label_h + cell_h + meta_h + pad) + pad
    sheet1 = Image.new("RGB", (sheet1_w, sheet1_h), (20, 20, 22))
    draw1 = ImageDraw.Draw(sheet1)

    for ci, title in enumerate([
        "Approved Reference (M139 Uniform Scale)",
        "Before (881974a6 / 8c7ef88e)",
        f"After ({after_commit})",
    ]):
        x = pad + ci * (cell_w + pad)
        draw1.text((x + 8, 14), title, fill=(235, 235, 235), font=f_title)

    for ri, row in enumerate(rows_spec):
        y_top = header_h + ri * (row_label_h + cell_h + meta_h + pad)
        draw1.text((pad + 8, y_top + 4), row["label"], fill=(225, 210, 170), font=f_sub)
        for ci, (crop_im, label_name, box, is_ref) in enumerate(row["tiles"]):
            x = pad + ci * (cell_w + pad)
            y = y_top + row_label_h
            draw1.rectangle([x, y, x + cell_w, y + cell_h], fill=(30, 30, 34))
            fitted, scale = uniform_fit(crop_im, cell_w, cell_h)
            ox = x + (cell_w - fitted.width) // 2
            oy = y + (cell_h - fitted.height) // 2
            sheet1.paste(fitted, (ox, oy))
            x0, y0, x1, y1 = box
            draw1.rectangle([x, y + cell_h, x + cell_w, y + cell_h + meta_h], fill=(28, 30, 36) if is_ref else (24, 25, 28))
            line1 = label_name
            line2 = f"crop=({x0}, {y0}, {x1}, {y1}) | scale={scale:.3f}x, sx==sy"
            draw1.text((x + 8, y + cell_h + 3), line1, fill=(195, 215, 235) if is_ref else (185, 185, 190), font=f_meta)
            draw1.text((x + 8, y + cell_h + 20), line2, fill=(175, 205, 185) if is_ref else (150, 155, 160), font=f_meta)

    sheet1.save(BENCH_DIR / "room_props_left_wall_comparison.jpg", quality=92)

    # 6. Sheet 2: V1/V3 full-frame overview + ?lamp=0 proof (uniform scale sx == sy + M139 metadata)
    tile_w, tile_h = 800, 450
    meta2_h = 26
    sheet2_w = pad + 3 * (tile_w + pad)
    sheet2_h = header_h + 3 * (row_label_h + tile_h + meta2_h + pad) + pad
    sheet2 = Image.new("RGB", (sheet2_w, sheet2_h), (20, 20, 22))
    draw2 = ImageDraw.Draw(sheet2)

    for ci, title in enumerate([
        "Approved Reference (M139 Uniform Scale)",
        "Before (881974a6)",
        f"After ({after_commit})",
    ]):
        x = pad + ci * (tile_w + pad)
        draw2.text((x + 8, 14), title, fill=(235, 235, 235), font=f_title)

    overview_rows = [
        (
            "V1 (Table / Back Wall / Radio on Kegs)",
            [
                (v1_ref, V1_REF_NAME, True),
                (v1_before, "Before V1 (881974a6)", False),
                (v1_after, f"After V1 ({after_commit})", False),
            ],
        ),
        (
            "V3 (Left Wall / Kegs / Crates)",
            [
                (v3_ref, V3_REF_NAME, True),
                (v3_before, "Before V3 (881974a6)", False),
                (v3_after, f"After V3 ({after_commit})", False),
            ],
        ),
        (
            "Lamp-Out Proof (?lamp=0): V1 Lit vs V1 Lamp-Out vs Left-Wall Lamp-Out",
            [
                (v1_after, f"V1 lamp=1 ({after_commit})", False),
                (v1_lamp0, f"V1 ?lamp=0 ({after_commit}) — Pink Neon Lit", False),
                (lw_lamp0, f"Left-Wall ?lamp=0 ({after_commit}) — Zero Emissive", False),
            ],
        ),
    ]

    for ri, (label, tiles) in enumerate(overview_rows):
        y_top = header_h + ri * (row_label_h + tile_h + meta2_h + pad)
        draw2.text((pad + 8, y_top + 4), label, fill=(210, 200, 175), font=f_sub)
        for ci, (im, name, is_ref) in enumerate(tiles):
            x = pad + ci * (tile_w + pad)
            y = y_top + row_label_h
            fitted, scale = uniform_fit(im, tile_w, tile_h)
            sheet2.paste(fitted, (x, y))
            w0, h0 = im.size
            meta_text = f"{name} | crop=(0, 0, {w0}, {h0}) | scale={scale:.3f}x, sx==sy"
            draw2.rectangle([x, y + tile_h, x + tile_w, y + tile_h + meta2_h], fill=(28, 30, 36) if is_ref else (24, 25, 28))
            draw2.text((x + 8, y + tile_h + 5), meta_text, fill=(195, 215, 235) if is_ref else (175, 175, 180), font=f_meta)

    sheet2.save(BENCH_DIR / "v1_v3_overview_and_lamp0.jpg", quality=92)
    print(json.dumps(metrics_out, indent=2))


if __name__ == "__main__":
    main()
