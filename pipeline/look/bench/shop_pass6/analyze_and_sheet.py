#!/usr/bin/env python3
"""Compute live WebGL metrics and build the Shop Pass 6 comparison sheet."""
from __future__ import annotations

import json
import math
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import numpy as np

BENCH_DIR = Path(__file__).resolve().parent
RAW_DIR = BENCH_DIR / "raw"
MANIFEST_PATH = BENCH_DIR / "capture_manifest.json"
METRICS_PATH = BENCH_DIR / "metrics.json"
SHEET_PATH = BENCH_DIR / "shop_pass6_sheet.jpg"

VIEWS = [
    ("card_fun_and_games", "1. House Card Grid — Fun and games (5 Tiles, Bespoke Icons)"),
    ("card_bad_ideas", "2. House Card Grid — Bad ideas (7 Tiles in 4x2 Grid, All Icons)"),
    ("held_right_seat", "3. Held-in-Hand Pose (Right Hand) — Player Seat View"),
    ("held_left_seat", "4. Held-in-Hand Pose (Left Hand) — Player Seat View"),
    ("active_props_seat", "5. Live Bought Props (5 Items on Real Table) — Player Seat"),
    ("active_props_table", "6. Live Bought Props (5 Items) — Elevated Clearance Check"),
]


def srgb_to_linear(c: np.ndarray) -> np.ndarray:
    c = c / 255.0
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def rel_luminance(rgb: np.ndarray) -> np.ndarray:
    lin = srgb_to_linear(rgb.astype(np.float64))
    return 0.2126 * lin[..., 0] + 0.7152 * lin[..., 1] + 0.0722 * lin[..., 2]


def contrast_ratio(l1: float, l2: float) -> float:
    hi, lo = max(l1, l2), min(l1, l2)
    return (hi + 0.05) / (lo + 0.05)


def rgb_to_lab(rgb_mean: tuple[float, float, float]) -> tuple[float, float, float]:
    r, g, b = srgb_to_linear(np.array(rgb_mean, dtype=np.float64))
    x = (r * 0.4124564 + g * 0.3575761 + b * 0.1804375) / 0.95047
    y = (r * 0.2126729 + g * 0.7151522 + b * 0.0721750) / 1.00000
    z = (r * 0.0193339 + g * 0.1191920 + b * 0.9503041) / 1.08883

    def f(t: float) -> float:
        return t ** (1 / 3) if t > 0.008856 else 7.787 * t + 16 / 116

    fx, fy, fz = f(x), f(y), f(z)
    L = 116 * fy - 16
    a = 500 * (fx - fy)
    b_val = 200 * (fy - fz)
    return (round(L, 2), round(a, 2), round(b_val, 2))


def delta_e76(lab1: tuple[float, float, float], lab2: tuple[float, float, float]) -> float:
    return round(math.sqrt(sum((a - b) ** 2 for a, b in zip(lab1, lab2))), 2)


def roi_stats(arr: np.ndarray, box: tuple[float, float, float, float]) -> dict:
    h, w, _ = arr.shape
    x0, y0, x1, y1 = int(w * box[0]), int(h * box[1]), int(w * box[2]), int(h * box[3])
    crop = arr[y0:y1, x0:x1, :3]
    mean_rgb = [round(float(crop[..., i].mean()), 2) for i in range(3)]
    max_rgb = [int(crop[..., i].max()) for i in range(3)]
    max_ch = crop.max(axis=-1)
    min_ch = crop.min(axis=-1)
    pct_ge_250 = round(float((max_ch >= 250).mean() * 100.0), 4)
    pct_ge_254 = round(float((max_ch >= 254).mean() * 100.0), 4)
    pct_all_ge_245 = round(float((min_ch >= 245).mean() * 100.0), 4)
    lab = rgb_to_lab(tuple(mean_rgb))
    lum = rel_luminance(crop)
    pct_lum_ge_092 = round(float((lum >= 0.92).mean() * 100.0), 4)
    return {
        "mean_rgb": mean_rgb,
        "max_rgb": max_rgb,
        "lab": list(lab),
        "mean_luminance": round(float(lum.mean()), 4),
        "p99_luminance": round(float(np.percentile(lum, 99)), 4),
        "pct_pixels_ge_250": pct_ge_250,
        "pct_pixels_ge_254": pct_ge_254,
        "pct_all_channels_ge_245": pct_all_ge_245,
        "pct_blown_white_lum_ge_092": pct_lum_ge_092,
    }


def load_rgb(path: Path) -> np.ndarray:
    return np.array(Image.open(path).convert("RGB"))


def measure_tab_contrast(fun_arr: np.ndarray, bad_arr: np.ndarray) -> dict:
    """Measure live rendered contrast ratios directly from WebGL pixels on Fun and games & Bad ideas tabs."""
    # Fun and games: middle active crimson tab (x=554..726, y=186..232)
    fun_tab = rel_luminance(fun_arr[186:232, 554:726])
    fun_tab_bg = float(np.percentile(fun_tab, 20))
    fun_tab_fg = float(np.percentile(fun_tab, 98))

    # Fun and games: top-left tile (darts $15 -> $20 pen-blue price, x=480..538, y=350..380)
    fun_pen = rel_luminance(fun_arr[350:380, 480:538])
    fun_pen_bg = float(np.percentile(fun_pen, 85))
    fun_pen_fg = float(np.percentile(fun_pen, 2))

    # Fun and games: top-center tile (ball $10 ink price, x=678..728, y=350..380)
    fun_ink = rel_luminance(fun_arr[350:380, 678:728])
    fun_ink_bg = float(np.percentile(fun_ink, 85))
    fun_ink_fg = float(np.percentile(fun_ink, 2))

    # Bad ideas: right active crimson tab (x=738..910, y=186..232)
    bad_tab = rel_luminance(bad_arr[186:232, 738:910])
    bad_tab_bg = float(np.percentile(bad_tab, 20))
    bad_tab_fg = float(np.percentile(bad_tab, 98))

    # Bad ideas (4x2 grid): top-left tile (hairspray $20 ink, x=446..498, y=350..380)
    bad_ink = rel_luminance(bad_arr[350:380, 446:498])
    bad_ink_bg = float(np.percentile(bad_ink, 85))
    bad_ink_fg = float(np.percentile(bad_ink, 2))

    # Bad ideas (4x2 grid): top-2nd tile (flare $15->$20 pen-blue, x=585..638, y=350..380)
    bad_pen = rel_luminance(bad_arr[350:380, 585:638])
    bad_pen_bg = float(np.percentile(bad_pen, 85))
    bad_pen_fg = float(np.percentile(bad_pen, 2))

    # Bad ideas (4x2 grid): bottom-3rd tile (tonic $25->$30 pen-blue, x=724..778, y=496..526)
    bad_tonic = rel_luminance(bad_arr[496:526, 724:778])
    bad_tonic_bg = float(np.percentile(bad_tonic, 85))
    bad_tonic_fg = float(np.percentile(bad_tonic, 2))

    return {
        "fun_active_tab_text_on_crimson": round(contrast_ratio(fun_tab_fg, fun_tab_bg), 2),
        "fun_grid_ink_price_on_tile": round(contrast_ratio(fun_ink_fg, fun_ink_bg), 2),
        "fun_grid_pen_price_on_tile": round(contrast_ratio(fun_pen_fg, fun_pen_bg), 2),
        "bad_active_tab_text_on_crimson": round(contrast_ratio(bad_tab_fg, bad_tab_bg), 2),
        "bad_grid_ink_price_on_tile": round(contrast_ratio(bad_ink_fg, bad_ink_bg), 2),
        "bad_grid_pen_price_on_tile": round(contrast_ratio(bad_pen_fg, bad_pen_bg), 2),
        "bad_tonic_pen_price_on_tile": round(contrast_ratio(bad_tonic_fg, bad_tonic_bg), 2),
    }


def load_font(size: int) -> ImageFont.ImageFont:
    for p in [
        "/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    ]:
        if Path(p).exists():
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def build_sheet(metrics: dict) -> None:
    cell_w, cell_h = 640, 360
    pad = 16
    header_h = 108
    row_label_h = 34
    cols = 2
    rows = len(VIEWS)

    total_w = pad * (cols + 1) + cell_w * cols
    total_h = header_h + pad + rows * (row_label_h + cell_h + pad) + 28

    sheet = Image.new("RGB", (total_w, total_h), (24, 21, 19))
    draw = ImageDraw.Draw(sheet)
    f_title = load_font(25)
    f_sub = load_font(14)
    f_row = load_font(15)
    f_badge = load_font(14)

    draw.text(
        (pad, 14),
        "VR-Poker Shop Pass 6 — Remaining Tabs, Held-in-Hand Poses & Live Table Props",
        fill=(242, 232, 212),
        font=f_title,
    )
    fc = metrics["contrast"]["film"]
    sg = metrics["summary_gates"]
    draw.text(
        (pad, 48),
        "Left: FILM (16 spp, ACES + G3 [1.13, 0.93, 0.93], focusM=1.25 m)   |   Right: ROUGH (1 spp)",
        fill=(196, 184, 162),
        font=f_sub,
    )
    draw.text(
        (pad, 72),
        f"Film Contrast — Fun Ink/Pen: {fc['fun_grid_ink_price_on_tile']}:1 / {fc['fun_grid_pen_price_on_tile']}:1 | "
        f"Bad Ink/Pen: {fc['bad_grid_ink_price_on_tile']}:1 / {fc['bad_grid_pen_price_on_tile']}:1 | "
        f"Blown White: {sg['max_subject_blown_white_pct_film']:.2f}%",
        fill=(196, 184, 162),
        font=f_sub,
    )

    y = header_h
    for view_name, view_label in VIEWS:
        v_film = metrics["views"][view_name]["film"]
        dE = metrics["views"][view_name]["film_vs_rough_subject_delta_e"]
        extra = (
            f"[Film vs Rough dE: {dE:.2f} | Blown White: {v_film['subject_roi']['pct_blown_white_lum_ge_092']:.2f}% | "
            f"Max-Ch>=250: {v_film['subject_roi']['pct_pixels_ge_250']:.2f}%]"
        )
        draw.text(
            (pad, y + 6),
            f"{view_label}   {extra}",
            fill=(235, 220, 194),
            font=f_row,
        )
        y += row_label_h

        for col_idx, tier in enumerate(["film", "rough"]):
            img_path = RAW_DIR / f"{view_name}_{tier}.png"
            im = Image.open(img_path).convert("RGB").resize((cell_w, cell_h), Image.Resampling.LANCZOS)
            x = pad + col_idx * (cell_w + pad)
            sheet.paste(im, (x, y))
            draw.rectangle([x, y, x + cell_w - 1, y + cell_h - 1], outline=(78, 68, 58), width=1)
            badge_text = "FILM 16spp" if tier == "film" else "ROUGH 1spp"
            badge_bg = (146, 30, 30) if tier == "film" else (58, 52, 46)
            draw.rectangle([x + 8, y + 8, x + 112, y + 30], fill=badge_bg)
            draw.text((x + 15, y + 11), badge_text, fill=(246, 240, 226), font=f_badge)

        y += cell_h + pad

    sheet.save(SHEET_PATH, quality=92, optimize=True)


def main() -> None:
    manifest = json.loads(MANIFEST_PATH.read_text())

    subject_rois = {
        "card_fun_and_games": (0.26, 0.22, 0.74, 0.78),
        "card_bad_ideas": (0.26, 0.22, 0.74, 0.78),
        "held_right_seat": (0.38, 0.44, 0.68, 0.80),
        "held_left_seat": (0.32, 0.44, 0.62, 0.80),
        "active_props_seat": (0.20, 0.34, 0.80, 0.78),
        "active_props_table": (0.18, 0.20, 0.82, 0.82),
    }

    arrays: dict[tuple[str, str], np.ndarray] = {}
    for view_name, _ in VIEWS:
        for tier in ("film", "rough"):
            arrays[(view_name, tier)] = load_rgb(RAW_DIR / f"{view_name}_{tier}.png")

    views_out: dict[str, dict] = {}
    for view_name, view_label in VIEWS:
        roi = subject_rois[view_name]
        f_arr = arrays[(view_name, "film")]
        r_arr = arrays[(view_name, "rough")]
        f_full = roi_stats(f_arr, (0.0, 0.0, 1.0, 1.0))
        r_full = roi_stats(r_arr, (0.0, 0.0, 1.0, 1.0))
        f_sub = roi_stats(f_arr, roi)
        r_sub = roi_stats(r_arr, roi)
        mad = round(float(np.abs(f_arr.astype(np.float32) - r_arr.astype(np.float32)).mean()), 2)
        de_sub = delta_e76(tuple(f_sub["lab"]), tuple(r_sub["lab"]))
        views_out[view_name] = {
            "label": view_label,
            "subject_roi_norm": list(roi),
            "film": {"full_frame": f_full, "subject_roi": f_sub},
            "rough": {"full_frame": r_full, "subject_roi": r_sub},
            "film_vs_rough_mean_abs_rgb_diff": mad,
            "film_vs_rough_subject_delta_e": de_sub,
        }

    contrast = {
        "film": measure_tab_contrast(
            arrays[("card_fun_and_games", "film")],
            arrays[("card_bad_ideas", "film")],
        ),
        "rough": measure_tab_contrast(
            arrays[("card_fun_and_games", "rough")],
            arrays[("card_bad_ideas", "rough")],
        ),
    }

    all_views = list(views_out.values())
    max_subject_blown_film = max(v["film"]["subject_roi"]["pct_pixels_ge_250"] for v in all_views)
    max_subject_blown_rough = max(v["rough"]["subject_roi"]["pct_pixels_ge_250"] for v in all_views)
    max_subject_blown_white_film = max(
        v["film"]["subject_roi"]["pct_blown_white_lum_ge_092"] for v in all_views
    )
    max_subject_blown_white_rough = max(
        v["rough"]["subject_roi"]["pct_blown_white_lum_ge_092"] for v in all_views
    )
    fc = contrast["film"]
    price_contrasts = [
        fc["fun_grid_ink_price_on_tile"],
        fc["fun_grid_pen_price_on_tile"],
        fc["bad_grid_ink_price_on_tile"],
        fc["bad_grid_pen_price_on_tile"],
        fc["bad_tonic_pen_price_on_tile"],
    ]

    metrics = {
        "pass": "shop_pass6",
        "method": "Live WebGL/Three.js render inside Join 37 room scene (src/world/lights.ts + src/world/look.ts)",
        "look_config": {
            "live_scale": 0.43,
            "bounce_strength": 0.49,
            "grade_gain": [1.13, 0.93, 0.93],
            "tone_curve": "aces",
            "lens_focus_m": 1.25,
        },
        "summary_gates": {
            "all_views_captured": len(views_out) == 6,
            "zero_blown_white_highlights_film": max_subject_blown_white_film == 0.0,
            "zero_blown_white_highlights_rough": max_subject_blown_white_rough == 0.0,
            "max_subject_blown_white_pct_film": max_subject_blown_white_film,
            "max_subject_blown_white_pct_rough": max_subject_blown_white_rough,
            "max_subject_single_channel_ge_250_pct_film": max_subject_blown_film,
            "max_subject_single_channel_ge_250_pct_rough": max_subject_blown_rough,
            "min_grid_price_contrast_film": min(price_contrasts),
            "all_grid_price_contrast_ge_7_film": all(c >= 7.0 for c in price_contrasts),
            "max_film_vs_rough_subject_delta_e": max(
                v["film_vs_rough_subject_delta_e"] for v in all_views
            ),
        },
        "contrast": contrast,
        "views": views_out,
        "capture_manifest": manifest["tiers"],
    }

    METRICS_PATH.write_text(json.dumps(metrics, indent=2) + "\n")
    build_sheet(metrics)
    print(json.dumps(metrics["summary_gates"], indent=2))
    print(json.dumps(metrics["contrast"], indent=2))


if __name__ == "__main__":
    main()
