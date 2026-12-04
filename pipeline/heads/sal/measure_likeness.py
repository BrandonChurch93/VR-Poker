#!/usr/bin/env python3
"""Measure Step 1 likeness ratios and front/side outline errors vs approved F1 & P1 sheets.

Usage:
  python3 pipeline/heads/sal/measure_likeness.py \
      --front-img /tmp/p18_step1/p17_front.png \
      --side-img /tmp/p18_step1/p17_side.png \
      --out-dir /tmp/p18_step1/baseline
"""

from __future__ import annotations

import argparse
import json
import math
import os
from typing import Dict, List, Tuple

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
APPROVED_F1 = os.path.join(REPO, "references", "approved", "VR Poker - R4 F1 - 2400x1792.png")
APPROVED_P1 = os.path.join(REPO, "references", "approved", "VR Poker - R4 P1 - 2400x1792.png")
TABLE_PATH = os.path.join(REPO, "pipeline", "blender", "look", "sal_table.json")


def _font(size: int = 16):
    for p in (
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    ):
        if os.path.isfile(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def load_f1_rest() -> Image.Image:
    f1 = Image.open(APPROVED_F1).convert("RGB")
    with open(TABLE_PATH, "r", encoding="utf-8") as f:
        tbl = json.load(f)
    b0 = tbl["f1_front"]["cut_box"]
    return f1.crop((b0[0], b0[1], b0[2], b0[3])).resize((700, 740), Image.Resampling.LANCZOS)


def load_p1_side() -> Tuple[Image.Image, Tuple[int, int, int]]:
    p1 = Image.open(APPROVED_P1).convert("RGB")
    with open(TABLE_PATH, "r", encoding="utf-8") as f:
        tbl = json.load(f)
    pb = tbl["p1_side"]["cut_box"]
    crop = p1.crop(tuple(pb))
    cw, ch = crop.size
    scaled_h = int(round(600.0 * ch / cw))
    res = crop.resize((600, scaled_h), Image.Resampling.LANCZOS)
    bg = res.getpixel((4, 4))
    canvas = Image.new("RGB", (600, 600), bg)
    y_off = (600 - scaled_h) // 2
    canvas.paste(res, (0, y_off))
    return canvas, (600, scaled_h, y_off)


def silhouette_mask(img_rgb: Image.Image, tol: float = 15.0) -> np.ndarray:
    arr = np.asarray(img_rgb, dtype=np.float32)
    corners = np.concatenate([
        arr[:12, :12].reshape(-1, 3),
        arr[:12, -12:].reshape(-1, 3),
        arr[-12:, :12].reshape(-1, 3),
    ], axis=0)
    bg = np.median(corners, axis=0)
    return np.linalg.norm(arr - bg[None, None, :], axis=2) > tol


def clean_f1_head_mask(f1_rest: Image.Image) -> np.ndarray:
    """Head+ears+jaw+chin silhouette of F1 rest (700x740), excluding smoke, cigar, and suit/collar."""
    m = silhouette_mask(f1_rest, tol=14.0)
    # Remove cigar smoke on viewer-right and cigar protruding right
    m[:, 596:] = False
    m[440:538, 566:] = False
    # Below y=510, F1's cream shirt collar and purple suit jacket overlap the outer sides;
    # trace F1's actual jaw/double-chin contour cleanly (verified against f1_grid.png).
    jaw_knots_y = np.array([505, 525, 550, 575, 600, 625, 650, 675], dtype=np.float32)
    jaw_knots_l = np.array([126, 130, 140, 155, 178, 206, 248, 340], dtype=np.float32)
    jaw_knots_r = np.array([566, 561, 552, 536, 514, 486, 442, 355], dtype=np.float32)
    for y in range(505, 676):
        lx = int(round(float(np.interp(y, jaw_knots_y, jaw_knots_l))))
        rx = int(round(float(np.interp(y, jaw_knots_y, jaw_knots_r))))
        m[y, :lx] = False
        m[y, rx + 1:] = False
        m[y, lx:rx + 1] = True
    m[676:, :] = False
    return m


def clean_built_front_mask(front_img: Image.Image) -> np.ndarray:
    """Head+ears+jaw+neck silhouette of built front render (700x740), excluding protruding cigar."""
    m = silhouette_mask(front_img, tol=14.0)
    # Exclude cigar protruding past viewer-right cheek/jaw (y 444..545, x > 562)
    m[444:545, 562:] = False
    return m


def clean_p1_side_mask(p1_side: Image.Image) -> np.ndarray:
    """Head+neck silhouette of P1 side (600x600), excluding cigar, smoke, and suit jacket (preserving lips!)."""
    arr = np.asarray(p1_side, dtype=np.float32)
    m = silhouette_mask(p1_side, tol=15.0)
    # Remove smoke (x >= 550) and ONLY the cigar shaft protruding past lips (y 378..454, x >= 499)
    m[:, 550:] = False
    m[378:454, 499:] = False
    # Remove suit jacket + cream collar on lower back (y >= 395)
    r, g, b = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2]
    is_suit = (r < 140) & (g < 120) & ((r - b) < 35)
    is_collar = (r > 180) & (g > 160) & (b > 120) & ((r - g) < 30)
    for y in range(390, 600):
        xs = np.where(m[y])[0]
        if len(xs) < 10:
            continue
        lx = int(xs[0])
        while lx < 420 and (is_suit[y, lx] or is_collar[y, lx] or not m[y, lx]):
            lx += 1
        m[y, :lx] = False
    return m


def clean_built_side_mask(side_img: Image.Image) -> np.ndarray:
    m = silhouette_mask(side_img, tol=15.0)
    # Remove cigar protruding past mouth (y 345..435, x > 502)
    m[345:435, 502:] = False
    return m


# Verified pixel landmarks on approved F1 rest (700x740) and approved P1 side (600x600)
# directly read from the 25px coordinate grids in /tmp/p18_step1/{f1_grid,p1_grid}.png.
F1_LANDMARKS = dict(
    crown_y=43.0,
    chin_y=675.0,           # bottom of double chin above collar shadow
    chin_ball_y=628.0,
    brow_row=225,
    cheekbone_row=345,
    mouth_row=468,
    jaw_row=530,
    neck_row=640,
    skull_left_at_ear=124.0,
    skull_right_at_ear=566.0,
    ear_left_outer=95.0,
    ear_right_outer=592.0,
    ear_top_y=290.0,
    ear_bottom_y=438.0,
    nose_left_x=280.0,
    nose_right_x=418.0,
    nose_row=365,
    eye_l_x0=212.0,
    eye_l_x1=295.0,
    eye_l_y0=276.0,
    eye_l_y1=299.0,
    eye_r_x0=405.0,
    eye_r_x1=485.0,
    eye_r_y0=276.0,
    eye_r_y1=299.0,
    brow_thickness_px=34.0,
    brow_to_lid_gap_px=28.0,
    mouth_left_x=250.0,
    mouth_right_x=465.0,
)

P1_LANDMARKS = dict(
    crown_y=50.0,
    under_chin_lowest_y=558.0,
    forehead_line_x=468.0,
    nose_root_y=252.0,
    nose_tip_x=538.0,
    nose_tip_y=318.0,
    nose_base_x=482.0,
    nose_base_y=342.0,
    upper_lip_x=498.0,
    lower_lip_x=496.0,
    chin_x=496.0,
    ear_top_y=224.0,
    ear_bottom_y=367.0,
    ear_left_x=172.0,
    ear_right_x=260.0,
    ear_tilt_deg=14.0,
)


def detect_built_front_landmarks(front_img: Image.Image, m_front: np.ndarray, meta_3d: dict | None = None) -> dict:
    """Measure front landmarks on the built 700x740 render (using 3D projection metadata if supplied, else image detection)."""
    if meta_3d and "front" in meta_3d:
        lm = dict(meta_3d["front"])
    else:
        arr = np.asarray(front_img, dtype=np.float32)
        ys = np.where(m_front[:, 200:500].any(axis=1))[0]
        crown_y = float(ys[0])

        # Detect dark sclera/iris openings in left & right eye ROIs
        # Eye whites are very bright (R,G,B > 185, low saturation)
        r, g, b = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2]
        sat = np.max(arr, axis=2) - np.min(arr, axis=2)
        lum = 0.299 * r + 0.587 * g + 0.114 * b

        def _eye_box(x0, x1, y0, y1):
            roi_sclera = (lum[y0:y1, x0:x1] > 170) & (sat[y0:y1, x0:x1] < 40)
            roi_iris = lum[y0:y1, x0:x1] < 85
            roi = roi_sclera | roi_iris
            ey, ex = np.where(roi)
            if len(ex) < 20:
                return x0 + 20.0, x1 - 20.0, y0 + 20.0, y1 - 20.0
            return (
                float(x0 + np.percentile(ex, 2)),
                float(x0 + np.percentile(ex, 98)),
                float(y0 + np.percentile(ey, 3)),
                float(y0 + np.percentile(ey, 97)),
            )

        el_x0, el_x1, el_y0, el_y1 = _eye_box(180, 310, 245, 315)
        er_x0, er_x1, er_y0, er_y1 = _eye_box(390, 520, 245, 315)

        # Detect dark brows above eyes (y=170..255, x=175..320)
        brow_roi = lum[170:255, 175:320] < 115
        by, bx = np.where(brow_roi)
        if len(by) >= 20:
            brow_top = 170.0 + float(np.percentile(by, 5))
            brow_bot = 170.0 + float(np.percentile(by, 95))
            # average vertical thickness across brow columns
            col_th = []
            for cx in range(brow_roi.shape[1]):
                ys_c = np.where(brow_roi[:, cx])[0]
                if len(ys_c) >= 5:
                    col_th.append(float(ys_c[-1] - ys_c[0]))
            brow_th = float(np.median(col_th)) if col_th else (brow_bot - brow_top)
        else:
            brow_top, brow_bot, brow_th = 185.0, 218.0, 28.0
        brow_gap = max(1.0, el_y0 - brow_bot)

        # Detect chin bottom (where lower chin contour narrows into neck, or dark shadow under chin)
        # Look for sharpest width drop below y=580
        chin_y = 675.0
        prev_w = None
        for y in range(580, 725):
            xs = np.where(m_front[y])[0]
            if len(xs) >= 10:
                w = xs[-1] - xs[0]
                if prev_w is not None and (prev_w - w) >= 4 and y > 625:
                    chin_y = float(y)
                    break
                prev_w = w
        # Fallback: find where chin silhouette meets neck column
        ws = [(y, int(np.where(m_front[y])[0][-1] - np.where(m_front[y])[0][0]))
              for y in range(600, 735) if np.any(m_front[y])]
        if ws:
            min_w = min(w for _, w in ws)
            for y, w in ws:
                if w <= min_w + 18:
                    chin_y = float(y)
                    break

        # Nose wings: detect nostril/alar shadow dark dips in y=340..405, x=265..435
        nose_roi = lum[345:408, 265:435]
        # Horizontal gradient peak on left & right wings
        gx = np.diff(nose_roi, axis=1)
        left_wing = 265.0 + float(np.argmin(np.mean(gx[:, :75], axis=0)))
        right_wing = 265.0 + 95.0 + float(np.argmax(np.mean(gx[:, 95:], axis=0)))
        # Clamp to plausible range if gradient hits nostril instead
        if right_wing - left_wing < 85:
            left_wing, right_wing = 285.0, 415.0

        # Mouth width: dark mouth slit in y=435..510, x=215..495
        mouth_roi = lum[440:505, 215:495] < 85
        my, mx = np.where(mouth_roi)
        if len(mx) >= 15:
            mouth_l = 215.0 + float(np.percentile(mx, 2))
            mouth_r = 215.0 + float(np.percentile(mx, 98))
        else:
            mouth_l, mouth_r = 250.0, 420.0

        # Ear bounds from silhouette protrusion in y=240..480
        # Skull edge just above ears (y=220) and below ears (y=470)
        xs_above = np.where(m_front[225])[0]
        xs_below = np.where(m_front[470])[0]
        skull_l = float(min(xs_above[0], xs_below[0])) if (len(xs_above) and len(xs_below)) else 120.0
        skull_r = float(max(xs_above[-1], xs_below[-1])) if (len(xs_above) and len(xs_below)) else 580.0
        ear_ys = []
        ear_l_min = skull_l
        ear_r_max = skull_r
        for y in range(245, 470):
            xs = np.where(m_front[y])[0]
            if len(xs) >= 10:
                if xs[0] < skull_l - 4 or xs[-1] > skull_r + 4:
                    ear_ys.append(y)
                    ear_l_min = min(ear_l_min, float(xs[0]))
                    ear_r_max = max(ear_r_max, float(xs[-1]))
        ear_top = float(min(ear_ys)) if ear_ys else 260.0
        ear_bot = float(max(ear_ys)) if ear_ys else 450.0

        lm = dict(
            crown_y=crown_y,
            chin_y=chin_y,
            brow_row=225,
            cheekbone_row=345,
            mouth_row=468,
            jaw_row=530,
            neck_row=685,
            skull_left_at_ear=skull_l,
            skull_right_at_ear=skull_r,
            ear_left_outer=ear_l_min,
            ear_right_outer=ear_r_max,
            ear_top_y=ear_top,
            ear_bottom_y=ear_bot,
            nose_left_x=left_wing,
            nose_right_x=right_wing,
            nose_row=365,
            eye_l_x0=el_x0,
            eye_l_x1=el_x1,
            eye_l_y0=el_y0,
            eye_l_y1=el_y1,
            eye_r_x0=er_x0,
            eye_r_x1=er_x1,
            eye_r_y0=er_y0,
            eye_r_y1=er_y1,
            brow_thickness_px=brow_th,
            brow_to_lid_gap_px=brow_gap,
            mouth_left_x=mouth_l,
            mouth_right_x=mouth_r,
        )
    return lm


def detect_built_side_landmarks(side_img: Image.Image, m_side: np.ndarray, meta_3d: dict | None = None) -> dict:
    if meta_3d and "side" in meta_3d:
        return dict(meta_3d["side"])
    ys = np.where(m_side.any(axis=1))[0]
    crown_y = float(ys[0])
    # Front edge per row
    front_x = {}
    for y in range(int(crown_y), 590):
        xs = np.where(m_side[y])[0]
        if len(xs) >= 10:
            front_x[y] = float(xs[-1])

    forehead_xs = [front_x[y] for y in range(135, 195) if y in front_x]
    forehead_line_x = float(np.median(forehead_xs)) if forehead_xs else 450.0
    # Nose tip = max front_x in y=270..340
    nose_ys = [y for y in range(270, 340) if y in front_x]
    nose_tip_y = float(max(nose_ys, key=lambda y: front_x[y])) if nose_ys else 315.0
    nose_tip_x = front_x.get(int(nose_tip_y), 540.0)
    # Nose root = local min front_x in y=220..265
    root_ys = [y for y in range(220, 265) if y in front_x]
    nose_root_y = float(min(root_ys, key=lambda y: front_x[y])) if root_ys else 245.0
    # Nose base = local min front_x in y=325..355
    base_ys = [y for y in range(325, 355) if y in front_x]
    nose_base_y = float(min(base_ys, key=lambda y: front_x[y])) if base_ys else 335.0
    nose_base_x = front_x.get(int(nose_base_y), 485.0)
    # Lips & chin
    upper_lip_x = max((front_x[y] for y in range(350, 380) if y in front_x), default=490.0)
    lower_lip_x = max((front_x[y] for y in range(380, 425) if y in front_x), default=488.0)
    chin_x = max((front_x[y] for y in range(460, 520) if y in front_x), default=490.0)
    # Lowest point of under-chin line: where front_x drops sharply into neck below y=500
    under_chin_y = 545.0
    for y in range(510, 580):
        if y in front_x and (y - 6) in front_x and (front_x[y - 6] - front_x[y]) > 10:
            under_chin_y = float(y)
    # Ear defaults (overridden by 3D metadata when present)
    return dict(
        crown_y=crown_y,
        under_chin_lowest_y=under_chin_y,
        forehead_line_x=forehead_line_x,
        nose_root_y=nose_root_y,
        nose_tip_x=nose_tip_x,
        nose_tip_y=nose_tip_y,
        nose_base_x=nose_base_x,
        nose_base_y=nose_base_y,
        upper_lip_x=upper_lip_x,
        lower_lip_x=lower_lip_x,
        chin_x=chin_x,
        ear_top_y=197.0,
        ear_bottom_y=375.0,
        ear_left_x=166.0,
        ear_right_x=242.0,
        ear_tilt_deg=4.0,
    )


def _row_width(m: np.ndarray, row: int, exclude_ears_x: Tuple[int, int] | None = None) -> Tuple[float, float, float]:
    xs = np.where(m[row])[0]
    if exclude_ears_x is not None:
        xs = xs[(xs >= exclude_ears_x[0]) & (xs <= exclude_ears_x[1])]
    if len(xs) < 10:
        return 0.0, 0.0, 0.0
    return float(xs[0]), float(xs[-1]), float(xs[-1] - xs[0])


def compute_front_ratios(m: np.ndarray, lm: dict) -> Dict[str, float]:
    h = max(1.0, lm["chin_y"] - lm["crown_y"])
    _, _, w_brow = _row_width(m, int(lm["brow_row"]))
    # Cheekbone width excluding ear protrusion if ears sit at cheekbone row
    ear_clamp = (int(lm["skull_left_at_ear"]), int(lm["skull_right_at_ear"]))
    _, _, w_cheek = _row_width(m, int(lm["cheekbone_row"]), ear_clamp)
    _, _, w_mouth = _row_width(m, int(lm["mouth_row"]))
    _, _, w_jaw = _row_width(m, int(lm["jaw_row"]))
    _, _, w_neck = _row_width(m, int(lm["neck_row"]))
    _, _, w_nose_row = _row_width(m, int(lm["nose_row"]), ear_clamp)

    # Widest jowl/face row (below brow, excluding ears)
    best_w = 0.0
    best_row = int(lm["cheekbone_row"])
    for y in range(int(lm["brow_row"]), int(lm["chin_y"]) - 40):
        clamp = ear_clamp if (lm["ear_top_y"] <= y <= lm["ear_bottom_y"]) else None
        _, _, wy = _row_width(m, y, clamp)
        if wy > best_w:
            best_w = wy
            best_row = y

    eye_l_w = max(1.0, lm["eye_l_x1"] - lm["eye_l_x0"])
    eye_l_h = max(1.0, lm["eye_l_y1"] - lm["eye_l_y0"])
    eye_r_w = max(1.0, lm["eye_r_x1"] - lm["eye_r_x0"])
    eye_r_h = max(1.0, lm["eye_r_y1"] - lm["eye_r_y0"])
    eye_w = 0.5 * (eye_l_w + eye_r_w)
    eye_h = 0.5 * (eye_l_h + eye_r_h)
    inner_dist = max(1.0, lm["eye_r_x0"] - lm["eye_l_x1"])
    _, _, w_eye_row = _row_width(m, int(0.5 * (lm["eye_l_y0"] + lm["eye_l_y1"])), ear_clamp)

    nose_w = max(1.0, lm["nose_right_x"] - lm["nose_left_x"])
    mouth_w = max(1.0, lm["mouth_right_x"] - lm["mouth_left_x"])
    ear_protrude = 0.5 * (
        max(0.0, lm["skull_left_at_ear"] - lm["ear_left_outer"])
        + max(0.0, lm["ear_right_outer"] - lm["skull_right_at_ear"])
    )
    head_w = max(w_brow, best_w, 1.0)

    return {
        "front_width_brow_over_h": w_brow / h,
        "front_width_cheekbone_over_h": w_cheek / h,
        "front_width_mouth_over_h": w_mouth / h,
        "front_width_widest_jowl_over_h": best_w / h,
        "front_widest_row_frac_h": (best_row - lm["crown_y"]) / h,
        "front_nose_width_over_face_w": nose_w / max(w_nose_row, 1.0),
        "front_eye_open_h_over_w": eye_h / eye_w,
        "front_eye_width_over_face_w": eye_w / max(w_eye_row, 1.0),
        "front_inner_eye_dist_over_face_w": inner_dist / max(w_eye_row, 1.0),
        "front_brow_thickness_over_h": lm["brow_thickness_px"] / h,
        "front_brow_to_lid_gap_over_h": lm["brow_to_lid_gap_px"] / h,
        "front_mouth_width_over_face_w": mouth_w / max(w_mouth, 1.0),
        "front_ear_top_frac_h": (lm["ear_top_y"] - lm["crown_y"]) / h,
        "front_ear_bottom_frac_h": (lm["ear_bottom_y"] - lm["crown_y"]) / h,
        "front_ear_protrusion_over_head_w": ear_protrude / head_w,
        "front_neck_width_over_jaw_w": w_neck / max(w_jaw, 1.0),
    }


def compute_side_ratios(lm: dict) -> Dict[str, float]:
    h = max(1.0, lm["under_chin_lowest_y"] - lm["crown_y"])
    return {
        "side_nose_tip_ahead_forehead_over_h": (lm["nose_tip_x"] - lm["forehead_line_x"]) / h,
        "side_nose_length_over_h": (lm["nose_base_y"] - lm["nose_root_y"]) / h,
        "side_upper_lip_vs_nose_base_over_h": (lm["upper_lip_x"] - lm["nose_base_x"]) / h,
        "side_lower_lip_vs_nose_base_over_h": (lm["lower_lip_x"] - lm["nose_base_x"]) / h,
        "side_chin_vs_nose_base_over_h": (lm["chin_x"] - lm["nose_base_x"]) / h,
        "side_under_chin_lowest_y_px": lm["under_chin_lowest_y"],
        "side_ear_height_over_h": (lm["ear_bottom_y"] - lm["ear_top_y"]) / h,
        "side_ear_width_over_h": (lm["ear_right_x"] - lm["ear_left_x"]) / h,
        "side_ear_tilt_deg": lm["ear_tilt_deg"],
    }


def draw_outline_overlay_front(
    front_img: Image.Image, m_f1: np.ndarray, m_built: np.ndarray, out_path: str
) -> dict:
    """Draw F1 outline (green) and Built outline (cyan/red where err > 8px) over Built Front, with per-row errors."""
    ov = front_img.copy()
    arr = np.asarray(ov, dtype=np.uint8).copy()
    d = ImageDraw.Draw(ov)
    font = _font(13)

    rows_data = []
    left_abs, right_abs = [], []
    over_8 = []
    # Measure from crown+20 (y=65) down to chin/neck (y=620)
    for y in range(65, 625):
        xs_f = np.where(m_f1[y])[0]
        xs_b = np.where(m_built[y])[0]
        if len(xs_f) >= 10 and len(xs_b) >= 10:
            fl, fr = int(xs_f[0]), int(xs_f[-1])
            bl, br = int(xs_b[0]), int(xs_b[-1])
            el = bl - fl
            er = br - fr
            left_abs.append(abs(el))
            right_abs.append(abs(er))
            if abs(el) > 8 or abs(er) > 8:
                over_8.append(dict(row_y=y, left_err_px=el, right_err_px=er))
            rows_data.append((y, fl, fr, bl, br, el, er))
            # Draw F1 green outline
            for ex in (fl, fr):
                arr[y, max(0, ex - 1):min(700, ex + 2)] = [30, 225, 60]
            # Draw Built outline (red if > 8px, cyan otherwise)
            cl = [245, 45, 45] if abs(el) > 8 else [40, 200, 245]
            cr = [245, 45, 45] if abs(er) > 8 else [40, 200, 245]
            arr[y, max(0, bl - 1):min(700, bl + 2)] = cl
            arr[y, max(0, br - 1):min(700, br + 2)] = cr

    ov = Image.fromarray(arr)
    d = ImageDraw.Draw(ov)
    for y, fl, fr, bl, br, el, er in rows_data[::28]:
        d.text((max(4, min(fl, bl) - 42), y - 6), f"{el:+d}", fill=(255, 230, 80) if abs(el) <= 8 else (255, 80, 80), font=font)
        d.text((min(655, max(fr, br) + 6), y - 6), f"{er:+d}", fill=(255, 230, 80) if abs(er) <= 8 else (255, 80, 80), font=font)

    mean_abs = float(np.mean(left_abs + right_abs)) if left_abs else 0.0
    max_abs = int(max(left_abs + right_abs)) if left_abs else 0
    d.rectangle((0, 0, 700, 26), fill=(25, 25, 25))
    d.text(
        (8, 5),
        f"Front Outline vs F1 (Green=F1, Cyan/Red=Build) | mean={mean_abs:.2f}px, max={max_abs}px, rows>8px={len(over_8)}",
        fill=(245, 245, 245),
        font=font,
    )
    ov.save(out_path)
    return dict(
        mean_abs_px=round(mean_abs, 2),
        left_mean_abs_px=round(float(np.mean(left_abs)), 2) if left_abs else None,
        right_mean_abs_px=round(float(np.mean(right_abs)), 2) if right_abs else None,
        max_abs_px=max_abs,
        rows_over_8px_count=len(over_8),
        sample_rows_over_8px=over_8[::max(1, len(over_8) // 10)][:10] if over_8 else [],
    )


def draw_outline_overlay_side(
    side_img: Image.Image, m_p1: np.ndarray, m_built: np.ndarray, out_path: str
) -> dict:
    """Draw P1 outline (green) and Built outline over Built Side + 40 evenly spaced rows with signed errors."""
    ov = side_img.copy()
    arr = np.asarray(ov, dtype=np.uint8).copy()

    # 40 evenly spaced rows from crown (y=60) to under chin (y=545)
    sample_ys = [int(round(y)) for y in np.linspace(60, 545, 40)]
    rows_40 = []
    front_abs, back_abs = [], []
    over_10_front, over_10_back = [], []

    for y in range(55, 560):
        xs_p = np.where(m_p1[y])[0]
        xs_b = np.where(m_built[y])[0]
        if len(xs_p) >= 10 and len(xs_b) >= 10:
            pb, pf = int(xs_p[0]), int(xs_p[-1])
            bb, bf = int(xs_b[0]), int(xs_b[-1])
            for ex in (pb, pf):
                arr[y, max(0, ex - 1):min(600, ex + 2)] = [30, 225, 60]
            cb = [245, 45, 45] if abs(bb - pb) > 10 else [40, 200, 245]
            cf = [245, 45, 45] if abs(bf - pf) > 10 else [40, 200, 245]
            arr[y, max(0, bb - 1):min(600, bb + 2)] = cb
            arr[y, max(0, bf - 1):min(600, bf + 2)] = cf

    ov = Image.fromarray(arr)
    d = ImageDraw.Draw(ov)
    font = _font(12)

    for idx, y in enumerate(sample_ys):
        xs_p = np.where(m_p1[y])[0]
        xs_b = np.where(m_built[y])[0]
        if len(xs_p) >= 10 and len(xs_b) >= 10:
            pb, pf = int(xs_p[0]), int(xs_p[-1])
            bb, bf = int(xs_b[0]), int(xs_b[-1])
            eb = bb - pb
            ef = bf - pf
            front_abs.append(abs(ef))
            # Back edge valid above collar/jacket (y <= 405)
            if y <= 405:
                back_abs.append(abs(eb))
                if abs(eb) > 10:
                    over_10_back.append(dict(row_y=y, back_err_px=eb))
            if abs(ef) > 10:
                over_10_front.append(dict(row_y=y, front_err_px=ef))
            rows_40.append(dict(
                row_y=y,
                p1_back_x=pb, build_back_x=bb, back_err_px=eb,
                p1_front_x=pf, build_front_x=bf, front_err_px=ef,
            ))
            if idx % 2 == 0:
                d.text((max(4, min(pb, bb) - 36), y - 6), f"{eb:+d}", fill=(255, 230, 80) if abs(eb) <= 10 else (255, 80, 80), font=font)
                d.text((min(560, max(pf, bf) + 5), y - 6), f"{ef:+d}", fill=(255, 230, 80) if abs(ef) <= 10 else (255, 80, 80), font=font)

    f_mean = float(np.mean(front_abs)) if front_abs else 0.0
    b_mean = float(np.mean(back_abs)) if back_abs else 0.0
    d.rectangle((0, 0, 600, 26), fill=(25, 25, 25))
    d.text(
        (8, 5),
        f"Side vs P1 (Green=P1, Cyan/Red=Build) | front={f_mean:.2f}px, back={b_mean:.2f}px",
        fill=(245, 245, 245),
        font=font,
    )
    ov.save(out_path)
    return dict(
        front_mean_abs_px=round(f_mean, 2),
        back_mean_abs_px=round(b_mean, 2),
        front_rows_over_10px=over_10_front,
        back_rows_over_10px=over_10_back,
        rows_40=rows_40,
    )


def evaluate_likeness(front_img_path: str, side_img_path: str, out_dir: str, meta_3d_path: str | None = None) -> dict:
    os.makedirs(out_dir, exist_ok=True)
    f1_rest = load_f1_rest()
    p1_side, _ = load_p1_side()
    front_img = Image.open(front_img_path).convert("RGB")
    side_img = Image.open(side_img_path).convert("RGB")

    meta_3d = None
    if meta_3d_path and os.path.isfile(meta_3d_path):
        with open(meta_3d_path, "r", encoding="utf-8") as f:
            meta_3d = json.load(f)

    m_f1 = clean_f1_head_mask(f1_rest)
    m_bf = clean_built_front_mask(front_img)
    m_p1 = clean_p1_side_mask(p1_side)
    m_bs = clean_built_side_mask(side_img)

    lm_bf = detect_built_front_landmarks(front_img, m_bf, meta_3d)
    lm_bs = detect_built_side_landmarks(side_img, m_bs, meta_3d)

    f1_ratios = compute_front_ratios(m_f1, F1_LANDMARKS)
    bf_ratios = compute_front_ratios(m_bf, lm_bf)
    p1_ratios = compute_side_ratios(P1_LANDMARKS)
    bs_ratios = compute_side_ratios(lm_bs)

    sheet_all = {**f1_ratios, **p1_ratios}
    build_all = {**bf_ratios, **bs_ratios}

    entries = []
    for k, sv in sheet_all.items():
        bv = build_all[k]
        denom = abs(sv) if abs(sv) > 1e-4 else 1.0
        err_pct = 100.0 * (bv - sv) / denom
        entries.append(dict(
            metric=k,
            sheet=round(float(sv), 4),
            build=round(float(bv), 4),
            error_pct=round(float(err_pct), 2),
        ))
    entries.sort(key=lambda e: abs(e["error_pct"]), reverse=True)

    front_ov = draw_outline_overlay_front(
        front_img, m_f1, m_bf, os.path.join(out_dir, "outline_overlay_front.png")
    )
    side_ov = draw_outline_overlay_side(
        side_img, m_p1, m_bs, os.path.join(out_dir, "outline_overlay_side.png")
    )

    result = dict(
        likeness=entries,
        front_outline=front_ov,
        side_outline=side_ov,
    )
    with open(os.path.join(out_dir, "likeness_report.json"), "w", encoding="utf-8") as f:
        json.dump(result, f, indent=2)
    return result


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--front-img", required=True)
    ap.add_argument("--side-img", required=True)
    ap.add_argument("--out-dir", required=True)
    ap.add_argument("--meta-3d", default=None)
    args = ap.parse_args()
    res = evaluate_likeness(args.front_img, args.side_img, args.out_dir, args.meta_3d)
    print("=== LIKENESS TABLE (sorted by |error_pct| desc) ===")
    for e in res["likeness"]:
        print(f"  {e['metric']:38s} sheet={e['sheet']:8.4f}  build={e['build']:8.4f}  err={e['error_pct']:+7.2f}%")
    print("\n=== OUTLINE SUMMARY ===")
    fo = res["front_outline"]
    so = res["side_outline"]
    print(f"  Front outline vs F1: mean={fo['mean_abs_px']:.2f}px (L={fo['left_mean_abs_px']}, R={fo['right_mean_abs_px']}), max={fo['max_abs_px']}px, rows>8px={fo['rows_over_8px_count']}")
    print(f"  Side outline vs P1:  front_mean={so['front_mean_abs_px']:.2f}px (rows>10px={len(so['front_rows_over_10px'])}), back_mean={so['back_mean_abs_px']:.2f}px (rows>10px={len(so['back_rows_over_10px'])})")


if __name__ == "__main__":
    main()
