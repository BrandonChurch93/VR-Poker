#!/usr/bin/env python3
"""
Generate M139 uniform-scale (sx == sy) comparison sheet and Lab/M161/?lamp=0 metrics
for Pass 7 on agent/room-unit:
  - Architectural vertical wall-to-wall corner AO (xLeft/xRight meeting zBack/zOutside)
  - Soft lower-wall scuff/age patina above baseboard molding (albedo-only, zero ?lamp=0 emission)
  - V1 upper-wall L* invariance (+/- 1.0 L* of Pass 4/5/6) and M161 lamp-dome invariance (< 1.0 RGB)

Outputs under pipeline/look/bench/room_props_pass7/:
  - pass6_vs_pass7_vs_refs.jpg   (M139 uniform-scale sheet: Pass 6 vs Pass 7 vs V2/V3/V1 refs + ?lamp=0)
  - metrics.json                 (clean-commit provenance, M161, V1 L*, V2 corner AO & lower patina, ?lamp=0)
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
P5_DIR = REPO_ROOT / "pipeline" / "look" / "bench" / "room_props_pass5"
P6_DIR = REPO_ROOT / "pipeline" / "look" / "bench" / "room_props_pass6"
REF_DIR = REPO_ROOT / "references" / "approved"

V1_REF_NAME = "VR Poker - R4 V1 - 2720x1530.png"
V2_REF_NAME = "VR Poker - R4 V2 - 2720x1530.png"
V3_REF_NAME = "VR Poker - R4 V3 - 2720x1530.png"


def open_ref_readonly(approved_name: str) -> Image.Image:
    # Strictly read-only access to references/approved/.
    with Image.open(REF_DIR / approved_name) as im:
        return im.convert("RGB")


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


def wall_tonal_stats(arr: np.ndarray, box: tuple[int, int, int, int]) -> dict:
    x0, y0, x1, y1 = box
    patch = arr[y0:y1, x0:x1].reshape(-1, 3)
    lab = srgb_to_lab(patch)
    L = lab[:, 0]
    p2, p5, p25, p50, p75, p95 = np.percentile(L, [2, 5, 25, 50, 75, 95])
    dark5 = lab[L <= p5]
    return {
        "mean_lab": [round(float(v), 2) for v in np.mean(lab, axis=0)],
        "std_L": round(float(np.std(L)), 2),
        "p2_p5_p25_p50_p75_p95_L": [round(float(v), 2) for v in (p2, p5, p25, p50, p75, p95)],
        "peel_contrast_p50_minus_p2_L": round(float(p50 - p2), 2),
        "dark5_mean_lab": [round(float(v), 2) for v in np.mean(dark5, axis=0)],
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


def make_3col_sheet(
    out_path: Path,
    col_headers: tuple[str, str, str],
    rows: list[tuple[str, list[tuple[Image.Image, tuple[int, int, int, int], str]]]],
    tile_w: int = 800,
    tile_h: int = 450,
) -> None:
    pad = 16
    hdr_h = 44
    row_hdr_h = 34
    cap_h = 26
    total_w = pad * 4 + tile_w * 3
    total_h = pad + hdr_h + len(rows) * (row_hdr_h + tile_h + cap_h + pad) + pad

    canvas = Image.new("RGB", (total_w, total_h), (18, 18, 20))
    draw = ImageDraw.Draw(canvas)
    f_col = load_font(20, bold=True)
    f_row = load_font(17, bold=True)
    f_cap = load_font(13, bold=False)

    for ci, ch in enumerate(col_headers):
        cx = pad + ci * (tile_w + pad)
        draw.text((cx + 4, pad + 6), ch, fill=(235, 232, 224), font=f_col)

    y = pad + hdr_h
    for row_title, cells in rows:
        draw.rectangle([pad, y, total_w - pad, y + row_hdr_h - 4], fill=(32, 32, 36))
        draw.text((pad + 10, y + 6), row_title, fill=(240, 224, 186), font=f_row)
        y += row_hdr_h

        for ci, (img, box, label) in enumerate(cells):
            cx = pad + ci * (tile_w + pad)
            cropped = img.crop(box)
            fitted, scale = uniform_fit(cropped, tile_w, tile_h)
            ox = cx + (tile_w - fitted.width) // 2
            oy = y + (tile_h - fitted.height) // 2
            draw.rectangle([cx, y, cx + tile_w, y + tile_h], fill=(10, 10, 12))
            canvas.paste(fitted, (ox, oy))
            cap = f"{label} | box={box} | scale={scale:.3f}x, sx==sy"
            draw.text((cx + 4, y + tile_h + 5), cap, fill=(195, 195, 190), font=f_cap)

        y += tile_h + cap_h + pad

    canvas.save(out_path, quality=93)


def main() -> None:
    record_paths = [
        P1_DIR / "before_v1_film.png.record.json",
        P4_DIR / "after_v1_film.png.record.json",
        P5_DIR / "after_v1_film.png.record.json",
        P6_DIR / "after_v1_film.png.record.json",
        P6_DIR / "after_v2_film.png.record.json",
        P6_DIR / "after_v3_film.png.record.json",
        BENCH_DIR / "after_v1_film.png.record.json",
        BENCH_DIR / "after_v2_film.png.record.json",
        BENCH_DIR / "after_v2_lamp0_film.png.record.json",
        BENCH_DIR / "after_v3_film.png.record.json",
    ]
    records = {}
    draw_calls = {}
    all_clean = True
    after_commit = "unknown"
    for rec_path in record_paths:
        rel_key = f"{rec_path.parent.name}/{rec_path.name}"
        data = json.loads(rec_path.read_text())
        commit = str(data.get("commit", data.get("code", "")))
        clean = bool(commit) and ("+changes" not in commit)
        records[rel_key] = {"commit": commit, "clean": clean}
        if rec_path.parent == BENCH_DIR:
            after_commit = commit
            stats = data.get("stats", {})
            per_sample = stats.get("perSample", {})
            draw_calls[rec_path.name.replace(".png.record.json", "")] = {
                "view": data.get("view"),
                "tier": data.get("tier"),
                "samples": stats.get("samples"),
                "total_calls": stats.get("calls"),
                "per_sample_calls": per_sample.get("calls"),
                "per_sample_triangles": per_sample.get("triangles"),
                "geometries": stats.get("geometries"),
                "textures": stats.get("textures"),
                "programs": stats.get("programs"),
            }
        if not clean:
            all_clean = False

    # Load references (strictly read-only) and bench stills
    v1_ref = open_ref_readonly(V1_REF_NAME)
    v2_ref = open_ref_readonly(V2_REF_NAME)
    v3_ref = open_ref_readonly(V3_REF_NAME)

    v1_11aab = Image.open(P1_DIR / "before_v1_film.png").convert("RGB")
    v1_p4 = Image.open(P4_DIR / "after_v1_film.png").convert("RGB")
    v1_p5 = Image.open(P5_DIR / "after_v1_film.png").convert("RGB")
    v1_p6 = Image.open(P6_DIR / "after_v1_film.png").convert("RGB")
    v2_p6 = Image.open(P6_DIR / "after_v2_film.png").convert("RGB")
    v3_p6 = Image.open(P6_DIR / "after_v3_film.png").convert("RGB")

    v1_film = Image.open(BENCH_DIR / "after_v1_film.png").convert("RGB")
    v2_film = Image.open(BENCH_DIR / "after_v2_film.png").convert("RGB")
    v2_lamp0 = Image.open(BENCH_DIR / "after_v2_lamp0_film.png").convert("RGB")
    v3_film = Image.open(BENCH_DIR / "after_v3_film.png").convert("RGB")

    arr_v1_11aab = np.array(v1_11aab)
    arr_v1_p4 = np.array(v1_p4)
    arr_v1_p5 = np.array(v1_p5)
    arr_v1_p6 = np.array(v1_p6)
    arr_v2_ref = np.array(v2_ref)
    arr_v2_p6 = np.array(v2_p6)
    arr_v3_ref = np.array(v3_ref)
    arr_v3_p6 = np.array(v3_p6)

    arr_v1_film = np.array(v1_film)
    arr_v2_film = np.array(v2_film)
    arr_v2_lamp0 = np.array(v2_lamp0)
    arr_v3_film = np.array(v3_film)

    # 1. M161 invariant check vs 11aab654
    m161 = check_m161_lamp_and_dartboard(arr_v1_film, arr_v1_11aab)
    m161_lamp_pass = m161["lamp_dome_mean_abs_diff_rgb"] < 1.0

    # 2. V1 upper wall L* invariance vs Pass 4, Pass 5, Pass 6
    v1_wall_box = (2040, 120, 2480, 420)
    v1_wall_p4 = region_stats(arr_v1_p4, v1_wall_box)
    v1_wall_p5 = region_stats(arr_v1_p5, v1_wall_box)
    v1_wall_p6 = region_stats(arr_v1_p6, v1_wall_box)
    v1_wall_p7 = region_stats(arr_v1_film, v1_wall_box)
    v1_dL_vs_p4 = round(v1_wall_p7["mean_lab"][0] - v1_wall_p4["mean_lab"][0], 3)
    v1_dL_vs_p5 = round(v1_wall_p7["mean_lab"][0] - v1_wall_p5["mean_lab"][0], 3)
    v1_dL_vs_p6 = round(v1_wall_p7["mean_lab"][0] - v1_wall_p6["mean_lab"][0], 3)
    v1_pass = abs(v1_dL_vs_p4) <= 1.0 and abs(v1_dL_vs_p5) <= 1.0 and abs(v1_dL_vs_p6) <= 1.0

    # 3. V2 right wall corner-to-center tonal falloff & lower-wall scuffing
    v2_right_wall_box = (1700, 50, 2650, 520)
    v2_lower_wall_box = (2000, 650, 2650, 960)
    v2_tonal = {
        "upper_right_wall_box": list(v2_right_wall_box),
        "v2_ref": wall_tonal_stats(arr_v2_ref, v2_right_wall_box),
        "before_pass6_film": wall_tonal_stats(arr_v2_p6, v2_right_wall_box),
        "after_pass7_film": wall_tonal_stats(arr_v2_film, v2_right_wall_box),
        "lower_wall_box": list(v2_lower_wall_box),
        "lower_before_pass6_film": wall_tonal_stats(arr_v2_p6, v2_lower_wall_box),
        "lower_after_pass7_film": wall_tonal_stats(arr_v2_film, v2_lower_wall_box),
    }

    # 4. V3 left wall corner AO & patina
    v3_left_wall_box = (100, 200, 880, 900)
    v3_tonal = {
        "box": list(v3_left_wall_box),
        "v3_ref": wall_tonal_stats(arr_v3_ref, v3_left_wall_box),
        "before_pass6_film": wall_tonal_stats(arr_v3_p6, v3_left_wall_box),
        "after_pass7_film": wall_tonal_stats(arr_v3_film, v3_left_wall_box),
    }

    # 5. ?lamp=0 zero-emissive proof on V2
    lamp0_boxes = {
        "v2_right_wall_plaster": (1700, 50, 2650, 520),
        "v2_lower_wall_patina": (2000, 650, 2650, 960),
        "v2_phone_face": (555, 125, 745, 315),
        "v2_right_baseboard": (2150, 960, 2600, 1080),
        "v2_pink_neon_door": (10, 40, 420, 420),
    }
    lamp_out_v2 = {}
    for k, box in lamp0_boxes.items():
        on_s = region_stats(arr_v2_film, box)
        off_s = region_stats(arr_v2_lamp0, box)
        l_on = on_s["mean_lab"][0]
        l_off = off_s["mean_lab"][0]
        lamp_out_v2[k] = {
            "box": list(box),
            "lamp_on": on_s,
            "lamp_off": off_s,
            "L_drop": round(l_on - l_off, 2),
            "L_ratio_off_over_on": round(l_off / max(l_on, 1e-6), 3),
        }
    lamp_out_pass = (
        lamp_out_v2["v2_right_wall_plaster"]["L_ratio_off_over_on"] < 0.36
        and lamp_out_v2["v2_right_wall_plaster"]["L_drop"] > 38.0
        and lamp_out_v2["v2_lower_wall_patina"]["L_ratio_off_over_on"] < 0.36
        and lamp_out_v2["v2_phone_face"]["L_ratio_off_over_on"] < 0.25
        and lamp_out_v2["v2_right_baseboard"]["L_ratio_off_over_on"] < 0.15
        and lamp_out_v2["v2_pink_neon_door"]["L_ratio_off_over_on"] > 0.85
    )

    metrics = {
        "after_commit": after_commit,
        "all_records_clean": all_clean,
        "records": records,
        "m161_invariants": m161,
        "m161_lamp_pass": m161_lamp_pass,
        "v1_upper_wall_invariance": {
            "box": list(v1_wall_box),
            "pass4_f4ca2338": v1_wall_p4,
            "pass5_1e0e755a": v1_wall_p5,
            "pass6_235666f4": v1_wall_p6,
            "pass7_after": v1_wall_p7,
            "delta_L_vs_pass4": v1_dL_vs_p4,
            "delta_L_vs_pass5": v1_dL_vs_p5,
            "delta_L_vs_pass6": v1_dL_vs_p6,
            "pass_within_1L": v1_pass,
        },
        "v2_right_wall_corner_ao_and_patina": v2_tonal,
        "v3_left_wall_corner_ao": v3_tonal,
        "draw_calls": draw_calls,
        "lamp_out_proof_v2": lamp_out_v2,
        "lamp_out_pass": lamp_out_pass,
    }
    (BENCH_DIR / "metrics.json").write_text(json.dumps(metrics, indent=2) + "\n")

    # M139 Uniform-Scale Sheet: Pass 6 vs Pass 7 vs V2/V3/V1 References + ?lamp=0 Proof
    make_3col_sheet(
        BENCH_DIR / "pass6_vs_pass7_vs_refs.jpg",
        (
            "Approved Reference (M139 Uniform Scale)",
            "Before (Pass 6 / 235666f4)",
            f"After (Pass 7 / {after_commit})",
        ),
        [
            (
                f"V2 Right Wall Corner AO & Lower Patina: std L* {v2_tonal['before_pass6_film']['std_L']} -> {v2_tonal['after_pass7_film']['std_L']} (Ref {v2_tonal['v2_ref']['std_L']})",
                [
                    (v2_ref, (1480, 0, 2720, 930), V2_REF_NAME),
                    (v2_p6, (1480, 0, 2720, 930), "Pass 6 V2 Film (235666f4)"),
                    (v2_film, (1480, 0, 2720, 930), f"Pass 7 V2 Film ({after_commit})"),
                ],
            ),
            (
                "V2 Full Frame Overview (Right Wall Corner Falloff, Lower Scuffing & Baseboard)",
                [
                    (v2_ref, (0, 0, 2720, 1530), V2_REF_NAME),
                    (v2_p6, (0, 0, 2720, 1530), "Pass 6 V2 Film (235666f4)"),
                    (v2_film, (0, 0, 2720, 1530), f"Pass 7 V2 Film ({after_commit})"),
                ],
            ),
            (
                "V3 Full Frame Overview (Left Wall Corner AO, Lower Patina, Shelf & Calendar)",
                [
                    (v3_ref, (0, 0, 2720, 1530), V3_REF_NAME),
                    (v3_p6, (0, 0, 2720, 1530), "Pass 6 V3 Film (235666f4)"),
                    (v3_film, (0, 0, 2720, 1530), f"Pass 7 V3 Film ({after_commit})"),
                ],
            ),
            (
                f"V1 Invariance (dL vs P4/P5/P6: {v1_dL_vs_p4:+.2f}/{v1_dL_vs_p5:+.2f}/{v1_dL_vs_p6:+.2f} L*, M161 Lamp={m161['lamp_dome_mean_abs_diff_rgb']} RGB) & V2 ?lamp=0 Proof",
                [
                    (v1_ref, (0, 0, 2720, 1530), V1_REF_NAME),
                    (v1_film, (0, 0, 2720, 1530), f"Pass 7 V1 Film ({after_commit})"),
                    (v2_lamp0, (0, 0, 2720, 1530), f"Pass 7 V2 ?lamp=0 Film ({after_commit})"),
                ],
            ),
        ],
    )

    print("Wrote metrics.json and pass6_vs_pass7_vs_refs.jpg.")
    print(
        f"all_records_clean={all_clean}, m161_lamp_pass={m161_lamp_pass} ({m161['lamp_dome_mean_abs_diff_rgb']} RGB), "
        f"v1_pass={v1_pass} (dL vs P4/P5/P6={v1_dL_vs_p4:+.3f}/{v1_dL_vs_p5:+.3f}/{v1_dL_vs_p6:+.3f}), "
        f"v2_std_L={v2_tonal['before_pass6_film']['std_L']}->{v2_tonal['after_pass7_film']['std_L']} (ref {v2_tonal['v2_ref']['std_L']}), "
        f"lamp_out_pass={lamp_out_pass}"
    )


if __name__ == "__main__":
    main()
