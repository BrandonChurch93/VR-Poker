#!/usr/bin/env python3
"""Call 215 pt 4 & pt 5 (M129) comparison sheet composer.

Produces three clean, labeled comparison sheets under pipeline/look/bench/call215_light/:
  - call215_light_film.jpg          (film tier: rest, Sal+props crop, lamp.knock far, maxSwing)
  - call215_light_rough.jpg         (rough tier: same layout)
  - call215_light_lampout_smoke.jpg (Call 215 pt 5: Lamp out + Smoke's 72 deg beam beside L3 48 deg vs L4a 38 deg pools)
"""

import json
import pathlib
from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[4]
WORK = ROOT / "out/work/call215_light"
REFS = ROOT / "out/work/call215_refs"
OUT = ROOT / "pipeline/look/bench/call215_light"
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
F_LBL = get_font(17)
F_SMALL = get_mono(13)

BG = (18, 18, 22)
BAR = (28, 30, 38)
TXT = (242, 242, 246)
SUB = (185, 192, 208)
ACC = (255, 214, 120)

TRIALS = [
    ("L3", "L3 (main): 48 deg, soft 0.12, 9.55 cd"),
    ("L4a", "L4a: 38 deg, soft 0.22, 9.55 cd"),
    ("L4b", "L4b: 36 deg, soft 0.30, 3.82 cd (0.4x)"),
    ("L4c", "L4c: 38 deg, soft 0.22, 19.10 cd (2.0x)"),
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


def build_tier_sheet(tier, metrics):
    v1 = load_img(REFS / "V1.png")
    shots = {}
    for pose in ["rest", "knock_sal", "max_donnie"]:
        for tr, _ in TRIALS:
            shots[(pose, tr)] = load_img(WORK / f"{pose}.{tr}.{tier}.png")

    PAD = 14
    COLS = 5
    TW = 520
    TH = 293
    CROP_H = 340
    SWING_W = 654
    SWING_H = 368

    W = PAD + COLS * (TW + PAD)
    HEADER_H = 96
    R1_H = 48 + TH
    R2_H = 48 + CROP_H
    R3_H = 48 + SWING_H
    R4_H = 48 + SWING_H
    H = HEADER_H + R1_H + R2_H + R3_H + R4_H + 5 * PAD + 20

    canvas = Image.new("RGB", (W, H), BG)
    dr = ImageDraw.Draw(canvas)

    dr.rectangle([0, 0, W, HEADER_H], fill=(24, 26, 34))
    dr.text(
        (PAD, 10),
        f"CALL 215 pt 4 (M129) — {tier.upper()} TIER — FIXED 36e13bb4 TABLE & PROPS — L3 vs L4a / L4b / L4c beside V1",
        fill=ACC,
        font=F_TITLE,
    )
    dr.text(
        (PAD, 46),
        f"Sal: cfda21a5 (479fa27c D3 body + b1867823 E1 head) | Table & Props: 36e13bb4 table.{tier}.glb + table_props.{tier}.glb | wide=2.8, bounce=1.4, fill=1.5 UNCHANGED.",
        fill=TXT,
        font=F_SUB,
    )
    dr.text(
        (PAD, 70),
        "Consistent measure: median sRGB -> CIE L* / C* / h (D65) of that median colour. Bench trial only — config/look.json untouched.",
        fill=SUB,
        font=F_SMALL,
    )

    m_v1 = metrics["V1"]
    m_rest = metrics["tiers"][tier]["rest"]
    m_knock = metrics["tiers"][tier]["knock_sal"]
    m_max = metrics["tiers"][tier]["max_donnie"]

    # Row 1: Seated at rest (full 16:9 seat)
    y = HEADER_H + PAD
    x = PAD
    sub_v1 = f"jkt {m_v1['jacket_upper']['L']}/{m_v1['jacket_mid']['L']}/{m_v1['jacket_lower']['L']} | felt {m_v1['felt_mid']['L']} | rail {m_v1['rail_R']['L']} | bills {m_v1['prop_stack_bills']['L']}"
    paste_labeled(canvas, dr, fit_tile(v1, TW, TH), x, y, "V1 (Approved Reference)", sub_v1, accent=True)
    x += TW + PAD
    for tr, lbl in TRIALS:
        m = m_rest[tr]
        sub = f"jkt {m['jacket_upper']['L']}/{m['jacket_mid']['L']}/{m['jacket_lower']['L']} | felt {m['felt_mid']['L']} | rail {m['rail_R']['L']} | bills {m['prop_stack_bills']['L']}"
        paste_labeled(canvas, dr, fit_tile(shots[("rest", tr)], TW, TH), x, y, lbl, sub, accent=(tr == "L4b"))
        x += TW + PAD

    # Row 2: Tabletop props + Sal torso/hands crop at rest
    y += R1_H + PAD
    x = PAD
    sub_v1_c = f"hands {m_v1['hand_L']['L']}/{m_v1['hand_R']['L']} | liq {m_v1['prop_whiskey_liq']['L']} | cards {m_v1['prop_cards_back']['L']} | dice {m_v1['prop_dice']['L']}"
    paste_labeled(canvas, dr, crop_norm(v1, 0.24, 0.44, 0.78, 0.99, TW, CROP_H), x, y, "V1 — Hands + tabletop props", sub_v1_c, accent=True)
    x += TW + PAD
    for tr, _ in TRIALS:
        m = m_rest[tr]
        sub = f"hands {m['hand_L']['L']}/{m['hand_R']['L']} | liq {m['prop_whiskey_liq']['L']} | cards {m['prop_cards_back']['L']} | dice {m['prop_dice']['L']}"
        paste_labeled(
            canvas, dr,
            crop_norm(shots[("rest", tr)], 0.24, 0.44, 0.78, 0.99, TW, CROP_H),
            x, y, f"{tr} — Hands + tabletop props (rest)", sub, accent=(tr == "L4b")
        )
        x += TW + PAD

    # Row 3: lamp.knock far toward Sal (-8.82 deg) — Sal jaw/chest + table pool + props
    y += R2_H + PAD
    x = PAD
    for tr, _ in TRIALS:
        mk = m_knock[tr]
        mr = m_rest[tr]
        sub = f"chin {mr['chin']['L']}->{mk['chin']['L']} | jkt_mid {mr['jacket_mid']['L']}->{mk['jacket_mid']['L']} | felt {mr['felt_mid']['L']}->{mk['felt_mid']['L']} | bills {mk['prop_stack_bills']['L']}"
        paste_labeled(
            canvas, dr,
            crop_norm(shots[("knock_sal", tr)], 0.24, 0.24, 0.76, 0.96, SWING_W, SWING_H),
            x, y, f"{tr} — lamp.knock far (-8.82 deg toward Sal)", sub, accent=(tr == "L4b")
        )
        x += SWING_W + PAD

    # Row 4: maxSwing (+0.600 rad = +34.38 deg toward Donnie)
    y += R3_H + PAD
    x = PAD
    for tr, _ in TRIALS:
        mm = m_max[tr]
        mr = m_rest[tr]
        sub = f"Donnie dome {mr['donnie_dome']['L']}->{mm['donnie_dome']['L']} (C* {mm['donnie_dome']['C']}) | felt_whole {mm['felt_whole']['L']} | felt_mid {mm['felt_mid']['L']}"
        paste_labeled(
            canvas, dr,
            crop_norm(shots[("max_donnie", tr)], 0.48, 0.08, 1.00, 0.80, SWING_W, SWING_H),
            x, y, f"{tr} — maxSwing (+0.60 rad toward Donnie)", sub, accent=(tr == "L4b")
        )
        x += SWING_W + PAD

    out_path = OUT / f"call215_light_{tier}.jpg"
    canvas.save(out_path, "JPEG", quality=92)
    print(f"Wrote {out_path} ({canvas.size[0]}x{canvas.size[1]}, {out_path.stat().st_size // 1024} KB)")


def build_lampout_smoke_sheet(metrics):
    off_film = load_img(WORK / "lamp_out.film.png")
    off_rough = load_img(WORK / "lamp_out.rough.png")
    sw_l3 = load_img(WORK / "smoke_wide.L3.film.png")
    sw_l4a = load_img(WORK / "smoke_wide.L4a.film.png")
    sb_l3 = load_img(WORK / "smoke_boost.L3.film.png")
    sb_l4a = load_img(WORK / "smoke_boost.L4a.film.png")

    PAD = 14
    W = 2460
    HEADER_H = 96

    # Row 1: 3 panels (lamp_out film full, Sal+ember crop, lamp_out rough full)
    R1_W = (W - 4 * PAD) // 3  # 801
    R1_H_IMG = int(R1_W * 9 / 16)  # 450

    # Row 2 & Row 3: 2 wide panels each (L3 48 deg vs L4a 38 deg)
    R2_W = (W - 3 * PAD) // 2  # 1209
    R2_H_IMG = int(R2_W * 9 / 16)  # 680

    H = HEADER_H + (48 + R1_H_IMG) + (48 + R2_H_IMG) + (48 + R2_H_IMG) + 4 * PAD + 20
    canvas = Image.new("RGB", (W, H), BG)
    dr = ImageDraw.Draw(canvas)

    dr.rectangle([0, 0, W, HEADER_H], fill=(24, 26, 34))
    dr.text(
        (PAD, 10),
        "CALL 215 pt 5 (M129) — LAMP OUT & SMOKE BEAM (72 deg / 0.55) BESIDE LIVE POOL (L3 48 deg vs L4a 38 deg)",
        fill=ACC,
        font=F_TITLE,
    )
    dr.text(
        (PAD, 46),
        "Sal: cfda21a5 (479fa27c body + b1867823 head) | Table & Props: FIXED 36e13bb4. Smoke reads angleDegrees=72 / softness=0.55 (src/world/smoke.ts:149).",
        fill=TXT,
        font=F_SUB,
    )
    dr.text(
        (PAD, 70),
        "Row 1: Overhead lamp OFF (neon + fill + cigar ember only). Row 2: Live smoke density (0.03). Row 3: DIAGNOSTIC 5x smoke density to reveal 72 deg beam boundary.",
        fill=SUB,
        font=F_SMALL,
    )

    m_off_f = metrics["tiers"]["film"].get("lamp_out", {})
    m_off_r = metrics["tiers"]["rough"].get("lamp_out", {})

    # Row 1: Lamp out
    y = HEADER_H + PAD
    x = PAD
    sub_f = f"dome {m_off_f['dome']['L']} | felt_mid {m_off_f['felt_mid']['L']} | bills {m_off_f['prop_stack_bills']['L']} | rail {m_off_f['rail_R']['L']} (neon + fill)"
    paste_labeled(canvas, dr, fit_tile(off_film, R1_W, R1_H_IMG), x, y, "LAMP OUT — Film tier (full seat)", sub_f, accent=True)
    x += R1_W + PAD
    sub_emb = "Sal head, cigar ember glow, chest & upper props under neon + fill"
    paste_labeled(canvas, dr, crop_norm(off_film, 0.36, 0.25, 0.64, 0.68, R1_W, R1_H_IMG), x, y, "LAMP OUT — Sal & cigar ember crop (film)", sub_emb, accent=True)
    x += R1_W + PAD
    sub_r = f"dome {m_off_r['dome']['L']} | felt_mid {m_off_r['felt_mid']['L']} | bills {m_off_r['prop_stack_bills']['L']} | rail {m_off_r['rail_R']['L']} (parity)"
    paste_labeled(canvas, dr, fit_tile(off_rough, R1_W, R1_H_IMG), x, y, "LAMP OUT — Rough tier (full seat)", sub_r)

    # Row 2: Smoke beam beside live pool (live density 0.03)
    y += 48 + R1_H_IMG + PAD
    x = PAD
    paste_labeled(
        canvas, dr, fit_tile(sw_l3, R2_W, R2_H_IMG), x, y,
        "SMOKE BEAM (72 deg / 0.55) beside L3 live pool (48 deg / 0.12) — LIVE density 0.03",
        "Player seat (room.v1) showing shade (y=1.61), smoke sheets (y=1.38..1.56), Sal, and table pool (y=0.74)",
    )
    x += R2_W + PAD
    paste_labeled(
        canvas, dr, fit_tile(sw_l4a, R2_W, R2_H_IMG), x, y,
        "SMOKE BEAM (72 deg / 0.55) beside L4a live pool (38 deg / 0.22) — LIVE density 0.03",
        "Smoke stays on angleDegrees=72 / softness=0.55; live pool tightens off Sal's chest onto table",
        accent=True,
    )

    # Row 3: Diagnostic 5x smoke density
    y += 48 + R2_H_IMG + PAD
    x = PAD
    paste_labeled(
        canvas, dr, fit_tile(sb_l3, R2_W, R2_H_IMG), x, y,
        "DIAGNOSTIC 5x SMOKE (72 deg / 0.55) beside L3 live pool (48 deg / 0.12)",
        "5x sheet density / 2.5x thread opacity (bench diagnostic only) — reveals wide 72 deg smoke cone under shade",
    )
    x += R2_W + PAD
    paste_labeled(
        canvas, dr, fit_tile(sb_l4a, R2_W, R2_H_IMG), x, y,
        "DIAGNOSTIC 5x SMOKE (72 deg / 0.55) beside L4a live pool (38 deg / 0.22)",
        "Notice 72 deg smoke hangs softly under the shade rim (y=1.38..1.56), well above the 38 deg pool cutoff on Sal",
        accent=True,
    )

    out_path = OUT / "call215_light_lampout_smoke.jpg"
    canvas.save(out_path, "JPEG", quality=92)
    print(f"Wrote {out_path} ({canvas.size[0]}x{canvas.size[1]}, {out_path.stat().st_size // 1024} KB)")


def build_bracket_sheet(metrics):
    """Call 220 pt 6 (M132) V1-bracketing sheet (film tier): stands on BOTH sides of V1's felt & rail."""
    v1 = load_img(REFS / "V1.png")
    bracket_trials = [
        ("L4a", "L4a: spot 1.00x (9.55 cd), wide/bnc held"),
        ("L4b", "L4b: spot 0.40x (3.82 cd), wide/bnc held"),
        ("L4d", "L4d: spot 0.20x (1.91 cd), wide/bnc held"),
        ("L4e", "L4e: spot 0.10x (0.96 cd), wide/bnc held"),
        ("L4f", "L4f: spot 0.04x (0.38 cd), wide/bnc held"),
        ("L4g", "L4g: GROUP 0.35x (spot 3.34, wide 0.98)"),
        ("L4h", "L4h: GROUP 0.25x (spot 2.39, wide 0.70)"),
    ]
    m_v1 = metrics["V1"]
    m_rest = metrics["tiers"]["film"]["rest"]

    PAD = 14
    COLS = 4
    TW = 620
    TH = 349
    CROP_H = 349
    W = PAD + COLS * (TW + PAD)
    HEADER_H = 96
    ROW_H = 48 + TH
    H = HEADER_H + 4 * ROW_H + 5 * PAD + 20

    canvas = Image.new("RGB", (W, H), BG)
    dr = ImageDraw.Draw(canvas)

    dr.rectangle([0, 0, W, HEADER_H], fill=(24, 26, 34))
    dr.text(
        (PAD, 10),
        "CALL 220 pt 6 (M132) — FILM TIER — V1 FELT & RAIL BRACKET (SPOT-ONLY vs LAMP-GROUP SWEEP)",
        fill=ACC,
        font=F_TITLE,
    )
    dr.text(
        (PAD, 46),
        "Spot-only sweep (L4a..L4f, wide=2.8/bounce=1.4 held) brackets felt_mid (55.8/52.8 vs V1 53.0) but hits rail_R floor at 37.7 (vs V1 27.8).",
        fill=TXT,
        font=F_SUB,
    )
    dr.text(
        (PAD, 70),
        "Lamp-group sweep (L4g 0.35x -> L4h 0.25x) brackets rail_R (30.4/24.2 vs V1 27.8) and felt_near_R (43.9/35.5 vs V1 43.6), while darkening Sal's head.",
        fill=SUB,
        font=F_SMALL,
    )

    items = [("V1", "V1 (Approved Reference)", v1, m_v1, True)]
    for tr, lbl in bracket_trials:
        im = load_img(WORK / f"rest.{tr}.film.png")
        items.append((tr, lbl, im, m_rest[tr], tr in ("L4e", "L4f", "L4g", "L4h")))

    # Rows 1-2: Full seat (8 tiles = 2 rows x 4 cols)
    y = HEADER_H + PAD
    for row_idx in range(2):
        x = PAD
        for col_idx in range(4):
            tr, lbl, im, m, acc = items[row_idx * 4 + col_idx]
            sub = f"felt {m['felt_mid']['L']} (wh {m['felt_whole']['L']}) | rail {m['rail_R']['L']} | bills {m['prop_stack_bills']['L']} | dome {m['dome']['L']}"
            paste_labeled(canvas, dr, fit_tile(im, TW, TH), x, y, lbl, sub, accent=acc)
            x += TW + PAD
        y += ROW_H + PAD

    # Rows 3-4: Tabletop felt + rail + props crop (8 tiles = 2 rows x 4 cols)
    for row_idx in range(2):
        x = PAD
        for col_idx in range(4):
            tr, lbl, im, m, acc = items[row_idx * 4 + col_idx]
            sub = f"felt_nR {m['felt_near_R']['L']} | rail {m['rail_R']['L']} | hands {m['hand_L']['L']}/{m['hand_R']['L']} | cards {m['prop_cards_back']['L']}"
            paste_labeled(
                canvas, dr,
                crop_norm(im, 0.24, 0.50, 0.84, 1.00, TW, CROP_H),
                x, y, f"{tr} — Tabletop felt/rail/props crop", sub, accent=acc
            )
            x += TW + PAD
        y += ROW_H + PAD

    out_path = OUT / "call215_light_bracket.jpg"
    canvas.save(out_path, "JPEG", quality=92)
    print(f"Wrote {out_path} ({canvas.size[0]}x{canvas.size[1]}, {out_path.stat().st_size // 1024} KB)")


def main():
    metrics = json.loads((WORK / "metrics.json").read_text())
    for tier in ["film", "rough"]:
        if tier in metrics["tiers"]:
            build_tier_sheet(tier, metrics)
    build_lampout_smoke_sheet(metrics)
    if "L4h" in metrics["tiers"].get("film", {}).get("rest", {}):
        build_bracket_sheet(metrics)


if __name__ == "__main__":
    main()
