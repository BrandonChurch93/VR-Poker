#!/usr/bin/env python3
"""Compose Trial L6 (Call 237 / M144) comparison sheets with strict uniform-scale cuts.

M144 Point 6(b): Every tile on every sheet is a plain uniform-scale cut (sx == sy,
asserted to < 0.5% tolerance — zero sideways squeeze or vertical stretch).
M144 Point 6(c): Labels report the rendered bounce intensity 1.176 (0.35x of 3.36).
M144 Point 5:    No numbers from Vince or Donnie stand-in eggs.
"""
import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path("/home/user/workspace/repo")
BENCH = ROOT / "pipeline/look/bench/call237_light"
RAW = BENCH / "raw"
V1_PATH = ROOT / "out/work/call237_refs/V1.png"

GATES = [
    ("dome", 4.0),
    ("forehead", 4.0),
    ("nose", 4.0),
    ("chin", 4.0),
    ("jacket_upper", 4.0),
    ("jacket_mid", 4.0),
    ("jacket_lower", 4.0),
    ("felt_mid", 2.0),
    ("felt_near_R", 2.0),
    ("rail_R", 2.0),
    ("prop_stack_bills", 2.0),
]

BG = (18, 19, 22)
PANEL_BG = (28, 30, 35)
TEXT = (238, 240, 244)
MUTED = (165, 170, 180)
PASS_C = (88, 214, 141)
FAIL_C = (236, 112, 99)
ACCENT = (245, 196, 98)


def load_font(size, bold=False):
    candidates = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
    ]
    for c in candidates:
        if Path(c).exists():
            return ImageFont.truetype(c, size)
    return ImageFont.load_default()


F_TITLE = load_font(26, bold=True)
F_SUB = load_font(16, bold=False)
F_COL = load_font(18, bold=True)
F_LABEL = load_font(14, bold=True)
F_SMALL = load_font(13, bold=False)


def uniform_cut(im: Image.Image, box, dst_w: int, dst_h: int) -> Image.Image:
    """Plain crop + uniform-scale resize. Asserts sx == sy (< 0.5% diff)."""
    x0, y0, x1, y1 = box
    src_w = x1 - x0
    src_h = y1 - y0
    sx = dst_w / src_w
    sy = dst_h / src_h
    rel_diff = abs(sx - sy) / max(sx, sy)
    assert rel_diff < 0.005, (
        f"Non-uniform tile scale detected: box={box} ({src_w}x{src_h}) -> "
        f"({dst_w}x{dst_h}), sx={sx:.4f}, sy={sy:.4f}, diff={rel_diff:.4f}"
    )
    return im.crop((x0, y0, x1, y1)).resize((dst_w, dst_h), Image.Resampling.LANCZOS)


def check_gates(m: dict, v1: dict):
    fails = []
    for k, tol in GATES:
        d = round(m[k]["L"] - v1[k]["L"], 1)
        if abs(d) > tol:
            fails.append(k)
    if not (14.0 <= m["dome_minus_chin"] <= 22.0):
        fails.append("dome-chin")
    return fails


def make_bracket_sheet(tier: str, metrics: dict, meta: dict, out_path: Path):
    v1 = metrics["V1"]
    rest = metrics["tiers"][tier]["rest"]
    cols = [
        ("V1", "V1 Approved Ref", V1_PATH, v1),
        ("L6a", "L6a  0.55x (Low)", RAW / f"rest.L6a.{tier}.png", rest["L6a"]),
        ("L6b", "L6b  0.78x (Low-Mid)", RAW / f"rest.L6b.{tier}.png", rest["L6b"]),
        ("L6c", "L6c  1.00x (CENTER)", RAW / f"rest.L6c.{tier}.png", rest["L6c"]),
        ("L6d", "L6d  1.30x (High)", RAW / f"rest.L6d.{tier}.png", rest["L6d"]),
    ]

    # Uniform-scale tile geometry (every single tile has exact sx == sy):
    # Row 1: Full 2720x1530 -> 512x288 (16:9, scale = 0.1882)
    # Row 2: Sal head+chest 600x750 -> 440x550 (4:5, scale = 0.7333)
    # Row 3: Sal face detail 440x330 -> 440x330 (4:3, scale = 1.0000)
    # Row 4: Tabletop lock 1560x780 -> 512x256 (2:1, scale = 0.3282)
    COL_W = 532
    PAD = 18
    HEADER_H = 104
    COL_HDR_H = 38
    R1_H = 288
    R2_H = 550
    R3_H = 330
    R4_H = 256
    CAP_H = 136
    GAP = 14

    W = PAD + len(cols) * (COL_W + PAD)
    H = HEADER_H + COL_HDR_H + R1_H + GAP + R2_H + GAP + R3_H + GAP + R4_H + GAP + CAP_H + PAD

    canvas = Image.new("RGB", (W, H), BG)
    draw = ImageDraw.Draw(canvas)

    t_meta = meta["tiers"][tier]
    avg_s = sum(r["seconds"] for r in t_meta["runs"]) / max(1, len(t_meta["runs"]))
    cost_str = (
        f"Rough cost: {t_meta['runs'][0]['drawCalls']} draw calls (+0 vs base), "
        f"{t_meta['shadowMaps']} shadow map (+0), {t_meta['spotLightsProd']} spots prod "
        f"({t_meta['spotLightsInBench']} in bench w/ wide=0), avg {avg_s:.1f}s/frame SwiftShader"
        if tier == "rough"
        else f"Film tier: 2720x1530 | {t_meta['shadowMaps']} shadow map | {t_meta['spotLightsProd']} spots prod | avg {avg_s:.1f}s/frame SwiftShader"
    )
    draw.text(
        (PAD, 14),
        f"Call 237 (M144) — Trial L6 Men's Light Bracket ({tier.upper()} tier, seed={meta['seed']})",
        fill=TEXT, font=F_TITLE,
    )
    draw.text(
        (PAD, 48),
        "Table lock: main spot 38 deg soft 0.22 at 0.43x (4.107 cd), wide=0, bounce=1.176 (0.35x of 3.36)  |  "
        "Men: 2 non-shadow spots/seat (top + back-set chest fill), 1 shared strength/seat, no egg numbers",
        fill=MUTED, font=F_SUB,
    )
    draw.text(
        (PAD, 72),
        f"{cost_str}  |  Uniform cuts (sx == sy): Full 0.188x, Head+Chest 0.733x, Face 1.000x, Tabletop 0.328x",
        fill=ACCENT, font=F_SMALL,
    )

    for idx, (cid, title, img_path, m) in enumerate(cols):
        x = PAD + idx * (COL_W + PAD)
        y = HEADER_H
        is_center = cid == "L6c"
        border = ACCENT if is_center else (55, 58, 66)
        draw.rectangle([x, y, x + COL_W, H - PAD], fill=PANEL_BG, outline=border, width=2 if is_center else 1)

        t_col = ACCENT if is_center else TEXT
        draw.text((x + 12, y + 9), title, fill=t_col, font=F_COL)
        fails = [] if cid == "V1" else check_gates(m, v1)
        if cid != "V1":
            badge = "12/12 PASS" if not fails else "BRACKET"
            b_col = PASS_C if not fails else MUTED
            draw.text((x + COL_W - 110, y + 11), badge, fill=b_col, font=F_LABEL)

        im = Image.open(img_path).convert("RGB")
        cy = y + COL_HDR_H

        t1 = uniform_cut(im, (0, 0, 2720, 1530), 512, 288)
        canvas.paste(t1, (x + (COL_W - 512) // 2, cy))
        cy += R1_H + GAP

        box_portrait = (1060, 360, 1660, 1110) if cid != "V1" else (1060, 340, 1660, 1090)
        t2 = uniform_cut(im, box_portrait, 440, 550)
        canvas.paste(t2, (x + (COL_W - 440) // 2, cy))
        cy += R2_H + GAP

        box_face = (1140, 380, 1580, 710) if cid != "V1" else (1140, 355, 1580, 685)
        t3 = uniform_cut(im, box_face, 440, 330)
        canvas.paste(t3, (x + (COL_W - 440) // 2, cy))
        cy += R3_H + GAP

        t4 = uniform_cut(im, (580, 750, 2140, 1530), 512, 256)
        canvas.paste(t4, (x + (COL_W - 512) // 2, cy))
        cy += R4_H + GAP

        bx = x + 12
        by = cy
        draw.text((bx, by), f"Head L*: dome {m['dome']['L']:.1f}  fore {m['forehead']['L']:.1f}  nose {m['nose']['L']:.1f}  chin {m['chin']['L']:.1f}", fill=TEXT, font=F_SMALL)
        by += 20
        draw.text((bx, by), f"dome-chin: {m['dome_minus_chin']:.1f} [14..22]  |  a*: {m['dome']['a']:.1f} / {m['forehead']['a']:.1f} / {m['nose']['a']:.1f} / {m['chin']['a']:.1f}", fill=MUTED, font=F_SMALL)
        by += 22
        draw.text((bx, by), f"Jacket L*: upper {m['jacket_upper']['L']:.1f}  mid {m['jacket_mid']['L']:.1f}  lower {m['jacket_lower']['L']:.1f}", fill=TEXT, font=F_SMALL)
        by += 22
        draw.text((bx, by), f"Table L*: felt {m['felt_mid']['L']:.1f}  nearR {m['felt_near_R']['L']:.1f}  railR {m['rail_R']['L']:.1f}  bills {m['prop_stack_bills']['L']:.1f}", fill=MUTED, font=F_SMALL)
        by += 22
        if cid != "V1":
            if not fails:
                draw.text((bx, by), "Rest gates: ALL 12/12 PASS (head, jacket, table, falloff)", fill=PASS_C, font=F_LABEL)
            else:
                draw.text((bx, by), f"Out of gate ({len(fails)}): " + ", ".join(fails), fill=FAIL_C, font=F_SMALL)
        else:
            draw.text((bx, by), "V1 target reference (head/jacket +-4, table +-2)", fill=ACCENT, font=F_SMALL)

    canvas.save(out_path, quality=93)
    print(f"Wrote {out_path} ({W}x{H})")


def make_states_sheet(metrics: dict, meta: dict, out_path: Path):
    states = [
        ("rest", "L6c  At Rest (0 deg)", "rest.L6c"),
        ("knock_sal", "L6c  knock_sal (-8.82 deg)", "knock_sal.L6c"),
        ("max_donnie", "L6c  max_donnie (+34.38 deg)", "max_donnie.L6c"),
        ("lamp_out", "L6c  lamp_out (0.00)", "lamp_out.L6c"),
    ]
    tiers = ["film", "rough"]

    COL_W = 532
    PAD = 18
    HEADER_H = 88
    TIER_HDR_H = 30
    COL_HDR_H = 34
    R1_H = 288
    R2_H = 440
    CAP_H = 56
    GAP = 12

    W = PAD + len(states) * (COL_W + PAD)
    BLOCK_H = TIER_HDR_H + COL_HDR_H + R1_H + GAP + R2_H + GAP + CAP_H + PAD
    H = HEADER_H + len(tiers) * BLOCK_H + PAD

    canvas = Image.new("RGB", (W, H), BG)
    draw = ImageDraw.Draw(canvas)

    draw.text(
        (PAD, 16),
        f"Call 237 (M144) — Trial L6c (1.00x) Lamp States: Film & Rough (seed={meta['seed']})",
        fill=TEXT, font=F_TITLE,
    )
    draw.text(
        (PAD, 50),
        "Men's spots follow lamp.position on swing and extinguish with lamp_out (Sal dome = 6.9)  |  "
        "Uniform-scale cuts: Full 0.188x (16:9), Sal Head+Chest 0.733x (600x600 -> 440x440, 1:1)",
        fill=MUTED, font=F_SUB,
    )

    for ti, tier in enumerate(tiers):
        ty0 = HEADER_H + ti * BLOCK_H
        draw.text((PAD, ty0 + 4), f"{tier.upper()} TIER", fill=ACCENT, font=F_COL)
        for idx, (sid, label, stem) in enumerate(states):
            x = PAD + idx * (COL_W + PAD)
            y = ty0 + TIER_HDR_H
            draw.rectangle([x, y, x + COL_W, y + COL_HDR_H + R1_H + GAP + R2_H + GAP + CAP_H], fill=PANEL_BG, outline=(55, 58, 66), width=1)
            draw.text((x + 12, y + 8), label, fill=TEXT, font=F_LABEL)

            im = Image.open(RAW / f"{stem}.{tier}.png").convert("RGB")
            m = metrics["tiers"][tier]["lamp_out"] if sid == "lamp_out" else metrics["tiers"][tier][sid]["L6c"]

            cy = y + COL_HDR_H
            t1 = uniform_cut(im, (0, 0, 2720, 1530), 512, 288)
            canvas.paste(t1, (x + (COL_W - 512) // 2, cy))
            cy += R1_H + GAP

            t2 = uniform_cut(im, (1060, 360, 1660, 960), 440, 440)
            canvas.paste(t2, (x + (COL_W - 440) // 2, cy))
            cy += R2_H + GAP

            bx = x + 12
            draw.text(
                (bx, cy),
                f"Sal dome {m['dome']['L']:.1f}  fore {m['forehead']['L']:.1f}  nose {m['nose']['L']:.1f}  chin {m['chin']['L']:.1f}",
                fill=TEXT, font=F_SMALL,
            )
            draw.text(
                (bx, cy + 20),
                f"Jacket u/m/l: {m['jacket_upper']['L']:.1f}/{m['jacket_mid']['L']:.1f}/{m['jacket_lower']['L']:.1f}  |  felt_mid {m['felt_mid']['L']:.1f}",
                fill=MUTED, font=F_SMALL,
            )

    canvas.save(out_path, quality=93)
    print(f"Wrote {out_path} ({W}x{H})")


def main():
    metrics = json.loads((BENCH / "metrics.json").read_text())
    meta = json.loads((BENCH / "run_meta.json").read_text())
    make_bracket_sheet("film", metrics, meta, BENCH / "call237_light_film.jpg")
    make_bracket_sheet("rough", metrics, meta, BENCH / "call237_light_rough.jpg")
    make_states_sheet(metrics, meta, BENCH / "call237_light_states.jpg")


if __name__ == "__main__":
    main()
