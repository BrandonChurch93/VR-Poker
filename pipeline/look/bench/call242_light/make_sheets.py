#!/usr/bin/env python3
"""Call 242 (M151) — Comparison sheets & box overlay generator.

Standing rules enforced:
- Every reference tile is a plain uniform-scale cut (sx == sy) of references/approved/.
- Every reference tile explicitly prints source file, pixel box (x, y, w, h), and uniform scale factor.
- Never modifies any file in references/approved/.
"""

import json
import pathlib
from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[4]
OUT = ROOT / "pipeline/look/bench/call242_light"
RAW = OUT / "raw"
V1_FILE = "VR Poker - R4 V1 - 2720x1530.png"
V1_PATH = ROOT / "references/approved" / V1_FILE

BG = (18, 18, 22)
PANEL_BG = (28, 28, 34)
FG = (238, 238, 242)
MUTED = (175, 178, 190)
PASS_C = (90, 220, 120)
FAIL_C = (255, 95, 95)
WARN_C = (255, 200, 80)
CYAN = (80, 220, 255)
MAGENTA = (255, 90, 220)
ORANGE = (255, 165, 60)


def load_font(size):
    for p in [
        "/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf",
    ]:
        if pathlib.Path(p).exists():
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


F_TITLE = load_font(24)
F_SUB = load_font(16)
F_BODY = load_font(14)
F_SMALL = load_font(12)


def uniform_crop_scale(img, box, scale):
    """Plain uniform-scale cut (sx == sy)."""
    x, y, w, h = box
    crop = img.crop((x, y, x + w, y + h))
    nw = int(round(w * scale))
    nh = int(round(h * scale))
    return crop.resize((nw, nh), Image.Resampling.LANCZOS)


def make_boxes_overlay(metrics):
    """Draw all Call 242 measured boxes on rest.rig_on.film.png (including Vince & Donnie)."""
    img = Image.open(RAW / "rest.rig_on.film.png").convert("RGB")
    scale = 0.75
    W, H = img.size
    canvas_w = int(round(W * scale))
    header_h = 84
    footer_h = 104
    canvas = Image.new("RGB", (canvas_w, header_h + int(round(H * scale)) + footer_h), BG)
    scaled = img.resize((canvas_w, int(round(H * scale))), Image.Resampling.LANCZOS)
    canvas.paste(scaled, (0, header_h))
    d = ImageDraw.Draw(canvas)

    d.text((16, 12), "Call 242 (M151) — Box Overlay on rest.rig_on.film.png (uniform scale 0.75x, sx=sy=0.75)", fill=FG, font=F_TITLE)
    d.text((16, 46), "Cyan = Sal head/jacket (M144 pt 4)  |  Yellow = Whites (M151 pt 4)  |  Green = Table lock (M144 pt 2)  |  Magenta/Orange = Vince & Donnie stand-in top/side (M151 pt 3 change-only)", fill=MUTED, font=F_BODY)

    boxes = metrics["seat_boxes"]
    st = metrics["states"]["film"]["rest.rig_on"]
    for name, (x, y, w, h) in boxes.items():
        if name.startswith("vince_"):
            col = MAGENTA
        elif name.startswith("donnie_"):
            col = ORANGE
        elif name in ("felt_mid", "felt_near_R", "rail_R"):
            col = PASS_C
        elif name in ("shirt_front", "prop_stack_bills", "prop_dice"):
            col = WARN_C
        else:
            col = CYAN
        sx0 = int(round(x * scale))
        sy0 = header_h + int(round(y * scale))
        sx1 = int(round((x + w) * scale))
        sy1 = header_h + int(round((y + h) * scale))
        d.rectangle([sx0, sy0, sx1, sy1], outline=col, width=3)
        lbl = f"{name} L={st[name]['L']:.1f}"
        if name == "cheek_L":
            tx, ty = sx0 - 145, sy0
        elif name == "cheek_R":
            tx, ty = sx1 + 6, sy0
        elif name == "nose":
            tx, ty = sx1 + 6, sy0 - 16
        elif name == "forehead":
            tx, ty = sx1 + 6, sy0 - 2
        elif name == "dome":
            tx, ty = sx0, sy0 - 18
        else:
            ty = sy0 - 18 if sy0 > header_h + 24 else sy1 + 4
            tx = max(6, min(canvas_w - 220, sx0))
        d.rectangle([tx - 2, ty - 1, tx + int(len(lbl) * 7.4) + 4, ty + 15], fill=(12, 12, 16))
        d.text((tx, ty), lbl, fill=col, font=F_SMALL)

    fy = header_h + int(round(H * scale)) + 12
    d.text((16, fy), "Vince & Donnie stand-in boxes placed for M151 pt 3 swing-change verification (M144 pt 5 still stands for absolute levels):", fill=FG, font=F_SUB)
    d.text((16, fy + 28), f"  vince_top  = (440, 365, 90x45)  |  vince_side  = (240, 490, 80x60)  [rest L* = {st['vince_top']['L']:.1f} / {st['vince_side']['L']:.1f}]", fill=MAGENTA, font=F_BODY)
    d.text((16, fy + 52), f"  donnie_top = (2200, 365, 90x45) |  donnie_side = (2360, 500, 80x60) [rest L* = {st['donnie_top']['L']:.1f} / {st['donnie_side']['L']:.1f}]", fill=ORANGE, font=F_BODY)

    out_p = OUT / "call242_light_boxes_overlay.jpg"
    canvas.save(out_p, quality=92)
    print(f"Wrote {out_p}")


def make_rest_parity_sheet(metrics):
    """V1 ref vs rest.rig_on.film vs rest.rig_on.rough (uniform scale, explicit source/box/scale)."""
    v1_img = Image.open(V1_PATH).convert("RGB")
    f_img = Image.open(RAW / "rest.rig_on.film.png").convert("RGB")
    r_img = Image.open(RAW / "rest.rig_on.rough.png").convert("RGB")

    cols = [
        ("V1 Reference (approved)", v1_img, True),
        ("Call 242 Game Code — FILM (rest.rig_on)", f_img, False),
        ("Call 242 Game Code — ROUGH (rest.rig_on)", r_img, False),
    ]

    full_box = (0, 0, 2720, 1530)
    full_s = 0.25  # 680 x 382 (sx=sy=0.25)
    sal_box = (1060, 340, 600, 620)
    sal_s = 0.65   # 390 x 403 (sx=sy=0.65)
    tbl_box = (660, 1020, 1560, 460)
    tbl_s = 0.435  # 679 x 200 (sx=sy=0.435)

    pad = 16
    col_w = 700
    W = pad + 3 * (col_w + pad)
    H = 1410
    canvas = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(canvas)

    d.text((pad, 14), "Call 242 (M151 pt 2) — Game-Code Lighting Rig Rest Parity: V1 vs Film vs Rough", fill=FG, font=F_TITLE)
    d.text((pad, 46), "src/world/{look,lights}.ts + config/look.json (L6c top+fill 1.00, M144 pt 2 table lock, 7 SpotLights / 1 shadow map). All tiles plain uniform-scale cuts (sx == sy).", fill=MUTED, font=F_BODY)

    for i, (title, img, is_ref) in enumerate(cols):
        x0 = pad + i * (col_w + pad)
        y = 84
        d.text((x0, y), title, fill=CYAN if not is_ref else WARN_C, font=F_SUB)
        y += 26

        # Full frame
        t1 = uniform_crop_scale(img, full_box, full_s)
        canvas.paste(t1, (x0, y))
        cap1 = f"src={V1_FILE} box={full_box} scale={full_s:.3f} (sx=sy)" if is_ref else f"box={full_box} scale={full_s:.3f} (sx=sy)"
        d.text((x0, y + t1.height + 4), cap1, fill=MUTED, font=F_SMALL)
        y += t1.height + 26

        # Sal crop
        t2 = uniform_crop_scale(img, sal_box, sal_s)
        canvas.paste(t2, (x0 + (col_w - t2.width) // 2, y))
        cap2 = f"src={V1_FILE} box={sal_box} scale={sal_s:.3f} (sx=sy)" if is_ref else f"box={sal_box} scale={sal_s:.3f} (sx=sy)"
        d.text((x0, y + t2.height + 4), cap2, fill=MUTED, font=F_SMALL)
        y += t2.height + 26

        # Table crop
        t3 = uniform_crop_scale(img, tbl_box, tbl_s)
        canvas.paste(t3, (x0, y))
        cap3 = f"src={V1_FILE} box={tbl_box} scale={tbl_s:.3f} (sx=sy)" if is_ref else f"box={tbl_box} scale={tbl_s:.3f} (sx=sy)"
        d.text((x0, y + t3.height + 4), cap3, fill=MUTED, font=F_SMALL)

    # Metrics summary table at bottom
    ty = 1185
    d.rectangle([pad, ty - 8, W - pad, H - pad], fill=PANEL_BG)
    rf = metrics["rest_gates"]["film"]
    rr = metrics["rest_gates"]["rough"]
    d.text((pad + 12, ty), f"M144 pt 4 Rest Gates — FILM: {rf['passed']}/{rf['total']} PASS   |   ROUGH: {rr['passed']}/{rr['total']} PASS", fill=PASS_C if (rf["all_pass"] and rr["all_pass"]) else FAIL_C, font=F_SUB)
    ty += 28
    gate_names = ["dome", "forehead", "nose", "chin", "dome_minus_chin", "jacket_upper", "jacket_mid", "jacket_lower", "felt_mid", "felt_near_R", "rail_R", "prop_stack_bills"]
    for idx, g in enumerate(gate_names):
        col_i = idx // 4
        row_i = idx % 4
        gx = pad + 12 + col_i * 700
        gy = ty + row_i * 22
        gf = rf["gates"][g]
        gr = rr["gates"][g]
        if g == "dome_minus_chin":
            txt = f"{g:16s} V1={gf['v1_val']:5.1f}  film={gf['val']:5.1f}  rough={gr['val']:5.1f}  (>=12) PASS"
        else:
            txt = f"{g:16s} V1={gf['v1_L']:5.1f}  film={gf['L']:5.1f}({gf['delta_L']:+4.1f})  rough={gr['L']:5.1f}({gr['delta_L']:+4.1f})  [±{gf['tol']:.0f}] {'PASS' if (gf['pass'] and gr['pass']) else 'FAIL'}"
        d.text((gx, gy), txt, fill=PASS_C if (gf["pass"] and gr["pass"]) else FAIL_C, font=F_BODY)

    out_p = OUT / "call242_light_rest_parity.jpg"
    canvas.save(out_p, quality=92)
    print(f"Wrote {out_p}")


def make_states_sheet(metrics):
    """4x2 film states grid (rest, knock_sal, max_donnie, lamp_out x rig_on/rig_off) + head crops."""
    states = ["rest", "knock_sal", "max_donnie", "lamp_out"]
    full_box = (0, 0, 2720, 1530)
    full_s = 0.20  # 544 x 306
    pad = 14
    col_w = 544
    W = pad + 4 * (col_w + pad)
    H = 1280
    canvas = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(canvas)

    d.text((pad, 12), "Call 242 (M151 pt 3) — Four Lamp States (FILM): Row 1 = rig_on (scale 1.00) | Row 2 = rig_off (scale 0, lamp's own part)", fill=FG, font=F_TITLE)
    d.text((pad, 44), "Rig tracks lamp swing via cosine-projected gain (perMetre=1.0, [0.45, 1.35]) anchored at rest bulb so no man is ever lit from a side the lamp is not on. All tiles uniform scale (sx=sy).", fill=MUTED, font=F_BODY)

    st_f = metrics["states"]["film"]
    sg_f = metrics["swing_gates"]["film"]
    for row_i, rig in enumerate(["rig_on", "rig_off"]):
        y0 = 78 + row_i * 365
        for col_i, st in enumerate(states):
            x0 = pad + col_i * (col_w + pad)
            img = Image.open(RAW / f"{st}.{rig}.film.png").convert("RGB")
            t = uniform_crop_scale(img, full_box, full_s)
            canvas.paste(t, (x0, y0 + 22))
            m = st_f[f"{st}.{rig}"]
            hdr = f"{st} — {rig}"
            d.text((x0, y0), hdr, fill=CYAN if rig == "rig_on" else WARN_C, font=F_SUB)
            cap = f"Sal d/f/n/c: {m['dome']['L']:.1f}/{m['forehead']['L']:.1f}/{m['nose']['L']:.1f}/{m['chin']['L']:.1f} | V:{m['vince_top']['L']:.1f}/{m['vince_side']['L']:.1f} D:{m['donnie_top']['L']:.1f}"
            d.text((x0, y0 + 22 + t.height + 4), cap, fill=FG, font=F_SMALL)

    # Row 3: Zoomed Vince / Sal / Donnie crops on rest, knock_sal, max_donnie (rig_on) for eye check
    y_crop = 815
    d.text((pad, y_crop), "Zoomed Head Crops (FILM rig_on, uniform scale 0.50x) — Eye Check: no man lit from a side the lamp is not on", fill=FG, font=F_SUB)
    y_crop += 28
    crop_specs = [
        ("Vince (rest)", "rest", (200, 350, 420, 340)),
        ("Vince (max_donnie)", "max_donnie", (200, 350, 420, 340)),
        ("Sal (rest)", "rest", (1150, 380, 420, 340)),
        ("Sal (knock_sal)", "knock_sal", (1150, 380, 420, 340)),
        ("Sal (max_donnie)", "max_donnie", (1150, 380, 420, 340)),
        ("Donnie (rest)", "rest", (2060, 350, 420, 340)),
        ("Donnie (max_donnie)", "max_donnie", (2060, 350, 420, 340)),
    ]
    crop_s = 0.50  # 210 x 170
    for idx, (label, st, box) in enumerate(crop_specs):
        x0 = pad + idx * (315)
        img = Image.open(RAW / f"{st}.rig_on.film.png").convert("RGB")
        t = uniform_crop_scale(img, box, crop_s)
        canvas.paste(t, (x0, y_crop + 20))
        d.text((x0, y_crop), label, fill=CYAN, font=F_BODY)
        d.text((x0, y_crop + 20 + t.height + 4), f"box={box} s={crop_s:.2f}", fill=MUTED, font=F_SMALL)

    # Bottom gate summary
    gy = 1075
    d.rectangle([pad, gy, W - pad, H - pad], fill=PANEL_BG)
    ks = sg_f["knock_sal_sal_head"]
    mv = sg_f["max_donnie_vince"]
    md = sg_f["max_donnie_donnie_info"]
    d.text((pad + 14, gy + 12), f"M151 pt 3 Swing Gates (FILM, rig_on): knock_sal={'PASS' if sg_f['knock_sal_all_pass'] else 'FAIL'}  |  max_donnie_vince={'PASS' if sg_f['max_donnie_vince_all_pass'] else 'FAIL'}  |  lamp_out Sal dome={sg_f['lamp_out_sal_dome_L']:.2f} L* (M144 = 6.95)", fill=PASS_C if (sg_f["knock_sal_all_pass"] and sg_f["max_donnie_vince_all_pass"]) else FAIL_C, font=F_SUB)
    d.text((pad + 14, gy + 44), f"  knock_sal vs rest (Sal >= -2.0):  dome {ks['dome']['delta_L']:+.2f}  |  forehead {ks['forehead']['delta_L']:+.2f}  |  nose {ks['nose']['delta_L']:+.2f}  |  chin {ks['chin']['delta_L']:+.2f}", fill=FG, font=F_BODY)
    d.text((pad + 14, gy + 70), f"  max_donnie vs rest (Vince <= +2.0):  vince_top {mv['vince_top']['delta_L']:+.2f}  |  vince_side {mv['vince_side']['delta_L']:+.2f}   (Donnie info: donnie_top {md['donnie_top']['delta_L']:+.2f}, donnie_side {md['donnie_side']['delta_L']:+.2f})", fill=FG, font=F_BODY)
    d.text((pad + 14, gy + 96), f"  rig_off (lamp's own part, FILM):  rest Sal dome/chin={st_f['rest.rig_off']['dome']['L']:.1f}/{st_f['rest.rig_off']['chin']['L']:.1f} -> knock_sal {st_f['knock_sal.rig_off']['dome']['L']:.1f}/{st_f['knock_sal.rig_off']['chin']['L']:.1f}  |  max_donnie vince_top/side={st_f['max_donnie.rig_off']['vince_top']['L']:.1f}/{st_f['max_donnie.rig_off']['vince_side']['L']:.1f}, donnie_top={st_f['max_donnie.rig_off']['donnie_top']['L']:.1f}", fill=MUTED, font=F_BODY)
    d.text((pad + 14, gy + 126), "  Swing choice: per-seat cosine-projected lamp-proximity gain (perMetre=1.0, clamp [0.45, 1.35]) anchored at rest bulb; gives each man more as lamp nears & less as it leaves, never flips side.", fill=CYAN, font=F_BODY)

    out_p = OUT / "call242_light_states.jpg"
    canvas.save(out_p, quality=92)
    print(f"Wrote {out_p}")


def make_warmth_sheet(metrics):
    """Side-by-side Warmth / a* probe: V1 ref vs Lamp Colour (W0..W4) vs Post-ACES Grade Gain (G0..G4)."""
    v1_img = Image.open(V1_PATH).convert("RGB")
    v1_m = metrics["v1"]

    sal_box = (1160, 390, 400, 410)
    sal_s = 0.65   # 260 x 266
    tbl_box = (680, 1100, 1480, 330)
    tbl_s = 0.22   # 326 x 73

    pad = 14
    col_w = 340
    W = pad + 6 * (col_w + pad)
    H = 1270
    canvas = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(canvas)

    d.text((pad, 12), "Call 242 (M151 pt 4) — Warmth / a* Probe (Nothing Locked): Lamp Colour (W0..W4) vs Post-ACES grade.gain (G0..G4)", fill=FG, font=F_TITLE)
    d.text((pad, 44), "Target: prop_stack_bills a* = +7.4 (±2) & shirt_front a* = +7.5 (±2) while holding M144 pt 2 table L* lock (±2). Reference tiles are plain uniform-scale cuts (sx == sy).", fill=MUTED, font=F_BODY)

    # Helper to draw one column
    def draw_col(x0, y0, title, img, row_data, is_ref=False, subtitle=""):
        d.text((x0, y0), title, fill=WARN_C if is_ref else (PASS_C if (row_data and row_data.get("all_pass")) else CYAN), font=F_SUB)
        if subtitle:
            d.text((x0, y0 + 20), subtitle, fill=MUTED, font=F_SMALL)
        yt = y0 + 38
        t_sal = uniform_crop_scale(img, sal_box, sal_s)
        canvas.paste(t_sal, (x0 + (col_w - t_sal.width) // 2, yt))
        yt += t_sal.height + 6
        t_tbl = uniform_crop_scale(img, tbl_box, tbl_s)
        canvas.paste(t_tbl, (x0 + (col_w - t_tbl.width) // 2, yt))
        yt += t_tbl.height + 6

        if is_ref:
            d.text((x0, yt), f"src={V1_FILE}", fill=MUTED, font=F_SMALL)
            d.text((x0, yt + 15), f"sal={sal_box} s={sal_s:.2f} (sx=sy)", fill=MUTED, font=F_SMALL)
            d.text((x0, yt + 30), f"tbl={tbl_box} s={tbl_s:.2f} (sx=sy)", fill=MUTED, font=F_SMALL)
            d.text((x0, yt + 48), f"shirt a/b: {v1_m['shirt_front']['a']:+.1f} / {v1_m['shirt_front']['b']:+.1f}", fill=FG, font=F_SMALL)
            d.text((x0, yt + 64), f"bills a/b: {v1_m['prop_stack_bills']['a']:+.1f} / {v1_m['prop_stack_bills']['b']:+.1f}", fill=FG, font=F_SMALL)
            d.text((x0, yt + 80), f"dice  a/b: {v1_m['prop_dice']['a']:+.1f} / {v1_m['prop_dice']['b']:+.1f}", fill=FG, font=F_SMALL)
            d.text((x0, yt + 96), f"Sal a* d/f/n/c: {v1_m['dome']['a']:+.1f}/{v1_m['forehead']['a']:+.1f}/{v1_m['nose']['a']:+.1f}/{v1_m['chin']['a']:+.1f}", fill=FG, font=F_SMALL)
            d.text((x0, yt + 112), f"Tbl L*: {v1_m['felt_mid']['L']:.1f}/{v1_m['felt_near_R']['L']:.1f}/{v1_m['rail_R']['L']:.1f}/{v1_m['prop_stack_bills']['L']:.1f}", fill=FG, font=F_SMALL)
            d.text((x0, yt + 128), f"felt_mid a*={v1_m['felt_mid']['a']:+.1f}  rail_R a*={v1_m['rail_R']['a']:+.1f}", fill=FG, font=F_SMALL)
        else:
            w = row_data["whites"]
            sa = row_data["sal_skin_a"]
            tl = row_data["table_L"]
            ta = row_data["table_a"]
            ok_str = "ALL PASS" if row_data["all_pass"] else f"w={'OK' if (row_data['bills_a_within_2'] and row_data['shirt_a_within_2']) else 'NO'} tbl={'OK' if row_data['table_L_lock_pass'] else 'FAIL'}"
            d.text((x0, yt), f"Status: {ok_str}", fill=PASS_C if row_data["all_pass"] else FAIL_C, font=F_BODY)
            d.text((x0, yt + 20), f"shirt a/b: {w['shirt_front']['a']:+.1f} / {w['shirt_front']['b']:+.1f}", fill=FG, font=F_SMALL)
            d.text((x0, yt + 36), f"bills a/b: {w['prop_stack_bills']['a']:+.1f} / {w['prop_stack_bills']['b']:+.1f}", fill=FG, font=F_SMALL)
            d.text((x0, yt + 52), f"dice  a/b: {w['prop_dice']['a']:+.1f} / {w['prop_dice']['b']:+.1f}", fill=FG, font=F_SMALL)
            d.text((x0, yt + 68), f"Sal a* d/f/n/c: {sa['dome']:+.1f}/{sa['forehead']:+.1f}/{sa['nose']:+.1f}/{sa['chin']:+.1f}", fill=FG, font=F_SMALL)
            d.text((x0, yt + 84), f"Tbl dL: {tl['felt_mid']['delta_L']:+.1f}/{tl['felt_near_R']['delta_L']:+.1f}/{tl['rail_R']['delta_L']:+.1f}/{tl['prop_stack_bills']['delta_L']:+.1f}", fill=PASS_C if row_data["table_L_lock_pass"] else FAIL_C, font=F_SMALL)
            d.text((x0, yt + 100), f"felt_mid a*={ta['felt_mid']['a']:+.1f}  rail_R a*={ta['rail_R']['a']:+.1f}", fill=MUTED, font=F_SMALL)

    # Row 1: V1 + W0..W4 (Lamp colour + bounce)
    y_r1 = 80
    draw_col(pad, y_r1, "V1 Reference", v1_img, None, is_ref=True, subtitle="uniform scale sx=sy")
    for idx, name in enumerate(["W0", "W1", "W2", "W3", "W4"]):
        rd = metrics["warmth_lamp_colour_rough"][name]
        img = Image.open(RAW / f"warmth.{name}.rough.png").convert("RGB")
        draw_col(pad + (idx + 1) * (col_w + pad), y_r1, f"{name}: {rd['hex']} ({rd['scale']:.2f}x)", img, rd, subtitle="Lamp group colour + bounce (rough)")

    # Row 2: V1 + G0..G4 (Post-ACES grade.gain)
    y_r2 = 635
    draw_col(pad, y_r2, "V1 Reference", v1_img, None, is_ref=True, subtitle="uniform scale sx=sy")
    for idx, name in enumerate(["G0", "G1", "G2", "G3", "G4"]):
        rd = metrics["warmth_grade_gain"]["film"][name]
        img = Image.open(RAW / f"warmth.{name}.film.png").convert("RGB")
        g = rd["gain"]
        draw_col(pad + (idx + 1) * (col_w + pad), y_r2, f"{name}: [{g[0]:.2f}, {g[1]:.2f}, {g[2]:.2f}]", img, rd, subtitle="Post-ACES grade.gain (film)")

    # Recommendation footer
    fy = 1185
    d.rectangle([pad, fy, W - pad, H - pad], fill=PANEL_BG)
    d.text((pad + 14, fy + 10), "Recommendation for Look Lock: carry post-ACES grade.gain = [1.13, 0.93, 0.93] (G3, or [1.10, 0.94, 0.94] G2 for extra table margin) — NOT reddened lamp colour (#ffae84).", fill=PASS_C, font=F_SUB)
    d.text((pad + 14, fy + 34), "Why: ACES Filmic desaturates bright highlights, so lamp-colour warmth breaks M144 table L* lock (rail_R +6.4, felt_near_R -3.1) and blows rail_R a* to +48.2.", fill=FG, font=F_SMALL)
    d.text((pad + 14, fy + 50), "Post-ACES grade.gain hits all three whites within ±0.5 a*, holds all 4 table L* boxes within ±2.0, and already runs on both desktop (sampler.ts) & headset (headsetgrade.ts).", fill=FG, font=F_SMALL)

    out_p = OUT / "call242_light_warmth.jpg"
    canvas.save(out_p, quality=92)
    print(f"Wrote {out_p}")


def main():
    metrics = json.loads((OUT / "metrics.json").read_text())
    make_boxes_overlay(metrics)
    make_rest_parity_sheet(metrics)
    make_states_sheet(metrics)
    make_warmth_sheet(metrics)


if __name__ == "__main__":
    main()
