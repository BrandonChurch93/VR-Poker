"""Compose Phase 4 Table Unit Pass 3 verification sheets and full-size 1280x720 close-ups.

Reads only from out/work/table_pass3/ (copies of V1, V2, V3, T + live L3 renders) and writes under
pipeline/look/bench/table_pass3/:
  - table_pass3_props_vs_V1_T.jpg        (overview sheet: V1, T, V2, V3 vs Pass 3 film & rough)
  - close_glasses_bottle_lighter.jpg     (full-size 1280x720: glasses, amber whiskey, bottle & Zippo)
  - close_lighter_detail.jpg             (full-size 1280x720: Zippo chimney, flint wheel, hinge & glass rim)
  - close_cards_backs_and_faces.jpg      (full-size 1280x720: V1 plum-lattice backs + readable 13x4 faces)
  - side_table_vs_V2_fullsize.jpg        (FULL-SIZE 1280x720 side-by-side: V2 crop | Pass 3 side table)
  - crate_vs_V3_fullsize.jpg             (FULL-SIZE 1280x720 side-by-side: V3 crop | Pass 3 crate)
"""

from __future__ import annotations

import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[4]
WORK = ROOT / "out" / "work" / "table_pass3"
OUT_DIR = ROOT / "pipeline" / "look" / "bench" / "table_pass3"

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


def make_fullsize_pair(
    left_im: Image.Image,
    left_label: str,
    right_im: Image.Image,
    right_label: str,
    title: str,
    out_path: Path,
) -> None:
    pw, ph = 1280, 720
    pad = 16
    hdr = 44
    lbl = 34
    cw = pad + pw + pad + pw + pad
    ch = hdr + lbl + ph + pad
    canvas = Image.new("RGB", (cw, ch), (16, 17, 20))
    draw = ImageDraw.Draw(canvas)
    f_title = load_font(20)
    f_lbl = load_font(16)

    draw.text((pad, 10), title, fill=(238, 232, 215), font=f_title)
    for idx, (im, label, bar_col) in enumerate(
        [
            (left_im, left_label, (54, 42, 28)),
            (right_im, right_label, (30, 38, 48)),
        ]
    ):
        x = pad + idx * (pw + pad)
        y = hdr
        draw.rectangle([x, y, x + pw, y + lbl - 2], fill=bar_col)
        draw.text((x + 12, y + 7), label, fill=(242, 238, 228), font=f_lbl)
        canvas.paste(fit_cover(im, pw, ph), (x, y + lbl))
        draw.rectangle([x, y + lbl, x + pw - 1, y + lbl + ph - 1], outline=(70, 74, 82), width=1)

    canvas.save(out_path, quality=93, subsampling=0)
    print(f"Wrote {out_path} ({cw}x{ch})")


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    sf = json.loads(STATS_FILM.read_text(encoding="utf-8"))
    sr = json.loads(STATS_ROUGH.read_text(encoding="utf-8"))

    # 1. Export FULL-SIZE 1280x720 standalone close-ups
    for src_name, dst_name in [
        ("close_glasses.png", "close_glasses_bottle_lighter.jpg"),
        ("close_lighter_ashtray.png", "close_lighter_detail.jpg"),
        ("close_cards.png", "close_cards_backs_and_faces.jpg"),
    ]:
        im = Image.open(WORK / src_name).convert("RGB")
        im.save(OUT_DIR / dst_name, quality=93, subsampling=0)
        print(f"Wrote {OUT_DIR / dst_name} ({im.size[0]}x{im.size[1]})")

    # 2. Export FULL-SIZE 1280x720 side-by-side: Side table vs V2 crop
    v2 = Image.open(WORK / "ref_V2.png").convert("RGB")
    v2_crop = v2.crop((1420, 540, 2720, 1272))  # 1300x732 (16:9) focused on side table props
    side_pass3 = Image.open(WORK / "film_side_rest.png").convert("RGB")
    make_fullsize_pair(
        v2_crop,
        "REF: V2 CROP (side table — cigar box, dark-band cigars, cutter, tan matchbook, peanut bowl)",
        side_pass3,
        "PASS 3 FILM (1280x720) — open hinged cigar box + brass clasp, steel cutter, tan matchbook, whole peanuts",
        "VR POKER — PASS 3 SIDE TABLE vs APPROVED V2 (FULL SIZE 1280x720 EACH)",
        OUT_DIR / "side_table_vs_V2_fullsize.jpg",
    )

    # 3. Export FULL-SIZE 1280x720 side-by-side: Crate vs V3 crop
    v3 = Image.open(WORK / "ref_V3.png").convert("RGB")
    v3_crop = v3.crop((20, 160, 1260, 858))  # 1240x698 (16:9) focused on crate props
    crate_pass3 = Image.open(WORK / "film_crate_rest.png").convert("RGB")
    make_fullsize_pair(
        v3_crop,
        "REF: V3 CROP (crate — kraft 6-pack with black star in ring, brown long-neck bottles, dark opener, gold caps)",
        crate_pass3,
        "PASS 3 FILM (1280x720) — kraft carrier + black star in ring, long-neck bottles, dark steel opener, gold caps",
        "VR POKER — PASS 3 CRATE vs APPROVED V3 (FULL SIZE 1280x720 EACH)",
        OUT_DIR / "crate_vs_V3_fullsize.jpg",
    )

    # 4. Compose overview sheet
    main_panels = [
        (WORK / "ref_V1.png", "REF: V1 (approved copy)"),
        (WORK / "film_v1_rest.png", "PASS 3 FILM | room.v1 | rest (L3)"),
        (WORK / "film_v1_knock.png", "PASS 3 FILM | room.v1 | lamp.knock far +0.154 rad (L3)"),
        (WORK / "ref_T.png", "REF: T (approved copy)"),
        (WORK / "film_top_rest.png", "PASS 3 FILM | table.top | rest (L3)"),
        (WORK / "rough_v1_rest.png", "PASS 3 ROUGH | room.v1 | rest (L3)"),
        (WORK / "ref_V2.png", "REF: V2 (approved copy)"),
        (WORK / "film_side_rest.png", "PASS 3 FILM | table.side | close (L3)"),
        (WORK / "film_player_rest.png", "PASS 3 FILM | table.player | seat (L3)"),
        (WORK / "ref_V3.png", "REF: V3 (approved copy)"),
        (WORK / "film_crate_rest.png", "PASS 3 FILM | table.crate | close (L3)"),
        (WORK / "rough_player_rest.png", "PASS 3 ROUGH | table.player | seat (L3)"),
    ]

    close_panels = [
        (WORK / "close_glasses.png", "CLOSE-UP | Crystal Glass, Amber Whiskey, Bottle & Zippo"),
        (WORK / "close_lighter_ashtray.png", "CLOSE-UP | Zippo Chimney, Flint Wheel & Hinge"),
        (WORK / "close_cards.png", "CLOSE-UP | V1 Plum Card Backs + 52 Readable Atlas Faces"),
    ]

    cols, rows = 3, 4
    canvas_w = PAD + cols * (CELL_W + PAD)
    row_close_y = HEADER_H + PAD + rows * (CELL_H + LABEL_H + PAD)
    canvas_h = row_close_y + (CELL_H + LABEL_H + PAD)

    canvas = Image.new("RGB", (canvas_w, canvas_h), (16, 17, 20))
    draw = ImageDraw.Draw(canvas)
    f_title = load_font(18)
    f_sub = load_font(13)
    f_lbl = load_font(14)

    draw.text(
        (PAD, 10),
        "VR POKER — PHASE 4 TABLE UNIT (PASS 3: M132 CALL 220) vs V1, V2, V3 & T UNDER LIVE L3",
        fill=(238, 232, 215),
        font=f_title,
    )
    subtitle = (
        f"MEASURED | props film: {sf['liveInstancedTrisF33']:,} live tris, {sf['liveInstancedDrawsF33']} draws, {sf['sizeMb']} MB  |  "
        f"rough: {sr['liveInstancedTrisF33']:,} live tris, {sr['liveInstancedDrawsF33']} draws, {sr['sizeMb']} MB  |  "
        f"52 card faces in 1 draw + KHR_materials_transmission on glass/liquid/bottle/ashtray"
    )
    draw.text((PAD, 34), subtitle, fill=(170, 174, 182), font=f_sub)

    for idx, (img_path, label) in enumerate(main_panels):
        c = idx % cols
        r = idx // cols
        x = PAD + c * (CELL_W + PAD)
        y = HEADER_H + PAD + r * (CELL_H + LABEL_H + PAD)
        bar_col = (54, 42, 28) if label.startswith("REF:") else (30, 38, 48)
        draw.rectangle([x, y, x + CELL_W, y + LABEL_H - 2], fill=bar_col)
        draw.text((x + 10, y + 7), label, fill=(242, 238, 228), font=f_lbl)
        canvas.paste(fit_cover(Image.open(img_path), CELL_W, CELL_H), (x, y + LABEL_H))
        draw.rectangle([x, y + LABEL_H, x + CELL_W - 1, y + LABEL_H + CELL_H - 1], outline=(70, 74, 82), width=1)

    for idx, (img_path, label) in enumerate(close_panels):
        x = PAD + idx * (CELL_W + PAD)
        y = row_close_y
        draw.rectangle([x, y, x + CELL_W, y + LABEL_H - 2], fill=(42, 50, 40))
        draw.text((x + 10, y + 7), label, fill=(242, 238, 228), font=f_lbl)
        canvas.paste(fit_cover(Image.open(img_path), CELL_W, CELL_H), (x, y + LABEL_H))
        draw.rectangle([x, y + LABEL_H, x + CELL_W - 1, y + LABEL_H + CELL_H - 1], outline=(70, 74, 82), width=1)

    out_overview = OUT_DIR / "table_pass3_props_vs_V1_T.jpg"
    canvas.save(out_overview, quality=92, subsampling=0)
    print(f"Wrote {out_overview} ({canvas_w}x{canvas_h})")


if __name__ == "__main__":
    main()
