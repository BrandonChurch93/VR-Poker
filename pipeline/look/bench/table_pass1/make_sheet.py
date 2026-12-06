"""Compose the Phase 4 table unit Pass 1 comparison sheet beside V1 and T.

Reads only from out/work/table_pass1/ (copies of V1 and T + live L3 renders)
and writes pipeline/look/bench/table_pass1/table_pass1_vs_V1_T.jpg.
"""

from __future__ import annotations

import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[4]
WORK = ROOT / "out" / "work" / "table_pass1"
OUT_JPG = ROOT / "pipeline" / "look" / "bench" / "table_pass1" / "table_pass1_vs_V1_T.jpg"

STATS_FILM = ROOT / "pipeline" / "blender" / "table" / "table.film.stats.json"
STATS_ROUGH = ROOT / "pipeline" / "blender" / "table" / "table.rough.stats.json"

CELL_W = 640
CELL_H = 360
PAD = 14
LABEL_H = 34
HEADER_H = 54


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

    panels = [
        # Row 1: V1 ref, Pass 1 film @ rest, Pass 1 film @ lamp.knock far point
        (WORK / "ref_V1.png", "REF: V1 (approved copy)"),
        (WORK / "film_v1_rest.png", "PASS 1 FILM | room.v1 | rest (L3)"),
        (WORK / "film_v1_knock.png", "PASS 1 FILM | room.v1 | lamp.knock far +0.154 rad (L3)"),
        # Row 2: T ref, Pass 1 film overhead, Pass 1 rough @ rest
        (WORK / "ref_T.png", "REF: T (approved copy)"),
        (WORK / "film_top_rest.png", "PASS 1 FILM | table.top | rest (L3)"),
        (WORK / "rough_v1_rest.png", "PASS 1 ROUGH | room.v1 | rest (L3)"),
        # Row 3: V2 ref, table.side close, table.player seat view (kit/07 line 108)
        (WORK / "ref_V2.png", "REF: V2 (approved copy)"),
        (WORK / "film_side_rest.png", "PASS 1 FILM | table.side | close (L3)"),
        (WORK / "film_player_rest.png", "PASS 1 FILM | table.player | seat (L3)"),
        # Row 4: V3 ref, table.crate close, rough table.player
        (WORK / "ref_V3.png", "REF: V3 (approved copy)"),
        (WORK / "film_crate_rest.png", "PASS 1 FILM | table.crate | close (L3)"),
        (WORK / "rough_player_rest.png", "PASS 1 ROUGH | table.player | seat (L3)"),
    ]

    cols, rows = 3, 4
    canvas_w = PAD + cols * (CELL_W + PAD)
    canvas_h = HEADER_H + PAD + rows * (CELL_H + LABEL_H + PAD)

    canvas = Image.new("RGB", (canvas_w, canvas_h), (16, 17, 20))
    draw = ImageDraw.Draw(canvas)
    f_title = load_font(18)
    f_sub = load_font(13)
    f_lbl = load_font(14)

    draw.text(
        (PAD, 10),
        "VR POKER — PHASE 4 TABLE UNIT (PASS 1: STRUCTURE & FELT) vs V1 & T UNDER LIVE L3 LIGHT",
        fill=(238, 232, 215),
        font=f_title,
    )
    subtitle = (
        f"MEASURED | film: {sf['totalTriangles']:,} tris, {sf['totalDrawCalls']} draws, {sf['sizeMb']} MB  |  "
        f"rough: {sr['totalTriangles']:,} tris, {sr['totalDrawCalls']} draws, {sr['sizeMb']} MB  |  "
        f"dia {sf['boundsYUp']['diameterXM']:.3f}m, feltY 0.740m, railTop 0.752m"
    )
    draw.text((PAD, 33), subtitle, fill=(170, 174, 182), font=f_sub)

    for idx, (img_path, label) in enumerate(panels):
        c = idx % cols
        r = idx // cols
        x = PAD + c * (CELL_W + PAD)
        y = HEADER_H + PAD + r * (CELL_H + LABEL_H + PAD)

        # Label bar
        is_ref = label.startswith("REF:")
        bar_col = (54, 42, 28) if is_ref else (30, 38, 48)
        draw.rectangle([x, y, x + CELL_W, y + LABEL_H - 2], fill=bar_col)
        draw.text((x + 10, y + 8), label, fill=(242, 238, 228), font=f_lbl)

        im = fit_cover(Image.open(img_path), CELL_W, CELL_H)
        canvas.paste(im, (x, y + LABEL_H))
        draw.rectangle([x, y + LABEL_H, x + CELL_W - 1, y + LABEL_H + CELL_H - 1], outline=(70, 74, 82), width=1)

    OUT_JPG.parent.mkdir(parents=True, exist_ok=True)
    canvas.save(OUT_JPG, format="JPEG", quality=92, optimize=True)
    print(f"Wrote {OUT_JPG} ({OUT_JPG.stat().st_size / 1024:.1f} KB)")


if __name__ == "__main__":
    main()
