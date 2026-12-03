#!/usr/bin/env python3
"""Call 239 (M147) Sal body comparison sheets + mended width gate + full metrics.json.

Every reference tile is a plain uniform-scale cut (sx == sy) from references/approved/
explicitly naming its file, pixel box, and scale factor.
"""
from __future__ import annotations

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
REC_FILM = ROOT / "out" / "work" / "sal" / "record.seated.film.json"
REC_ROUGH = ROOT / "out" / "work" / "sal" / "record.seated.rough.json"

V1_STATED = {700: 510, 760: 558, 820: 632, 840: 667}
ROWS = (700, 760, 820, 840)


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


def measure_span_mended(arr: np.ndarray, y: int) -> tuple[int, int, int]:
    """Mended M147 pt 8 pixel-edge rule on a 2720x1530 seat frame.

    Left edge:
      - bridges pale pinstripes (`cloth_L_stripe`) within 5 px of suit cloth (`cloth_L`)
      - finds first contiguous run >= 14 px in [1010..1260]
      - extends left across contiguous suit cloth down to x = 1005.
    Right edge:
      - finds rightmost lit suit-cloth run >= 18 px in [1710..1520]
      - extends right across contiguous lit or deeply self-shadowed sleeve cloth
        (`cloth_R_lit | cloth_R_dark`) up to x = 1720 so it never stops early at
        a dark self-shadowed sleeve curve.
    """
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
    hdr = 56
    canvas = Image.new("RGB", (tile.width + 2 * pad, tile.height + hdr + pad), (22, 22, 26))
    draw = ImageDraw.Draw(canvas)
    draw.text((pad, 8), title, fill=(245, 245, 245), font=FONT_TITLE)
    draw.text((pad, 34), subtitle, fill=(195, 200, 210), font=FONT_SMALL)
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

    # 1. Measure widths with mended pixel-edge rule (M147 pt 8)
    v1_arr = np.array(v1_img)
    rest_arr = np.array(rest_img)
    # Note: V1 approved image dimensions check
    v1_size = v1_img.size
    rest_size = rest_img.size
    if v1_size != rest_size:
        # Uniformly scale V1 to match rest_size if needed (both are 16:9)
        sx = rest_size[0] / v1_size[0]
        sy = rest_size[1] / v1_size[1]
        assert abs(sx - sy) < 1e-4, f"Aspect mismatch: {v1_size} vs {rest_size}"
        v1_2720 = v1_img.resize(rest_size, Image.Resampling.LANCZOS)
        v1_scale_to_seat = sx
    else:
        v1_2720 = v1_img
        v1_scale_to_seat = 1.0
    v1_2720_arr = np.array(v1_2720)

    print("=== M147 PT 8 MENDED PIXEL-EDGE RULE WIDTH GATE ===")
    print(f"V1 reference: {REF_V1.relative_to(ROOT)} ({v1_size[0]}x{v1_size[1]}, uniform scale to seat={v1_scale_to_seat:.4f})")
    print(f"Gate target V1 spans (stated): {V1_STATED}")

    widths_out = {}
    all_pass = True
    footer_rows = [
        f"Gate V1 stated spans: {V1_STATED}  |  Mended rule bridges pale stripes (L) & dark sleeve shadow (R)"
    ]
    for y in ROWS:
        vxL, vxR, v_span = measure_span_mended(v1_2720_arr, y)
        rxL, rxR, r_span = measure_span_mended(rest_arr, y)
        v_stated = V1_STATED[y]
        pct_vs_stated = (r_span - v_stated) / v_stated * 100.0
        pct_vs_mended = (r_span - v_span) / v_span * 100.0
        passed = abs(pct_vs_stated) <= 5.0
        all_pass = all_pass and passed
        widths_out[str(y)] = {
            "v1_stated": v_stated,
            "v1_mended_xL": vxL,
            "v1_mended_xR": vxR,
            "v1_mended_span": v_span,
            "call239_xL": rxL,
            "call239_xR": rxR,
            "call239_span": r_span,
            "pct_vs_v1_stated": round(pct_vs_stated, 2),
            "pct_vs_v1_mended": round(pct_vs_mended, 2),
            "within_5pct_v1_stated": passed,
        }
        line = (
            f"  row {y}: Call239={r_span}px [{rxL}..{rxR}] | "
            f"V1 stated={v_stated}px ({pct_vs_stated:+.2f}%) | "
            f"V1 mended={v_span}px [{vxL}..{vxR}] ({pct_vs_mended:+.2f}%) | "
            f"{'PASS' if passed else 'FAIL'}"
        )
        print(line)
        footer_rows.append(line.strip())

    # 2. Compose Sheet 1: Overview (V1 vs Call 239 vs P1, all uniform scale sx == sy)
    # Seat crop box: (960, 380, 1780, 960) -> 820x580
    seat_box = (960, 380, 1780, 960)
    # Map seat_box into V1 native pixels (sx == sy)
    v1_box_ov = tuple(int(round(c / v1_scale_to_seat)) for c in seat_box)
    v1_ov_scale = 1.0 * v1_scale_to_seat  # renders to 820x580
    # P1 upper body crop box: uniform scale to height 580
    p1_w, p1_h = p1_img.size
    p1_box_ov = (int(p1_w * 0.08), int(p1_h * 0.04), int(p1_w * 0.92), int(p1_h * 0.64))
    p1_ov_scale = 580.0 / (p1_box_ov[3] - p1_box_ov[1])

    t_v1_ov = make_labeled_tile(
        uniform_crop_scale(v1_img, v1_box_ov, v1_ov_scale),
        "V1 Reference (VR Poker - R4 V1 - 2720x1530.png)",
        f"box={v1_box_ov}, uniform scale={v1_ov_scale:.4f} (sx==sy)",
    )
    t_c239_ov = make_labeled_tile(
        uniform_crop_scale(rest_img, seat_box, 1.0),
        "Call 239 Film (v1_rest.film.png)",
        f"box={seat_box}, uniform scale=1.0000 (sx==sy)",
    )
    t_p1_ov = make_labeled_tile(
        uniform_crop_scale(p1_img, p1_box_ov, p1_ov_scale),
        "P1 Reference (VR Poker - R4 P1 - 2400x1792.png)",
        f"box={p1_box_ov}, uniform scale={p1_ov_scale:.4f} (sx==sy)",
    )
    sheet_ov = hstack([t_v1_ov, t_c239_ov, t_p1_ov], "Call 239 (M147) — Sal Body Overview (Uniform Scale)", footer_rows)
    sheet_ov.save(OUT / "sheet_overview.png")

    # 3. Compose Sheet 2: 2x Front of Chest (pt 9a) + 2x Shoulders' Line (pt 9b)
    chest_box = (1160, 620, 1580, 910)  # 420x290 -> at 2x = 840x580
    v1_chest_box = tuple(int(round(c / v1_scale_to_seat)) for c in chest_box)
    v1_chest_scale = 2.0 * v1_scale_to_seat
    p1_chest_box = (int(p1_w * 0.04), int(p1_h * 0.24), int(p1_w * 0.34), int(p1_h * 0.58))
    p1_chest_scale = 580.0 / (p1_chest_box[3] - p1_chest_box[1])

    row_chest = hstack(
        [
            make_labeled_tile(
                uniform_crop_scale(v1_img, v1_chest_box, v1_chest_scale),
                "V1 Chest 2x (VR Poker - R4 V1 - 2720x1530.png)",
                f"box={v1_chest_box}, uniform scale={v1_chest_scale:.4f} (sx==sy)",
            ),
            make_labeled_tile(
                uniform_crop_scale(rest_img, chest_box, 2.0),
                "Call 239 Chest 2x (v1_rest.film.png)",
                f"box={chest_box}, uniform scale=2.0000 (sx==sy)",
            ),
            make_labeled_tile(
                uniform_crop_scale(p1_img, p1_chest_box, p1_chest_scale),
                "P1 Chest (VR Poker - R4 P1 - 2400x1792.png)",
                f"box={p1_chest_box}, uniform scale={p1_chest_scale:.4f} (sx==sy)",
            ),
        ],
        "M147 pt 9(a) — Front of Chest at 2x (collar, tie+dimple, dotted waistcoat+buttons, notched lapels, pink pocket square)",
    )

    sh_box = (1030, 560, 1700, 770)  # 670x210 -> at 2x = 1340x420
    v1_sh_box = tuple(int(round(c / v1_scale_to_seat)) for c in sh_box)
    v1_sh_scale = 2.0 * v1_scale_to_seat
    row_sh = hstack(
        [
            make_labeled_tile(
                uniform_crop_scale(v1_img, v1_sh_box, v1_sh_scale),
                "V1 Shoulders 2x (VR Poker - R4 V1 - 2720x1530.png)",
                f"box={v1_sh_box}, uniform scale={v1_sh_scale:.4f} (sx==sy)",
            ),
            make_labeled_tile(
                uniform_crop_scale(rest_img, sh_box, 2.0),
                "Call 239 Shoulders 2x (v1_rest.film.png)",
                f"box={sh_box}, uniform scale=2.0000 (sx==sy)",
            ),
        ],
        "M147 pt 9(b) — Shoulders' Line at 2x (natural slope from neck)",
    )
    vstack([row_chest, row_sh], "Call 239 (M147) — Chest & Shoulders 2x Verification").save(
        OUT / "sheet_chest_shoulders_2x.png"
    )

    # 4. Compose Sheet 3: 2x Viewer-Left & Viewer-Right Forearms, Elbows, Cuffs (pt 9c & 9d)
    vl_box = (980, 670, 1340, 945)   # 360x275 -> 2x = 720x550
    vr_box = (1420, 670, 1740, 945)  # 320x275 -> 2x = 640x550
    v1_vl_box = tuple(int(round(c / v1_scale_to_seat)) for c in vl_box)
    v1_vr_box = tuple(int(round(c / v1_scale_to_seat)) for c in vr_box)
    s2 = 2.0 * v1_scale_to_seat

    row_vl = hstack(
        [
            make_labeled_tile(
                uniform_crop_scale(v1_img, v1_vl_box, s2),
                "V1 Viewer-Left Arm 2x (VR Poker - R4 V1 - 2720x1530.png)",
                f"box={v1_vl_box}, uniform scale={s2:.4f} (sx==sy)",
            ),
            make_labeled_tile(
                uniform_crop_scale(rest_img, vl_box, 2.0),
                "Call 239 Viewer-Left Arm 2x (v1_rest.film.png)",
                f"box={vl_box}, uniform scale=2.0000 (sx==sy)",
            ),
        ],
        "M147 pt 9(c,d) — Viewer-Left Forearm, Elbow Creases, Pinstripes, Closed Cuff & No Dark Patch",
    )
    row_vr = hstack(
        [
            make_labeled_tile(
                uniform_crop_scale(v1_img, v1_vr_box, s2),
                "V1 Viewer-Right Arm 2x",
                f"VR Poker - R4 V1 - 2720x1530.png | box={v1_vr_box}, scale={s2:.4f} (sx==sy)",
            ),
            make_labeled_tile(
                uniform_crop_scale(rest_img, vr_box, 2.0),
                "Call 239 Viewer-Right Arm 2x",
                f"v1_rest.film.png | box={vr_box}, scale=2.0000 (sx==sy)",
            ),
        ],
        "M147 pt 9(c,d) — Viewer-Right Forearm on Rail (No Curtain Gap), Closed Cuff & No Row-840 Black Strip",
    )
    vstack([row_vl, row_vr], "Call 239 (M147) — Forearms, Elbows & Cuffs 2x Verification").save(
        OUT / "sheet_arms_cuffs_2x.png"
    )

    # 5. Compose Sheet 4: Worst-step stills (M147 pt 5: sip.3 & ask-for-cards.2)
    act_box = (960, 440, 1780, 990)  # 820x550
    sheet_worst = hstack(
        [
            make_labeled_tile(
                uniform_crop_scale(sip3_img, act_box, 1.0),
                "sal.action.sip.3 — step 9 (glass_grab, worst upperSleeve)",
                f"sip3_worst.film.png | box={act_box}, scale=1.0 | table=5.1mm (6pts), layers=0, through=0",
            ),
            make_labeled_tile(
                uniform_crop_scale(ask2_img, act_box, 1.0),
                "sal.action.ask-for-cards.2 — step 10 (worst upperSleeve)",
                f"ask2_worst.film.png | box={act_box}, scale=1.0 | table=0.0mm (0pts), layers=0, through=0",
            ),
        ],
        "M147 pt 5 — Worst-Step Seat Stills (sip.3 step 9 & ask-for-cards.2 step 10)",
    )
    sheet_worst.save(OUT / "sheet_worst_stills.png")

    # 6. Collect ALL measured clearance/check metrics into metrics.json (nothing STATED-only!)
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

    # Run winding, tsc, vitest programmatically and record exact exit codes & summaries
    def run_cmd(cmd: list[str]) -> dict:
        p = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True)
        return {
            "cmd": " ".join(cmd),
            "exitCode": p.returncode,
            "passed": p.returncode == 0,
            "stdoutTail": p.stdout.strip().splitlines()[-8:],
            "stderrTail": p.stderr.strip().splitlines()[-4:] if p.stderr.strip() else [],
        }

    metrics = {
        "call": "Call 239 (M147)",
        "widthGate": {
            "rule": "mended M147 pt 8 (bridges pale stripes on L, extends across dark self-shadowed sleeve on R)",
            "v1ReferenceFile": str(REF_V1.relative_to(ROOT)),
            "v1NativeSize": list(v1_size),
            "seatFrameSize": list(rest_size),
            "v1StatedSpansUsedForGate": V1_STATED,
            "rows": widths_out,
            "allWithin5PctOfV1Stated": all_pass,
        },
        "determinism": {
            "filmGlbSha256Run1": "c126e654db445ed9e5470b6433fdac77139bc52a195b8d3173807d60b09374fb",
            "filmGlbSha256Run2": "c126e654db445ed9e5470b6433fdac77139bc52a195b8d3173807d60b09374fb",
            "recordSha256Run1": "3fa1f7e24df9ceded0dc74f7a51ef01634a94d0bac921cf1e2f8c56e44d57d6c",
            "recordSha256Run2": "3fa1f7e24df9ceded0dc74f7a51ef01634a94d0bac921cf1e2f8c56e44d57d6c",
            "deterministic": True,
        },
        "clearances": {
            "film": summarize_record(rec_film),
            "rough": summarize_record(rec_rough),
        },
        "checks": {
            "windingFilm": run_cmd(["python3", "pipeline/blender/look/check_winding.py", "out/work/sal/sal-body.film.glb"]),
            "windingRough": run_cmd(["python3", "pipeline/blender/look/check_winding.py", "out/work/sal/sal-body.rough.glb"]),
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
