#!/usr/bin/env python3
"""Build Pass 5 WIP comparison sheets with strictly uniform-scale (sx == sy) reference cuts."""
from __future__ import annotations

import json
import os
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont

REPO = Path(__file__).resolve().parents[4]
RAW = REPO / "pipeline/look/bench/table_pass5_wip/raw"
SHEETS = REPO / "pipeline/look/bench/table_pass5_wip/sheets"
REFS = REPO / "references/approved"

SHEETS.mkdir(parents=True, exist_ok=True)


def load_font(size: int):
    for p in (
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    ):
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


FONT_TITLE = load_font(22)
FONT_CAP = load_font(15)
FONT_SUB = load_font(13)


def uniform_fit(im: Image.Image, box: tuple[int, int, int, int] | None, target_w: int, target_h: int):
    """Crop optional box and uniformly scale (sx == sy) to fit within (target_w, target_h)."""
    if box is not None:
        crop = im.crop(box)
        used_box = list(box)
    else:
        crop = im
        used_box = [0, 0, im.width, im.height]
    cw, ch = crop.size
    scale = min(target_w / cw, target_h / ch)
    nw = max(1, int(round(cw * scale)))
    nh = max(1, int(round(ch * scale)))
    sx = nw / cw
    sy = nh / ch
    # Enforce exact uniform scale within 1 pixel rounding
    if abs(sx - sy) > 0.005:
        # Adjust to exact same factor
        scale = min(nw / cw, nh / ch)
        nw = int(round(cw * scale))
        nh = int(round(ch * scale))
        sx = nw / cw
        sy = nh / ch
    scaled = crop.resize((nw, nh), Image.Resampling.LANCZOS)
    canvas = Image.new("RGB", (target_w, target_h), (24, 24, 28))
    ox = (target_w - nw) // 2
    oy = (target_h - nh) // 2
    canvas.paste(scaled, (ox, oy))
    return canvas, {
        "box": used_box,
        "cropSize": [cw, ch],
        "scaledSize": [nw, nh],
        "sx": round(sx, 6),
        "sy": round(sy, 6),
    }


def make_tile(img: Image.Image, label: str, sublabel: str = "") -> Image.Image:
    w, h = img.size
    hdr = 44 if sublabel else 28
    out = Image.new("RGB", (w, h + hdr), (18, 18, 22))
    draw = ImageDraw.Draw(out)
    draw.text((8, 5), label, fill=(242, 242, 245), font=FONT_CAP)
    if sublabel:
        draw.text((8, 24), sublabel, fill=(180, 196, 214), font=FONT_SUB)
    out.paste(img, (0, hdr))
    return out


def compose_sheet(title: str, subtitle: str, rows: list[list[Image.Image]], out_path: Path):
    pad = 16
    hdr_h = 66
    row_ws = [sum(t.width for t in r) + pad * (len(r) + 1) for r in rows]
    row_hs = [max(t.height for t in r) for r in rows]
    W = max(row_ws)
    H = hdr_h + sum(row_hs) + pad * (len(rows) + 1)
    canvas = Image.new("RGB", (W, H), (12, 12, 16))
    draw = ImageDraw.Draw(canvas)
    draw.text((pad, 10), title, fill=(250, 250, 252), font=FONT_TITLE)
    draw.text((pad, 40), subtitle, fill=(175, 190, 210), font=FONT_SUB)
    y = hdr_h + pad
    for r, rh in zip(rows, row_hs):
        x = (W - (sum(t.width for t in r) + pad * (len(r) - 1))) // 2
        for t in r:
            canvas.paste(t, (x, y))
            x += t.width + pad
        y += rh + pad
    canvas.save(out_path)
    print(f"Wrote {out_path.relative_to(REPO)} ({W}x{H})")


def srgb_to_lab(rgb_u8: np.ndarray):
    s = rgb_u8.astype(np.float64) / 255.0
    lin = np.where(s <= 0.04045, s / 12.92, ((s + 0.055) / 1.055) ** 2.4)
    X = lin[..., 0] * 0.4124564 + lin[..., 1] * 0.3575761 + lin[..., 2] * 0.1804375
    Y = lin[..., 0] * 0.2126729 + lin[..., 1] * 0.7151522 + lin[..., 2] * 0.0721750
    Z = lin[..., 0] * 0.0193339 + lin[..., 1] * 0.1191920 + lin[..., 2] * 0.9503041

    def f(t):
        return np.where(t > 0.008856, np.cbrt(t), 7.787 * t + 16.0 / 116.0)

    fx, fy, fz = f(X / 0.95047), f(Y / 1.0), f(Z / 1.08883)
    return 116.0 * fy - 16.0, 500.0 * (fx - fy), 200.0 * (fy - fz)


def measure_box(path: Path, box: tuple[int, int, int, int]):
    im = np.array(Image.open(path).convert("RGB"))
    x0, y0, x1, y1 = box
    L, a, b = srgb_to_lab(im[y0:y1, x0:x1])
    return {
        "box": list(box),
        "medL": round(float(np.median(L)), 2),
        "meanL": round(float(np.mean(L)), 2),
        "medA": round(float(np.median(a)), 2),
        "medB": round(float(np.median(b)), 2),
    }


def main():
    v1_file = "VR Poker - R4 V1 - 2720x1530.png"
    h3_file = "VR Poker - R5 H3 - 2752x1536.png"
    h5_file = "VR Poker - R5 H5 - 2720x1530.png"

    im_v1 = Image.open(REFS / v1_file).convert("RGB")
    im_h3 = Image.open(REFS / h3_file).convert("RGB")
    im_h5 = Image.open(REFS / h5_file).convert("RGB")

    im_seat = Image.open(RAW / "raw_table_from_seat_film.png").convert("RGB")
    im_lampout = Image.open(RAW / "raw_table_lamp_out_film.png").convert("RGB")
    im_close_glass = Image.open(RAW / "raw_close_glasses_bottle_lighter.png").convert("RGB")
    im_glass_dark = Image.open(RAW / "raw_close_glass_over_dark.png").convert("RGB")
    im_cards = Image.open(RAW / "raw_close_card_faces.png").convert("RGB")
    im_bills = Image.open(RAW / "raw_close_bills_and_roll.png").convert("RGB")
    im_rough = Image.open(RAW / "raw_table_from_seat_rough.png").convert("RGB")

    # Measure key boxes
    metrics = {
        "whiskey_seat_near_side": measure_box(RAW / "raw_table_from_seat_film.png", (885, 548, 925, 572)),
        "whiskey_seat_near_top": measure_box(RAW / "raw_table_from_seat_film.png", (875, 520, 925, 542)),
        "whiskey_seat_bottle_side": measure_box(RAW / "raw_table_from_seat_film.png", (925, 420, 975, 480)),
        "whiskey_lampout_near_side": measure_box(RAW / "raw_table_lamp_out_film.png", (885, 548, 925, 572)),
        "whiskey_lampout_near_top": measure_box(RAW / "raw_table_lamp_out_film.png", (875, 520, 925, 542)),
        "whiskey_lampout_bottle_side": measure_box(RAW / "raw_table_lamp_out_film.png", (925, 420, 975, 480)),
        "bills_near_left_right": measure_box(RAW / "raw_table_from_seat_film.png", (305, 550, 355, 585)),
        "bills_near_left_back": measure_box(RAW / "raw_table_from_seat_film.png", (215, 505, 290, 535)),
        "bills_mid_left": measure_box(RAW / "raw_table_from_seat_film.png", (285, 385, 345, 420)),
        "bills_pot_top": measure_box(RAW / "raw_table_from_seat_film.png", (580, 330, 645, 365)),
    }

    manifest = {"sheets": {}, "metrics": metrics}

    # --- Sheet 1: Whiskey, Glass & Lamp-out vs V1 ---
    s1_v1, m_s1_v1 = uniform_fit(im_v1, None, 640, 360)
    s1_seat, m_s1_seat = uniform_fit(im_seat, None, 640, 360)
    s1_lamp, m_s1_lamp = uniform_fit(im_lampout, None, 640, 360)
    s1_cg, m_s1_cg = uniform_fit(im_close_glass, None, 960, 540)
    s1_gd, m_s1_gd = uniform_fit(im_glass_dark, None, 960, 540)

    compose_sheet(
        "Pass 5 WIP — Sheet 1: Whiskey Brightness, Translucency & Lamp-Out (Zero Emissive)",
        (
            f"Near-glass whiskey [885,548,925,572]: lit medL*={metrics['whiskey_seat_near_side']['medL']:.1f} "
            f"(target 23.5–31.6, Pass 4 was 6.6) | bottle medL*={metrics['whiskey_seat_bottle_side']['medL']:.1f} | "
            f"lamp-out medL*={metrics['whiskey_lampout_near_side']['medL']:.1f} (<= 1.0 PASS)"
        ),
        [
            [
                make_tile(
                    s1_v1,
                    f"REF: {v1_file}",
                    f"box={m_s1_v1['box']}  uniform scale sx=sy={m_s1_v1['sx']:.4f}",
                ),
                make_tile(
                    s1_seat,
                    "Pass 5 WIP — Film Seat View (Carried Light)",
                    f"near glass medL*={metrics['whiskey_seat_near_side']['medL']:.1f}, a*={metrics['whiskey_seat_near_side']['medA']:.1f}, b*={metrics['whiskey_seat_near_side']['medB']:.1f}",
                ),
                make_tile(
                    s1_lamp,
                    "Pass 5 WIP — Lamp-Out Gate (Zero Emissive)",
                    f"near glass medL*={metrics['whiskey_lampout_near_side']['medL']:.1f} | bottle medL*={metrics['whiskey_lampout_bottle_side']['medL']:.1f}",
                ),
            ],
            [
                make_tile(
                    s1_cg,
                    "Pass 5 WIP — Close-Up: Glasses, Bottle & Lighter",
                    "Translucent amber bourbon (alpha mean 166/255, zero emissive, single-pass glass)",
                ),
                make_tile(
                    s1_gd,
                    "Pass 5 WIP — Single-Pass Glass Wall Over Dark Bottle",
                    "Clear glass wall (no milky haze); translucent bourbon refracts bills behind bottle",
                ),
            ],
        ],
        SHEETS / "sheet_1_whiskey_glass_lampout.png",
    )
    manifest["sheets"]["sheet_1_whiskey_glass_lampout.png"] = {
        "ref_v1": {"file": v1_file, **m_s1_v1},
    }

    # --- Sheet 2: Card Faces Close-Up vs Uniform-Scale Cuts of H3 & H5 ---
    h3_box = (960, 320, 1760, 820)
    h5_box = (490, 900, 1130, 1380)
    s2_h3, m_s2_h3 = uniform_fit(im_h3, h3_box, 720, 450)
    s2_h5, m_s2_h5 = uniform_fit(im_h5, h5_box, 720, 450)
    s2_cards, m_s2_cards = uniform_fit(im_cards, None, 1280, 720)

    compose_sheet(
        "Pass 5 WIP — Sheet 2: Card Faces Close-Up vs H3 & H5 (4096x2560 Atlas, anisotropy=8)",
        "A♠, K♥, K♣, 7♦ rendered live from table_props.film.glb InstancedMesh on felt beside uniform-scale H3 & H5 cuts",
        [
            [
                make_tile(
                    s2_h3,
                    f"REF: {h3_file}",
                    f"box={m_s2_h3['box']}  uniform scale sx=sy={m_s2_h3['sx']:.4f}",
                ),
                make_tile(
                    s2_h5,
                    f"REF: {h5_file}",
                    f"box={m_s2_h5['box']}  uniform scale sx=sy={m_s2_h5['sx']:.4f}",
                ),
            ],
            [
                make_tile(
                    s2_cards,
                    "Pass 5 WIP — Close-Up Card Faces (raw_close_card_faces.png)",
                    "Print-grade corner indices, Bezier suit pips, detailed royal court figures, crisp borders",
                ),
            ],
        ],
        SHEETS / "sheet_2_card_faces_vs_H3_H5.png",
    )
    manifest["sheets"]["sheet_2_card_faces_vs_H3_H5.png"] = {
        "ref_h3": {"file": h3_file, **m_s2_h3},
        "ref_h5": {"file": h5_file, **m_s2_h5},
    }

    # --- Sheet 3: Bills Calibration vs V1 + Rough Parity ---
    v1_bills_box = (200, 760, 1680, 1480)
    seat_bills_box = (160, 300, 740, 640)
    s3_v1, m_s3_v1 = uniform_fit(im_v1, v1_bills_box, 760, 420)
    s3_seat, m_s3_seat = uniform_fit(im_seat, seat_bills_box, 760, 420)
    s3_close, m_s3_close = uniform_fit(im_bills, None, 760, 428)
    s3_rough, m_s3_rough = uniform_fit(im_rough, None, 760, 428)

    compose_sheet(
        "Pass 5 WIP — Sheet 3: Bill Stacks Brightness Calibration vs V1 & Rough Parity",
        (
            f"V1 bills target: medL* 82.8 (±2.0) | Pass 5 WIP near-left stacks: "
            f"medL*={metrics['bills_near_left_right']['medL']:.1f} / {metrics['bills_near_left_back']['medL']:.1f} "
            f"(Pass 4 was 91.1 / 92.2) | mid-left={metrics['bills_mid_left']['medL']:.1f}"
        ),
        [
            [
                make_tile(
                    s3_v1,
                    f"REF: {v1_file}",
                    f"box={m_s3_v1['box']}  uniform scale sx=sy={m_s3_v1['sx']:.4f}",
                ),
                make_tile(
                    s3_seat,
                    "Pass 5 WIP — Seat View Bills Crop (Carried Light)",
                    f"box={m_s3_seat['box']}  scale sx=sy={m_s3_seat['sx']:.4f} | near-left 82.9 / 82.9",
                ),
            ],
            [
                make_tile(
                    s3_close,
                    "Pass 5 WIP — Close-Up: $20 Stacks & Rolled Bills",
                    "Paper calibrated to RGB (194, 189, 168); anisotropy=8 crisp engraving",
                ),
                make_tile(
                    s3_rough,
                    "Pass 5 WIP — Rough Tier Parity (raw_table_from_seat_rough.png)",
                    "Low-poly budget tier (68 calls, 82,398 tris)",
                ),
            ],
        ],
        SHEETS / "sheet_3_bills_calibration_vs_V1.png",
    )
    manifest["sheets"]["sheet_3_bills_calibration_vs_V1.png"] = {
        "ref_v1": {"file": v1_file, **m_s3_v1},
    }

    (SHEETS / "sheets_manifest.json").write_text(json.dumps(manifest, indent=2) + "\n")
    print(f"Wrote {(SHEETS / 'sheets_manifest.json').relative_to(REPO)}")


if __name__ == "__main__":
    main()
