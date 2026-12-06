#!/usr/bin/env python3
"""Compute live WebGL metrics and build the Shop Pass 8 proof sheet."""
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
SHEET_PATH = BENCH_DIR / "shop_pass8_sheet.jpg"

VIEWS = [
    ("pass8_tray_overview", "1. 6 Upgraded 3D PBR Props on Lit Felt Tray — Overview (whiskey, beer, glass / lighter, dice, peanuts)"),
    ("pass8_tray_low_angle", "2. 6 Upgraded 3D PBR Props on Lit Felt Tray — Low Hero Angle"),
    ("pass8_active_felt", "3. All 6 Upgraded Props Live on ACTIVE_PROP_SLOTS (Zero Table Collisions)"),
    ("pass8_lamp_out", "4. Lamp-Out Proof (?lamp=0) — Zero Emissive Glow on 6 Props & Tray"),
]

# Central felt tray + 6 props ROI in pass8_tray_overview and pass8_lamp_out frames (strictly inside tray, excluding background unlit stand-ins)
TRAY_ROI = (0.18, 0.34, 0.82, 0.82)


def srgb_to_linear(c: np.ndarray) -> np.ndarray:
    c = c / 255.0
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def rel_luminance(rgb: np.ndarray) -> np.ndarray:
    lin = srgb_to_linear(rgb.astype(np.float64))
    return 0.2126 * lin[..., 0] + 0.7152 * lin[..., 1] + 0.0722 * lin[..., 2]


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


def load_font(size: int) -> ImageFont.ImageFont:
    for p in [
        "/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    ]:
        if Path(p).exists():
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def main() -> None:
    manifest = json.loads(MANIFEST_PATH.read_text())
    shot_meta = {}
    for tier in ("film", "rough"):
        for s in manifest["tiers"][tier]["shots"]:
            shot_meta[(s["name"], tier)] = s

    metrics: dict = {
        "pass": "shop_pass8",
        "baseline_commit": "db530710",
        "upgraded_props": ["lighter", "whiskey_bottle", "glass", "beer", "dice", "peanuts"],
        "catalog_bespoke_count": 18,
        "preset": manifest["preset"],
        "seed": manifest["seed"],
        "frame": manifest["frame"],
        "resolution": [manifest["width"], manifest["height"]],
        "views": {},
        "summary": {},
    }

    for name, label in VIEWS:
        film_arr = load_rgb(RAW_DIR / f"{name}_film.png")
        rough_arr = load_rgb(RAW_DIR / f"{name}_rough.png")

        full_film = roi_stats(film_arr, (0.0, 0.0, 1.0, 1.0))
        full_rough = roi_stats(rough_arr, (0.0, 0.0, 1.0, 1.0))
        dE = delta_e76(tuple(full_film["lab"]), tuple(full_rough["lab"]))

        entry = {
            "label": label,
            "film": full_film,
            "rough": full_rough,
            "film_vs_rough_delta_e76": dE,
            "film_draw_seconds": shot_meta[(name, "film")]["drawSeconds"],
            "rough_draw_seconds": shot_meta[(name, "rough")]["drawSeconds"],
            "film_calls": shot_meta[(name, "film")]["stats"]["calls"],
            "film_triangles": shot_meta[(name, "film")]["stats"]["triangles"],
        }
        if name in ("pass8_tray_overview", "pass8_lamp_out"):
            entry["tray_roi_film"] = roi_stats(film_arr, TRAY_ROI)
            entry["tray_roi_rough"] = roi_stats(rough_arr, TRAY_ROI)
        metrics["views"][name] = entry

    max_blown = max(v["film"]["pct_blown_white_lum_ge_092"] for v in metrics["views"].values())
    max_de = max(v["film_vs_rough_delta_e76"] for v in metrics["views"].values())
    lamp_out_tray = metrics["views"]["pass8_lamp_out"]["tray_roi_film"]
    lit_tray = metrics["views"]["pass8_tray_overview"]["tray_roi_film"]
    metrics["summary"] = {
        "max_blown_white_pct_film": max_blown,
        "max_film_vs_rough_delta_e76": max_de,
        "lit_tray_mean_luminance_film": lit_tray["mean_luminance"],
        "lamp_out_tray_mean_luminance_film": lamp_out_tray["mean_luminance"],
        "lamp_out_tray_p99_luminance_film": lamp_out_tray["p99_luminance"],
        "lamp_out_tray_max_rgb_film": lamp_out_tray["max_rgb"],
        "page_errors_film": len(manifest["tiers"]["film"]["pageErrors"]),
        "page_errors_rough": len(manifest["tiers"]["rough"]["pageErrors"]),
    }

    METRICS_PATH.write_text(json.dumps(metrics, indent=2) + "\n")
    print(f"Wrote {METRICS_PATH}")

    # Build 4-row comparison sheet (Left = FILM 16spp, Right = ROUGH 1spp)
    panel_w, panel_h = 620, 349
    pad = 16
    row_header_h = 30
    top_header_h = 84
    sheet_w = pad * 3 + panel_w * 2
    sheet_h = top_header_h + len(VIEWS) * (row_header_h + panel_h + pad) + pad

    sheet = Image.new("RGB", (sheet_w, sheet_h), (24, 21, 18))
    draw = ImageDraw.Draw(sheet)
    f_title = load_font(22)
    f_sub = load_font(13)
    f_row = load_font(13)
    f_badge = load_font(12)

    draw.text(
        (pad, 14),
        "VR-Poker Shop Pass 8 — All 18 Bespoke 3D PBR Props (6 Buy-It-Again Upgrades + Lamp-Out Proof)",
        fill=(242, 232, 212),
        font=f_title,
    )
    draw.text(
        (pad, 44),
        (
            f"Left: FILM (16 spp, ACES + G3) | Right: ROUGH (1 spp) | "
            f"Max Film-vs-Rough dE: {max_de:.2f} | Blown White: {max_blown:.2f}%"
        ),
        fill=(196, 182, 158),
        font=f_sub,
    )
    draw.text(
        (pad, 62),
        (
            f"Lamp-Out Tray ROI (?lamp=0): Mean Y={lamp_out_tray['mean_luminance']:.4f}, "
            f"P99 Y={lamp_out_tray['p99_luminance']:.4f}, Max RGB={lamp_out_tray['max_rgb']} "
            f"(vs Lit Tray Mean Y={lit_tray['mean_luminance']:.4f})"
        ),
        fill=(218, 198, 156),
        font=f_sub,
    )

    y = top_header_h
    for name, label in VIEWS:
        v = metrics["views"][name]
        if name == "pass8_lamp_out":
            tr = v["tray_roi_film"]
            meta_line = (
                f"{label}   [dE: {v['film_vs_rough_delta_e76']:.2f} | "
                f"Tray Mean Y: {tr['mean_luminance']:.4f} | Max RGB: {tr['max_rgb']}]"
            )
        else:
            meta_line = (
                f"{label}   [dE: {v['film_vs_rough_delta_e76']:.2f} | "
                f"Blown: {v['film']['pct_blown_white_lum_ge_092']:.2f}% | "
                f"Calls: {v['film_calls']}]"
            )
        draw.text((pad, y + 6), meta_line, fill=(235, 224, 204), font=f_row)
        y += row_header_h

        for col, (tier, badge, badge_bg) in enumerate([
            ("film", "FILM 16spp", (132, 23, 21)),
            ("rough", "ROUGH 1spp", (66, 56, 46)),
        ]):
            img = Image.open(RAW_DIR / f"{name}_{tier}.png").convert("RGB")
            img = img.resize((panel_w, panel_h), Image.Resampling.LANCZOS)
            x = pad + col * (panel_w + pad)
            sheet.paste(img, (x, y))
            draw.rectangle([x, y, x + 98, y + 22], fill=badge_bg)
            draw.text((x + 8, y + 4), badge, fill=(244, 238, 224), font=f_badge)

        y += panel_h + pad

    sheet.save(SHEET_PATH, quality=92)
    print(f"Wrote {SHEET_PATH} ({sheet_w}x{sheet_h})")


if __name__ == "__main__":
    main()
