"""High-resolution supersampled print texture generator for VR Poker Table & Props Pass 4.

Uses system Python Pillow + TrueType serif fonts to render crisp, print-grade 2D artwork:
  - Playing cards 13x4 face atlas (H3/H5: slab-serif ranks, crisp pips, ornate Ace of Spades,
    illustrated court figures inside blue line frame) + plum diagonal lattice back (S1, no medallion)
  - Engraved grey-cream bills (S10: denomination "20", never 100) for banded stack (tan strap) & roll (tan band)
  - Whiskey bottle RGBA map (clear glass alpha ~0.11, opaque cream label with fine-line mop + "OLD PAIL")
  - Beer 6-pack kraft carrier with crisp black 5-point star in thick ring (V3)
  - Long-neck brown beer bottle with cream anchor label (H4)
  - Cross-hatched netted peanut shell albedo & height map (H4)

Run via:
  python3 pipeline/blender/table/make_print_textures.py --out /tmp/vr_poker_print_tex --set film
"""

from __future__ import annotations

import argparse
import math
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont


SERIF_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"
SERIF_COND_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSerifCondensed-Bold.ttf"
SERIF_REG = "/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf"


def _font(path: str, size: int) -> ImageFont.FreeTypeFont:
    try:
        return ImageFont.truetype(path, max(8, int(size)))
    except OSError:
        return ImageFont.load_default()


def _draw_suit(draw: ImageDraw.ImageDraw, suit: str, cx: float, cy: float, r: float, fill: tuple[int, int, int]) -> None:
    """Draw a crisp vector playing-card suit centered at (cx, cy) with half-size r."""
    if suit == "d":
        pts = [
            (cx, cy - r * 1.05),
            (cx + r * 0.78, cy),
            (cx, cy + r * 1.05),
            (cx - r * 0.78, cy),
        ]
        draw.polygon(pts, fill=fill)
        return

    if suit == "h":
        lr = r * 0.48
        draw.ellipse([cx - r * 0.88, cy - r * 0.82, cx - r * 0.88 + lr * 2, cy - r * 0.82 + lr * 2], fill=fill)
        draw.ellipse([cx + r * 0.88 - lr * 2, cy - r * 0.82, cx + r * 0.88, cy - r * 0.82 + lr * 2], fill=fill)
        pts = [
            (cx - r * 0.86, cy - r * 0.16),
            (cx + r * 0.86, cy - r * 0.16),
            (cx, cy + r * 0.98),
        ]
        draw.polygon(pts, fill=fill)
        draw.rectangle([cx - r * 0.35, cy - r * 0.45, cx + r * 0.35, cy + r * 0.1], fill=fill)
        return

    if suit == "s":
        # Upper pointed leaf
        pts = [
            (cx, cy - r * 1.02),
            (cx + r * 0.88, cy + r * 0.08),
            (cx - r * 0.88, cy + r * 0.08),
        ]
        draw.polygon(pts, fill=fill)
        lr = r * 0.44
        draw.ellipse([cx - r * 0.86, cy - r * 0.16, cx - r * 0.86 + lr * 2, cy - r * 0.16 + lr * 2], fill=fill)
        draw.ellipse([cx + r * 0.86 - lr * 2, cy - r * 0.16, cx + r * 0.86, cy - r * 0.16 + lr * 2], fill=fill)
        # Tapered stem
        stem = [
            (cx - r * 0.12, cy + r * 0.25),
            (cx + r * 0.12, cy + r * 0.25),
            (cx + r * 0.38, cy + r * 0.96),
            (cx - r * 0.38, cy + r * 0.96),
        ]
        draw.polygon(stem, fill=fill)
        return

    # Clubs
    lr = r * 0.40
    draw.ellipse([cx - lr, cy - r * 0.92, cx + lr, cy - r * 0.92 + lr * 2], fill=fill)
    draw.ellipse([cx - r * 0.84, cy - r * 0.22, cx - r * 0.84 + lr * 2, cy - r * 0.22 + lr * 2], fill=fill)
    draw.ellipse([cx + r * 0.84 - lr * 2, cy - r * 0.22, cx + r * 0.84, cy - r * 0.22 + lr * 2], fill=fill)
    draw.ellipse([cx - r * 0.28, cy - r * 0.32, cx + r * 0.28, cy + r * 0.24], fill=fill)
    stem = [
        (cx - r * 0.12, cy + r * 0.18),
        (cx + r * 0.12, cy + r * 0.18),
        (cx + r * 0.36, cy + r * 0.96),
        (cx - r * 0.36, cy + r * 0.96),
    ]
    draw.polygon(stem, fill=fill)


def _draw_court_figure(
    draw: ImageDraw.ImageDraw,
    x0: int,
    y0: int,
    cw: int,
    ch: int,
    rank: str,
    suit: str,
    ink: tuple[int, int, int],
) -> None:
    """Draw a crisp illustrated double-headed court figure inside a royal-blue line frame (matching H3/H5)."""
    blue_frame = (29, 64, 138)
    royal_red = (182, 36, 36)
    royal_gold = (212, 162, 48)
    royal_blue = (34, 78, 162)
    skin = (232, 198, 168)
    dark = (28, 26, 30)

    fx0 = x0 + int(cw * 0.22)
    fx1 = x0 + int(cw * 0.78)
    fy0 = y0 + int(ch * 0.13)
    fy1 = y0 + int(ch * 0.87)
    fw = fx1 - fx0
    fh = fy1 - fy0
    cx = (fx0 + fx1) * 0.5
    cy = (fy0 + fy1) * 0.5

    # Warm cream inner background + crisp royal blue double border
    draw.rectangle([fx0, fy0, fx1, fy1], fill=(238, 232, 218), outline=blue_frame, width=max(2, cw // 55))
    pad = max(3, cw // 36)
    draw.rectangle([fx0 + pad, fy0 + pad, fx1 - pad, fy1 - pad], outline=blue_frame, width=max(1, cw // 95))

    # Draw symmetric top and bottom halves of the court portrait
    for flip in (1, -1):
        # Robe body (diagonal sash + blue/red quarters)
        robe_y_mid = cy
        robe_y_sh = cy - flip * fh * 0.24
        draw.polygon(
            [
                (fx0 + pad + 2, robe_y_mid),
                (fx1 - pad - 2, robe_y_mid),
                (cx + flip * fw * 0.34, robe_y_sh),
                (cx - flip * fw * 0.34, robe_y_sh),
            ],
            fill=royal_red if suit in ("h", "d") else royal_blue,
            outline=dark,
        )
        # Contrasting shoulder mantle & gold diagonal sash
        draw.polygon(
            [
                (cx - flip * fw * 0.36, robe_y_mid),
                (cx, robe_y_mid),
                (cx + flip * fw * 0.22, robe_y_sh),
                (cx - flip * fw * 0.14, robe_y_sh),
            ],
            fill=royal_gold,
            outline=dark,
        )
        draw.polygon(
            [
                (cx, robe_y_mid),
                (cx + flip * fw * 0.36, robe_y_mid),
                (cx + flip * fw * 0.30, robe_y_sh),
                (cx + flip * fw * 0.04, robe_y_sh),
            ],
            fill=royal_blue if suit in ("h", "d") else royal_red,
            outline=dark,
        )
        # White lace collar
        draw.polygon(
            [
                (cx - fw * 0.16, robe_y_sh),
                (cx + fw * 0.16, robe_y_sh),
                (cx, robe_y_sh + flip * fh * 0.06),
            ],
            fill=(244, 240, 232),
            outline=dark,
        )

        # Head oval
        head_y = cy - flip * fh * 0.31
        hrx = fw * 0.14
        hry = fh * 0.072
        draw.ellipse([cx - hrx, head_y - hry, cx + hrx, head_y + hry], fill=skin, outline=dark, width=max(1, cw // 90))

        # Hair / beard detail
        if rank == "K":
            draw.arc([cx - hrx, head_y - hry * 0.3, cx + hrx, head_y + hry * 1.1], 0 if flip == 1 else 180, 180 if flip == 1 else 360, fill=dark, width=max(2, cw // 55))
        elif rank == "Q":
            for sx in (-1, 1):
                draw.ellipse([cx + sx * hrx * 0.9 - hrx * 0.4, head_y - hry * 0.7, cx + sx * hrx * 0.9 + hrx * 0.4, head_y + hry * 0.9], fill=royal_gold, outline=dark)

        # Gold 3-point crown
        crown_base_y = head_y - flip * hry * 0.85
        crown_tip_y = head_y - flip * hry * 2.05
        crown_pts = [
            (cx - hrx * 1.15, crown_base_y),
            (cx - hrx * 1.05, crown_tip_y),
            (cx - hrx * 0.45, crown_base_y - flip * hry * 0.45),
            (cx, crown_tip_y - flip * hry * 0.25),
            (cx + hrx * 0.45, crown_base_y - flip * hry * 0.45),
            (cx + hrx * 1.05, crown_tip_y),
            (cx + hrx * 1.15, crown_base_y),
        ]
        draw.polygon(crown_pts, fill=royal_gold, outline=dark)

        # Small suit pip inside upper corner of frame
        _draw_suit(draw, suit, cx - flip * fw * 0.30, cy - flip * fh * 0.34, min(fw, fh) * 0.095, ink)

    # Center dividing gold band
    draw.line([(fx0 + pad, cy), (fx1 - pad, cy)], fill=royal_gold, width=max(2, cw // 55))
    draw.line([(fx0 + pad, cy), (fx1 - pad, cy)], fill=blue_frame, width=1)


_PIPS: dict[str, tuple[tuple[float, float, bool], ...]] = {
    "2": ((0.5, 0.24, False), (0.5, 0.76, True)),
    "3": ((0.5, 0.22, False), (0.5, 0.50, False), (0.5, 0.78, True)),
    "4": ((0.35, 0.24, False), (0.65, 0.24, False), (0.35, 0.76, True), (0.65, 0.76, True)),
    "5": ((0.35, 0.24, False), (0.65, 0.24, False), (0.50, 0.50, False), (0.35, 0.76, True), (0.65, 0.76, True)),
    "6": ((0.35, 0.23, False), (0.65, 0.23, False), (0.35, 0.50, False), (0.65, 0.50, False), (0.35, 0.77, True), (0.65, 0.77, True)),
    "7": ((0.35, 0.22, False), (0.65, 0.22, False), (0.50, 0.36, False), (0.35, 0.50, False), (0.65, 0.50, False), (0.35, 0.78, True), (0.65, 0.78, True)),
    "8": ((0.35, 0.22, False), (0.65, 0.22, False), (0.50, 0.36, False), (0.35, 0.50, False), (0.65, 0.50, False), (0.50, 0.64, True), (0.35, 0.78, True), (0.65, 0.78, True)),
    "9": ((0.34, 0.20, False), (0.66, 0.20, False), (0.34, 0.39, False), (0.66, 0.39, False), (0.50, 0.50, False), (0.34, 0.61, True), (0.66, 0.61, True), (0.34, 0.80, True), (0.66, 0.80, True)),
    "10": ((0.34, 0.20, False), (0.66, 0.20, False), (0.50, 0.30, False), (0.34, 0.40, False), (0.66, 0.40, False), (0.34, 0.60, True), (0.66, 0.60, True), (0.50, 0.70, True), (0.34, 0.80, True), (0.66, 0.80, True)),
}


def make_cards_atlas(out_dir: Path, base_size: int) -> None:
    """Generate crisp 13x4 card face atlas + plum diagonal lattice back (no medallion/corner rings)."""
    w = base_size * 2  # 2048 for film (base_size=1024), 1024 for rough (base_size=512)
    h = int(base_size * 1.25)  # 1280 for film, 640 for rough
    ss = 2
    W, H = w * ss, h * ss

    # Aged off-white card stock base
    img = Image.new("RGB", (W, H), (235, 230, 218))
    draw = ImageDraw.Draw(img)

    # Note: In glTF V-up coordinates (row 0 = bottom), faces live in v in [0.00, 0.66].
    # In PIL top-down coordinates, that corresponds to y in [H - face_h_total, H].
    # Even simpler: draw in top-down V-up layout (row 0 at top) and flip vertically at the end?
    # Wait: if we draw a card right-side up in PIL and then flip vertically, every letter would be upside-down!
    # Instead, keep PIL top-down and place glTF v in [0.00, 0.66] at PIL y in [H - face_h_total, H]:
    # Wait: in build_props.py, build_card maps face quad:
    #   bottom of card (z = +hd) -> v = 0.0
    #   top of card    (z = -hd) -> v = 0.66 / 4 = 0.165
    # And in glTF image coordinates, v = 0 is BOTTOM of image (PIL y = H - 1), v = 1 is TOP of image (PIL y = 0).
    # So within cell row r_idx (0..3):
    #   glTF v_bottom = r_idx * (0.66/4), glTF v_top = (r_idx + 1) * (0.66/4)
    #   In PIL top-down y:
    #     y_top    = H - int(round((r_idx + 1) * cell_h))
    #     y_bottom = H - int(round(r_idx * cell_h))
    # That means drawing right-side-up in PIL inside [x_base, y_top, x_base+cell_w, y_bottom]
    # maps directly to right-side-up on the 3D card!
    face_h_total = int(round(H * 0.66))
    cell_h = face_h_total // 4
    cell_w = W // 13

    ranks = ("2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K", "A")
    suits = ("c", "d", "h", "s")
    black_ink = (22, 20, 24)
    red_ink = (182, 28, 28)

    rank_font = _font(SERIF_BOLD, int(cell_h * 0.135))
    rank_font_10 = _font(SERIF_COND_BOLD, int(cell_h * 0.125))

    for r_idx, suit in enumerate(suits):
        ink = red_ink if suit in ("d", "h") else black_ink
        y_bottom = H - r_idx * cell_h
        y_top = y_bottom - cell_h
        for c_idx, rank in enumerate(ranks):
            x0 = c_idx * cell_w
            # Draw each card cell into its own sub-image so we can paste rotated bottom-right corner cleanly
            cell_img = Image.new("RGB", (cell_w, cell_h), (236, 231, 219))
            cd = ImageDraw.Draw(cell_img)

            # Subtle inner card bevel border
            cd.rectangle([2, 2, cell_w - 3, cell_h - 3], outline=(218, 211, 198), width=2)

            # Corner rank + small suit pip (top-left)
            fnt = rank_font_10 if rank == "10" else rank_font
            bbox = cd.textbbox((0, 0), rank, font=fnt)
            tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
            rx = int(cell_w * 0.115) - tw // 2
            ry = int(cell_h * 0.045)
            cd.text((rx - bbox[0], ry - bbox[1]), rank, fill=ink, font=fnt)
            pip_cx = int(cell_w * 0.115)
            pip_cy = int(cell_h * 0.215)
            _draw_suit(cd, suit, pip_cx, pip_cy, cell_w * 0.068, ink)

            # Bottom-right corner: stamp 180-deg rotated copy of top-left corner
            corner_w = int(cell_w * 0.24)
            corner_h = int(cell_h * 0.30)
            tl_crop = cell_img.crop((0, 0, corner_w, corner_h)).rotate(180)
            cell_img.paste(tl_crop, (cell_w - corner_w, cell_h - corner_h))

            # Center artwork
            if rank == "A":
                if suit == "s":
                    # Large ornate Ace of Spades (matching H5)
                    _draw_suit(cd, "s", cell_w * 0.5, cell_h * 0.50, cell_w * 0.27, ink)
                    # Subtle inner white filigree diamond inside Ace of Spades
                    _draw_suit(cd, "d", cell_w * 0.5, cell_h * 0.48, cell_w * 0.055, (236, 231, 219))
                else:
                    _draw_suit(cd, suit, cell_w * 0.5, cell_h * 0.50, cell_w * 0.24, ink)
            elif rank in ("J", "Q", "K"):
                _draw_court_figure(cd, 0, 0, cell_w, cell_h, rank, suit, ink)
            else:
                # Number card pips
                for px_f, py_f, rot in _PIPS[rank]:
                    pr = cell_w * 0.092
                    if not rot:
                        _draw_suit(cd, suit, cell_w * px_f, cell_h * py_f, pr, ink)
                    else:
                        sz_p = int(pr * 2.6)
                        p_img = Image.new("RGBA", (sz_p, sz_p), (0, 0, 0, 0))
                        _draw_suit(ImageDraw.Draw(p_img), suit, sz_p * 0.5, sz_p * 0.5, pr, ink)
                        p_rot = p_img.rotate(180)
                        cell_img.paste(p_rot, (int(cell_w * px_f - sz_p * 0.5), int(cell_h * py_f - sz_p * 0.5)), p_rot)

            img.paste(cell_img, (x0, y_top))

    # ---- 2. PLUM DIAGONAL LATTICE CARD BACK (glTF v in [0.68, 0.99], u in [0.02, 0.16]) ----
    # In PIL top-down y: y0 = H - int(0.99 * H), y1 = H - int(0.68 * H)
    bx0 = int(round(0.02 * W))
    bx1 = int(round(0.16 * W))
    by0 = H - int(round(0.99 * H))
    by1 = H - int(round(0.68 * H))
    bw = bx1 - bx0
    bh = by1 - by0

    # Pale off-white border (matching V3/V2 held card back)
    draw.rectangle([bx0, by0, bx1, by1], fill=(236, 231, 219))

    # Plum palette calibrated to V3 held back (L 48.3 a 10.8 b 14.5) & V2 (51.6, 22.5, 14.5)
    plum_dark = (54, 18, 28)
    plum_line = (40, 12, 20)
    cream_line = (132, 96, 102)

    # Outer border margin + two thin dark plum frame lines (NO medallion, NO corner rings!)
    m_out = int(bw * 0.075)
    f1x0, f1y0, f1x1, f1y1 = bx0 + m_out, by0 + int(bh * 0.055), bx1 - m_out, by1 - int(bh * 0.055)
    draw.rectangle([f1x0, f1y0, f1x1, f1y1], outline=plum_line, width=max(2, bw // 90))

    gap_f = max(4, int(bw * 0.028))
    f2x0, f2y0, f2x1, f2y1 = f1x0 + gap_f, f1y0 + gap_f, f1x1 - gap_f, f1y1 - gap_f
    draw.rectangle([f2x0, f2y0, f2x1, f2y1], fill=plum_dark, outline=plum_line, width=max(2, bw // 90))

    # Edge-to-edge diagonal diamond lattice inside inner frame
    inner_w = f2x1 - f2x0 - 4
    inner_h = f2y1 - f2y0 - 4
    lat_img = Image.new("RGB", (inner_w, inner_h), plum_dark)
    ld = ImageDraw.Draw(lat_img)
    pitch = max(14, inner_w // 9)
    lw = max(2, int(pitch * 0.19))
    # Draw crisp pale diagonal lines in both directions
    for d in range(-inner_h, inner_w + inner_h, pitch):
        ld.line([(d, 0), (d + inner_h, inner_h)], fill=cream_line, width=lw)
        ld.line([(d, inner_h), (d + inner_h, 0)], fill=cream_line, width=lw)
    # Small plum center dots inside each cream intersection for authentic woven lattice look
    for y_c in range(pitch // 2, inner_h, pitch):
        for x_c in range(pitch // 2, inner_w, pitch):
            r_d = max(1, lw // 3)
            ld.ellipse([x_c - r_d, y_c - r_d, x_c + r_d, y_c + r_d], fill=plum_line)
    img.paste(lat_img, (f2x0 + 2, f2y0 + 2))
    draw.rectangle([f2x0, f2y0, f2x1, f2y1], outline=plum_line, width=max(2, bw // 90))

    # Downsample with Lanczos for razor-sharp anti-aliasing
    out = img.resize((w, h), Image.LANCZOS)
    out.save(out_dir / f"cards_atlas_{base_size}.png")


def _render_engraved_bill(bw: int, bh: int) -> Image.Image:
    """Render a crisp engraved 1980s grey-cream $20 bill (S10: NEVER 100!)."""
    # Calibrated to V1 bills L 82.8 a 7.4 b 21.6 -> warm grey-cream paper
    paper = (248, 241, 220)
    ink = (54, 62, 48)
    ink_light = (92, 100, 82)
    ink_mid = (72, 82, 64)

    img = Image.new("RGB", (bw, bh), paper)
    d = ImageDraw.Draw(img)

    # Outer & inner guilloche borders
    m1 = int(bw * 0.04)
    m2 = int(bw * 0.068)
    m3 = int(bw * 0.088)
    d.rectangle([m1, m1, bw - m1, bh - m1], outline=ink, width=max(2, bh // 120))
    d.rectangle([m2, m2, bw - m2, bh - m2], outline=ink, width=max(3, bh // 75))
    d.rectangle([m3, m3, bw - m3, bh - m3], outline=ink_light, width=max(1, bh // 180))

    # Fine engraved border hatching between m2 and m3
    step = max(4, bw // 90)
    for x in range(m2, bw - m2, step):
        d.line([(x, m2), (x, m3)], fill=ink_light, width=1)
        d.line([(x, bh - m3), (x, bh - m2)], fill=ink_light, width=1)
    for y in range(m2, bh - m2, step):
        d.line([(m2, y), (m3, y)], fill=ink_light, width=1)
        d.line([(bw - m3, y), (bw - m2, y)], fill=ink_light, width=1)

    # Subtle engraved horizontal background lines inside bill
    for y in range(m3 + 6, bh - m3 - 6, max(4, bh // 55)):
        d.line([(m3 + 4, y), (bw - m3 - 4, y)], fill=(196, 190, 168), width=1)

    # Central oval portrait medallion
    cx, cy = bw * 0.5, bh * 0.50
    rx, ry = bw * 0.145, bh * 0.32
    d.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=(204, 198, 174), outline=ink, width=max(3, bh // 85))
    d.ellipse([cx - rx * 0.88, cy - ry * 0.88, cx + rx * 0.88, cy + ry * 0.88], outline=ink_mid, width=max(2, bh // 140))

    # Engraved silhouette bust inside oval
    head_r = ry * 0.30
    d.ellipse([cx - head_r * 0.82, cy - ry * 0.44, cx + head_r * 0.82, cy - ry * 0.44 + head_r * 1.9], fill=ink_mid)
    d.polygon(
        [
            (cx - rx * 0.58, cy + ry * 0.72),
            (cx + rx * 0.58, cy + ry * 0.72),
            (cx + rx * 0.36, cy + ry * 0.10),
            (cx - rx * 0.36, cy + ry * 0.10),
        ],
        fill=ink,
    )
    # Collar V
    d.polygon([(cx - rx * 0.16, cy + ry * 0.10), (cx + rx * 0.16, cy + ry * 0.10), (cx, cy + ry * 0.38)], fill=paper)

    # Corner denomination ovals with "20" (S10: NEVER 100!)
    f_corner = _font(SERIF_BOLD, int(bh * 0.155))
    for px, py in [
        (bw * 0.145, bh * 0.21),
        (bw * 0.855, bh * 0.21),
        (bw * 0.145, bh * 0.79),
        (bw * 0.855, bh * 0.79),
    ]:
        orx, ory = bw * 0.068, bh * 0.115
        d.ellipse([px - orx, py - ory, px + orx, py + ory], fill=paper, outline=ink, width=max(2, bh // 110))
        bb = d.textbbox((0, 0), "20", font=f_corner)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        d.text((px - tw * 0.5 - bb[0], py - th * 0.5 - bb[1]), "20", fill=ink, font=f_corner)

    # Top & bottom engraved banners (sized to sit cleanly between the corner "20" ovals)
    f_top = _font(SERIF_BOLD, int(bh * 0.056))
    for txt, py in [("FEDERAL RESERVE NOTE", bh * 0.145), ("TWENTY DOLLARS", bh * 0.855)]:
        bb = d.textbbox((0, 0), txt, font=f_top)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        d.text((cx - tw * 0.5 - bb[0], py - th * 0.5 - bb[1]), txt, fill=ink, font=f_top)

    # Side Treasury seal & serial number lines
    f_ser = _font(SERIF_REG, int(bh * 0.055))
    d.text((bw * 0.22, bh * 0.30), "B 48192047 A", fill=ink_mid, font=f_ser)
    d.text((bw * 0.65, bh * 0.64), "B 48192047 A", fill=ink_mid, font=f_ser)
    sr = bh * 0.11
    d.ellipse([bw * 0.74 - sr, bh * 0.48 - sr, bw * 0.74 + sr, bh * 0.48 + sr], outline=ink_mid, width=max(2, bh // 130))
    d.ellipse([bw * 0.26 - sr, bh * 0.52 - sr, bw * 0.26 + sr, bh * 0.52 + sr], outline=ink_mid, width=max(2, bh // 130))

    return img


def make_money_textures(out_dir: Path, size: int) -> None:
    """Generate crisp engraved textures for banded-stack (tan strap) and roll (tan rubber band)."""
    ss = 2
    S = size * ss

    # 1. Banded stack texture:
    #   glTF v_blender in [0.00, 0.65] -> top/bottom bill face (u in [0..1])
    #   glTF v_blender in [0.65, 1.00] -> finely layered stacked bill edges
    #   glTF u in [0.41, 0.59] -> crisp tan kraft paper currency band across BOTH face & edges!
    stack_img = Image.new("RGB", (S, S), (212, 204, 180))
    bill_h = int(round(S * 0.65))
    bill = _render_engraved_bill(S, bill_h)
    stack_img.paste(bill, (0, S - bill_h))

    # Stacked bill edges in PIL y in [0, S - bill_h] (v_blender in [0.65, 1.00])
    ed = ImageDraw.Draw(stack_img)
    edge_h = S - bill_h
    rng = np.random.default_rng(4201)
    n_sheets = 38
    for i in range(n_sheets):
        y0 = int(i * edge_h / n_sheets)
        y1 = int((i + 1) * edge_h / n_sheets)
        shade = int(188 + rng.integers(-14, 12))
        ed.rectangle([0, y0, S, y1], fill=(shade, shade - 6, shade - 20))
        ed.line([(0, y0), (S, y0)], fill=(124, 118, 100), width=max(1, ss))

    # Crisp tan kraft paper currency band (u in [0.41, 0.59])
    bx0, bx1 = int(S * 0.41), int(S * 0.59)
    tan_band = (204, 168, 114)
    tan_edge = (158, 124, 78)
    ed.rectangle([bx0, 0, bx1, S], fill=tan_band)
    ed.line([(bx0 - 2, 0), (bx0 - 2, S)], fill=(120, 108, 86), width=max(2, ss * 2))
    ed.line([(bx1 + 2, 0), (bx1 + 2, S)], fill=(120, 108, 86), width=max(2, ss * 2))
    ed.line([(bx0 + 3, 0), (bx0 + 3, S)], fill=tan_edge, width=max(1, ss))
    ed.line([(bx1 - 3, 0), (bx1 - 3, S)], fill=tan_edge, width=max(1, ss))

    stack_img.transpose(Image.FLIP_LEFT_RIGHT).resize((size, size), Image.LANCZOS).save(out_dir / f"stack_{size}.png")

    # 2. Cash roll texture:
    #   glTF v_blender in [0.00, 0.62] -> rolled cylindrical outer bill wrap
    #   glTF v_blender in [0.275, 0.345] -> double-loop tan rubber band matching 3D raised band ridge!
    #   glTF v_blender in [0.64, 1.00] -> concentric spiral end-cap centered at (u=0.5, v=0.81)!
    roll_img = Image.new("RGB", (S, S), (208, 200, 178))
    wrap_h = int(round(S * 0.62))
    bill_wrap = _render_engraved_bill(S, wrap_h)
    roll_img.paste(bill_wrap, (0, S - wrap_h))

    rd = ImageDraw.Draw(roll_img)
    rb_y0 = S - int(round(S * 0.348))
    rb_y1 = S - int(round(S * 0.272))
    rb_mid = (rb_y0 + rb_y1) // 2
    gap = max(2, int(S * 0.005))
    rubber_tan = (204, 162, 104)
    rubber_dark = (146, 110, 64)
    for y_a, y_b in [(rb_y0, rb_mid - gap), (rb_mid + gap, rb_y1)]:
        rd.rectangle([0, y_a, S, y_b], fill=rubber_tan)
        rd.line([(0, y_a), (S, y_a)], fill=rubber_dark, width=max(2, ss * 2))
        rd.line([(0, y_b), (S, y_b)], fill=rubber_dark, width=max(2, ss * 2))

    # Concentric spiral bill edges centered at (u=0.5, v_blender=0.81 -> PIL y = S * 0.19)
    ec_cx = S * 0.50
    ec_cy = S * (1.0 - 0.81)
    ec_rx = S * 0.46
    ec_ry = S * 0.165
    for k in range(14, 0, -1):
        f = k / 14.0
        shade = 206 if k % 2 == 0 else 178
        rd.ellipse(
            [ec_cx - ec_rx * f, ec_cy - ec_ry * f, ec_cx + ec_rx * f, ec_cy + ec_ry * f],
            fill=(shade, shade - 5, shade - 18),
            outline=(104, 98, 82),
            width=max(2, ss),
        )
    # Dark center hole of rolled bills
    rd.ellipse([ec_cx - ec_rx * 0.12, ec_cy - ec_ry * 0.12, ec_cx + ec_rx * 0.12, ec_cy + ec_ry * 0.12], fill=(58, 54, 46))

    roll_img.resize((size, size), Image.LANCZOS).save(out_dir / f"roll_{size}.png")


def make_whiskey_bottle_texture(out_dir: Path, size: int) -> None:
    """Generate RGBA whiskey bottle map: clear glass (alpha ~0.11), opaque cream mop label (alpha 1.0), dark neck band."""
    ss = 2
    S = size * ss
    # Clear glass base: slightly cool neutral clear glass, alpha = 28 (~0.11) so background is crisp & clear!
    img = Image.new("RGBA", (S, S), (218, 224, 220, 28))
    d = ImageDraw.Draw(img)

    # Thick glass base (glTF v in [0.00, 0.12] -> PIL y in [S - 0.12*S, S]): slightly higher alpha (88)
    y_base = S - int(round(S * 0.12))
    d.rectangle([0, y_base, S, S], fill=(214, 218, 210, 88))

    # Neck dark collar band & threaded cap (glTF v in [0.84, 1.00] -> PIL y in [0, 0.16*S]): opaque dark brown-black
    y_cap = int(round(S * 0.16))
    y_band = int(round(S * 0.21))
    d.rectangle([0, 0, S, y_cap], fill=(38, 24, 18, 255))
    d.rectangle([0, y_cap, S, y_band], fill=(64, 34, 22, 255))
    # Subtle metallic gold foil neck ring
    d.rectangle([0, y_cap - int(S * 0.012), S, y_cap + int(S * 0.008)], fill=(176, 138, 66, 255))

    # Opaque cream paper label on front (+Z, u=0.25) of bottle body:
    # Wrap u in [0.13, 0.37] (~0.24 of circumference -> ~3/5 of projected body width from front, matching V1!),
    # glTF v in [0.15, 0.54] -> PIL y in [S - 0.54*S, S - 0.15*S]
    lx0 = int(round(S * 0.13))
    lx1 = int(round(S * 0.37))
    ly0 = S - int(round(S * 0.54))
    ly1 = S - int(round(S * 0.15))
    lw, lh = lx1 - lx0, ly1 - ly0

    cream = (228, 210, 170, 255)
    ink = (34, 26, 20, 255)
    d.rectangle([lx0, ly0, lx1, ly1], fill=cream)
    pad = max(6, lw // 26)
    d.rectangle([lx0 + pad, ly0 + pad, lx1 - pad, ly1 - pad], outline=ink, width=max(2, lw // 110))

    # Fine-line ink illustration of a string mop standing in a wavy puddle (matching V1 bottle!)
    cx = (lx0 + lx1) * 0.5
    puddle_y = ly0 + int(lh * 0.72)

    # Wavy puddle outline around mop base
    puddle_pts = []
    for i in range(48):
        ang = (i / 48.0) * math.tau
        wob = 1.0 + 0.16 * math.sin(ang * 4.0) + 0.09 * math.cos(ang * 7.0)
        px = cx + math.cos(ang) * lw * 0.30 * wob
        py = puddle_y + math.sin(ang) * lh * 0.065 * wob
        puddle_pts.append((px, py))
    d.polygon(puddle_pts, fill=(214, 196, 156, 255), outline=ink)
    d.line(puddle_pts + [puddle_pts[0]], fill=ink, width=max(2, lw // 100))

    # Diagonal wooden mop handle (leaning slightly right-to-left like V1)
    h_top = (cx + lw * 0.12, ly0 + lh * 0.14)
    h_bot = (cx - lw * 0.04, ly0 + lh * 0.54)
    d.line([h_top, h_bot], fill=ink, width=max(5, lw // 38))
    d.line([h_top, h_bot], fill=(208, 186, 146, 255), width=max(2, lw // 85))

    # Mop clamp collar
    col_x, col_y = h_bot
    d.rectangle([col_x - lw * 0.06, col_y - lh * 0.025, col_x + lw * 0.06, col_y + lh * 0.025], fill=ink)

    # Fine-line mop strings fanning down into the puddle
    n_strands = 15
    for i in range(n_strands):
        t = (i / (n_strands - 1)) * 2.0 - 1.0  # -1..1
        sx0 = col_x + t * lw * 0.045
        sy0 = col_y + lh * 0.02
        sx1 = col_x + t * lw * 0.175 + math.sin(i * 1.3) * lw * 0.015
        sy1 = puddle_y + lh * 0.015 - abs(t) * lh * 0.02
        # Curved 3-point strand
        mx = (sx0 + sx1) * 0.5 + t * lw * 0.025
        my = (sy0 + sy1) * 0.5
        d.line([(sx0, sy0), (mx, my), (sx1, sy1)], fill=ink, width=max(2, lw // 115))

    # Subtle made-up vintage serif brand lettering underneath puddle ("OLD PAIL")
    f_brand = _font(SERIF_BOLD, int(lh * 0.075))
    f_sub = _font(SERIF_REG, int(lh * 0.042))
    for txt, fnt, py in [("OLD PAIL", f_brand, ly0 + lh * 0.84), ("STRAIGHT WHISKEY", f_sub, ly0 + lh * 0.915)]:
        bb = d.textbbox((0, 0), txt, font=fnt)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        d.text((cx - tw * 0.5 - bb[0], py - th * 0.5 - bb[1]), txt, fill=ink, font=fnt)

    img.transpose(Image.FLIP_LEFT_RIGHT).resize((size, size), Image.LANCZOS).save(out_dir / f"whiskey_bottle_{size}.png")


def make_beer_carrier_texture(out_dir: Path, size: int) -> None:
    """Generate kraft cardboard 6-pack carrier with crisp black 5-point star inside thick black ring (V3)."""
    ss = 2
    S = size * ss
    # Warm kraft cardboard base
    rng = np.random.default_rng(7701)
    base = np.zeros((S, S, 3), dtype=np.float32)
    base[:, :, 0] = 166.0
    base[:, :, 1] = 128.0
    base[:, :, 2] = 88.0
    noise = rng.normal(0.0, 5.5, (S, S, 1)).astype(np.float32)
    img = Image.fromarray(np.clip(base + noise, 0, 255).astype(np.uint8), mode="RGB")
    d = ImageDraw.Draw(img)

    # Front panel UV lives in u in [0.0, 0.50], glTF v in [0.0, 0.65] -> PIL y in [S - 0.65*S, S]
    # Center the star emblem cleanly on the front panel!
    cx = S * 0.25
    cy = S - S * 0.325
    ring_r = S * 0.145
    ring_w = max(8, int(S * 0.018))
    ink = (26, 22, 20)

    # Thick crisp outer black ring (matching V3 star crop)
    d.ellipse([cx - ring_r, cy - ring_r, cx + ring_r, cy + ring_r], outline=ink, width=ring_w)

    # Crisp 5-point star touching inside the ring
    r_out = ring_r - ring_w * 0.65
    r_in = r_out * 0.382
    star_pts = []
    for i in range(10):
        ang = -math.pi * 0.5 + i * (math.pi / 5.0)
        rad = r_out if (i % 2 == 0) else r_in
        star_pts.append((cx + math.cos(ang) * rad, cy + math.sin(ang) * rad))
    d.polygon(star_pts, fill=ink)

    # Subtle kraft crease lines
    d.line([(S * 0.50, 0), (S * 0.50, S)], fill=(124, 92, 60), width=max(2, ss * 2))

    img.resize((size, size), Image.LANCZOS).save(out_dir / f"beer_carrier_{size}.png")


def make_beer_bottle_texture(out_dir: Path, size: int) -> None:
    """Generate long-neck dark amber-brown beer bottle texture with cream anchor label (H4)."""
    ss = 2
    S = size * ss
    # Deep amber-brown glass base
    img = Image.new("RGB", (S, S), (58, 24, 10))
    d = ImageDraw.Draw(img)

    # Gold metallic crown cap at top (glTF v in [0.91, 1.00] -> PIL y in [0, 0.09*S])
    d.rectangle([0, 0, S, int(S * 0.09)], fill=(196, 152, 66))

    # Cream paper wrap label on lower body (glTF v in [0.16, 0.50] -> PIL y in [S - 0.50*S, S - 0.16*S])
    ly0 = S - int(round(S * 0.50))
    ly1 = S - int(round(S * 0.16))
    lh = ly1 - ly0
    cream = (224, 206, 168)
    ink = (28, 24, 22)
    d.rectangle([0, ly0, S, ly1], fill=cream)
    d.line([(0, ly0 + 4), (S, ly0 + 4)], fill=(170, 152, 118), width=max(2, ss * 2))
    d.line([(0, ly1 - 4), (S, ly1 - 4)], fill=(170, 152, 118), width=max(2, ss * 2))

    # Draw crisp black nautical anchor centered on BOTH front (u=0.25) and back (u=0.75) so it's visible from any angle!
    for u_c in (0.25, 0.75):
        cx = S * u_c
        cy = (ly0 + ly1) * 0.5
        ah = lh * 0.68
        aw = ah * 0.72
        sw = max(4, int(lh * 0.048))

        # Top ring
        rr = ah * 0.09
        d.ellipse([cx - rr, cy - ah * 0.46, cx + rr, cy - ah * 0.46 + rr * 2], outline=ink, width=sw)
        # Vertical shank
        d.line([(cx, cy - ah * 0.30), (cx, cy + ah * 0.40)], fill=ink, width=int(sw * 1.15))
        # Horizontal stock crossbar
        d.line([(cx - aw * 0.34, cy - ah * 0.18), (cx + aw * 0.34, cy - ah * 0.18)], fill=ink, width=sw)
        # Curved lower flukes arc
        d.arc([cx - aw * 0.48, cy - ah * 0.12, cx + aw * 0.48, cy + ah * 0.42], 15, 165, fill=ink, width=int(sw * 1.25))
        # Arrowhead fluke tips on left & right
        for sx in (-1, 1):
            tx = cx + sx * aw * 0.46
            ty = cy + ah * 0.16
            d.polygon(
                [
                    (tx + sx * aw * 0.08, ty - ah * 0.11),
                    (tx - sx * aw * 0.11, ty - ah * 0.02),
                    (tx + sx * aw * 0.02, ty + ah * 0.08),
                ],
                fill=ink,
            )

    img.resize((size, size), Image.LANCZOS).save(out_dir / f"beer_bottle_{size}.png")


def make_peanut_texture(out_dir: Path, size: int) -> None:
    """Generate realistic cross-hatched netted peanut shell albedo & height map (matching H4 peanut)."""
    u = np.linspace(0.0, 1.0, size, endpoint=False, dtype=np.float32)
    v = np.linspace(0.0, 1.0, size, endpoint=False, dtype=np.float32)
    uu, vv = np.meshgrid(u, v)

    # Strong longitudinal ridges + cross-reticulated dimple network (H4 peanut)
    long_ribs = 0.5 + 0.5 * np.cos(uu * 14.0 * math.tau)
    cross_ribs = 0.5 + 0.5 * np.cos((vv * 16.0 + 0.35 * np.sin(uu * 7.0 * math.tau)) * math.tau)
    # Netted ridge network: ridges are high, diamond pits between them are recessed & darker
    net = np.maximum(long_ribs ** 1.4, cross_ribs ** 1.6)
    rng = np.random.default_rng(9101)
    grain = rng.normal(0.0, 0.04, (size, size)).astype(np.float32)

    hmap = np.clip(0.25 + 0.65 * net + grain, 0.0, 1.0)

    c_ridge = np.array([210.0, 172.0, 118.0], dtype=np.float32)
    c_pit = np.array([124.0, 90.0, 52.0], dtype=np.float32)
    alb = c_pit[None, None, :] * (1.0 - net[:, :, None]) + c_ridge[None, None, :] * net[:, :, None]
    alb = np.clip(alb + grain[:, :, None] * 90.0, 0, 255).astype(np.uint8)

    Image.fromarray(alb, mode="RGB").save(out_dir / f"peanut_albedo_{size}.png")
    Image.fromarray((hmap * 255.0).astype(np.uint8), mode="L").save(out_dir / f"peanut_height_{size}.png")


def main() -> None:
    p = argparse.ArgumentParser()
    p.add_argument("--out", required=True)
    p.add_argument("--set", choices=("film", "rough"), required=True)
    args = p.parse_args()

    out_dir = Path(args.out)
    out_dir.mkdir(parents=True, exist_ok=True)

    card_base = 1024 if args.set == "film" else 512
    tex_size = 1024 if args.set == "film" else 512
    peanut_size = 512 if args.set == "film" else 256

    make_cards_atlas(out_dir, card_base)
    make_money_textures(out_dir, tex_size)
    make_whiskey_bottle_texture(out_dir, tex_size)
    make_beer_carrier_texture(out_dir, tex_size)
    make_beer_bottle_texture(out_dir, tex_size)
    make_peanut_texture(out_dir, peanut_size)
    print(f"Generated Pass 4 print textures ({args.set}) in {out_dir}")


if __name__ == "__main__":
    main()
