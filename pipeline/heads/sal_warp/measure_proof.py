"""Reproducible 8-measure likeness table for Sal front & side rest proofs.

All facial-feature search boxes are anchored on detected landmarks (iris center,
chin, nose tip) rather than shifting with the crown top (y_top). Only head height
H = y_chin - y_top uses y_top directly.
"""
import argparse
import json
import math
import os
import numpy as np
from PIL import Image


def _bg_mask(arr, tol=12.0):
    bg = np.median(
        np.concatenate([arr[:18, :18].reshape(-1, 3), arr[:18, -18:].reshape(-1, 3)]),
        axis=0,
    )
    raw = np.linalg.norm(arr - bg, axis=2) > tol
    # Keep only the connected component containing the head center (ignores detached cigar smoke)
    h, w = raw.shape
    cy, cx = h // 2, w // 2
    if not raw[cy, cx]:
        # Fallback to nearest foreground pixel to center
        ys, xs = np.where(raw)
        if not len(ys):
            return raw
        k = int(np.argmin((ys - cy) ** 2 + (xs - cx) ** 2))
        cy, cx = int(ys[k]), int(xs[k])
    visited = np.zeros_like(raw)
    stack = [(cy, cx)]
    visited[cy, cx] = True
    while stack:
        y, x = stack.pop()
        for ny, nx in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)):
            if 0 <= ny < h and 0 <= nx < w and raw[ny, nx] and not visited[ny, nx]:
                visited[ny, nx] = True
                stack.append((ny, nx))
    return visited


def _front_measures(path, y_chin_override=None):
    im = Image.open(path).convert("RGB")
    arr = np.array(im, dtype=np.float32)
    h, w, _ = arr.shape
    mask = _bg_mask(arr)

    ys_fg, xs_fg = np.where(mask)
    y_top = float(ys_fg.min())

    # Chin bottom: use override when suit/collar touches bottom of frame, else narrow neck-cut search
    if y_chin_override is not None:
        y_chin = float(y_chin_override)
    else:
        # Find where silhouette narrows from jaw into neck (y in 460..630)
        widths = []
        for y in range(440, min(h, 640)):
            xs = np.where(mask[y])[0]
            widths.append((y, float(xs.max() - xs.min()) if len(xs) else 0.0))
        # Chin bottom is where jaw width drops below 55% of mid-face width
        mid_xs = np.where(mask[int(h * 0.5)])[0]
        w_mid = float(mid_xs.max() - mid_xs.min()) if len(mid_xs) else 350.0
        y_chin = 590.0
        for y, wy in widths:
            if wy < 0.55 * w_mid:
                y_chin = float(y)
                break

    H = y_chin - y_top

    # Detect viewer-left iris/pupil center directly in a FIXED mid-face eye box (no y_top shift!)
    # Search y in [220..360], x in [185..270]
    eye_search = arr[220:360, 185:270].mean(axis=2)
    # Find darkest 5x5 block (pupil) to avoid catching brow hair at top of search box
    # Restrict pupil candidate below any brow: pupil has bright sclera horizontally adjacent!
    best_score = -1e9
    eye_cy, eye_cx = 295, 225
    for cy in range(25, eye_search.shape[0] - 15, 2):
        for cx in range(12, eye_search.shape[1] - 12, 2):
            p_val = float(eye_search[cy - 4:cy + 5, cx - 4:cx + 5].mean())
            if p_val > 95.0:
                continue
            # Sclera contrast to the left/right of pupil
            side_l = float(eye_search[cy - 3:cy + 4, max(0, cx - 18):max(1, cx - 7)].mean())
            side_r = float(eye_search[cy - 3:cy + 4, min(eye_search.shape[1] - 1, cx + 8):min(eye_search.shape[1], cx + 19)].mean())
            score = max(side_l, side_r) - p_val
            if score > best_score:
                best_score = score
                eye_cy = 220 + cy
                eye_cx = 185 + cx

    # Measure contiguous vertical dark iris/opening height at eye_cx ± 12 (does NOT move with y_top!)
    strip = arr[max(0, eye_cy - 32):min(h, eye_cy + 32), max(0, eye_cx - 12):min(w, eye_cx + 13)].mean(axis=2)
    col_min = strip.min(axis=1)
    center_row = eye_cy - max(0, eye_cy - 32)
    r_top = center_row
    while r_top > 0 and col_min[r_top - 1] < 98.0:
        r_top -= 1
    r_bot = center_row
    while r_bot < len(col_min) - 1 and col_min[r_bot + 1] < 98.0:
        r_bot += 1
    eye_top = max(0, eye_cy - 32) + r_top
    eye_bot = max(0, eye_cy - 32) + r_bot
    eye_open_px = float(eye_bot - eye_top + 1)
    eyeOpen_over_H = eye_open_px / H

    # Head width W at cheek/ear-root level anchored on eye_cy (eye_cy + 30 .. eye_cy + 90)
    ws = []
    for y in range(max(0, eye_cy + 20), min(h, eye_cy + 95)):
        xs = np.where(mask[y])[0]
        if len(xs):
            ws.append(float(xs.max() - xs.min()))
    W = float(np.median(ws)) if ws else 400.0
    H_over_W = H / W

    # Jowl width anchored between eye_cy and y_chin (72% of eye-to-chin down from eye_cy)
    y_jowl = int(eye_cy + 0.72 * (y_chin - eye_cy))
    jxs = np.where(mask[max(0, min(h - 1, y_jowl))])[0]
    jowl_w = float(jxs.max() - jxs.min()) if len(jxs) else W * 0.75
    jowl_over_H = jowl_w / H

    # Brow angle anchored strictly ABOVE detected eye_top ([eye_top - 52 .. eye_top - 8], x in 170..268)
    by0 = max(0, eye_top - 52)
    by1 = max(by0 + 8, eye_top - 8)
    broi = arr[by0:by1, 170:268].mean(axis=2)
    bxs, bys = [], []
    for cx in range(broi.shape[1]):
        col = broi[:, cx]
        dark = np.where(col < 105.0)[0]
        if len(dark) >= 2:
            bxs.append(170 + cx)
            bys.append(by0 + float(dark.mean()))
    if len(bxs) >= 10:
        slope, _ = np.polyfit(np.array(bxs, dtype=float), np.array(bys, dtype=float), 1)
        browDeg = float(math.degrees(math.atan(slope)))
    else:
        browDeg = float("nan")

    # Nose ball width anchored below eye_cy ([eye_cy + 45 .. eye_cy + 125], x in 215..385)
    ny0 = min(h - 10, eye_cy + 45)
    ny1 = min(h, eye_cy + 125)
    nroi = arr[ny0:ny1, 215:385].mean(axis=2)
    gx = np.abs(np.diff(nroi, axis=1))
    wing_prof = gx[int(gx.shape[0] * 0.45):].mean(axis=0)
    mid = wing_prof.shape[0] // 2
    # Search outer alar wings at 28..80 px from midline (avoids narrow nose-bridge highlight)
    left_edge = int(np.argmax(wing_prof[max(0, mid - 80):mid - 28])) + max(0, mid - 80)
    right_edge = mid + 28 + int(np.argmax(wing_prof[mid + 28:min(len(wing_prof), mid + 80)]))
    ballW_over_W = float(right_edge - left_edge) / W

    return {
        "y_top": round(y_top, 1),
        "y_chin": round(y_chin, 1),
        "eye_cy": int(eye_cy),
        "eye_open_px": round(eye_open_px, 1),
        "H_px": round(H, 1),
        "W_px": round(W, 1),
        "ballW_over_W": round(ballW_over_W, 3),
        "eyeOpen_over_H": round(eyeOpen_over_H, 3),
        "browDeg": round(browDeg, 1),
        "H_over_W": round(H_over_W, 3),
        "jowl_over_H": round(jowl_over_H, 3),
    }


def _side_measures(path, H_front_px, eye_cy, y_chin_override=None):
    im = Image.open(path).convert("RGB")
    arr = np.array(im, dtype=np.float32)
    h, w, _ = arr.shape
    mask = _bg_mask(arr)

    ys_fg, xs_fg = np.where(mask)
    y_top = float(ys_fg.min())
    y_bot = float(y_chin_override) if y_chin_override is not None else float(min(ys_fg.max(), 605))

    # Rightmost profile curve x_right(y) for y in [y_top..y_bot]
    y_lo, y_hi = int(y_top + 20), int(min(h - 1, y_bot - 20))
    prof_y = np.arange(y_lo, y_hi)
    prof_x = np.array([float(np.where(mask[y])[0].max()) if mask[y].any() else 0.0 for y in prof_y])
    prof_l = np.array([float(np.where(mask[y])[0].min()) if mask[y].any() else float(w) for y in prof_y])

    # Head depth D = median horizontal span across mid-head (back of skull to brow/nose bridge)
    D = float(np.percentile(prof_x - prof_l, 85))

    # Nose tip = rightmost extremum anchored below eye_cy (strictly above mouth/cigar, no y_top shift!)
    tip_sel = (prof_y >= eye_cy + 20) & (prof_y <= eye_cy + 95)
    tip_i = int(np.where(tip_sel)[0][int(np.argmax(prof_x[tip_sel]))])
    y_tip = int(prof_y[tip_i])
    x_tip = float(prof_x[tip_i])

    # Tip radius of curvature: fit circle/parabola x(y) = x_tip - (y - y_tip)^2 / (2 R) over ±16 px
    win = np.abs(prof_y - y_tip) <= 16
    dy = prof_y[win] - y_tip
    dx = x_tip - prof_x[win]
    # Robust quadratic fit dx = a * dy^2 => R = 1 / (2 a)
    a = float(np.sum(dx * (dy ** 2)) / max(1e-6, np.sum(dy ** 4)))
    tip_R = 1.0 / max(1e-4, 2.0 * a)
    tipR_over_H = tip_R / H_front_px

    # Glabella notch: minimum x_right in [y_tip - 130 .. y_tip - 40] (anchored on y_tip!)
    g_sel = (prof_y >= y_tip - 130) & (prof_y <= y_tip - 40)
    x_glab = float(prof_x[g_sel].min()) if g_sel.any() else x_tip
    tip_to_glabella_over_D = (x_tip - x_glab) / D

    # Subnasale notch: minimum x_right in [y_tip + 8 .. y_tip + 55] (anchored on y_tip!)
    s_sel = (prof_y >= y_tip + 8) & (prof_y <= y_tip + 55)
    x_sub = float(prof_x[s_sel].min()) if s_sel.any() else x_tip
    tip_to_subnasale_over_D = (x_tip - x_sub) / D

    return {
        "y_tip": y_tip,
        "D_px": round(D, 1),
        "tipR_over_H": round(tipR_over_H, 3),
        "tip_to_glabella_over_D": round(tip_to_glabella_over_D, 3),
        "tip_to_subnasale_over_D": round(tip_to_subnasale_over_D, 3),
    }


def measure_pair(front_png, side_png, y_chin=None):
    fm = _front_measures(front_png, y_chin_override=y_chin)
    sm = _side_measures(side_png, fm["H_px"], fm["eye_cy"], y_chin_override=y_chin)
    out = dict(fm)
    out.update(sm)
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--front", required=True)
    ap.add_argument("--side", required=True)
    ap.add_argument("--y-chin", type=float, default=None)
    args = ap.parse_args()
    print(json.dumps(measure_pair(args.front, args.side, args.y_chin), indent=2))


if __name__ == "__main__":
    main()
