#!/usr/bin/env python3
"""Pixel sheet measurer for tools/faces_head_measure.mjs (B973 (4)(a)).
Measures eye opening / IOD, visible iris share %, mouth width / IOD, and catchlight luma
on rendered 640x640 stills for rest, laugh, smile, and blink across front & seat views.
"""
import json
import os
import sys
import numpy as np
from PIL import Image, ImageDraw

# Authoritative F1/F2/F3 laugh/smile targets (measured identically on sheet copies)
SHEET_TARGETS = {
    "Sal":    {"op_iod": 0.083, "iris_pct": 64.6, "d_over_iod": 0.128},
    "Vince":  {"op_iod": 0.060, "iris_pct": 44.7, "d_over_iod": 0.134},
    "Donnie": {"op_iod": 0.049, "iris_pct": 56.5, "d_over_iod": 0.086},
}

EYE_BOXES = {
    ("Sal", "front"):    ((180, 145, 305, 235), (335, 145, 460, 235)),
    ("Sal", "seat"):     ((205, 150, 315, 240), (325, 150, 445, 240)),
    ("Vince", "front"):  ((160, 145, 275, 225), (340, 145, 455, 225)),
    ("Vince", "seat"):   ((215, 155, 325, 235), (335, 155, 445, 235)),
    ("Donnie", "front"): ((190, 145, 310, 235), (330, 145, 450, 235)),
    ("Donnie", "seat"):  ((215, 155, 325, 235), (335, 155, 445, 235)),
}

def load_rgb(path):
    return np.asarray(Image.open(path).convert("RGB"), dtype=np.float32)

def measure_eye_clean(rgb, box):
    x0, y0, x1, y1 = box
    patch = rgb[y0:y1, x0:x1]
    R, G, B = patch[:, :, 0], patch[:, :, 1], patch[:, :, 2]
    L = 0.299 * R + 0.587 * G + 0.114 * B
    warm = R - B
    h, w = L.shape

    warm_thr = 34.0
    scl_L_thr = 62.0
    scl = (warm < warm_thr) & (L > scl_L_thr)
    sy, sx = np.where(scl)
    if len(sy) < 4:
        scl = (warm < 42.0) & (L > 48.0)
        sy, sx = np.where(scl)
    ymid = int(round(float(np.median(sy)))) if len(sy) >= 4 else h // 2
    xmid = int(round(float(np.median(sx)))) if len(sy) >= 4 else w // 2

    yb0, yb1 = max(0, ymid - 10), min(h, ymid + 11)
    scols = np.where(scl[yb0:yb1, :].any(axis=0))[0]
    ex0, ex1 = (int(scols.min()), int(scols.max())) if len(scols) >= 6 else (max(0, xmid - 26), min(w - 1, xmid + 26))

    band = L[max(0, ymid - 4):min(h, ymid + 5), :]
    col_p15 = np.percentile(band, 15, axis=0)
    sx0, sx1 = min(w - 1, ex0 + 5), max(min(w - 1, ex0 + 6), ex1 - 5)
    sm = np.convolve(col_p15[sx0:sx1], np.ones(9) / 9.0, mode="same") if (sx1 - sx0) >= 9 else col_p15[sx0:sx1]
    cx = sx0 + int(np.argmin(sm))

    flank = scl.copy()
    flank[:, max(0, cx - 15):min(w, cx + 16)] = False
    flank[:yb0, :] = False
    flank[yb1:, :] = False
    scl_L = float(np.percentile(L[flank], 75)) if flank.sum() >= 5 else 115.0

    row_p20 = np.percentile(L[yb0:yb1, max(0, cx - 4):min(w, cx + 5)], 20, axis=1)
    cy = yb0 + int(np.argmin(row_p20))
    iris_L = float(row_p20[cy - yb0])

    cL = np.percentile(L[:, max(0, cx - 3):min(w, cx + 4)], 20, axis=1)
    cW = np.median(warm[:, max(0, cx - 3):min(w, cx + 4)], axis=1)
    eye_dark_thr = scl_L * 0.58
    warm_cap = 42.0

    yt = cy
    for y in range(cy, max(0, cy - 24), -1):
        if (cL[y] < eye_dark_thr and cW[y] < warm_cap) or (cL[y] > scl_L * 0.65 and cW[y] < warm_thr):
            yt = y
        else:
            break
    yb = cy
    for y in range(cy, min(h - 1, cy + 24)):
        if (cL[y] < eye_dark_thr and cW[y] < warm_cap) or (cL[y] > scl_L * 0.65 and cW[y] < warm_thr):
            yb = y
        else:
            break

    hy0, hy1 = min(yb, yt + 2), max(yt + 3, yb)
    hprof = np.percentile(L[hy0:hy1, :], 15, axis=0)
    lim_thr = iris_L + 0.60 * (scl_L - iris_L)
    lx = cx
    for x in range(cx, max(ex0, cx - 22), -1):
        if (cx - x) >= 6 and hprof[x] >= lim_thr:
            break
        lx = x
    rx = cx
    for x in range(cx, min(ex1, cx + 22)):
        if (x - cx) >= 6 and hprof[x] >= lim_thr:
            break
        rx = x

    opening = float(yb - yt + 1)
    iris_rows = sum(1 for y in range(yt, yb + 1) if (cL[y] < eye_dark_thr and cW[y] < warm_cap))
    glint_patch = L[yt:yb + 1, max(0, cx - 7):min(w, cx + 8)]
    glint_max = float(glint_patch.max()) if glint_patch.size else 0.0
    return {
        "cx": x0 + cx, "cy": y0 + cy,
        "D_iris": float(rx - lx + 1),
        "opening": opening,
        "H_iris": float(iris_rows),
        "glint_max": round(glint_max, 1),
    }

def measure_mouth_width(rgb, cx_mid, cy_mid, iod):
    """Estimate mouth horizontal span in pixels inside the lower-face ROI anchored to eyes."""
    h, w, _ = rgb.shape
    y0 = max(0, int(round(cy_mid + 0.55 * iod)))
    y1 = min(h, int(round(cy_mid + 1.30 * iod)))
    x0 = max(0, int(round(cx_mid - 0.85 * iod)))
    x1 = min(w, int(round(cx_mid + 0.85 * iod)))
    if y1 <= y0 + 4 or x1 <= x0 + 4:
        return 0.0
    patch = rgb[y0:y1, x0:x1]
    R, G, B = patch[:, :, 0], patch[:, :, 1], patch[:, :, 2]
    L = 0.299 * R + 0.587 * G + 0.114 * B
    med_L = float(np.median(L))
    # Dark lip parting / oral cavity or reddish lip band
    lip_mask = (L < med_L * 0.62) | ((R - G > 28.0) & (L < med_L * 0.92))
    cols = np.where(lip_mask.sum(axis=0) >= 2)[0]
    if len(cols) < 4:
        return 0.0
    return float(int(cols.max()) - int(cols.min()) + 1)

def main():
    if len(sys.argv) < 4:
        print("Usage: faces_head_measure_px.py <man> <out_dir> <tiers_csv>", file=sys.stderr)
        sys.exit(2)
    man = sys.argv[1]
    out_dir = sys.argv[2]
    tiers = [t.strip() for t in sys.argv[3].split(",") if t.strip()]
    target = SHEET_TARGETS[man]
    exprs = ["rest", "laugh", "smile", "blink"]

    results = {"man": man, "sheet_target": target, "pixel_measures": {}}
    sheet_tiles = []

    for tier in tiers:
        results["pixel_measures"][tier] = {}
        for angle in ["front", "seat"]:
            bL, bR = EYE_BOXES[(man, angle)]
            rest_path = os.path.join(out_dir, f"{man.lower()}_{tier}_{angle}_rest.png")
            if not os.path.exists(rest_path):
                continue
            rest_rgb = load_rgb(rest_path)
            rL = measure_eye_clean(rest_rgb, bL)
            rR = measure_eye_clean(rest_rgb, bR)
            iod_rest = max(1.0, float(rR["cx"] - rL["cx"]))
            d_rest = max(1.0, (rL["D_iris"] + rR["D_iris"]) / 2.0)

            results["pixel_measures"][tier][angle] = {
                "iod_rest_px": round(iod_rest, 1),
                "d_iris_rest_px": round(d_rest, 1),
                "d_over_iod": round(d_rest / iod_rest, 3),
                "expressions": {},
            }
            for expr in exprs:
                p = os.path.join(out_dir, f"{man.lower()}_{tier}_{angle}_{expr}.png")
                if not os.path.exists(p):
                    continue
                rgb = load_rgb(p)
                mL = measure_eye_clean(rgb, bL)
                mR = measure_eye_clean(rgb, bR)
                iod = max(1.0, float(mR["cx"] - mL["cx"]))
                op = (mL["opening"] + mR["opening"]) / 2.0
                h_ir = (mL["H_iris"] + mR["H_iris"]) / 2.0
                op_iod = op / iod
                pct_vs_sheet = (op_iod / target["op_iod"] - 1.0) * 100.0
                iris_pct = min(100.0, h_ir / d_rest * 100.0)
                mw_px = measure_mouth_width(rgb, (mL["cx"] + mR["cx"]) / 2.0, (mL["cy"] + mR["cy"]) / 2.0, iod)
                results["pixel_measures"][tier][angle]["expressions"][expr] = {
                    "open_px": round(op, 1),
                    "iod_px": round(iod, 1),
                    "open_over_iod": round(op_iod, 3),
                    "pct_vs_sheet": round(pct_vs_sheet, 1),
                    "in_25pct_band": abs(pct_vs_sheet) <= 25.0,
                    "iris_share_pct": round(iris_pct, 1),
                    "mouth_w_px": round(mw_px, 1),
                    "mouth_w_over_iod": round(mw_px / iod, 3),
                    "glint_max": round((mL["glint_max"] + mR["glint_max"]) / 2.0, 1),
                }
                if expr in ("rest", "laugh", "smile"):
                    sheet_tiles.append((f"{tier} {angle} {expr}", p))

    # Compact JPEG q90 contact sheet
    if sheet_tiles:
        cols = 3
        rows = (len(sheet_tiles) + cols - 1) // cols
        tw, th = 320, 320
        canvas = Image.new("RGB", (cols * tw, rows * th), (24, 24, 28))
        draw = ImageDraw.Draw(canvas)
        for idx, (label, path) in enumerate(sheet_tiles):
            im = Image.open(path).convert("RGB").resize((tw, th), Image.LANCZOS)
            r, c = divmod(idx, cols)
            canvas.paste(im, (c * tw, r * th))
            draw.rectangle([c * tw, r * th, c * tw + 220, r * th + 20], fill=(0, 0, 0))
            draw.text((c * tw + 6, r * th + 4), label, fill=(255, 255, 255))
        canvas.save(os.path.join(out_dir, f"{man.lower()}_sheet.jpg"), "JPEG", quality=90)

    print(json.dumps(results, indent=2))

if __name__ == "__main__":
    main()
