#!/usr/bin/env python3
"""Call 226 (M134 pts 1, 2, 5) BODY — Squared Italian shoulder corner sheet & metrics.

Renders V1, Before (57d54b77, headMount.scale=1.55, sloped cap), and After (Call 226,
squared padded sleeve cap, deltoid/bones held, 0 of 143 re-solved) side-by-side with
exact measured ruler ticks from the full-size 2720x1530 v1_rest.film.png committed
alongside this sheet.
"""
from __future__ import annotations

import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[4]
REFS = ROOT / "references" / "approved"
BEFORE = ROOT / "out" / "work" / "call226_body" / "before_57d54b77"
OUT = Path(__file__).resolve().parent


def load_font(size: int, bold: bool = False) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    candidates = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
    ]
    for p in candidates:
        if Path(p).exists():
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


PROPORTIONS = {
    "V1_seat_2720x1530": {
        "head_cheeks": {"y": 560, "x0": 1266, "x1": 1465, "px": 199},
        "head_ears": {"y": 520, "x0": 1256, "x1": 1471, "px": 215},
        "shoulder_corner": {"y": 700, "x0": 1126, "x1": 1602, "px": 476},
        "shoulder_deltoid": {"y": 760, "x0": 1102, "x1": 1630, "px": 528},
        "widest_sleeves": {"y": 820, "x0": 1072, "x1": 1661, "px": 589},
        "ratios": {
            "cheeks_over_corner": round(199 / 476, 3),
            "cheeks_over_deltoid": round(199 / 528, 3),
            "ears_over_corner": round(215 / 476, 3),
            "ears_over_deltoid": round(215 / 528, 3),
        },
    },
    "Before_57d54b77_2720x1530": {
        "head_cheeks": {"y": 560, "x0": 1261, "x1": 1455, "px": 194, "vs_V1_pct": round((194 - 199) / 199 * 100, 2)},
        "head_ears": {"y": 520, "x0": 1250, "x1": 1467, "px": 217, "vs_V1_pct": round((217 - 215) / 215 * 100, 2)},
        "shoulder_corner": {"y": 700, "x0": 1141, "x1": 1571, "px": 430, "vs_V1_pct": round((430 - 476) / 476 * 100, 2)},
        "shoulder_deltoid": {"y": 760, "x0": 1094, "x1": 1610, "px": 516, "vs_V1_pct": round((516 - 528) / 528 * 100, 2)},
        "widest_sleeves": {"y": 820, "x0": 1084, "x1": 1628, "px": 544, "vs_V1_pct": round((544 - 589) / 589 * 100, 2)},
        "ratios": {
            "cheeks_over_corner": round(194 / 430, 3),
            "cheeks_over_deltoid": round(194 / 516, 3),
            "ears_over_corner": round(217 / 430, 3),
            "ears_over_deltoid": round(217 / 516, 3),
        },
    },
    "After_Call226_corner_2720x1530": {
        "head_cheeks": {"y": 560, "x0": 1261, "x1": 1455, "px": 194, "vs_V1_pct": round((194 - 199) / 199 * 100, 2), "vs_57d54b77_px": 0},
        "head_ears": {"y": 520, "x0": 1250, "x1": 1467, "px": 217, "vs_V1_pct": round((217 - 215) / 215 * 100, 2), "vs_57d54b77_px": 0},
        "shoulder_corner": {"y": 700, "x0": 1121, "x1": 1594, "px": 473, "vs_V1_pct": round((473 - 476) / 476 * 100, 2), "vs_57d54b77_px": 43},
        "shoulder_deltoid": {"y": 760, "x0": 1094, "x1": 1610, "px": 516, "vs_V1_pct": round((516 - 528) / 528 * 100, 2), "vs_57d54b77_px": 0},
        "widest_sleeves": {"y": 820, "x0": 1084, "x1": 1628, "px": 544, "vs_V1_pct": round((544 - 589) / 589 * 100, 2), "vs_57d54b77_px": 0},
        "ratios": {
            "cheeks_over_corner": round(194 / 473, 3),
            "cheeks_over_deltoid": round(194 / 516, 3),
            "ears_over_corner": round(217 / 473, 3),
            "ears_over_deltoid": round(217 / 516, 3),
        },
    },
}


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    v1 = Image.open(REFS / "VR Poker - R4 V1 - 2720x1530.png").convert("RGB")
    before = Image.open(BEFORE / "v1_rest.film.png").convert("RGB")
    after = Image.open(OUT / "v1_rest.film.png").convert("RGB")

    W, H = 2040, 1020
    canvas = Image.new("RGB", (W, H), (18, 19, 22))
    draw = ImageDraw.Draw(canvas)

    f_title = load_font(22, bold=True)
    f_sub = load_font(15, bold=False)
    f_lbl = load_font(16, bold=True)
    f_txt = load_font(14, bold=False)

    draw.text(
        (28, 16),
        "Call 226 (M134 pts 1, 2, 5) BODY — Squared Padded Sleeve Cap (Corner 473 px vs V1 476 px, Deltoid/Bones Held)",
        fill=(242, 240, 234),
        font=f_title,
    )
    draw.text(
        (28, 48),
        "Cyan = cheeks (y=560) | Yellow = ears (y=520) | Green = shoulder corner (y=700) | Orange = deltoid (y=760) | Magenta = sleeves (y=820)",
        fill=(182, 184, 190),
        font=f_sub,
    )

    crop_box = (970, 360, 1720, 1150)
    specs = [
        ("V1 seat (2720x1530)", v1, PROPORTIONS["V1_seat_2720x1530"]),
        ("Before: 57d54b77 (sloped cap, corner 430 px)", before, PROPORTIONS["Before_57d54b77_2720x1530"]),
        ("After: Call 226 (padded cap, corner 473 px)", after, PROPORTIONS["After_Call226_corner_2720x1530"]),
    ]

    col_w = 640
    img_h = 650
    gap = 32
    x0 = 28
    y0 = 82

    colors = {
        "head_cheeks": (0, 235, 255),
        "head_ears": (255, 225, 60),
        "shoulder_corner": (95, 235, 115),
        "shoulder_deltoid": (255, 155, 55),
        "widest_sleeves": (235, 95, 225),
    }

    x_c0, y_c0, x_c1, y_c1 = crop_box
    for i, (title, full_im, pdata) in enumerate(specs):
        cx = x0 + i * (col_w + gap)
        draw.rectangle([cx, y0, cx + col_w, H - 20], fill=(26, 28, 32), outline=(58, 60, 68), width=1)
        draw.text((cx + 12, y0 + 10), title, fill=(240, 238, 230), font=f_lbl)

        crop = full_im.crop(crop_box).copy()
        scale = min((col_w - 16) / crop.width, img_h / crop.height)
        nw, nh = int(round(crop.width * scale)), int(round(crop.height * scale))
        crop = crop.resize((nw, nh), Image.Resampling.LANCZOS)
        cdraw = ImageDraw.Draw(crop)

        for key, col in colors.items():
            sp = pdata[key]
            lx0 = int(round((sp["x0"] - x_c0) * scale))
            lx1 = int(round((sp["x1"] - x_c0) * scale))
            ly = int(round((sp["y"] - y_c0) * scale))
            cdraw.line([(lx0, ly), (lx1, ly)], fill=col, width=3)
            cdraw.line([(lx0, ly - 8), (lx0, ly + 8)], fill=col, width=3)
            cdraw.line([(lx1, ly - 8), (lx1, ly + 8)], fill=col, width=3)

        px = cx + (col_w - nw) // 2
        py = y0 + 38
        canvas.paste(crop, (px, py))

        ty = py + nh + 12
        r = pdata["ratios"]
        ck = pdata["head_cheeks"]
        er = pdata["head_ears"]
        co = pdata["shoulder_corner"]
        dl = pdata["shoulder_deltoid"]
        sl = pdata["widest_sleeves"]
        ck_s = f"{ck['px']} px" + (f" ({ck['vs_V1_pct']:+.1f}%)" if "vs_V1_pct" in ck else "")
        er_s = f"{er['px']} px" + (f" ({er['vs_V1_pct']:+.1f}%)" if "vs_V1_pct" in er else "")
        draw.text((cx + 14, ty), f"Cheeks: {ck_s}   |   Ears: {er_s}", fill=(235, 235, 235), font=f_txt)
        ty += 22
        co_s = f"{co['px']} px" + (f" ({co['vs_V1_pct']:+.1f}%)" if "vs_V1_pct" in co else "")
        draw.text((cx + 14, ty), f"Corner: {co_s}   |   Deltoid: {dl['px']} px   |   Sleeves: {sl['px']} px", fill=(95, 235, 115) if i == 2 else (230, 230, 230), font=f_txt)
        ty += 24
        draw.text((cx + 14, ty), f"Cheeks/Corner: {r['cheeks_over_corner']:.3f}   |   Cheeks/Deltoid: {r['cheeks_over_deltoid']:.3f}", fill=(0, 235, 255), font=f_lbl)
        ty += 22
        draw.text((cx + 14, ty), f"Ears/Corner:   {r['ears_over_corner']:.3f}   |   Ears/Deltoid:   {r['ears_over_deltoid']:.3f}", fill=(255, 225, 60), font=f_lbl)
        ty += 24
        if i == 2:
            draw.text((cx + 14, ty), "143/143 moveSha identical (0 re-solves) | Deltoid & Sleeves 0 px delta", fill=(175, 225, 185), font=f_txt)
            ty += 20
            draw.text((cx + 14, ty), "headMount.scale=1.55 | eyeZ=1.3020 m | head_clear=0 pts | table=0", fill=(175, 225, 185), font=f_txt)
        elif i == 1:
            draw.text((cx + 14, ty), "Baseline before sleeve-cap pad (body silhouette unchanged vs dc0cc4ae)", fill=(180, 182, 190), font=f_txt)
        else:
            draw.text((cx + 14, ty), "Approved V1 target: corner 476 px (+/-5% = 452..500 px)", fill=(180, 182, 190), font=f_txt)

    sheet_path = OUT / "sheet_call226_corner.png"
    canvas.save(sheet_path)
    print(f"Saved {sheet_path} ({canvas.size})")

    metrics = {
        "call": "M134 Call 226 (pts 1, 2, 5)",
        "headMount_scale": 1.55,
        "full_frame_committed": "pipeline/look/bench/call226_body/v1_rest.film.png",
        "full_frame_size": [2720, 1530],
        "deterministic_sha256": {
            "sal_body_film_glb": "19b14387be22cc29e2dd3e84d95bc7eb94db3d64bcd9f9341afe349ccebb35ff",
            "record_seated_film_json": "97c8d683423bd2753e322957f970066c3cc5a5ff2ab9aa93df4557821f6963d4",
        },
        "reconciliation_pt2": {
            "summary": "Body silhouette at y=700/760/820 moved 0 px between dc0cc4ae and 57d54b77. Call 217's '0 px delta' was against its own scale=1.18 before-render measured with the clean jacket-edge rule at y=700/760/820, not against Call 213's dc0cc4ae typed numbers (442/533/553).",
            "what_moved": {
                "body": "0 px at y=700/760/820 (57d54b77 trunk.profile edits were at z>=1.18, projecting above y=640 and inside the sleeve cap)",
                "edge_rule_right_side": "Call 213's right-edge scan stopped on bright pink beaded-curtain beads outside Sal's jacket: y=700 x1=1582 (bead at x=1581) vs true jacket edge 1571 (+11 px); y=760 x1=1626 (bead at x=1623-1625) vs true edge 1610 (+16 px); y=810 x1=1632 (bead at x=1634) vs true edge 1627 (+5 px); plus 1 px on left at y=700/760 (1140/1093 vs 1141/1094).",
                "row_sleeves": "Call 213 measured sleeves at y=810 (true jacket span 1079..1627 = 548 px, reported 553 px); Call 217 measured at y=820 matching V1's row (1084..1628 = 544 px).",
            },
        },
        "corner_mend_pt5": {
            "target_V1_corner_px": 476,
            "allowed_5pct_band_px": [452, 500],
            "measured_corner_px": 473,
            "vs_V1_pct": -0.63,
            "deltoid_px_held": 516,
            "deltoid_delta_px": 0,
            "sleeves_px_held": 544,
            "sleeves_delta_px": 0,
            "bones_unchanged": True,
            "performances_checked": 143,
            "identical_moveSha_vs_57d54b77": "143 / 143 (0 re-solves)",
        },
        "clearances": {
            "head_clear_rest": {
                "shirt_points": 0,
                "tie_points": 0,
                "waistcoat_points": 0,
                "jacket_points": 0,
                "collarRimToSkin_m": [0.0061, 0.0079],
            },
            "table_points_gt_2mm": 0,
            "layers_points_gt_1mm": 0,
            "through_regressions_vs_57d54b77": 0,
            "armsInTrunk_upperSleeve_points": {"before_57d54b77": 64, "after_call226": 62},
            "armsInTrunk_hand_lowerSleeve_points": 0,
        },
        "wider_elbow_pose_cost": {
            "pose_edited": "poses.home (L.elbow / R.elbow) in pipeline/blender/sal/actions.json",
            "poses_affected": "150 / 218 poses (home + 149 poses inheriting home elbow; 150 on L, 97 on R)",
            "performances_affected": "117 / 143 performances (112 directly reference home; 117 reference home or a pose inheriting home's elbow)",
            "solve_cost": "Requires re-solving all 117 affected performances (full rebuild re-solves all 143 performances, ~4.5 min film + ~3 min rough + ~4.5 min determinism check) and re-verifying sleeveOutOfTrunk, sleeveAboveTableM, layers, through, and hand-covers-face clearances across every affected performance.",
            "untouched_in_call226": True,
        },
        "proportions": PROPORTIONS,
    }
    (OUT / "metrics.json").write_text(json.dumps(metrics, indent=2) + "\n")
    print(f"Saved {OUT / 'metrics.json'}")


if __name__ == "__main__":
    main()
