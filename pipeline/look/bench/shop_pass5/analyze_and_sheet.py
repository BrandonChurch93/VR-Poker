#!/usr/bin/env python3
"""Compute live WebGL metrics and build the Shop Pass 5 comparison sheet."""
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
SHEET_PATH = BENCH_DIR / "shop_pass5_sheet.jpg"

VIEWS = [
    ("seat_front_grid", "1. Player Seat Front View (Open House Card Clear of Resting Hands)"),
    ("card_front_grid", "2. House Card Grid (Buy it again — 6 Tiles, Larger Prices)"),
    ("card_detail_affordable", "3. Detail View — Affordable BUY ($30 <= $200)"),
    ("card_detail_short", "4. Detail View — Short-Funds Struck BUY ($50 > $20)"),
    ("props_closeup", "5. Close-Up — 12 3D Shop Props on Lit Felt Tray"),
    ("lamp_out", "6. Lamp-Out Proof (?lamp=0) — Card & 12 Props"),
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


def measure_card_contrast(grid_arr: np.ndarray, aff_arr: np.ndarray, short_arr: np.ndarray) -> dict:
    """Measure live rendered contrast ratios directly from WebGL pixels on card close-ups."""
    # 1. Card stock background sample (clean margin inside detail view)
    stock_lum = float(np.median(rel_luminance(aff_arr[265:300, 620:880])))

    # 2. Active tab (top-left crimson tab in grid view): background crimson vs cream text
    tab_crop = grid_arr[186:232, 368:542]
    tab_lum = rel_luminance(tab_crop)
    tab_bg_lum = float(np.percentile(tab_lum, 20))
    tab_fg_lum = float(np.percentile(tab_lum, 98))

    # 3. 6-tile grid price (top-left tile ink price $10 on tile stock)
    grid_ink_crop = grid_arr[350:380, 488:535]
    grid_ink_lum = rel_luminance(grid_ink_crop)
    grid_tile_bg_lum = float(np.percentile(grid_ink_lum, 85))
    grid_ink_fg_lum = float(np.percentile(grid_ink_lum, 2))

    # 4. 6-tile grid repriced blue pen price (top-center tile $20 on tile stock)
    grid_pen_crop = grid_arr[350:380, 680:724]
    grid_pen_lum = rel_luminance(grid_pen_crop)
    grid_pen_bg_lum = float(np.percentile(grid_pen_lum, 85))
    grid_pen_fg_lum = float(np.percentile(grid_pen_lum, 2))

    # 5. Item title dark ink on card stock (Hair tonic)
    title_crop = aff_arr[225:255, 610:770]
    title_lum = rel_luminance(title_crop)
    title_fg_lum = float(np.percentile(title_lum, 2))

    # 6. Pen-blue corrected price ($30) on card stock in detail view
    pen_crop = aff_arr[290:322, 660:725]
    pen_lum = rel_luminance(pen_crop)
    pen_fg_lum = float(np.percentile(pen_lum, 3))

    # 7. Affordable BUY button (crimson bg vs cream text)
    buy_crop = aff_arr[358:428, 614:908]
    buy_lum = rel_luminance(buy_crop)
    buy_bg_lum = float(np.percentile(buy_lum, 25))
    buy_fg_lum = float(np.percentile(buy_lum, 99))

    # 8. Short-funds struck BUY button (muted bg vs dark text / crimson strike)
    sbuy_crop = short_arr[358:428, 614:908]
    sbuy_lum = rel_luminance(sbuy_crop)
    sbuy_bg_lum = float(np.percentile(sbuy_lum, 70))
    sbuy_fg_lum = float(np.percentile(sbuy_lum, 2))

    # 9. BACK button (card stock bg vs dark ink)
    back_crop = aff_arr[446:516, 614:908]
    back_lum = rel_luminance(back_crop)
    back_bg_lum = float(np.percentile(back_lum, 70))
    back_fg_lum = float(np.percentile(back_lum, 1))

    return {
        "card_stock_luminance": round(stock_lum, 4),
        "active_tab_text_on_crimson": round(contrast_ratio(tab_fg_lum, tab_bg_lum), 2),
        "grid_ink_price_on_tile": round(contrast_ratio(grid_ink_fg_lum, grid_tile_bg_lum), 2),
        "grid_pen_price_on_tile": round(contrast_ratio(grid_pen_fg_lum, grid_pen_bg_lum), 2),
        "title_ink_on_stock": round(contrast_ratio(title_fg_lum, stock_lum), 2),
        "pen_blue_price_on_stock": round(contrast_ratio(pen_fg_lum, stock_lum), 2),
        "affordable_buy_text_on_crimson": round(contrast_ratio(buy_fg_lum, buy_bg_lum), 2),
        "short_funds_strike_and_text_on_muted": round(contrast_ratio(sbuy_fg_lum, sbuy_bg_lum), 2),
        "back_button_ink_on_stock": round(contrast_ratio(back_fg_lum, back_bg_lum), 2),
        "affordable_vs_short_buy_bg_delta_L": round(abs(buy_bg_lum - sbuy_bg_lum), 4),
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
        "VR-Poker Shop Pass 5 — Hand Clearance, Grid Price Legibility & Lamp-Out Proof",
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
        f"Film Contrast — Grid Ink: {fc['grid_ink_price_on_tile']}:1 | Grid Pen: {fc['grid_pen_price_on_tile']}:1 | "
        f"Detail Pen: {fc['pen_blue_price_on_stock']}:1 | Blown White: {sg['max_subject_blown_white_pct_film']:.2f}% | "
        f"Lamp-Out Mean Y: {sg['lamp_out_subject_mean_luminance_film']:.4f}",
        fill=(196, 184, 162),
        font=f_sub,
    )

    y = header_h
    for view_name, view_label in VIEWS:
        v_film = metrics["views"][view_name]["film"]
        dE = metrics["views"][view_name]["film_vs_rough_subject_delta_e"]
        if view_name == "lamp_out":
            extra = (
                f"[Film vs Rough dE: {dE:.2f} | Mean Y: {v_film['subject_roi']['mean_luminance']:.4f} | "
                f"P99 Y: {v_film['subject_roi']['p99_luminance']:.4f} | Max RGB: {v_film['subject_roi']['max_rgb']}]"
            )
        else:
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
        "seat_front_grid": (0.435, 0.645, 0.545, 0.745),   # open house card centered between resting hands
        "card_front_grid": (0.26, 0.22, 0.74, 0.78),       # full house card close-up
        "card_detail_affordable": (0.26, 0.22, 0.74, 0.78),
        "card_detail_short": (0.26, 0.22, 0.74, 0.78),
        "props_closeup": (0.10, 0.17, 0.90, 0.78),         # 12 shop props + felt tray
        "lamp_out": (0.39, 0.57, 0.61, 0.79),              # house card under ?lamp=0 (plus props ROI below)
    }
    lamp_out_props_roi = (0.22, 0.35, 0.78, 0.55)          # 12 3D shop props on felt tray under ?lamp=0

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
        "film": measure_card_contrast(
            arrays[("card_front_grid", "film")],
            arrays[("card_detail_affordable", "film")],
            arrays[("card_detail_short", "film")],
        ),
        "rough": measure_card_contrast(
            arrays[("card_front_grid", "rough")],
            arrays[("card_detail_affordable", "rough")],
            arrays[("card_detail_short", "rough")],
        ),
    }

    lit_views = [v for k, v in views_out.items() if k != "lamp_out"]
    max_subject_blown_film = max(v["film"]["subject_roi"]["pct_pixels_ge_250"] for v in lit_views)
    max_subject_blown_rough = max(v["rough"]["subject_roi"]["pct_pixels_ge_250"] for v in lit_views)
    max_subject_blown_white_film = max(
        v["film"]["subject_roi"]["pct_blown_white_lum_ge_092"] for v in lit_views
    )
    max_subject_blown_white_rough = max(
        v["rough"]["subject_roi"]["pct_blown_white_lum_ge_092"] for v in lit_views
    )
    lamp_out_mean_film = views_out["lamp_out"]["film"]["subject_roi"]["mean_luminance"]
    lamp_out_p99_film = views_out["lamp_out"]["film"]["subject_roi"]["p99_luminance"]
    lamp_out_props_film = roi_stats(arrays[("lamp_out", "film")], lamp_out_props_roi)
    lamp_out_props_rough = roi_stats(arrays[("lamp_out", "rough")], lamp_out_props_roi)
    views_out["lamp_out"]["film"]["props_roi"] = lamp_out_props_film
    views_out["lamp_out"]["rough"]["props_roi"] = lamp_out_props_rough
    lit_card_mean_film = views_out["card_front_grid"]["film"]["subject_roi"]["mean_luminance"]
    lamp_out_darkening_ratio = round(lit_card_mean_film / max(lamp_out_mean_film, 1e-6), 2)

    metrics = {
        "pass": "shop_pass5",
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
            "grid_price_contrast_ge_7_film": (
                contrast["film"]["grid_ink_price_on_tile"] >= 7.0
                and contrast["film"]["grid_pen_price_on_tile"] >= 7.0
            ),
            "lamp_out_card_mean_luminance_film": lamp_out_mean_film,
            "lamp_out_card_p99_luminance_film": lamp_out_p99_film,
            "lamp_out_props_mean_luminance_film": lamp_out_props_film["mean_luminance"],
            "lamp_out_props_p99_luminance_film": lamp_out_props_film["p99_luminance"],
            "lamp_out_subject_mean_luminance_film": lamp_out_mean_film,
            "lamp_out_darkening_ratio_vs_lit_card": lamp_out_darkening_ratio,
            "lamp_out_cleanly_dark_no_emissive_glow": (
                lamp_out_mean_film < 0.03
                and lamp_out_p99_film < 0.06
                and lamp_out_props_film["mean_luminance"] < 0.03
            ),
            "max_film_vs_rough_subject_delta_e": max(
                v["film_vs_rough_subject_delta_e"] for v in views_out.values()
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
