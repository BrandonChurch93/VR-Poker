#!/usr/bin/env python3
"""Assemble Pass 3 (M132 Call 222) verification comparison sheets under pipeline/look/bench/hands_pass3/.
Reads approved references via read-only copies in out/work/hands_pass3/refs/ (NEVER touches references/approved/).
"""
from __future__ import annotations

import json
import os
import shutil
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[4]
RENDERS = ROOT / "out" / "work" / "hands_pass3" / "renders"
REF_COPY_DIR = ROOT / "out" / "work" / "hands_pass3" / "refs"
OUT_DIR = ROOT / "pipeline" / "look" / "bench" / "hands_pass3"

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
    # Height of crop box based on zoom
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

    # Load bench summary if available
    summary_path = RENDERS / "summary.json"
    summary = json.loads(summary_path.read_text()) if summary_path.exists() else {}

    # H3 has 4 hands across its 2752x1536 canvas:
    # Pose 1 (open palm): x 30..610, Pose 2 (pinch): x 600..1180, Pose 4 (closed grip): x 1950..2680
    # Crop each cleanly to 4:5 portrait tile (480x560) so hand fills tile at H3's exact size!
    TW, TH = 480, 560
    h3_open = fit_tile(h3.crop((30, 120, 610, 1480)), TW, TH)
    h3_pinch = fit_tile(h3.crop((600, 120, 1180, 1480)), TW, TH)
    h3_fist = fit_tile(h3.crop((1950, 120, 2680, 1480)), TW, TH)
    # H5 right resting hand (crop around right hand + cuff on table)
    h5_rest = fit_tile(h5.crop((1450, 520, 2660, 1480)), TW, TH)

    row_ref = [
        label_tile(h3_open, "REF: H3 Open Palm", "R5 H3 approved reference"),
        label_tile(h3_pinch, "REF: H3 Pinch", "R5 H3 approved reference"),
        label_tile(h3_fist, "REF: H3 Closed Fist", "R5 H3 approved reference"),
        label_tile(h5_rest, "REF: H5 Resting Hand", "R5 H5 approved reference"),
    ]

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

    row_film = [
        label_tile(load_pose("pose_open", "film", zoom=1.0), "BUILT (FILM): Open Palm", pose_sub("pose_open", "film")),
        label_tile(load_pose("pose_pinch", "film", zoom=1.0), "BUILT (FILM): Pinch", pose_sub("pose_pinch", "film")),
        label_tile(load_pose("pose_fist", "film", zoom=1.0), "BUILT (FILM): Closed Fist", pose_sub("pose_fist", "film")),
        label_tile(load_pose("pose_rest", "film", zoom=1.0), "BUILT (FILM): Resting Hand", pose_sub("pose_rest", "film")),
    ]

    row_rough = [
        label_tile(load_pose("pose_open", "rough", zoom=1.0), "BUILT (ROUGH): Open Palm", pose_sub("pose_open", "rough")),
        label_tile(load_pose("pose_pinch", "rough", zoom=1.0), "BUILT (ROUGH): Pinch", pose_sub("pose_pinch", "rough")),
        label_tile(load_pose("pose_fist", "rough", zoom=1.0), "BUILT (ROUGH): Closed Fist", pose_sub("pose_fist", "rough")),
        label_tile(load_pose("pose_rest", "rough", zoom=1.0), "BUILT (ROUGH): Resting Hand", pose_sub("pose_rest", "rough")),
    ]

    sheet1 = make_grid(
        [row_ref, row_film, row_rough],
        "VR Poker — Hands Pass 3 (M132 Call 222) vs Approved H3 / H5",
        "Live L3 room lighting (zero overrides) | 1.25 m focus distance (sharp film) | Film (16-sample) & Rough (1-sample)",
    )
    sheet1_path = OUT_DIR / "hands_pass3_poses_vs_H3_H5.jpg"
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
        "VR Poker — Hands Pass 3 Seat View & Watch Close-Up (Film vs Rough)",
        "Live L3 lighting | Exact hands draw-call share | Watch at cuff edge + diagonal denim twill",
    )
    sheet2_path = OUT_DIR / "hands_pass3_seat_and_watch.jpg"
    sheet2.save(sheet2_path, quality=94)

    print(f"[sheet] Wrote {sheet1_path}")
    print(f"[sheet] Wrote {sheet2_path}")


if __name__ == "__main__":
    main()
