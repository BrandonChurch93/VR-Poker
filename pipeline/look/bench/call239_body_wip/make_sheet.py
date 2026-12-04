#!/usr/bin/env python3
"""Call 245 (M154) Sal body comparison sheets + true V1 width gate + full metrics.json.

Every reference tile is a plain uniform-scale cut (sx == sy) from references/approved/
explicitly naming its file, pixel box, and scale factor.
"""
from __future__ import annotations

import hashlib
import json
import os
import subprocess
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[4]
OUT = Path(__file__).resolve().parent
REF_V1 = ROOT / "references" / "approved" / "VR Poker - R4 V1 - 2720x1530.png"
REF_P1 = ROOT / "references" / "approved" / "VR Poker - R4 P1 - 2400x1792.png"
REST_PNG = OUT / "v1_rest.film.png"
SIP3_PNG = OUT / "sip3_worst.film.png"
ASK2_PNG = OUT / "ask2_worst.film.png"
DEAL3_PNG = OUT / "deal3_worst.film.png"
REC_FILM = ROOT / "out" / "work" / "sal" / "record.seated.film.json"
REC_ROUGH = ROOT / "out" / "work" / "sal" / "record.seated.rough.json"
GLB_FILM = ROOT / "out" / "work" / "sal" / "sal-body.film.glb"
GLB_ROUGH = ROOT / "out" / "work" / "sal" / "sal-body.rough.glb"

V1_SPANS = {700: 510, 760: 558, 820: 632, 840: 667}
ROWS = (700, 760, 820, 840)


def sha256_file(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def load_font(size: int) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    for p in (
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    ):
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


FONT_TITLE = load_font(22)
FONT_SUB = load_font(16)
FONT_SMALL = load_font(14)


def close1d(mask: np.ndarray, gap: int) -> np.ndarray:
    """Fill runs of False of length <= gap that lie between True pixels."""
    out = mask.copy()
    n = len(out)
    i = 0
    while i < n:
        if out[i]:
            j = i + 1
            while j < n and out[j]:
                j += 1
            k = j
            while k < n and not out[k] and (k - j) <= gap:
                k += 1
            if k < n and out[k] and (k - j) <= gap:
                out[j:k] = True
                i = k
            else:
                i = j
        else:
            i += 1
    return out


def measure_span_built(arr: np.ndarray, y: int) -> tuple[int, int, int]:
    """Pixel-edge span rule on a 2720x1530 built seat frame (M147 pt 8 / M154 pt 2)."""
    row = arr[y].astype(np.float32)
    R, G, B = row[:, 0], row[:, 1], row[:, 2]

    cloth_L = (
        ((G - B) <= 6.8)
        & ~(((G - B) >= 4.5) & ((R - B) >= 44.0))
        & ((R - G) >= 11.0)
        & (R >= 30.0)
    )
    cloth_L_stripe = ((G - B) <= 9.5) & ((R - G) >= 8.0) & (R >= 90.0)
    cL = close1d(cloth_L | (cloth_L_stripe & close1d(cloth_L, 5)), 3)

    xL = -1
    run = 0
    for x in range(1010, 1261):
        if cL[x]:
            run += 1
            if run >= 14:
                xL = x - 13
                break
        else:
            run = 0
    if xL > 1005:
        while xL > 1005 and cloth_L[xL - 1]:
            xL -= 1

    cloth_R_lit = ((R - G) >= 15.0) & ((R - G) <= 53.0) & ((G - B) <= 9.5) & (R >= 35.0)
    cloth_R_dark = (R < 35.0) & ((R - G) <= 18.0) & ((G - B) <= 10.0)
    cR = close1d(cloth_R_lit, 2)

    xR = -1
    run = 0
    for x in range(1710, 1519, -1):
        if cR[x]:
            run += 1
            if run >= 18:
                xR = x + 17
                break
        else:
            run = 0
    if xR >= 0:
        while xR < 1720 and (cloth_R_lit[xR + 1] or cloth_R_dark[xR + 1]):
            xR += 1

    span = (xR - xL + 1) if (xL >= 0 and xR >= 0) else 0
    return xL, xR, span


def uniform_crop_scale(img: Image.Image, box: tuple[int, int, int, int], scale: float) -> Image.Image:
    """Plain uniform-scale cut (sx == sy == scale) with exact LANCZOS resampling."""
    crop = img.crop(box)
    w = int(round(crop.width * scale))
    h = int(round(crop.height * scale))
    return crop.resize((w, h), Image.Resampling.LANCZOS)


def make_labeled_tile(tile: Image.Image, title: str, subtitle: str) -> Image.Image:
    pad = 12
    tmp = ImageDraw.Draw(Image.new("RGB", (10, 10)))
    sub_w = tmp.textlength(subtitle, font=FONT_SMALL)
    lines = [subtitle]
    if sub_w > tile.width and " | " in subtitle:
        lines = subtitle.split(" | ")
    elif sub_w > tile.width and ", " in subtitle:
        parts = subtitle.split(", ")
        mid = len(parts) // 2
        lines = [", ".join(parts[:mid]), ", ".join(parts[mid:])]
    hdr = 56 + (len(lines) - 1) * 18
    canvas = Image.new("RGB", (tile.width + 2 * pad, tile.height + hdr + pad), (22, 22, 26))
    draw = ImageDraw.Draw(canvas)
    draw.text((pad, 8), title, fill=(245, 245, 245), font=FONT_TITLE)
    for idx, ln in enumerate(lines):
        draw.text((pad, 34 + idx * 18), ln, fill=(195, 200, 210), font=FONT_SMALL)
    canvas.paste(tile, (pad, hdr))
    return canvas


def hstack(tiles: list[Image.Image], header: str, footer_lines: list[str] | None = None) -> Image.Image:
    gap = 16
    pad = 18
    hdr = 44
    ftr = (len(footer_lines) * 22 + 16) if footer_lines else 0
    total_w = sum(t.width for t in tiles) + gap * (len(tiles) - 1) + 2 * pad
    max_h = max(t.height for t in tiles)
    canvas = Image.new("RGB", (total_w, hdr + max_h + ftr + pad), (14, 14, 18))
    draw = ImageDraw.Draw(canvas)
    draw.text((pad, 10), header, fill=(255, 255, 255), font=FONT_TITLE)
    x = pad
    for t in tiles:
        canvas.paste(t, (x, hdr))
        x += t.width + gap
    if footer_lines:
        y = hdr + max_h + 10
        for line in footer_lines:
            draw.text((pad, y), line, fill=(215, 220, 230), font=FONT_SUB)
            y += 22
    return canvas


def vstack(blocks: list[Image.Image], header: str) -> Image.Image:
    gap = 18
    pad = 16
    hdr = 44
    max_w = max(b.width for b in blocks)
    total_h = hdr + sum(b.height for b in blocks) + gap * (len(blocks) - 1) + pad
    canvas = Image.new("RGB", (max_w + 2 * pad, total_h), (10, 10, 14))
    draw = ImageDraw.Draw(canvas)
    draw.text((pad, 10), header, fill=(255, 255, 255), font=FONT_TITLE)
    y = hdr
    for b in blocks:
        canvas.paste(b, (pad, y))
        y += b.height + gap
    return canvas


def main() -> None:
    v1_img = Image.open(REF_V1).convert("RGB")
    p1_img = Image.open(REF_P1).convert("RGB")
    rest_img = Image.open(REST_PNG).convert("RGB")
    sip3_img = Image.open(SIP3_PNG).convert("RGB")
    ask2_img = Image.open(ASK2_PNG).convert("RGB")
    deal3_img = Image.open(DEAL3_PNG).convert("RGB")

    rest_arr = np.array(rest_img)
    v1_size = v1_img.size
    rest_size = rest_img.size
    assert v1_size == rest_size, f"Expected 2720x1530, got V1={v1_size}, seat={rest_size}"

    # 1. Width gate against V1 true spans {700: 510, 760: 558, 820: 632, 840: 667} (M154 pt 2)
    print("=== M154 PT 2 WIDTH GATE (AGAINST V1 TRUE SPANS) ===")
    print(f"V1 reference: {REF_V1.relative_to(ROOT)} ({v1_size[0]}x{v1_size[1]}, scale=1.0000)")
    print(f"V1 true spans: {V1_SPANS}")

    widths_out = {}
    all_pass = True
    footer_rows = [f"V1 true spans: {V1_SPANS}  |  Built measured with pixel-edge rule (M154 pt 2)"]
    for y in ROWS:
        rxL, rxR, r_span = measure_span_built(rest_arr, y)
        v_span = V1_SPANS[y]
        pct = (r_span - v_span) / v_span * 100.0
        passed = abs(pct) <= 5.0
        all_pass = all_pass and passed
        widths_out[str(y)] = {
            "v1_span": v_span,
            "built_xL": rxL,
            "built_xR": rxR,
            "built_span": r_span,
            "pct_vs_v1": round(pct, 2),
            "within_5pct_v1": passed,
        }
        line = f"  row {y}: Built={r_span}px [{rxL}..{rxR}] | V1={v_span}px ({pct:+.2f}%) | {'PASS' if passed else 'FAIL'}"
        print(line)
        footer_rows.append(line.strip())

    # 2. Sheet 1: Overview (V1 vs Built vs P1, uniform scale sx == sy)
    seat_box = (960, 380, 1780, 960)
    p1_w, p1_h = p1_img.size
    p1_box_ov = (int(p1_w * 0.08), int(p1_h * 0.04), int(p1_w * 0.92), int(p1_h * 0.64))
    p1_ov_scale = 580.0 / (p1_box_ov[3] - p1_box_ov[1])

    sheet_ov = hstack(
        [
            make_labeled_tile(
                uniform_crop_scale(v1_img, seat_box, 1.0),
                "V1 Reference (VR Poker - R4 V1 - 2720x1530.png)",
                f"box={seat_box}, uniform scale=1.0000 (sx==sy)",
            ),
            make_labeled_tile(
                uniform_crop_scale(rest_img, seat_box, 1.0),
                "Built Film (v1_rest.film.png)",
                f"box={seat_box}, uniform scale=1.0000 (sx==sy)",
            ),
            make_labeled_tile(
                uniform_crop_scale(p1_img, p1_box_ov, p1_ov_scale),
                "P1 Reference (VR Poker - R4 P1 - 2400x1792.png)",
                f"box={p1_box_ov}, uniform scale={p1_ov_scale:.4f} (sx==sy)",
            ),
        ],
        "Call 245 (M154) — Sal Body Overview (Uniform Scale)",
        footer_rows,
    )
    sheet_ov.save(OUT / "sheet_overview.png")

    # 3. Sheet 2: Chest & Shoulders 2x
    chest_box = (1160, 620, 1580, 910)
    p1_chest_box = (int(p1_w * 0.04), int(p1_h * 0.24), int(p1_w * 0.34), int(p1_h * 0.58))
    p1_chest_scale = 580.0 / (p1_chest_box[3] - p1_chest_box[1])

    row_chest = hstack(
        [
            make_labeled_tile(
                uniform_crop_scale(v1_img, chest_box, 2.0),
                "V1 Chest 2x (VR Poker - R4 V1 - 2720x1530.png)",
                f"box={chest_box}, uniform scale=2.0000 (sx==sy)",
            ),
            make_labeled_tile(
                uniform_crop_scale(rest_img, chest_box, 2.0),
                "Built Chest 2x (v1_rest.film.png)",
                f"box={chest_box}, uniform scale=2.0000 (sx==sy)",
            ),
            make_labeled_tile(
                uniform_crop_scale(p1_img, p1_chest_box, p1_chest_scale),
                "P1 Chest (VR Poker - R4 P1 - 2400x1792.png)",
                f"box={p1_chest_box}, uniform scale={p1_chest_scale:.4f} (sx==sy)",
            ),
        ],
        "Front of Chest at 2x (broad lapels, pink pocket square in breast pocket, rolled collar, tie under vest V, dark dot-weave vest)",
    )
    sh_box = (1030, 560, 1700, 770)
    row_sh = hstack(
        [
            make_labeled_tile(
                uniform_crop_scale(v1_img, sh_box, 2.0),
                "V1 Shoulders 2x (VR Poker - R4 V1 - 2720x1530.png)",
                f"box={sh_box}, uniform scale=2.0000 (sx==sy)",
            ),
            make_labeled_tile(
                uniform_crop_scale(rest_img, sh_box, 2.0),
                "Built Shoulders 2x (v1_rest.film.png)",
                f"box={sh_box}, uniform scale=2.0000 (sx==sy)",
            ),
        ],
        "Shoulders' Line at 2x (continuous slope, viewer-right sleeve-head smoothed)",
    )
    vstack([row_chest, row_sh], "Call 245 (M154) — Chest & Shoulders 2x Verification").save(
        OUT / "sheet_chest_shoulders_2x.png"
    )

    # 4. Sheet 3: M154 pt 4 exact 3x boxes side by side (sx == sy == 3.0000)
    def pair_3x(box: tuple[int, int, int, int], label: str) -> Image.Image:
        return hstack(
            [
                make_labeled_tile(
                    uniform_crop_scale(v1_img, box, 3.0),
                    f"V1 {label} 3x",
                    f"VR Poker - R4 V1 - 2720x1530.png | box={box}, scale=3.0000 (sx==sy)",
                ),
                make_labeled_tile(
                    uniform_crop_scale(rest_img, box, 3.0),
                    f"Built {label} 3x",
                    f"v1_rest.film.png | box={box}, scale=3.0000 (sx==sy)",
                ),
            ],
            f"M154 pt 4 — {label} at 3x (box={box})",
        )

    b_lapL = pair_3x((1180, 640, 1330, 820), "Left Lapel & Notch")
    b_lapR = pair_3x((1430, 640, 1600, 850), "Right Lapel, Notch & Pocket Square")
    b_col = pair_3x((1270, 640, 1450, 710), "Collar Under Chin")
    b_full = pair_3x((1200, 620, 1540, 900), "Full Chest Front (Collar Points, Tie Under Vest V, Waistcoat)")
    vstack([b_lapL, b_lapR, b_col, b_full], "Call 245 (M154 pt 4) — Exact 3x Chest Boxes Verification").save(
        OUT / "sheet_chest_3x.png"
    )

    # 5. Sheet 4: Forearms, Elbows & Cuffs (2x + M154 pt 5 viewer-right cuff 3x close-up)
    vl_box = (980, 670, 1340, 945)
    vr_box = (1420, 670, 1740, 945)
    cuff_r_box = (1540, 815, 1680, 935)

    row_vl = hstack(
        [
            make_labeled_tile(
                uniform_crop_scale(v1_img, vl_box, 2.0),
                "V1 Viewer-Left Arm 2x (VR Poker - R4 V1 - 2720x1530.png)",
                f"box={vl_box}, uniform scale=2.0000 (sx==sy)",
            ),
            make_labeled_tile(
                uniform_crop_scale(rest_img, vl_box, 2.0),
                "Built Viewer-Left Arm 2x (v1_rest.film.png)",
                f"box={vl_box}, uniform scale=2.0000 (sx==sy)",
            ),
        ],
        "M154 pt 5 — Viewer-Left Forearm, Elbow Bend, Straight UV Pinstripes & Closed Cuff",
    )
    row_vr = hstack(
        [
            make_labeled_tile(
                uniform_crop_scale(v1_img, vr_box, 2.0),
                "V1 Viewer-Right Arm 2x",
                f"VR Poker - R4 V1 - 2720x1530.png | box={vr_box}, scale=2.0000 (sx==sy)",
            ),
            make_labeled_tile(
                uniform_crop_scale(rest_img, vr_box, 2.0),
                "Built Viewer-Right Arm 2x",
                f"v1_rest.film.png | box={vr_box}, scale=2.0000 (sx==sy)",
            ),
        ],
        "M154 pt 5 — Viewer-Right Forearm on Rail",
    )
    row_cuff_r = hstack(
        [
            make_labeled_tile(
                uniform_crop_scale(v1_img, cuff_r_box, 3.0),
                "V1 Viewer-Right Cuff 3x",
                f"VR Poker - R4 V1 - 2720x1530.png | box={cuff_r_box}, scale=3.0000 (sx==sy)",
            ),
            make_labeled_tile(
                uniform_crop_scale(rest_img, cuff_r_box, 3.0),
                "Built Viewer-Right Cuff 3x",
                f"v1_rest.film.png | box={cuff_r_box}, scale=3.0000 (sx==sy)",
            ),
        ],
        "M154 pt 5 — Viewer-Right Cuff Close-Up at 3x",
    )
    vstack([row_vl, row_vr, row_cuff_r], "Call 245 (M154) — Forearms, Elbows & Cuffs Verification").save(
        OUT / "sheet_arms_cuffs_2x.png"
    )

    # 6. Sheet 5: Worst-step seat stills (sip.3 step 9, ask-for-cards.2 step 10, deal.3 step 8)
    act_box = (960, 440, 1780, 990)
    sheet_worst = hstack(
        [
            make_labeled_tile(
                uniform_crop_scale(sip3_img, act_box, 1.0),
                "sal.action.sip.3 — step 9 (worst upperSleeve)",
                f"sip3_worst.film.png | box={act_box}, scale=1.0000 (sx==sy)",
            ),
            make_labeled_tile(
                uniform_crop_scale(ask2_img, act_box, 1.0),
                "sal.action.ask-for-cards.2 — step 10 (worst upperSleeve)",
                f"ask2_worst.film.png | box={act_box}, scale=1.0000 (sx==sy)",
            ),
            make_labeled_tile(
                uniform_crop_scale(deal3_img, act_box, 1.0),
                "sal.action.deal.3 — step 8 (worst hand R in hand L)",
                f"deal3_worst.film.png | box={act_box}, scale=1.0000 (sx==sy)",
            ),
        ],
        "M147 pt 5 & M154 pt 6 — Worst-Step Seat Stills (sip.3, ask-for-cards.2, deal.3)",
    )
    sheet_worst.save(OUT / "sheet_worst_stills.png")

    # 7. Collect ALL measured clearance/check metrics into metrics.json
    rec_film = json.loads(REC_FILM.read_text())
    rec_rough = json.loads(REC_ROUGH.read_text())

    def summarize_record(rec: dict) -> dict:
        a = rec["actions"]
        perfs = a["performances"]
        by_name = {p["name"]: p for p in perfs}
        layers_key = next(k for k in a if k.startswith("layers ("))
        through_key = next(k for k in a if k.startswith("through ("))
        table_key = next(k for k in a if k.startswith("table ("))
        arms_key = next(k for k in a if k.startswith("armsInTrunk ("))
        arms_rest_key = next(k for k in a if k.startswith("armsInTrunkAtRest ("))

        max_hih = max((max(p["handInHeadM"]["L"], p["handInHeadM"]["R"]), p["name"]) for p in perfs)
        max_hcf = max((max(p["handCoversFaceShare"]["L"], p["handCoversFaceShare"]["R"]), p["name"]) for p in perfs)
        max_hom = max((max(p["handOverMouthLineM"]["L"], p["handOverMouthLineM"]["R"]), p["name"]) for p in perfs)

        def pick_perf(name: str) -> dict:
            p = by_name[name]
            return {
                "name": p["name"],
                "steps": p["steps"],
                "layersWorstM": p["layersWorstM"],
                "layerPointsThrough": p["layerPointsThrough"],
                "throughWorstM": p["throughWorstM"],
                "throughPoints": p["throughPoints"],
                "tableWorstM": p["tableWorstM"],
                "tablePointsIn": p["tablePointsIn"],
                "tableWorstIn": p.get("tableWorstIn", ""),
                "inTrunkM": p["inTrunkM"],
                "inTrunkPoints": p["inTrunkPoints"],
                "upperSleeveDeepestStep": p.get("upperSleeveDeepestStep"),
                "handInHeadM": p["handInHeadM"],
                "handInHeadPoints": p["handInHeadPoints"],
                "handCoversFaceShare": p["handCoversFaceShare"],
                "handOverMouthLineM": p["handOverMouthLineM"],
                "touch": p.get("touch", {}),
            }

        return {
            "totals": rec["totals"],
            "laughBeat": rec["laughBeat"],
            "collar": {
                "topZ": rec["collar"]["topZ"],
                "baseZ": rec["collar"]["baseZ"],
                "coversHeadCutByM": rec["collar"]["coversHeadCutByM"],
            },
            "performancesCount": a["count"],
            "stepsSolved": a["stepsSolved"],
            "layers": a[layers_key],
            "through": a[through_key],
            "table": a[table_key],
            "armsInTrunk": a[arms_key],
            "armsInTrunkAtRest": a[arms_rest_key],
            "maxHandInHead": {"depthM": max_hih[0], "performance": max_hih[1]},
            "maxHandCoversFaceShare": {"share": max_hcf[0], "performance": max_hcf[1]},
            "maxHandOverMouthLineM": {"depthM": max_hom[0], "performance": max_hom[1]},
            "spotChecks": {
                "sip.3": pick_perf("sal.action.sip.3"),
                "ask-for-cards.2": pick_perf("sal.action.ask-for-cards.2"),
                "clippers.skin": pick_perf("sal.answer.use.clippers.skin.sal.1"),
                "deal.3": pick_perf("sal.action.deal.3"),
            },
        }

    def run_cmd(cmd: list[str]) -> dict:
        p = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True)
        return {
            "cmd": " ".join(cmd),
            "exitCode": p.returncode,
            "passed": p.returncode == 0,
            "stdoutTail": p.stdout.strip().splitlines()[-14:],
            "stderrTail": p.stderr.strip().splitlines()[-4:] if p.stderr.strip() else [],
        }

    film_sha = sha256_file(GLB_FILM)
    rec_sha = sha256_file(REC_FILM)
    metrics = {
        "call": "Call 245 (M154) on top of 09cee5d8",
        "widthGate": {
            "rule": "pixel-edge rule on built seat frame against V1 true spans (M154 pt 2)",
            "v1ReferenceFile": str(REF_V1.relative_to(ROOT)),
            "v1NativeSize": list(v1_size),
            "seatFrameSize": list(rest_size),
            "v1SpansUsedForGate": V1_SPANS,
            "rows": widths_out,
            "allWithin5PctOfV1": all_pass,
        },
        "hashes": {
            "filmGlbSha256": film_sha,
            "roughGlbSha256": sha256_file(GLB_ROUGH),
            "recordFilmSha256": rec_sha,
        },
        "clearances": {
            "film": summarize_record(rec_film),
            "rough": summarize_record(rec_rough),
        },
        "checks": {
            "bodyWindingFilm": run_cmd(["python3", str(OUT / "check_body_winding.py"), str(GLB_FILM)]),
            "bodyWindingRough": run_cmd(["python3", str(OUT / "check_body_winding.py"), str(GLB_ROUGH)]),
            "tsc": run_cmd(["npx", "tsc", "--noEmit"]),
            "vitestSal": run_cmd([
                "npx", "vitest", "run",
                "tests/blender.sal.test.ts",
                "tests/scene.sal.loading.test.ts",
                "tests/faces.body.sal.test.ts",
            ]),
        },
    }
    (OUT / "metrics.json").write_text(json.dumps(metrics, indent=2) + "\n")
    print(f"\nWrote sheets + metrics.json -> {OUT}")


if __name__ == "__main__":
    main()
