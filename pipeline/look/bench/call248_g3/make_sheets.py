#!/usr/bin/env python3
"""Call 248 (M157) — Comparison sheets & redrawn Vince box overlay generator.

Standing rules enforced:
- Every reference tile is a plain uniform-scale cut (sx == sy) of references/approved/.
- Every reference tile explicitly prints source file, pixel box (x, y, w, h), and uniform scale factor.
- Never modifies any file in references/approved/.
"""

import json
import pathlib
from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[4]
OUT = ROOT / "pipeline/look/bench/call248_g3"
RAW = OUT / "raw"
CALL242_RAW = ROOT / "pipeline/look/bench/call242_light/raw"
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
    """Draw all Call 248 boxes on rest.rig_on.film.png including redrawn Vince boxes (M157 pt 2(b))."""
    img = Image.open(RAW / "rest.rig_on.film.png").convert("RGB")
    scale = 0.75
    W, H = img.size
    canvas_w = int(round(W * scale))
    header_h = 84
    footer_h = 114
    canvas = Image.new("RGB", (canvas_w, header_h + int(round(H * scale)) + footer_h), BG)
    scaled = img.resize((canvas_w, int(round(H * scale))), Image.Resampling.LANCZOS)
    canvas.paste(scaled, (0, header_h))
    d = ImageDraw.Draw(canvas)

    d.text((16, 12), "Call 248 (M157) — Redrawn Box Overlay on G3 rest.rig_on.film.png (uniform scale 0.75x, sx=sy=0.75)", fill=FG, font=F_TITLE)
    d.text((16, 46), "Cyan = Sal head/jacket  |  Yellow = Whites  |  Green = Table lock  |  Magenta = Redrawn Vince (M157 pt 2b)  |  Orange = Donnie / Wall", fill=MUTED, font=F_BODY)

    boxes = metrics["seat_boxes"]
    st = metrics["states"]["film"]["rest.rig_on"]
    st_off = metrics["states"]["film"]["rest.rig_off"]
    st_md = metrics["states"]["film"]["max_donnie.rig_on"]
    for name, (x, y, w, h) in boxes.items():
        if name.startswith("vince_"):
            col = MAGENTA
        elif name.startswith("donnie_") or name == "wall_right_door":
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
            tx, ty = sx0 - 150, sy0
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
            tx = max(6, min(canvas_w - 230, sx0))
        d.rectangle([tx - 2, ty - 1, tx + int(len(lbl) * 7.4) + 4, ty + 15], fill=(12, 12, 16))
        d.text((tx, ty), lbl, fill=col, font=F_SMALL)

    fy = header_h + int(round(H * scale)) + 12
    d.text((16, fy), "Redrawn Vince & Donnie stand-in boxes (M157 pt 2(b), matching M151 boxes on the rig-lit part; change-only per M144 pt 5):", fill=FG, font=F_SUB)
    vt_rest = st["vince_top"]["L"]
    vt_off = st_off["vince_top"]["L"]
    vt_md = st_md["vince_top"]["L"]
    vs_rest = st["vince_side"]["L"]
    vs_md = st_md["vince_side"]["L"]
    d.text((16, fy + 28), f"  vince_top  = (360, 260, 80x60)  rest_on={vt_rest:.2f}  rest_off={vt_off:.2f}  max_donnie_on={vt_md:.2f} (dL={vt_md - vt_rest:+.2f})", fill=MAGENTA, font=F_BODY)
    d.text((16, fy + 52), f"  vince_side = (300, 520, 60x50)  rest_on={vs_rest:.2f}  max_donnie_on={vs_md:.2f} (dL={vs_md - vs_rest:+.2f})", fill=MAGENTA, font=F_BODY)
    d.text((16, fy + 76), f"  donnie_top = (2300, 270, 100x40) rest_on={st['donnie_top']['L']:.2f}  rest_off={st_off['donnie_top']['L']:.2f}  max_donnie_on={st_md['donnie_top']['L']:.2f}", fill=ORANGE, font=F_BODY)

    out_p = OUT / "call248_g3_boxes_overlay.jpg"
    canvas.save(out_p, quality=92)
    print(f"Wrote {out_p}")


def make_comparison_sheet(metrics):
    """V1 ref vs Rendered G3 (film) vs Rendered G3 (rough) vs Call 242 Recoloured G3 (film)."""
    v1_img = Image.open(V1_PATH).convert("RGB")
    film_img = Image.open(RAW / "rest.rig_on.film.png").convert("RGB")
    rough_img = Image.open(RAW / "rest.rig_on.rough.png").convert("RGB")
    recol_img = Image.open(CALL242_RAW / "warmth.G3.film.png").convert("RGB")

    # 4 columns, uniform scale cuts: full frame (0.25x -> 680x383) + Sal close-up (0.85x of 800x600 -> 680x510)
    full_scale = 0.25
    sal_box = (960, 340, 800, 600)
    sal_scale = 0.85
    tile_w = int(round(2720 * full_scale))
    full_h = int(round(1530 * full_scale))
    sal_h = int(round(600 * sal_scale))

    pad = 16
    header_h = 80
    cap_h = 44
    footer_h = 150
    canvas_w = pad + 4 * (tile_w + pad)
    canvas_h = header_h + (cap_h + full_h + pad) + (cap_h + sal_h + pad) + footer_h
    canvas = Image.new("RGB", (canvas_w, canvas_h), BG)
    d = ImageDraw.Draw(canvas)

    gv_f = metrics["g3_rendered_vs_recoloured"]["film"]
    gv_r = metrics["g3_rendered_vs_recoloured"]["rough"]
    d.text((pad, 12), "Call 248 (M157 pt 3a) — Real Game-Pipeline G3 ([1.13, 0.93, 0.93]) vs V1 & Call 242 Recoloured G3", fill=FG, font=F_TITLE)
    d.text(
        (pad, 46),
        f"Rendered G3 vs Recoloured G3 max |delta| across all 20 boxes: film={gv_f['max_abs_delta_all_boxes']:.2f}  rough={gv_r['max_abs_delta_all_boxes']:.2f}  (>0.5: film={gv_f['exceeding_boxes'] or 'NONE'}, rough={gv_r['exceeding_boxes'] or 'NONE'})",
        fill=PASS_C if not gv_f["any_exceeds_0_5"] and not gv_r["any_exceeds_0_5"] else WARN_C,
        font=F_BODY,
    )

    cols = [
        ("V1 Reference", v1_img, f"src: {V1_FILE} | box (0,0,2720,1530) | scale=0.25x", f"src: {V1_FILE} | box (960,340,800,600) | scale=0.85x"),
        ("Rendered G3 (film)", film_img, "src: call248_g3/raw/rest.rig_on.film.png | 0.25x", "Rendered G3 film Sal crop | 0.85x"),
        ("Rendered G3 (rough)", rough_img, "src: call248_g3/raw/rest.rig_on.rough.png | 0.25x", "Rendered G3 rough Sal crop | 0.85x"),
        ("Call 242 Recoloured G3 (film)", recol_img, "src: call242_light/raw/warmth.G3.film.png | 0.25x", "Call 242 recoloured G3 film Sal crop | 0.85x"),
    ]

    for i, (title, im, cap1, cap2) in enumerate(cols):
        x = pad + i * (tile_w + pad)
        y1 = header_h
        d.text((x, y1), title, fill=FG, font=F_SUB)
        d.text((x, y1 + 22), cap1, fill=MUTED, font=F_SMALL)
        canvas.paste(uniform_crop_scale(im, (0, 0, 2720, 1530), full_scale), (x, y1 + cap_h))

        y2 = y1 + cap_h + full_h + pad
        d.text((x, y2), f"{title} — Sal Close-Up", fill=FG, font=F_SUB)
        d.text((x, y2 + 22), cap2, fill=MUTED, font=F_SMALL)
        canvas.paste(uniform_crop_scale(im, sal_box, sal_scale), (x, y2 + cap_h))

    fy = header_h + (cap_h + full_h + pad) + (cap_h + sal_h + pad) + 8
    f_st = metrics["states"]["film"]["rest.rig_on"]
    r_st = metrics["states"]["rough"]["rest.rig_on"]
    v1_st = metrics["v1"]
    lines = [
        f"Whites a* (V1: shirt {v1_st['shirt_front']['a']:+.1f}, bills {v1_st['prop_stack_bills']['a']:+.1f}, dice {v1_st['prop_dice']['a']:+.1f})  ->  "
        f"G3 film: {f_st['shirt_front']['a']:+.1f} / {f_st['prop_stack_bills']['a']:+.1f} / {f_st['prop_dice']['a']:+.1f}  |  "
        f"G3 rough: {r_st['shirt_front']['a']:+.1f} / {r_st['prop_stack_bills']['a']:+.1f} / {r_st['prop_dice']['a']:+.1f}",
        f"Sal skin L* (V1: {v1_st['dome']['L']:.1f}/{v1_st['forehead']['L']:.1f}/{v1_st['nose']['L']:.1f}/{v1_st['chin']['L']:.1f}, d-c={v1_st['dome_minus_chin']:.2f})  ->  "
        f"G3 film: {f_st['dome']['L']:.1f}/{f_st['forehead']['L']:.1f}/{f_st['nose']['L']:.1f}/{f_st['chin']['L']:.1f} (d-c={f_st['dome_minus_chin']:.2f})  |  "
        f"G3 rough: {r_st['dome']['L']:.1f}/{r_st['forehead']['L']:.1f}/{r_st['nose']['L']:.1f}/{r_st['chin']['L']:.1f} (d-c={r_st['dome_minus_chin']:.2f})",
        f"Table L* (V1: felt {v1_st['felt_mid']['L']:.1f}, nearR {v1_st['felt_near_R']['L']:.1f}, rail {v1_st['rail_R']['L']:.1f}, bills {v1_st['prop_stack_bills']['L']:.1f})  ->  "
        f"G3 film: {f_st['felt_mid']['L']:.1f}/{f_st['felt_near_R']['L']:.1f}/{f_st['rail_R']['L']:.1f}/{f_st['prop_stack_bills']['L']:.1f}  |  "
        f"G3 rough: {r_st['felt_mid']['L']:.1f}/{r_st['felt_near_R']['L']:.1f}/{r_st['rail_R']['L']:.1f}/{r_st['prop_stack_bills']['L']:.1f}",
        f"Wall right of door (2020,210,80x80) V1 ({v1_st['wall_right_door']['L']:.1f}, {v1_st['wall_right_door']['a']:+.1f}, {v1_st['wall_right_door']['b']:+.1f})  ->  "
        f"G3 film ({f_st['wall_right_door']['L']:.1f}, {f_st['wall_right_door']['a']:+.1f}, {f_st['wall_right_door']['b']:+.1f})",
    ]
    for idx, line in enumerate(lines):
        d.text((pad, fy + idx * 26), line, fill=FG if idx < 3 else MUTED, font=F_BODY)

    out_p = OUT / "call248_g3_comparison.jpg"
    canvas.save(out_p, quality=92)
    print(f"Wrote {out_p}")


def make_states_sheet(metrics):
    """5 states (rest, knock_sal, max_sal, max_donnie, lamp_out) rig_on vs rig_off on film + max_sal close-up."""
    poses = [
        ("rest", "rest (0 deg)"),
        ("knock_sal", "knock_sal (-8.82 deg)"),
        ("max_sal", "max_sal (-34.38 deg, -maxSwing)"),
        ("max_donnie", "max_donnie (+34.38 deg)"),
        ("lamp_out", "lamp_out (0.00)"),
    ]
    scale = 0.22
    tw = int(round(2720 * scale))
    th = int(round(1530 * scale))
    pad = 14
    header_h = 74
    cap_h = 36
    row_h = cap_h + th + pad

    # Add a 3rd row of Sal head+torso close-ups for rest, knock_sal, max_sal (rig_on and rig_off)
    crop_box = (1060, 360, 600, 560)
    crop_scale = 0.60
    cw = int(round(600 * crop_scale))
    ch = int(round(560 * crop_scale))

    canvas_w = pad + 5 * (tw + pad)
    canvas_h = header_h + 2 * row_h + (cap_h + ch + 46)
    canvas = Image.new("RGB", (canvas_w, canvas_h), BG)
    d = ImageDraw.Draw(canvas)

    d.text((pad, 12), "Call 248 (M157) — Real Game-Pipeline G3 States (film, uniform scale 0.22x): rig_on vs rig_off + max_sal Stop", fill=FG, font=F_TITLE)
    d.text((pad, 44), f"lamp_out rig_on == rig_off byte-equal: film={metrics['lamp_out_byte_equal'].get('film')}  rough={metrics['lamp_out_byte_equal'].get('rough')}", fill=PASS_C, font=F_BODY)

    for row_idx, mode in enumerate(["rig_on", "rig_off"]):
        y = header_h + row_idx * row_h
        for col_idx, (pid, label) in enumerate(poses):
            x = pad + col_idx * (tw + pad)
            im = Image.open(RAW / f"{pid}.{mode}.film.png").convert("RGB")
            st = metrics["states"]["film"][f"{pid}.{mode}"]
            d.text((x, y), f"{label} [{mode}]", fill=FG if mode == "rig_on" else WARN_C, font=F_SMALL)
            d.text((x, y + 16), f"Sal d/f/n/c: {st['dome']['L']:.1f}/{st['forehead']['L']:.1f}/{st['nose']['L']:.1f}/{st['chin']['L']:.1f}  felt:{st['felt_mid']['L']:.1f}", fill=MUTED, font=F_SMALL)
            canvas.paste(uniform_crop_scale(im, (0, 0, 2720, 1530), scale), (x, y + cap_h))

    # Row 3: Sal head+torso close-ups for rest/knock_sal/max_sal (rig_on & rig_off)
    y3 = header_h + 2 * row_h
    d.text((pad, y3), "M157 pt 2(e) Sal Close-Ups (box 1060,360,600x560 @ 0.60x) — Clipping stats: head (1240,400,260x240) / torso (1180,640,300x260)", fill=CYAN, font=F_SUB)
    close_items = [
        ("rest.rig_on", "rest rig_on"),
        ("knock_sal.rig_on", "knock_sal rig_on"),
        ("max_sal.rig_on", "max_sal rig_on"),
        ("max_sal.rig_off", "max_sal rig_off"),
        ("knock_sal.rig_off", "knock_sal rig_off"),
    ]
    for i, (key, title) in enumerate(close_items):
        x = pad + i * (tw + pad)
        im = Image.open(RAW / f"{key}.film.png").convert("RGB")
        cs = metrics["clip_stats"]["film"][key]
        d.text((x, y3 + 24), f"{title}: head>=250 {cs['sal_head']['pct_ge_250']:.2f}% (max {cs['sal_head']['max_val']}) | torso>=250 {cs['sal_torso']['pct_ge_250']:.2f}%", fill=FG, font=F_SMALL)
        canvas.paste(uniform_crop_scale(im, crop_box, crop_scale), (x + (tw - cw) // 2, y3 + 44))

    out_p = OUT / "call248_g3_states.jpg"
    canvas.save(out_p, quality=92)
    print(f"Wrote {out_p}")


def main():
    metrics = json.loads((OUT / "metrics.json").read_text())
    make_boxes_overlay(metrics)
    make_comparison_sheet(metrics)
    make_states_sheet(metrics)


if __name__ == "__main__":
    main()
