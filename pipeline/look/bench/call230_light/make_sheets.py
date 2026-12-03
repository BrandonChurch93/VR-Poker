#!/usr/bin/env python3
"""Call 230 (M137) — Trial L5 comparison sheet composer.

Produces three clean, labeled comparison sheets under pipeline/look/bench/call230_light/:
  1. call230_light_film.jpg   — Film tier rest bracket: V1 + L4g + L5a / L5b / L5c / L5d (full, Sal head/torso crop, tabletop crop)
  2. call230_light_rough.jpg  — Rough tier rest bracket: exact same layout for tier parity
  3. call230_light_states.jpg — Swung & lamp-out states (film & rough): knock_sal, max_donnie, lamp_out (Sal+ember crop)
"""

import json
import pathlib
from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[4]
WORK = ROOT / "out/work/call230_light"
REFS = ROOT / "out/work/call230_refs"
OUT = ROOT / "pipeline/look/bench/call230_light"
OUT.mkdir(parents=True, exist_ok=True)


def get_font(size):
    for p in [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
    ]:
        if pathlib.Path(p).exists():
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def get_mono(size):
    for p in [
        "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationMono-Regular.ttf",
    ]:
        if pathlib.Path(p).exists():
            return ImageFont.truetype(p, size)
    return get_font(size)


F_TITLE = get_font(28)
F_SUB = get_font(18)
F_LBL = get_font(16)
F_SMALL = get_mono(13)

BG = (18, 18, 22)
BAR = (28, 30, 38)
TXT = (242, 242, 246)
SUB = (185, 192, 208)
ACC = (255, 214, 120)

TRIALS = [
    ("L4g", "L4g (baseline): grp 0.35x, wide 0.98"),
    ("L5a", "L5a (low): wide=0, 3x men 1.8"),
    ("L5b", "L5b (low-mid): wide=0, 3x men 3.0"),
    ("L5c", "L5c (center): wide=0, 3x men 4.4"),
    ("L5d", "L5d (high): wide=0, 3x men 6.0"),
]


def load_img(path):
    return Image.open(path).convert("RGB")


def fit_tile(im, w, h):
    return im.resize((w, h), Image.Resampling.LANCZOS)


def crop_norm(im, x0, y0, x1, y1, w, h):
    W, H = im.size
    box = (int(x0 * W), int(y0 * H), int(x1 * W), int(y1 * H))
    return im.crop(box).resize((w, h), Image.Resampling.LANCZOS)


def paste_labeled(canvas, dr, im, x, y, title, sub="", accent=False):
    w, h = im.size
    bar_h = 48 if sub else 28
    dr.rectangle([x, y, x + w, y + bar_h], fill=BAR)
    dr.text((x + 8, y + 5), title, fill=ACC if accent else TXT, font=F_LBL)
    if sub:
        dr.text((x + 8, y + 27), sub, fill=SUB, font=F_SMALL)
    canvas.paste(im, (x, y + bar_h))
    dr.rectangle([x, y, x + w - 1, y + bar_h + h - 1], outline=(62, 66, 78), width=1)
    return bar_h + h


def build_rest_sheet(tier, metrics):
    v1 = load_img(REFS / "V1.png")
    shots = {tr: load_img(WORK / f"rest.{tr}.{tier}.png") for tr, _ in TRIALS}

    PAD = 12
    COLS = 6
    TW = 460
    TH = 259
    HEAD_H = 340
    TAB_H = 290

    W = PAD + COLS * (TW + PAD)
    HEADER_H = 96
    R1_H = 48 + TH
    R2_H = 48 + HEAD_H
    R3_H = 48 + TAB_H
    H = HEADER_H + R1_H + R2_H + R3_H + 4 * PAD + 16

    canvas = Image.new("RGB", (W, H), BG)
    dr = ImageDraw.Draw(canvas)

    dr.rectangle([0, 0, W, HEADER_H], fill=(24, 26, 34))
    dr.text(
        (PAD, 10),
        f"CALL 230 (M137) — TRIAL L5 ({tier.upper()} TIER) — MEN'S LIGHT KEPT OFF TABLE (3x TIGHT 25 deg NON-SHADOW SPOTS)",
        fill=ACC,
        font=F_TITLE,
    )
    dr.text(
        (PAD, 46),
        f"Mounted: table/props 36e13bb4 ({tier}) + Sal cfda21a5 (479fa27c body + b1867823 head). L5 table lock: spot 38 deg/0.22 0.43x (4.11 cd), wide=0, bounce=0.49.",
        fill=TXT,
        font=F_SUB,
    )
    dr.text(
        (PAD, 70),
        "Consistent measure: median sRGB -> CIE L* (D65). Men spots (25 deg, pen 0.20, decay 0, no shadow) bracket V1 on both sides with 0.0 L* spill onto felt, rail, or bills.",
        fill=SUB,
        font=F_SMALL,
    )

    m_v1 = metrics["V1"]
    m_rest = metrics["tiers"][tier]["rest"]

    items = [("V1", "V1 (Approved Reference)", v1, m_v1, True)]
    for tr, lbl in TRIALS:
        items.append((tr, lbl, shots[tr], m_rest[tr], tr == "L5c"))

    # Row 1: Full seat at rest
    y = HEADER_H + PAD
    x = PAD
    for tr, lbl, im, m, acc in items:
        sub = f"dome {m['dome']['L']} | vnc {m['vince_dome']['L']} | don {m['donnie_dome']['L']} | felt {m['felt_mid']['L']} | rail {m['rail_R']['L']}"
        paste_labeled(canvas, dr, fit_tile(im, TW, TH), x, y, lbl, sub, accent=acc)
        x += TW + PAD

    # Row 2: Sal head + shirt + jacket crop
    y += R1_H + PAD
    x = PAD
    for tr, _, im, m, acc in items:
        sub = f"chk {m['cheek_L']['L']}/{m['cheek_R']['L']} | shrt {m['shirt_front']['L']} | jkt {m['jacket_upper']['L']}/{m['jacket_mid']['L']}"
        paste_labeled(
            canvas, dr,
            crop_norm(im, 0.34, 0.22, 0.66, 0.64, TW, HEAD_H),
            x, y, f"{tr} — Sal head & upper torso (rest)", sub, accent=acc,
        )
        x += TW + PAD

    # Row 3: Tabletop felt + rail + props crop (proving zero spill)
    y += R2_H + PAD
    x = PAD
    for tr, _, im, m, acc in items:
        sub = f"felt {m['felt_mid']['L']} | nR {m['felt_near_R']['L']} | rail {m['rail_R']['L']} | bills {m['prop_stack_bills']['L']}"
        paste_labeled(
            canvas, dr,
            crop_norm(im, 0.24, 0.56, 0.84, 1.00, TW, TAB_H),
            x, y, f"{tr} — Tabletop felt/rail/bills (rest)", sub, accent=acc,
        )
        x += TW + PAD

    out_path = OUT / f"call230_light_{tier}.jpg"
    canvas.save(out_path, "JPEG", quality=92)
    print(f"Wrote {out_path} ({canvas.size[0]}x{canvas.size[1]}, {out_path.stat().st_size // 1024} KB)")


def build_states_sheet(metrics):
    PAD = 12
    COLS = 5
    TW = 520
    TH = 293
    W = PAD + COLS * (TW + PAD)
    HEADER_H = 96

    # Row 1: knock_sal (film) — L4g, L5a, L5b, L5c, L5d
    # Row 2: max_donnie (film) — L4g, L5a, L5b, L5c, L5d
    # Row 3: rough swung parity — knock_sal L4g/L5a/L5c, max_donnie L4g/L5c
    # Row 4: lamp_out — 3 wide panels (film full, film Sal+ember crop, rough full)
    R1_H = 48 + TH
    R2_H = 48 + TH
    R3_H = 48 + TH
    R4_W = (W - 4 * PAD) // 3
    R4_IMG_H = int(R4_W * 9 / 16)
    R4_H = 48 + R4_IMG_H

    H = HEADER_H + R1_H + R2_H + R3_H + R4_H + 5 * PAD + 16
    canvas = Image.new("RGB", (W, H), BG)
    dr = ImageDraw.Draw(canvas)

    dr.rectangle([0, 0, W, HEADER_H], fill=(24, 26, 34))
    dr.text(
        (PAD, 10),
        "CALL 230 (M137) — TRIAL L5 SWUNG STATES (knock_sal, max_donnie) & LAMP OUT (FILM + ROUGH)",
        fill=ACC,
        font=F_TITLE,
    )
    dr.text(
        (PAD, 46),
        "Men spots sit at lamp.position (move with bulb), aim at each man's seat, have no shadow, and turn off cleanly with lampLevel=0.",
        fill=TXT,
        font=F_SUB,
    )
    dr.text(
        (PAD, 70),
        "Row 1: knock_sal (film). Row 2: max_donnie (film). Row 3: Rough tier swung parity. Row 4: Lamp out (L5c, film + ember crop + rough).",
        fill=SUB,
        font=F_SMALL,
    )

    mf = metrics["tiers"]["film"]
    mr = metrics["tiers"]["rough"]

    # Row 1: knock_sal film
    y = HEADER_H + PAD
    x = PAD
    for tr, _ in TRIALS:
        im = load_img(WORK / f"knock_sal.{tr}.film.png")
        m = mf["knock_sal"][tr]
        sub = f"chin {m['chin']['L']} | jktM {m['jacket_mid']['L']} | felt {m['felt_mid']['L']} | rail {m['rail_R']['L']} | bills {m['prop_stack_bills']['L']}"
        paste_labeled(
            canvas, dr,
            crop_norm(im, 0.22, 0.22, 0.78, 0.96, TW, TH),
            x, y, f"{tr} — knock_sal (-8.82 deg, film)", sub, accent=(tr == "L5c"),
        )
        x += TW + PAD

    # Row 2: max_donnie film
    y += R1_H + PAD
    x = PAD
    for tr, _ in TRIALS:
        im = load_img(WORK / f"max_donnie.{tr}.film.png")
        m = mf["max_donnie"][tr]
        sub = f"don {m['donnie_dome']['L']} | dome {m['dome']['L']} | felt {m['felt_mid']['L']} | nR {m['felt_near_R']['L']} | rail {m['rail_R']['L']}"
        paste_labeled(
            canvas, dr,
            fit_tile(im, TW, TH),
            x, y, f"{tr} — max_donnie (+34.38 deg, film)", sub, accent=(tr == "L5c"),
        )
        x += TW + PAD

    # Row 3: rough swung parity (5 representative tiles)
    y += R2_H + PAD
    x = PAD
    rough_swung = [
        ("knock_sal", "L4g", "L4g — knock_sal (rough)"),
        ("knock_sal", "L5c", "L5c — knock_sal (rough)"),
        ("knock_sal", "L5d", "L5d — knock_sal (rough)"),
        ("max_donnie", "L4g", "L4g — max_donnie (rough)"),
        ("max_donnie", "L5c", "L5c — max_donnie (rough)"),
    ]
    for pose, tr, title in rough_swung:
        im = load_img(WORK / f"{pose}.{tr}.rough.png")
        m = mr[pose][tr]
        if pose == "knock_sal":
            tile = crop_norm(im, 0.22, 0.22, 0.78, 0.96, TW, TH)
            sub = f"chin {m['chin']['L']} | jktM {m['jacket_mid']['L']} | felt {m['felt_mid']['L']} | rail {m['rail_R']['L']}"
        else:
            tile = fit_tile(im, TW, TH)
            sub = f"don {m['donnie_dome']['L']} | dome {m['dome']['L']} | felt {m['felt_mid']['L']} | rail {m['rail_R']['L']}"
        paste_labeled(canvas, dr, tile, x, y, title, sub, accent=(tr == "L5c"))
        x += TW + PAD

    # Row 4: lamp_out (film full, film Sal+ember crop, rough full)
    y += R3_H + PAD
    x = PAD
    off_f = load_img(WORK / "lamp_out.L5c.film.png")
    off_r = load_img(WORK / "lamp_out.L5c.rough.png")
    mof = mf["lamp_out"]
    mor = mr["lamp_out"]
    sub_f = f"dome {mof['dome']['L']} | felt {mof['felt_mid']['L']} | rail {mof['rail_R']['L']} | bills {mof['prop_stack_bills']['L']} | men=0.000"
    paste_labeled(canvas, dr, fit_tile(off_f, R4_W, R4_IMG_H), x, y, "L5c LAMP OUT — Film tier (full seat)", sub_f, accent=True)
    x += R4_W + PAD
    paste_labeled(
        canvas, dr,
        crop_norm(off_f, 0.36, 0.25, 0.64, 0.68, R4_W, R4_IMG_H),
        x, y, "L5c LAMP OUT — Sal & cigar ember crop (film)",
        "All 3 men spots OFF (0.000); neon + fill + cigar ember only", accent=True,
    )
    x += R4_W + PAD
    sub_r = f"dome {mor['dome']['L']} | felt {mor['felt_mid']['L']} | rail {mor['rail_R']['L']} | bills {mor['prop_stack_bills']['L']} | men=0.000"
    paste_labeled(canvas, dr, fit_tile(off_r, R4_W, R4_IMG_H), x, y, "L5c LAMP OUT — Rough tier (full seat)", sub_r)

    out_path = OUT / "call230_light_states.jpg"
    canvas.save(out_path, "JPEG", quality=92)
    print(f"Wrote {out_path} ({canvas.size[0]}x{canvas.size[1]}, {out_path.stat().st_size // 1024} KB)")


def main():
    metrics = json.loads((WORK / "metrics.json").read_text())
    build_rest_sheet("film", metrics)
    build_rest_sheet("rough", metrics)
    build_states_sheet(metrics)


if __name__ == "__main__":
    main()
