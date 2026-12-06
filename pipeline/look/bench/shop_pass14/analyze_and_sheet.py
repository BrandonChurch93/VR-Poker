#!/usr/bin/env python3
"""Compute live WebGL Join 37 film-tier metrics and build the Shop Pass 14 proof sheet."""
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
SHEET_PATH = BENCH_DIR / "shop_pass14_sheet.jpg"

DETAIL_VIEWS = [
    ("detail_afford_buy", "1. Detail Affordable ($100) — detailFocus: \"buy\""),
    ("detail_afford_back", "2. Detail Affordable ($100) — detailFocus: \"back\""),
    ("detail_short_buy", "3. Detail SHORT ($20) — detailFocus: \"buy\""),
    ("detail_short_back", "4. Detail SHORT ($20) — detailFocus: \"back\""),
]
ROOM_VIEW = ("room_v1_active_props", "5. room.v1 — All 18 Active 3D Props Seated on Felt (ACTIVE_PROP_SLOTS, 0 AABB collisions)")

# Tight crop around the house card in the 1280x720 close-up shots so focus rings read clearly.
CARD_CROP = (280, 100, 1000, 620)  # 720x520


def srgb_to_linear(c: np.ndarray) -> np.ndarray:
    c = c / 255.0
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def rel_luminance(rgb: np.ndarray) -> np.ndarray:
    lin = srgb_to_linear(rgb.astype(np.float64))
    return 0.2126 * lin[..., 0] + 0.7152 * lin[..., 1] + 0.0722 * lin[..., 2]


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
    lum = rel_luminance(crop)
    pct_lum_ge_092 = round(float((lum >= 0.92).mean() * 100.0), 4)
    return {
        "mean_rgb": mean_rgb,
        "max_rgb": max_rgb,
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

    shot_metrics: dict[str, dict] = {}
    arrays: dict[str, np.ndarray] = {}

    for name, _ in DETAIL_VIEWS + [ROOM_VIEW]:
        path = RAW_DIR / f"{name}_film.png"
        arr = load_rgb(path)
        arrays[name] = arr
        full = roi_stats(arr, (0.0, 0.0, 1.0, 1.0))
        card = roi_stats(arr, (0.28, 0.18, 0.72, 0.82)) if name.startswith("detail_") else None
        shot_metrics[name] = {"full": full}
        if card is not None:
            shot_metrics[name]["card_roi"] = card

    # Focus-ring visual delta between buy and back focus in affordable & SHORT states
    afford_diff = np.abs(
        arrays["detail_afford_buy"].astype(np.int16) - arrays["detail_afford_back"].astype(np.int16)
    ).max(axis=-1)
    short_diff = np.abs(
        arrays["detail_short_buy"].astype(np.int16) - arrays["detail_short_back"].astype(np.int16)
    ).max(axis=-1)

    focus_deltas = {
        "afford_buy_vs_back_changed_pixels_gt15": int((afford_diff > 15).sum()),
        "afford_buy_vs_back_max_channel_delta": int(afford_diff.max()),
        "short_buy_vs_back_changed_pixels_gt15": int((short_diff > 15).sum()),
        "short_buy_vs_back_max_channel_delta": int(short_diff.max()),
    }

    max_blown_white = max(
        shot_metrics[n]["full"]["pct_blown_white_lum_ge_092"] for n in shot_metrics
    )

    metrics = {
        "pass": "shop_pass14",
        "tier": "film",
        "samples": manifest["tiers"]["film"]["samples"],
        "max_blown_white_pct": max_blown_white,
        "focus_deltas": focus_deltas,
        "shots": shot_metrics,
    }
    METRICS_PATH.write_text(json.dumps(metrics, indent=2) + "\n")

    # Compose proof sheet: 1640px wide
    # Row 0: Header banner
    # Row 1: detail_afford_buy | detail_afford_back (each 780x563)
    # Row 2: detail_short_buy  | detail_short_back  (each 780x563)
    # Row 3: room_v1_active_props (full width 1580x889)
    pad = 24
    col_gap = 20
    panel_w = 780
    crop_w = CARD_CROP[2] - CARD_CROP[0]
    crop_h = CARD_CROP[3] - CARD_CROP[1]
    panel_h = round(panel_w * crop_h / crop_w)  # 563
    label_h = 38

    hero_w = panel_w * 2 + col_gap  # 1580
    hero_h = round(hero_w * 720 / 1280)  # 889

    header_h = 96
    sheet_w = hero_w + pad * 2  # 1628
    sheet_h = (
        header_h
        + (label_h + panel_h + pad) * 2
        + (label_h + hero_h + pad)
    )

    sheet = Image.new("RGB", (sheet_w, sheet_h), (18, 16, 15))
    draw = ImageDraw.Draw(sheet)

    font_title = load_font(26)
    font_sub = load_font(16)
    font_label = load_font(17)
    font_meta = load_font(14)

    draw.text(
        (pad, 18),
        "VR-Poker Shop Pass 14 — Join 37 Film-Tier Proof Sheet (16 spp, G3 Grade)",
        fill=(235, 222, 196),
        font=font_title,
    )
    draw.text(
        (pad, 54),
        (
            f"Detail focus rings (buy vs back, affordable & SHORT) + room.v1 all-18 ACTIVE_PROP_SLOTS  |  "
            f"Max blown white: {max_blown_white:.2f}%  |  "
            f"Focus delta px: afford={focus_deltas['afford_buy_vs_back_changed_pixels_gt15']}, "
            f"short={focus_deltas['short_buy_vs_back_changed_pixels_gt15']}"
        ),
        fill=(182, 168, 144),
        font=load_font(14),
    )

    # Draw 2x2 Detail View grid
    for idx, (name, title) in enumerate(DETAIL_VIEWS):
        row = idx // 2
        col = idx % 2
        x = pad + col * (panel_w + col_gap)
        y = header_h + row * (label_h + panel_h + pad)

        st = shot_metrics[name]["full"]
        meta = f"blown={st['pct_blown_white_lum_ge_092']:.2f}%  maxRGB={st['max_rgb']}"
        draw.text((x, y + 7), title, fill=(232, 218, 190), font=load_font(15))
        draw.text((x + panel_w - 265, y + 9), meta, fill=(162, 198, 156), font=load_font(13))

        im = Image.open(RAW_DIR / f"{name}_film.png").convert("RGB").crop(CARD_CROP)
        im = im.resize((panel_w, panel_h), Image.Resampling.LANCZOS)
        sheet.paste(im, (x, y + label_h))
        draw.rectangle([x, y + label_h, x + panel_w - 1, y + label_h + panel_h - 1], outline=(78, 68, 56), width=2)

    # Draw room.v1 hero panel
    ry = header_h + 2 * (label_h + panel_h + pad)
    r_name, r_title = ROOM_VIEW
    rst = shot_metrics[r_name]["full"]
    rmeta = f"blown={rst['pct_blown_white_lum_ge_092']:.2f}%  maxRGB={rst['max_rgb']}"
    draw.text((pad, ry + 6), r_title, fill=(232, 218, 190), font=font_label)
    draw.text((pad + hero_w - 290, ry + 9), rmeta, fill=(162, 198, 156), font=font_meta)

    rim = Image.open(RAW_DIR / f"{r_name}_film.png").convert("RGB").resize((hero_w, hero_h), Image.Resampling.LANCZOS)
    sheet.paste(rim, (pad, ry + label_h))
    draw.rectangle([pad, ry + label_h, pad + hero_w - 1, ry + label_h + hero_h - 1], outline=(78, 68, 56), width=2)

    sheet.save(SHEET_PATH, quality=92, optimize=True)
    print(f"Wrote {SHEET_PATH} ({sheet_w}x{sheet_h})")
    print(json.dumps({"max_blown_white_pct": max_blown_white, "focus_deltas": focus_deltas}, indent=2))


if __name__ == "__main__":
    main()
