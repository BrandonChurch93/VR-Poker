"""Compose the Phase 4 table unit Pass 2 comparison sheet beside V1 and T.

Reads only from out/work/table_pass2/ (copies of V1 and T + live L3 renders + 4 close-up
prop contact strips) and writes pipeline/look/bench/table_pass2/table_pass2_props_vs_V1_T.jpg.
"""

from __future__ import annotations

import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[4]
WORK = ROOT / "out" / "work" / "table_pass2"
OUT_JPG = ROOT / "pipeline" / "look" / "bench" / "table_pass2" / "table_pass2_props_vs_V1_T.jpg"

STATS_FILM = ROOT / "pipeline" / "blender" / "table" / "table_props.film.stats.json"
STATS_ROUGH = ROOT / "pipeline" / "blender" / "table" / "table_props.rough.stats.json"

CELL_W = 640
CELL_H = 360
CLOSE_W = 476
CLOSE_H = 268
PAD = 14
LABEL_H = 32
HEADER_H = 56


def load_font(size: int) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    for path in (
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    ):
        if Path(path).exists():
            return ImageFont.truetype(path, size)
    return ImageFont.load_default()


def fit_cover(im: Image.Image, w: int, h: int) -> Image.Image:
    im = im.convert("RGB")
    if im.size == (w, h):
        return im
    return im.resize((w, h), Image.Resampling.LANCZOS)


def main() -> None:
    sf = json.loads(STATS_FILM.read_text(encoding="utf-8"))
    sr = json.loads(STATS_ROUGH.read_text(encoding="utf-8"))

    main_panels = [
        # Row 1: V1 ref, Pass 2 film @ rest, Pass 2 film @ lamp.knock far point
        (WORK / "ref_V1.png", "REF: V1 (approved copy)"),
        (WORK / "film_v1_rest.png", "PASS 2 FILM | room.v1 | rest (L3)"),
        (WORK / "film_v1_knock.png", "PASS 2 FILM | room.v1 | lamp.knock far +0.154 rad (L3)"),
        # Row 2: T ref, Pass 2 film overhead, Pass 2 rough @ rest
        (WORK / "ref_T.png", "REF: T (approved copy)"),
        (WORK / "film_top_rest.png", "PASS 2 FILM | table.top | rest (L3)"),
        (WORK / "rough_v1_rest.png", "PASS 2 ROUGH | room.v1 | rest (L3)"),
        # Row 3: V2 ref, table.side close, table.player seat view (kit/07 line 108)
        (WORK / "ref_V2.png", "REF: V2 (approved copy)"),
        (WORK / "film_side_rest.png", "PASS 2 FILM | table.side | close (L3)"),
        (WORK / "film_player_rest.png", "PASS 2 FILM | table.player | seat (L3)"),
        # Row 4: V3 ref, table.crate close, rough table.player
        (WORK / "ref_V3.png", "REF: V3 (approved copy)"),
        (WORK / "film_crate_rest.png", "PASS 2 FILM | table.crate | close (L3)"),
        (WORK / "rough_player_rest.png", "PASS 2 ROUGH | table.player | seat (L3)"),
    ]

    close_panels = [
        (WORK / "close_glasses.png", "CLOSE-UP | Glass, Liquid, Bottle & Lighter", "close_glasses.jpg"),
        (WORK / "close_money.png", "CLOSE-UP | Banded Stacks & Bill Roll", "close_money.jpg"),
        (WORK / "close_desk.png", "CLOSE-UP | Ashtray, Keys & Ivory Dice", "close_desk.jpg"),
        (WORK / "close_cards.png", "CLOSE-UP | Player Cards & Felt Contact", "close_cards.jpg"),
    ]

    cols, rows = 3, 4
    canvas_w = PAD + cols * (CELL_W + PAD)
    row3_y = HEADER_H + PAD + rows * (CELL_H + LABEL_H + PAD)
    canvas_h = row3_y + (CLOSE_H + LABEL_H + PAD)

    canvas = Image.new("RGB", (canvas_w, canvas_h), (16, 17, 20))
    draw = ImageDraw.Draw(canvas)
    f_title = load_font(18)
    f_sub = load_font(13)
    f_lbl = load_font(14)
    f_clbl = load_font(13)

    draw.text(
        (PAD, 10),
        "VR POKER — PHASE 4 TABLE UNIT (PASS 2: 18 LOOSE PROPS + PASS 1 TABLE) vs V1 & T UNDER LIVE L3",
        fill=(238, 232, 215),
        font=f_title,
    )
    subtitle = (
        f"MEASURED | props film: {sf['liveInstancedTrisF33']:,} live tris, {sf['liveInstancedDrawsF33']} draws, {sf['sizeMb']} MB  |  "
        f"rough: {sr['liveInstancedTrisF33']:,} live tris, {sr['liveInstancedDrawsF33']} draws, {sr['sizeMb']} MB  |  "
        f"20 meshes (18 PARTS.json IDs)"
    )
    draw.text((PAD, 34), subtitle, fill=(170, 174, 182), font=f_sub)

    for idx, (img_path, label) in enumerate(main_panels):
        c = idx % cols
        r = idx // cols
        x = PAD + c * (CELL_W + PAD)
        y = HEADER_H + PAD + r * (CELL_H + LABEL_H + PAD)

        is_ref = label.startswith("REF:")
        bar_col = (54, 42, 28) if is_ref else (30, 38, 48)
        draw.rectangle([x, y, x + CELL_W, y + LABEL_H - 2], fill=bar_col)
        draw.text((x + 10, y + 7), label, fill=(242, 238, 228), font=f_lbl)

        im = fit_cover(Image.open(img_path), CELL_W, CELL_H)
        canvas.paste(im, (x, y + LABEL_H))
        draw.rectangle([x, y + LABEL_H, x + CELL_W - 1, y + LABEL_H + CELL_H - 1], outline=(70, 74, 82), width=1)

    # Bottom strip: 4 close-up prop contact strips + export full-size 1280x720 close-ups beside sheet
    OUT_JPG.parent.mkdir(parents=True, exist_ok=True)
    gap = (canvas_w - 2 * PAD - 4 * CLOSE_W) // 3
    for idx, (img_path, label, out_name) in enumerate(close_panels):
        x = PAD + idx * (CLOSE_W + gap)
        y = row3_y
        draw.rectangle([x, y, x + CLOSE_W, y + LABEL_H - 2], fill=(38, 46, 36))
        draw.text((x + 8, y + 8), label, fill=(242, 238, 228), font=f_clbl)

        full_im = Image.open(img_path).convert("RGB")
        full_out = OUT_JPG.parent / out_name
        full_im.save(full_out, format="JPEG", quality=94, optimize=True)
        print(f"Wrote full-size close-up {full_out} ({full_im.size[0]}x{full_im.size[1]}, {full_out.stat().st_size / 1024:.1f} KB)")

        im = fit_cover(full_im, CLOSE_W, CLOSE_H)
        canvas.paste(im, (x, y + LABEL_H))
        draw.rectangle([x, y + LABEL_H, x + CLOSE_W - 1, y + LABEL_H + CLOSE_H - 1], outline=(70, 74, 82), width=1)

    canvas.save(OUT_JPG, format="JPEG", quality=92, optimize=True)
    print(f"Wrote {OUT_JPG} ({OUT_JPG.stat().st_size / 1024:.1f} KB)")


if __name__ == "__main__":
    main()
