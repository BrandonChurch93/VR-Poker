#!/usr/bin/env python3
"""Call 234 (M141) Sal body comparison sheet & metrics generator.

Point 9 compliance: ZERO typed x0/x1/px arrays. Every outer sleeve end is found
directly from the image RGB pixels by a single stated chromatic rule, run
identically on V1, before_v1_rest.film.png, and v1_rest.film.png, and drawn
where found.

Outputs (written into pipeline/look/bench/call234_body/):
  - sheet_call234_body.png     V1 | Before (2fa83b3a) | After (Call 234) with
                               pixel-measured span marks + 2x round shoulder crops
  - sheet_call234_actions.png  3 actions from the player's seat: deal, bet pushed,
                               look at his cards
  - metrics.json               pixel-measured spans, gate checks, clearances,
                               determinism hashes, and Point 6 table-edge math
"""
import json
import os
import textwrap
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))

V1_PATH = os.path.join(ROOT, "references/approved/VR Poker - R4 V1 - 2720x1530.png")
BEFORE_PATH = os.path.join(HERE, "before_v1_rest.film.png")
AFTER_PATH = os.path.join(HERE, "v1_rest.film.png")
REC_FILM_PATH = os.path.join(ROOT, "out/work/sal/record.seated.film.json")
REC_ROUGH_PATH = os.path.join(ROOT, "out/work/sal/record.seated.rough.json")
SAME_PATH = os.path.join(ROOT, "out/work/sal/same.json")

ROWS = (700, 760, 820, 840)
RULE_TEXT = (
    "Pixel rule (identical on V1, Before, After): 5-row vertical mean RGB strip [y-2..y+2]. "
    "Left sleeve cloth vs warm brown background: (G-B)<=5.8, not((G-B)>=4.5 and (R-B)>=44), (R-G)>=12, R>=35, "
    "1D close r=3, first contiguous run >=14 px in [1010..1260]. "
    "Right sleeve cloth vs magenta curtain / grey beads: 15<=(R-G)<=53, (G-B)<=9.5, R>=38, "
    "1D close r=1, rightmost contiguous run >=18 px in [1530..1700]."
)


def close1d(mask: np.ndarray, radius: int) -> np.ndarray:
    n = len(mask)
    dil = np.array([mask[max(0, i - radius) : min(n, i + radius + 1)].any() for i in range(n)])
    return np.array([dil[max(0, i - radius) : min(n, i + radius + 1)].all() for i in range(n)])


def measure_row(img_rgb: np.ndarray, y: int, half_band: int = 2) -> dict:
    """Measure outer sleeve ends [x0, x1] at row y strictly from RGB pixels."""
    strip = img_rgb[y - half_band : y + half_band + 1, :, :].mean(axis=0)
    R, G, B = strip[:, 0], strip[:, 1], strip[:, 2]

    cloth_L = ((G - B) <= 5.8) & ~(((G - B) >= 4.5) & ((R - B) >= 44.0)) & ((R - G) >= 12.0) & (R >= 35.0)
    cloth_R = ((R - G) >= 15.0) & ((R - G) <= 53.0) & ((G - B) <= 9.5) & (R >= 38.0)

    cL = close1d(cloth_L, 3)
    cR = close1d(cloth_R, 1)

    x0 = -1
    run = 0
    for x in range(1010, 1260):
        if cL[x]:
            run += 1
            if run == 14:
                x0 = x - 13
                break
        else:
            run = 0

    x1 = -1
    run = 0
    for x in range(1700, 1530, -1):
        if cR[x]:
            run += 1
            if run == 18:
                x1 = x + 17
                break
        else:
            run = 0

    span = int(x1 - x0) if (x0 >= 0 and x1 >= 0) else -1
    return {"row": y, "x0": int(x0), "x1": int(x1), "spanPx": span}


def load_font(size: int):
    for path in (
        "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    ):
        if os.path.exists(path):
            return ImageFont.truetype(path, size)
    return ImageFont.load_default()


def draw_measured_panel(pil_img: Image.Image, meas: dict, crop_box: tuple) -> Image.Image:
    """Crop Sal from the 2720x1530 frame and draw pixel-measured span lines where found."""
    x_min, y_min, x_max, y_max = crop_box
    crop = pil_img.crop(crop_box).copy()
    draw = ImageDraw.Draw(crop)
    f_sm = load_font(15)
    colors = {
        700: (0, 235, 255),
        760: (90, 255, 120),
        820: (255, 220, 60),
        840: (255, 130, 60),
    }
    for y in ROWS:
        m = meas[y]
        col = colors[y]
        cy = y - y_min
        if m["x0"] >= 0 and m["x1"] >= 0:
            lx = m["x0"] - x_min
            rx = m["x1"] - x_min
            draw.line([(lx, cy), (rx, cy)], fill=col, width=2)
            for ex in (lx, rx):
                draw.line([(ex, cy - 8), (ex, cy + 8)], fill=col, width=2)
            label = f"y{y}: {m['spanPx']}px ({m['x0']}..{m['x1']})"
            tx = max(6, lx - 2)
            ty = cy - 19 if y in (700, 820) else cy + 5
            bbox = draw.textbbox((tx, ty), label, font=f_sm)
            draw.rectangle((bbox[0] - 2, bbox[1] - 1, bbox[2] + 2, bbox[3] + 1), fill=(12, 12, 16))
            draw.text((tx, ty), label, fill=col, font=f_sm)
    return crop


def main():
    v1_im = Image.open(V1_PATH).convert("RGB")
    before_im = Image.open(BEFORE_PATH).convert("RGB")
    after_im = Image.open(AFTER_PATH).convert("RGB")

    v1_arr = np.array(v1_im, dtype=float)
    before_arr = np.array(before_im, dtype=float)
    after_arr = np.array(after_im, dtype=float)

    meas = {
        "v1": {y: measure_row(v1_arr, y) for y in ROWS},
        "before": {y: measure_row(before_arr, y) for y in ROWS},
        "after": {y: measure_row(after_arr, y) for y in ROWS},
    }

    # --- 1. Build sheet_call234_body.png ---
    crop_box = (930, 420, 1790, 1080)  # 860 x 660
    cw = crop_box[2] - crop_box[0]
    ch = crop_box[3] - crop_box[1]

    p_v1 = draw_measured_panel(v1_im, meas["v1"], crop_box)
    p_bef = draw_measured_panel(before_im, meas["before"], crop_box)
    p_aft = draw_measured_panel(after_im, meas["after"], crop_box)

    # 2x shoulder crops beside V1 (left shoulder: 1020..1240, 610..870 -> 440x520; right: 1480..1710, 610..870 -> 460x520)
    boxL = (1020, 610, 1240, 870)
    boxR = (1480, 610, 1710, 870)
    z_v1_L = v1_im.crop(boxL).resize((440, 520), Image.NEAREST)
    z_af_L = after_im.crop(boxL).resize((440, 520), Image.NEAREST)
    z_v1_R = v1_im.crop(boxR).resize((460, 520), Image.NEAREST)
    z_af_R = after_im.crop(boxR).resize((460, 520), Image.NEAREST)

    pad = 16
    hdr_h = 44
    sub_h = 34
    foot_h = 185
    sheet_w = pad * 4 + cw * 3
    sheet_h = hdr_h + sub_h + ch + pad + sub_h + 520 + pad + foot_h

    sheet = Image.new("RGB", (sheet_w, sheet_h), (20, 22, 26))
    draw = ImageDraw.Draw(sheet)
    f_title = load_font(22)
    f_sub = load_font(18)
    f_body = load_font(15)

    draw.text(
        (pad, 10),
        "Call 234 (M141) Sal Body — Pixel-Measured Seat Comparison & 2x Round Shoulder Check",
        fill=(245, 245, 245),
        font=f_title,
    )

    # Row 1: V1 | Before | After
    y1 = hdr_h
    top_panels = [
        ("V1 Approved Reference (pixel-measured)", p_v1),
        ("Before — 2fa83b3a (pixel-measured)", p_bef),
        ("After — Call 234 with stand-in fan (pixel-measured)", p_aft),
    ]
    for idx, (title, im) in enumerate(top_panels):
        x = pad + idx * (cw + pad)
        draw.text((x + 4, y1 + 6), title, fill=(220, 230, 240), font=f_sub)
        sheet.paste(im, (x, y1 + sub_h))

    # Row 2: 2x shoulder crops (centered across sheet_w)
    y2 = y1 + sub_h + ch + pad
    zoom_panels = [
        ("V1 Right Shoulder (2x)", z_v1_L),
        ("After Right Shoulder (2x)", z_af_L),
        ("V1 Left Shoulder (2x)", z_v1_R),
        ("After Left Shoulder (2x)", z_af_R),
    ]
    total_zw = sum(im.width for _, im in zoom_panels) + pad * 3
    zx = (sheet_w - total_zw) // 2
    for title, im in zoom_panels:
        draw.text((zx + 4, y2 + 6), title, fill=(220, 230, 240), font=f_sub)
        sheet.paste(im, (zx, y2 + sub_h))
        zx += im.width + pad

    # Footer: summary table + rule
    yf = y2 + sub_h + 520 + pad
    draw.rectangle((pad, yf, sheet_w - pad, sheet_h - pad), fill=(28, 31, 37), outline=(65, 70, 82))
    ty = yf + 10
    header = f"{'Row':>4} | {'V1 (pixel)':>19} | {'Before (pixel)':>19} | {'After (pixel)':>19} | {'After vs V1':>12} | {'+-5% Gate':>9}"
    draw.text((pad + 14, ty), header, fill=(200, 220, 245), font=f_body)
    ty += 22
    all_pass = True
    gate_rows = {}
    for y in ROWS:
        mv, mb, ma = meas["v1"][y], meas["before"][y], meas["after"][y]
        pct = (ma["spanPx"] - mv["spanPx"]) / mv["spanPx"] * 100.0 if mv["spanPx"] > 0 else 999.0
        ok = abs(pct) <= 5.0
        all_pass = all_pass and ok
        gate_rows[str(y)] = {
            "v1": mv,
            "before": mb,
            "after": ma,
            "deltaVsAutoV1Pct": round(pct, 2),
            "within5PctOfAutoV1": ok,
        }
        line = (
            f"{y:4d} | {mv['x0']:4d}..{mv['x1']:4d} ({mv['spanPx']:3d} px) | "
            f"{mb['x0']:4d}..{mb['x1']:4d} ({mb['spanPx']:3d} px) | "
            f"{ma['x0']:4d}..{ma['x1']:4d} ({ma['spanPx']:3d} px) | "
            f"{pct:+10.2f}% | {'PASS' if ok else 'FAIL':>9}"
        )
        draw.text((pad + 14, ty), line, fill=(140, 255, 160) if ok else (255, 120, 120), font=f_body)
        ty += 20
    ty += 6
    for rline in textwrap.wrap(RULE_TEXT, width=165):
        draw.text((pad + 14, ty), rline, fill=(180, 185, 195), font=f_body)
        ty += 18

    body_sheet_path = os.path.join(HERE, "sheet_call234_body.png")
    sheet.save(body_sheet_path)
    print(f"Wrote {body_sheet_path} ({sheet.size[0]}x{sheet.size[1]}), all_pass={all_pass}")

    # --- 2. Build sheet_call234_actions.png ---
    act_files = [
        ("Deal (sal.action.deal.1 step 28 — deal_to_player)", os.path.join(HERE, "action_deal.film.png")),
        ("Bet Pushed (sal.action.push-a-bet.1 step 13 — bet_push)", os.path.join(HERE, "action_bet.film.png")),
        ("Look at His Cards (sal.action.look-at-his-cards.1 step 27 — cards_peek)", os.path.join(HERE, "action_look.film.png")),
    ]
    act_box = (860, 420, 1860, 1180)  # 1000 x 760
    aw, ah = act_box[2] - act_box[0], act_box[3] - act_box[1]
    asheet = Image.new("RGB", (pad * 4 + aw * 3, hdr_h + sub_h + ah + pad), (20, 22, 26))
    adraw = ImageDraw.Draw(asheet)
    adraw.text(
        (pad, 10),
        "Call 234 (M141 Point 10) — Three Actions From the Player's Seat (wider arms, re-solved)",
        fill=(245, 245, 245),
        font=f_title,
    )
    for idx, (label, path) in enumerate(act_files):
        im = Image.open(path).convert("RGB").crop(act_box)
        x = pad + idx * (aw + pad)
        adraw.text((x + 4, hdr_h + 6), label, fill=(220, 230, 240), font=f_sub)
        asheet.paste(im, (x, hdr_h + sub_h))
    act_sheet_path = os.path.join(HERE, "sheet_call234_actions.png")
    asheet.save(act_sheet_path)
    print(f"Wrote {act_sheet_path} ({asheet.size[0]}x{asheet.size[1]})")

    # --- 3. Write metrics.json ---
    rec_film = json.load(open(REC_FILM_PATH)) if os.path.exists(REC_FILM_PATH) else {}
    rec_rough = json.load(open(REC_ROUGH_PATH)) if os.path.exists(REC_ROUGH_PATH) else {}
    same = json.load(open(SAME_PATH)) if os.path.exists(SAME_PATH) else {}

    metrics = {
        "call": "Call 234 (M141)",
        "pixelRule": RULE_TEXT,
        "spans": gate_rows,
        "allWithin5PctOfAutoV1": all_pass,
        "point6TableEdge": {
            "cause": "view (room.v1 locked 70 deg vertical FOV and -10.1 deg pitch)",
            "railWorldRoomM": [0.0, 0.752, -0.600],
            "eyeWorldRoomM": [0.0, 1.200, 0.898],
            "projectedRailRowPx": 890.45,
            "v1PaintedRailRowPx": 977,
            "seatHeightM": 0.45,
            "salEyeHeightM": 1.302,
            "headMountScale": 1.55,
        },
        "determinism": same,
        "filmSummary": {
            "totals": rec_film.get("totals"),
            "sizes": rec_film.get("sizes"),
            "performancesSolved": rec_film.get("actions", {}).get("count"),
            "stepsSolved": rec_film.get("actions", {}).get("stepsSolved"),
            "table": rec_film.get("actions", {}).get(
                "table (deepest point inside the table stand-in, metres; points deeper than 2 mm; where)"
            ),
            "layers": rec_film.get("actions", {}).get(
                "layers (worst gap in metres over every step; negative means the inner point came out through its cover; points through by more than 1 mm; where)"
            ),
            "through": rec_film.get("actions", {}).get(
                "through (a watched inner point with no outer face over it and one behind it: deepest in metres, most points, in which action, the place of that point at rest)"
            ),
            "armsInTrunk": rec_film.get("actions", {}).get(
                "armsInTrunk (deepest point of a hand, a lower sleeve or cuff, an upper sleeve inside the trunk solid and inside a thigh, metres; most points deeper than 2 mm; where. For the upper sleeve: deeper than at rest)"
            ),
        },
        "roughSummary": {
            "totals": rec_rough.get("totals"),
            "performancesSolved": rec_rough.get("actions", {}).get("count"),
            "table": rec_rough.get("actions", {}).get(
                "table (deepest point inside the table stand-in, metres; points deeper than 2 mm; where)"
            ),
            "layers": rec_rough.get("actions", {}).get(
                "layers (worst gap in metres over every step; negative means the inner point came out through its cover; points through by more than 1 mm; where)"
            ),
        },
    }
    metrics_path = os.path.join(HERE, "metrics.json")
    with open(metrics_path, "w") as f:
        json.dump(metrics, f, indent=2)
        f.write("\n")
    print(f"Wrote {metrics_path}")


if __name__ == "__main__":
    main()
