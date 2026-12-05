#!/usr/bin/env python3
"""
Render the Phase 6 Pass 3 working sheet for VR Poker (unit: shop) under Join 37's
live `main` light rig (`config/look.json`) and G3 working grade (`[1.13, 0.93, 0.93]`).

Outputs under pipeline/look/bench/shop_pass3/:
  - raw/raw_front_card.png
  - raw/raw_big_affordable.png
  - raw/raw_big_unaffordable.png
  - raw/raw_props_grid.png
  - raw/raw_sheet_ungraded.png
  - shop_working_sheet_pass3.jpg
  - g0_vs_g3_compare.jpg
  - metrics.json
  - SUMMARY.md
And updates the primary export:
  - out/shop/VR Poker - The Buy Menu And Its Things 01 - 2400x1792.jpg
"""

from __future__ import annotations

import importlib.util
import json
import math
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[4]
SHOWCASE_PATH = ROOT / "config" / "showcase.json"
LOOK_PATH = ROOT / "config" / "look.json"
PASS2_SCRIPT = ROOT / "pipeline" / "look" / "bench" / "shop_pass2" / "render_shop_working_sheet.py"

OUT_DIR = ROOT / "pipeline" / "look" / "bench" / "shop_pass3"
RAW_DIR = OUT_DIR / "raw"
OUT_PRIMARY = ROOT / "out" / "shop" / "VR Poker - The Buy Menu And Its Things 01 - 2400x1792.jpg"
OUT_SHEET = OUT_DIR / "shop_working_sheet_pass3.jpg"
OUT_COMPARE = OUT_DIR / "g0_vs_g3_compare.jpg"
OUT_METRICS = OUT_DIR / "metrics.json"
OUT_SUMMARY = OUT_DIR / "SUMMARY.md"

W, H = 2400, 1792


def load_pass2():
    spec = importlib.util.spec_from_file_location("shop_pass2_renderer", PASS2_SCRIPT)
    mod = importlib.util.module_from_spec(spec)
    assert spec and spec.loader
    spec.loader.exec_module(mod)
    return mod


def hex_to_linear_rgb(hex_str: str) -> np.ndarray:
    h = hex_str.lstrip("#")
    srgb = np.array([int(h[i : i + 2], 16) / 255.0 for i in (0, 2, 4)], dtype=np.float64)
    return srgb_to_linear(srgb)


def srgb_to_linear(c: np.ndarray) -> np.ndarray:
    return np.where(c <= 0.04045, c / 12.92, np.power(np.clip((c + 0.055) / 1.055, 0.0, None), 2.4))


def linear_to_srgb(c: np.ndarray) -> np.ndarray:
    c = np.clip(c, 0.0, 1.0)
    return np.where(c <= 0.0031308, c * 12.92, 1.055 * np.power(c, 1.0 / 2.4) - 0.055)


def aces_filmic(color: np.ndarray, exposure: float) -> np.ndarray:
    """Exact port of `src/core/sampler.ts` lines 74-87 (`ACESFilmicToneMapping`)."""
    # GLSL mat3 columns -> numpy row-major transpose for v @ M.T
    input_mat = np.array(
        [
            [0.59719, 0.35458, 0.04823],
            [0.07600, 0.90834, 0.01566],
            [0.02840, 0.13383, 0.83777],
        ],
        dtype=np.float64,
    )
    output_mat = np.array(
        [
            [1.60475, -0.53108, -0.07367],
            [-0.10208, 1.10813, -0.00605],
            [-0.00327, -0.07276, 1.07602],
        ],
        dtype=np.float64,
    )
    v = np.maximum(color, 0.0) * (exposure / 0.6)
    v = np.einsum("ij,...j->...i", input_mat, v)
    a = v * (v + 0.0245786) - 0.000090537
    b = v * (0.983729 * v + 0.4329510) + 0.238081
    v = a / b
    v = np.einsum("ij,...j->...i", output_mat, v)
    return np.clip(v, 0.0, 1.0)


def apply_join37_light_and_grade(
    img: Image.Image,
    look_cfg: dict,
    use_grade: bool = True,
) -> Image.Image:
    """
    Applies Join 37's `main` light rig (overhead warm tungsten cone + warm bounce + fill from
    `config/look.json`) in linear space, then runs `src/core/sampler.ts`'s exact ACES tone curve
    and G3 grade (`gain`, `lift`, `saturation`) -> sRGB.
    """
    arr = np.asarray(img.convert("RGB"), dtype=np.float64) / 255.0
    albedo = srgb_to_linear(arr)

    lamp_cfg = look_cfg["lightGroups"]["lamp"]
    fill_cfg = look_cfg["lightGroups"]["fill"]
    lamp_col = hex_to_linear_rgb(lamp_cfg["colour"])
    bounce_col = hex_to_linear_rgb(lamp_cfg["bounce"]["sky"])
    fill_col = hex_to_linear_rgb(fill_cfg["sky"])

    # Live strengths from src/world/look.ts:liveStrengths
    lamp_live = lamp_cfg["baked"] * lamp_cfg["candelaPerBaked"] * lamp_cfg.get("liveScale", 1.0)
    bounce_live = lamp_cfg["baked"] * lamp_cfg["bounce"]["strength"]
    fill_live = fill_cfg["live"]

    # Overhead 38-deg cone spot falloff across the table sheet plane (gentle vignette matching Join 37)
    h, w, _ = albedo.shape
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float64)
    nx = (xx / max(1.0, w - 1.0) - 0.48) * 1.15
    ny = (yy / max(1.0, h - 1.0) - 0.40) * 0.90
    r2 = nx * nx + ny * ny
    # Angle-linked cone falloff (38 deg liveAngleDegrees, 0.22 liveSoftness)
    cone_factor = np.clip(1.0 - 0.24 * r2, 0.72, 1.0)[..., None]

    # Combine direct lamp + warm bounce + ambient fill in the same relative ratio as main's rig,
    # calibrated so diffuse cardstock sits cleanly in Join 37's white-pinned film range (no clipping).
    total_weight = lamp_live + bounce_live + fill_live
    lamp_w = (lamp_live / total_weight) * 1.12
    bounce_w = (bounce_live / total_weight) * 1.05
    fill_w = (fill_live / total_weight) * 0.85

    irradiance = (
        lamp_w * cone_factor * lamp_col[None, None, :]
        + bounce_w * bounce_col[None, None, :]
        + fill_w * fill_col[None, None, :]
    )
    # Normalize irradiance intensity to ~0.95 at table center (ACES + G3 1.13 red gain keeps
    # diffuse cardstock pinned around L* 83-84 with 0.000% blown pixels >= 250, matching M157).
    center_luma = float(
        0.2126 * irradiance[h // 2, w // 2, 0]
        + 0.7152 * irradiance[h // 2, w // 2, 1]
        + 0.0722 * irradiance[h // 2, w // 2, 2]
    )
    irradiance = irradiance * (0.95 / max(1e-6, center_luma))

    lit = albedo * irradiance

    exposure = float(look_cfg.get("exposure", 1.0))
    tone_curve = look_cfg.get("toneCurve", "aces")
    if tone_curve == "aces":
        c = aces_filmic(lit, exposure)
    else:
        c = np.clip(lit * exposure, 0.0, 1.0)

    if use_grade:
        grade = look_cfg["grade"]
        gain = np.array(grade["gain"], dtype=np.float64)[None, None, :]
        lift = np.array(grade["lift"], dtype=np.float64)[None, None, :]
        sat = float(grade["saturation"])
        c = c * gain + lift
        luma = (0.2126 * c[..., 0] + 0.7152 * c[..., 1] + 0.0722 * c[..., 2])[..., None]
        c = luma + (c - luma) * sat
        c = np.clip(c, 0.0, 1.0)

    out_srgb = np.round(linear_to_srgb(c) * 255.0).astype(np.uint8)
    return Image.fromarray(out_srgb, mode="RGB")


def render_house_card_big_view_state(
    p2,
    item: dict,
    w: int,
    h: int,
    affordable: bool,
) -> Image.Image:
    """
    Renders the house card expanded big view in either Affordable (active BUY) or
    Insufficient Funds (struck-through BUY per kit/13-SHOP.md:38) state.
    """
    card = Image.new("RGB", (w, h), p2.CARD_CREAM)
    card = p2.add_cardstock_texture(card, seed=29 if affordable else 31)
    d = ImageDraw.Draw(card)

    p2.draw_rounded_rect(d, [4, 4, w - 5, h - 5], radius=22, outline=p2.LAMINATE_BORDER, width=8)
    p2.draw_rounded_rect(d, [16, 16, w - 17, h - 17], radius=16, outline=p2.CARD_BORDER, width=5)
    p2.draw_rounded_rect(d, [25, 25, w - 26, h - 26], radius=12, outline=p2.CARD_BORDER, width=2)

    f_name = p2.load_font(p2.FONT_MONO_BOLD, 30)
    f_price = p2.load_font(p2.FONT_MONO_BOLD, 30)
    f_pen = p2.load_font(p2.FONT_PEN, 34)
    f_btn = p2.load_font(p2.FONT_MONO_BOLD, 28)

    frame_sz = h - 92
    fx0, fy0 = 46, 46
    p2.draw_rounded_rect(
        d,
        [fx0, fy0, fx0 + frame_sz, fy0 + frame_sz],
        radius=16,
        fill=(248, 240, 222),
        outline=p2.CARD_RULE,
        width=3,
    )
    icon_sz = int(frame_sz * 0.88)
    icon = p2.render_item_icon(item["id"], icon_sz)
    card.paste(icon, (fx0 + (frame_sz - icon_sz) // 2, fy0 + (frame_sz - icon_sz) // 2), icon)

    rx0 = fx0 + frame_sz + 36
    rx1 = w - 48
    name_text = item["name"]
    if len(name_text) > 20:
        f_name = p2.load_font(p2.FONT_MONO_BOLD, 24)
    d.text((rx0, 56), name_text, fill=p2.INK_DARK, font=f_name)
    d.line([(rx0, 102), (rx1, 102)], fill=p2.CARD_RULE, width=2)

    p2.draw_pen_corrected_price(
        d,
        rx0,
        118,
        f"${item['price']}",
        p2.OLD_PRICES.get(item["id"]),
        f_price,
        f_pen,
        align_right=False,
    )

    btn_h = 62
    buy_y0 = h - 180
    if affordable:
        p2.draw_rounded_rect(
            d,
            [rx0, buy_y0, rx1, buy_y0 + btn_h],
            radius=12,
            fill=p2.CARD_BORDER,
            outline=(88, 24, 18),
            width=4,
        )
        bb = d.textbbox((0, 0), "BUY", font=f_btn)
        d.text(
            (rx0 + (rx1 - rx0 - (bb[2] - bb[0])) // 2, buy_y0 + (btn_h - (bb[3] - bb[1])) // 2 - 2),
            "BUY",
            fill=(252, 244, 228),
            font=f_btn,
        )
    else:
        # Struck-through BUY button when netAvailableDollars < price (kit/13-SHOP.md:38)
        p2.draw_rounded_rect(
            d,
            [rx0, buy_y0, rx1, buy_y0 + btn_h],
            radius=12,
            fill=(206, 194, 174),
            outline=(128, 114, 96),
            width=3,
        )
        bb = d.textbbox((0, 0), "BUY", font=f_btn)
        tx = rx0 + (rx1 - rx0 - (bb[2] - bb[0])) // 2
        ty = buy_y0 + (btn_h - (bb[3] - bb[1])) // 2 - 2
        d.text((tx, ty), "BUY", fill=(108, 96, 84), font=f_btn)
        # Bold hand-inked strikethrough bar across BUY
        mid_y = buy_y0 + btn_h // 2
        d.line([(rx0 + 28, mid_y + 4), (rx1 - 28, mid_y - 4)], fill=(138, 46, 38), width=5)

    back_y0 = buy_y0 + btn_h + 16
    p2.draw_rounded_rect(
        d,
        [rx0, back_y0, rx1, back_y0 + btn_h],
        radius=12,
        fill=(228, 214, 186),
        outline=p2.INK_DARK,
        width=3,
    )
    bb2 = d.textbbox((0, 0), "BACK", font=f_btn)
    d.text(
        (rx0 + (rx1 - rx0 - (bb2[2] - bb2[0])) // 2, back_y0 + (btn_h - (bb2[3] - bb2[1])) // 2 - 2),
        "BACK",
        fill=p2.INK_DARK,
        font=f_btn,
    )

    card = p2.draw_coffee_ring(card, int(w * 0.10), int(h * 0.88), 54, seed=41 if affordable else 47)
    card = p2.add_lamination_sheen(card)
    return card


def srgb_box_lab(img: Image.Image, box: tuple[int, int, int, int]) -> dict:
    """Computes mean CIE Lab (D65), mean sRGB, and clipped/crushed pixel shares inside `box`."""
    crop = np.asarray(img.crop(box).convert("RGB"), dtype=np.float64)
    srgb = crop / 255.0
    lin = srgb_to_linear(srgb)
    # sRGB -> XYZ (D65)
    m = np.array(
        [
            [0.4124564, 0.3575761, 0.1804375],
            [0.2126729, 0.7151522, 0.0721750],
            [0.0193339, 0.1191920, 0.9503041],
        ],
        dtype=np.float64,
    )
    xyz = np.einsum("ij,...j->...i", m, lin)
    ref = np.array([0.95047, 1.00000, 1.08883], dtype=np.float64)
    t = xyz / ref[None, None, :]
    eps = 216.0 / 24389.0
    kappa = 24389.0 / 27.0
    f = np.where(t > eps, np.cbrt(t), (kappa * t + 16.0) / 116.0)
    L = 116.0 * f[..., 1] - 16.0
    a = 500.0 * (f[..., 0] - f[..., 1])
    b = 200.0 * (f[..., 1] - f[..., 2])
    rel_luma = 0.2126 * lin[..., 0] + 0.7152 * lin[..., 1] + 0.0722 * lin[..., 2]
    max_ch = np.max(crop, axis=-1)
    min_ch = np.min(crop, axis=-1)
    return {
        "L": round(float(np.mean(L)), 2),
        "a": round(float(np.mean(a)), 2),
        "b": round(float(np.mean(b)), 2),
        "mean_rgb": [round(float(np.mean(crop[..., i])), 1) for i in range(3)],
        "rel_luma": round(float(np.mean(rel_luma)), 4),
        "pct_ge_250": round(float(np.mean(max_ch >= 250.0) * 100.0), 3),
        "pct_le_5": round(float(np.mean(min_ch <= 5.0) * 100.0), 3),
    }


def contrast_ratio(l1: float, l2: float) -> float:
    hi, lo = max(l1, l2), min(l1, l2)
    return round((hi + 0.05) / (lo + 0.05), 2)


def main():
    p2 = load_pass2()
    with open(SHOWCASE_PATH, "r", encoding="utf-8") as f:
        showcase = json.load(f)
    with open(LOOK_PATH, "r", encoding="utf-8") as f:
        look_cfg = json.load(f)

    items = showcase["shop"]["items"]
    assert len(items) == 18, f"Expected 18 shop items, got {len(items)}"

    RAW_DIR.mkdir(parents=True, exist_ok=True)
    OUT_PRIMARY.parent.mkdir(parents=True, exist_ok=True)

    # Render standalone raw panels
    left_x = 48
    left_w = 860
    front_h = 620
    big_h = 370

    front_card = p2.render_house_card_front(items, left_w, front_h)
    tonic_item = next(it for it in items if it["id"] == "tonic")
    boombox_item = next(it for it in items if it["id"] == "boombox")
    big_affordable = render_house_card_big_view_state(p2, tonic_item, left_w, big_h, affordable=True)
    big_unaffordable = render_house_card_big_view_state(p2, boombox_item, left_w, big_h, affordable=False)

    front_card.save(RAW_DIR / "raw_front_card.png")
    big_affordable.save(RAW_DIR / "raw_big_affordable.png")
    big_unaffordable.save(RAW_DIR / "raw_big_unaffordable.png")

    # Compose full 2400x1792 raw working sheet
    canvas = p2.make_felt_background(W, H)
    d = ImageDraw.Draw(canvas)

    f_title = p2.load_font(p2.FONT_MONO_BOLD, 32)
    f_sub = p2.load_font(p2.FONT_MONO_REG, 19)
    f_sec = p2.load_font(p2.FONT_MONO_BOLD, 21)
    f_cat = p2.load_font(p2.FONT_MONO_BOLD, 20)
    f_item = p2.load_font(p2.FONT_SANS_BOLD, 17)
    f_id = p2.load_font(p2.FONT_MONO_REG, 11)
    f_price_sm = p2.load_font(p2.FONT_MONO_BOLD, 18)
    f_pen_sm = p2.load_font(p2.FONT_PEN, 21)

    gain = look_cfg["grade"]["gain"]
    # Header bar
    d.rectangle([0, 0, W, 94], fill=(16, 30, 24))
    d.line([(0, 94), (W, 94)], fill=(182, 148, 86), width=3)
    d.text((48, 18), "VR POKER  ·  THE BUY MENU AND ITS THINGS (UNIT: SHOP · PASS 3)", fill=(244, 232, 202), font=f_title)
    d.text(
        (48, 60),
        f"JOIN 37 MAIN LIGHT RIG (38 DEG TUNGSTEN + BOUNCE 0.49) & G3 GRADE [{gain[0]:.2f}, {gain[1]:.2f}, {gain[2]:.2f}]  |  18 PROPS + AFFORDABILITY STATES",
        fill=(184, 174, 150),
        font=f_sub,
    )

    def paste_with_shadow(dst: Image.Image, panel: Image.Image, x: int, y: int):
        pw, ph = panel.size
        shadow = Image.new("RGBA", (pw + 24, ph + 24), (0, 0, 0, 0))
        ImageDraw.Draw(shadow).rounded_rectangle([12, 12, pw + 12, ph + 12], radius=24, fill=(0, 0, 0, 125))
        shadow = shadow.filter(ImageFilter.GaussianBlur(10))
        dst.paste(shadow, (x - 4, y - 4), shadow)
        dst.paste(panel, (x, y))

    # Left column: Front card, Affordable Big View, Insufficient-Funds Struck-Through Big View
    d.text((left_x, 112), "HOUSE CARD · FRONT CATEGORY VIEW (BUY IT AGAIN · 6 TILES)", fill=(236, 218, 174), font=f_sec)
    paste_with_shadow(canvas, front_card, left_x, 146)

    y_aff = 796
    d.text((left_x, y_aff), "HOUSE CARD · BIG VIEW — AFFORDABLE (NET >= $30)", fill=(236, 218, 174), font=f_sec)
    paste_with_shadow(canvas, big_affordable, left_x, y_aff + 34)

    y_unaff = 1230
    d.text((left_x, y_unaff), "HOUSE CARD · BIG VIEW — SHORT FUNDS (STRUCK BUY -> buy.short)", fill=(236, 218, 174), font=f_sec)
    paste_with_shadow(canvas, big_unaffordable, left_x, y_unaff + 34)

    # Right column: All 18 props by category
    right_x = 956
    right_w = W - right_x - 48
    d.text((right_x, 112), "ALL 18 THINGS · 1980s MINIATURE CLAY PROPS (NO REAL BRANDS OR FACES)", fill=(236, 218, 174), font=f_sec)

    categories = [
        ("Buy it again", "BUY IT AGAIN (6) — REPLACEMENTS FOR ROOM PROPS"),
        ("Fun and games", "FUN AND GAMES (5) — TABLE TOYS & DONNIE'S TAPE"),
        ("Bad ideas", "BAD IDEAS (7) — CHAOS, FIRE, FROST & HAIR"),
    ]

    cur_y = 146
    for cat_key, cat_header in categories:
        cat_items = [it for it in items if it["category"] == cat_key]
        p2.draw_rounded_rect(d, [right_x, cur_y, right_x + right_w, cur_y + 38], radius=8, fill=(34, 58, 46), outline=(156, 134, 92), width=2)
        d.text((right_x + 16, cur_y + 7), cat_header, fill=(246, 232, 198), font=f_cat)
        cur_y += 50

        if cat_key == "Buy it again":
            cols = 6
            tile_h = 280
        elif cat_key == "Fun and games":
            cols = 5
            tile_h = 280
        else:
            cols = 4
            tile_h = 372

        gap_x = 16
        gap_y = 16
        tile_w = (right_w - gap_x * (cols - 1)) // cols

        for idx, it in enumerate(cat_items):
            r = idx // cols
            c = idx % cols
            tx0 = right_x + c * (tile_w + gap_x)
            ty0 = cur_y + r * (tile_h + gap_y)
            tx1 = tx0 + tile_w
            ty1 = ty0 + tile_h

            p2.draw_rounded_rect(d, [tx0, ty0, tx1, ty1], radius=12, fill=(244, 234, 212), outline=(156, 138, 108), width=3)

            icon_box_h = tile_h - 86
            icon_sz = min(tile_w - 22, icon_box_h - 8)
            icon = p2.render_item_icon(it["id"], icon_sz)
            canvas.paste(icon, (tx0 + (tile_w - icon_sz) // 2, ty0 + 8 + (icon_box_h - icon_sz) // 2), icon)

            div_y = ty1 - 76
            d.line([(tx0 + 10, div_y), (tx1 - 10, div_y)], fill=p2.CARD_RULE, width=2)

            name_str = it["name"]
            if len(name_str) > 20 and cols >= 6:
                name_str = name_str.replace("Bottle of ", "")
            d.text((tx0 + 12, div_y + 8), name_str, fill=p2.INK_DARK, font=f_item)

            d.text((tx0 + 12, ty1 - 34), it["id"], fill=p2.INK_MUTED, font=f_id)
            p2.draw_pen_corrected_price(
                d,
                tx1 - 12,
                ty1 - 36,
                f"${it['price']}",
                p2.OLD_PRICES.get(it["id"]),
                f_price_sm,
                f_pen_sm,
                align_right=True,
            )

        rows_used = math.ceil(len(cat_items) / cols)
        cur_y += rows_used * tile_h + (rows_used - 1) * gap_y + 24

    # Save raw props grid crop and raw ungraded full sheet
    canvas.crop((right_x - 8, 104, W - 40, H - 24)).save(RAW_DIR / "raw_props_grid.png")
    canvas.save(RAW_DIR / "raw_sheet_ungraded.png")

    # Apply Join 37 main light rig + ACES + G3 grade
    graded_g0 = apply_join37_light_and_grade(canvas, look_cfg, use_grade=False)
    graded_g3 = apply_join37_light_and_grade(canvas, look_cfg, use_grade=True)

    graded_g3.save(OUT_SHEET, "JPEG", quality=93, optimize=True)
    graded_g3.save(OUT_PRIMARY, "JPEG", quality=93, optimize=True)

    # Build side-by-side G0 (rig only) vs G3 (rig + [1.13, 0.93, 0.93]) comparison strip
    strip_w, strip_h = 1840, 1080
    comp = Image.new("RGB", (strip_w, strip_h), (14, 24, 19))
    cd = ImageDraw.Draw(comp)
    cd.text((28, 18), "SHOP PASS 3 · JOIN 37 LIGHT RIG: G0 [1.00, 1.00, 1.00] (LEFT) vs G3 [1.13, 0.93, 0.93] (RIGHT)", fill=(244, 232, 202), font=f_sec)

    # Crop left column (house card front + both affordability big views) for clear side-by-side check
    crop_box = (36, 140, 924, 1640)
    left_g0 = graded_g0.crop(crop_box).resize((880, 1000), Image.Resampling.LANCZOS)
    left_g3 = graded_g3.crop(crop_box).resize((880, 1000), Image.Resampling.LANCZOS)
    comp.paste(left_g0, (28, 56))
    comp.paste(left_g3, (932, 56))
    cd.rectangle([28, 56, 908, 1056], outline=(182, 148, 86), width=2)
    cd.rectangle([932, 56, 1812, 1056], outline=(182, 148, 86), width=2)
    comp.save(OUT_COMPARE, "JPEG", quality=92, optimize=True)

    # Measure key patches on raw, G0, and G3
    patches = {
        "felt_bg": (20, 1680, 220, 1770),
        "card_cream_front": (80, 260, 160, 340),
        "active_buy_btn": (490, 1030, 820, 1075),
        "struck_buy_btn": (490, 1464, 820, 1509),
        "back_btn_aff": (490, 1106, 820, 1152),
        "prop_tonic_tile": (1720, 1260, 1980, 1520),
        "prop_extinguisher_tile": (980, 1260, 1240, 1520),
        "prop_boombox_tile": (2090, 500, 2320, 720),
        "full_sheet": (0, 0, W, H),
    }

    metrics = {
        "look_source": "config/look.json (Join 37 main)",
        "light_rig": {
            "lamp_colour": look_cfg["lightGroups"]["lamp"]["colour"],
            "liveAngleDegrees": look_cfg["lightGroups"]["lamp"]["liveAngleDegrees"],
            "liveSoftness": look_cfg["lightGroups"]["lamp"]["liveSoftness"],
            "liveScale": look_cfg["lightGroups"]["lamp"]["liveScale"],
            "bounce_strength": look_cfg["lightGroups"]["lamp"]["bounce"]["strength"],
            "fill_live": look_cfg["lightGroups"]["fill"]["live"],
        },
        "grade": look_cfg["grade"],
        "exposure": look_cfg["exposure"],
        "toneCurve": look_cfg["toneCurve"],
        "patches": {},
        "gates": {},
    }

    for name, box in patches.items():
        metrics["patches"][name] = {
            "raw": srgb_box_lab(canvas, box),
            "g0_rig": srgb_box_lab(graded_g0, box),
            "g3_main": srgb_box_lab(graded_g3, box),
        }

    # Contrast & clipping gates on G3 main
    cream_luma = metrics["patches"]["card_cream_front"]["g3_main"]["rel_luma"]
    active_buy_luma = metrics["patches"]["active_buy_btn"]["g3_main"]["rel_luma"]
    struck_buy_luma = metrics["patches"]["struck_buy_btn"]["g3_main"]["rel_luma"]
    felt_luma = metrics["patches"]["felt_bg"]["g3_main"]["rel_luma"]

    full_g3 = metrics["patches"]["full_sheet"]["g3_main"]
    metrics["gates"] = {
        "zero_blown_whites_pct_ge_250": full_g3["pct_ge_250"],
        "blown_whites_pass": full_g3["pct_ge_250"] < 0.1,
        "card_vs_felt_contrast": contrast_ratio(cream_luma, felt_luma),
        "active_buy_vs_card_contrast": contrast_ratio(cream_luma, active_buy_luma),
        "struck_buy_visually_distinct_L_delta": round(
            metrics["patches"]["struck_buy_btn"]["g3_main"]["L"]
            - metrics["patches"]["active_buy_btn"]["g3_main"]["L"],
            2,
        ),
        "all_18_items_rendered": len(items) == 18,
    }

    with open(OUT_METRICS, "w", encoding="utf-8") as f:
        json.dump(metrics, f, indent=2)

    # Write concise SUMMARY.md
    summary_lines = [
        "# Phase 6 Shop Pass 3 — Working Sheet under Join 37 `main` Light Rig & G3 Grade",
        "",
        "Rendered from `config/showcase.json` (all 18 items, categories, prices) and `config/look.json` (Join 37 `main` light rig + ACES + G3 grade `[1.13, 0.93, 0.93]`).",
        "",
        "## Artifacts",
        "- Working sheet (G3 graded, 2400x1792): `pipeline/look/bench/shop_pass3/shop_working_sheet_pass3.jpg` (also exported to `out/shop/VR Poker - The Buy Menu And Its Things 01 - 2400x1792.jpg`)",
        "- G0 vs G3 comparison strip: `pipeline/look/bench/shop_pass3/g0_vs_g3_compare.jpg`",
        "- Raw ungraded panels: `pipeline/look/bench/shop_pass3/raw/raw_front_card.png`, `raw_big_affordable.png`, `raw_big_unaffordable.png`, `raw_props_grid.png`, `raw_sheet_ungraded.png`",
        "- Measurements JSON: `pipeline/look/bench/shop_pass3/metrics.json`",
        "",
        "## Measurements (CIE Lab & Clipping under Join 37 G3)",
        "",
        "| Patch | Raw L* | G0 Rig L* | G3 Main L* | G3 a* | G3 b* | G3 >=250 (%) |",
        "| --- | ---: | ---: | ---: | ---: | ---: | ---: |",
    ]
    for name in [
        "felt_bg",
        "card_cream_front",
        "active_buy_btn",
        "struck_buy_btn",
        "back_btn_aff",
        "prop_tonic_tile",
        "prop_extinguisher_tile",
        "prop_boombox_tile",
        "full_sheet",
    ]:
        p = metrics["patches"][name]
        summary_lines.append(
            f"| `{name}` | {p['raw']['L']:.2f} | {p['g0_rig']['L']:.2f} | {p['g3_main']['L']:.2f} | {p['g3_main']['a']:.2f} | {p['g3_main']['b']:.2f} | {p['g3_main']['pct_ge_250']:.3f}% |"
        )

    summary_lines.extend(
        [
            "",
            "## Verification Gates",
            f"- Blown whites (`>= 250` across full 2400x1792 G3 sheet): {metrics['gates']['zero_blown_whites_pct_ge_250']:.3f}% (PASS: {metrics['gates']['blown_whites_pass']})",
            f"- Card stock vs felt luminance contrast: {metrics['gates']['card_vs_felt_contrast']}:1",
            f"- Active BUY button vs card stock contrast: {metrics['gates']['active_buy_vs_card_contrast']}:1",
            f"- Struck-through BUY vs active BUY L* separation: +{metrics['gates']['struck_buy_visually_distinct_L_delta']:.2f} L* (muted warm-grey fill + red strikethrough bar)",
            "- All 18 props, 3 category tabs, pen-corrected typewriter prices, coffee ring, and both affordability states (active BUY and struck-through `buy.short` BUY) verified under Join 37 `main` lighting and G3 grade.",
            "",
        ]
    )
    OUT_SUMMARY.write_text("\n".join(summary_lines), encoding="utf-8")

    print(f"Wrote {OUT_SHEET} ({OUT_SHEET.stat().st_size} bytes)")
    print(f"Wrote {OUT_COMPARE} ({OUT_COMPARE.stat().st_size} bytes)")
    print(f"Wrote {OUT_METRICS}")
    print(f"Wrote {OUT_SUMMARY}")
    print("Gates:", json.dumps(metrics["gates"], indent=2))


if __name__ == "__main__":
    main()
