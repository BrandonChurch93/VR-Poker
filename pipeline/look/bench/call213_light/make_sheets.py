#!/usr/bin/env python3
"""Call 213 + Call 214 (M127 + M128) comparison sheet composer.

Produces two clean, labeled comparison sheets under pipeline/look/bench/call213_light/:
  - call213_light_film.jpg   (film tier)
  - call213_light_rough.jpg  (rough tier)

Layout (per tier):
  Header band: title, git/asset provenance, consistent measure note (median sRGB -> L*/C*/h)
  Row 1 (Seated at rest — full seat): V1 | L3 (main) | L4a (38°/0.22/9.55cd) | L4b (36°/0.30/3.82cd) | L4c (38°/0.22/19.10cd)
  Row 2 (Sal torso + hands + felt pool crops at rest): V1 | L3 | L4a | L4b | L4c
  Row 3 (lamp.knock far toward Sal -8.82° — Sal jaw/chest + felt pool): L3 | L4a | L4b | L4c  +  Donnie maxSwing +0.6 rad (+34.38°) zoom strip
  Row 4 (maxSwing +0.6 rad toward Donnie — full seat): L3 | L4a | L4b | L4c  +  Key median-L* readout panel
"""

import json
import pathlib
from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[4]
WORK = ROOT / "out/work/call213_light"
REFS = ROOT / "out/work/call213_refs"
OUT = ROOT / "pipeline/look/bench/call213_light"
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
F_SMALL = get_mono(14)

BG = (18, 18, 22)
BAR = (28, 30, 38)
TXT = (242, 242, 246)
SUB = (185, 192, 208)
ACC = (255, 214, 120)

TRIALS = [
    ("L3", "L3 (main): 48°, soft 0.12, 9.55 cd"),
    ("L4a", "L4a: 38°, soft 0.22, 9.55 cd"),
    ("L4b", "L4b: 36°, soft 0.30, 3.82 cd (0.4x)"),
    ("L4c", "L4c: 38°, soft 0.22, 19.10 cd (2.0x)"),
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
    bar_h = 46 if sub else 28
    dr.rectangle([x, y, x + w, y + bar_h], fill=BAR)
    dr.text((x + 8, y + 5), title, fill=ACC if accent else TXT, font=F_LBL)
    if sub:
        dr.text((x + 8, y + 25), sub, fill=SUB, font=F_SMALL)
    canvas.paste(im, (x, y + bar_h))
    dr.rectangle([x, y, x + w - 1, y + bar_h + h - 1], outline=(62, 66, 78), width=1)
    return bar_h + h


def build_sheet(tier, metrics):
    v1 = load_img(REFS / "V1.png")
    shots = {}
    for pose in ["rest", "knock_sal", "max_donnie"]:
        for tr, _ in TRIALS:
            shots[(pose, tr)] = load_img(WORK / f"{pose}.{tr}.{tier}.png")

    PAD = 14
    COLS = 5
    TW = 520
    TH = 293  # 16:9
    CROP_H = 340
    SWING_W = 654
    SWING_H = 368

    W = PAD + COLS * (TW + PAD)
    HEADER_H = 92
    R1_H = 46 + TH
    R2_H = 46 + CROP_H
    R3_H = 46 + SWING_H
    R4_H = 46 + SWING_H
    H = HEADER_H + R1_H + R2_H + R3_H + R4_H + 5 * PAD + 20

    canvas = Image.new("RGB", (W, H), BG)
    dr = ImageDraw.Draw(canvas)

    # Header
    dr.rectangle([0, 0, W, HEADER_H], fill=(24, 26, 34))
    dr.text(
        (PAD, 12),
        f"CALL 213 + 214 (M127 LIGHT + M128 TABLE) — {tier.upper()} TIER — L3 (main) vs L4a / L4b / L4c beside V1",
        fill=ACC,
        font=F_TITLE,
    )
    dr.text(
        (PAD, 48),
        "Built Sal (head b1867823 + body 479fa27c) + built table.film.glb (6398cf85). wide=2.8, bounce=1.4, fill=1.5 UNCHANGED (Call 211 heads held).",
        fill=TXT,
        font=F_SUB,
    )
    dr.text(
        (PAD, 70),
        "Consistent measure: median sRGB -> CIE L* / C* / h of that median colour (M127 pt 5). Nothing on this sheet joins main before manager review.",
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
    sub_v1 = f"jkt {m_v1['jacket_upper']['L']}/{m_v1['jacket_mid']['L']}/{m_v1['jacket_lower']['L']} | felt {m_v1['felt_mid']['L']} | rail {m_v1['rail_R']['L']}"
    paste_labeled(canvas, dr, fit_tile(v1, TW, TH), x, y, "V1 (Approved Reference)", sub_v1, accent=True)
    x += TW + PAD
    for tr, lbl in TRIALS:
        m = m_rest[tr]
        sub = f"jkt {m['jacket_upper']['L']}/{m['jacket_mid']['L']}/{m['jacket_lower']['L']} | felt {m['felt_mid']['L']} | rail {m['rail_R']['L']}"
        paste_labeled(canvas, dr, fit_tile(shots[("rest", tr)], TW, TH), x, y, lbl, sub, accent=(tr == "L4a"))
        x += TW + PAD

    # Row 2: Sal torso + hands + tie + collar + upper felt crop at rest
    y += R1_H + PAD
    x = PAD
    sub_v1_c = f"tie {m_v1['tie_blade']['L']} | collar {m_v1['collar_leaf']['L']} | hands {m_v1['hand_L']['L']}/{m_v1['hand_R']['L']}"
    paste_labeled(canvas, dr, crop_norm(v1, 0.34, 0.25, 0.66, 0.72, TW, CROP_H), x, y, "V1 — Sal + hands crop", sub_v1_c, accent=True)
    x += TW + PAD
    for tr, _ in TRIALS:
        m = m_rest[tr]
        sub = f"tie {m['tie_blade']['L']} | collar {m['collar_leaf']['L']} | hands {m['hand_L']['L']}/{m['hand_R']['L']}"
        paste_labeled(
            canvas, dr,
            crop_norm(shots[("rest", tr)], 0.34, 0.25, 0.66, 0.72, TW, CROP_H),
            x, y, f"{tr} — Sal + hands crop (rest)", sub, accent=(tr == "L4a")
        )
        x += TW + PAD

    # Row 3: lamp.knock far toward Sal (-8.82 deg) — Sal jaw/chest + table pool (4 columns)
    y += R2_H + PAD
    x = PAD
    for tr, _ in TRIALS:
        mk = m_knock[tr]
        mr = m_rest[tr]
        sub = f"chin {mr['chin']['L']}->{mk['chin']['L']} | jkt_mid {mr['jacket_mid']['L']}->{mk['jacket_mid']['L']} | felt_mid {mr['felt_mid']['L']}->{mk['felt_mid']['L']}"
        # Show Sal + table center crop (wide enough to see chin, chest, hands, and shifted felt pool)
        paste_labeled(
            canvas, dr,
            crop_norm(shots[("knock_sal", tr)], 0.24, 0.24, 0.76, 0.96, SWING_W, SWING_H),
            x, y, f"{tr} — lamp.knock far (-8.82° toward Sal)", sub, accent=(tr == "L4a")
        )
        x += SWING_W + PAD

    # Row 4: maxSwing (+0.600 rad = +34.38 deg toward Donnie) — M127 pt 6 hand-push stop (4 columns)
    y += R3_H + PAD
    x = PAD
    for tr, _ in TRIALS:
        mm = m_max[tr]
        mr = m_rest[tr]
        sub = f"Donnie dome {mr['donnie_dome']['L']}->{mm['donnie_dome']['L']} (C* {mm['donnie_dome']['C']}) | felt_whole {mm['felt_whole']['L']}"
        # Right half of seat focusing on Donnie's head + table
        paste_labeled(
            canvas, dr,
            crop_norm(shots[("max_donnie", tr)], 0.48, 0.08, 1.00, 0.80, SWING_W, SWING_H),
            x, y, f"{tr} — maxSwing (+0.60 rad toward Donnie)", sub, accent=(tr == "L4a")
        )
        x += SWING_W + PAD

    out_path = OUT / f"call213_light_{tier}.jpg"
    canvas.save(out_path, "JPEG", quality=92)
    print(f"Wrote {out_path} ({canvas.size[0]}x{canvas.size[1]}, {out_path.stat().st_size // 1024} KB)")


def main():
    metrics = json.loads((WORK / "metrics.json").read_text())
    for tier in ["film", "rough"]:
        if tier in metrics["tiers"]:
            build_sheet(tier, metrics)


if __name__ == "__main__":
    main()
