#!/usr/bin/env python3
"""B6441 (3) shared colour-rule eye-opening reader at cuts 30, 35, 40 (outer span & strict contiguous run).

Usage:
  python3 pipeline/faces/measure_b6441_front_eye_colour.py <drawnDir> <f1TmpPath> [zoomOutPath]
"""
import json
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw

CUTS = (30, 35, 40)
TARGET_IOD = 94.0


def measure_eye(arr: np.ndarray, box: tuple[int, int, int, int], dark_lum: float = 35.0, cuts=CUTS):
    """Find dark pupil centroid (cx, cy) inside box=(x0, y0, x1, y1), then along column x=round(cx)
    measure both outer span (first-to-last y in [y0, y1) with (R-B) < cut) and strict contiguous run
    through round(cy) for each cut."""
    x0, y0, x1, y1 = box
    patch = arr[y0:y1, x0:x1]
    lum = 0.299 * patch[:, :, 0] + 0.587 * patch[:, :, 1] + 0.114 * patch[:, :, 2]
    py, px = np.where(lum < dark_lum)
    if len(px) == 0:
        py, px = np.where(lum < dark_lum + 25.0)
    if len(px) == 0:
        # Fallback to darkest 5% of pixels in box
        thr = float(np.percentile(lum, 5))
        py, px = np.where(lum <= thr)
    cx = x0 + float(np.mean(px))
    cy = y0 + float(np.mean(py))
    x_col = int(round(cx))
    cy_int = int(round(cy))

    res = {"cx": cx, "cy": cy, "x_col": x_col, "n_dark": int(len(px)), "cuts": {}}
    for cut in cuts:
        ys = [yy for yy in range(y0, y1) if (int(arr[yy, x_col, 0]) - int(arr[yy, x_col, 2])) < cut]
        outer = (max(ys) - min(ys) + 1) if ys else 0
        # Strict contiguous run through cy_int
        if (int(arr[cy_int, x_col, 0]) - int(arr[cy_int, x_col, 2])) < cut:
            t = cy_int
            while t > y0 and (int(arr[t - 1, x_col, 0]) - int(arr[t - 1, x_col, 2])) < cut:
                t -= 1
            b = cy_int
            while b < y1 - 1 and (int(arr[b + 1, x_col, 0]) - int(arr[b + 1, x_col, 2])) < cut:
                b += 1
            contig = b - t + 1
        else:
            t, b, contig = cy_int, cy_int, 0
        res["cuts"][cut] = {
            "outer_px": outer,
            "contig_px": contig,
            "outer_range": [min(ys), max(ys)] if ys else None,
            "contig_range": [t, b] if contig else None,
        }
    return res


def measure_pair(arr: np.ndarray, box_r: tuple[int, int, int, int], box_l: tuple[int, int, int, int], dark_lum: float = 35.0):
    """Measure viewer-left (Sal's R) and viewer-right (Sal's L) eyes and scale to TARGET_IOD."""
    eR = measure_eye(arr, box_r, dark_lum=dark_lum)
    eL = measure_eye(arr, box_l, dark_lum=dark_lum)
    dx = eL["cx"] - eR["cx"]
    dy = eL["cy"] - eR["cy"]
    iod = float(np.hypot(dx, dy))
    scale = TARGET_IOD / iod
    for e in (eR, eL):
        for cut in CUTS:
            c = e["cuts"][cut]
            c["outer_94"] = round(c["outer_px"] * scale, 2)
            c["contig_94"] = round(c["contig_px"] * scale, 2)
    return {"iod_px": round(iod, 2), "R": eR, "L": eL}


def main():
    if len(sys.argv) < 3:
        print("Usage: measure_b6441_front_eye_colour.py <drawnDir> <f1TmpPath> [zoomOutPath]", file=sys.stderr)
        sys.exit(1)
    drawn_dir = Path(sys.argv[1])
    f1_path = Path(sys.argv[2])
    zoom_out = Path(sys.argv[3]) if len(sys.argv) > 3 else None

    # 6 drawn stills (320x240, camera centered on eye midpoint mid => eyes at y ~ 105..135, x ~ 100..135 and 185..220)
    drawn_specs = [
        ("film_rest", drawn_dir / "film_rest.png"),
        ("film_f103", drawn_dir / "film_f103.png"),
        ("film_d210", drawn_dir / "film_d210.png"),
        ("rough_rest", drawn_dir / "rough_rest.png"),
        ("rough_f103", drawn_dir / "rough_f103.png"),
        ("rough_d210", drawn_dir / "rough_d210.png"),
    ]
    # Generous eye boxes centered around y=120 (below eyebrows, above nose)
    d_box_r = (95, 102, 138, 138)
    d_box_l = (182, 102, 225, 138)

    results = {}
    for name, p in drawn_specs:
        arr = np.array(Image.open(p).convert("RGB"), dtype=np.int32)
        results[name] = measure_pair(arr, d_box_r, d_box_l, dark_lum=30.0)

    # F1 contact sheet (2752x1536): top-left = rest, top-right = smile, bottom-left = scowl, bottom-right = laugh
    # Eye boxes for F1 (2752x1536):
    # Top-left (rest): viewer-left eye around x=540..660, y=310..390; viewer-right eye around x=725..845, y=310..390
    # Bottom-right (laugh): viewer-left eye around x=1910..2030, y=1060..1140; viewer-right eye around x=2095..2215, y=1060..1140
    f1_arr = np.array(Image.open(f1_path).convert("RGB"), dtype=np.int32)
    h_f1, w_f1 = f1_arr.shape[:2]
    results["f1_size"] = [w_f1, h_f1]
    # Auto-locate F1 eye boxes inside each quadrant's central face band if needed, using exact calibrated boxes
    # First inspect exact dark pupil clusters inside F1 top-left and bottom-right quadrants
    f1_specs = [
        ("F1_rest", (520, 305, 670, 385), (710, 305, 860, 385)),
        ("F1_laugh", (1890, 1055, 2040, 1135), (2080, 1055, 2230, 1135)),
    ]
    for name, br, bl in f1_specs:
        results[name] = measure_pair(f1_arr, br, bl, dark_lum=45.0)

    print(json.dumps(results, indent=2))

    # Print compact table
    print("\n| Panel | IOD (px) | Eye | c30 out/cnt | c35 out/cnt | c40 out/cnt |")
    print("|---|---:|---|---|---|---|")
    for name in ["film_rest", "film_f103", "film_d210", "rough_rest", "rough_f103", "rough_d210", "F1_rest", "F1_laugh"]:
        r = results[name]
        for side in ("L", "R"):
            c = r[side]["cuts"]
            print(
                f"| {name} | {r['iod_px']:.2f} | {side} | "
                f"{c[30]['outer_94']:.2f}/{c[30]['contig_94']:.2f} | "
                f"{c[35]['outer_94']:.2f}/{c[35]['contig_94']:.2f} | "
                f"{c[40]['outer_94']:.2f}/{c[40]['contig_94']:.2f} |"
            )

    if zoom_out is not None:
        # Save quick 6-row verification strip of the 6 drawn stills (cut 35 marked)
        strip = Image.new("RGB", (660, 6 * 150), (20, 20, 20))
        for row, (name, p) in enumerate(drawn_specs):
            im = Image.open(p).convert("RGB")
            r = results[name]
            for s_idx, (side, box) in enumerate([("R", d_box_r), ("L", d_box_l)]):
                x0, y0, x1, y1 = box
                crop = im.crop((x0, y0, x1, y1)).resize(((x1 - x0) * 4, (y1 - y0) * 4), Image.NEAREST)
                cd = ImageDraw.Draw(crop)
                lx = (r[side]["x_col"] - x0) * 4 + 2
                cd.line([(lx, 0), (lx, (y1 - y0) * 4)], fill=(0, 255, 255))
                rng = r[side]["cuts"][35]["outer_range"]
                if rng:
                    cd.rectangle([lx - 3, (rng[0] - y0) * 4, lx + 3, (rng[1] - y0 + 1) * 4], outline=(255, 255, 0), width=1)
                strip.paste(crop, (s_idx * 330 + 5, row * 150 + 3))
        strip.save(zoom_out)


if __name__ == "__main__":
    main()
