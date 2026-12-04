#!/usr/bin/env python3
"""
Generate M139 uniform-scale (sx == sy) comparison sheets and Lab/sRGB + M161 + ?lamp=0 metrics
for Pass 5 room architecture & right-wall props polish on agent/room-unit:
  - Wall phone housing, metallic cradle/hooks, dial/keypad face & coiled handset cord shading
  - Back door walnut frame trim/bevel, mitered casing, threshold & beaded curtain top rail/hardware
  - Baseboard molding along back/side walls & ceiling plaster/beam patina

Outputs under pipeline/look/bench/room_props_pass5/:
  - room_props_pass5_details.jpg     (4-row detail crop sheet with M139 metadata)
  - v2_v1_overview_and_lamp0.jpg     (3-row V2/V1 + ?lamp=0 overview sheet with M139 metadata)
  - metrics.json                     (clean-commit provenance, M161 check, V1/V3 invariance, ?lamp=0 proof)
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
P4_DIR = REPO_ROOT / "pipeline" / "look" / "bench" / "room_props_pass4"
TMP_REFS = Path("/tmp/refs")
REF_DIR = REPO_ROOT / "references" / "approved"

V1_REF_NAME = "VR Poker - R4 V1 - 2720x1530.png"
V2_REF_NAME = "VR Poker - R4 V2 - 2720x1530.png"


def open_ref(tmp_name: str, approved_name: str) -> Image.Image:
    tmp_path = TMP_REFS / tmp_name
    src = tmp_path if tmp_path.exists() else (REF_DIR / approved_name)
    return Image.open(src).convert("RGB")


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
    return np.stack(
        [116.0 * f[..., 1] - 16.0, 500.0 * (f[..., 0] - f[..., 1]), 200.0 * (f[..., 1] - f[..., 2])],
        axis=-1,
    )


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
    """Verify M161 lamp outer dome & dartboard geometry/materials remain unchanged vs 11aab654."""
    lamp_diff = np.abs(
        after_v1[5:170, 1360:1620].astype(np.float64) - baseline_11aab654_v1[5:170, 1360:1620].astype(np.float64)
    )
    board_diff = np.abs(
        after_v1[250:440, 1195:1285].astype(np.float64) - baseline_11aab654_v1[250:440, 1195:1285].astype(np.float64)
    )
    return {
        "lamp_dome_mean_abs_diff_rgb": round(float(np.mean(lamp_diff)), 3),
        "lamp_dome_max_abs_diff_rgb": round(float(np.max(lamp_diff)), 1),
        "dartboard_right_half_mean_abs_diff_rgb": round(float(np.mean(board_diff)), 3),
        "dartboard_right_half_max_abs_diff_rgb": round(float(np.max(board_diff)), 1),
    }


def main() -> None:
    # 1. Verify clean-commit records across baseline, Pass 4 before, and Pass 5 after stills
    record_paths = [
        P1_DIR / "before_v1_film.png.record.json",
        P4_DIR / "after_v1_film.png.record.json",
        P4_DIR / "after_v3_film.png.record.json",
        BENCH_DIR / "before_v2_film.png.record.json",
        BENCH_DIR / "before_right_wall_film.png.record.json",
        BENCH_DIR / "after_v1_film.png.record.json",
        BENCH_DIR / "after_v2_film.png.record.json",
        BENCH_DIR / "after_v2_lamp0_film.png.record.json",
        BENCH_DIR / "after_v3_film.png.record.json",
        BENCH_DIR / "after_right_wall_film.png.record.json",
        BENCH_DIR / "after_right_wall_lamp0_film.png.record.json",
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
        if rec_path.name == "after_v2_film.png.record.json" and rec_path.parent == BENCH_DIR:
            after_commit = commit
        if not clean:
            all_clean = False

    # 2. Load images (references read from read-only /tmp/refs copies)
    v1_ref = open_ref("r4_v1.png", V1_REF_NAME)
    v2_ref = open_ref("r4_v2.png", V2_REF_NAME)
    v1_11aab = Image.open(P1_DIR / "before_v1_film.png").convert("RGB")
    v1_before = Image.open(P4_DIR / "after_v1_film.png").convert("RGB")
    v3_before = Image.open(P4_DIR / "after_v3_film.png").convert("RGB")
    v2_before = Image.open(BENCH_DIR / "before_v2_film.png").convert("RGB")
    rw_before = Image.open(BENCH_DIR / "before_right_wall_film.png").convert("RGB")
    v1_after = Image.open(BENCH_DIR / "after_v1_film.png").convert("RGB")
    v2_after = Image.open(BENCH_DIR / "after_v2_film.png").convert("RGB")
    v2_lamp0 = Image.open(BENCH_DIR / "after_v2_lamp0_film.png").convert("RGB")
    v3_after = Image.open(BENCH_DIR / "after_v3_film.png").convert("RGB")
    rw_after = Image.open(BENCH_DIR / "after_right_wall_film.png").convert("RGB")
    rw_lamp0 = Image.open(BENCH_DIR / "after_right_wall_lamp0_film.png").convert("RGB")

    arr_v1_11aab = np.array(v1_11aab)
    arr_v1_before = np.array(v1_before)
    arr_v3_before = np.array(v3_before)
    arr_v1_after = np.array(v1_after)
    arr_v2_after = np.array(v2_after)
    arr_v2_lamp0 = np.array(v2_lamp0)
    arr_v3_after = np.array(v3_after)
    arr_rw_after = np.array(rw_after)
    arr_rw_lamp0 = np.array(rw_lamp0)

    # 3. M161 invariant check vs 11aab654
    m161 = check_m161_lamp_and_dartboard(arr_v1_after, arr_v1_11aab)

    # 4. V1 upper wall & V3 floorboards/left-wall invariance vs Pass 4 (f4ca2338)
    v1_wall_box = (2040, 120, 2480, 420)
    v3_floor_box = (200, 1300, 900, 1500)
    v3_left_wall_box = (80, 150, 900, 700)
    v1_wall_before = region_stats(arr_v1_before, v1_wall_box)
    v1_wall_after = region_stats(arr_v1_after, v1_wall_box)
    v1_wall_dL = round(v1_wall_after["mean_lab"][0] - v1_wall_before["mean_lab"][0], 3)

    v3_floor_diff = float(
        np.mean(
            np.abs(
                arr_v3_after[v3_floor_box[1]:v3_floor_box[3], v3_floor_box[0]:v3_floor_box[2]].astype(np.float64)
                - arr_v3_before[v3_floor_box[1]:v3_floor_box[3], v3_floor_box[0]:v3_floor_box[2]].astype(np.float64)
            )
        )
    )
    v3_left_wall_diff = float(
        np.mean(
            np.abs(
                arr_v3_after[v3_left_wall_box[1]:v3_left_wall_box[3], v3_left_wall_box[0]:v3_left_wall_box[2]].astype(np.float64)
                - arr_v3_before[v3_left_wall_box[1]:v3_left_wall_box[3], v3_left_wall_box[0]:v3_left_wall_box[2]].astype(np.float64)
            )
        )
    )

    invariance_metrics = {
        "v1_upper_wall": {
            "box": list(v1_wall_box),
            "before_pass4": v1_wall_before,
            "after_pass5": v1_wall_after,
            "delta_L": v1_wall_dL,
            "pass_within_1L": abs(v1_wall_dL) <= 1.0,
        },
        "v3_floorboards_mean_abs_diff_rgb_vs_pass4": round(v3_floor_diff, 3),
        "v3_left_wall_mean_abs_diff_rgb_vs_pass4": round(v3_left_wall_diff, 3),
    }

    # 5. ?lamp=0 lamp-out proof metrics (V2 2720x1530 + Right-Wall close-up 1920x1080)
    rw_boxes = {
        "phone_keypad_and_label": (1185, 415, 1300, 610),
        "phone_housing_and_cradle": (1065, 385, 1185, 640),
        "door_walnut_lintel": (120, 0, 960, 105),
        "beads_top_rail": (110, 75, 875, 125),
    }
    lamp_out_rw = {}
    for name, box in rw_boxes.items():
        on_s = region_stats(arr_rw_after, box)
        off_s = region_stats(arr_rw_lamp0, box)
        l_on = on_s["mean_lab"][0]
        l_off = off_s["mean_lab"][0]
        lamp_out_rw[name] = {
            "box": list(box),
            "lamp_on": on_s,
            "lamp_off": off_s,
            "L_drop": round(l_on - l_off, 2),
            "L_ratio_off_over_on": round(l_off / max(l_on, 1e-4), 3),
        }

    v2_boxes = {
        "v2_phone_face": (555, 125, 745, 315),
        "v2_right_baseboard": (2150, 960, 2600, 1080),
        "v2_pink_neon_door": (10, 40, 420, 420),
    }
    lamp_out_v2 = {}
    for name, box in v2_boxes.items():
        on_s = region_stats(arr_v2_after, box)
        off_s = region_stats(arr_v2_lamp0, box)
        l_on = on_s["mean_lab"][0]
        l_off = off_s["mean_lab"][0]
        lamp_out_v2[name] = {
            "box": list(box),
            "lamp_on": on_s,
            "lamp_off": off_s,
            "L_drop": round(l_on - l_off, 2),
            "L_ratio_off_over_on": round(l_off / max(l_on, 1e-4), 3),
        }

    metrics_out = {
        "after_commit": after_commit,
        "all_records_clean": all_clean,
        "records": records,
        "m161_invariants": m161,
        "m161_lamp_pass": m161["lamp_dome_mean_abs_diff_rgb"] < 1.0,
        "invariance_metrics": invariance_metrics,
        "lamp_out_proof_right_wall": lamp_out_rw,
        "lamp_out_proof_v2": lamp_out_v2,
        "lamp_out_pass": (
            lamp_out_rw["phone_keypad_and_label"]["L_ratio_off_over_on"] < 0.45
            and lamp_out_rw["door_walnut_lintel"]["L_ratio_off_over_on"] < 0.45
            and lamp_out_v2["v2_right_baseboard"]["L_ratio_off_over_on"] < 0.35
            and lamp_out_v2["v2_pink_neon_door"]["lamp_off"]["mean_rgb"][0] > 140.0
        ),
    }
    (BENCH_DIR / "metrics.json").write_text(json.dumps(metrics_out, indent=2) + "\n")

    f_title = load_font(24, bold=True)
    f_sub = load_font(19, bold=True)
    f_meta = load_font(13, bold=False)

    # 6. Sheet 1: 4-row Pass 5 detail comparison (Phone, Door/Rail, Baseboard, V1 Back-Right)
    pad = 16
    cell_w, cell_h = 600, 360
    header_h = 54
    row_label_h = 32
    meta_h = 38

    rows_spec = [
        {
            "label": "Wall Phone (Matte Housing, Recessed Metallic Cradle/Hooks, Keypad & Coiled Cord)",
            "tiles": [
                (v1_ref.crop((1840, 285, 2115, 635)), V1_REF_NAME, (1840, 285, 2115, 635), True),
                (rw_before.crop((980, 320, 1400, 1020)), "Before (ca8751cb / Pass 4) — Right-Wall Close-Up", (980, 320, 1400, 1020), False),
                (rw_after.crop((980, 320, 1400, 1020)), f"After ({after_commit} / Pass 5) — Right-Wall Close-Up", (980, 320, 1400, 1020), False),
            ],
        },
        {
            "label": "Back Door Walnut Frame Trim/Bevel & Beaded Curtain Top Rail/Hardware",
            "tiles": [
                (v1_ref.crop((1520, 120, 2140, 560)), V1_REF_NAME, (1520, 120, 2140, 560), True),
                (rw_before.crop((0, 0, 1020, 420)), "Before (ca8751cb / Pass 4) — Right-Wall Close-Up", (0, 0, 1020, 420), False),
                (rw_after.crop((0, 0, 1020, 420)), f"After ({after_commit} / Pass 5) — Right-Wall Close-Up", (0, 0, 1020, 420), False),
            ],
        },
        {
            "label": "Right-Wall Baseboard Molding & Floor Junction (Walnut Ogee Cap, Shoe & Seams)",
            "tiles": [
                (v2_ref.crop((1150, 200, 2720, 860)), V2_REF_NAME, (1150, 200, 2720, 860), True),
                (v2_before.crop((1350, 740, 2720, 1260)), "Before (ca8751cb / Pass 4) — V2 Film Still", (1350, 740, 2720, 1260), False),
                (v2_after.crop((1350, 740, 2720, 1260)), f"After ({after_commit} / Pass 5) — V2 Film Still", (1350, 740, 2720, 1260), False),
            ],
        },
        {
            "label": "V1 Back-Right Architecture (Door Casing, Bead Rail, Wall Phone & Upper Wall/Ceiling)",
            "tiles": [
                (v1_ref.crop((1520, 80, 2450, 800)), V1_REF_NAME, (1520, 80, 2450, 800), True),
                (v1_before.crop((1520, 80, 2450, 800)), "Before (f4ca2338 / Pass 4) — V1 Film Still", (1520, 80, 2450, 800), False),
                (v1_after.crop((1520, 80, 2450, 800)), f"After ({after_commit} / Pass 5) — V1 Film Still", (1520, 80, 2450, 800), False),
            ],
        },
    ]

    sheet1_w = pad + 3 * (cell_w + pad)
    sheet1_h = header_h + len(rows_spec) * (row_label_h + cell_h + meta_h + pad) + pad
    sheet1 = Image.new("RGB", (sheet1_w, sheet1_h), (20, 20, 22))
    draw1 = ImageDraw.Draw(sheet1)

    for ci, title in enumerate([
        "Approved Reference (M139 Uniform Scale)",
        "Before (Pass 4 / ca8751cb)",
        f"After (Pass 5 / {after_commit})",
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
            draw1.rectangle(
                [x, y + cell_h, x + cell_w, y + cell_h + meta_h],
                fill=(28, 30, 36) if is_ref else (24, 25, 28),
            )
            line1 = label_name
            line2 = f"crop=({x0}, {y0}, {x1}, {y1}) | scale={scale:.3f}x, sx==sy"
            draw1.text((x + 8, y + cell_h + 3), line1, fill=(195, 215, 235) if is_ref else (185, 185, 190), font=f_meta)
            draw1.text((x + 8, y + cell_h + 20), line2, fill=(175, 205, 185) if is_ref else (150, 155, 160), font=f_meta)

    sheet1.save(BENCH_DIR / "room_props_pass5_details.jpg", quality=92)

    # 7. Sheet 2: V2/V1 full-frame overview + ?lamp=0 zero-emissive proof (uniform scale sx == sy + M139 metadata)
    tile_w, tile_h = 800, 450
    meta2_h = 26
    sheet2_w = pad + 3 * (tile_w + pad)
    sheet2_h = header_h + 3 * (row_label_h + tile_h + meta2_h + pad) + pad
    sheet2 = Image.new("RGB", (sheet2_w, sheet2_h), (20, 20, 22))
    draw2 = ImageDraw.Draw(sheet2)

    for ci, title in enumerate([
        "Approved Reference (M139 Uniform Scale)",
        "Before (Pass 4 / ca8751cb)",
        f"After (Pass 5 / {after_commit})",
    ]):
        x = pad + ci * (tile_w + pad)
        draw2.text((x + 8, 14), title, fill=(235, 235, 235), font=f_title)

    overview_rows = [
        (
            "V2 (Right Wall / Wall Phone / Back Door Frame / Baseboard Molding)",
            [
                (v2_ref, V2_REF_NAME, True),
                (v2_before, "Before V2 (ca8751cb / Pass 4)", False),
                (v2_after, f"After V2 ({after_commit} / Pass 5)", False),
            ],
        ),
        (
            "V1 (Full Room Context / Back Door & Phone / Lamp Dome M161 Invariant)",
            [
                (v1_ref, V1_REF_NAME, True),
                (v1_before, "Before V1 (f4ca2338 / Pass 4)", False),
                (v1_after, f"After V1 ({after_commit} / Pass 5)", False),
            ],
        ),
        (
            "Lamp-Out Proof (?lamp=0): V2 Lit vs V2 Lamp-Out vs Right-Wall Lamp-Out (Pink Neon Lit, Props Dark)",
            [
                (v2_after, f"V2 lamp=1 ({after_commit})", False),
                (v2_lamp0, f"V2 ?lamp=0 ({after_commit}) — Neon Lit, Room Dark", False),
                (rw_lamp0, f"Right-Wall ?lamp=0 ({after_commit}) — Zero Emissive", False),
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

    sheet2.save(BENCH_DIR / "v2_v1_overview_and_lamp0.jpg", quality=92)
    print(json.dumps(metrics_out, indent=2))


if __name__ == "__main__":
    main()
