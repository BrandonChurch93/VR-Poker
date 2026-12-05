#!/usr/bin/env python3
"""Assemble Call 224 (M132 Scene follow-up) verification sheets:
  1. call224_tick6004_unobstructed.jpg — film vs rough unobstructed view of Sal's `deal the draw` midpoint
  2. call224_puff_strip_film.jpg       — film 3-frame `puff his cigar` strip (seat eyes 1:1 + close-up face/ember)
  3. call224_puff_strip_rough.jpg      — rough 3-frame `puff his cigar` strip (seat eyes 1:1 + close-up face/ember)
"""
import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

OUT_DIR = Path("pipeline/look/bench/call224_scene")
OUT_DIR.mkdir(parents=True, exist_ok=True)


def get_font(size):
    for p in (
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    ):
        if Path(p).exists():
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


font_title = get_font(22)
font_row = get_font(17)
font_label = get_font(14)


def make_draw_sheet(film_m, rough_m):
    # Side-by-side 1280x720 unobstructed frames (cropped slightly to 1040x700 around Sal + table + deck)
    CROP = (120, 10, 1160, 710)  # 1040 x 700
    PW, PH = CROP[2] - CROP[0], CROP[3] - CROP[1]
    PAD = 18
    TITLE_H = 56
    LABEL_H = 38
    W = PAD + 2 * (PW + PAD)
    H = TITLE_H + PAD + PH + LABEL_H + PAD
    canvas = Image.new("RGB", (W, H), (22, 20, 20))
    draw = ImageDraw.Draw(canvas)

    t_film = film_m["draw"]["tick"]
    t_rough = rough_m["draw"]["tick"]
    draw.text(
        (PAD, 16),
        f"Call 224 (M132 Scene) — deal the draw unobstructed view (tick {t_film}, clearing player fan) | BOTH hands, laid-down cards & deck",
        fill=(235, 228, 218),
        font=font_title,
    )

    for idx, (tier, m) in enumerate([("film", film_m), ("rough", rough_m)]):
        d = m["draw"]
        x = PAD + idx * (PW + PAD)
        y = TITLE_H + PAD
        im = Image.open(d["file"]).convert("RGB").crop(CROP)
        canvas.paste(im, (x, y))
        draw.rectangle([x, y, x + PW - 1, y + PH - 1], outline=(75, 70, 66), width=1)
        lbl = f"{tier.upper()} TIER | tick {d['tick']} (span [{d['actionSince']}..{d['actionUntil']}]) | deal the draw #{d['variant']} | draws {d['draws']}"
        draw.text((x + 4, y + PH + 8), lbl, fill=(245, 224, 180), font=font_row)

    out = OUT_DIR / "call224_tick6004_unobstructed.jpg"
    canvas.save(out, quality=92)
    print(f"Wrote {out} ({out.stat().st_size} bytes, {W}x{H})")


def make_puff_sheet(tier, m):
    p = m["puff"]
    # Row 1: 1:1 native pixel crop from 1280x720 seat ("eyes") camera (680 x 480)
    SEAT_CROP = (300, 0, 980, 480)
    # Row 2: 1:1 native pixel crop from 1280x720 close-up face+cigar camera (680 x 420)
    CLOSE_CROP = (440, 80, 1120, 500)
    PW = SEAT_CROP[2] - SEAT_CROP[0]
    PH1 = SEAT_CROP[3] - SEAT_CROP[1]
    PH2 = CLOSE_CROP[3] - CLOSE_CROP[1]
    PAD = 16
    TITLE_H = 56
    ROW_H = 28
    LABEL_H = 34
    COLS = 3

    W = PAD + COLS * (PW + PAD)
    H = TITLE_H + PAD + (ROW_H + PH1 + LABEL_H + PAD) + (ROW_H + PH2 + LABEL_H + PAD)
    canvas = Image.new("RGB", (W, H), (22, 20, 20))
    draw = ImageDraw.Draw(canvas)

    draw.text(
        (PAD, 16),
        f"Call 224 (M132 Scene) — puff his cigar #{p['variant']} (sal.action.idle-at-the-table.1, span [{p['actionSince']}..{p['actionUntil']}]) | {tier} tier",
        fill=(235, 228, 218),
        font=font_title,
    )

    # Row 1: Seat eyes 1:1 crop
    ry1 = TITLE_H + PAD
    draw.text(
        (PAD, ry1 + 2),
        "Row 1: Player seat ('eyes') 1:1 native crop (680x480) — real body clip motion (chest/shoulders rise & settle)",
        fill=(245, 224, 180),
        font=font_row,
    )
    y1 = ry1 + ROW_H
    for c_idx, fr in enumerate(p["frames"]):
        x = PAD + c_idx * (PW + PAD)
        im = Image.open(fr["seatFile"]).convert("RGB").crop(SEAT_CROP)
        canvas.paste(im, (x, y1))
        draw.rectangle([x, y1, x + PW - 1, y1 + PH1 - 1], outline=(70, 65, 62), width=1)
        lbl = f"{fr['slot'].upper()} | tick {fr['tick']} | {fr['action']} #{fr['variant']} | draws {fr['draws']}"
        draw.text((x + 4, y1 + PH1 + 6), lbl, fill=(220, 214, 205), font=font_label)

    # Row 2: Close-up face + cigar + ember
    ry2 = y1 + PH1 + LABEL_H + PAD
    draw.text(
        (PAD, ry2 + 2),
        "Row 2: Close-up face & cigar 1:1 native crop (680x420) — face puff shape (mouthPucker / cheekSquint) + glowing red ember",
        fill=(245, 224, 180),
        font=font_row,
    )
    y2 = ry2 + ROW_H
    for c_idx, fr in enumerate(p["frames"]):
        x = PAD + c_idx * (PW + PAD)
        im = Image.open(fr["closeFile"]).convert("RGB").crop(CLOSE_CROP)
        canvas.paste(im, (x, y2))
        draw.rectangle([x, y2, x + PW - 1, y2 + PH2 - 1], outline=(70, 65, 62), width=1)
        lbl = f"{fr['slot'].upper()} (close-up) | tick {fr['tick']} | {tier} tier"
        draw.text((x + 4, y2 + PH2 + 6), lbl, fill=(220, 214, 205), font=font_label)

    out = OUT_DIR / f"call224_puff_strip_{tier}.jpg"
    canvas.save(out, quality=92)
    print(f"Wrote {out} ({out.stat().st_size} bytes, {W}x{H})")


film_m = json.loads(Path("out/work/call224_scene/film/manifest.json").read_text())
rough_m = json.loads(Path("out/work/call224_scene/rough/manifest.json").read_text())
make_draw_sheet(film_m, rough_m)
make_puff_sheet("film", film_m)
make_puff_sheet("rough", rough_m)
