#!/usr/bin/env python3
"""Call 217 (M130) BODY — Ruler verification sheet & metrics.

Renders P1, V1, and Built (headMount.scale=1.55 + d8568bfe head in still("room.v1")
at 2720x1530) side-by-side with exact measured ruler ticks for cheeks, ears,
shoulder corner, deltoid, widest sleeves, eye Y, and cigar length/thickness vs V1.
"""
from __future__ import annotations

import json
import math
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[4]
REFS = ROOT / "references" / "approved"
FINAL = ROOT / "out" / "work" / "call217_body" / "final"
OUT = Path(__file__).resolve().parent


def load_font(size: int, bold: bool = False) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    candidates = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
    ]
    for p in candidates:
        if Path(p).exists():
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


PROPORTIONS = {
    "P1_front_2400x1792": {
        "head_cheeks": {"y": 330, "x0": 417, "x1": 620, "px": 203},
        "head_ears": {"y": 290, "x0": 405, "x1": 628, "px": 223},
        "shoulder_corner": {"y": 465, "x0": 274, "x1": 747, "px": 473},
        "shoulder_deltoid": {"y": 540, "x0": 236, "x1": 786, "px": 550},
        "ratios": {
            "cheeks_over_corner": round(203 / 473, 3),
            "cheeks_over_deltoid": round(203 / 550, 3),
            "ears_over_corner": round(223 / 473, 3),
            "ears_over_deltoid": round(223 / 550, 3),
        },
    },
    "V1_seat_2720x1530": {
        "head_cheeks": {"y": 560, "x0": 1266, "x1": 1465, "px": 199},
        "head_ears": {"y": 520, "x0": 1256, "x1": 1471, "px": 215},
        "shoulder_corner": {"y": 700, "x0": 1126, "x1": 1602, "px": 476},
        "shoulder_deltoid": {"y": 760, "x0": 1102, "x1": 1630, "px": 528},
        "widest_sleeves": {"y": 820, "x0": 1072, "x1": 1661, "px": 589},
        "eye_avg_y_px": 515.5,
        "cigar": {
            "mouth_xy": [1390, 597],
            "tip_xy": [1490, 608],
            "visible_length_px": round(math.hypot(1490 - 1390, 608 - 597), 1),
            "barrel_thickness_px": 27.8,
        },
        "ratios": {
            "cheeks_over_corner": round(199 / 476, 3),
            "cheeks_over_deltoid": round(199 / 528, 3),
            "ears_over_corner": round(215 / 476, 3),
            "ears_over_deltoid": round(215 / 528, 3),
        },
    },
    "Built_seat_scale155_d8568bfe_2720x1530": {
        "head_cheeks": {"y": 560, "x0": 1261, "x1": 1455, "px": 194, "vs_V1_pct": round((194 - 199) / 199 * 100, 2)},
        "head_ears": {"y": 520, "x0": 1250, "x1": 1467, "px": 217, "vs_V1_pct": round((217 - 215) / 215 * 100, 2)},
        "shoulder_corner": {"y": 700, "x0": 1141, "x1": 1571, "px": 430, "vs_before_px": 0},
        "shoulder_deltoid": {"y": 760, "x0": 1094, "x1": 1610, "px": 516, "vs_before_px": 0},
        "widest_sleeves": {"y": 820, "x0": 1084, "x1": 1628, "px": 544, "vs_before_px": 0},
        "eye_avg_y_px": 507.0,
        "eye_world_z_m": 1.3020,
        "cigar": {
            "mouth_xy": [1372, 586],
            "tip_xy": [1479, 608],
            "visible_length_px": round(math.hypot(1479 - 1372, 608 - 586), 1),
            "barrel_thickness_px": 33.3,
            "length_vs_V1_pct": round((109.2 - 100.6) / 100.6 * 100, 1),
            "thickness_vs_V1_pct": round((33.3 - 27.8) / 27.8 * 100, 1),
            "world_length_m": round(0.1345 * 1.55, 4),
        },
        "ratios": {
            "cheeks_over_corner": round(194 / 430, 3),
            "cheeks_over_deltoid": round(194 / 516, 3),
            "ears_over_corner": round(217 / 430, 3),
            "ears_over_deltoid": round(217 / 516, 3),
        },
    },
}


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    p1 = Image.open(REFS / "VR Poker - R4 P1 - 2400x1792.png").convert("RGB")
    v1 = Image.open(REFS / "VR Poker - R4 V1 - 2720x1530.png").convert("RGB")
    built = Image.open(FINAL / "v1_rest.film.png").convert("RGB")

    W, H = 2040, 1020
    canvas = Image.new("RGB", (W, H), (18, 19, 22))
    draw = ImageDraw.Draw(canvas)

    f_title = load_font(23, bold=True)
    f_sub = load_font(15, bold=False)
    f_lbl = load_font(16, bold=True)
    f_txt = load_font(14, bold=False)

    draw.text((28, 16), "Call 217 (M130) BODY — Head Scaled to V1 Seat (headMount.scale = 1.55, head d8568bfe, body held)", fill=(242, 240, 234), font=f_title)
    draw.text(
        (28, 48),
        "Cyan = cheeks (y=560) | Yellow = ears (y=520) | Green = shoulder corner (y=700) | Orange = deltoid (y=760) | Magenta = widest sleeves (y=820)",
        fill=(182, 184, 190),
        font=f_sub,
    )

    specs = [
        ("P1 front (2400x1792)", p1, (140, 120, 890, 910), PROPORTIONS["P1_front_2400x1792"]),
        ("V1 seat (2720x1530)", v1, (970, 360, 1720, 1150), PROPORTIONS["V1_seat_2720x1530"]),
        ("Built seat: scale 1.55 + d8568bfe (2720x1530)", built, (970, 360, 1720, 1150), PROPORTIONS["Built_seat_scale155_d8568bfe_2720x1530"]),
    ]

    col_w = 640
    img_h = 650
    gap = 32
    x0 = 28
    y0 = 82

    colors = {
        "head_cheeks": (0, 235, 255),
        "head_ears": (255, 225, 60),
        "shoulder_corner": (95, 235, 115),
        "shoulder_deltoid": (255, 155, 55),
        "widest_sleeves": (235, 95, 225),
    }

    for i, (title, full_im, crop_box, pdata) in enumerate(specs):
        cx = x0 + i * (col_w + gap)
        draw.rectangle([cx, y0, cx + col_w, H - 20], fill=(26, 28, 32), outline=(58, 60, 68), width=1)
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
        ck = pdata["head_cheeks"]
        er = pdata["head_ears"]
        ck_s = f"{ck['px']} px" + (f" ({ck['vs_V1_pct']:+.1f}% vs V1)" if "vs_V1_pct" in ck else "")
        er_s = f"{er['px']} px" + (f" ({er['vs_V1_pct']:+.1f}% vs V1)" if "vs_V1_pct" in er else "")
        draw.text((cx + 14, ty), f"Cheeks: {ck_s}   |   Ears: {er_s}", fill=(235, 235, 235), font=f_txt)
        ty += 22
        sw_line = f"Corner: {pdata['shoulder_corner']['px']} px   |   Deltoid: {pdata['shoulder_deltoid']['px']} px"
        if "widest_sleeves" in pdata:
            sw_line += f"   |   Sleeves: {pdata['widest_sleeves']['px']} px"
        draw.text((cx + 14, ty), sw_line, fill=(230, 230, 230), font=f_txt)
        ty += 24
        draw.text((cx + 14, ty), f"Cheeks/Corner: {r['cheeks_over_corner']:.3f}   |   Cheeks/Deltoid: {r['cheeks_over_deltoid']:.3f}", fill=(0, 235, 255), font=f_lbl)
        ty += 22
        draw.text((cx + 14, ty), f"Ears/Corner:   {r['ears_over_corner']:.3f}   |   Ears/Deltoid:   {r['ears_over_deltoid']:.3f}", fill=(255, 225, 60), font=f_lbl)
        ty += 24
        if "cigar" in pdata:
            cg = pdata["cigar"]
            extra = f" ({cg['length_vs_V1_pct']:+.1f}% L, {cg['thickness_vs_V1_pct']:+.1f}% T vs V1)" if "length_vs_V1_pct" in cg else ""
            draw.text((cx + 14, ty), f"Cigar: {cg['visible_length_px']} px L x {cg['barrel_thickness_px']} px T{extra}", fill=(255, 195, 120), font=f_txt)
            ty += 20
            eye_s = f"Eye Y: {pdata['eye_avg_y_px']} px" + (f" (world eyeZ={pdata['eye_world_z_m']:.4f} m HELD)" if "eye_world_z_m" in pdata else "")
            draw.text((cx + 14, ty), eye_s, fill=(175, 225, 185), font=f_txt)
        else:
            draw.text((cx + 14, ty), "Reference turnaround (front crop)", fill=(160, 162, 170), font=f_txt)

    sheet_path = OUT / "sheet_call217_proportion.png"
    canvas.save(sheet_path)
    print(f"Saved {sheet_path} ({canvas.size})")

    metrics = {
        "call": "M130 Call 217",
        "head_ref_commit": "d8568bfe",
        "headMount_scale": 1.55,
        "deterministic_sha256": {
            "sal_body_film_glb": "f84c9533c7c1b4163978da09f50f9875d1df63102a629973d24c217c55953549",
            "record_seated_film_json": "fa44d8b6ea632f08f6e39eeec9e0d80035e1c0ba15fb5c8ecafd716b00aba731",
        },
        "head_clear_rest": {
            "shirt_points": 0,
            "tie_points": 0,
            "waistcoat_points": 0,
            "jacket_points": 0,
            "collarRimToSkin_m": [0.006, 0.0088],
        },
        "proportions": PROPORTIONS,
    }
    (OUT / "metrics.json").write_text(json.dumps(metrics, indent=2) + "\n")
    print(f"Saved {OUT / 'metrics.json'}")


if __name__ == "__main__":
    main()
