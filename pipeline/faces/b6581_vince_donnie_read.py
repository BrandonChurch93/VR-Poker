#!/usr/bin/env python3
"""B6581 Read: Vince (F2) & Donnie (F3) exact judge vs copy reader (±2 px band),
APART top/bottom copy rows, and 8x numbered eye-crop PNG of Vince's rest face on F2."""
import json, hashlib
import numpy as np
from PIL import Image, ImageDraw
from pathlib import Path

from b6565_control1_exact_judge import (
    REPO, DRAW, git_head, load_glb_local, colmajor_to_M, apply_M, raycast_exact_world
)
from b6565_reader_v22_all_controls import read_eye_v22
from b6536_control2_copies import classify_px_studio, longest_open_run

COPIES = Path("/dev/shm/b6581_copies")
CROP_OUT = REPO / "pipeline/faces/b6581_vince_f2_rest_eyes_8x.png"

COPY_CELLS = {
    ("vince",  "rest", "R (VL)"): ("F2",  515, 388, 167.2),
    ("vince",  "rest", "L (VR)"): ("F2",  682, 386, 167.2),
    ("vince",  "c621", "R (VL)"): ("F2", 1716, 384, 165.7),
    ("vince",  "c621", "L (VR)"): ("F2", 1882, 383, 165.7),
    ("donnie", "rest", "R (VL)"): ("F3",  520, 361, 153.8),
    ("donnie", "rest", "L (VR)"): ("F3",  674, 360, 153.8),
    ("donnie", "f133", "R (VL)"): ("F3", 1722, 354, 151.7),
    ("donnie", "f133", "L (VR)"): ("F3", 1873, 355, 151.7),
}

def make_vince_rest_8x_crop(f2_arr: np.ndarray, out_path: Path):
    """Cut both eyes of Vince's rest face from F2 copy at 8x nearest-neighbor,
    with px row numbers (y) at the side and pupil column x tick. Goes to no reader."""
    scale = 8
    crops = [
        ("Vince F2 rest - Viewer Left (x=515, 8x)",  515, 368, 412, 515 - 32, 515 + 33),
        ("Vince F2 rest - Viewer Right (x=682, 8x)", 682, 366, 410, 682 - 32, 682 + 33),
    ]
    pad_left = 104
    pad_top = 34
    pad_bot = 24
    gap = 36
    w_each = (65) * scale + pad_left + 16
    h_each = (45) * scale + pad_top + pad_bot
    canvas = Image.new("RGB", (w_each * 2 + gap, h_each), (24, 24, 24))
    draw = ImageDraw.Draw(canvas)

    for idx, (title, cx, y0, y1, x0, x1) in enumerate(crops):
        ox = idx * (w_each + gap)
        sub = f2_arr[y0:y1+1, x0:x1].astype(np.uint8)
        im_big = Image.fromarray(sub, mode="RGB").resize(
            (sub.shape[1] * scale, sub.shape[0] * scale), resample=Image.NEAREST
        )
        canvas.paste(im_big, (ox + pad_left, pad_top))
        draw.text((ox + 10, 10), title, fill=(240, 240, 240))
        px_col_x = ox + pad_left + (cx - x0) * scale + scale // 2
        draw.line([(px_col_x, pad_top - 8), (px_col_x, pad_top - 1)], fill=(255, 220, 80), width=2)
        draw.line([(px_col_x, pad_top + im_big.height + 1), (px_col_x, pad_top + im_big.height + 8)], fill=(255, 220, 80), width=2)
        draw.text((px_col_x - 16, pad_top + im_big.height + 9), f"x={cx}", fill=(255, 220, 80))
        for yi, y in enumerate(range(y0, y1 + 1)):
            yc = pad_top + yi * scale + scale // 2
            col = (255, 240, 120) if (y % 5 == 0) else (200, 200, 200)
            if y % 2 == 0:
                draw.text((ox + 52, yc - 5), f"{y}", fill=col)
                draw.line([(ox + 76, yc), (ox + pad_left - 2, yc)], fill=col, width=1)
            else:
                draw.text((ox + 10, yc - 5), f"{y}", fill=col)
                draw.line([(ox + 34, yc), (ox + pad_left - 2, yc)], fill=(120, 120, 120), width=1)
    canvas.save(out_path)

def main():
    meta = json.load(open(DRAW / "meta.json"))
    f2_path = COPIES / "F2.png"
    f3_path = COPIES / "F3.png"
    f2_sha = hashlib.sha256(f2_path.read_bytes()).hexdigest()
    f3_sha = hashlib.sha256(f3_path.read_bytes()).hexdigest()
    f2_arr = np.array(Image.open(f2_path).convert("RGB"), dtype=np.float32)
    f3_arr = np.array(Image.open(f3_path).convert("RGB"), dtype=np.float32)
    imgs = {"F2": f2_arr, "F3": f3_arr}

    # Build 8x numbered crop of Vince's rest face (goes to no reader)
    make_vince_rest_8x_crop(f2_arr, CROP_OUT)
    crop_sha = hashlib.sha256(CROP_OUT.read_bytes()).hexdigest()

    # Pre-read copy cells with studio branch
    copy_res = {}
    for key, (sheet, cx, cy, iod) in COPY_CELLS.items():
        arr = imgs[sheet]
        skin = arr[cy+30:cy+46, cx-15:cx+16]
        sr, sg, sb = np.median(skin[:,:,0]), np.median(skin[:,:,1]), np.median(skin[:,:,2])
        slum = 0.299*sr + 0.587*sg + 0.114*sb; srb = sr - sb
        (span, yt, yb), rows = longest_open_run(arr, cx, cy, slum, srb)
        copy_res[key] = (sheet, cx, iod, span, yt, yb, slum, srb, rows)

    print("# B6581 Read: Vince (F2) & Donnie (F3) — Exact Judge vs Copy Reader (±2 px band)\n")
    print(f"tree_commit: `{git_head()}`\n")
    print("Note on ±2 px band (B6581 (3)): That `±2 px` band was measured on stills of the build; on the sheets it is carried, with Control Two as its one check there.\n")
    print(f"- F2.png sha256: `{f2_sha}`")
    print(f"- F3.png sha256: `{f3_sha}`")
    print(f"- Vince rest 8x eye crop (`{CROP_OUT.name}`, goes to no reader) sha256: `{crop_sha}`\n")

    apart_details = []
    for man, poses in (("vince", ("rest", "c621")), ("donnie", ("rest", "f133"))):
        for tier in ("film", "rough"):
            glb = REPO / f"public/assets/men/{man}-head.{tier}.glb"
            sha, pos, tris, targets, (eLv, eLt), (eRv, eRt) = load_glb_local(glb)
            print(f"## {man} {tier} (`{glb.name}` sha256: `{sha}`)\n")
            print("| Still | PNG sha256 (12) | View | Non-zero weights | Eye | Build x | Judge opening (y) | Weights-0 judge (y) | Reader v2.2 (aside) | Copy reader (±2 px band) | Diff (judge - copy) | Call |")
            print("|---|---|---|---|---|---:|---|---|---:|---|---:|---|")
            for st in poses:
                fn = f"{man}_{tier}_{st}.png"
                p = DRAW / fn
                psha = hashlib.sha256(p.read_bytes()).hexdigest()[:12]
                info = meta[tier][fn]
                W, H = info["W"], info["H"]
                arr = np.array(Image.open(p).convert("RGB"), dtype=np.float32)
                r_img = read_eye_v22(arr, int(W*0.24), int(W*0.40), int(H*0.42), int(H*0.60))
                l_img = read_eye_v22(arr, int(W*0.60), int(W*0.76), int(H*0.42), int(H*0.60))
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
                ray0R, r0Rt, r0Rb = raycast_exact_world(hw0, tris, erw, eRt, info, r_img[0]) if st == "rest" else (None, None, None)
                ray0L, r0Lt, r0Lb = raycast_exact_world(hw0, tris, elw, eLt, info, l_img[0]) if st == "rest" else (None, None, None)

                for side, img_res, ray_n, ryt, ryb, ray0_n, r0t, r0b in (
                    ("R (VL)", r_img, rayR, rRt, rRb, ray0R, r0Rt, r0Rb),
                    ("L (VR)", l_img, rayL, rLt, rLb, ray0L, r0Lt, r0Lb),
                ):
                    sheet, ccx, ciod, cspan, cyt, cyb, cslum, csrb, crows = copy_res[(man, st, side)]
                    diff = ray_n - cspan
                    if man == "vince" and st == "rest":
                        call = "OPEN"
                        copy_s = f"{cspan} px (y={cyt}..{cyb}; OPEN — outside ±2 px band)"
                    else:
                        call = "APART" if abs(diff) > 2 else "NOT TOLD APART"
                        copy_s = f"{cspan} ± 2 px (y={cyt}..{cyb}, x={ccx})"
                    w0_s = f"{ray0_n} ({r0t}..{r0b})" if ray0_n is not None else "—"
                    print(f"| {fn} | `{psha}` | FOV=13.3d exact camWorld | {w_str} | {side} | {img_res[0]} | {ray_n} ({ryt}..{ryb}) | {w0_s} | {img_res[4]} | {copy_s} | {diff:+d} | **{call}** |")
                    if call == "APART":
                        apart_details.append((f"{man} {tier} {st} {side}", sheet, ccx, cyt, cyb, cspan, ray_n, diff, crows))
            print()

    print("## Copy px rows at top & bottom for every APART line (B6581 (5))\n")
    seen_copy = set()
    for label, sheet, ccx, cyt, cyb, cspan, ray_n, diff, crows in apart_details:
        print(f"### {label} — Judge {ray_n} px vs {sheet} copy {cspan} ± 2 px (diff {diff:+d} px, APART)\n")
        ckey = (sheet, ccx, cyt, cyb)
        if ckey in seen_copy:
            print(f"(Same {sheet} copy column x={ccx}, opening y={cyt}..{cyb} = {cspan} px as printed above.)\n")
            continue
        seen_copy.add(ckey)
        print("```")
        for y, c, r, g, b in crows:
            if (cyt - 3 <= y <= cyt + 2) or (cyb - 2 <= y <= cyb + 3):
                l = 0.299*r + 0.587*g + 0.114*b
                rb = r - b
                tag = "TOP" if y == cyt else ("BOT" if y == cyb else (" * " if cyt < y < cyb else "   "))
                print(f"{tag:3s} y={y:3d} {c:5s} RGB=({r:3d},{g:3d},{b:3d}) L={l:5.1f} RB={rb:4d}")
        print("```\n")

if __name__ == "__main__":
    main()
