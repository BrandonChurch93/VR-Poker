#!/usr/bin/env python3
"""Generate Call 213 (M127) BODY comparison sheets and consistent median-sRGB metrics.

All L*, C*, h values are computed directly from the patch's median sRGB [R, G, B]
so every reported sRGB / L* / C* / h tuple is mathematically self-consistent.
Reads V1 and P1 only from out/work/call213_body/refs/ (never writes references/approved/).
"""
from __future__ import annotations

import json
import math
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont

REPO = Path(__file__).resolve().parents[4]
REFS = REPO / "out/work/call213_body/refs"
BEFORE = REPO / "out/work/call213_body/before"
AFTER = REPO / "out/work/call213_body/after"
OUT = REPO / "pipeline/look/bench/call213_body"


def load_font(size: int, bold: bool = False) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    candidates = (
        [
            "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
            "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
        ]
        if bold
        else [
            "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
            "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
        ]
    )
    for p in candidates:
        if Path(p).exists():
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def srgb_u8_to_lab_lch(rgb: list[int]) -> dict[str, float]:
    """Convert 8-bit sRGB [R,G,B] -> CIE Lab (D65) L*, a*, b*, C*, h(deg)."""
    def lin(u: float) -> float:
        return u / 12.92 if u <= 0.04045 else ((u + 0.055) / 1.055) ** 2.4

    r, g, b = (lin(c / 255.0) for c in rgb)
    x = r * 0.4124564 + g * 0.3575761 + b * 0.1804375
    y = r * 0.2126729 + g * 0.7151522 + b * 0.0721750
    z = r * 0.0193339 + g * 0.1191920 + b * 0.9503041
    xn, yn, zn = 0.95047, 1.00000, 1.08883

    def f(t: float) -> float:
        return t ** (1.0 / 3.0) if t > 0.008856 else (7.787 * t + 16.0 / 116.0)

    fx, fy, fz = f(x / xn), f(y / yn), f(z / zn)
    L = 116.0 * fy - 16.0
    a = 500.0 * (fx - fy)
    bb = 200.0 * (fy - fz)
    C = math.hypot(a, bb)
    h = (math.degrees(math.atan2(bb, a)) + 360.0) % 360.0
    return {
        "L": round(L, 1),
        "a": round(a, 1),
        "b": round(bb, 1),
        "C": round(C, 1),
        "h": round(h, 1),
    }


def measure_box(arr: np.ndarray, box: tuple[int, int, int, int]) -> dict:
    x, y, w, h = box
    patch = arr[y : y + h, x : x + w, :3]
    med = [int(round(float(v))) for v in np.median(patch.reshape(-1, 3), axis=0)]
    lch = srgb_u8_to_lab_lch(med)
    return {"box": [x, y, w, h], "median_srgb": med, **lch}


# Sampling boxes in 2720x1530 seat stills
BOXES_V1 = {
    "hand_R_table": (1095, 905, 50, 36),
    "hand_L_cards": (1505, 905, 56, 32),
    "cheek_R": (1285, 530, 36, 24),
    "cheek_L": (1395, 530, 36, 24),
}
BOXES_BUILT = {
    "hand_R_table": (1220, 860, 56, 32),
    "hand_L_cards": (1405, 822, 46, 30),
    "cheek_R": (1296, 530, 32, 22),
    "cheek_L": (1390, 524, 32, 20),
    "jacket_mid": (1240, 740, 40, 40),
    "tie_blade": (1345, 760, 26, 40),
    "collar_leaf": (1305, 650, 26, 26),
}

# Verified head-vs-shoulder pixel spans (DO NOT SCALE YET)
PROPORTIONS = {
    "P1_front_2400x1792": {
        "image_size": [2400, 1792],
        "head_cheeks": {"y": 365, "x0": 393, "x1": 633, "px": 240},
        "head_ears": {"y": 320, "x0": 384, "x1": 639, "px": 255},
        "shoulder_corner": {"y": 505, "x0": 235, "x1": 791, "px": 556},
        "shoulder_deltoid": {"y": 560, "x0": 213, "x1": 814, "px": 601},
        "ratios": {
            "cheeks_over_corner": round(240 / 556, 3),
            "ears_over_corner": round(255 / 556, 3),
            "cheeks_over_deltoid": round(240 / 601, 3),
            "ears_over_deltoid": round(255 / 601, 3),
        },
    },
    "V1_seat_2720x1530": {
        "image_size": [2720, 1530],
        "head_cheeks": {"y": 560, "x0": 1264, "x1": 1463, "px": 199},
        "head_ears": {"y": 520, "x0": 1251, "x1": 1466, "px": 215},
        "shoulder_corner": {"y": 700, "x0": 1123, "x1": 1599, "px": 476},
        "shoulder_deltoid": {"y": 760, "x0": 1090, "x1": 1618, "px": 528},
        "widest_sleeves": {"y": 820, "x0": 1053, "x1": 1642, "px": 589},
        "ratios": {
            "cheeks_over_corner": round(199 / 476, 3),
            "ears_over_corner": round(215 / 476, 3),
            "cheeks_over_deltoid": round(199 / 528, 3),
            "ears_over_deltoid": round(215 / 528, 3),
            "cheeks_over_sleeves": round(199 / 589, 3),
            "ears_over_sleeves": round(215 / 589, 3),
        },
    },
    "Built_seat_b1867823_D3_2720x1530": {
        "image_size": [2720, 1530],
        "head_cheeks": {"y": 555, "x0": 1283, "x1": 1442, "px": 159},
        "head_ears": {"y": 520, "x0": 1273, "x1": 1443, "px": 170},
        "shoulder_corner": {"y": 700, "x0": 1140, "x1": 1582, "px": 442},
        "shoulder_deltoid": {"y": 760, "x0": 1093, "x1": 1626, "px": 533},
        "widest_sleeves": {"y": 810, "x0": 1079, "x1": 1632, "px": 553},
        "ratios": {
            "cheeks_over_corner": round(159 / 442, 3),
            "ears_over_corner": round(170 / 442, 3),
            "cheeks_over_deltoid": round(159 / 533, 3),
            "ears_over_deltoid": round(170 / 533, 3),
            "cheeks_over_sleeves": round(159 / 553, 3),
            "ears_over_sleeves": round(170 / 553, 3),
        },
    },
}


def fmt_lch(m: dict) -> str:
    r, g, b = m["median_srgb"]
    return f"sRGB [{r},{g},{b}]  L* {m['L']:.1f}  C* {m['C']:.1f}  h {m['h']:.1f}°"


def build_hands_sheet(imgs: dict[str, Image.Image], metrics: dict) -> None:
    W, H = 2200, 1560
    canvas = Image.new("RGB", (W, H), (18, 19, 22))
    draw = ImageDraw.Draw(canvas)

    f_title = load_font(26, bold=True)
    f_sub = load_font(16, bold=False)
    f_hdr = load_font(18, bold=True)
    f_lbl = load_font(15, bold=True)
    f_txt = load_font(14, bold=False)

    draw.text((28, 18), "Call 213 (M127) BODY — Sal Hand Skin Match under L3 Light (Before 479fa27c vs After)", fill=(242, 240, 234), font=f_title)
    draw.text(
        (28, 52),
        "All L*, C*, h values computed directly from median sRGB per sampling box. Wool, tie, shirt & collar leaf untouched (<= 1 u8 delta).",
        fill=(182, 184, 190),
        font=f_sub,
    )

    # Row 1: 5 seat / ref portraits (P1, V1, BEFORE film, AFTER film, AFTER rough)
    row1_y = 92
    col_w = 416
    col_h = 468
    gap = 16
    x0 = 28

    row1_specs = [
        ("P1 (approved ref)", imgs["P1"].crop((120, 40, 910, 930)), None, (190, 190, 195)),
        ("V1 (approved seat ref)", imgs["V1"].crop((960, 355, 1760, 1085)), None, (190, 190, 195)),
        ("BEFORE film (479fa27c)", imgs["before_film"].crop((960, 355, 1760, 1085)), None, (235, 150, 120)),
        ("AFTER film (Call 213)", imgs["after_film"].crop((960, 355, 1760, 1085)), None, (130, 225, 165)),
        ("AFTER rough (Call 213)", imgs["after_rough"].crop((960, 355, 1760, 1085)), None, (130, 225, 165)),
    ]

    for i, (label, crop, _, accent) in enumerate(row1_specs):
        cx = x0 + i * (col_w + gap)
        # Fit preserving aspect ratio inside (col_w, col_h - 32)
        im = crop.copy()
        im.thumbnail((col_w, col_h - 32), Image.Resampling.LANCZOS)
        # Background frame
        draw.rectangle([cx, row1_y, cx + col_w, row1_y + col_h], fill=(28, 30, 34), outline=(58, 60, 68), width=1)
        px = cx + (col_w - im.width) // 2
        py = row1_y + 32 + (col_h - 32 - im.height) // 2
        canvas.paste(im, (px, py))
        draw.text((cx + 10, row1_y + 7), label, fill=accent, font=f_lbl)

    # Row 2: Hand close-ups with sampling boxes drawn (V1, BEFORE film, AFTER film, AFTER rough)
    row2_y = row1_y + col_h + 24
    draw.text((28, row2_y), "Hand Close-Ups with Consistent Sampling Boxes (Cyan = Hand R on table, Yellow = Hand L on cards)", fill=(235, 232, 224), font=f_hdr)
    row2_y += 30

    r2_w = 524
    r2_h = 460
    r2_gap = 16
    r2_specs = [
        ("V1 (approved seat ref)", "V1", imgs["V1"], BOXES_V1, (1010, 825, 1630, 1015), (190, 190, 195)),
        ("BEFORE film (479fa27c)", "before_film", imgs["before_film"], BOXES_BUILT, (1120, 745, 1545, 955), (235, 150, 120)),
        ("AFTER film (Call 213)", "after_film", imgs["after_film"], BOXES_BUILT, (1120, 745, 1545, 955), (130, 225, 165)),
        ("AFTER rough (Call 213)", "after_rough", imgs["after_rough"], BOXES_BUILT, (1120, 745, 1545, 955), (130, 225, 165)),
    ]

    for i, (title, key, full_im, boxes, crop_box, accent) in enumerate(r2_specs):
        cx = x0 + i * (r2_w + r2_gap)
        draw.rectangle([cx, row2_y, cx + r2_w, row2_y + r2_h], fill=(28, 30, 34), outline=(58, 60, 68), width=1)
        draw.text((cx + 10, row2_y + 8), title, fill=accent, font=f_lbl)

        # Draw boxes on crop
        x_c0, y_c0, x_c1, y_c1 = crop_box
        crop = full_im.crop(crop_box).copy()
        scale = min((r2_w - 16) / crop.width, 230 / crop.height)
        nw, nh = int(round(crop.width * scale)), int(round(crop.height * scale))
        crop = crop.resize((nw, nh), Image.Resampling.LANCZOS)
        cdraw = ImageDraw.Draw(crop)
        for bname, color in [("hand_R_table", (0, 235, 255)), ("hand_L_cards", (255, 225, 60))]:
            bx, by, bw, bh = boxes[bname]
            rx0 = int(round((bx - x_c0) * scale))
            ry0 = int(round((by - y_c0) * scale))
            rx1 = int(round((bx + bw - x_c0) * scale))
            ry1 = int(round((by + bh - y_c0) * scale))
            cdraw.rectangle([rx0, ry0, rx1, ry1], outline=color, width=2)

        px = cx + (r2_w - nw) // 2
        py = row2_y + 36
        canvas.paste(crop, (px, py))

        # Swatch + consistent median-sRGB / L* / C* / h readout
        sy = py + nh + 14
        m = metrics[key]
        for bname, short, color in [
            ("hand_R_table", "Hand R (table)", (0, 235, 255)),
            ("hand_L_cards", "Hand L (cards)", (255, 225, 60)),
            ("cheek_L", "Cheek L (head)", (200, 195, 190)),
            ("cheek_R", "Cheek R (head)", (200, 195, 190)),
        ]:
            bm = m[bname]
            rgb = tuple(bm["median_srgb"])
            draw.rectangle([cx + 12, sy, cx + 44, sy + 28], fill=rgb, outline=(220, 220, 220), width=1)
            draw.text((cx + 54, sy - 1), f"{short}:", fill=color, font=f_lbl)
            draw.text((cx + 54, sy + 16), fmt_lch(bm), fill=(235, 235, 235), font=f_txt)
            sy += 42

    # Row 3: Summary table + untouched material verification
    row3_y = row2_y + r2_h + 24
    draw.rectangle([28, row3_y, W - 28, H - 24], fill=(24, 26, 30), outline=(58, 60, 68), width=1)
    draw.text((44, row3_y + 12), "Consistent Median-sRGB -> L* / C* / h Summary & Untouched-Material Verification (MEASURED)", fill=(242, 240, 234), font=f_hdr)

    lines = [
        f"V1 (ref):          Hand R (table) {fmt_lch(metrics['V1']['hand_R_table'])}   |   Hand L (cards) {fmt_lch(metrics['V1']['hand_L_cards'])}",
        f"BEFORE film:       Hand R (table) {fmt_lch(metrics['before_film']['hand_R_table'])}   |   Hand L (cards) {fmt_lch(metrics['before_film']['hand_L_cards'])}",
        f"BEFORE rough:      Hand R (table) {fmt_lch(metrics['before_rough']['hand_R_table'])}   |   Hand L (cards) {fmt_lch(metrics['before_rough']['hand_L_cards'])}",
        f"AFTER film:        Hand R (table) {fmt_lch(metrics['after_film']['hand_R_table'])}   |   Hand L (cards) {fmt_lch(metrics['after_film']['hand_L_cards'])}",
        f"AFTER rough:       Hand R (table) {fmt_lch(metrics['after_rough']['hand_R_table'])}   |   Hand L (cards) {fmt_lch(metrics['after_rough']['hand_L_cards'])}",
        "",
        "Untouched materials (BEFORE vs AFTER film, <= 1 u8 delta):",
        f"  jacket_mid:  before {metrics['before_film']['jacket_mid']['median_srgb']}  ->  after {metrics['after_film']['jacket_mid']['median_srgb']}   |   "
        f"tie_blade: before {metrics['before_film']['tie_blade']['median_srgb']}  ->  after {metrics['after_film']['tie_blade']['median_srgb']}   |   "
        f"collar_leaf: before {metrics['before_film']['collar_leaf']['median_srgb']}  ->  after {metrics['after_film']['collar_leaf']['median_srgb']}",
        "Root fix: moved sal_clay_skin from WORN ('clay' with sheen=0.25 + dark dots) to KEPT in src/scenes/sal/built/wear.ts, set Roughness=0.8,",
        "and painted sal_body vertex colors in build_body.py from b1867823's P1 ruddy linear skin palette with wrist/palm/inter-finger clay shading.",
    ]
    ty = row3_y + 46
    for idx, line in enumerate(lines):
        col = (130, 225, 165) if line.startswith("AFTER") else ((235, 150, 120) if line.startswith("BEFORE") else (225, 225, 225))
        if idx >= 6:
            col = (188, 194, 204)
        draw.text((44, ty), line, fill=col, font=f_txt)
        ty += 24 if line else 12

    out_path = OUT / "sheet_hands_call213.png"
    canvas.save(out_path)
    print(f"Saved {out_path} ({canvas.size})")


def build_proportion_sheet(imgs: dict[str, Image.Image]) -> None:
    W, H = 2040, 960
    canvas = Image.new("RGB", (W, H), (18, 19, 22))
    draw = ImageDraw.Draw(canvas)

    f_title = load_font(24, bold=True)
    f_sub = load_font(15, bold=False)
    f_lbl = load_font(16, bold=True)
    f_txt = load_font(14, bold=False)

    draw.text((28, 18), "Call 213 (M127) BODY — Head-vs-Shoulder Proportion Measurement (MEASURED, NOT SCALED)", fill=(242, 240, 234), font=f_title)
    draw.text(
        (28, 50),
        "Cyan = head cheeks | Yellow = head incl. ears | Green = shoulder corner | Orange = deltoid | Magenta = widest seated sleeves",
        fill=(182, 184, 190),
        font=f_sub,
    )

    specs = [
        ("P1 front (2400x1792)", imgs["P1"], (140, 120, 890, 910), PROPORTIONS["P1_front_2400x1792"]),
        ("V1 seat (2720x1530)", imgs["V1"], (970, 360, 1720, 1150), PROPORTIONS["V1_seat_2720x1530"]),
        ("Built seat: b1867823 (scale 1.18) + D3", imgs["after_film"], (970, 360, 1720, 1150), PROPORTIONS["Built_seat_b1867823_D3_2720x1530"]),
    ]

    col_w = 640
    img_h = 660
    gap = 32
    x0 = 28
    y0 = 86

    colors = {
        "head_cheeks": (0, 235, 255),
        "head_ears": (255, 225, 60),
        "shoulder_corner": (95, 235, 115),
        "shoulder_deltoid": (255, 155, 55),
        "widest_sleeves": (235, 95, 225),
    }

    for i, (title, full_im, crop_box, pdata) in enumerate(specs):
        cx = x0 + i * (col_w + gap)
        draw.rectangle([cx, y0, cx + col_w, H - 24], fill=(26, 28, 32), outline=(58, 60, 68), width=1)
        draw.text((cx + 12, y0 + 10), title, fill=(240, 238, 230), font=f_lbl)

        x_c0, y_c0, x_c1, y_c1 = crop_box
        crop = full_im.crop(crop_box).copy()
        scale = min((col_w - 16) / crop.width, img_h / crop.height)
        nw, nh = int(round(crop.width * scale)), int(round(crop.height * scale))
        crop = crop.resize((nw, nh), Image.Resampling.LANCZOS)
        cdraw = ImageDraw.Draw(crop)

        for key, col in colors.items():
            if key not in pdata:
                continue
            sp = pdata[key]
            lx0 = int(round((sp["x0"] - x_c0) * scale))
            lx1 = int(round((sp["x1"] - x_c0) * scale))
            ly = int(round((sp["y"] - y_c0) * scale))
            cdraw.line([(lx0, ly), (lx1, ly)], fill=col, width=3)
            cdraw.line([(lx0, ly - 8), (lx0, ly + 8)], fill=col, width=3)
            cdraw.line([(lx1, ly - 8), (lx1, ly + 8)], fill=col, width=3)

        px = cx + (col_w - nw) // 2
        py = y0 + 38
        canvas.paste(crop, (px, py))

        ty = py + nh + 12
        r = pdata["ratios"]
        draw.text((cx + 14, ty), f"Head cheeks: {pdata['head_cheeks']['px']} px   |   Head incl. ears: {pdata['head_ears']['px']} px", fill=(230, 230, 230), font=f_txt)
        ty += 22
        sw_line = f"Corner: {pdata['shoulder_corner']['px']} px   |   Deltoid: {pdata['shoulder_deltoid']['px']} px"
        if "widest_sleeves" in pdata:
            sw_line += f"   |   Sleeves: {pdata['widest_sleeves']['px']} px"
        draw.text((cx + 14, ty), sw_line, fill=(230, 230, 230), font=f_txt)
        ty += 24
        draw.text(
            (cx + 14, ty),
            f"Cheeks / Corner: {r['cheeks_over_corner']:.3f}   |   Cheeks / Deltoid: {r['cheeks_over_deltoid']:.3f}",
            fill=(0, 235, 255),
            font=f_lbl,
        )
        ty += 22
        draw.text(
            (cx + 14, ty),
            f"Ears   / Corner: {r['ears_over_corner']:.3f}   |   Ears   / Deltoid: {r['ears_over_deltoid']:.3f}",
            fill=(255, 225, 60),
            font=f_lbl,
        )

    out_path = OUT / "sheet_proportion_call213.png"
    canvas.save(out_path)
    print(f"Saved {out_path} ({canvas.size})")


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    imgs = {
        "P1": Image.open(REFS / "P1.png").convert("RGB"),
        "V1": Image.open(REFS / "V1.png").convert("RGB"),
        "before_film": Image.open(BEFORE / "v1_rest.film.png").convert("RGB"),
        "before_rough": Image.open(BEFORE / "v1_rest.rough.png").convert("RGB"),
        "after_film": Image.open(AFTER / "v1_rest.film.png").convert("RGB"),
        "after_rough": Image.open(AFTER / "v1_rest.rough.png").convert("RGB"),
    }

    metrics = {
        "method": "median sRGB per box -> CIE Lab D65 L*, C*, h (mathematically consistent)",
        "V1": {k: measure_box(np.array(imgs["V1"]), b) for k, b in BOXES_V1.items()},
        "before_film": {k: measure_box(np.array(imgs["before_film"]), b) for k, b in BOXES_BUILT.items()},
        "before_rough": {k: measure_box(np.array(imgs["before_rough"]), b) for k, b in BOXES_BUILT.items()},
        "after_film": {k: measure_box(np.array(imgs["after_film"]), b) for k, b in BOXES_BUILT.items()},
        "after_rough": {k: measure_box(np.array(imgs["after_rough"]), b) for k, b in BOXES_BUILT.items()},
        "proportions": PROPORTIONS,
    }

    # Verify untouched materials have <= 1 u8 delta
    for mkey in ("jacket_mid", "tie_blade", "collar_leaf"):
        for tier in ("film", "rough"):
            b_rgb = metrics[f"before_{tier}"][mkey]["median_srgb"]
            a_rgb = metrics[f"after_{tier}"][mkey]["median_srgb"]
            max_d = max(abs(x - y) for x, y in zip(b_rgb, a_rgb))
            assert max_d <= 1, f"{mkey} changed on {tier}: {b_rgb} -> {a_rgb}"

    metrics_path = OUT / "metrics.json"
    metrics_path.write_text(json.dumps(metrics, indent=2) + "\n")
    print(f"Saved {metrics_path}")

    for k in ("V1", "before_film", "before_rough", "after_film", "after_rough"):
        print(f"  {k:13s} | hand_R: {fmt_lch(metrics[k]['hand_R_table'])} | hand_L: {fmt_lch(metrics[k]['hand_L_cards'])}")

    build_hands_sheet(imgs, metrics)
    build_proportion_sheet(imgs)


if __name__ == "__main__":
    main()
