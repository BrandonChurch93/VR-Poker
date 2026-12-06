#!/usr/bin/env python3
"""Assemble Pass 4 (M136 Call 229) verification comparison sheets under pipeline/look/bench/hands_pass4/.
Reads approved references via read-only copies in out/work/hands_pass4/refs/ (NEVER touches references/approved/).
Draws the SAME thumb ruler (palm width W, thumb free length L, sideways protrusion S) on both H3 and Built Open Palm tiles.
"""
from __future__ import annotations

import json
import math
import os
import shutil
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[4]
RENDERS = ROOT / "out" / "work" / "hands_pass4" / "renders"
REF_COPY_DIR = ROOT / "out" / "work" / "hands_pass4" / "refs"
OUT_DIR = ROOT / "pipeline" / "look" / "bench" / "hands_pass4"

REF_H3_SRC = ROOT / "references" / "approved" / "VR Poker - R5 H3 - 2752x1536.png"
REF_H5_SRC = ROOT / "references" / "approved" / "VR Poker - R5 H5 - 2720x1530.png"


def get_font(size: int):
    for p in [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    ]:
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def fit_tile(im: Image.Image, tw: int, th: int, bg=(18, 16, 15)) -> Image.Image:
    im = im.convert("RGB")
    scale = min(tw / im.width, th / im.height)
    nw = max(1, int(round(im.width * scale)))
    nh = max(1, int(round(im.height * scale)))
    resized = im.resize((nw, nh), Image.Resampling.LANCZOS)
    out = Image.new("RGB", (tw, th), bg)
    out.paste(resized, ((tw - nw) // 2, (th - nh) // 2))
    return out


def crop_center_aspect(im: Image.Image, tw: int, th: int, cx_frac: float = 0.5, cy_frac: float = 0.5, zoom: float = 1.0) -> Image.Image:
    im = im.convert("RGB")
    target_ar = tw / th
    ch = im.height / zoom
    cw = ch * target_ar
    if cw > im.width:
        cw = im.width / zoom
        ch = cw / target_ar
    cx = im.width * cx_frac
    cy = im.height * cy_frac
    x0 = max(0, min(im.width - cw, cx - cw / 2))
    y0 = max(0, min(im.height - ch, cy - ch / 2))
    crop = im.crop((int(round(x0)), int(round(y0)), int(round(x0 + cw)), int(round(y0 + ch))))
    return crop.resize((tw, th), Image.Resampling.LANCZOS)


def draw_thumb_ruler(
    im: Image.Image,
    palm_left_x: int,
    palm_right_x: int,
    palm_y: int,
    thumb_base_xy: tuple[int, int],
    thumb_tip_xy: tuple[int, int],
    thumb_outer_x: int,
) -> tuple[Image.Image, dict]:
    """Draw identical 3-segment thumb ruler on an Open Palm tile:
      - Cyan horizontal bar W: palm width (ulnar edge to radial web tangent at mid-palm)
      - Amber horizontal bar S: sideways protrusion (radial palm tangent to outermost thumb tip x)
      - Magenta diagonal bar L: thumb free length (lower palm-thumb departure point to thumb tip)
    """
    out = im.copy()
    d = ImageDraw.Draw(out)
    f = get_font(12)

    W = palm_right_x - palm_left_x
    S = thumb_outer_x - palm_right_x
    L = math.hypot(thumb_tip_xy[0] - thumb_base_xy[0], thumb_tip_xy[1] - thumb_base_xy[1])
    lw = L / W
    sw = S / W

    # Vertical dashed reference line at radial palm edge (palm_right_x)
    y_top = min(thumb_tip_xy[1] - 18, palm_y - 30)
    y_bot = max(thumb_base_xy[1] + 12, palm_y + 24)
    for yy in range(y_top, y_bot, 8):
        d.line([(palm_right_x, yy), (palm_right_x, min(yy + 4, y_bot))], fill=(255, 220, 120), width=1)

    # 1. Palm width W (cyan)
    c_w = (0, 235, 255)
    d.line([(palm_left_x, palm_y), (palm_right_x, palm_y)], fill=c_w, width=2)
    d.line([(palm_left_x, palm_y - 7), (palm_left_x, palm_y + 7)], fill=c_w, width=2)
    d.line([(palm_right_x, palm_y - 7), (palm_right_x, palm_y + 7)], fill=c_w, width=2)

    # 2. Sideways protrusion S (amber, placed slightly above thumb tip for clarity)
    c_s = (255, 200, 40)
    sy = thumb_tip_xy[1] - 12
    d.line([(palm_right_x, sy), (thumb_outer_x, sy)], fill=c_s, width=2)
    d.line([(palm_right_x, sy - 6), (palm_right_x, sy + 6)], fill=c_s, width=2)
    d.line([(thumb_outer_x, sy - 6), (thumb_outer_x, thumb_tip_xy[1] + 4)], fill=c_s, width=2)

    # 3. Thumb free length L (magenta)
    c_l = (255, 70, 210)
    d.line([thumb_base_xy, thumb_tip_xy], fill=c_l, width=2)
    for pt in (thumb_base_xy, thumb_tip_xy):
        d.ellipse([pt[0] - 3, pt[1] - 3, pt[0] + 3, pt[1] + 3], fill=c_l, outline=(255, 255, 255))

    # Compact legend strip at bottom of tile
    bar_h = 38
    d.rectangle([0, out.height - bar_h, out.width, out.height], fill=(16, 14, 13))
    d.text((8, out.height - bar_h + 4), f"W={W}px  L={L:.0f}px (L/W={lw:.2f})  S={S}px (S/W={sw:.2f})", fill=(246, 238, 224), font=f)
    d.text((8, out.height - bar_h + 20), "Cyan=Palm W | Magenta=Thumb Free L | Amber=Sideways S", fill=(195, 180, 158), font=get_font(11))

    return out, {"W_px": W, "L_px": round(L, 1), "S_px": S, "L_over_W": round(lw, 3), "S_over_W": round(sw, 3)}


def label_tile(im: Image.Image, text: str, sub: str = "") -> Image.Image:
    out = im.copy()
    draw = ImageDraw.Draw(out)
    f_main = get_font(18)
    f_sub = get_font(13)
    bar_h = 44 if sub else 30
    draw.rectangle([0, 0, out.width, bar_h], fill=(16, 14, 13))
    draw.text((10, 6), text, fill=(242, 232, 214), font=f_main)
    if sub:
        draw.text((10, 26), sub, fill=(195, 178, 152), font=f_sub)
    return out


def make_grid(tiles: list[list[Image.Image]], title: str, subtitle: str, pad: int = 12) -> Image.Image:
    rows = len(tiles)
    cols = len(tiles[0])
    tw, th = tiles[0][0].size
    header_h = 64
    W = cols * tw + (cols + 1) * pad
    H = header_h + rows * th + (rows + 1) * pad
    sheet = Image.new("RGB", (W, H), (26, 23, 21))
    draw = ImageDraw.Draw(sheet)
    draw.text((pad, 10), title, fill=(246, 236, 220), font=get_font(24))
    draw.text((pad, 40), subtitle, fill=(198, 182, 158), font=get_font(15))
    for r in range(rows):
        for c in range(cols):
            x = pad + c * (tw + pad)
            y = header_h + pad + r * (th + pad)
            sheet.paste(tiles[r][c], (x, y))
    return sheet


def main():
    REF_COPY_DIR.mkdir(parents=True, exist_ok=True)
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    # Copy approved references read-only into out/
    h3_copy = REF_COPY_DIR / "H3.png"
    h5_copy = REF_COPY_DIR / "H5.png"
    if not h3_copy.exists():
        shutil.copy2(REF_H3_SRC, h3_copy)
    if not h5_copy.exists():
        shutil.copy2(REF_H5_SRC, h5_copy)

    h3 = Image.open(h3_copy)
    h5 = Image.open(h5_copy)

    summary_path = RENDERS / "summary.json"
    summary = json.loads(summary_path.read_text()) if summary_path.exists() else {}

    # H3 has 4 hands across its 2752x1536 canvas (exact Pass 3 tile size 480x560)
    TW, TH = 480, 560
    h3_open_raw = fit_tile(h3.crop((30, 120, 610, 1480)), TW, TH)
    h3_pinch = fit_tile(h3.crop((600, 120, 1180, 1480)), TW, TH)
    h3_fist = fit_tile(h3.crop((1950, 120, 2680, 1480)), TW, TH)
    h5_rest = fit_tile(h5.crop((1450, 520, 2660, 1480)), TW, TH)

    # Draw the SAME thumb ruler on H3 Open Palm
    h3_open_ruled, m_h3 = draw_thumb_ruler(
        h3_open_raw,
        palm_left_x=178,
        palm_right_x=296,
        palm_y=266,
        thumb_base_xy=(301, 301),
        thumb_tip_xy=(351, 237),
        thumb_outer_x=352,
    )

    def load_pose(name: str, tier: str, zoom: float = 1.0, cx: float = 0.5, cy: float = 0.5) -> Image.Image:
        im = Image.open(RENDERS / f"{name}_{tier}.png")
        return crop_center_aspect(im, TW, TH, cx_frac=cx, cy_frac=cy, zoom=zoom)

    def pose_sub(name: str, tier: str) -> str:
        s = summary.get(tier, {}).get(name, {})
        st = s.get("stats", {}).get("perSample", {})
        te = s.get("tipErrs", {})
        max_err = 0.0
        for side_errs in te.values():
            if isinstance(side_errs, dict):
                for v in side_errs.values():
                    max_err = max(max_err, float(v))
        return f"{tier} | calls={st.get('calls','?')} | max tip err={max_err:.2f} mm"

    built_open_film_ruled, m_film = draw_thumb_ruler(
        load_pose("pose_open", "film", zoom=1.0),
        palm_left_x=170,
        palm_right_x=302,
        palm_y=248,
        thumb_base_xy=(300, 266),
        thumb_tip_xy=(363, 184),
        thumb_outer_x=365,
    )
    built_open_rough_ruled, m_rough = draw_thumb_ruler(
        load_pose("pose_open", "rough", zoom=1.0),
        palm_left_x=170,
        palm_right_x=302,
        palm_y=248,
        thumb_base_xy=(300, 266),
        thumb_tip_xy=(363, 184),
        thumb_outer_x=365,
    )

    row_ref = [
        label_tile(h3_open_ruled, "REF: H3 Open Palm (Ruler)", "R5 H3 approved reference"),
        label_tile(h3_pinch, "REF: H3 Pinch", "R5 H3 approved reference"),
        label_tile(h3_fist, "REF: H3 Closed Fist", "R5 H3 approved reference"),
        label_tile(h5_rest, "REF: H5 Resting Hand", "R5 H5 approved reference"),
    ]

    row_film = [
        label_tile(built_open_film_ruled, "BUILT (FILM): Open Palm (Ruler)", pose_sub("pose_open", "film")),
        label_tile(load_pose("pose_pinch", "film", zoom=1.0), "BUILT (FILM): Pinch", pose_sub("pose_pinch", "film")),
        label_tile(load_pose("pose_fist", "film", zoom=1.0), "BUILT (FILM): Closed Fist", pose_sub("pose_fist", "film")),
        label_tile(load_pose("pose_rest", "film", zoom=1.0), "BUILT (FILM): Resting Hand", pose_sub("pose_rest", "film")),
    ]

    row_rough = [
        label_tile(built_open_rough_ruled, "BUILT (ROUGH): Open Palm (Ruler)", pose_sub("pose_open", "rough")),
        label_tile(load_pose("pose_pinch", "rough", zoom=1.0), "BUILT (ROUGH): Pinch", pose_sub("pose_pinch", "rough")),
        label_tile(load_pose("pose_fist", "rough", zoom=1.0), "BUILT (ROUGH): Closed Fist", pose_sub("pose_fist", "rough")),
        label_tile(load_pose("pose_rest", "rough", zoom=1.0), "BUILT (ROUGH): Resting Hand", pose_sub("pose_rest", "rough")),
    ]

    sheet1 = make_grid(
        [row_ref, row_film, row_rough],
        "VR Poker — Hands Pass 4 (M136 Call 229) vs Approved H3 / H5",
        "Same thumb ruler on H3 & Built Open Palm | Round fingers/tips, soft pressed creases, O-pinch (0 sliver), turned cuff + sleeve wrinkles",
    )
    sheet1_path = OUT_DIR / "hands_pass4_poses_vs_H3_H5.jpg"
    sheet1.save(sheet1_path, quality=94)

    # Sheet 2: seat_rest & watch_face (film vs rough)
    SW, SH = 640, 360

    def load_wide(name: str, tier: str) -> Image.Image:
        return Image.open(RENDERS / f"{name}_{tier}.png").convert("RGB").resize((SW, SH), Image.Resampling.LANCZOS)

    def seat_sub(tier: str) -> str:
        sh = summary.get(tier, {}).get("_handsOwnDrawShare", {})
        st = summary.get(tier, {}).get("seat_rest", {}).get("stats", {}).get("perSample", {})
        return f"{tier} | seat calls={st.get('calls','?')} (hands own={sh.get('handsOwnCalls','?')} / {sh.get('sharePct','?')}%) | tris={st.get('triangles','?')}"

    row_seat = [
        label_tile(load_wide("seat_rest", "film"), "SEAT REST — FILM", seat_sub("film")),
        label_tile(load_wide("seat_rest", "rough"), "SEAT REST — ROUGH", seat_sub("rough")),
    ]
    row_watch = [
        label_tile(load_wide("watch_face", "film"), "WATCH FACE & DENIM TWILL — FILM", pose_sub("watch_face", "film")),
        label_tile(load_wide("watch_face", "rough"), "WATCH FACE & DENIM TWILL — ROUGH", pose_sub("watch_face", "rough")),
    ]
    sheet2 = make_grid(
        [row_seat, row_watch],
        "VR Poker — Hands Pass 4 Seat View & Watch Close-Up (Film vs Rough)",
        "Live L3 lighting | Turned denim cuff + sleeve wrinkles | Watch readable on film & rough",
    )
    sheet2_path = OUT_DIR / "hands_pass4_seat_and_watch.jpg"
    sheet2.save(sheet2_path, quality=94)

    ruler_json = OUT_DIR / "thumb_ruler.json"
    ruler_json.write_text(json.dumps({"H3": m_h3, "built_film": m_film, "built_rough": m_rough}, indent=2) + "\n")
    print(f"[sheet] Wrote {sheet1_path}")
    print(f"[sheet] Wrote {sheet2_path}")
    print(f"[ruler] H3={m_h3}  built_film={m_film}  built_rough={m_rough}")


if __name__ == "__main__":
    main()
