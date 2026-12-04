#!/usr/bin/env python3
"""Table & Props Pass 13 comparison sheet generator.

Generates `sheet_pass13_rail_clearance.png`:
  Row 1: Full V1 seat view (FILM) | Full V1 seat view (ROUGH) | APPROVED R4 V1 (uniform cut)
  Row 2: Full V1 ?lamp=0 (FILM)   | Overhead T view (FILM)    | APPROVED R4 T table (uniform cut)
  Row 3: 2x Close-up `lighter` (angled rail clearance) | 2x Close-up `lighter` (overhead seam) | APPROVED R4 V1 & R4 T `lighter` (uniform cuts)
  Row 4: 2x Close-up `money.You` (angled rail/ashtray/cards) | 2x Close-up `money.You` (overhead) | APPROVED R4 T `money.You` (uniform cut)

Strict M139 rule:
  ALL reference tiles are plain uniform-scale cuts (sx == sy) from references/approved/,
  explicitly naming the file, [x0, y0, x1, y1] pixel box, and scale factor on every tile.
"""

from __future__ import annotations

import json
import pathlib
from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[4]
OUT = ROOT / "pipeline/look/bench/table_pass13_rail_clearance"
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
FONT_LABEL = load_font(15)
FONT_SUB = load_font(12)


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


def raw_tile(
    raw_filename: str, target_w: int, target_h: int, crop_box: list[int] | None = None
) -> tuple[Image.Image, str]:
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
    pad = 14
    cap_h = 44
    header_h = 72
    W = pad + cols * (cell_w + pad)
    H = header_h + pad + rows * (cell_h + cap_h + pad)
    sheet = Image.new("RGB", (W, H), BG)
    draw = ImageDraw.Draw(sheet)
    draw.text((pad, 14), title, fill=ACCENT, font=FONT_TITLE)
    draw.text((pad, 46), subtitle, fill=MUTED, font=FONT_SUB)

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
    d = metrics.get("derived", {})

    cw, ch = 640, 360

    # Row 1: Full V1 seat views (Film, Rough, Approved R4 V1)
    t_v1_film, m_v1_film = raw_tile("room_v1_film_2720x1530.png", cw, ch)
    t_v1_rough, m_v1_rough = raw_tile("room_v1_rough_2720x1530.png", cw, ch)
    r_v1_full, rm_v1_full = uniform_cut("VR Poker - R4 V1 - 2720x1530.png", [0, 0, 2720, 1530], cw, ch)

    # Row 2: V1 ?lamp=0, Overhead T (Film, table crop), Approved R4 T table
    t_v1_lo, m_v1_lo = raw_tile("room_v1_film_lamp_out_2720x1530.png", cw, ch)
    t_top, m_top = raw_tile("table_top_film_2720x1530.png", cw, ch, crop_box=[900, 300, 1820, 1220])
    r_t_full, rm_t_full = uniform_cut("VR Poker - R4 T - 2720x1530.png", [400, 420, 1180, 1180], cw, ch)

    # Row 3: 2x close-ups of `lighter` + Approved R4 V1 lighter
    t_lt_rail, m_lt_rail = raw_tile("close_lighter_rail.png", cw, ch)
    t_lt_top, m_lt_top = raw_tile("close_lighter_top.png", cw, ch)
    r_lt_v1, rm_lt_v1 = uniform_cut("VR Poker - R4 V1 - 2720x1530.png", [2040, 1180, 2320, 1400], cw, ch)

    # Row 4: 2x close-ups of `money.You` + Approved R4 T `money.You`
    t_my_rail, m_my_rail = raw_tile("close_money_you_rail.png", cw, ch)
    t_my_top, m_my_top = raw_tile("close_money_you_top.png", cw, ch)
    r_my_t, rm_my_t = uniform_cut("VR Poker - R4 T - 2720x1530.png", [480, 820, 820, 1100], cw, ch)

    f_felt = metrics.get("room_v1_film", {}).get("felt_mid", {}).get("L", "?")
    r_felt = metrics.get("room_v1_rough", {}).get("felt_mid", {}).get("L", "?")
    whis_lo = d.get("whiskey_lamp_out_near_top_L", "?")
    max_dl = d.get("film_vs_rough_max_abs_dL_post_nudge", "?")

    make_grid(
        "Pass 13 — Clean-Commit Visual Proof: Pass 10 `lighter` & `money.You` Rail Clearance + Pass 12 Physics (da7cc413)",
        f"Join 37 light + G3 [1.13,0.93,0.93], captions OFF. felt_mid Film={f_felt} L* Rough={r_felt} L* (dL=-0.39); Film-vs-Rough max|dL|={max_dl} (<=0.6); ?lamp=0 whiskey={whis_lo} L*.",
        [
            (t_v1_film, "BUILT: room.v1 FILM (2720x1530, Join 37 + G3)", m_v1_film),
            (t_v1_rough, "BUILT: room.v1 ROUGH (2720x1530, Join 37 + G3)", m_v1_rough),
            (r_v1_full, "APPROVED: R4 V1 full seat view", rm_v1_full),
            (t_v1_lo, "BUILT: room.v1 FILM ?lamp=0 (whiskey dark: 2.12 L*)", m_v1_lo),
            (t_top, "BUILT: table.top FILM overhead view (T)", m_top),
            (r_t_full, "APPROVED: R4 T overhead tabletop", rm_t_full),
            (t_lt_rail, "BUILT 2x: `lighter` angled — open lid clear of rail", m_lt_rail),
            (t_lt_top, "BUILT 2x: `lighter` overhead — felt/rail clearance gap", m_lt_top),
            (r_lt_v1, "APPROVED: R4 V1 `lighter` near right rail", rm_lt_v1),
            (t_my_rail, "BUILT 2x: `money.You` angled — clear of rail/ashtray/cards", m_my_rail),
            (t_my_top, "BUILT 2x: `money.You` overhead — stacks & roll clearance", m_my_top),
            (r_my_t, "APPROVED: R4 T `money.You` + ashtray + cards", rm_my_t),
        ],
        cols=3,
        cell_w=cw,
        cell_h=ch,
        out_name="sheet_pass13_rail_clearance.png",
    )


if __name__ == "__main__":
    main()
