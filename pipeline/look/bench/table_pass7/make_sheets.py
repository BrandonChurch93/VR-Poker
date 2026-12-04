#!/usr/bin/env python3
"""Table & Props Pass 7 (M160 Call 251 / Join 37 main light + G3) comparison sheet generator.

Generates ALL Section 5 sheets:
  - sheet_01_film_vs_rough_vs_v1.png     (rough beside film in same frame + V1 + lamp-out + neon-off)
  - sheet_02_table_felt_rail_tape.png    (felt weave/burns/stitched line, rail seam, far rail, tape vs V1/T)
  - sheet_03_whiskey_glass_bottle_ashtray.png (whiskey glass, veil-over-dark, bottle label, ashtray vs V1/T)
  - sheet_04_bills_roll_dice_cards.png   (stack & roll in sharp focus, dice, card faces vs H3/H5, card backs)
  - sheet_05_metals_lighter_keys_cutter.png (lighter, 3D keys, cigar cutter vs V1/V2)
  - sheet_06_side_furniture_and_props.png (side table, bowl, cigar box, crate, carrier, caps/opener under
                                          room light AND under the single named plain bench light vs V2/V3)

Strict M153 Section 5 rule:
  ALL reference tiles are plain uniform-scale cuts (sx == sy) from references/approved/,
  explicitly naming the file, [x0, y0, x1, y1] pixel box, and scale factor on every tile.
"""

from __future__ import annotations

import json
import pathlib
from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[4]
OUT = ROOT / "pipeline/look/bench/table_pass7"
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

    # Box-overlay tile on film 2720x1530 showing call242_light SEAT_BOXES + extra boxes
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
        "Pass 7 — Sheet 1: room.v1 Film vs Rough (M153 4k), Approved V1, Lamp-Out & Neon-Off",
        f"Main Join 37 light + G3 [1.13,0.93,0.93], captions OFF. Film felt={f_felt} L* vs Rough felt={r_felt} L*; Film rail_R={f_rail} L* vs Rough rail_R={r_rail} L*; Lamp-out whiskey={l_whis} L*.",
        [
            (film_tile, "BUILT: room.v1 FILM (2720x1530)", film_meta),
            (rough_tile, "BUILT: room.v1 ROUGH (2720x1530) — same main light + G3", rough_meta),
            (v1_tile, "APPROVED: R4 V1 (2720x1530)", v1_meta),
            (ov_tile, "MEASUREMENT BOXES on room.v1 FILM", f"call242_light + Pass 7 boxes sx=sy={ov_s:.3f}"),
            (lamp_tile, "BUILT: room.v1 FILM LAMP-OUT (zero-emissive whiskey)", lamp_meta),
            (neon_tile, "BUILT: room.v1 FILM NEON-OFF (4d pink-neon probe)", neon_meta),
        ],
        cols=2,
        cell_w=cw,
        cell_h=ch,
        out_name="sheet_01_film_vs_rough_vs_v1.png",
    )

    # -----------------------------------------------------------------------
    # Sheet 2: Table felt weave, cigarette burns, stitched betting line, leather rail, tape
    # -----------------------------------------------------------------------
    cw2, ch2 = 640, 400
    t_felt, m_felt = raw_tile("close_felt_burns_line.png", cw2, ch2)
    r_felt_t, rm_felt_t = uniform_cut("VR Poker - R4 V1 - 2720x1530.png", [1100, 1180, 1720, 1500], cw2, ch2)
    t_rail, m_rail = raw_tile("close_rail_seam.png", cw2, ch2)
    r_rail_t, rm_rail_t = uniform_cut("VR Poker - R4 V1 - 2720x1530.png", [2100, 1200, 2650, 1520], cw2, ch2)
    t_far, m_far = raw_tile("close_rail_far.png", cw2, ch2)
    r_far_t, rm_far_t = uniform_cut("VR Poker - R4 V1 - 2720x1530.png", [950, 860, 1750, 1160], cw2, ch2)
    t_tape, m_tape = raw_tile("close_tape.png", cw2, ch2)
    r_tape_t, rm_tape_t = uniform_cut("VR Poker - R4 V1 - 2720x1530.png", [200, 1180, 620, 1460], cw2, ch2)

    make_grid(
        "Pass 7 — Sheet 2: Felt Weave/Burns/Stitched Line (4g), Leather Rail (4d) & Duct Tape",
        "Woven felt visible at 4x, charred cigarette burns, stitched-thread dashed betting line, saddle-brown leather rail & stitches.",
        [
            (t_felt, "BUILT: Felt weave (4x), burns & stitched line", m_felt),
            (r_felt_t, "APPROVED: V1 felt / line / burns", rm_felt_t),
            (t_rail, "BUILT: Saddle-brown rail, radial seam & stitches", m_rail),
            (r_rail_t, "APPROVED: V1 right leather rail", rm_rail_t),
            (t_far, "BUILT: Far rail facing pink neon", m_far),
            (r_far_t, "APPROVED: V1 far rail", rm_far_t),
            (t_tape, "BUILT: Duct tape patch on left rail", m_tape),
            (r_tape_t, "APPROVED: R4 T left rail / tape", rm_tape_t),
        ],
        cols=2,
        cell_w=cw2,
        cell_h=ch2,
        out_name="sheet_02_table_felt_rail_tape.png",
    )

    # -----------------------------------------------------------------------
    # Sheet 3: Whiskey glass, glass veil over dark, whiskey bottle label, ashtray
    # -----------------------------------------------------------------------
    t_wg, m_wg = raw_tile("close_whiskey_glass.png", cw2, ch2)
    r_wg, rm_wg = uniform_cut("VR Poker - R4 V1 - 2720x1530.png", [1880, 1220, 2220, 1520], cw2, ch2)
    t_gd, m_gd = raw_tile("close_glass_over_dark.png", cw2, ch2)
    r_gd, rm_gd = uniform_cut("VR Poker - R4 V1 - 2720x1530.png", [760, 1080, 1040, 1300], cw2, ch2)
    t_wb, m_wb = raw_tile("close_whiskey_bottle.png", cw2, ch2)
    r_wb, rm_wb = uniform_cut("VR Poker - R4 V1 - 2720x1530.png", [1620, 740, 1940, 1140], cw2, ch2)
    t_at, m_at = raw_tile("close_ashtray.png", cw2, ch2)
    r_at, rm_at = uniform_cut("VR Poker - R4 V1 - 2720x1530.png", [400, 1140, 760, 1380], cw2, ch2)

    make_grid(
        "Pass 7 — Sheet 3: Whiskey Glass (4a), Glass Veil, Bottle Label (4f) & Ashtray (4c)",
        "Liquid flush on glass inner floor, no white fan streaks, no pink ring, OLD PAIL label facing player, low-veil ashtray with ash + butts.",
        [
            (t_wg, "BUILT: Whiskey glass close-up (x2)", m_wg),
            (r_wg, "APPROVED: V1 whiskey glass", rm_wg),
            (t_gd, "BUILT: Whiskey glass over dark background (veil check)", m_gd),
            (r_gd, "APPROVED: V1 glass over dark", rm_gd),
            (t_wb, "BUILT: Whiskey bottle — OLD PAIL label facing player", m_wb),
            (r_wb, "APPROVED: V1 whiskey bottle", rm_wb),
            (t_at, "BUILT: Low-veil glass ashtray + ash & 3 cigarette butts", m_at),
            (r_at, "APPROVED: V1 ashtray", rm_at),
        ],
        cols=2,
        cell_w=cw2,
        cell_h=ch2,
        out_name="sheet_03_whiskey_glass_bottle_ashtray.png",
    )

    # -----------------------------------------------------------------------
    # Sheet 4: Banded $20 stack & roll (sharp focus, 4e), dice, card faces vs H3/H5, card backs
    # -----------------------------------------------------------------------
    t_st, m_st = raw_tile("close_stack.png", cw2, ch2)
    r_st, rm_st = uniform_cut("VR Poker - R4 V1 - 2720x1530.png", [1840, 1150, 2140, 1360], cw2, ch2)
    t_rl, m_rl = raw_tile("close_roll.png", cw2, ch2)
    r_rl, rm_rl = uniform_cut("VR Poker - R4 V1 - 2720x1530.png", [1080, 1120, 1460, 1360], cw2, ch2)
    t_cf, m_cf = raw_tile("close_card_faces.png", cw2, ch2)
    r_h3, rm_h3 = uniform_cut("VR Poker - R5 H3 - 2752x1536.png", [400, 40, 2350, 760], cw2, ch2)
    t_cb, m_cb = raw_tile("close_card_backs.png", cw2, ch2)
    r_h5, rm_h5 = uniform_cut("VR Poker - R5 H5 - 2720x1530.png", [800, 780, 1920, 1460], cw2, ch2)
    t_di, m_di = raw_tile("close_dice.png", cw2, ch2)
    r_di, rm_di = uniform_cut("VR Poker - R4 V1 - 2720x1530.png", [1560, 1060, 1740, 1190], cw2, ch2)

    make_grid(
        "Pass 7 — Sheet 4: $20 Stack & Roll in Sharp Focus (4e), Card Faces vs H3/H5, Backs & Dice",
        "Right-way-round bill roll UV, sharpened 2048px $20 bill print, warm paper, faces beside H3 & H5, lattice backs, rounded dice.",
        [
            (t_st, "BUILT: Banded $20 stack (sharp focus)", m_st),
            (r_st, "APPROVED: V1 banded stack", rm_st),
            (t_rl, "BUILT: $20 bill roll (right-way-round UV, sharp focus)", m_rl),
            (r_rl, "APPROVED: V1 bill roll", rm_rl),
            (t_cf, "BUILT: Card faces close (A♠ K♥ K♣ 7♦)", m_cf),
            (r_h3, "APPROVED: R5 H3 card faces", rm_h3),
            (t_cb, "BUILT: Card backs close (burgundy lattice)", m_cb),
            (r_h5, "APPROVED: R5 H5 card faces/backs", rm_h5),
            (t_di, "BUILT: Dice close-up", m_di),
            (r_di, "APPROVED: V1 dice", rm_di),
        ],
        cols=2,
        cell_w=cw2,
        cell_h=ch2,
        out_name="sheet_04_bills_roll_dice_cards.png",
    )

    # -----------------------------------------------------------------------
    # Sheet 5: Metals — Lighter, 3D Sculpted Keys (4b), Cigar Cutter
    # -----------------------------------------------------------------------
    t_lt, m_lt = raw_tile("close_lighter.png", cw2, ch2)
    r_lt, rm_lt = uniform_cut("VR Poker - R4 V1 - 2720x1530.png", [2040, 1180, 2320, 1400], cw2, ch2)
    t_ky, m_ky = raw_tile("close_keys.png", cw2, ch2)
    t_kyb, m_kyb = raw_tile("bench_keys.png", cw2, ch2)
    t_cc, m_cc = raw_tile("close_cigar_cutter.png", cw2, ch2)
    t_ccb, m_ccb = raw_tile("bench_cigar_cutter.png", cw2, ch2)
    r_cc, rm_cc = uniform_cut("VR Poker - R4 V2 - 2720x1530.png", [1820, 1080, 2240, 1340], cw2, ch2)
    r_ky, rm_ky = uniform_cut("VR Poker - R4 V1 - 2720x1530.png", [640, 1110, 960, 1340], cw2, ch2)

    make_grid(
        "Pass 7 — Sheet 5: Metals — Brass Lighter, 3D Sculpted Keys & Brushed Steel Cutter (4b)",
        "Metalness tuned for single-lamp no-IBL room; sculpted 3D S5 keys with holes, ribs & teeth. Plain bench light: Dir #fff6e8 int 2.6 + Hemi 0.65.",
        [
            (t_lt, "BUILT: Brass lighter (main room light + G3)", m_lt),
            (r_lt, "APPROVED: V1 lighter", rm_lt),
            (t_ky, "BUILT: 3D car keys (main room light + G3)", m_ky),
            (r_ky, "APPROVED: V1 keys area", rm_ky),
            (t_kyb, "BUILT: 3D car keys (plain bench light — form only)", m_kyb),
            (t_cc, "BUILT: Cigar cutter (main room light + G3)", m_cc),
            (t_ccb, "BUILT: Cigar cutter (plain bench light — form only)", m_ccb),
            (r_cc, "APPROVED: V2 cigar cutter", rm_cc),
        ],
        cols=2,
        cell_w=cw2,
        cell_h=ch2,
        out_name="sheet_05_metals_lighter_keys_cutter.png",
    )

    # -----------------------------------------------------------------------
    # Sheet 6: Side Table (4i, 4j), Peanut Bowl, Cigar Box, Crate, Beer Carrier & Caps/Opener (4h)
    # -----------------------------------------------------------------------
    t_stbl, m_stbl = raw_tile("close_side_table.png", cw2, ch2)
    r_v2, rm_v2 = uniform_cut("VR Poker - R4 V2 - 2720x1530.png", [1450, 720, 2720, 1520], cw2, ch2)
    t_bwl, m_bwl = raw_tile("close_peanut_bowl.png", cw2, ch2)
    t_bwlb, m_bwlb = raw_tile("bench_peanut_bowl.png", cw2, ch2)
    t_cbx, m_cbx = raw_tile("bench_cigar_box.png", cw2, ch2)
    t_mtc, m_mtc = raw_tile("bench_matchbook.png", cw2, ch2)
    t_cr, m_cr = raw_tile("close_crate_top.png", cw2, ch2)
    r_v3, rm_v3 = uniform_cut("VR Poker - R4 V3 - 2720x1530.png", [0, 140, 1220, 1080], cw2, ch2)
    t_bc, m_bc = raw_tile("bench_beer_carrier.png", cw2, ch2)
    t_co, m_co = raw_tile("bench_crate_caps_opener.png", cw2, ch2)

    make_grid(
        "Pass 7 — Sheet 6: Side Table (4i/4j), Peanut Bowl, Cigar Box, Crate, Carrier & Caps/Opener (4h)",
        "100% UP side-table normals, lifted wood/bowl albedo, visible carrier hand hole, caps+opener ON TOP of planks. Plain bench light: Dir #fff6e8 int 2.6 + Hemi 0.65.",
        [
            (t_stbl, "BUILT: Side table & props (main room light + G3)", m_stbl),
            (r_v2, "APPROVED: R4 V2 side table & props", rm_v2),
            (t_bwl, "BUILT: Peanut bowl (main room light + G3)", m_bwl),
            (t_bwlb, "BUILT: Peanut bowl (plain bench light — form only)", m_bwlb),
            (t_cbx, "BUILT: Cigar box (plain bench light — form only)", m_cbx),
            (t_mtc, "BUILT: Matchbook (plain bench light — form only)", m_mtc),
            (t_cr, "BUILT: Side crate, beer carrier, caps & opener (room light)", m_cr),
            (r_v3, "APPROVED: R4 V3 side crate & beer carrier", rm_v3),
            (t_bc, "BUILT: Beer carrier w/ open hand hole (plain bench light)", m_bc),
            (t_co, "BUILT: 3 gold caps + opener ON TOP of crate planks (bench)", m_co),
        ],
        cols=2,
        cell_w=cw2,
        cell_h=ch2,
        out_name="sheet_06_side_furniture_and_props.png",
    )


if __name__ == "__main__":
    main()
