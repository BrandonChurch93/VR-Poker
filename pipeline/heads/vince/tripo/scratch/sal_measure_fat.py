#!/usr/bin/env python3
"""B875 (5) fat & proportion measures for Sal head (raw generated mesh or proof renders).

Measures the four B875 (5) rows beside Sheet F1:
  1. nose_width / face_width          (F1 ~0.30; face width measured at cheekbone skin excl. ears)
  2. mouth_row_width / cheekbone_width (jowl fullness: lower face width at mouth row / cheek width)
  3. lid_cover_of_iris_at_rest        (fraction of iris diameter covered by lids at rest)
  4. lower_lip_height_ipd             (mouth seam to mentolabial crease in IPD units)
"""
import argparse
import json
import os
import sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
if HERE not in sys.path:
    sys.path.insert(0, HERE)
import measure_b747 as m  # noqa: E402


def _skin_row_width(arr: np.ndarray, y_px: int, cx: float, ipd: float, excl_ears: bool = True) -> float:
    """Horizontal skin width at row y_px, excluding background and optionally ears."""
    h, w = arr.shape[:2]
    y = int(np.clip(round(y_px), 0, h - 1))
    fg = m._fg_mask(arr)
    xs = np.where(fg[y])[0]
    if len(xs) < 10:
        return 0.0
    if not excl_ears:
        return float(xs.max() - xs.min())
    # Exclude ears by clamping to the face-cheek envelope or finding the ear-neck/cheek notch.
    # On F1 and front renders, cheek skin lies within |x - cx| <= 1.25 * ipd; ears protrude beyond
    # or show a luminance crease at the ear root (~1.05..1.25 IPD).
    L = m._lum(arr[max(0, y - 3) : min(h, y + 4), :]).mean(axis=0)
    x_min, x_max = int(xs.min()), int(xs.max())
    # Walk inward from x_min and x_max if wider than 2.45 * ipd (ear protrusion)
    max_half = 1.24 * ipd
    if (cx - x_min) > max_half:
        # Look for ear-cheek boundary crease in [cx - 1.30*ipd, cx - 0.95*ipd]
        lo = max(x_min, int(cx - 1.30 * ipd))
        hi = max(lo + 2, int(cx - 0.95 * ipd))
        x_min = lo + int(np.argmin(L[lo:hi]))
    if (x_max - cx) > max_half:
        lo = min(x_max - 2, int(cx + 0.95 * ipd))
        hi = min(x_max, int(cx + 1.30 * ipd))
        if hi > lo:
            x_max = lo + int(np.argmin(L[lo:hi]))
    return float(max(0, x_max - x_min))


def measure_fat_2d(rest_arr: np.ndarray, L_pt=None, R_pt=None, ipd: float | None = None) -> dict:
    """Measure all four B875 (5) fat rows on a front rest image (Sheet F1 or build rest_front)."""
    if L_pt is None or R_pt is None or ipd is None:
        L_pt, R_pt, ipd = m.find_pupils(rest_arr)
    cx = 0.5 * (L_pt[0] + R_pt[0])
    ey = 0.5 * (L_pt[1] + R_pt[1])

    # Face width at cheekbone row (ey + 0.35*ipd, excluding ears) and mouth row (ey + 1.05*ipd)
    w_cheek = _skin_row_width(rest_arr, int(round(ey + 0.35 * ipd)), cx, ipd, excl_ears=True)
    w_mouth = _skin_row_width(rest_arr, int(round(ey + 1.05 * ipd)), cx, ipd, excl_ears=False)

    # Nose width (old gradient measure — catches inner nostril shadow on smooth clay/albedo)
    L_img = m._lum(rest_arr)
    yn0 = int(round(ey + 0.50 * ipd))
    yn1 = int(round(ey + 0.72 * ipd))
    prof = L_img[yn0:yn1, :].mean(axis=0)
    lx0, lx1 = max(0, int(cx - 0.52 * ipd)), max(1, int(cx - 0.18 * ipd))
    rx0, rx1 = min(rest_arr.shape[1] - 2, int(cx + 0.18 * ipd)), min(rest_arr.shape[1] - 1, int(cx + 0.52 * ipd))
    l_wing = lx0 + int(np.argmin(prof[lx0:lx1]))
    r_wing = rx0 + int(np.argmin(prof[rx0:rx1]))
    nose_w = float(max(0, r_wing - l_wing))

    # Nose width on the wings' outline (B925 (1)): 2d106det outer alar wing landmarks (77 & 83)
    nose_w_wings = nose_w
    try:
        import tempfile
        from PIL import Image
        import find_head_landmarks as fhl
        with tempfile.NamedTemporaryFile(suffix=".png", delete=False) as tf:
            tmp_p = tf.name
        Image.fromarray(rest_arr.astype(np.uint8)).save(tmp_p)
        pts2d = fhl.detect_front_landmarks_2d(tmp_p)
        os.unlink(tmp_p)
        if pts2d and "nose_wing_L" in pts2d and "nose_wing_R" in pts2d:
            nose_w_wings = float(abs(pts2d["nose_wing_L"][0] - pts2d["nose_wing_R"][0]) * rest_arr.shape[1])
    except Exception:
        pass

    eyes_r = m.measure_eyes(rest_arr, L_pt, R_pt, ipd)
    # B955 (2): horizontal iris diameter over distance between the two iris centres (IOD = IPD)
    iris_diams = []
    for pt in (L_pt, R_pt):
        px, py = int(round(pt[0])), int(round(pt[1]))
        h_img, w_img = L_img.shape
        y0, y1 = max(0, py - 2), min(h_img, py + 3)
        x0, x1 = max(0, int(px - 0.28 * ipd)), min(w_img, int(px + 0.28 * ipd))
        row = L_img[y0:y1, x0:x1].mean(axis=0)
        cx_loc = int(np.clip(px - x0, 0, len(row) - 1))
        # Dark iris center vs bright sclera flanks
        dark_val = float(np.percentile(row[max(0, cx_loc - 3) : min(len(row), cx_loc + 4)], 25))
        bright_val = float(np.percentile(row, 88))
        thresh = 0.5 * (dark_val + bright_val)
        # Walk left and right from cx_loc while below thresh
        li = cx_loc
        while li > 0 and row[li] < thresh:
            li -= 1
        ri = cx_loc
        while ri < len(row) - 1 and row[ri] < thresh:
            ri += 1
        iris_diams.append(float(max(1, ri - li)))
    iris_diam_px = float(np.mean(iris_diams))
    iris_diam_over_iod = float(iris_diam_px / max(ipd, 1.0))

    iris_d_ipd = 0.243  # Sal iris diameter / IPD (~17.5 mm / 72 mm)
    lid_cover = float(np.clip(1.0 - eyes_r["eye_open_ipd"] / iris_d_ipd, 0.0, 1.0))

    nmc = m.measure_nose_mouth_chin_rest(rest_arr, L_pt, R_pt, ipd)
    lower_lip_h = float(nmc["lower_lip_shadow_ipd"])

    return {
        "ipd_px": float(ipd),
        "iris_diam_px": iris_diam_px,
        "iris_diam_over_iod": iris_diam_over_iod,
        "nose_w_px": nose_w,
        "nose_w_wings_px": nose_w_wings,
        "cheek_w_px": w_cheek,
        "mouth_row_w_px": w_mouth,
        "nose_w_wings_over_face_w": float(nose_w_wings / max(w_cheek, 1.0)),
        "nose_w_over_face_w": float(nose_w / max(w_cheek, 1.0)),
        "mouth_w_over_cheek_w": float(w_mouth / max(w_cheek, 1.0)),
        "lid_cover_of_iris_rest": lid_cover,
        "eye_open_rest_ipd": float(eyes_r["eye_open_ipd"]),
        "lower_lip_height_ipd": lower_lip_h,
    }


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--refs", default="/tmp/blind_d11_refs")
    ap.add_argument("--film", default=None)
    ap.add_argument("--rough", default=None)
    ap.add_argument("--json-out", default=None)
    args = ap.parse_args()

    sv = m.load_sheet_crops(args.refs)
    res = {"sheet": measure_fat_2d(sv["rest_front"])}
    if args.film:
        fv = m.load_build_views(args.film)
        res["film"] = measure_fat_2d(fv["rest_front"])
    if args.rough:
        rv = m.load_build_views(args.rough)
        res["rough"] = measure_fat_2d(rv["rest_front"])

    print(f"{'B875 (5) FAT ROW':<34} | {'Sheet F1':>10} | {'Film':>10} | {'Rough':>10}")
    print("-" * 74)
    rows = [
        ("nose_w_wings_over_face_w", "Nose width / face width (wings)", ".3f"),
        ("nose_w_over_face_w", "Nose width / face width (old grad)", ".3f"),
        ("mouth_w_over_cheek_w", "Mouth-row width / cheekbone width", ".3f"),
        ("lid_cover_of_iris_rest", "Lid cover of iris at rest", ".3f"),
        ("iris_diam_over_iod", "Iris diameter / IOD (B955)", ".3f"),
        ("lower_lip_height_ipd", "Lower lip height (IPD)", ".3f"),
    ]
    for key, label, fmt in rows:
        sv_s = format(res["sheet"][key], fmt)
        fv_s = format(res["film"][key], fmt) if "film" in res else "-"
        rv_s = format(res["rough"][key], fmt) if "rough" in res else "-"
        print(f"{label:<34} | {sv_s:>10} | {fv_s:>10} | {rv_s:>10}")
    if args.json_out:
        with open(args.json_out, "w") as f:
            json.dump(res, f, indent=2)


if __name__ == "__main__":
    main()
