#!/usr/bin/env python3
"""Call 243 (M152) — Generate uniform-scale (sx == sy) comparison sheets for Probes (a) and (b).

Every reference tile is a plain uniform-scale cut (sx == sy) from references/approved/
with filename, pixel box [x0, y0, x1, y1], and scale factor printed on the tile.
"""

import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

OUT = Path(__file__).resolve().parent
ROOT = OUT.parents[3]
RAW_A = OUT / "raw_a"
RAW_B = OUT / "raw_b"

V1_FILE = "VR Poker - R4 V1 - 2720x1530.png"
V2_FILE = "VR Poker - R4 V2 - 2720x1530.png"
V3_FILE = "VR Poker - R4 V3 - 2720x1530.png"
REF_DIR = ROOT / "references/approved"


def load_font(size):
    for p in (
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    ):
        if Path(p).exists():
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


F_TITLE = load_font(22)
F_SUB = load_font(15)
F_CAP = load_font(14)


def uniform_fit(im, box, target_w, target_h):
    """Crop `box = (x0, y0, x1, y1)` from `im` and scale UNIFORMLY (sx == sy) to fit inside (target_w, target_h)."""
    crop = im.crop(box)
    cw, ch = crop.size
    scale = min(target_w / cw, target_h / ch)
    nw = max(1, int(round(cw * scale)))
    nh = max(1, int(round(ch * scale)))
    # Verify exact uniform scale (sx == sy within rounding of 1 px)
    resized = crop.resize((nw, nh), Image.Resampling.LANCZOS)
    canvas = Image.new("RGB", (target_w, target_h), (16, 16, 16))
    ox = (target_w - nw) // 2
    oy = (target_h - nh) // 2
    canvas.paste(resized, (ox, oy))
    return canvas, scale


def make_sheet_a1(metrics):
    """Sheet A1: 13 mm lighter shadow sweep on rough (row 1-2) and film (row 3) + V2 uniform-scale ref."""
    v2 = Image.open(REF_DIR / V2_FILE).convert("RGB")
    tw, th = 460, 400
    pad = 12
    cap_h = 46
    hdr_h = 56
    cols = 5
    rows = 3
    W = pad + cols * (tw + pad)
    H = hdr_h + pad + rows * (th + cap_h + pad)
    sheet = Image.new("RGB", (W, H), (22, 22, 24))
    draw = ImageDraw.Draw(sheet)
    draw.text(
        (pad, 14),
        "Call 243 Probe (a) — 13.0 mm Lighter Shadow Attachment Sweep (1:1 tight crop [360,140,820,540], rough & film)",
        fill=(245, 245, 245),
        font=F_TITLE,
    )

    # Row 0 & Row 1: rough sweep; Row 2: film verification + V2 reference
    grid_items = [
        # Row 0 (rough)
        ("rough", "A0_baseline", "ROUGH A0_baseline (nb=0.012, b=-0.002)"),
        ("rough", "A0_noshadow", "ROUGH A0_noshadow (castShadow=false)"),
        ("rough", "A1_nb006", "ROUGH A1_nb006 (nb=0.006, b=-0.001)"),
        ("rough", "A2_nb003", "ROUGH A2_nb003 (nb=0.003, b=-0.0005)"),
        ("rough", "A3_nb002", "ROUGH A3_nb002 (nb=0.002, b=-0.0005) PASS"),
        # Row 1 (rough)
        ("rough", "A4_nb001", "ROUGH A4_nb001 (nb=0.001, b=-0.0003) PASS*"),
        ("rough", "A6_tight_nb002", "ROUGH A6_tight (nb=0.002, b=-0.0002, 0.35-3.5m)"),
        ("rough", "A7_tight_nb001", "ROUGH A7_tight (nb=0.001, b=-0.0001, 0.35-3.5m)"),
        ("rough", "A10_tight_nb001_1k", "ROUGH A10_1k (nb=0.001, map=1024px)"),
        ("ref_v2", None, "REF V2 lighter"),
        # Row 2 (film)
        ("film", "A0_baseline", "FILM A0_baseline (nb=0.012, b=-0.002)"),
        ("film", "A0_noshadow", "FILM A0_noshadow (castShadow=false)"),
        ("film", "A3_nb002", "FILM A3_nb002 (nb=0.002, b=-0.0005) PASS"),
        ("film", "A4_nb001", "FILM A4_nb001 (nb=0.001, b=-0.0003) PASS*"),
        ("film", "A6_tight_nb002", "FILM A6_tight (nb=0.002, b=-0.0002, 0.35-3.5m)"),
    ]

    for idx, (mode, cid, label) in enumerate(grid_items):
        r, c = divmod(idx, cols)
        x = pad + c * (tw + pad)
        y = hdr_h + pad + r * (th + cap_h + pad)
        if mode == "ref_v2":
            # Plain uniform-scale cut of Zippo lighter from approved V2 [260, 880, 860, 1400]
            ref_box = (260, 880, 860, 1400)
            tile, sc = uniform_fit(v2, ref_box, tw, th)
            sheet.paste(tile, (x, y))
            draw.rectangle([x, y + th, x + tw, y + th + cap_h], fill=(35, 32, 24))
            draw.text((x + 6, y + th + 4), f"REF: {V2_FILE}", fill=(255, 220, 120), font=F_CAP)
            draw.text((x + 6, y + th + 24), f"box=[260,880,860,1400] sx=sy={sc:.4f}", fill=(220, 220, 220), font=F_CAP)
        else:
            im = Image.open(RAW_A / f"{cid}_{mode}_lighter_tight.png").convert("RGB")
            crop = im.crop((360, 140, 820, 540))  # exact 1:1 (460x400, sx=sy=1.0)
            sheet.paste(crop, (x, y))
            m = metrics["probe_a"]["tiers"][mode][cid]
            ac = m["acneVsNoShadow"]
            co = m["cost"]
            draw.rectangle([x, y + th, x + tw, y + th + cap_h], fill=(32, 32, 36))
            col_txt = (130, 255, 160) if "PASS" in label else (255, 220, 130)
            draw.text((x + 6, y + th + 4), label, fill=col_txt, font=F_CAP)
            draw.text(
                (x + 6, y + th + 24),
                f"feltAcne={ac['felt1_maxL']:.2f}L railMax={ac['rail_maxL']:.2f}L | calls={co['calls']} maps={co['shadowMaps']}",
                fill=(210, 210, 210),
                font=F_CAP,
            )

    out_p = OUT / "sheet_a1_lighter_shadow_sweep.jpg"
    sheet.save(out_p, quality=92)
    print("Wrote", out_p)


def make_sheet_a2(metrics):
    """Sheet A2: Full-felt & curved-rail acne inspection (rough & film)."""
    tw, th = 560, 315  # 1280x720 scaled uniformly by 0.4375 (sx == sy == 0.4375)
    pad = 12
    cap_h = 44
    hdr_h = 56
    cols = 4
    rows = 2
    W = pad + cols * (tw + pad)
    H = hdr_h + pad + rows * (th + cap_h + pad)
    sheet = Image.new("RGB", (W, H), (22, 22, 24))
    draw = ImageDraw.Draw(sheet)
    draw.text(
        (pad, 14),
        "Call 243 Probe (a) — Full Felt & Curved Rail Acne Verification (1280x720 -> 560x315, sx=sy=0.4375)",
        fill=(245, 245, 245),
        font=F_TITLE,
    )

    items = [
        ("rough", "A0_baseline", "ROUGH A0_baseline (nb=0.012, b=-0.002)"),
        ("rough", "A0_noshadow", "ROUGH A0_noshadow (zero-acne ref)"),
        ("rough", "A3_nb002", "ROUGH A3_nb002 (nb=0.002, b=-0.0005) ZERO ACNE"),
        ("rough", "A4_nb001", "ROUGH A4_nb001 (nb=0.001, b=-0.0003) ZERO ACNE"),
        ("rough", "A6_tight_nb002", "ROUGH A6_tight (nb=0.002, b=-0.0002, 0.35-3.5m)"),
        ("rough", "A9_tight_nb000", "ROUGH A9_tight (nb=0.000, b=-0.0001) RAIL ACNE"),
        ("film", "A3_nb002", "FILM A3_nb002 (nb=0.002, b=-0.0005) ZERO ACNE"),
        ("film", "A4_nb001", "FILM A4_nb001 (nb=0.001, b=-0.0003) ZERO ACNE"),
    ]

    for idx, (mode, cid, label) in enumerate(items):
        r, c = divmod(idx, cols)
        x = pad + c * (tw + pad)
        y = hdr_h + pad + r * (th + cap_h + pad)
        im = Image.open(RAW_A / f"{cid}_{mode}_seat_felt.png").convert("RGB")
        tile, _ = uniform_fit(im, (0, 0, im.width, im.height), tw, th)
        sheet.paste(tile, (x, y))
        m = metrics["probe_a"]["tiers"][mode][cid]
        ac = m["acneVsNoShadow"]
        draw.rectangle([x, y + th, x + tw, y + th + cap_h], fill=(32, 32, 36))
        col_txt = (255, 130, 130) if "RAIL ACNE" in label else ((130, 255, 160) if "ZERO ACNE" in label else (240, 220, 150))
        draw.text((x + 6, y + th + 4), label, fill=col_txt, font=F_CAP)
        draw.text(
            (x + 6, y + th + 23),
            f"felt1={ac['felt1_maxL']:.2f}L felt2={ac['felt2_maxL']:.2f}L railMax={ac['rail_maxL']:.2f}L railP99={ac['rail_p99L']:.2f}L",
            fill=(210, 210, 210),
            font=F_CAP,
        )

    out_p = OUT / "sheet_a2_felt_and_rail_acne.jpg"
    sheet.save(out_p, quality=92)
    print("Wrote", out_p)


def make_sheet_b1(metrics):
    """Sheet B1: Probe (b) Side Table (V2) & Side Crate (V3) across lighting candidates + uniform-scale V2/V3 refs."""
    v2_ref = Image.open(REF_DIR / V2_FILE).convert("RGB")
    v3_ref = Image.open(REF_DIR / V3_FILE).convert("RGB")
    tw, th = 480, 270  # 16:9 uniform scale from 1280x720 (0.375) and 2720x1530 (0.1765)
    pad = 12
    cap_h = 46
    hdr_h = 56
    cols = 4
    rows = 4
    W = pad + cols * (tw + pad)
    H = hdr_h + pad + rows * (th + cap_h + pad)
    sheet = Image.new("RGB", (W, H), (22, 22, 24))
    draw = ImageDraw.Draw(sheet)
    draw.text(
        (pad, 14),
        "Call 243 Probe (b) — Outside-Cone Side Table (V2) & Side Crate (V3) Lighting Candidates vs Approved V2 & V3",
        fill=(245, 245, 245),
        font=F_TITLE,
    )

    v2_items = [
        ("ref_v2", None, None, "REF V2"),
        ("rough", "B0_baseline", "V2", "B0_baseline (rough)"),
        ("rough", "B1_fill_boost", "V2", "B1_fill_boost 4x (FAILS lamp_out)"),
        ("rough", "B2_bounce_rebal", "V2", "B2_bounce_rebal (FAILS rail/Sal)"),
        ("rough", "B3_wide_rebal", "V2", "B3_wide_rebal (FAILS table/Sal)"),
        ("rough", "B4c_side_spots_v2v3", "V2", "B4c_side_spots_v2v3 (rough) PASS*"),
        ("film", "B4c_side_spots_v2v3", "V2", "B4c_side_spots_v2v3 (film) PASS*"),
        ("rough", "B4b_side_spots_tuned", "V2", "B4b_side_spots_high (rough)"),
    ]
    v3_items = [
        ("ref_v3", None, None, "REF V3"),
        ("rough", "B0_baseline", "V3", "B0_baseline (rough)"),
        ("rough", "B1_fill_boost", "V3", "B1_fill_boost 4x (FAILS lamp_out)"),
        ("rough", "B2_bounce_rebal", "V3", "B2_bounce_rebal (FAILS rail/Sal)"),
        ("rough", "B3_wide_rebal", "V3", "B3_wide_rebal (FAILS table/Sal)"),
        ("rough", "B4c_side_spots_v2v3", "V3", "B4c_side_spots_v2v3 (rough) PASS*"),
        ("film", "B4c_side_spots_v2v3", "V3", "B4c_side_spots_v2v3 (film) PASS*"),
        ("rough", "B4b_side_spots_tuned", "V3", "B4b_side_spots_high (rough)"),
    ]

    all_items = v2_items + v3_items
    for idx, (mode, cid, view, label) in enumerate(all_items):
        r, c = divmod(idx, cols)
        x = pad + c * (tw + pad)
        y = hdr_h + pad + r * (th + cap_h + pad)
        if mode == "ref_v2":
            # Uniform-scale crop of V2 side table & props [1360, 500, 2720, 1530] (or full 16:9 crop [1280, 450, 2720, 1260] -> 1440x810 exact 16:9!)
            ref_box = (1280, 520, 2720, 1330)
            tile, sc = uniform_fit(v2_ref, ref_box, tw, th)
            sheet.paste(tile, (x, y))
            draw.rectangle([x, y + th, x + tw, y + th + cap_h], fill=(35, 32, 24))
            draw.text((x + 6, y + th + 4), f"REF: {V2_FILE} (top L*=43.3)", fill=(255, 220, 120), font=F_CAP)
            draw.text((x + 6, y + th + 24), f"box=[1280,520,2720,1330] sx=sy={sc:.4f}", fill=(220, 220, 220), font=F_CAP)
        elif mode == "ref_v3":
            ref_box = (0, 160, 1440, 970)
            tile, sc = uniform_fit(v3_ref, ref_box, tw, th)
            sheet.paste(tile, (x, y))
            draw.rectangle([x, y + th, x + tw, y + th + cap_h], fill=(35, 32, 24))
            draw.text((x + 6, y + th + 4), f"REF: {V3_FILE} (top L*=52.5)", fill=(255, 220, 120), font=F_CAP)
            draw.text((x + 6, y + th + 24), f"box=[0,160,1440,970] sx=sy={sc:.4f}", fill=(220, 220, 220), font=F_CAP)
        else:
            fname = f"{cid}_{mode}_{'side_table_V2' if view == 'V2' else 'side_crate_V3'}.png"
            im = Image.open(RAW_B / fname).convert("RGB")
            tile, _ = uniform_fit(im, (0, 0, im.width, im.height), tw, th)
            sheet.paste(tile, (x, y))
            m = metrics["probe_b"]["tiers"][mode][cid]
            sb = m["side_boxes"]
            draw.rectangle([x, y + th, x + tw, y + th + cap_h], fill=(32, 32, 36))
            col_txt = (130, 255, 160) if "PASS" in label else ((255, 140, 140) if "FAILS" in label else (240, 220, 150))
            draw.text((x + 6, y + th + 4), label, fill=col_txt, font=F_CAP)
            if view == "V2":
                sw = sb["calibrated_midwood_side_table"]
                sw_s = f" | midWood={sw['L']:.1f}L" if sw else ""
                draw.text(
                    (x + 6, y + th + 24),
                    f"top={sb['side_table_top']['L']:.2f}L match={sb['prop_matchbook']['L']:.1f}L{sw_s}",
                    fill=(210, 210, 210),
                    font=F_CAP,
                )
            else:
                sw = sb["calibrated_midwood_side_crate"]
                sw_s = f" | midWood={sw['L']:.1f}L" if sw else ""
                draw.text(
                    (x + 6, y + th + 24),
                    f"top={sb['side_crate_box1']['L']:.2f}/{sb['side_crate_box2']['L']:.2f}L 6pk={sb['prop_sixpack']['L']:.1f}L{sw_s}",
                    fill=(210, 210, 210),
                    font=F_CAP,
                )

    out_p = OUT / "sheet_b1_side_furniture_V2_V3.jpg"
    sheet.save(out_p, quality=92)
    print("Wrote", out_p)


def make_sheet_b2(metrics):
    """Sheet B2: Probe (b) V1 Seat View (rest + lamp_out) lock & Sal gate parity across candidates."""
    v1_ref = Image.open(REF_DIR / V1_FILE).convert("RGB")
    tw, th = 560, 315
    pad = 12
    cap_h = 48
    hdr_h = 56
    cols = 4
    rows = 2
    W = pad + cols * (tw + pad)
    H = hdr_h + pad + rows * (th + cap_h + pad)
    sheet = Image.new("RGB", (W, H), (22, 22, 24))
    draw = ImageDraw.Draw(sheet)
    draw.text(
        (pad, 14),
        "Call 243 Probe (b) — V1 Seat Table Lock, Sal Rest Gates & lamp_out Parity (2720x1530 -> 560x315, sx=sy=0.2059)",
        fill=(245, 245, 245),
        font=F_TITLE,
    )

    items = [
        ("ref_v1", None, "rest", "REF V1"),
        ("seat_rest", "B0_baseline", "rest", "B0_baseline rest (carried 5a49c07f)"),
        ("seat_rest", "B2_bounce_rebal", "rest", "B2_bounce_rebal rest (FAILS rail/Sal)"),
        ("seat_rest", "B3_wide_rebal", "rest", "B3_wide_rebal rest (FAILS table/Sal)"),
        ("seat_rest", "B4c_side_spots_v2v3", "rest", "B4c_side_spots_v2v3 rest (0.00L delta!)"),
        ("seat_off", "B0_baseline", "off", "B0_baseline lamp_out (dome=7.12L)"),
        ("seat_off", "B1_fill_boost", "off", "B1_fill_boost lamp_out (FAILS: 31.75L!)"),
        ("seat_off", "B4c_side_spots_v2v3", "off", "B4c_side_spots_v2v3 lamp_out (dome=7.12L!)"),
    ]

    for idx, (kind, cid, mode, label) in enumerate(items):
        r, c = divmod(idx, cols)
        x = pad + c * (tw + pad)
        y = hdr_h + pad + r * (th + cap_h + pad)
        if kind == "ref_v1":
            tile, sc = uniform_fit(v1_ref, (0, 0, v1_ref.width, v1_ref.height), tw, th)
            sheet.paste(tile, (x, y))
            draw.rectangle([x, y + th, x + tw, y + th + cap_h], fill=(35, 32, 24))
            draw.text((x + 6, y + th + 4), f"REF: {V1_FILE}", fill=(255, 220, 120), font=F_CAP)
            draw.text((x + 6, y + th + 24), f"box=[0,0,2720,1530] sx=sy={sc:.4f}", fill=(220, 220, 220), font=F_CAP)
        else:
            suf = "seat_rest" if kind == "seat_rest" else "seat_lamp_out"
            im = Image.open(RAW_B / f"{cid}_rough_{suf}.png").convert("RGB")
            tile, _ = uniform_fit(im, (0, 0, im.width, im.height), tw, th)
            sheet.paste(tile, (x, y))
            m = metrics["probe_b"]["tiers"]["rough"][cid]["seat"]
            dl = m["deltaVsBaselineL"]
            draw.rectangle([x, y + th, x + tw, y + th + cap_h], fill=(32, 32, 36))
            col_txt = (130, 255, 160) if ("0.00L" in label or "7.12L!" in label) else ((255, 140, 140) if "FAILS" in label else (240, 220, 150))
            draw.text((x + 6, y + th + 4), label, fill=col_txt, font=F_CAP)
            if kind == "seat_rest":
                draw.text(
                    (x + 6, y + th + 24),
                    f"dFelt={dl['felt_mid']:+.2f} dRail={dl['rail_R']:+.2f} dDome={dl['dome']:+.2f} dChin={dl['chin']:+.2f} D-C={m['dome_minus_chin']:.1f}",
                    fill=(210, 210, 210),
                    font=F_CAP,
                )
            else:
                draw.text(
                    (x + 6, y + th + 24),
                    f"lamp_out Sal dome = {m['lamp_out_dome']['L']:.2f}L (M144 ref 6.95L, B0 7.12L)",
                    fill=(210, 210, 210),
                    font=F_CAP,
                )

    out_p = OUT / "sheet_b2_seat_lock_and_lamp_out.jpg"
    sheet.save(out_p, quality=92)
    print("Wrote", out_p)


def main():
    metrics = json.loads((OUT / "metrics.json").read_text())
    make_sheet_a1(metrics)
    make_sheet_a2(metrics)
    make_sheet_b1(metrics)
    make_sheet_b2(metrics)


if __name__ == "__main__":
    main()
