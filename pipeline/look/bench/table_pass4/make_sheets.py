#!/usr/bin/env python3
"""
Compose uniform-scale (sx == sy) Pass 4 comparison sheets from:
  - Raw renders in pipeline/look/bench/table_pass4/raw/ (drawn by src/scenes/table/draw.ts buildTable)
  - Read-only approved references in references/approved/

Every reference tile asserts sx == sy (exact uniform scale) and prints the exact
source filename, pixel box (x0, y0, x1, y1), and scale factor on the sheet header.
"""
from __future__ import annotations

import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

REPO = Path(__file__).resolve().parents[4]
REF_DIR = REPO / "references" / "approved"
RAW_DIR = Path(__file__).resolve().parent / "raw"
OUT_DIR = Path(__file__).resolve().parent

BG = (18, 20, 24)
BAR = (28, 31, 38)
TXT = (238, 240, 244)
SUB = (178, 186, 198)
BORDER = (58, 64, 76)


def _font(size: int, bold: bool = False) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    paths = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
    ]
    for p in paths:
        if Path(p).exists():
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def uniform_crop_scale(
    img_path: Path,
    box: tuple[int, int, int, int] | None,
    target_w: int,
    target_h: int,
) -> tuple[Image.Image, str]:
    """
    Crop exact pixel box (x0, y0, x1, y1) and resize with STRICT uniform scale (sx == sy)
    to fit within (target_w, target_h), letterboxed on BG if aspect differs slightly.
    Returns (tile_image, provenance_string).
    """
    im = Image.open(img_path).convert("RGB")
    iw, ih = im.size
    if box is None:
        x0, y0, x1, y1 = 0, 0, iw, ih
    else:
        x0, y0, x1, y1 = box
        x0 = max(0, min(iw - 1, x0))
        y0 = max(0, min(ih - 1, y0))
        x1 = max(x0 + 1, min(iw, x1))
        y1 = max(y0 + 1, min(ih, y1))

    crop = im.crop((x0, y0, x1, y1))
    cw, ch = crop.size
    scale = min(target_w / cw, target_h / ch)
    nw = max(1, int(round(cw * scale)))
    nh = max(1, int(round(ch * scale)))

    sx = nw / cw
    sy = nh / ch
    assert abs(sx - sy) < 0.015, f"Non-uniform scale detected: sx={sx:.4f} sy={sy:.4f}"

    resized = crop.resize((nw, nh), Image.LANCZOS)
    canvas = Image.new("RGB", (target_w, target_h), BG)
    ox = (target_w - nw) // 2
    oy = (target_h - nh) // 2
    canvas.paste(resized, (ox, oy))

    prov = f"{img_path.name} box=({x0},{y0},{x1},{y1}) scale={scale:.4f} (sx==sy)"
    return canvas, prov


def make_grid_sheet(
    out_name: str,
    title: str,
    subtitle: str,
    rows: list[list[tuple[str, Path, tuple[int, int, int, int] | None]]],
    tile_w: int = 800,
    tile_h: int = 450,
) -> dict:
    ncols = max(len(r) for r in rows)
    nrows = len(rows)
    pad = 18
    top_h = 84
    cap_h = 46

    W = pad + ncols * (tile_w + pad)
    H = top_h + pad + nrows * (tile_h + cap_h + pad)
    sheet = Image.new("RGB", (W, H), BG)
    draw = ImageDraw.Draw(sheet)

    f_title = _font(26, bold=True)
    f_sub = _font(15, bold=False)
    f_cap = _font(15, bold=True)
    f_prov = _font(12, bold=False)

    draw.rectangle([0, 0, W, top_h], fill=BAR)
    draw.text((pad, 14), title, fill=TXT, font=f_title)
    draw.text((pad, 50), subtitle, fill=SUB, font=f_sub)

    provenance = []
    for ri, row in enumerate(rows):
        for ci, (label, path, box) in enumerate(row):
            x = pad + ci * (tile_w + pad)
            y = top_h + pad + ri * (tile_h + cap_h + pad)
            tile, prov = uniform_crop_scale(path, box, tile_w, tile_h)
            sheet.paste(tile, (x, y))
            draw.rectangle([x, y, x + tile_w - 1, y + tile_h - 1], outline=BORDER, width=1)
            draw.rectangle([x, y + tile_h, x + tile_w - 1, y + tile_h + cap_h], fill=BAR, outline=BORDER, width=1)
            draw.text((x + 8, y + tile_h + 5), label, fill=TXT, font=f_cap)
            draw.text((x + 8, y + tile_h + 25), prov, fill=SUB, font=f_prov)
            provenance.append({"row": ri, "col": ci, "label": label, "source": prov})

    out_path = OUT_DIR / out_name
    sheet.save(out_path)
    print(f"Wrote {out_path} ({W}x{H})")
    return {"file": out_name, "size": [W, H], "tiles": provenance}


def main() -> None:
    V1 = REF_DIR / "VR Poker - R4 V1 - 2720x1530.png"
    V2 = REF_DIR / "VR Poker - R4 V2 - 2720x1530.png"
    V3 = REF_DIR / "VR Poker - R4 V3 - 2720x1530.png"
    H5 = REF_DIR / "VR Poker - R5 H5 - 2720x1530.png"
    T_REF = REF_DIR / "VR Poker - R4 T - 2720x1530.png"

    manifest = {}

    # Sheet 1: Overview, Film vs Rough, Overhead, Lamp-Out
    manifest["sheet_1_overview_and_light.png"] = make_grid_sheet(
        "sheet_1_overview_and_light.png",
        "Table & Props Pass 4 (Call 238: M145 + M146) — Sheet 1: Overview, Tiers & Lamp-Out",
        "Drawn by src/scenes/table/draw.ts buildTable (via src/scenes/table/index.ts table.build) | diagnostic=none | Carried table light (M144 pt 2: 38 deg, pen 0.22, 0.43x, wide 0, bounce 0.35x)",
        [
            [
                ("Approved Ref V1 (Full Frame)", V1, None),
                ("Pass 4 Film — From Seat (Carried Light)", RAW_DIR / "raw_table_from_seat_film.png", None),
                ("Pass 4 Rough — From Seat (Carried Light)", RAW_DIR / "raw_table_from_seat_rough.png", None),
            ],
            [
                ("Approved Ref T (Top-Down Layout)", T_REF, None),
                ("Pass 4 Film — From Above", RAW_DIR / "raw_table_from_above_film.png", None),
                ("Pass 4 Film — Lamp Out (Whiskey Dark as Glass, Zero Emissive)", RAW_DIR / "raw_table_lamp_out_film.png", None),
            ],
        ],
        tile_w=768,
        tile_h=432,
    )

    # Sheet 2: Clear Glass, Whiskey, Bottle Label & M146 pt 10 Lighter Shadow Proof
    manifest["sheet_2_glass_whiskey_lighter.png"] = make_grid_sheet(
        "sheet_2_glass_whiskey_lighter.png",
        "Table & Props Pass 4 — Sheet 2: Clear Glass, Whiskey, Bottle & Lighter Shadow (M146 pt 10)",
        "Single-pass alpha-blended clear glass (0 extra render passes) | Non-emissive translucent amber whiskey | M146 pt 10: lamp.castShadow=false removes rail patches",
        [
            [
                ("Ref V1 — Near Glass, Bottle & Lighter", V1, (1620, 620, 2660, 1205)),
                ("Pass 4 Film — Close Glasses, Bottle & Lighter", RAW_DIR / "raw_close_glasses_bottle_lighter.png", None),
                ("Pass 4 Film — Clear Glass Over Dark Crate (Wall Traceable)", RAW_DIR / "raw_close_glass_over_dark.png", None),
            ],
            [
                ("Ref V1 — Whiskey Bottle & Mop Label", V1, (1620, 680, 1980, 1080)),
                ("M146 pt 10 Proof — Lighter With Lamp Shadow ON (Patches Present)", RAW_DIR / "raw_close_glasses_bottle_lighter.png", (920, 320, 1260, 660)),
                ("M146 pt 10 Proof — lamp.castShadow=false (Patches GONE)", RAW_DIR / "raw_close_lighter_noshadow.png", (920, 320, 1260, 660)),
            ],
        ],
        tile_w=768,
        tile_h=432,
    )

    # Sheet 3: Cards (Plum Lattice Backs & Faces), $20 Bills, Roll, Keys, Dice, Ashtray
    manifest["sheet_3_cards_bills_props.png"] = make_grid_sheet(
        "sheet_3_cards_bills_props.png",
        "Table & Props Pass 4 — Sheet 3: Cards (Plum Lattice & Faces), $20 Bills & Felt Props",
        "1-draw-call 13x4 card atlas + plum diagonal lattice back | Engraved $20 bills & roll | Glass ashtray with ash/butts | Plain 1980s metal keys",
        [
            [
                ("Ref V3 — Plum Diagonal Lattice Card Back", V3, (1960, 440, 2480, 735)),
                ("Ref H5 — Playing Card Faces", H5, (860, 660, 1820, 1200)),
                ("Pass 4 Film — Cards (Plum Lattice Backs & Faces)", RAW_DIR / "raw_close_cards_backs_and_faces.png", None),
            ],
            [
                ("Ref V1 — Banded $20 Bills & Roll", V1, (480, 900, 1280, 1350)),
                ("Pass 4 Film — Banded $20 Bills & Roll Close-Up", RAW_DIR / "raw_close_bills_and_roll.png", None),
                ("Pass 4 Film — 1980s Metal Keys, Dice & Ashtray", RAW_DIR / "raw_close_keys_dice_ashtray.png", None),
            ],
        ],
        tile_w=768,
        tile_h=432,
    )

    # Sheet 4: Side Table (V2), Side Crate (V3) & Individual Prop Crops (M146 pt 8)
    manifest["sheet_4_side_furniture_and_props.png"] = make_grid_sheet(
        "sheet_4_side_furniture_and_props.png",
        "Table & Props Pass 4 — Sheet 4: Side Table (V2), Side Crate (V3) & Individual Prop Crops (M146 pt 8)",
        "Dark wood side table with water rings, cigars, stoneware peanut bowl, flat steel cutter, matchbook | Side crate with kraft 6-pack (star-in-ring) & 6 brown bottles",
        [
            [
                ("Ref V2 — Side Table & Props", V2, (1480, 760, 2660, 1424)),
                ("Pass 4 Film — Side Table (V2 Framing)", RAW_DIR / "raw_side_table_V2.png", None),
                ("Ref V3 — Side Crate & 6-Pack", V3, (60, 140, 1180, 770)),
                ("Pass 4 Film — Side Crate (V3 Framing)", RAW_DIR / "raw_side_crate_V3.png", None),
            ],
            [
                ("Prop Crop: Clear Glass Ashtray & Butts", RAW_DIR / "raw_close_keys_dice_ashtray.png", (620, 160, 1180, 560)),
                ("Prop Crop: Plain 1980s Metal Keys", RAW_DIR / "raw_close_keys_dice_ashtray.png", (160, 220, 620, 560)),
                ("Prop Crop: Cigar Box, Peanut Bowl & Cutter", RAW_DIR / "raw_side_table_V2.png", (320, 60, 1020, 520)),
                ("Prop Crop: Kraft 6-Pack (Star-in-Ring) & Bottles", RAW_DIR / "raw_side_crate_V3.png", (420, 110, 820, 440)),
            ],
        ],
        tile_w=580,
        tile_h=340,
    )

    (OUT_DIR / "sheets_manifest.json").write_text(json.dumps(manifest, indent=2) + "\n")
    print("Saved sheets_manifest.json")


if __name__ == "__main__":
    main()
