#!/usr/bin/env python3
"""Table & Props Pass 9 comparison sheet generator.

Generates Pass 9 proof sheets:
  - sheet_01_film_vs_rough_vs_v1.png     (rough beside film in same frame + V1 + lamp-out + neon-off)
  - sheet_06_side_furniture_and_props.png (folded matchbook room/bench/?lamp=0, side-table water-ring
                                          & edge-wear patina room/bench, bowl, cigar box, crate vs V2/V3)

Strict M153 Section 5 rule:
  ALL reference tiles are plain uniform-scale cuts (sx == sy) from references/approved/,
  explicitly naming the file, [x0, y0, x1, y1] pixel box, and scale factor on every tile.
"""

from __future__ import annotations

import json
import pathlib
from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[4]
OUT = ROOT / "pipeline/look/bench/table_pass9"
RAW = OUT / "raw"
REF = ROOT / "references/approved"

BG = (18, 18, 20)
PANEL_BG = (26, 26, 30)
TEXT = (238, 238, 240)
MUTED = (176, 178, 186)
ACCENT = (235, 198, 118)


def load_font(size: int):
    for p in [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    ]:
        if pathlib.Path(p).exists():
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


FONT_TITLE = load_font(24)
FONT_LABEL = load_font(16)
FONT_SUB = load_font(13)


def uniform_fit(im: Image.Image, target_w: int, target_h: int) -> tuple[Image.Image, float]:
    """Uniform-scale (sx == sy) fit inside (target_w, target_h) with dark letterbox."""
    sw, sh = im.size
    scale = min(target_w / sw, target_h / sh)
    nw = max(1, int(round(sw * scale)))
    nh = max(1, int(round(sh * scale)))
    resized = im.resize((nw, nh), Image.Resampling.LANCZOS)
    canvas = Image.new("RGB", (target_w, target_h), PANEL_BG)
    ox = (target_w - nw) // 2
    oy = (target_h - nh) // 2
    canvas.paste(resized, (ox, oy))
    return canvas, scale


def uniform_cut(
    ref_filename: str, box: list[int], target_w: int, target_h: int
) -> tuple[Image.Image, str]:
    """Uniform-scale (sx == sy) crop from references/approved/<ref_filename>."""
    im = Image.open(REF / ref_filename).convert("RGB")
    x0, y0, x1, y1 = box
    crop = im.crop((x0, y0, x1, y1))
    tile, scale = uniform_fit(crop, target_w, target_h)
    meta = f"REF: {ref_filename} [{x0},{y0},{x1},{y1}] sx=sy={scale:.3f}"
    return tile, meta


def raw_tile(raw_filename: str, target_w: int, target_h: int, crop_box: list[int] | None = None) -> tuple[Image.Image, str]:
    im = Image.open(RAW / raw_filename).convert("RGB")
    if crop_box is not None:
        im = im.crop(tuple(crop_box))
    tile, scale = uniform_fit(im, target_w, target_h)
    bstr = f" crop={crop_box}" if crop_box else ""
    return tile, f"{raw_filename}{bstr} sx=sy={scale:.3f}"


def make_grid(
    title: str,
    subtitle: str,
    cells: list[tuple[Image.Image, str, str]],
    cols: int,
    cell_w: int,
    cell_h: int,
    out_name: str,
):
    rows = (len(cells) + cols - 1) // cols
    pad = 16
    cap_h = 44
    header_h = 70
    W = pad + cols * (cell_w + pad)
    H = header_h + pad + rows * (cell_h + cap_h + pad)
    sheet = Image.new("RGB", (W, H), BG)
    draw = ImageDraw.Draw(sheet)
    draw.text((pad, 14), title, fill=ACCENT, font=FONT_TITLE)
    draw.text((pad, 44), subtitle, fill=MUTED, font=FONT_SUB)

    for idx, (tile, label, sub) in enumerate(cells):
        r = idx // cols
        c = idx % cols
        x = pad + c * (cell_w + pad)
        y = header_h + pad + r * (cell_h + cap_h + pad)
        sheet.paste(tile, (x, y))
        draw.rectangle([x, y + cell_h, x + cell_w, y + cell_h + cap_h], fill=(24, 24, 28))
        draw.text((x + 8, y + cell_h + 4), label, fill=TEXT, font=FONT_LABEL)
        draw.text((x + 8, y + cell_h + 24), sub, fill=MUTED, font=FONT_SUB)

    out_path = OUT / out_name
    sheet.save(out_path)
    print(f"Saved {out_path} ({W}x{H})")


def main():
    metrics_path = OUT / "metrics.json"
    metrics = json.loads(metrics_path.read_text()) if metrics_path.exists() else {}

    # -----------------------------------------------------------------------
    # Sheet 1: Film vs Rough (same frame parity, 4k) + Approved V1 + Lamp-out + Neon-off
    # -----------------------------------------------------------------------
    cw, ch = 800, 450
    v1_tile, v1_meta = uniform_cut("VR Poker - R4 V1 - 2720x1530.png", [0, 0, 2720, 1530], cw, ch)
    film_tile, film_meta = raw_tile("room_v1_film_2720x1530.png", cw, ch)
    rough_tile, rough_meta = raw_tile("room_v1_rough_2720x1530.png", cw, ch)
    lamp_tile, lamp_meta = raw_tile("room_v1_film_lamp_out_2720x1530.png", cw, ch)
    neon_tile, neon_meta = raw_tile("room_v1_film_neon_off_2720x1530.png", cw, ch)

    film_ov = Image.open(RAW / "room_v1_film_2720x1530.png").convert("RGB")
    od = ImageDraw.Draw(film_ov)
    for name, m in metrics.get("room_v1_film", {}).items():
        b = m["box"]
        od.rectangle(b, outline=(80, 255, 120), width=4)
    ov_tile, ov_s = uniform_fit(film_ov, cw, ch)

    f_felt = metrics.get("room_v1_film", {}).get("felt_mid", {}).get("L", "?")
    r_felt = metrics.get("room_v1_rough", {}).get("felt_mid", {}).get("L", "?")
    f_rail = metrics.get("room_v1_film", {}).get("rail_R", {}).get("L", "?")
    r_rail = metrics.get("room_v1_rough", {}).get("rail_R", {}).get("L", "?")
    l_whis = metrics.get("room_v1_film_lamp_out", {}).get("whiskey_near_top", {}).get("L", "?")

    make_grid(
        "Pass 9 — Sheet 1: room.v1 Film vs Rough (M153 4k), Approved V1, Lamp-Out & Neon-Off",
        f"Main Join 37 light + G3 [1.13,0.93,0.93], captions OFF. Film felt={f_felt} L* vs Rough felt={r_felt} L*; Film rail_R={f_rail} L* vs Rough rail_R={r_rail} L*; Lamp-out whiskey={l_whis} L*.",
        [
            (film_tile, "BUILT: room.v1 FILM (2720x1530)", film_meta),
            (rough_tile, "BUILT: room.v1 ROUGH (2720x1530) — same main light + G3", rough_meta),
            (v1_tile, "APPROVED: R4 V1 (2720x1530)", v1_meta),
            (ov_tile, "MEASUREMENT BOXES on room.v1 FILM", f"call242_light + Pass 9 boxes sx=sy={ov_s:.3f}"),
            (lamp_tile, "BUILT: room.v1 FILM LAMP-OUT (zero-emissive whiskey)", lamp_meta),
            (neon_tile, "BUILT: room.v1 FILM NEON-OFF (4d pink-neon probe)", neon_meta),
        ],
        cols=2,
        cell_w=cw,
        cell_h=ch,
        out_name="sheet_01_film_vs_rough_vs_v1.png",
    )

    # -----------------------------------------------------------------------
    # Sheet 6: Folded Matchbook, Side-Table Patina, Peanut Bowl, Cigar Box & Crate
    # -----------------------------------------------------------------------
    cw2, ch2 = 640, 400
    t_stbl, m_stbl = raw_tile("close_side_table.png", cw2, ch2)
    t_stblb, m_stblb = raw_tile("bench_side_table.png", cw2, ch2)
    r_v2, rm_v2 = uniform_cut("VR Poker - R4 V2 - 2720x1530.png", [1450, 720, 2720, 1520], cw2, ch2)
    t_mtc_r, m_mtc_r = raw_tile("close_matchbook.png", cw2, ch2)
    t_mtc, m_mtc = raw_tile("bench_matchbook.png", cw2, ch2)
    t_mtc_lo, m_mtc_lo = raw_tile("close_matchbook_lamp_out.png", cw2, ch2)
    t_bwl, m_bwl = raw_tile("close_peanut_bowl.png", cw2, ch2)
    t_cbx, m_cbx = raw_tile("bench_cigar_box.png", cw2, ch2)
    t_cr, m_cr = raw_tile("close_crate_top.png", cw2, ch2)
    r_v3, rm_v3 = uniform_cut("VR Poker - R4 V3 - 2720x1530.png", [0, 140, 1220, 1080], cw2, ch2)

    mb_lo = metrics.get("closeups", {}).get("matchbook_lamp_out_close", {}).get("L", "?")

    make_grid(
        "Pass 9 — Sheet 6: Folded Matchbook, Side-Table Water-Ring & Edge-Wear Patina, Side Props",
        f"Ajar folded matchbook w/ grit striker & stems (?lamp=0 matchbook={mb_lo} L*); subtle chalky water rings & edge scuffs on 100% UP side table.",
        [
            (t_stbl, "BUILT: Side table & patina (main room light + G3)", m_stbl),
            (r_v2, "APPROVED: R4 V2 side table & props", rm_v2),
            (t_stblb, "BUILT: Side table water rings & edge scuffs (plain bench)", m_stblb),
            (t_mtc, "BUILT: Folded matchbook (plain bench — flap, striker, stems)", m_mtc),
            (t_mtc_r, "BUILT: Folded matchbook (main room light + G3)", m_mtc_r),
            (t_mtc_lo, "BUILT: Folded matchbook (?lamp=0 zero-emissive check)", m_mtc_lo),
            (t_bwl, "BUILT: Peanut bowl (main room light + G3)", m_bwl),
            (t_cbx, "BUILT: Cigar box (plain bench light — form only)", m_cbx),
            (t_cr, "BUILT: Side crate, beer carrier, caps & opener (room light)", m_cr),
            (r_v3, "APPROVED: R4 V3 side crate & beer carrier", rm_v3),
        ],
        cols=2,
        cell_w=cw2,
        cell_h=ch2,
        out_name="sheet_06_side_furniture_and_props.png",
    )


if __name__ == "__main__":
    main()
