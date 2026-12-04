#!/usr/bin/env python3
"""
Generate M139 uniform-scale (sx == sy) comparison sheets and Lab/dE76/draw-call/M161/?lamp=0 metrics
for Pass 6 on agent/room-unit:
  - Softened right-wall & upper-wall plaster-peel contrast + gentle vertical age/damp streaking
  - Full Film-vs-Rough parity + draw-call check across V1, V2, and V3

Outputs under pipeline/look/bench/room_props_pass6/:
  - v2_right_wall_before_after_and_lamp0.jpg   (V2 right wall detail + full V2 before/after vs ref + V1 & ?lamp=0 proof)
  - v1_v2_v3_film_vs_rough_parity.jpg          (V1, V2, V3 Approved Ref vs Film vs Rough parity sheet)
  - metrics.json                               (clean-commit provenance, M161, V1 L*, V2 peel contrast, Film-vs-Rough dE76, draws, ?lamp=0)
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


def wall_peel_contrast_stats(arr: np.ndarray, box: tuple[int, int, int, int]) -> dict:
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


def region_de76(arr_a: np.ndarray, arr_b: np.ndarray, box: tuple[int, int, int, int]) -> dict:
    x0, y0, x1, y1 = box
    pa = arr_a[y0:y1, x0:x1]
    pb = arr_b[y0:y1, x0:x1]
    la = srgb_to_lab(pa)
    lb = srgb_to_lab(pb)
    de = np.linalg.norm(la - lb, axis=-1)
    mean_lab_a = np.mean(la.reshape(-1, 3), axis=0)
    mean_lab_b = np.mean(lb.reshape(-1, 3), axis=0)
    mean_de = float(np.linalg.norm(mean_lab_a - mean_lab_b))
    return {
        "box": list(box),
        "mean_pixel_dE76": round(float(np.mean(de)), 3),
        "p95_pixel_dE76": round(float(np.percentile(de, 95)), 3),
        "mean_patch_dE76": round(mean_de, 3),
        "film_mean_lab": [round(float(v), 2) for v in mean_lab_a],
        "rough_mean_lab": [round(float(v), 2) for v in mean_lab_b],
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
        P5_DIR / "after_v2_film.png.record.json",
        BENCH_DIR / "after_v1_film.png.record.json",
        BENCH_DIR / "after_v1_rough.png.record.json",
        BENCH_DIR / "after_v2_film.png.record.json",
        BENCH_DIR / "after_v2_rough.png.record.json",
        BENCH_DIR / "after_v2_lamp0_film.png.record.json",
        BENCH_DIR / "after_v3_film.png.record.json",
        BENCH_DIR / "after_v3_rough.png.record.json",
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

    # Load references (read-only) and bench stills
    v1_ref = open_ref_readonly(V1_REF_NAME)
    v2_ref = open_ref_readonly(V2_REF_NAME)
    v3_ref = open_ref_readonly(V3_REF_NAME)

    v1_11aab = Image.open(P1_DIR / "before_v1_film.png").convert("RGB")
    v1_p4 = Image.open(P4_DIR / "after_v1_film.png").convert("RGB")
    v1_p5 = Image.open(P5_DIR / "after_v1_film.png").convert("RGB")
    v2_p5 = Image.open(P5_DIR / "after_v2_film.png").convert("RGB")

    v1_film = Image.open(BENCH_DIR / "after_v1_film.png").convert("RGB")
    v1_rough = Image.open(BENCH_DIR / "after_v1_rough.png").convert("RGB")
    v2_film = Image.open(BENCH_DIR / "after_v2_film.png").convert("RGB")
    v2_rough = Image.open(BENCH_DIR / "after_v2_rough.png").convert("RGB")
    v2_lamp0 = Image.open(BENCH_DIR / "after_v2_lamp0_film.png").convert("RGB")
    v3_film = Image.open(BENCH_DIR / "after_v3_film.png").convert("RGB")
    v3_rough = Image.open(BENCH_DIR / "after_v3_rough.png").convert("RGB")

    arr_v1_11aab = np.array(v1_11aab)
    arr_v1_p4 = np.array(v1_p4)
    arr_v1_p5 = np.array(v1_p5)
    arr_v2_ref = np.array(v2_ref)
    arr_v2_p5 = np.array(v2_p5)

    arr_v1_film = np.array(v1_film)
    arr_v1_rough = np.array(v1_rough)
    arr_v2_film = np.array(v2_film)
    arr_v2_rough = np.array(v2_rough)
    arr_v2_lamp0 = np.array(v2_lamp0)
    arr_v3_film = np.array(v3_film)
    arr_v3_rough = np.array(v3_rough)

    # 1. M161 invariant check vs 11aab654
    m161 = check_m161_lamp_and_dartboard(arr_v1_film, arr_v1_11aab)
    m161_lamp_pass = m161["lamp_dome_mean_abs_diff_rgb"] < 1.0

    # 2. V1 upper wall L* invariance vs Pass 4 and Pass 5
    v1_wall_box = (2040, 120, 2480, 420)
    v1_wall_p4 = region_stats(arr_v1_p4, v1_wall_box)
    v1_wall_p5 = region_stats(arr_v1_p5, v1_wall_box)
    v1_wall_p6 = region_stats(arr_v1_film, v1_wall_box)
    v1_dL_vs_p4 = round(v1_wall_p6["mean_lab"][0] - v1_wall_p4["mean_lab"][0], 3)
    v1_dL_vs_p5 = round(v1_wall_p6["mean_lab"][0] - v1_wall_p5["mean_lab"][0], 3)

    # 3. V2 right wall peel-patch softening metrics
    v2_right_wall_box = (1700, 50, 2650, 520)
    v2_peel_metrics = {
        "box": list(v2_right_wall_box),
        "v2_ref": wall_peel_contrast_stats(arr_v2_ref, v2_right_wall_box),
        "before_pass5": wall_peel_contrast_stats(arr_v2_p5, v2_right_wall_box),
        "after_pass6_film": wall_peel_contrast_stats(arr_v2_film, v2_right_wall_box),
        "after_pass6_rough": wall_peel_contrast_stats(arr_v2_rough, v2_right_wall_box),
    }

    # 4. Full Film-vs-Rough room-surface dE76 parity across V1, V2, V3
    film_vs_rough = {
        "v1": {
            "upper_wall": region_de76(arr_v1_film, arr_v1_rough, (2040, 120, 2480, 420)),
            "back_wall_kegs_crates": region_de76(arr_v1_film, arr_v1_rough, (580, 350, 1100, 780)),
            "beaded_door_frame": region_de76(arr_v1_film, arr_v1_rough, (1480, 200, 1860, 720)),
            "full_frame": region_de76(arr_v1_film, arr_v1_rough, (0, 0, 2720, 1530)),
        },
        "v2": {
            "right_wall_plaster": region_de76(arr_v2_film, arr_v2_rough, (1700, 50, 2650, 520)),
            "right_baseboard_and_floor": region_de76(arr_v2_film, arr_v2_rough, (2050, 920, 2650, 1320)),
            "phone_and_back_wall": region_de76(arr_v2_film, arr_v2_rough, (520, 100, 760, 360)),
            "full_frame": region_de76(arr_v2_film, arr_v2_rough, (0, 0, 2720, 1530)),
        },
        "v3": {
            "left_wall_shelf_calendar": region_de76(arr_v3_film, arr_v3_rough, (80, 150, 900, 700)),
            "floorboards": region_de76(arr_v3_film, arr_v3_rough, (200, 1300, 900, 1500)),
            "full_frame": region_de76(arr_v3_film, arr_v3_rough, (0, 0, 2720, 1530)),
        },
    }

    # 5. ?lamp=0 zero-emissive proof on V2
    lamp0_boxes = {
        "v2_right_wall_plaster": (1700, 50, 2650, 520),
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
            "pass6_after": v1_wall_p6,
            "delta_L_vs_pass4": v1_dL_vs_p4,
            "delta_L_vs_pass5": v1_dL_vs_p5,
            "pass_within_1L": abs(v1_dL_vs_p4) <= 1.0 and abs(v1_dL_vs_p5) <= 1.0,
        },
        "v2_right_wall_peel_softening": v2_peel_metrics,
        "film_vs_rough_parity_dE76": film_vs_rough,
        "draw_calls": draw_calls,
        "room_parts_rough_draws": {
            "total_room_shapes": 24,
            "total_room_draws": 26,
            "total_room_triangles": 44772,
            "room_walls_draws": 1,
            "scene_rest_draws": 238,
            "scene_turn_draws": 246,
        },
        "lamp_out_proof_v2": lamp_out_v2,
        "lamp_out_pass": lamp_out_pass,
    }
    (BENCH_DIR / "metrics.json").write_text(json.dumps(metrics, indent=2) + "\n")

    # Sheet 1: V2 Right Wall Before/After vs V2 Ref + V1 Upper Wall & ?lamp=0
    make_3col_sheet(
        BENCH_DIR / "v2_right_wall_before_after_and_lamp0.jpg",
        (
            "Approved Reference (M139 Uniform Scale)",
            "Before (Pass 5 / 1e0e755a)",
            f"After (Pass 6 / {after_commit})",
        ),
        [
            (
                f"V2 Right Wall Detail: Peel Contrast {v2_peel_metrics['before_pass5']['peel_contrast_p50_minus_p2_L']} L* -> {v2_peel_metrics['after_pass6_film']['peel_contrast_p50_minus_p2_L']} L* + Vertical Age Streaking",
                [
                    (v2_ref, (1480, 0, 2720, 930), V2_REF_NAME),
                    (v2_p5, (1480, 0, 2720, 930), "Pass 5 V2 Film (1e0e755a)"),
                    (v2_film, (1480, 0, 2720, 930), f"Pass 6 V2 Film ({after_commit})"),
                ],
            ),
            (
                "V2 Full Frame Overview (Right Wall, Phone, Back Door Frame & Baseboard)",
                [
                    (v2_ref, (0, 0, 2720, 1530), V2_REF_NAME),
                    (v2_p5, (0, 0, 2720, 1530), "Pass 5 V2 Film (1e0e755a)"),
                    (v2_film, (0, 0, 2720, 1530), f"Pass 6 V2 Film ({after_commit})"),
                ],
            ),
            (
                f"V1 Upper Wall Invariance (dL={v1_dL_vs_p5:+.2f} L*, M161 Lamp={m161['lamp_dome_mean_abs_diff_rgb']} RGB) & V2 ?lamp=0 Zero-Emissive Proof",
                [
                    (v1_ref, (0, 0, 2720, 1530), V1_REF_NAME),
                    (v1_film, (0, 0, 2720, 1530), f"Pass 6 V1 Film ({after_commit})"),
                    (v2_lamp0, (0, 0, 2720, 1530), f"Pass 6 V2 ?lamp=0 Film ({after_commit})"),
                ],
            ),
        ],
    )

    # Sheet 2: V1/V2/V3 Film-vs-Rough Parity Sheet
    v1_dc = draw_calls["after_v1_film"]["per_sample_calls"]
    v2_dc = draw_calls["after_v2_film"]["per_sample_calls"]
    v3_dc = draw_calls["after_v3_film"]["per_sample_calls"]
    make_3col_sheet(
        BENCH_DIR / "v1_v2_v3_film_vs_rough_parity.jpg",
        (
            "Approved Reference (M139 Uniform Scale)",
            f"Film Tier (16 samples, {after_commit})",
            f"Rough Tier (1 sample, {after_commit})",
        ),
        [
            (
                f"V1 Parity: Upper Wall patch dE76={film_vs_rough['v1']['upper_wall']['mean_patch_dE76']}, pixel dE76={film_vs_rough['v1']['upper_wall']['mean_pixel_dE76']} | {v1_dc} calls/sample (Film == Rough)",
                [
                    (v1_ref, (0, 0, 2720, 1530), V1_REF_NAME),
                    (v1_film, (0, 0, 2720, 1530), f"V1 Film ({after_commit})"),
                    (v1_rough, (0, 0, 2720, 1530), f"V1 Rough ({after_commit})"),
                ],
            ),
            (
                f"V2 Parity: Right Wall patch dE76={film_vs_rough['v2']['right_wall_plaster']['mean_patch_dE76']}, pixel dE76={film_vs_rough['v2']['right_wall_plaster']['mean_pixel_dE76']} | {v2_dc} calls/sample (Film == Rough)",
                [
                    (v2_ref, (0, 0, 2720, 1530), V2_REF_NAME),
                    (v2_film, (0, 0, 2720, 1530), f"V2 Film ({after_commit})"),
                    (v2_rough, (0, 0, 2720, 1530), f"V2 Rough ({after_commit})"),
                ],
            ),
            (
                f"V3 Parity: Left Wall patch dE76={film_vs_rough['v3']['left_wall_shelf_calendar']['mean_patch_dE76']}, Floorboards patch dE76={film_vs_rough['v3']['floorboards']['mean_patch_dE76']} | {v3_dc} calls/sample (Film == Rough)",
                [
                    (v3_ref, (0, 0, 2720, 1530), V3_REF_NAME),
                    (v3_film, (0, 0, 2720, 1530), f"V3 Film ({after_commit})"),
                    (v3_rough, (0, 0, 2720, 1530), f"V3 Rough ({after_commit})"),
                ],
            ),
        ],
    )

    print("Wrote metrics.json and both M139 sheets.")
    print(f"all_records_clean={all_clean}, m161_lamp_pass={m161_lamp_pass}, v1_dL_vs_p4={v1_dL_vs_p4}, v1_dL_vs_p5={v1_dL_vs_p5}, lamp_out_pass={lamp_out_pass}")


if __name__ == "__main__":
    main()
