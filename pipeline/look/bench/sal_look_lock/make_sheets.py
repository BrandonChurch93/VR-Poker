#!/usr/bin/env python3
"""Assemble the 5 Phase-3 Sal Look-lock comparison sheets under pipeline/look/bench/sal_look_lock/.
Inputs: rendered captures in out/work/sal_look_lock/, read-only reference copies in out/work/look_lock_refs/,
and measured boxes in pipeline/look/bench/sal_look_lock/metrics.json.
"""

import json
import pathlib
from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[4]
WORK = ROOT / "out/work/sal_look_lock"
REFS = ROOT / "out/work/look_lock_refs"
OUT = ROOT / "pipeline/look/bench/sal_look_lock"

BG = (18, 18, 22)
PANEL_BG = (28, 28, 34)
HDR_BG = (12, 12, 16)
TXT = (242, 240, 234)
SUB = (196, 192, 184)
ACCENT = (232, 188, 108)
BORDER = (62, 62, 72)


def load_font(size, bold=False):
    candidates = (
        ["/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"]
        if bold else
        ["/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf"]
    )
    for p in candidates:
        if pathlib.Path(p).exists():
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


F_TITLE = load_font(30, bold=True)
F_SUB = load_font(19, bold=False)
F_LBL = load_font(20, bold=True)
F_NOTE = load_font(17, bold=False)
F_SMALL = load_font(15, bold=False)


def fit_crop(im, tw, th, box=None):
    if box is not None:
        im = im.crop(box)
    return im.convert("RGB").resize((tw, th), Image.Resampling.LANCZOS)


def make_canvas(w, h, title, subtitle):
    im = Image.new("RGB", (w, h), BG)
    dr = ImageDraw.Draw(im)
    dr.rectangle([0, 0, w, 92], fill=HDR_BG)
    dr.text((28, 16), title, fill=TXT, font=F_TITLE)
    dr.text((28, 56), subtitle, fill=SUB, font=F_SUB)
    return im, dr


def paste_panel(canvas, dr, img, x, y, label, sublabel=None):
    pw, ph = img.size
    bar_h = 34 if not sublabel else 54
    dr.rectangle([x - 2, y - 2, x + pw + 2, y + ph + bar_h + 2], fill=PANEL_BG, outline=BORDER, width=2)
    canvas.paste(img, (x, y))
    dr.rectangle([x, y + ph, x + pw, y + ph + bar_h], fill=(22, 22, 28))
    dr.text((x + 12, y + ph + 6), label, fill=TXT, font=F_LBL)
    if sublabel:
        dr.text((x + 12, y + ph + 30), sublabel, fill=ACCENT, font=F_SMALL)


def build_sheet_01(m):
    # 01_seated_vs_V1.jpg: 2880 x 1760
    W, H = 2880, 1760
    canvas, dr = make_canvas(
        W, H,
        "SAL LOOK-LOCK 01 — SEATED FULL-FIGURE BESIDE V1 (M118, M120, M121, M122 pt 4)",
        "Room/L3: origin/main 7b3a54df | Head I2+P1+E1: b1867823 | Body D3: 479fa27c | Real Three.js scene from player's seat"
    )
    v1 = Image.open(REFS / "V1.png")
    s_film = Image.open(WORK / "v1_rest.film.png")
    s_rough = Image.open(WORK / "v1_rest.rough.png")
    col_f = Image.open(WORK / "collar_down.film.png")
    col_r = Image.open(WORK / "collar_down.rough.png")

    # Top row: 3 wide panels (920 x 518)
    pw, ph = 920, 518
    gap = 32
    x0 = (W - (3 * pw + 2 * gap)) // 2
    y0 = 112
    paste_panel(canvas, dr, fit_crop(v1, pw, ph), x0, y0, "V1 — Approved Reference (copy)", "Target seat view: Vince (L), Sal (C), Donnie (R)")
    paste_panel(canvas, dr, fit_crop(s_film, pw, ph), x0 + pw + gap, y0, "Built Sal + L3 Light — film tier", "head 33,780 tris + body 36,044 tris | draws: 237")
    paste_panel(canvas, dr, fit_crop(s_rough, pw, ph), x0 + 2 * (pw + gap), y0, "Built Sal + L3 Light — rough tier", "head 14,793 tris + body 15,276 tris | draws: 237")

    # Middle row: 4 detail crops (680 x 680)
    cw, ch = 680, 680
    cgap = 28
    cx0 = (W - (4 * cw + 3 * cgap)) // 2
    cy0 = y0 + ph + 80
    paste_panel(canvas, dr, fit_crop(v1, cw, ch, (1010, 340, 1710, 1040)), cx0, cy0, "V1 Sal Figure Crop", "Jacket L* 37.4 -> 24.9 -> 22.2 (darkens downward)")
    paste_panel(canvas, dr, fit_crop(s_film, cw, ch, (1010, 340, 1710, 1040)), cx0 + cw + cgap, cy0, "Built Sal (film) Figure Crop", "L3 cone rim across mid-chest: L* 35.4 -> 55.7 -> 62.0")
    paste_panel(canvas, dr, fit_crop(s_rough, cw, ch, (1010, 340, 1710, 1040)), cx0 + 2 * (cw + cgap), cy0, "Built Sal (rough) Figure Crop", "Matches film within <=1.8 L*; 0 clay dots on dome")

    # 4th panel: split film (left) / rough (right) collar & sleeve-cap top-down
    split = Image.new("RGB", (cw, ch), (0, 0, 0))
    cf = fit_crop(col_f, cw, ch)
    cr = fit_crop(col_r, cw, ch)
    split.paste(cf.crop((0, 0, cw // 2, ch)), (0, 0))
    split.paste(cr.crop((cw // 2, 0, cw, ch)), (cw // 2, 0))
    sdr = ImageDraw.Draw(split)
    sdr.line([(cw // 2, 0), (cw // 2, ch)], fill=ACCENT, width=3)
    sdr.rectangle([10, 10, 150, 42], fill=(0, 0, 0))
    sdr.text((18, 15), "FILM (L)", fill=ACCENT, font=F_LBL)
    sdr.rectangle([cw - 170, 10, cw - 10, 42], fill=(0, 0, 0))
    sdr.text((cw - 160, 15), "ROUGH (R)", fill=ACCENT, font=F_LBL)
    paste_panel(canvas, dr, split, cx0 + 3 * (cw + cgap), cy0, "Top-Down Collar & Sleeve-Cap (M120)", "Inner collar rim & shoulder seam: film vs rough")

    # Bottom metrics strip
    my = cy0 + ch + 74
    dr.rectangle([cx0 - 2, my, W - cx0 + 2, H - 24], fill=(22, 22, 28), outline=BORDER, width=2)
    sv = m["seat_v1"]
    lines = [
        "MEASURED L* / C* / h (sRGB med) from 2720x1530 seat render vs V1:",
        f"  Face  | dome: film {sv['film']['dome']['L']} vs V1 {sv['V1']['dome']['L']}  | forehead: {sv['film']['forehead']['L']} vs {sv['V1']['forehead']['L']}  | nose: {sv['film']['nose']['L']} (C* {sv['film']['nose']['C']}) vs {sv['V1']['nose']['L']} (C* {sv['V1']['nose']['C']})  | cheeks L/R: {sv['film']['cheek_L']['L']}/{sv['film']['cheek_R']['L']} vs {sv['V1']['cheek_L']['L']}/{sv['V1']['cheek_R']['L']}  | chin: {sv['film']['chin']['L']} vs {sv['V1']['chin']['L']}",
        f"  Suit  | collar_leaf: film {sv['film']['collar_leaf']['L']} vs V1 {sv['V1']['collar_leaf']['L']} (+17.1)  | tie: {sv['film']['tie_blade']['L']} vs {sv['V1']['tie_blade']['L']} (+20.4)  | shirt: {sv['film']['shirt_front']['L']} vs {sv['V1']['shirt_front']['L']}  | jacket upper/mid/lower: {sv['film']['jacket_upper']['L']}/{sv['film']['jacket_mid']['L']}/{sv['film']['jacket_lower']['L']} vs V1 {sv['V1']['jacket_upper']['L']}/{sv['V1']['jacket_mid']['L']}/{sv['V1']['jacket_lower']['L']}",
        f"  Room  | Vince stand-in trunk: L* {sv['film']['vince_trunk']['L']} vs V1 {sv['V1']['vince_trunk']['L']}  | Donnie stand-in trunk: L* {sv['film']['donnie_trunk']['L']} vs V1 {sv['V1']['donnie_trunk']['L']}  | Sal dome clay dots (< -1.5 L*): 0 px (film & rough); Vince stand-in dome: 28 px (film) / 116 px (rough)",
    ]
    for i, line in enumerate(lines):
        dr.text((cx0 + 18, my + 16 + i * 32), line, fill=ACCENT if i == 0 else TXT, font=F_NOTE if i > 0 else F_LBL)

    canvas.save(OUT / "01_seated_vs_V1.jpg", quality=93)


def build_sheet_02(m):
    # 02_four_faces_seat.jpg: 2600 x 2050
    W, H = 2600, 2050
    canvas, dr = make_canvas(
        W, H,
        "SAL LOOK-LOCK 02 — ALL 4 FACES FROM SEAT + CATCHLIGHTS + R51 ROUGH RESIDUALS (M123 pt 1 & pt 3)",
        "Expressions: rest, smile, chuckle (laugh), scowl | film & rough tiers from player's seat sightline under L3 light"
    )
    exprs = [("rest", "Rest"), ("smile", "Smile"), ("chuckle", "Chuckle (laugh)"), ("scowl", "Scowl")]
    cw, ch = 600, 600
    gap = 36
    x0 = (W - (4 * cw + 3 * gap)) // 2

    # Row 1: film close-ups
    y1 = 112
    for i, (key, title) in enumerate(exprs):
        im = Image.open(WORK / f"face_{key}.film.png")
        cl = m["catchlights"]["film"][key]
        sub = f"Catchlight peak L/R: {cl['eye_viewer_L']['peak_luma']}/{cl['eye_viewer_R']['peak_luma']} | px>200: {cl['eye_viewer_L']['px_gt_200']}/{cl['eye_viewer_R']['px_gt_200']}"
        paste_panel(canvas, dr, fit_crop(im, cw, ch), x0 + i * (cw + gap), y1, f"{title} — film", sub)

    # Row 2: rough close-ups
    y2 = y1 + ch + 76
    for i, (key, title) in enumerate(exprs):
        im = Image.open(WORK / f"face_{key}.rough.png")
        cl = m["catchlights"]["rough"][key]
        sub = f"Catchlight peak L/R: {cl['eye_viewer_L']['peak_luma']}/{cl['eye_viewer_R']['peak_luma']} | px>200: {cl['eye_viewer_L']['px_gt_200']}/{cl['eye_viewer_R']['px_gt_200']}"
        paste_panel(canvas, dr, fit_crop(im, cw, ch), x0 + i * (cw + gap), y2, f"{title} — rough", sub)

    # Row 3: 1:1 seat crops (rough) + r51 residual close zooms
    y3 = y2 + ch + 76
    sw, sh = 460, 460
    sgap = 40
    sx0 = (W - (5 * sw + 4 * sgap)) // 2
    # 3 seat 1:1 crops (smile, chuckle, scowl) on rough, plus 2 r51 residual 3x zooms
    v_sm = Image.open(WORK / "v1_smile.rough.png")
    v_ch = Image.open(WORK / "v1_chuckle.rough.png")
    v_sc = Image.open(WORK / "v1_scowl.rough.png")
    f_re = Image.open(WORK / "face_rest.rough.png")
    f_ch = Image.open(WORK / "face_chuckle.rough.png")

    paste_panel(canvas, dr, fit_crop(v_sm, sw, sh, (1200, 390, 1520, 710)), sx0, y3, "Seat 1:1 — Smile (rough)", "2720x1530 seat crop")
    paste_panel(canvas, dr, fit_crop(v_ch, sw, sh, (1200, 390, 1520, 710)), sx0 + (sw + sgap), y3, "Seat 1:1 — Chuckle (rough)", "Check mouth corner at seat scale")
    paste_panel(canvas, dr, fit_crop(v_sc, sw, sh, (1200, 390, 1520, 710)), sx0 + 2 * (sw + sgap), y3, "Seat 1:1 — Scowl (rough)", "Catchlight visible under lowered brows")
    # r51 (a) eye corner zoom from face_rest.rough
    paste_panel(canvas, dr, fit_crop(f_re, sw, sh, (265, 345, 445, 525)), sx0 + 3 * (sw + sgap), y3, "r51(a) Eye Corner Zoom (rough)", "Inspect thin red sliver at outer/inner corner")
    # r51 (b) chuckle mouth corner zoom from face_chuckle.rough
    paste_panel(canvas, dr, fit_crop(f_ch, sw, sh, (260, 620, 480, 840)), sx0 + 4 * (sw + sgap), y3, "r51(b) Chuckle Mouth Zoom (rough)", "Inspect crimson spot at mouth corner")

    canvas.save(OUT / "02_four_faces_seat.jpg", quality=93)


def build_sheet_03(m):
    # 03_ember_lamp_off.jpg: 2400 x 1540
    W, H = 2400, 1540
    canvas, dr = make_canvas(
        W, H,
        "SAL LOOK-LOCK 03 — CIGAR EMBER WITH OVERHEAD LAMP SWITCHED OFF (M123 pt 2)",
        "Overhead lamp power = 0 (L3 off) | Verifying clay_ember emission from player's seat on film and rough tiers"
    )
    pw, ph = 1120, 630
    gap = 48
    x0 = (W - (2 * pw + gap)) // 2
    y1 = 112
    ef = m["lamp_off_ember"]["film"]
    er = m["lamp_off_ember"]["rough"]

    paste_panel(
        canvas, dr, fit_crop(Image.open(WORK / "v1_lamp_off.film.png"), pw, ph),
        x0, y1, "Seat View — Lamp OFF (film)",
        f"Ember peak sRGB {ef['seat_v1']['peak_srgb']} | L* {ef['seat_v1']['ember_LCh']['L']} C* {ef['seat_v1']['ember_LCh']['C']} h {ef['seat_v1']['ember_LCh']['h']} ({ef['seat_v1']['ember_px']} px)"
    )
    paste_panel(
        canvas, dr, fit_crop(Image.open(WORK / "v1_lamp_off.rough.png"), pw, ph),
        x0 + pw + gap, y1, "Seat View — Lamp OFF (rough)",
        f"Ember peak sRGB {er['seat_v1']['peak_srgb']} | L* {er['seat_v1']['ember_LCh']['L']} C* {er['seat_v1']['ember_LCh']['C']} h {er['seat_v1']['ember_LCh']['h']} ({er['seat_v1']['ember_px']} px)"
    )

    y2 = y1 + ph + 80
    cw, ch = 640, 640
    # Show face close-up + 4x ember zoom for film & rough
    zw, zh = 440, 640
    paste_panel(
        canvas, dr, fit_crop(Image.open(WORK / "face_lamp_off.film.png"), cw, ch),
        x0, y2, "Face Close-up — Lamp OFF (film)",
        f"Ambient cheek L* {ef['face_cheek_ambient']['L']} {ef['face_cheek_ambient']['srgb_med']}"
    )
    paste_panel(
        canvas, dr, fit_crop(Image.open(WORK / "face_lamp_off.film.png"), zw, zh, (740, 560, 960, 880)),
        x0 + cw + 40, y2, "Ember 2x Crop (film)",
        f"Peak {ef['face_1024']['peak_srgb']} | L* {ef['face_1024']['ember_LCh']['L']}"
    )
    paste_panel(
        canvas, dr, fit_crop(Image.open(WORK / "face_lamp_off.rough.png"), cw, ch),
        x0 + pw + gap, y2, "Face Close-up — Lamp OFF (rough)",
        f"Ambient cheek L* {er['face_cheek_ambient']['L']} {er['face_cheek_ambient']['srgb_med']}"
    )
    paste_panel(
        canvas, dr, fit_crop(Image.open(WORK / "face_lamp_off.rough.png"), zw, zh, (740, 560, 960, 880)),
        x0 + pw + gap + cw + 40, y2, "Ember 2x Crop (rough)",
        f"Peak {er['face_1024']['peak_srgb']} | L* {er['face_1024']['ember_LCh']['L']}"
    )

    canvas.save(OUT / "03_ember_lamp_off.jpg", quality=93)


def build_sheet_04(m):
    # 04_lamp_swung_built.jpg: 2880 x 1480
    W, H = 2880, 1480
    canvas, dr = make_canvas(
        W, H,
        "SAL LOOK-LOCK 04 — LAMP SWUNG ON BUILT BODY: MAX SWING & KNOCK FAR POINT (M124 a & b)",
        "Using call211_swing angles from origin/agent/world-light (9b9b1fd4): knockPeak = 0.15398 rad (8.82 deg), maxSwing = 0.600 rad (34.38 deg)"
    )
    sw = m["swing"]
    pw, ph = 910, 512
    gap = 36
    x0 = (W - (3 * pw + 2 * gap)) // 2
    y1 = 112

    paste_panel(
        canvas, dr, fit_crop(Image.open(WORK / "swing_rest.film.png"), pw, ph),
        x0, y1, "Rest — 0.00 deg (film)",
        f"Sal chin L* {sw['film']['sal_chin_rest']['L']} | mid-chest L* {sw['film']['sal_chest_mid_rest']['L']} | Donnie dome L* {sw['film']['donnie_dome_rest']['L']}"
    )
    paste_panel(
        canvas, dr, fit_crop(Image.open(WORK / "swing_knock_sal.film.png"), pw, ph),
        x0 + pw + gap, y1, "M124(b) Knock Far Point on Sal — -8.82 deg (film)",
        f"Beam edge hits Sal jaw/chin: L* {sw['film']['sal_chin_knock_sal']['L']} (+{round(sw['film']['sal_chin_knock_sal']['L']-sw['film']['sal_chin_rest']['L'],1)}) | chest L* {sw['film']['sal_chest_mid_knock_sal']['L']}"
    )
    paste_panel(
        canvas, dr, fit_crop(Image.open(WORK / "swing_max_donnie.film.png"), pw, ph),
        x0 + 2 * (pw + gap), y1, "M124(a) Max Swing — +34.38 deg / 0.6 rad (film)",
        f"Donnie dome blows out to L* {sw['film']['donnie_dome_max_0_6rad']['L']} sRGB {sw['film']['donnie_dome_max_0_6rad']['srgb_med']} (hard pendulum cap)"
    )

    y2 = y1 + ph + 80
    paste_panel(
        canvas, dr, fit_crop(Image.open(WORK / "swing_knock_sal.rough.png"), pw, ph),
        x0, y2, "M124(b) Knock Far Point on Sal — -8.82 deg (rough)",
        f"Sal chin L* {sw['rough']['sal_chin_knock_sal']['L']} | mid-chest L* {sw['rough']['sal_chest_mid_knock_sal']['L']} (matches film)"
    )
    # Zoom on Sal jaw/chest beam edge at knock far point (1920x1080 crop)
    paste_panel(
        canvas, dr, fit_crop(Image.open(WORK / "swing_knock_sal.film.png"), pw, ph, (640, 220, 1280, 580)),
        x0 + pw + gap, y2, "Zoom: Beam Edge on Sal Jaw & Built Chest (film)",
        "Sharp L3 spot edge crosses Sal's chin/jaw & collar at -0.154 rad"
    )
    # Zoom on Donnie white dome at max swing (1920x1080 crop)
    paste_panel(
        canvas, dr, fit_crop(Image.open(WORK / "swing_max_donnie.film.png"), pw, ph, (1280, 140, 1920, 500)),
        x0 + 2 * (pw + gap), y2, "Zoom: Donnie Dome at Max Swing +0.6 rad (film)",
        "Hard cap (0.6 rad) never reached by pull (~2.1 deg) or knock (8.82 deg)"
    )

    # Footer note
    fy = y2 + ph + 72
    dr.rectangle([x0 - 2, fy, W - x0 + 2, H - 20], fill=(22, 22, 28), outline=BORDER, width=2)
    dr.text((x0 + 18, fy + 16), "M124(a) Status: STATED — timing.lamp.maxSwing = 0.6 rad in src/scenes/room/layout.ts is the hard pendulum cap; pull kick (~2.1 deg) and lamp.knock (8.82 deg) stay well below it. Player lamp interaction NOT changed.", fill=TXT, font=F_NOTE)
    dr.text((x0 + 18, fy + 48), "M124(b) Status: MEASURED — At lamp.knock far point (-8.82 deg toward Sal), the L3 spot rim rises onto Sal's chin/jaw (L* 78.7 -> 95.8, sRGB [253, 242, 231]) and brightens built mid-chest (L* 57.2 -> 63.5).", fill=ACCENT, font=F_NOTE)

    canvas.save(OUT / "04_lamp_swung_built.jpg", quality=93)


def build_sheet_05():
    # 05_head_vs_F1_5items.jpg: 2640 x 1760
    W, H = 2640, 1760
    canvas, dr = make_canvas(
        W, H,
        "SAL LOOK-LOCK 05 — BUILT HEAD (b1867823) VS APPROVED F1 — 5 ITEMS CHECK (M123 pt 4)",
        "Comparing built Sal head (I2+P1+E1, film tier under L3 game light) against approved F1 neutral, laugh, and scowl"
    )
    f1 = Image.open(REFS / "F1.png")
    fw, fh = f1.size
    # Crop centered on Sal's head in each F1 quadrant
    # F1 is 2x2: TL=neutral, TR=laugh, BL=scowl
    qx, qy = fw // 2, fh // 2
    f1_neutral = f1.crop((int(qx * 0.16), int(qy * 0.04), int(qx * 0.84), int(qy * 0.88)))
    f1_laugh   = f1.crop((qx + int(qx * 0.16), int(qy * 0.04), qx + int(qx * 0.84), int(qy * 0.88)))
    f1_scowl   = f1.crop((int(qx * 0.16), qy + int(qy * 0.04), int(qx * 0.84), qy + int(qy * 0.88)))

    b_rest    = Image.open(WORK / "face_rest.film.png")
    b_chuckle = Image.open(WORK / "face_chuckle.film.png")
    b_scowl   = Image.open(WORK / "face_scowl.film.png")

    cw, ch = 590, 590
    gap = 36
    # 3 pairs in 2 rows (Top = F1 approved, Bottom = Built head film)
    x0 = (W - (3 * cw + 2 * gap)) // 2
    y1 = 112
    paste_panel(canvas, dr, fit_crop(f1_neutral, cw, ch), x0, y1, "F1 Approved — Neutral", "Reference brows, temple hair, nose, folds, cigar")
    paste_panel(canvas, dr, fit_crop(f1_laugh, cw, ch), x0 + cw + gap, y1, "F1 Approved — Laugh", "Reference crow's-feet, cheek folds, teeth & cigar")
    paste_panel(canvas, dr, fit_crop(f1_scowl, cw, ch), x0 + 2 * (cw + gap), y1, "F1 Approved — Scowl", "Reference brow-furrow, glabella folds, nose")

    y2 = y1 + ch + 72
    paste_panel(canvas, dr, fit_crop(b_rest, cw, ch), x0, y2, "Built Head (b1867823) — Rest (film)", "Game L3 light from player's seat")
    paste_panel(canvas, dr, fit_crop(b_chuckle, cw, ch), x0 + cw + gap, y2, "Built Head (b1867823) — Chuckle (film)", "Game L3 light from player's seat")
    paste_panel(canvas, dr, fit_crop(b_scowl, cw, ch), x0 + 2 * (cw + gap), y2, "Built Head (b1867823) — Scowl (film)", "Game L3 light from player's seat")

    # Bottom 5-item factual summary box
    fy = y2 + ch + 68
    dr.rectangle([60, fy, W - 60, H - 20], fill=(22, 22, 28), outline=BORDER, width=2)
    items = [
        "M123 pt 4 — 5 ITEMS BETWEEN BUILT HEAD (b1867823) AND F1 (factual inspection, awaiting manager ruling):",
        "  (1) Brows: Built brows are smooth solid clay arches without F1's sculpted hair-strand ridges and sit slightly heavier/flatter at rest.",
        "  (2) Hair at temples: Built temple hair hugs closer and thinner with softer edge feathering than F1's thicker combed side-tufts.",
        "  (3) Nose: Built nose reads rounder/softer with less sharp alar-wing crease and lighter L* (77.6 vs V1 72.2) than F1's pinched clay-sculpted nose.",
        "  (4) Folds: Forehead, glabella, crow's-feet, and nasolabial folds read shallower than F1's crisp carved creases across rest, chuckle, and scowl.",
        "  (5) Cigar leaf/band: Built cigar has a clean gold band and glowing ember, but smooth cylinder wrapper without F1's rolled leaf texture, ornate band print, or ash crust.",
    ]
    for i, line in enumerate(items):
        dr.text((82, fy + 16 + i * 33), line, fill=ACCENT if i == 0 else TXT, font=F_LBL if i == 0 else F_NOTE)

    canvas.save(OUT / "05_head_vs_F1_5items.jpg", quality=93)


def main():
    with open(OUT / "metrics.json") as f:
        m = json.load(f)
    build_sheet_01(m)
    build_sheet_02(m)
    build_sheet_03(m)
    build_sheet_04(m)
    build_sheet_05()
    print("Generated 5 sheets in", OUT)


if __name__ == "__main__":
    main()
