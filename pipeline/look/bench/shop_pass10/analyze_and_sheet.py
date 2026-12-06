#!/usr/bin/env python3
"""Compute live WebGL metrics and build the Shop Pass 10 3-tab interactive proof sheet."""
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
SHEET_PATH = BENCH_DIR / "shop_pass10_sheet.jpg"

VIEWS = [
    ("tab1_buy_it_again", "1. Tab 1: Buy it again ($10 — Hover: Glass, Short: Whiskey, Owned: Beer & Peanuts x2)"),
    ("tab2_fun_and_games", "2. Tab 2: Fun and games ($20 — Hover: Darts, Short: Camera/Boombox, Owned: Ball/Boombox)"),
    ("tab3_bad_ideas", "3. Tab 3: Bad ideas ($20, 4x2 — Hover+Short: Tonic, Owned: Flare & Extinguisher)"),
    ("detail_owned_short", "4. Detail View: Boombox ($20 — Struck BUY + Owned Badge)"),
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


def measure_contrast(t1: np.ndarray, t2: np.ndarray, t3: np.ndarray) -> dict:
    """Measure live rendered contrast ratios directly from WebGL pixels across all 3 tabs."""
    # Active tabs (dark crimson bg, cream text):
    # Tab 1 left active (x=370..542, y=186..226)
    tab1 = rel_luminance(t1[186:226, 370:542])
    tab1_cr = contrast_ratio(float(np.percentile(tab1, 98)), float(np.percentile(tab1, 15)))

    # Tab 2 middle active (x=554..726, y=186..226)
    tab2 = rel_luminance(t2[186:226, 554:726])
    tab2_cr = contrast_ratio(float(np.percentile(tab2, 98)), float(np.percentile(tab2, 15)))

    # Tab 3 right active (x=738..910, y=186..226)
    tab3 = rel_luminance(t3[186:226, 738:910])
    tab3_cr = contrast_ratio(float(np.percentile(tab3, 98)), float(np.percentile(tab3, 15)))

    # Inactive tab (middle tab in tab1 render, ink on inactiveTabBg)
    inact = rel_luminance(t1[186:226, 554:726])
    inact_cr = contrast_ratio(float(np.percentile(inact, 85)), float(np.percentile(inact, 2)))

    # Hovered affordable tile price (Tab 1 top-right tile: Glass $10 ink on hoverTileBg, x=860..910, y=350..380)
    hov_price = rel_luminance(t1[350:380, 860:910])
    hov_price_cr = contrast_ratio(float(np.percentile(hov_price, 85)), float(np.percentile(hov_price, 2)))

    # Unaffordable dimmed tile price (Tab 1 top-center tile: Whiskey $15->$20 pen-blue on unaffordableBg, x=660..726, y=350..380)
    unaff_price = rel_luminance(t1[350:380, 660:726])
    unaff_price_cr = contrast_ratio(float(np.percentile(unaff_price, 85)), float(np.percentile(unaff_price, 2)))

    # Tab 2 hovered darts pen-blue price (top-left tile, x=480..538, y=350..380)
    fun_pen = rel_luminance(t2[350:380, 480:538])
    fun_pen_cr = contrast_ratio(float(np.percentile(fun_pen, 85)), float(np.percentile(fun_pen, 2)))

    # Tab 3 4x2 grid ink price (top-left hairspray $20, x=446..498, y=350..380)
    bad_ink = rel_luminance(t3[350:380, 446:498])
    bad_ink_cr = contrast_ratio(float(np.percentile(bad_ink, 85)), float(np.percentile(bad_ink, 2)))

    # Tab 3 hovered+short tonic pen-blue price (bottom-3rd tile, x=724..778, y=496..526)
    bad_tonic = rel_luminance(t3[496:526, 724:778])
    bad_tonic_cr = contrast_ratio(float(np.percentile(bad_tonic, 85)), float(np.percentile(bad_tonic, 2)))

    return {
        "tab1_active_label": round(tab1_cr, 2),
        "tab2_active_label": round(tab2_cr, 2),
        "tab3_active_label": round(tab3_cr, 2),
        "inactive_tab_label": round(inact_cr, 2),
        "hovered_tile_ink_price": round(hov_price_cr, 2),
        "unaffordable_tile_pen_price": round(unaff_price_cr, 2),
        "fun_hovered_pen_price": round(fun_pen_cr, 2),
        "bad_grid_ink_price": round(bad_ink_cr, 2),
        "bad_hovered_short_tonic_price": round(bad_tonic_cr, 2),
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
    header_h = 112
    row_label_h = 34
    cols = 2
    rows = len(VIEWS)

    total_w = pad * (cols + 1) + cell_w * cols
    total_h = header_h + pad + rows * (row_label_h + cell_h + pad) + 28

    sheet = Image.new("RGB", (total_w, total_h), (24, 21, 19))
    draw = ImageDraw.Draw(sheet)
    f_title = load_font(24)
    f_sub = load_font(14)
    f_row = load_font(14)
    f_badge = load_font(13)

    draw.text(
        (pad, 14),
        "VR-Poker Shop Pass 10 — 3-Tab Interactive House-Card States (Hover, Short, Owned)",
        fill=(242, 232, 212),
        font=f_title,
    )
    fc = metrics["contrast"]["film"]
    sg = metrics["summary_gates"]
    draw.text(
        (pad, 48),
        "Left: FILM (16 spp, Join 37 ACES + G3 [1.13, 0.93, 0.93])   |   Right: ROUGH (1 spp)",
        fill=(196, 184, 162),
        font=f_sub,
    )
    draw.text(
        (pad, 72),
        f"Min Active Tab Contrast: {sg['min_active_tab_contrast_film']:.2f}:1 | "
        f"Min Price Contrast: {sg['min_price_contrast_film']:.2f}:1 | "
        f"Max Film-vs-Rough dE76: {sg['max_film_vs_rough_subject_delta_e']:.2f} | "
        f"Blown White: {sg['max_subject_blown_white_pct_film']:.2f}%",
        fill=(196, 184, 162),
        font=f_sub,
    )

    y = header_h
    for view_name, view_label in VIEWS:
        v_film = metrics["views"][view_name]["film"]
        dE = metrics["views"][view_name]["film_vs_rough_subject_delta_e"]
        extra = (
            f"[dE76: {dE:.2f} | Blown White: {v_film['subject_roi']['pct_blown_white_lum_ge_092']:.2f}% | "
            f"Max-Ch>=250: {v_film['subject_roi']['pct_pixels_ge_250']:.2f}%]"
        )
        draw.text((pad, y + 6), f"{view_label}  {extra}", fill=(235, 224, 200), font=f_row)
        y += row_label_h

        for c_idx, tier in enumerate(["film", "rough"]):
            img_path = RAW_DIR / f"{view_name}_{tier}.png"
            im = Image.open(img_path).convert("RGB").resize((cell_w, cell_h), Image.Resampling.LANCZOS)
            x = pad + c_idx * (cell_w + pad)
            sheet.paste(im, (x, y))
            tag = "FILM 16spp" if tier == "film" else "ROUGH 1spp"
            draw.rectangle([x + 8, y + 8, x + 124, y + 32], fill=(20, 17, 15))
            draw.text((x + 16, y + 12), tag, fill=(240, 228, 204), font=f_badge)

        y += cell_h + pad

    sheet.save(SHEET_PATH, quality=92)
    print(f"Saved proof sheet to {SHEET_PATH}")


def main() -> None:
    manifest = json.loads(MANIFEST_PATH.read_text())
    card_roi = (0.26, 0.22, 0.74, 0.78)

    views_out = {}
    max_de = 0.0
    max_bw_film = 0.0
    max_bw_rough = 0.0
    max_ge250_film = 0.0
    max_ge250_rough = 0.0

    loaded = {"film": {}, "rough": {}}
    for view_name, view_label in VIEWS:
        film_arr = load_rgb(RAW_DIR / f"{view_name}_film.png")
        rough_arr = load_rgb(RAW_DIR / f"{view_name}_rough.png")
        loaded["film"][view_name] = film_arr
        loaded["rough"][view_name] = rough_arr

        film_full = roi_stats(film_arr, (0.0, 0.0, 1.0, 1.0))
        film_subj = roi_stats(film_arr, card_roi)
        rough_full = roi_stats(rough_arr, (0.0, 0.0, 1.0, 1.0))
        rough_subj = roi_stats(rough_arr, card_roi)

        dE = delta_e76(tuple(film_subj["lab"]), tuple(rough_subj["lab"]))
        max_de = max(max_de, dE)
        max_bw_film = max(max_bw_film, film_subj["pct_blown_white_lum_ge_092"])
        max_bw_rough = max(max_bw_rough, rough_subj["pct_blown_white_lum_ge_092"])
        max_ge250_film = max(max_ge250_film, film_subj["pct_pixels_ge_250"])
        max_ge250_rough = max(max_ge250_rough, rough_subj["pct_pixels_ge_250"])

        views_out[view_name] = {
            "label": view_label,
            "subject_roi_norm": list(card_roi),
            "film": {"full_frame": film_full, "subject_roi": film_subj},
            "rough": {"full_frame": rough_full, "subject_roi": rough_subj},
            "film_vs_rough_subject_delta_e": dE,
        }

    film_contrast = measure_contrast(
        loaded["film"]["tab1_buy_it_again"],
        loaded["film"]["tab2_fun_and_games"],
        loaded["film"]["tab3_bad_ideas"],
    )
    rough_contrast = measure_contrast(
        loaded["rough"]["tab1_buy_it_again"],
        loaded["rough"]["tab2_fun_and_games"],
        loaded["rough"]["tab3_bad_ideas"],
    )

    active_tab_keys = ("tab1_active_label", "tab2_active_label", "tab3_active_label")
    price_keys = (
        "hovered_tile_ink_price",
        "unaffordable_tile_pen_price",
        "fun_hovered_pen_price",
        "bad_grid_ink_price",
        "bad_hovered_short_tonic_price",
    )
    min_tab_film = min(film_contrast[k] for k in active_tab_keys)
    min_tab_rough = min(rough_contrast[k] for k in active_tab_keys)
    min_price_film = min(film_contrast[k] for k in price_keys)
    min_price_rough = min(rough_contrast[k] for k in price_keys)

    metrics = {
        "pass": "shop_pass10",
        "method": "Live WebGL/Three.js render inside Join 37 room scene (src/world/lights.ts + src/world/look.ts)",
        "manifest_meta": {
            "preset": manifest["preset"],
            "seed": manifest["seed"],
            "frame": manifest["frame"],
            "width": manifest["width"],
            "height": manifest["height"],
        },
        "summary_gates": {
            "all_views_captured": len(views_out) == len(VIEWS),
            "zero_blown_white_highlights_film": max_bw_film == 0.0,
            "zero_blown_white_highlights_rough": max_bw_rough == 0.0,
            "max_subject_blown_white_pct_film": round(max_bw_film, 4),
            "max_subject_blown_white_pct_rough": round(max_bw_rough, 4),
            "max_subject_single_channel_ge_250_pct_film": round(max_ge250_film, 4),
            "max_subject_single_channel_ge_250_pct_rough": round(max_ge250_rough, 4),
            "min_active_tab_contrast_film": round(min_tab_film, 2),
            "min_active_tab_contrast_rough": round(min_tab_rough, 2),
            "min_price_contrast_film": round(min_price_film, 2),
            "min_price_contrast_rough": round(min_price_rough, 2),
            "all_contrast_ge_4_5_film": min(min_tab_film, min_price_film) >= 4.5,
            "all_contrast_ge_4_5_rough": min(min_tab_rough, min_price_rough) >= 4.5,
            "max_film_vs_rough_subject_delta_e": round(max_de, 2),
        },
        "contrast": {
            "film": film_contrast,
            "rough": rough_contrast,
        },
        "views": views_out,
    }

    METRICS_PATH.write_text(json.dumps(metrics, indent=2))
    print(f"Wrote metrics to {METRICS_PATH}")
    print(json.dumps(metrics["summary_gates"], indent=2))
    print("Film contrast:", json.dumps(film_contrast, indent=2))
    print("Rough contrast:", json.dumps(rough_contrast, indent=2))
    build_sheet(metrics)


if __name__ == "__main__":
    main()
