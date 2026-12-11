#!/usr/bin/env python3
"""B6591:
(2)(a) Inter-pupil distance (IPD) in px on still & copy + opening as share of IPD (all 24 lines: Sal, Vince, Donnie).
(2)(b) F3 four eyes: class & RGB/RB/L of 6 rows above TOP and 6 rows below BOT.
(3) 8x numbered eye crops of F3 rest & laugh eyes beside donnie_film & donnie_rough stills (goes to no reader).
(4) Sal (F1) read in the same three words (APART / NOT TOLD APART / OPEN), unified 24-line table."""
import json, hashlib, math
import numpy as np
from PIL import Image, ImageDraw
from pathlib import Path

from b6565_control1_exact_judge import (
    REPO, DRAW, git_head, load_glb_local, colmajor_to_M, apply_M, raycast_exact_world
)
from b6565_reader_v22_all_controls import read_eye_v22
from b6536_control2_copies import classify_px_studio, longest_open_run

COPIES = Path("/dev/shm/b6591_copies")
CROP_REST  = REPO / "pipeline/faces/b6591_donnie_rest_eyes_8x.png"
CROP_LAUGH = REPO / "pipeline/faces/b6591_donnie_laugh_eyes_8x.png"

COPY_PAIRS = {
    ("sal",    "rest"): ("F1", ( 505, 349), ( 693, 346)),
    ("sal",    "f103"): ("F1", (1714, 339), (1895, 337)),
    ("vince",  "rest"): ("F2", ( 515, 388), ( 682, 386)),
    ("vince",  "c621"): ("F2", (1716, 384), (1882, 383)),
    ("donnie", "rest"): ("F3", ( 520, 361), ( 674, 360)),
    ("donnie", "f133"): ("F3", (1722, 354), (1873, 355)),
}

def make_3panel_8x_grid(rows_spec, out_path: Path):
    """rows_spec: list of 2 rows (VL, VR), each a list of 3 tuples:
       (title, arr_rgb_float, cx, cy_mid)
    Renders 65x45 px around (cx, cy_mid) at 8x nearest-neighbor with staggered
    non-overlapping y-row labels on the left and yellow x-column tick. Goes to no reader."""
    scale = 8
    half_x = 32
    half_y = 22
    pad_left = 104
    pad_top = 34
    pad_bot = 26
    gap_x = 24
    gap_y = 24
    w_panel = (2 * half_x + 1) * scale + pad_left + 14
    h_panel = (2 * half_y + 1) * scale + pad_top + pad_bot
    W_tot = w_panel * 3 + gap_x * 2
    H_tot = h_panel * 2 + gap_y
    canvas = Image.new("RGB", (W_tot, H_tot), (24, 24, 24))
    draw = ImageDraw.Draw(canvas)

    for r_idx, row in enumerate(rows_spec):
        oy = r_idx * (h_panel + gap_y)
        for c_idx, (title, arr, cx, cy_mid) in enumerate(row):
            ox = c_idx * (w_panel + gap_x)
            H, W = arr.shape[:2]
            x0 = max(0, cx - half_x)
            x1 = min(W, x0 + 2 * half_x + 1)
            y0 = max(0, cy_mid - half_y)
            y1 = min(H - 1, y0 + 2 * half_y)
            sub = arr[y0:y1+1, x0:x1].astype(np.uint8)
            im_big = Image.fromarray(sub, mode="RGB").resize(
                (sub.shape[1] * scale, sub.shape[0] * scale), resample=Image.NEAREST
            )
            canvas.paste(im_big, (ox + pad_left, oy + pad_top))
            draw.text((ox + 10, oy + 10), title, fill=(240, 240, 240))
            px_col_x = ox + pad_left + (cx - x0) * scale + scale // 2
            draw.line([(px_col_x, oy + pad_top - 8), (px_col_x, oy + pad_top - 1)], fill=(255, 220, 80), width=2)
            draw.line([(px_col_x, oy + pad_top + im_big.height + 1), (px_col_x, oy + pad_top + im_big.height + 8)], fill=(255, 220, 80), width=2)
            draw.text((px_col_x - 16, oy + pad_top + im_big.height + 9), f"x={cx}", fill=(255, 220, 80))
            for yi, y in enumerate(range(y0, y1 + 1)):
                yc = oy + pad_top + yi * scale + scale // 2
                col = (255, 240, 120) if (y % 5 == 0) else (200, 200, 200)
                if y % 2 == 0:
                    draw.text((ox + 52, yc - 5), f"{y}", fill=col)
                    draw.line([(ox + 76, yc), (ox + pad_left - 2, yc)], fill=col, width=1)
                else:
                    draw.text((ox + 10, yc - 5), f"{y}", fill=col)
                    draw.line([(ox + 34, yc), (ox + pad_left - 2, yc)], fill=(120, 120, 120), width=1)
    canvas.save(out_path)

def px_row_info(arr, cx, y, slum, srb):
    r, g, b = arr[y, cx]
    lum = 0.299*r + 0.587*g + 0.114*b
    rb = r - b
    cls = classify_px_studio(r, g, b, slum, srb)
    return cls, int(round(r)), int(round(g)), int(round(b)), int(round(rb)), round(float(lum), 1)

def main():
    meta = json.load(open(DRAW / "meta.json"))
    imgs = {}
    shas = {}
    for k in ("F1", "F2", "F3"):
        p = COPIES / f"{k}.png"
        shas[k] = hashlib.sha256(p.read_bytes()).hexdigest()
        imgs[k] = np.array(Image.open(p).convert("RGB"), dtype=np.float32)

    # Pre-read all 12 copy eyes (Sal F1, Vince F2, Donnie F3)
    copy_res = {}
    copy_ipd = {}
    for (man, pose), (sheet, (vlx, vly), (vrx, vry)) in COPY_PAIRS.items():
        ipd = math.hypot(vrx - vlx, vry - vly)
        copy_ipd[(man, pose)] = (ipd, vrx - vlx, vry - vly, (vlx, vly), (vrx, vry))
        arr = imgs[sheet]
        for eye_lbl, (cx, cy) in (("R (VL)", (vlx, vly)), ("L (VR)", (vrx, vry))):
            skin = arr[cy+30:cy+46, cx-15:cx+16]
            sr, sg, sb = np.median(skin[:,:,0]), np.median(skin[:,:,1]), np.median(skin[:,:,2])
            slum = 0.299*sr + 0.587*sg + 0.114*sb; srb = sr - sb
            (span, yt, yb), rows = longest_open_run(arr, cx, cy, slum, srb)
            copy_res[(man, pose, eye_lbl)] = (sheet, cx, cy, span, yt, yb, slum, srb, rows)

    # Collect all 24 lines (Sal, Vince, Donnie)
    all_rows = []
    sal_apart_details = []
    donnie_stills = {}

    for man, poses in (("sal", ("rest", "f103")), ("vince", ("rest", "c621")), ("donnie", ("rest", "f133"))):
        for tier in ("film", "rough"):
            glb = REPO / f"public/assets/men/{man}-head.{tier}.glb"
            gsha, pos, tris, targets, (eLv, eLt), (eRv, eRt) = load_glb_local(glb)
            for st in poses:
                fn = f"{man}_{tier}_{st}.png"
                p = DRAW / fn
                psha = hashlib.sha256(p.read_bytes()).hexdigest()[:12]
                info = meta[tier][fn]
                W, H = info["W"], info["H"]
                arr = np.array(Image.open(p).convert("RGB"), dtype=np.float32)
                r_img = read_eye_v22(arr, int(W*0.24), int(W*0.40), int(H*0.42), int(H*0.60))
                l_img = read_eye_v22(arr, int(W*0.60), int(W*0.76), int(H*0.42), int(H*0.60))
                still_dx = l_img[0] - r_img[0]
                still_dy = l_img[1] - r_img[1]
                still_ipd = math.hypot(still_dx, still_dy)

                if man == "donnie":
                    donnie_stills[(tier, st)] = (arr, r_img, l_img, psha)

                v = pos.copy()
                nz = []
                for k, val in info["weights"].items():
                    if abs(val) > 1e-6:
                        nz.append(f"{k}={val:.3g}")
                        if k in targets: v += val * targets[k]
                w_str = ", ".join(nz) if nz else "all 0"
                hM = colmajor_to_M(info["headWorld"])
                hw = apply_M(v, hM)
                hw0 = apply_M(pos, hM)
                elw = apply_M(eLv, colmajor_to_M(info["eyeLWorld"]))
                erw = apply_M(eRv, colmajor_to_M(info["eyeRWorld"]))
                rayR, rRt, rRb = raycast_exact_world(hw, tris, erw, eRt, info, r_img[0])
                rayL, rLt, rLb = raycast_exact_world(hw, tris, elw, eLt, info, l_img[0])
                rayR0, rR0t, rR0b = raycast_exact_world(hw0, tris, erw, eRt, info, r_img[0])
                rayL0, rL0t, rL0b = raycast_exact_world(hw0, tris, elw, eLt, info, l_img[0])

                c_ipd, c_dx, c_dy, c_vl, c_vr = copy_ipd[(man, st)]

                for eye_lbl, img_tup, j_open, j_t, j_b, j0_open, j0_t, j0_b in (
                    ("R (VL)", r_img, rayR, rRt, rRb, rayR0, rR0t, rR0b),
                    ("L (VR)", l_img, rayL, rLt, rLb, rayL0, rL0t, rL0b),
                ):
                    sheet, cx_c, cy_c, c_span, c_yt, c_yb, slum, srb, c_rows = copy_res[(man, st, eye_lbl)]
                    diff = j_open - c_span
                    if man == "vince" and st == "rest":
                        call = "OPEN"
                        copy_str = f"{c_span} (OPEN; {sheet} x={cx_c}, y={c_yt}..{c_yb})"
                        diff_str = "OPEN"
                    else:
                        call = "APART" if abs(diff) > 2 else "NOT TOLD APART"
                        copy_str = f"{c_span} ± 2 ({sheet} x={cx_c}, y={c_yt}..{c_yb})"
                        diff_str = f"{diff:+d}"
                    j_share = 100.0 * j_open / still_ipd
                    c_share = 100.0 * c_span / c_ipd
                    w0_str = f"{j0_open} ({j0_t}..{j0_b})" if st == "rest" else "n/a"
                    all_rows.append({
                        "man": man, "tier": tier, "st": st, "fn": fn, "psha": psha, "gsha": gsha[:12],
                        "eye": eye_lbl, "still_xy": (img_tup[0], img_tup[1]),
                        "still_ipd": still_ipd, "still_dx": still_dx, "still_dy": still_dy,
                        "j_open": j_open, "j_t": j_t, "j_b": j_b, "j_share": j_share,
                        "w0_str": w0_str, "r_aside": img_tup[4],
                        "sheet": sheet, "copy_xy": (cx_c, cy_c),
                        "c_ipd": c_ipd, "c_dx": c_dx, "c_dy": c_dy,
                        "c_span": c_span, "c_yt": c_yt, "c_yb": c_yb, "c_share": c_share,
                        "copy_str": copy_str, "diff_str": diff_str, "call": call, "w_str": w_str,
                    })
                    if man == "sal" and call == "APART":
                        sal_apart_details.append((fn, eye_lbl, sheet, cx_c, c_yt, c_yb, slum, srb, imgs[sheet], j_open, c_span, diff))

    # Build 8x 3-panel numbered crops for Donnie F3 rest and F3 laugh beside donnie_film & donnie_rough
    for pose, out_p, label in (
        ("rest", CROP_REST,  "rest"),
        ("f133", CROP_LAUGH, "laugh"),
    ):
        _, (f3_vlx, f3_vly), (f3_vrx, f3_vry) = COPY_PAIRS[("donnie", pose)]
        f_arr, f_r, f_l, _ = donnie_stills[("film", pose)]
        r_arr, r_r, r_l, _ = donnie_stills[("rough", pose)]
        grid = [
            [
                (f"F3 {label} - VL (x={f3_vlx}, 8x)",              imgs["F3"], f3_vlx, f3_vly),
                (f"donnie_film_{pose} - R/VL (x={f_r[0]}, 8x)",    f_arr,      f_r[0], f_r[1]),
                (f"donnie_rough_{pose} - R/VL (x={r_r[0]}, 8x)",   r_arr,      r_r[0], r_r[1]),
            ],
            [
                (f"F3 {label} - VR (x={f3_vrx}, 8x)",              imgs["F3"], f3_vrx, f3_vry),
                (f"donnie_film_{pose} - L/VR (x={f_l[0]}, 8x)",    f_arr,      f_l[0], f_l[1]),
                (f"donnie_rough_{pose} - L/VR (x={r_l[0]}, 8x)",   r_arr,      r_l[0], r_l[1]),
            ],
        ]
        make_3panel_8x_grid(grid, out_p)

    cr_sha = hashlib.sha256(CROP_REST.read_bytes()).hexdigest()
    cl_sha = hashlib.sha256(CROP_LAUGH.read_bytes()).hexdigest()

    # Print full markdown report
    print("# B6591 Print: Size (IPD & Share), F3 Top/Bottom ±6 Rows, 8x Donnie Crops, & Unified 3-Man Table\n")
    print(f"tree_commit: `{git_head()}`\n")
    print("Note on ±2 px band (B6581 (3)): That `±2 px` band was measured on stills of the build; on the sheets it is carried, with Control Two as its one check there.\n")
    for k in ("F1", "F2", "F3"):
        print(f"- {k}.png sha256: `{shas[k]}`")
    print(f"- `{CROP_REST.name}` (goes to no reader) sha256: `{cr_sha}`")
    print(f"- `{CROP_LAUGH.name}` (goes to no reader) sha256: `{cl_sha}`\n")

    print("## 1. Unified 3-Man Table — Sal (F1), Vince (F2), Donnie (F3) (24 Lines: Openings, IPD, & Share of IPD)\n")
    print("View on all stills: `FOV=13.3 deg` exact `camWorld` from single-process capture `/dev/shm/b6565_exact_judge_draw/`.\n")
    print("| Still (PNG sha256) | Eye | Build pupil (x,y) | Still IPD px (dx,dy) | Judge open (y) | Judge / Still IPD | Weights-0 judge | Reader v2.2 (aside) | Copy reader (±2 px band) | Copy IPD px (dx,dy) | Copy / Copy IPD | Diff (px) | Call |")
    print("|---|---|---|---:|---|---:|---|---:|---|---:|---:|---:|---|")
    for r in all_rows:
        print(
            f"| `{r['fn']}` (`{r['psha']}`) | {r['eye']} | ({r['still_xy'][0]},{r['still_xy'][1]}) | "
            f"{r['still_ipd']:.2f} ({r['still_dx']},{r['still_dy']}) | {r['j_open']} ({r['j_t']}..{r['j_b']}) | "
            f"{r['j_share']:.2f}% | {r['w0_str']} | {r['r_aside']} | {r['copy_str']} | "
            f"{r['c_ipd']:.2f} ({r['c_dx']},{r['c_dy']}) | {r['c_share']:.2f}% | {r['diff_str']} | **{r['call']}** |"
        )

    print("\n## 2. B6591 (2)(b) — F3 Four Eyes: 6 Rows Above TOP and 6 Rows Below BOT (Class, RGB, RB=R-B, L)\n")
    for pose, eye_lbl, label in (
        ("rest", "R (VL)", "F3_rest VL"),
        ("rest", "L (VR)", "F3_rest VR"),
        ("f133", "R (VL)", "F3_laugh VL"),
        ("f133", "L (VR)", "F3_laugh VR"),
    ):
        sheet, cx, cy, span, yt, yb, slum, srb, _ = copy_res[("donnie", pose, eye_lbl)]
        print(f"### {label} (`F3.png`, x={cx}, TOP=y{yt}, BOT=y{yb}, span={span} px; skin L={slum:.1f}, RB={srb:.1f})\n")
        print("| Pos | y | Class | R | G | B | RB (R-B) | L |")
        print("|---|---:|---|---:|---:|---:|---:|---:|")
        for y in range(yt - 6, yt):
            cls, r, g, b, rb, lum = px_row_info(imgs["F3"], cx, y, slum, srb)
            print(f"| TOP-{yt-y} | {y} | {cls} | {r} | {g} | {b} | {rb} | {lum} |")
        for y in (yt, yb):
            tag = "TOP" if y == yt else "BOT"
            cls, r, g, b, rb, lum = px_row_info(imgs["F3"], cx, y, slum, srb)
            print(f"| **{tag}** | {y} | {cls} | {r} | {g} | {b} | {rb} | {lum} |")
        for y in range(yb + 1, yb + 7):
            cls, r, g, b, rb, lum = px_row_info(imgs["F3"], cx, y, slum, srb)
            print(f"| BOT+{y-yb} | {y} | {cls} | {r} | {g} | {b} | {rb} | {lum} |")
        print()

    if sal_apart_details:
        print("## 3. Sal (F1) APART Lines — Copy Top/Bottom PX Rows\n")
        for fn, eye_lbl, sheet, cx, yt, yb, slum, srb, arr, jo, cs, diff in sal_apart_details:
            print(f"### `{fn}` {eye_lbl} -> `{sheet}` x={cx} (judge {jo} vs copy {cs} ± 2, diff {diff:+d} -> APART)")
            for y in (yt - 1, yt, yb, yb + 1):
                cls, r, g, b, rb, lum = px_row_info(arr, cx, y, slum, srb)
                tag = "TOP" if y == yt else ("BOT" if y == yb else "adj")
                print(f"- {tag} y={y}: {cls} RGB=({r},{g},{b}) RB={rb} L={lum}")
            print()

if __name__ == "__main__":
    main()
