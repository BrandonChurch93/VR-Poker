#!/usr/bin/env python3
"""Prepare geometry arrays and packed textures for Sal's Second Free Local Take Pass 2 (system Python).

Reads:
  out/work/sal_alt/moge2/ (from run_moge2.py)
  pipeline/heads/sal_alt/sal_table.json
  references/approved/VR Poker - R4 P1 - 2400x1792.png

Writes to out/work/sal_alt/prep/:
  head_verts.npy          -- (n_z, n_theta, 3) float64 closed volumetric sculpted head
  hair_thickness.npy      -- (n_z, n_theta) float64 3D hair mass thickness
  hair_strand.npy         -- (n_z, n_theta) float64 3D swept strand displacement
  ear_relief.npy          -- (146, 72) float32 MoGe-2 P1 ear sculptural relief
  textures/sal_skin_multiview.png
  textures/sal_hair.png
  textures/sal_eyeball.png
  textures/sal_cigar_barrel.png
  textures/sal_cigar_ember.png
"""

import json
import math
import os

import numpy as np
from PIL import Image
from scipy.interpolate import PchipInterpolator
from scipy.ndimage import gaussian_filter, map_coordinates

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
MOGE_DIR = os.path.join(REPO, "out", "work", "sal_alt", "moge2")
PREP_DIR = os.path.join(REPO, "out", "work", "sal_alt", "prep")
TEX_DIR = os.path.join(PREP_DIR, "textures")
TABLE_PATH = os.path.join(HERE, "sal_table.json")
APPROVED_P1 = os.path.join(REPO, "references", "approved", "VR Poker - R4 P1 - 2400x1792.png")

os.makedirs(TEX_DIR, exist_ok=True)

with open(TABLE_PATH, "r", encoding="utf-8") as f:
    TBL = json.load(f)

F1_MPP = float(TBL["meta"]["f1_mpp"])
MPP_P1 = 2.0 * F1_MPP * 1.132
P1_BOX = TBL["p1_side"]["cut_box"]  # [1090, 150, 1460, 510]
P1_EYE_X = float(TBL["p1_side"]["points"]["eye_centre"][0])
P1_EYE_Y = float(TBL["p1_side"]["points"]["eye_centre"][1])
P1_CROWN_Y = float(TBL["p1_side"]["origin"]["row"])
Z_CROWN = (P1_EYE_Y - P1_CROWN_Y) * MPP_P1
P1_CX = 0.5 * (P1_BOX[0] + P1_BOX[2])
P1_CY = 0.5 * (P1_BOX[1] + P1_BOX[3])
SIDE_Y_C = (P1_EYE_X - P1_CX) * MPP_P1
SIDE_Z_C = Z_CROWN - (P1_CY - P1_CROWN_Y) * MPP_P1
ORTHO_SPAN = float(P1_BOX[2] - P1_BOX[0]) * MPP_P1
MPP_P1_PANEL = ORTHO_SPAN / 600.0

IPD_3D = 0.072
R_EYE = 0.0217
F1_IPD_PX = 188.2
F1_MID_X = 347.4
F1_PUPIL_Y = 286.5
FRONT_SPAN_X = IPD_3D * (700.0 / F1_IPD_PX)
FRONT_CAM_D = FRONT_SPAN_X * (120.0 / 36.0)
MPP_FRONT = FRONT_SPAN_X / 700.0
CAM_X = -(F1_MID_X - 350.0) * MPP_FRONT
CAM_Z = (F1_PUPIL_Y - 370.0) * MPP_FRONT
CAM_Y = -R_EYE - FRONT_CAM_D


def p1_panel_to_yz(px, py):
    wy = SIDE_Y_C + (300.0 - px) * MPP_P1_PANEL
    wz = SIDE_Z_C + (300.0 - py) * MPP_P1_PANEL
    return wy, wz


def yz_to_p1_panel(wy, wz):
    px = 300.0 - (wy - SIDE_Y_C) / MPP_P1_PANEL
    py = 300.0 - (wz - SIDE_Z_C) / MPP_P1_PANEL
    return px, py


def world_to_f1_px(wx, wy, wz):
    depth = np.maximum(wy - CAM_Y, 0.05)
    scale = FRONT_CAM_D / depth
    u = 350.0 + ((wx - CAM_X) * scale) / MPP_FRONT
    v = 370.0 - ((wz - CAM_Z) * scale) / MPP_FRONT
    return u, v


def build_profile_curves():
    """Extract smooth P1 side silhouette (exact 600x600 panel space) and F1 front left/right widths."""
    # Direct 600x600 P1 side silhouette matching compose_alt_proof.py exactly (no 8px vertical offset!)
    p1_full = Image.open(APPROVED_P1).convert("RGB")
    p1_side = np.asarray(
        p1_full.crop((P1_BOX[0], P1_BOX[1], P1_BOX[2], P1_BOX[3])).resize((600, 600), Image.Resampling.LANCZOS)
    )
    corners = np.concatenate(
        [
            p1_side[:12, :12].reshape(-1, 3),
            p1_side[:12, -12:].reshape(-1, 3),
            p1_side[-12:, :12].reshape(-1, 3),
        ],
        axis=0,
    )
    bg = np.median(corners, axis=0)
    m_p = np.linalg.norm(p1_side.astype(np.float32) - bg[None, None, :], axis=2) > 14.0
    m_p[340:456, 488:] = False
    m_p[:, 550:] = False

    zs_p1, yf_p1, yb_p1 = [], [], []
    for py in range(45, 555):
        xs = np.where(m_p[py])[0]
        if len(xs) >= 10:
            wy_back, wz = p1_panel_to_yz(float(xs[0]), float(py))
            wy_front, _ = p1_panel_to_yz(float(xs[-1]), float(py))
            zs_p1.append(wz)
            yf_p1.append(wy_front)
            yb_p1.append(wy_back)
    zs_p1 = np.array(zs_p1, dtype=np.float64)[::-1]
    yf_p1 = np.array(yf_p1, dtype=np.float64)[::-1]
    yb_p1 = np.array(yb_p1, dtype=np.float64)[::-1]

    # Compact, smoothly rounded F1/P1 dome: lower crown ~3.5 mm by smoothly compressing z > +0.025 (ZERO flat plateau!)
    z_orig_top = float(zs_p1[-1])
    z_top_p1 = z_orig_top - 0.0035
    z_grid = np.linspace(-0.205, z_top_p1 + 0.0005, 520)
    # Map z_grid back onto zs_p1 with smooth dome compression above z=+0.025 so the full rounded cap curve is preserved!
    z_p1_lookup = np.where(
        z_grid > 0.025,
        0.025 + (z_grid - 0.025) * ((z_orig_top - 0.025) / max(z_top_p1 - 0.025, 1e-5)),
        z_grid,
    )

    # Smooth back profile with a NATURAL, ROUNDED MEATY NAPE FOLD below a clean squared nape hairline (ZERO harsh cliff/ledge!)
    y_back = np.interp(z_p1_lookup, zs_p1, yb_p1)
    for i, z in enumerate(z_grid):
        if z < -0.044:
            t = np.clip((-0.044 - z) / 0.161, 0.0, 1.0)
            # Keep rear hairline flush (~0.194) flowing smoothly into a natural rounded meaty P1 nape roll (ZERO harsh shelf/notch!)
            nape_crease_b = -0.0008 * math.exp(-0.5 * ((z - (-0.068)) / 0.0090) ** 2)
            nape_roll_b = +0.0086 * math.exp(-0.5 * ((z - (-0.089)) / 0.0220) ** 2)
            nape_tuck_b = -0.0018 * math.exp(-0.5 * ((z - (-0.126)) / 0.0195) ** 2)
            y_neck = 0.194 + nape_crease_b + nape_roll_b + nape_tuck_b - 0.015 * (t ** 1.45)
            w_b = np.clip((-0.044 - z) / 0.026, 0.0, 1.0)
            w_b = w_b * w_b * (3.0 - 2.0 * w_b)
            y_back[i] = y_back[i] * (1.0 - w_b) + y_neck * w_b
    y_back = gaussian_filter(y_back, sigma=2.8)
    y_back_low = gaussian_filter(y_back, sigma=5.5)
    w_sm_b = np.clip((-0.128 - z_grid) / 0.024, 0.0, 1.0)
    w_sm_b = w_sm_b * w_sm_b * (3.0 - 2.0 * w_sm_b)
    y_back = y_back * (1.0 - w_sm_b) + y_back_low * w_sm_b

    # Front profile: fuller upper forehead curve, bolder bulbous P1 potato nose, thick projecting fleshy lips,
    # strongly projecting primary chin, crisp sub-mental crease & pronounced rounded double-chin fat roll!
    y_front_exact = gaussian_filter(np.interp(z_p1_lookup, zs_p1, yf_p1), sigma=2.2)
    # Fill out upper forehead curve in side profile so cranium doesn't slope back too steeply
    fh_fill = np.exp(-0.5 * ((z_grid - 0.056) / 0.026) ** 2) * np.clip((z_grid - 0.024) / 0.018, 0.0, 1.0) * np.clip((z_top_p1 - 0.008 - z_grid) / 0.018, 0.0, 1.0)
    y_front_exact = y_front_exact - 0.0042 * fh_fill

    z_rest_ctrl = np.array(
        [-0.205, -0.184, -0.164, -0.154, -0.145, -0.129, -0.112, -0.098, -0.090, -0.079, -0.070, -0.061, -0.055, -0.050]
    )
    # Thick rounded projecting lips (-0.0468 / -0.0462), strongly projecting chin (-0.0492), crisp sub-mental tuck (-0.0328), pronounced double-chin roll (-0.0462)
    y_rest_ctrl = np.array(
        [+0.018, +0.007, -0.020, -0.0385, -0.0462, -0.0328, -0.0492, -0.0410, -0.0355, -0.0462, -0.0365, -0.0468, -0.0420, -0.0565]
    )
    y_front_rest = gaussian_filter(PchipInterpolator(z_rest_ctrl, y_rest_ctrl)(np.clip(z_grid, z_rest_ctrl[0], z_rest_ctrl[-1])), sigma=2.1)
    w_rest = np.clip((-0.0535 - z_grid) / 0.0115, 0.0, 1.0)
    w_rest = w_rest * w_rest * (3.0 - 2.0 * w_rest)
    y_front = y_front_exact * (1.0 - w_rest) + y_front_rest * w_rest

    # BOLDER, STRONGLY PROJECTING, ROUNDED BULBOUS POTATO NOSE (P1 + F1) with curved bridge & distinct nasion dip!
    z_nose_ctrl = np.array([-0.062, -0.0575, -0.0525, -0.0465, -0.0405, -0.0325, -0.0220, -0.010, +0.004, +0.014, +0.024])
    y_nose_ctrl = np.array([-0.0435, -0.0515, -0.0648, -0.0718, -0.0725, -0.0665, -0.0525, -0.0355, -0.0252, -0.0282, -0.0318])
    y_nose_ball = gaussian_filter(PchipInterpolator(z_nose_ctrl, y_nose_ctrl)(np.clip(z_grid, z_nose_ctrl[0], z_nose_ctrl[-1])), sigma=1.5)
    w_ball_top = np.clip((0.024 - z_grid) / 0.014, 0.0, 1.0)
    w_ball_bot = np.clip((z_grid - (-0.0615)) / 0.006, 0.0, 1.0)
    w_ball_arc = w_ball_top * w_ball_bot
    w_ball_arc = w_ball_arc * w_ball_arc * (3.0 - 2.0 * w_ball_arc)
    y_front = y_front * (1.0 - 0.97 * w_ball_arc) + y_nose_ball * (0.97 * w_ball_arc)
    y_front = gaussian_filter(y_front, sigma=1.3)
    # Extra smooth neck transition below double-chin tuck (z < -0.164) -> ZERO horizontal front neck artifact!
    y_front_neck_sm = gaussian_filter(y_front, sigma=4.8)
    w_neck_sm = np.clip((-0.164 - z_grid) / 0.020, 0.0, 1.0)
    w_neck_sm = w_neck_sm * w_neck_sm * (3.0 - 2.0 * w_neck_sm)
    y_front = y_front * (1.0 - w_neck_sm) + y_front_neck_sm * w_neck_sm
    y_back = gaussian_filter(y_back, sigma=2.0)

    # Base hull front curve (without nose protrusion, smoothly bridging brow arch -> upper lip)
    y_front_nonose = y_front.copy()
    mask_nose_z = (z_grid >= -0.054) & (z_grid <= 0.015)
    z_nn = z_grid[mask_nose_z]
    t_nn = (z_nn - (-0.054)) / (0.015 - (-0.054))
    y_front_nonose[mask_nose_z] = -0.0245 * (1.0 - t_nn) + (-0.0225) * t_nn + 0.0035 * np.sin(np.pi * t_nn)
    y_front_nonose = gaussian_filter(y_front_nonose, sigma=5.5)

    # F1 front silhouette: measure left & right edges SEPARATELY so upper-left crown is never pinched!
    sil_f1 = {int(k): v for k, v in TBL["f1_front"]["silhouette_by_row"].items()}
    rows_f1 = np.arange(42, 652)
    hw_l_px = np.zeros(len(rows_f1), dtype=np.float64)
    hw_r_px = np.zeros(len(rows_f1), dtype=np.float64)
    for i, r in enumerate(rows_f1):
        if r in sil_f1:
            xl, xr = float(sil_f1[r][0]), float(sil_f1[r][1])
            hl = max(0.0, F1_MID_X - xl)
            hr = max(0.0, xr - F1_MID_X)
            if 435 <= r <= 545:
                # Viewer-right has cigar protruding -> mirror left width smoothly
                hr = max(0.0, hl - 4.0)
            elif r >= 595:
                hl = hr
            hw_l_px[i] = hl
            hw_r_px[i] = hr

    # Smoothly strip ear protrusion (rows 285..455) and temple hair thickness (rows 168..315) from base skin hull
    # and keep upper dome/temples broadly rounded + lower jowls wide & heavy (ZERO step jumps!)
    idx_555 = int(np.searchsorted(rows_f1, 555))
    for arr_hw in (hw_l_px, hw_r_px):
        jaw_cap = float(arr_hw[min(idx_555, len(arr_hw) - 1)])
        for i, r in enumerate(rows_f1):
            if 50 <= r <= 235:
                # Broader, rounder F1/P1 upper forehead & mid-cranium dome (eliminates conical taper!)
                t_d = math.sin(math.pi * (r - 50.0) / 185.0)
                arr_hw[i] += 20.5 * (max(0.0, t_d) ** 0.58)
            if 168 <= r <= 315:
                t_h = math.sin(math.pi * (r - 168.0) / 147.0)
                arr_hw[i] -= 3.2 * max(0.0, t_h)
            if 285 <= r <= 455:
                t_e = (r - 285.0) / (455.0 - 285.0)
                target_cheek = 238.0 * (1.0 - t_e) + 258.0 * t_e + 7.0 * math.sin(math.pi * t_e)
                arr_hw[i] = min(arr_hw[i], target_cheek)
            if 330 <= r <= 595:
                # Wider, heavier F1 mobster jaw with hanging jowls flowing smoothly into thick bull neck!
                t_j = math.sin(math.pi * (r - 330.0) / 265.0)
                t_low_jaw = math.exp(-0.5 * ((r - 520.0) / 62.0) ** 2)
                arr_hw[i] += 21.5 * (max(0.0, t_j) ** 0.68) + 11.5 * t_low_jaw
            if r > 585:
                # Carry wide heavy jaw into thick bull neck smoothly
                t_nk = min(1.0, (r - 585.0) / 65.0)
                arr_hw[i] = min(arr_hw[i], jaw_cap + 18.0 * (1.0 - 0.30 * t_nk))
    # Strong Gaussian smoothing removes integer-pixel staircase ripples that caused horizontal side-cheek banding!
    hw_l_px = gaussian_filter(hw_l_px, sigma=5.0)
    hw_r_px = gaussian_filter(hw_r_px, sigma=5.0)

    # Perspective mid-Y matching F1 camera geometry (0.058 at cheeks, smoothly 0.068 near crown)
    y_mid_row = np.where(rows_f1 < 180, 0.068 - 0.010 * np.clip((rows_f1 - 43.0) / 137.0, 0.0, 1.0), 0.058)
    persp_k = (y_mid_row - CAM_Y) / FRONT_CAM_D
    z_f1 = CAM_Z + (370.0 - rows_f1) * MPP_FRONT * persp_k
    rxl_f1 = hw_l_px * MPP_FRONT * persp_k
    rxr_f1 = hw_r_px * MPP_FRONT * persp_k

    order = np.argsort(z_f1)
    z_f1 = z_f1[order]
    rxl_f1 = rxl_f1[order]
    rxr_f1 = rxr_f1[order]

    # Ensure strictly increasing z_f1 for PCHIP spline, clamped to [z_f1_u[0], z_f1_u[-1]] (no wild cubic extrapolation!)
    uniq = np.concatenate([[True], np.diff(z_f1) > 1e-7])
    z_f1_u = z_f1[uniq]
    z_clamped = np.clip(z_p1_lookup, z_f1_u[0], z_f1_u[-1])
    rxl_grid = PchipInterpolator(z_f1_u, rxl_f1[uniq])(z_clamped)
    rxr_grid = PchipInterpolator(z_f1_u, rxr_f1[uniq])(z_clamped)
    rxl_grid = np.maximum(0.001, rxl_grid)
    rxr_grid = np.maximum(0.001, rxr_grid)

    for rx_arr in (rxl_grid, rxr_grid):
        for i, z in enumerate(z_grid):
            if z < -0.132:
                # Smoothly carry compact heavy jaw & full double chin into a THICK, sturdy bull neck (no narrow pinch!)
                t = np.clip((-0.132 - z) / 0.068, 0.0, 1.0)
                t = t * t * (3.0 - 2.0 * t)
                rx_arr[i] = rx_arr[i] * (1.0 - t) + 0.098 * t

    # Gentle smoothing on rxl/rxr -> zero vertical Z-ripples on side cheeks & smooth dome!
    rxl_grid = gaussian_filter(rxl_grid, sigma=3.5)
    rxr_grid = gaussian_filter(rxr_grid, sigma=3.5)

    # Exact C1-tangent-matched smooth dome cap over top 14 mm:
    # r(z)^2 = c1*d + c2*d^2 (d = z_top - z) matches BOTH radius and slope at z_cap0 and closes with a true
    # vertical-normal rounded dome apex at z_top_p1 (ZERO ring step, ZERO pole nub, ZERO flat cap!).
    z_cap0 = z_top_p1 - 0.014
    i_cap = int(np.searchsorted(z_grid, z_cap0))
    D = max(z_top_p1 - float(z_grid[i_cap]), 1e-4)
    dz_step = float(z_grid[i_cap] - z_grid[i_cap - 4])

    def _fit_cap_r(arr_r):
        r0 = max(0.008, float(arr_r[i_cap]))
        r_prev = max(r0 + 0.001, float(arr_r[i_cap - 4]))
        slope_r = (r_prev - r0) / max(dz_step, 1e-5)  # positive inward slope -dr/dz
        s0 = float(np.clip(2.0 * r0 * slope_r, 0.85 * (r0 * r0) / D, 1.80 * (r0 * r0) / D))
        c2 = (s0 * D - r0 * r0) / (D * D)
        c1 = (2.0 * r0 * r0 - s0 * D) / D
        out = arr_r.copy()
        for idx in range(i_cap, len(z_grid)):
            d = max(0.0, z_top_p1 - float(z_grid[idx]))
            out[idx] = math.sqrt(max(0.0, c1 * d + c2 * d * d))
        return out

    yc_cap = 0.5 * (float(y_front_nonose[i_cap]) + float(y_back[i_cap]))
    ryf_arr = np.maximum(0.0, yc_cap - y_front_nonose)
    ryb_arr = np.maximum(0.0, y_back - yc_cap)
    rxl_grid = _fit_cap_r(rxl_grid)
    rxr_grid = _fit_cap_r(rxr_grid)
    ryf_new = _fit_cap_r(ryf_arr)
    ryb_new = _fit_cap_r(ryb_arr)
    for idx in range(i_cap, len(z_grid)):
        y_front_nonose[idx] = yc_cap - ryf_new[idx]
        y_front[idx] = yc_cap - ryf_new[idx]
        y_back[idx] = yc_cap + ryb_new[idx]

    return z_grid, y_front, y_front_nonose, y_back, rxl_grid, rxr_grid, z_top_p1


def compute_head_verts():
    z_grid, y_front_p1, y_front_nonose, y_back_p1, rxl_grid, rxr_grid, z_top_p1 = build_profile_curves()
    rel_f1 = np.load(os.path.join(MOGE_DIR, "f1_moge2_relief.npy"))
    rel_h, rel_w = rel_f1.shape

    # Decompose MoGe-2 relief into smooth global curvature + local anatomical facial sculpture!
    # This eliminates boxy cranium corner ridges, upper-forehead dent, and 3/4 relief-plate seam!
    rel_low = gaussian_filter(rel_f1, sigma=28.0)
    rel_detail = rel_f1 - rel_low

    n_theta = 320
    n_z = 300
    s_vals = np.linspace(0.0, 1.0, n_z)
    z_vals = -0.200 + (z_top_p1 - (-0.200)) * 0.5 * (1.0 - np.cos(np.pi * s_vals))
    thetas = np.linspace(-np.pi, np.pi, n_theta, endpoint=False)

    yf_p1_z = PchipInterpolator(z_grid, y_front_p1)(z_vals)
    yf_nn_z = PchipInterpolator(z_grid, y_front_nonose)(z_vals)
    yb_z = PchipInterpolator(z_grid, y_back_p1)(z_vals)
    rxl_z = PchipInterpolator(z_grid, rxl_grid)(z_vals)
    rxr_z = PchipInterpolator(z_grid, rxr_grid)(z_vals)

    verts = np.zeros((n_z, n_theta, 3), dtype=np.float64)

    for iz in range(n_z):
        z = z_vals[iz]
        yc = 0.5 * (yf_nn_z[iz] + yb_z[iz])
        r_min = 0.00015 if z > z_top_p1 - 0.028 else 0.004
        ry_f = max(r_min, yc - yf_nn_z[iz])
        ry_b = max(r_min, yb_z[iz] - yc)
        rxl = max(r_min, rxl_z[iz])
        rxr = max(r_min, rxr_z[iz])
        if iz == 0:
            rxl = rxr = ry_f = ry_b = 0.001
        elif iz == n_z - 1:
            rxl = rxr = ry_f = ry_b = 0.0001

        ct = np.cos(thetas)
        st = np.sin(thetas)
        # Pure smooth rounded ellipsoid on cranium/forehead (p_exp=2.00) -> ZERO boxy corner ridges!
        # Heavy, chunky, blocky F1 lower jowl mass below cheekbones (z < -0.030)
        t_jowl = np.clip((-0.030 - z) / 0.065, 0.0, 1.0)
        p_exp = 2.00 + 0.28 * t_jowl
        rx_side = np.where(st < 0.0, rxl, rxr)
        x_base = rx_side * np.sign(st) * (np.abs(st) ** (2.0 / p_exp))
        y_base = np.where(
            ct >= 0.0,
            yc - ry_f * (np.abs(ct) ** (2.0 / p_exp)),
            yc + ry_b * (np.abs(ct) ** (2.0 / p_exp)),
        )

        # Sample MoGe-2 local facial detail at F1 projection coordinates
        u_f1, v_f1 = world_to_f1_px(x_base, y_base, np.full_like(x_base, z))
        u_c = np.clip(u_f1, 0.0, rel_w - 1.0)
        v_c = np.clip(v_f1, 0.0, rel_h - 1.0)
        det_val = map_coordinates(rel_detail, [v_c, u_c], order=1, mode="nearest")

        # Smooth cosine bell in angle: 0 at |theta| >= 72 deg (ct <= 0.30) -> ZERO 3/4 relief-plate seam!
        w_ang = np.clip((ct - 0.30) / 0.56, 0.0, 1.0)
        w_ang = w_ang * w_ang * (3.0 - 2.0 * w_ang)
        # Taper detail gently on upper bald forehead (z > 0.032) so dome stays 100% smooth with ZERO dent!
        w_z_top = 0.14 + 0.86 * np.clip((0.056 - z) / 0.032, 0.0, 1.0)
        w_z_bot = np.clip((z - (-0.142)) / 0.028, 0.0, 1.0)
        w_det = w_ang * w_z_top * w_z_bot
        # Suppress MoGe-2's cast-shadow dip right below the cigar on viewer-right cheek/chin (NO pinched dent!)
        cig_dent_m = (
            np.exp(-0.5 * ((x_base - 0.038) / 0.024) ** 2)
            * math.exp(-0.5 * ((z - (-0.102)) / 0.022) ** 2)
        )
        # Keep strong supraorbital brow ridge overhang in front & side; only lightly damp extreme outer tail past |x|>0.052!
        brow_shelf_m = (
            np.exp(-0.5 * ((np.abs(x_base) - 0.056) / 0.016) ** 2)
            * math.exp(-0.5 * ((z - 0.024) / 0.011) ** 2)
        )
        # Suppress MoGe-2's deep geometric trench on viewer-right nasolabial cheek above cigar (prevents harsh grazing shadow!)
        nl_trench_m = (
            np.exp(-0.5 * ((x_base - 0.036) / 0.015) ** 2)
            * math.exp(-0.5 * ((z - (-0.050)) / 0.017) ** 2)
        )
        w_det = w_det * (1.0 - 0.90 * cig_dent_m) * (1.0 - 0.45 * brow_shelf_m) * (1.0 - 0.78 * nl_trench_m)

        # Add crisp MoGe-2 local sculpture onto smooth anatomical hull (preserves 3D cranium & cheek curvature!)
        y_blended = y_base - 1.24 * det_val * w_det
        # Heavy protruding supraorbital brow ridge overhanging the eye sockets (F1 & P1 scowling clay overhang, flush with P1!)
        if 0.008 <= z <= 0.036:
            brow_ridge_z = math.exp(-0.5 * ((z - 0.0215) / 0.0072) ** 2)
            brow_ridge_x = np.exp(-0.5 * ((np.abs(x_base) - 0.034) / 0.022) ** 2)
            brow_ridge_f = np.clip((ct - 0.34) / 0.36, 0.0, 1.0)
            y_blended = y_blended - 0.0040 * brow_ridge_z * brow_ridge_x * brow_ridge_f
        # Add smooth fleshy lower-lip/chin cushion below cigar so viewer-right chin is plump & convex like F1!
        cig_fill = (
            np.exp(-0.5 * ((x_base - 0.035) / 0.023) ** 2)
            * math.exp(-0.5 * ((z - (-0.103)) / 0.018) ** 2)
            * np.clip((ct - 0.40) / 0.35, 0.0, 1.0)
        )
        y_blended = y_blended - 0.0046 * cig_fill

        # Pin smooth P1 profile along midline:
        # 1) Big, broad, plump drooping P1 potato nose ball + crisp rounded nostril wings + 3D glabella & nasolabial folds
        if -0.072 <= z <= 0.036:
            # 3D sculpted glabella frown ridges & central furrow between inner brows (real clay geometry, NOT painted lines!)
            if 0.006 <= z <= 0.036:
                g_z = math.exp(-0.5 * ((z - 0.021) / 0.0095) ** 2)
                g_front = np.clip((ct - 0.55) / 0.30, 0.0, 1.0)
                g_furrow = np.exp(-0.5 * (x_base / 0.0038) ** 2) * 0.0028
                g_ridges = np.exp(-0.5 * ((np.abs(x_base) - 0.0095) / 0.0052) ** 2) * 0.0026
                y_blended = y_blended + (g_furrow - g_ridges) * g_z * g_front

        if -0.086 <= z <= 0.024:
            if -0.068 <= z <= 0.024:
                # Strongly projecting, TRULY ROUNDED bulbous P1/F1 potato nose ball (spherical central tip + distinct tucked rounded alae!)
                z_eye_clear = np.clip((-0.002 - z) / 0.012, 0.0, 1.0)
                x_eye_clear = np.clip((0.029 - np.abs(x_base)) / 0.009, 0.0, 1.0)
                nose_w = np.exp(-0.5 * (x_base / 0.0225) ** 2) * np.clip((ct - 0.36) / 0.38, 0.0, 1.0) * (0.35 + 0.65 * z_eye_clear) * x_eye_clear
                y_nose_target = yf_p1_z[iz] + 0.0265 * (1.0 - np.sqrt(np.clip(1.0 - (x_base / 0.033) ** 2, 0.0, 1.0)))
                y_blended = y_blended * (1.0 - 0.96 * nose_w) + y_nose_target * (0.96 * nose_w)
                lat_only = np.clip((np.abs(x_base) - 0.011) / 0.008, 0.0, 1.0)
                lat_only = lat_only * lat_only * (3.0 - 2.0 * lat_only)
                # Distinct rounded F1/P1 nostril wings (alae) crisply separated from central potato tip + deep nostril cavities!
                ala_z = math.exp(-0.5 * ((z - (-0.0450)) / 0.0086) ** 2)
                ala_x = np.exp(-0.5 * ((np.abs(x_base) - 0.0252) / 0.0064) ** 2) * 0.0118 * lat_only
                # Crisp tip-to-ala (supra-alar) separation crease between central potato bulb and each rounded nostril wing!
                tip_ala_crease = (
                    math.exp(-0.5 * ((z - (-0.0435)) / 0.0072) ** 2)
                    * np.exp(-0.5 * ((np.abs(x_base) - 0.0176) / 0.0028) ** 2)
                    * 0.0052
                )
                ala_crease = (
                    math.exp(-0.5 * ((z - (-0.0425)) / 0.0085) ** 2)
                    * np.exp(-0.5 * ((np.abs(x_base) - 0.0340) / 0.0038) ** 2)
                    * 0.0096
                )
                # Deep sculpted nostril cavities flanking the hanging central columella (gives F1's crisp M-arch nose base!)
                nostril_tuck = (
                    math.exp(-0.5 * ((z - (-0.0538)) / 0.0040) ** 2)
                    * np.exp(-0.5 * ((np.abs(x_base) - 0.0148) / 0.0050) ** 2)
                    * 0.0088
                )
            else:
                ala_z, ala_x, tip_ala_crease, ala_crease, nostril_tuck = 0.0, 0.0, 0.0, 0.0, 0.0
            # Soft, natural 3D sculpted F1 cheek-to-mouth nasolabial folds & fleshy cheek rolls (NO vertical pinch behind mouth corner!)
            nl_x_center = 0.0345 + 0.44 * max(0.0, -0.040 - z)
            nl_crease = (
                math.exp(-0.5 * ((z - (-0.056)) / 0.017) ** 2)
                * np.exp(-0.5 * ((np.abs(x_base) - nl_x_center) / 0.0056) ** 2)
                * 0.0036
            )
            nl_cheek_roll = (
                math.exp(-0.5 * ((z - (-0.054)) / 0.022) ** 2)
                * np.exp(-0.5 * ((np.abs(x_base) - (nl_x_center + 0.0135)) / 0.0130) ** 2)
                * 0.0054
            )
            n_front = np.clip((ct - 0.40) / 0.36, 0.0, 1.0)
            y_blended = (
                y_blended
                - (ala_z * ala_x + nl_cheek_roll) * n_front
                + (tip_ala_crease + ala_crease + nostril_tuck + nl_crease) * n_front
            )
            # Guarantee NO lateral nose vertex pokes further forward (-Y) than P1's bulbous downward-curving dome!
            if -0.061 <= z <= -0.006:
                dome_clamp = yf_p1_z[iz] + 0.0005 * (x_base / 0.016) ** 2
                in_nose_col = (np.abs(x_base) < 0.039) & (ct > 0.35)
                y_blended = np.where(in_nose_col, np.maximum(y_blended, dome_clamp), y_blended)

        # 2) Fuller rounded P1 cheek volume + subtle crow's-feet behind outer eye corner (NO mouth-corner triangular pinch!)
        if -0.088 <= z <= 0.018:
            side_m = np.exp(-0.5 * ((np.abs(x_base) - 0.064) / 0.020) ** 2) * np.clip((ct - 0.04) / 0.28, 0.0, 1.0)
            malar_swell = math.exp(-0.5 * ((z - (-0.030)) / 0.018) ** 2)
            # Smooth convex modiolus/lower-cheek cushion behind mouth corners to remove lumpy vertical/triangular pinch in side profile
            # (masked away from viewer-right cigar exit corridor so cheek skin NEVER bridges over the cigar's gold band!)
            cigar_exit_clr = (
                np.exp(-0.5 * ((x_base - 0.042) / 0.015) ** 2)
                * math.exp(-0.5 * ((z - (-0.068)) / 0.013) ** 2)
                * np.clip((ct - 0.35) / 0.30, 0.0, 1.0)
            )
            modiolus_fill = (
                math.exp(-0.5 * ((z - (-0.068)) / 0.016) ** 2)
                * np.exp(-0.5 * ((np.abs(x_base) - 0.052) / 0.016) ** 2)
                * np.clip((ct - 0.14) / 0.34, 0.0, 1.0)
                * (1.0 - 0.95 * cigar_exit_clr)
            )
            # Crisp P1/F1 crow's-feet wrinkles radiating behind outer eye corner
            cf_gate = np.exp(-0.5 * ((np.abs(x_base) - 0.056) / 0.010) ** 2) * np.clip((ct - 0.22) / 0.30, 0.0, 1.0)
            crows_feet = (
                math.exp(-0.5 * ((z - (+0.0020)) / 0.0016) ** 2)
                + math.exp(-0.5 * ((z - (-0.0040)) / 0.0016) ** 2)
                + 0.75 * math.exp(-0.5 * ((z - (-0.0098)) / 0.0016) ** 2)
            ) * 0.0028 * cf_gate
            y_blended = y_blended - 0.0046 * malar_swell * side_m - 0.0042 * modiolus_fill + 0.0055 * cigar_exit_clr + crows_feet

        # 3) Strongly projecting primary chin, CRISP horizontal sub-mental crease, pronounced rounded double-chin roll & clear chin cleft!
        if -0.178 <= z <= -0.056:
            z_chin_ramp = np.clip((-0.056 - z) / 0.015, 0.0, 1.0)
            z_chin_ramp = z_chin_ramp * z_chin_ramp * (3.0 - 2.0 * z_chin_ramp)
            z_chin_bot = np.clip((z - (-0.178)) / 0.020, 0.0, 1.0)
            z_chin_bot = z_chin_bot * z_chin_bot * (3.0 - 2.0 * z_chin_bot)
            z_chin_env = z_chin_ramp * z_chin_bot
            chin_w = np.exp(-0.5 * (x_base / 0.048) ** 2) * np.clip((ct - 0.36) / 0.35, 0.0, 1.0) * z_chin_env
            y_blended = y_blended * (1.0 - 0.90 * chin_w) + yf_p1_z[iz] * (0.90 * chin_w)
            dc_m = np.clip((ct - 0.18) / 0.40, 0.0, 1.0)
            # Strongly projecting rounded primary chin pad + twin lobes framing F1's clear central vertical chin cleft!
            chin_pad = math.exp(-0.5 * ((z - (-0.112)) / 0.0150) ** 2) * np.exp(-0.5 * (x_base / 0.048) ** 2) * z_chin_bot
            chin_lobes = math.exp(-0.5 * ((z - (-0.113)) / 0.0110) ** 2) * np.exp(-0.5 * ((np.abs(x_base) - 0.0120) / 0.0070) ** 2) * z_chin_bot
            chin_cleft = math.exp(-0.5 * ((z - (-0.113)) / 0.0095) ** 2) * np.exp(-0.5 * (x_base / 0.0036) ** 2) * z_chin_bot
            # Crisp horizontal sub-mental crease separating primary chin from rounded double-chin fat roll!
            subm_crease_f = math.exp(-0.5 * ((z - (-0.129)) / 0.0054) ** 2) * np.exp(-0.5 * (x_base / 0.062) ** 2) * z_chin_bot
            # Pronounced, rounded double-chin fat roll curving broadly under the heavy jaw!
            dc_roll = math.exp(-0.5 * ((z - (-0.146)) / 0.0155) ** 2) * np.exp(-0.5 * (x_base / 0.074) ** 2) * z_chin_bot
            y_blended = y_blended + (-0.0068 * chin_pad - 0.0032 * chin_lobes + 0.0092 * chin_cleft + 0.0072 * subm_crease_f - 0.0088 * dc_roll) * dc_m

        # 4) Heavy hooded F1/P1 EYELIDS nestled deep under the overhanging brow ridge + thick puffy under-eye bags!
        for ex in (-0.036, +0.036):
            sgn = 1.0 if ex > 0 else -1.0
            dx = x_base - ex
            # Heavy hooded scowling aperture nestled under the thicker clay upper-lid fold!
            dz = (z - (-0.0014)) + 0.042 * (dx * sgn)
            t_up = 0.5 * (1.0 + np.tanh(dz / 0.0020))
            rx_open = 0.0154
            rz_open = 0.0048 * (1.0 - t_up) + 0.0033 * t_up
            p_eye = 2.0 + 0.25 * t_up
            r_norm = (np.abs(dx / rx_open) ** p_eye + np.abs(dz / rz_open) ** p_eye) ** (1.0 / p_eye)
            front_m = np.clip((ct - 0.38) / 0.32, 0.0, 1.0)
            nose_clear = np.clip((np.abs(x_base) - 0.014) / 0.010, 0.0, 1.0)
            nose_clear = nose_clear * nose_clear * (3.0 - 2.0 * nose_clear)
            lat_flush = np.clip((0.058 - np.abs(x_base)) / 0.016, 0.0, 1.0)
            lat_flush = lat_flush * lat_flush * (3.0 - 2.0 * lat_flush)

            # Deeper eye socket recess around orbital perimeter so eyes feel truly nestled in clay!
            r_sock = np.sqrt((dx / 0.024) ** 2 + ((dz - 0.002) / 0.014) ** 2)
            in_sock = np.exp(-0.5 * (r_sock ** 2)) * front_m * nose_clear * lat_flush
            y_blended = y_blended + 0.0036 * in_sock

            in_open = np.clip((1.02 - r_norm) / 0.24, 0.0, 1.0) * front_m
            in_open = in_open * in_open * (3.0 - 2.0 * in_open)
            y_recess = 0.0124 + 0.0020 * np.clip((ct - 0.72) / 0.22, 0.0, 1.0)
            y_blended = y_blended * (1.0 - in_open) + np.maximum(y_blended, y_recess) * in_open

            # Thick heavy-lidded clay upper hood & fleshy lower rim hugging the eyeball tightly
            rim_band = np.exp(-0.5 * ((r_norm - 1.24) / 0.38) ** 2) * front_m * nose_clear * (0.45 + 0.55 * lat_flush)
            lid_push = -0.0074 * (1.0 - t_up) + (-0.0114) * t_up
            y_blended = y_blended + lid_push * rim_band

            # Thick, unmistakable hooded upper-eyelid fold & crisp deep supratarsal crease!
            dz_arch = dz + 0.0018 * ((dx / 0.0165) ** 2)
            up_hood = (
                np.exp(-0.5 * ((dx / 0.0215) ** 2))
                * np.exp(-0.5 * (((dz_arch - 0.0058) / 0.0035) ** 2))
                * front_m * nose_clear * lat_flush
            )
            up_crease = (
                np.exp(-0.5 * ((dx / 0.0205) ** 2))
                * np.exp(-0.5 * (((dz_arch - 0.0098) / 0.0023) ** 2))
                * front_m * nose_clear * lat_flush
            )
            # Thick, puffy rolled F1 under-eye clay bags + deep curved infraorbital crescent crease!
            bag_roll = (
                np.exp(-0.5 * ((dx / 0.0220) ** 2))
                * np.exp(-0.5 * (((dz + 0.0106) / 0.0049) ** 2))
                * front_m * nose_clear * lat_flush
            )
            bag_crease = (
                np.exp(-0.5 * ((dx / 0.0185) ** 2))
                * np.exp(-0.5 * (((dz + 0.0176) / 0.0029) ** 2))
                * front_m * nose_clear * lat_flush
            )
            y_blended = y_blended + (-0.0072 * up_hood + 0.0046 * up_crease - 0.0128 * bag_roll + 0.0080 * bag_crease)

        # 5) THICK, FLESHY, ROUNDED PROJECTING LIPS + fleshy lower-lip roll gripping the cigar (ZERO duck-bill spike or cigar clipping!)
        if -0.100 <= z <= -0.044:
            front_m = np.clip((ct - 0.42) / 0.35, 0.0, 1.0)
            mx_t = np.clip((x_base + 0.032) / 0.007, 0.0, 1.0) * np.clip((0.024 - x_base) / 0.007, 0.0, 1.0)
            mx_t = mx_t * mx_t * (3.0 - 2.0 * mx_t)
            z_lip_seam = -0.0695 - 0.0018 * ((x_base + 0.004) / 0.027) ** 2
            seam_d = np.exp(-0.5 * ((z - z_lip_seam) / 0.0016) ** 2)
            # Rounded, plump, clearly bordered clay upper & lower lips with natural anterior projection (NO sharp spike!)
            upper_lip_roll = np.exp(-0.5 * ((z - (z_lip_seam + 0.0062)) / 0.0048) ** 2)
            lower_lip_roll = np.exp(-0.5 * ((z - (z_lip_seam - 0.0072)) / 0.0056) ** 2)
            y_blended = y_blended + (
                0.0062 * seam_d
                - 0.0058 * upper_lip_roll
                - 0.0068 * lower_lip_roll
            ) * mx_t * front_m

            # Clean lip-grip socket at viewer-right mouth corner (shifted slightly inward to x=+0.0225 for thicker cigar!)
            cx_cav, cz_cav = +0.0225, -0.0672
            r_cav = np.sqrt(((x_base - cx_cav) / 0.0128) ** 2 + ((z - cz_cav) / 0.0086) ** 2)
            in_cav = np.clip((1.06 - r_cav) / 0.48, 0.0, 1.0) * front_m
            in_cav = in_cav * in_cav * (3.0 - 2.0 * in_cav)
            y_blended = y_blended * (1.0 - in_cav) + np.maximum(y_blended, +0.0025) * in_cav

            # Rounded fleshy clay upper lip + lower lip cupping cleanly under the cigar barrel (ZERO cigar-band occlusion!)
            t_low_lip = 0.5 * (1.0 + np.tanh((cz_cav - z) / 0.0028))
            lip_wrap = np.exp(-0.5 * ((r_cav - 1.18) / 0.30) ** 2) * front_m
            lip_wrap_push = -0.0050 * (1.0 - t_low_lip) + (-0.0072) * t_low_lip
            y_blended = y_blended + lip_wrap_push * lip_wrap

        # 6) Natural rounded meaty horizontal nape fat fold below clean squared rear hairline (ZERO harsh cliff/notch!)
        if -0.125 <= z <= -0.055:
            back_m = np.clip((-ct - 0.22) / 0.48, 0.0, 1.0)
            nape_bump = 0.0046 * math.exp(-0.5 * ((z - (-0.090)) / 0.019) ** 2)
            nape_crease = -0.0008 * math.exp(-0.5 * ((z - (-0.068)) / 0.0075) ** 2)
            y_blended = y_blended + (nape_bump + nape_crease) * back_m

        # 7) Lateral 3D P1 plump nostril wing flare (X) + wider hanging jowls & seamless rounded jaw-to-neck blend!
        x_sculpted = x_base.copy()
        if -0.058 <= z <= -0.032:
            # Thick, plump 3D nostril wing (ala) protruding outward in ±X + crisp curved alar groove visible in BOTH Front & Side!
            ala_side_z = math.exp(-0.5 * ((z - (-0.0468)) / 0.0086) ** 2)
            ala_side_y = np.exp(-0.5 * ((y_blended - (-0.0500)) / 0.0135) ** 2)
            ala_side_x = np.exp(-0.5 * ((np.abs(x_base) - 0.0255) / 0.0086) ** 2) * np.clip((ct - 0.42) / 0.30, 0.0, 1.0)
            ala_groove_z = math.exp(-0.5 * ((z - (-0.0385)) / 0.0040) ** 2)
            x_sculpted = x_sculpted + np.sign(x_base) * (0.0084 * ala_side_z - 0.0038 * ala_groove_z) * ala_side_y * ala_side_x
        if -0.175 <= z <= -0.015:
            # Wide, silky-smooth C2 lateral blend with wider hanging jowls & thick bull neck!
            lat_gate = (
                np.clip((np.abs(thetas) - 0.45) / 0.65, 0.0, 1.0)
                * np.clip((2.40 - np.abs(thetas)) / 0.55, 0.0, 1.0)
            )
            lat_gate = lat_gate * lat_gate * (3.0 - 2.0 * lat_gate)
            sgn_x = np.sign(x_base)
            # Wider hanging jowl fullness flowing smoothly into full rounded double-chin/bull-neck roll
            z_jowl_c = -0.102 + 0.16 * (y_base - 0.020)
            jowl_bulge = np.exp(-0.5 * ((z - z_jowl_c) / 0.028) ** 2)
            z_neck_c = -0.148 + 0.16 * (y_base - 0.020)
            neck_roll = np.exp(-0.5 * ((z - z_neck_c) / 0.022) ** 2)
            x_sculpted = x_sculpted + sgn_x * (0.0062 * jowl_bulge + 0.0042 * neck_roll) * lat_gate

        verts[iz, :, 0] = x_sculpted
        verts[iz, :, 1] = y_blended
        verts[iz, :, 2] = z

    verts[:, :, 0] = gaussian_filter(verts[:, :, 0], sigma=(0.8, 0.9), mode=("nearest", "wrap"))
    verts[:, :, 1] = gaussian_filter(verts[:, :, 1], sigma=(0.8, 0.9), mode=("nearest", "wrap"))

    # Strong vertical+tangential smoothing on side cheeks, mid-forehead, and lower jaw-to-neck transition!
    # Taper smoothing to zero over top 20 mm crown cap so our exact elliptical dome never shrinks or flattens!
    side_m = np.clip((np.abs(thetas)[None, :] - 0.56) / 0.40, 0.0, 1.0)
    side_m = side_m * side_m * (3.0 - 2.0 * side_m)
    cap_keep = np.clip((z_top_p1 - 0.016 - z_vals)[:, None] / 0.018, 0.0, 1.0)
    dome_m = np.clip((z_vals[:, None] - 0.036) / 0.028, 0.0, 1.0) * cap_keep
    low_m = np.clip((-0.145 - z_vals)[:, None] / 0.032, 0.0, 1.0)
    jaw_seam_m = (
        np.clip((z_vals[:, None] - (-0.175)) / 0.024, 0.0, 1.0)
        * np.clip((-0.055 - z_vals[:, None]) / 0.024, 0.0, 1.0)
        * np.clip((np.abs(thetas)[None, :] - 0.42) / 0.36, 0.0, 1.0)
    )
    w_sm_extra = np.clip(0.84 * side_m * cap_keep + 0.65 * dome_m + 0.84 * low_m + 0.72 * jaw_seam_m, 0.0, 0.94)
    for c in range(2):
        sm_c = gaussian_filter(verts[:, :, c], sigma=(5.0, 3.0), mode=("nearest", "wrap"))
        verts[:, :, c] = verts[:, :, c] * (1.0 - w_sm_extra) + sm_c * w_sm_extra

    # Re-pin exact P1 forehead lightly above brow ridge (preserve heavy overhanging brow ridge & nasion dip below z=+0.028!)
    for iz in range(n_z):
        z = z_vals[iz]
        ct = np.cos(thetas)
        x_row = verts[iz, :, 0]
        if 0.028 <= z <= 0.088:
            nw = np.exp(-0.5 * (x_row / 0.013) ** 2) * np.clip((ct - 0.65) / 0.30, 0.0, 1.0)
            verts[iz, :, 1] = verts[iz, :, 1] * (1.0 - 0.85 * nw) + yf_p1_z[iz] * (0.85 * nw)
        elif -0.172 <= z < -0.095:
            z_cw_top = np.clip((-0.095 - z) / 0.016, 0.0, 1.0)
            z_cw_top = z_cw_top * z_cw_top * (3.0 - 2.0 * z_cw_top)
            z_cw_bot = np.clip((z - (-0.172)) / 0.024, 0.0, 1.0)
            z_cw_bot = z_cw_bot * z_cw_bot * (3.0 - 2.0 * z_cw_bot)
            cw = np.exp(-0.5 * (x_row / 0.022) ** 2) * np.clip((ct - 0.65) / 0.30, 0.0, 1.0) * z_cw_top * z_cw_bot
            verts[iz, :, 1] = verts[iz, :, 1] * (1.0 - 0.28 * cw) + yf_p1_z[iz] * (0.28 * cw)

    # Re-enforce SMOOTH C2 heavy hooded F1/P1 eye opening (unbroken smooth thick upper-lid arch, ZERO eyeball speck!)
    lid_sm_mask = np.zeros_like(verts[:, :, 1])
    for ex in (-0.036, +0.036):
        sgn = 1.0 if ex > 0 else -1.0
        dx = verts[:, :, 0] - ex
        dz = (verts[:, :, 2] - (-0.0014)) + 0.042 * (dx * sgn)
        t_up = 0.5 * (1.0 + np.tanh(dz / 0.0020))
        rz_open = 0.0048 * (1.0 - t_up) + 0.0033 * t_up
        p_eye = 2.0 + 0.25 * t_up
        r_norm = (np.abs(dx / 0.0154) ** p_eye + np.abs(dz / rz_open) ** p_eye) ** (1.0 / p_eye)
        in_open = np.clip((1.03 - r_norm) / 0.28, 0.0, 1.0) * (verts[:, :, 1] < 0.015)
        in_open = in_open * in_open * (3.0 - 2.0 * in_open)
        verts[:, :, 1] = verts[:, :, 1] * (1.0 - in_open) + np.maximum(verts[:, :, 1], +0.0148) * in_open
        # Thick continuous arched upper-eyelid hood (heavy clay hood over upper iris, ZERO inner pinch!)
        dz_arch = dz + 0.0018 * ((dx / 0.0165) ** 2)
        up_curtain = (
            np.exp(-0.5 * ((dx / 0.0225) ** 2))
            * np.exp(-0.5 * (((dz_arch - 0.0056) / 0.0036) ** 2))
            * (1.0 - in_open)
            * (verts[:, :, 1] < 0.012)
        )
        verts[:, :, 1] = verts[:, :, 1] - 0.0042 * up_curtain
        # Guarantee smooth eyeball clearance across full width of BOTH upper lids (R_EYE=0.0217 -> front at y=-0.0131 -> floor at -0.0156!)
        w_clr = np.clip(up_curtain * 1.55, 0.0, 1.0)
        w_clr = w_clr * w_clr * (3.0 - 2.0 * w_clr)
        verts[:, :, 1] = verts[:, :, 1] * (1.0 - w_clr) + np.minimum(verts[:, :, 1], -0.0156) * w_clr
        lid_sm_mask = np.maximum(lid_sm_mask, up_curtain)
    # Tiny local smoothing strictly on the upper-eyelid hood band to guarantee an unbroken curved clay arch
    y_lid_sm = gaussian_filter(verts[:, :, 1], sigma=(0.9, 1.1), mode=("nearest", "wrap"))
    verts[:, :, 1] = verts[:, :, 1] * (1.0 - 0.55 * lid_sm_mask) + y_lid_sm * (0.55 * lid_sm_mask)

    # Re-enforce tight SMOOTH C2 viewer-right mouth corner recess hugging ~8% slimmer cigar
    r_cav = np.sqrt(((verts[:, :, 0] - 0.0258) / 0.0128) ** 2 + ((verts[:, :, 2] - (-0.0668)) / 0.0073) ** 2)
    in_cav = np.clip((1.08 - r_cav) / 0.48, 0.0, 1.0) * (verts[:, :, 1] < 0.008)
    in_cav = in_cav * in_cav * (3.0 - 2.0 * in_cav)
    verts[:, :, 1] = verts[:, :, 1] * (1.0 - in_cav) + np.maximum(verts[:, :, 1], +0.0048) * in_cav

    return verts


def compute_hair_fields(head_verts):
    """3D hair mass sweeping smoothly up onto the temple/parietal dome matching P1's curved arched hairline!"""
    n_z, n_t, _ = head_verts.shape
    thetas = np.linspace(-np.pi, np.pi, n_t, endpoint=False)
    thickness = np.zeros((n_z, n_t), dtype=np.float64)
    strand_disp = np.zeros((n_z, n_t), dtype=np.float64)

    # Exact P1 side panel arched upper hairline (px -> py_top)
    px_ctrl = np.array([50.0, 80.0, 105.0, 130.0, 160.0, 195.0, 222.0, 255.0, 285.0, 310.0, 330.0])
    py_top_ctrl = np.array([228.0, 204.0, 178.0, 158.0, 142.0, 133.0, 132.0, 144.0, 164.0, 188.0, 214.0])

    # P1 SQUARED-OFF RECTANGULAR SIDEBURN in front of the ear (straight vertical drop px~282 from py=195 down to py=318!)
    py_f_ctrl = np.array([130.0, 160.0, 188.0, 208.0, 240.0, 278.0, 312.0, 326.0])
    px_f_ctrl = np.array([274.0, 304.0, 314.0, 286.0, 282.0, 280.0, 278.0, 258.0])

    # Exact P1 lower hairline: CRISP STRAIGHT horizontal bottom edge across the rear nape directly above the nape fold,
    # and clean squared-off sideburn bottom at py~318 in front of ear!
    px_bot_ctrl = np.array([50.0, 82.0, 112.0, 145.0, 178.0, 204.0, 238.0, 254.0, 288.0, 320.0])
    py_bot_ctrl = np.array([356.0, 358.0, 360.0, 360.0, 358.0, 352.0, 318.0, 318.0, 316.0, 312.0])

    for iz in range(n_z):
        for it in range(n_t):
            x, y, z = head_verts[iz, it]
            abs_th = abs(thetas[it])
            if abs_th < 0.78:
                continue

            px, py = yz_to_p1_panel(y, z)

            # Upper hairline: exact P1 arched curve over parietal dome (peaks at px~215, py~132 -> Z~+0.061)
            # and smoothly dips down at back of head (px~80, py~206 -> Z~+0.020)
            py_top = float(np.interp(px, px_ctrl, py_top_ctrl))
            # Soft U-dip at very back center (abs_th > 2.4)
            t_back = np.clip((abs_th - 2.35) / (math.pi - 2.35), 0.0, 1.0)
            py_top += 14.0 * (t_back ** 1.6)

            # Curved-under lower hairline matching P1's lush rounded clay hair behind the ear (ZERO straight cut edge!)
            py_bot = float(np.interp(px, px_bot_ctrl, py_bot_ctrl))
            nape_curl = max(0.0, 372.0 - py_bot) if px < 170.0 else 0.0

            # Front temple/sideburn edge (px <= px_front(py))
            px_front = float(np.interp(py, py_f_ctrl, px_f_ctrl))

            # Organic ear exclusion ellipse (centered inside P1 ear box [174, 226, 246, 372])
            de_x = (px - 212.0) / 34.0
            de_y = (py - 298.0) / 68.0
            r_ear = math.sqrt(de_x * de_x + de_y * de_y)
            w_not_ear = np.clip((r_ear - 0.86) / 0.24, 0.0, 1.0)

            # Crisp squared-off rectangular sideburn edges in front of ear + crisp straight bottom rear hairline above nape fold!
            is_sb = 1.0 if (px > 244.0 and py > 195.0) else 0.0
            ramp_f = 10.0 * is_sb + 18.0 * (1.0 - is_sb)
            ramp_b = 10.0 * is_sb + 12.0 * (1.0 - is_sb)
            w_top = np.clip((py - py_top) / 20.0, 0.0, 1.0)
            w_bot = np.clip((py_bot - py) / ramp_b, 0.0, 1.0)
            w_front = np.clip((px_front - px) / ramp_f, 0.0, 1.0)
            w = w_top * w_bot * w_front * w_not_ear
            w = w * w * (3.0 - 2.0 * w)
            if w <= 0.002:
                continue

            # Plush 3D side-hair volume clearly visible above the ears in front view like F1 (clean flush upper temple taper!)
            tuft_boost = 0.0056 * math.exp(-0.5 * ((abs_th - 1.42) / 0.42) ** 2) * np.clip((z + 0.012) / 0.028, 0.0, 1.0)
            # Clean squared nape hairline that tapers smoothly into the nape (ZERO harsh protruding horizontal cliff/ledge!)
            under_curl = 0.56 + 0.44 * np.clip((py_bot - py) / 28.0, 0.0, 1.0)
            thick = (0.0050 + tuft_boost) * (w ** 0.80) * under_curl

            # Finer, sleeker swept P1 hair strands flowing parallel to P1's arched hairline & curling under at nape!
            w_back_flow = np.clip((abs_th - 2.30) / 0.55, 0.0, 1.0)
            # Distance from arched upper hairline, curving gently down-and-under behind the ear
            d_arch = py - py_top + 0.14 * (250.0 - px) - 0.18 * nape_curl
            phase_side = d_arch * 0.62 + 1.2 * math.sin(px * 0.026)
            phase_back = x * 640.0 + 1.0 * math.sin(z * 32.0)
            s_side = 0.52 * math.sin(phase_side) + 0.30 * math.sin(phase_side * 1.9 + 0.7) + 0.16 * math.sin(phase_side * 3.2)
            s_back = 0.52 * math.sin(phase_back) + 0.30 * math.sin(phase_back * 1.9 + 0.5)
            strand = (s_side * (1.0 - w_back_flow) + s_back * w_back_flow) * 0.00088 * w

            thickness[iz, it] = thick
            strand_disp[iz, it] = strand

    thickness = gaussian_filter(thickness, sigma=(1.6, 1.6), mode=("nearest", "wrap"))
    return thickness, strand_disp


def make_hair_texture():
    """Bake 1024x1024 cooler grey-brown swept-strand hair texture matching P1/F1 (less red/coarse than Pass 8)."""
    w, h = 1024, 1024
    vv, uu = np.mgrid[0:h, 0:w]
    v = vv / float(h)

    rng = np.random.default_rng(19)
    fine = gaussian_filter(rng.normal(0.0, 1.0, (h, w)).astype(np.float32), sigma=(0.95, 22.0))
    fine = fine / max(np.std(fine), 1e-5)
    med = gaussian_filter(rng.normal(0.0, 1.0, (h, w)).astype(np.float32), sigma=(2.2, 36.0))
    med = med / max(np.std(med), 1e-5)

    # Sleek cool grey-brown swept clay hair matching F1 & P1!
    vert_grad = 0.88 + 0.18 * np.clip((v - 0.32) / 0.36, 0.0, 1.0)
    val = np.clip(0.48 + 0.25 * fine + 0.14 * med, 0.0, 1.0)

    rgb = np.zeros((h, w, 3), dtype=np.float32)
    rgb[:, :, 0] = (64.0 + 48.0 * val) * vert_grad
    rgb[:, :, 1] = (54.0 + 41.0 * val) * vert_grad
    rgb[:, :, 2] = (47.0 + 36.0 * val) * vert_grad

    Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8)).save(os.path.join(TEX_DIR, "sal_hair.png"))


def compute_brow_fields(head_verts):
    """Sleek, tapered cool grey-brown 3D clay eyebrows hugging F1's brow curves cleanly (less blocky/coarse!)."""
    n_z, n_t, _ = head_verts.shape
    thetas = np.linspace(-np.pi, np.pi, n_t, endpoint=False)
    ct = np.cos(thetas)[None, :]
    wx, wy, wz = head_verts[:, :, 0], head_verts[:, :, 1], head_verts[:, :, 2]
    u_f1, v_f1 = world_to_f1_px(wx, wy, wz)

    w_brow = np.zeros((n_z, n_t), dtype=np.float64)
    # Viewer-left brow: u in [168..314], slimmer tapered F1 arch sitting low over the eye socket!
    t_l = (u_f1 - 168.0) / (314.0 - 168.0)
    in_l = (t_l > 0.0) & (t_l < 1.0)
    tl_c = np.clip(t_l, 0.0, 1.0)
    vc_l = 254.0 - 16.5 * np.sin(np.pi * (tl_c ** 0.80)) + 12.0 * ((1.0 - tl_c) ** 1.7)
    hh_l = 12.6 * (np.sin(np.pi * (tl_c ** 0.85)) ** 0.58) + 1.6
    tip_l = np.clip(tl_c / 0.28, 0.0, 1.0) * np.clip((1.0 - tl_c) / 0.12, 0.0, 1.0)
    dv_l = np.abs(v_f1 - vc_l) / np.maximum(hh_l, 1.0)
    wl = np.where(in_l, np.clip((1.0 - dv_l) / 0.28, 0.0, 1.0) * tip_l, 0.0)

    # Viewer-right brow: u in [380..526], slimmer tapered F1 arch sitting low over the eye socket!
    t_r = (u_f1 - 380.0) / (526.0 - 380.0)
    in_r = (t_r > 0.0) & (t_r < 1.0)
    tr_c = np.clip(t_r, 0.0, 1.0)
    vc_r = 252.0 - 16.5 * np.sin(np.pi * ((1.0 - tr_c) ** 0.80)) + 12.0 * (tr_c ** 1.7)
    hh_r = 12.4 * (np.sin(np.pi * ((1.0 - tr_c) ** 0.85)) ** 0.58) + 1.6
    tip_r = np.clip(tr_c / 0.12, 0.0, 1.0) * np.clip((1.0 - tr_c) / 0.28, 0.0, 1.0)
    dv_r = np.abs(v_f1 - vc_r) / np.maximum(hh_r, 1.0)
    wr = np.where(in_r, np.clip((1.0 - dv_r) / 0.28, 0.0, 1.0) * tip_r, 0.0)

    w_brow = np.maximum(wl, wr)
    w_brow = w_brow * w_brow * (3.0 - 2.0 * w_brow)
    # Extra flush taper past |theta| > 0.58 so far brow hugs skull tightly at ±50° turn!
    w_brow *= np.clip((ct - 0.56) / 0.26, 0.0, 1.0)

    # Sleek, tapered pressed-clay brows with finer diagonal grooves (less blocky/coarse!)
    brow_thick = 0.00225 * (w_brow ** 0.48)
    diag = np.abs(wx) * 620.0 - wz * 410.0
    grooves = 0.60 * np.sin(diag) + 0.22 * np.sin(diag * 2.0 + 0.6)
    brow_strand = grooves * 0.00020 * (w_brow ** 1.8)
    brow_thick = gaussian_filter(brow_thick, sigma=(0.45, 0.45), mode=("nearest", "wrap"))
    return brow_thick, brow_strand


def make_brow_texture():
    """Bake 512x512 sleek cool grey-brown finely grooved eyebrow texture matching F1 & P1!"""
    sz = 512
    vv, uu = np.mgrid[0:sz, 0:sz]
    u = uu / float(sz)
    v = vv / float(sz)
    diag = (u * 30.0 - v * 19.0) * 2.0 * math.pi
    rng = np.random.default_rng(77)
    fine = gaussian_filter(rng.normal(0.0, 1.0, (sz, sz)).astype(np.float32), sigma=(1.2, 7.0))
    fine = fine / max(np.std(fine), 1e-5)
    # Finer diagonal sculpted clay hair grooves in cool grey-brown matching F1/P1!
    ridge = 0.48 + 0.30 * np.sin(diag) + 0.10 * np.sin(diag * 2.0 + 0.5) + 0.10 * fine
    ridge = np.clip(ridge, 0.0, 1.0)
    rgb = np.zeros((sz, sz, 3), dtype=np.float32)
    rgb[:, :, 0] = 66.0 + 46.0 * ridge
    rgb[:, :, 1] = 56.0 + 40.0 * ridge
    rgb[:, :, 2] = 49.0 + 35.0 * ridge
    Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8)).save(os.path.join(TEX_DIR, "sal_brow.png"))


def bake_multiview_skin_texture(verts):
    """Bake seamless 1024x1024 skin texture: F1 front blended smoothly into clean warm P1 side/back skin."""
    f1_clean = np.asarray(Image.open(os.path.join(MOGE_DIR, "f1_clean.png")).convert("RGB"), dtype=np.float32)
    h1, w1, _ = f1_clean.shape
    yy1, xx1 = np.mgrid[0:h1, 0:w1]

    # Smooth any uneven low-frequency blotch on upper forehead (y in [65..205], x in [170..520])
    fh_med = np.median(f1_clean[105:175, 270:420].reshape(-1, 3), axis=0)
    fh_low = np.stack([gaussian_filter(f1_clean[:, :, c], sigma=22.0) for c in range(3)], axis=-1)
    fh_mask = (
        np.clip((yy1 - 58.0) / 24.0, 0.0, 1.0)
        * np.clip((208.0 - yy1) / 30.0, 0.0, 1.0)
        * np.clip((180.0 - np.abs(xx1 - 344.0)) / 40.0, 0.0, 1.0)
    )
    # Pull low-frequency forehead luminance 55% toward clean median while preserving 100% of fine wrinkles!
    f1_clean = np.clip(f1_clean + 0.55 * fh_mask[:, :, None] * (fh_med[None, None, :] - fh_low), 0, 255)

    # Smooth uneven low-frequency blotchy shadow around upper lip, lower cheeks & jaw for clean studio lighting
    # while preserving 100% of crisp anatomical folds (nasolabial crease, lip line, chin dimple)!
    jaw_med = np.median(f1_clean[520:575, 290:400].reshape(-1, 3), axis=0)
    ulip_med = np.median(f1_clean[405:445, 295:395].reshape(-1, 3), axis=0)
    jaw_low = np.stack([gaussian_filter(f1_clean[:, :, c], sigma=18.0) for c in range(3)], axis=-1)
    # Upper lip & philtrum mask (y 395..452, x 240..445)
    ulip_mask = (
        np.clip((yy1 - 392.0) / 16.0, 0.0, 1.0)
        * np.clip((454.0 - yy1) / 14.0, 0.0, 1.0)
        * np.clip((115.0 - np.abs(xx1 - 344.0)) / 30.0, 0.0, 1.0)
    )
    # Lower jaw & jowl mask (y 495..605, x 165..520)
    jaw_mask = (
        np.clip((yy1 - 492.0) / 22.0, 0.0, 1.0)
        * np.clip((608.0 - yy1) / 24.0, 0.0, 1.0)
        * np.clip((180.0 - np.abs(xx1 - 344.0)) / 34.0, 0.0, 1.0)
    )
    f1_clean = np.clip(
        f1_clean
        + 0.48 * ulip_mask[:, :, None] * (ulip_med[None, None, :] - jaw_low)
        + 0.44 * jaw_mask[:, :, None] * (jaw_med[None, None, :] - jaw_low),
        0,
        255,
    )

    # Gently de-light F1's left-to-right shading so Cycles viewer-right key light gives natural F1 shading
    delight = 1.0 + 0.088 * np.clip((344.0 - xx1.astype(np.float32)) / 220.0, -0.5, 1.0)
    # Lift the dark baked cigar-cast shadow right under the cigar on viewer-right lower cheek/chin so it reads smooth & fleshy!
    cig_shad_lift = (
        np.exp(-0.5 * ((xx1.astype(np.float32) - 432.0) / 42.0) ** 2)
        * np.exp(-0.5 * ((yy1.astype(np.float32) - 512.0) / 34.0) ** 2)
    )
    f1_delit = np.clip(f1_clean * (delight + 0.14 * cig_shad_lift)[:, :, None], 0, 255)

    # Sample smooth warm skin base calibrated to F1 forehead & P1 cheek
    tex_w, tex_h = 1024, 1024
    n_z, n_t, _ = verts.shape
    v_idx = np.linspace(0, n_z - 1, tex_h)
    u_idx = np.linspace(0, n_t, tex_w, endpoint=False) % n_t
    vv, uu = np.meshgrid(v_idx, u_idx, indexing="ij")

    wx = map_coordinates(verts[:, :, 0], [vv, uu], order=1, mode="wrap")
    wy = map_coordinates(verts[:, :, 1], [vv, uu], order=1, mode="wrap")
    wz = map_coordinates(verts[:, :, 2], [vv, uu], order=1, mode="wrap")

    dz_v, dx_v, dy_v = np.gradient(wz, axis=0), np.gradient(wx, axis=0), np.gradient(wy, axis=0)
    dz_u, dx_u, dy_u = np.gradient(wz, axis=1), np.gradient(wx, axis=1), np.gradient(wy, axis=1)
    nx = dy_u * dz_v - dz_u * dy_v
    ny = dz_u * dx_v - dx_u * dz_v
    nz = dx_u * dy_v - dy_u * dx_v
    nlen = np.maximum(np.sqrt(nx * nx + ny * ny + nz * nz), 1e-8)
    nx, ny, nz = nx / nlen, ny / nlen, nz / nlen
    if ny[tex_h // 2, tex_w // 2] > 0:
        nx, ny, nz = -nx, -ny, -nz

    rng = np.random.default_rng(101)
    pore = gaussian_filter(rng.normal(0.0, 1.0, (tex_h, tex_w)).astype(np.float32), sigma=1.35)
    pore = pore / max(np.std(pore), 1e-5)

    # Cooler, paler forehead transitioning smoothly into warm peach-clay cheeks and neck (matching F1 & P1!)
    dome_rgb = np.array([228.0, 186.0, 168.0], dtype=np.float32)
    cheek_rgb = np.array([216.0, 160.0, 134.0], dtype=np.float32)
    neck_rgb = np.array([204.0, 150.0, 125.0], dtype=np.float32)

    t_mid = np.clip((0.036 - wz) / 0.095, 0.0, 1.0)[:, :, None]
    t_low = np.clip((-0.09 - wz) / 0.08, 0.0, 1.0)[:, :, None]
    skin_base = dome_rgb * (1.0 - t_mid) + cheek_rgb * t_mid
    skin_base = skin_base * (1.0 - t_low) + neck_rgb * t_low
    skin_base = np.clip(skin_base + 1.4 * pore[:, :, None], 0, 255)

    # Sample F1 clean on front face only where surface faces forward (-ny > 0.52) so front paint NEVER smears
    # horizontally onto the side eye, brow, or temple in P1 side & ±50 deg views!
    # Clamp v_f1 <= 586 so F1's pale cream shirt collar NEVER paints a pale horizontal stripe onto the front neck!
    u_f1, v_f1 = world_to_f1_px(wx, wy, wz)
    u_f1_c = np.clip(u_f1, 165.0, 525.0)
    v_f1_c = np.clip(v_f1, 52.0, 586.0)
    c_f1 = np.stack([map_coordinates(f1_delit[:, :, c], [v_f1_c, u_f1_c], order=1) for c in range(3)], axis=-1)

    m_u = np.clip((175.0 - np.abs(u_f1 - 344.0)) / 42.0, 0.0, 1.0)
    m_v_top = np.clip((v_f1 - 52.0) / 32.0, 0.0, 1.0)
    m_v_bot = np.clip((582.0 - v_f1) / 42.0, 0.0, 1.0)
    m_front = np.clip((-ny - 0.52) / 0.32, 0.0, 1.0)
    w_f1 = gaussian_filter(m_u * m_v_top * m_v_bot * m_front, sigma=5.5)

    tex = skin_base * (1.0 - w_f1[:, :, None]) + c_f1 * w_f1[:, :, None]

    # CLEAN CLAY ALBEDO OVER NOSE TIP, NOSTRILS & VIEWER-RIGHT NASOLABIAL CHEEK:
    # Eliminate ALL distracting reddish-brown blotches/smudges above the cigar and dark baked soot on the nose tip/nostrils!
    # Let real 3D sculpted clay geometry cast natural studio shadows instead of muddy photo stains!
    nose_clean_m = (
        np.exp(-0.5 * (wx / 0.044) ** 2)
        * np.exp(-0.5 * ((wz - (-0.040)) / 0.026) ** 2)
        * np.clip((-ny - 0.08) / 0.32, 0.0, 1.0)
    )
    # Viewer-right nasolabial/cheek smudge zone (x in [+0.012..+0.072], z in [-0.088..-0.015]) + left cheek balance
    nl_stain_r = (
        np.exp(-0.5 * ((wx - 0.040) / 0.032) ** 2)
        * np.exp(-0.5 * ((wz - (-0.048)) / 0.035) ** 2)
        * np.clip((-ny - 0.12) / 0.30, 0.0, 1.0)
    )
    nl_stain_l = (
        np.exp(-0.5 * ((wx + 0.040) / 0.028) ** 2)
        * np.exp(-0.5 * ((wz - (-0.048)) / 0.032) ** 2)
        * np.clip((-ny - 0.12) / 0.30, 0.0, 1.0)
    )
    clean_blend = np.clip(0.94 * nose_clean_m + 0.94 * nl_stain_r + 0.65 * nl_stain_l, 0.0, 0.95)
    tex = tex * (1.0 - clean_blend[:, :, None]) + skin_base * clean_blend[:, :, None]

    # Neutral warm-brown clay AO tone (NO red painted crow's-feet bars!)
    crease_col = np.array([148.0, 102.0, 80.0], dtype=np.float32)
    nostril_col = np.array([88.0, 54.0, 42.0], dtype=np.float32)

    # Cooler, paler forehead lift on F1-blended brow/forehead zone + clean away old F1 painted brow shadow above sleek 3D brows!
    fh_cool = np.clip((wz - 0.024) / 0.044, 0.0, 1.0)
    brow_halo_clean = (
        np.exp(-0.5 * ((np.abs(wx) - 0.036) / 0.026) ** 2)
        * np.exp(-0.5 * ((wz - 0.026) / 0.0085) ** 2)
        * np.clip((-ny - 0.25) / 0.35, 0.0, 1.0)
    )
    fh_blend = np.clip(0.36 * fh_cool + 0.88 * brow_halo_clean, 0.0, 0.92)
    tex = tex * (1.0 - fh_blend[:, :, None]) + dome_rgb[None, None, :] * fh_blend[:, :, None]

    # Rosy clay blush on nose tip & cheeks (even warm-rosy clay, ZERO stray cheek smudge!)
    cheek_blush = (
        np.exp(-0.5 * ((np.abs(wx) - 0.056) / 0.032) ** 2)
        * np.exp(-0.5 * ((wz - (-0.034)) / 0.028) ** 2)
        * np.clip((-ny - 0.16) / 0.42, 0.0, 1.0)
    )
    nose_blush = (
        np.exp(-0.5 * (wx / 0.024) ** 2)
        * np.exp(-0.5 * ((wz - (-0.041)) / 0.015) ** 2)
        * np.clip((-ny - 0.18) / 0.36, 0.0, 1.0)
    )
    blush_delta = np.array([+7.5, -2.2, -3.5], dtype=np.float32)
    tex = np.clip(tex + np.clip(cheek_blush + 0.90 * nose_blush, 0.0, 1.10)[:, :, None] * blush_delta[None, None, :], 0, 255)

    # Replace ALL F1 eye-interior & outer-corner sclera pixels on the head mesh with clean warm tanned eyelid skin
    # and add subtle warm orbital hood/crease shading visible from both front & side (P1)!
    for ex in (-0.036, +0.036):
        sgn = 1.0 if ex > 0 else -1.0
        dx = wx - ex
        dz = (wz - (-0.0002)) + 0.045 * (dx * sgn)
        r_e = np.sqrt((dx / 0.0240) ** 2 + (dz / 0.0120) ** 2)
        in_e = np.clip((1.08 - r_e) / 0.30, 0.0, 1.0) * np.clip((-ny - 0.12) / 0.32, 0.0, 1.0)
        in_e = in_e * in_e * (3.0 - 2.0 * in_e)
        lid_skin = 0.38 * np.array([196.0, 144.0, 116.0], dtype=np.float32)[None, None, :] + 0.62 * skin_base
        tex = tex * (1.0 - in_e[:, :, None]) + lid_skin * in_e[:, :, None]

        # Subtle warm upper-eyelid hood crease & lower orbital bag crease shading
        r_hood = np.sqrt((dx / 0.0205) ** 2 + ((dz - 0.0082) / 0.0020) ** 2)
        in_hood = np.clip((1.0 - r_hood) / 0.45, 0.0, 1.0) * np.clip((-ny - 0.10) / 0.35, 0.0, 1.0)
        hood_col = np.array([148.0, 102.0, 80.0], dtype=np.float32)
        tex = tex * (1.0 - 0.28 * in_hood[:, :, None]) + hood_col[None, None, :] * (0.28 * in_hood[:, :, None])

        r_bag = np.sqrt((dx / 0.0210) ** 2 + ((dz + 0.0170) / 0.0022) ** 2)
        in_bag = np.clip((1.0 - r_bag) / 0.48, 0.0, 1.0) * np.clip((-ny - 0.25) / 0.35, 0.0, 1.0)
        tex = tex * (1.0 - 0.22 * in_bag[:, :, None]) + hood_col[None, None, :] * (0.22 * in_bag[:, :, None])

        # Crisp dark lashline along upper eyelid margin (gives real 3D eye definition in front & P1 side!)
        r_lash = np.sqrt((dx / 0.0182) ** 2 + ((dz - 0.0044) / 0.0015) ** 2)
        in_lash = np.clip((1.0 - r_lash) / 0.38, 0.0, 1.0) * np.clip((dz - 0.0014) / 0.0018, 0.0, 1.0) * np.clip((-ny - 0.08) / 0.28, 0.0, 1.0)
        lash_col = np.array([52.0, 36.0, 30.0], dtype=np.float32)
        tex = tex * (1.0 - 0.72 * in_lash[:, :, None]) + lash_col[None, None, :] * (0.72 * in_lash[:, :, None])

    # Crisp clay AO along alar creases, tip-to-ala groove, nasolabial folds, sub-mental crease, chin cleft & deep nostril cavities!
    front_ao = np.clip((-ny - 0.30) / 0.35, 0.0, 1.0)
    ala_ao = (
        np.exp(-0.5 * ((wz - (-0.0425)) / 0.0068) ** 2)
        * np.exp(-0.5 * ((np.abs(wx) - 0.0325) / 0.0032) ** 2)
        * front_ao
    )
    tip_ala_ao = (
        np.exp(-0.5 * ((wz - (-0.0435)) / 0.0062) ** 2)
        * np.exp(-0.5 * ((np.abs(wx) - 0.0176) / 0.0026) ** 2)
        * front_ao
    )
    nl_x_ao = 0.0345 + 0.44 * np.maximum(0.0, -0.040 - wz)
    nl_ao = (
        np.exp(-0.5 * ((wz - (-0.056)) / 0.015) ** 2)
        * np.exp(-0.5 * ((np.abs(wx) - nl_x_ao) / 0.0036) ** 2)
        * front_ao
    )
    subm_ao = (
        np.exp(-0.5 * ((wz - (-0.129)) / 0.0038) ** 2)
        * np.exp(-0.5 * (wx / 0.058) ** 2)
        * np.clip((-ny - 0.16) / 0.34, 0.0, 1.0)
    )
    cleft_ao = (
        np.exp(-0.5 * ((wz - (-0.113)) / 0.0075) ** 2)
        * np.exp(-0.5 * (wx / 0.0030) ** 2)
        * front_ao
    )
    fold_ao = np.clip(0.28 * ala_ao + 0.18 * tip_ala_ao + 0.18 * nl_ao + 0.28 * subm_ao + 0.24 * cleft_ao, 0.0, 0.48)
    tex = tex * (1.0 - fold_ao[:, :, None]) + crease_col[None, None, :] * fold_ao[:, :, None]

    # Deep nostril cavities & crisp under-nose shadow flanking the central columella!
    nostril_ao = (
        np.exp(-0.5 * ((wz - (-0.0538)) / 0.0024) ** 2)
        * np.exp(-0.5 * ((np.abs(wx) - 0.0148) / 0.0046) ** 2)
        * np.clip((-ny - 0.10) / 0.30, 0.0, 1.0)
    )
    under_nose_ao = (
        np.exp(-0.5 * ((wz - (-0.0555)) / 0.0030) ** 2)
        * np.exp(-0.5 * (wx / 0.022) ** 2)
        * np.clip((-ny - 0.10) / 0.30, 0.0, 1.0)
    )
    n_cav_w = np.clip(0.68 * nostril_ao + 0.24 * under_nose_ao, 0.0, 0.72)
    tex = tex * (1.0 - n_cav_w[:, :, None]) + nostril_col[None, None, :] * n_cav_w[:, :, None]

    # Peach-pink clearly bordered sculpted clay lips (upper + lower lip rolls & cigar-gripping lower lip)!
    mx_lip_col = np.clip((wx + 0.032) / 0.006, 0.0, 1.0) * np.clip((0.028 - wx) / 0.006, 0.0, 1.0)
    z_lip_c = -0.0695 - 0.0018 * ((wx + 0.004) / 0.027) ** 2
    lip_band = (
        np.clip((wz - (z_lip_c - 0.0128)) / 0.0030, 0.0, 1.0)
        * np.clip(((z_lip_c + 0.0102) - wz) / 0.0028, 0.0, 1.0)
        * mx_lip_col
        * np.clip((-ny - 0.30) / 0.32, 0.0, 1.0)
    )
    lip_rgb = np.array([212.0, 126.0, 114.0], dtype=np.float32)
    tex = tex * (1.0 - 0.52 * lip_band[:, :, None]) + lip_rgb[None, None, :] * (0.52 * lip_band[:, :, None])

    # Clean lip contact shading around the thicker cigar (NO dark detached hole beside the mouth!)
    r_cav = np.sqrt(((wx - 0.0225) / 0.0112) ** 2 + ((wz - (-0.0672)) / 0.0074) ** 2)
    in_cav = np.clip((1.00 - r_cav) / 0.42, 0.0, 1.0) * np.clip((-ny - 0.28) / 0.36, 0.0, 1.0)
    in_cav = in_cav * in_cav * (3.0 - 2.0 * in_cav)
    cav_col = np.array([42.0, 24.0, 18.0], dtype=np.float32)
    tex = tex * (1.0 - 0.68 * in_cav[:, :, None]) + cav_col[None, None, :] * (0.68 * in_cav[:, :, None])

    # Crisp dark horizontal closed-lip crease leading into the cigar pinch (slightly shorter, fuller F1 lip slit!)
    mx_lip = np.clip((wx + 0.030) / 0.006, 0.0, 1.0) * np.clip((0.018 - wx) / 0.006, 0.0, 1.0)
    z_lip_seam = -0.0688 - 0.0018 * ((wx + 0.004) / 0.026) ** 2
    in_seam = np.exp(-0.5 * ((wz - z_lip_seam) / 0.0011) ** 2) * mx_lip * np.clip((-ny - 0.45) / 0.30, 0.0, 1.0)
    seam_col = np.array([62.0, 30.0, 26.0], dtype=np.float32)
    tex = tex * (1.0 - 0.62 * in_seam[:, :, None]) + seam_col[None, None, :] * (0.62 * in_seam[:, :, None])

    # Clean clay studio grade calibrated to F1/P1 under shared studio light (cooler forehead + rosy cheeks/nose + peach-pink lips!)
    tex = tex * np.array([0.985, 0.935, 0.898], dtype=np.float32)[None, None, :] + 0.9 * pore[:, :, None]
    tex_u8 = np.clip(tex, 0, 255).astype(np.uint8)
    Image.fromarray(tex_u8[::-1, :, :]).save(os.path.join(TEX_DIR, "sal_skin_multiview.png"))


def make_ear_texture():
    """Bake 256x256 packed anatomical ear skin texture matching P1's sculpted clay ear (continuous helix/antihelix/concha/lobe, ZERO level line, ZERO two dots!)."""
    sz = 256
    yy, xx = np.mgrid[0:sz, 0:sz]
    ly = (xx / float(sz - 1)) * 2.0 - 1.0
    lz = 1.0 - (yy / float(sz - 1)) * 2.0

    r_hel = np.sqrt((ly * 0.94) ** 2 + (lz * 0.90) ** 2)
    hel_arc = 1.0 - 0.80 * np.exp(-0.5 * ((ly + 0.72) / 0.30) ** 2) * np.exp(-0.5 * ((lz + 0.14) / 0.42) ** 2)
    # C2 smooth taper into the plump earlobe (COMPLETELY ELIMINATES the horizontal level step line at lz = -0.50!)
    t_lobe = np.clip((lz - (-0.56)) / 0.34, 0.0, 1.0)
    t_lobe = t_lobe * t_lobe * (3.0 - 2.0 * t_lobe)
    scapha = np.exp(-0.5 * ((r_hel - 0.67) / 0.095) ** 2) * hel_arc * t_lobe

    # Crisp antihelix Y-branch: main stem + superior crus (up-back) + inferior crus (forward-up) framing triangular fossa!
    d_fossa = np.sqrt(((ly + 0.14) / 0.24) ** 2 + ((lz - 0.42) / 0.14) ** 2)
    fossa = np.maximum(0.0, 1.0 - d_fossa * d_fossa) ** 1.35

    # Continuous C-shaped concha bowl recessed cleanly behind tragus & split smoothly by helical crus
    d_concha = np.sqrt(((ly + 0.28) / 0.36) ** 2 + ((lz + 0.06) / 0.34) ** 2)
    concha = np.maximum(0.0, 1.0 - d_concha * d_concha) ** 1.30
    crus_hel = np.exp(-0.5 * ((lz - 0.06) / 0.095) ** 2) * np.exp(-0.5 * ((ly + 0.42) / 0.34) ** 2)
    concha = concha * (1.0 - 0.56 * crus_hel)

    # Highlight on rolled helix, antihelix Y-branch (stem + superior & inferior crura), tragus & smooth plump lobe
    d_tragus = np.sqrt(((ly + 0.68) / 0.17) ** 2 + ((lz + 0.14) / 0.19) ** 2)
    tragus = np.exp(-0.5 * d_tragus * d_tragus)
    r_anti = np.sqrt(((ly + 0.04) / 0.50) ** 2 + ((lz - 0.02) / 0.56) ** 2)
    anti_stem = (
        np.exp(-0.5 * ((r_anti - 0.84) / 0.12) ** 2)
        * np.clip((ly + 0.32) / 0.30, 0.0, 1.0)
        * np.clip((0.36 - lz) / 0.26, 0.0, 1.0)
        * t_lobe
    )
    # Superior crus sweeping up-back above fossa & inferior crus sweeping forward-up below fossa (Y-branch!)
    sup_crus = np.exp(-0.5 * ((ly - (0.34 - 0.42 * (lz - 0.28))) / 0.11) ** 2) * np.clip((lz - 0.20) / 0.14, 0.0, 1.0) * np.clip((0.70 - lz) / 0.16, 0.0, 1.0)
    inf_crus = np.exp(-0.5 * ((lz - (0.28 + 0.18 * (ly + 0.15))) / 0.085) ** 2) * np.clip((ly + 0.48) / 0.16, 0.0, 1.0) * np.clip((0.28 - ly) / 0.18, 0.0, 1.0)
    anti_hi = np.clip(anti_stem + 0.85 * sup_crus + 0.85 * inf_crus, 0.0, 1.0)
    helix_hi = np.exp(-0.5 * ((r_hel - 0.84) / 0.11) ** 2) * hel_arc

    # Rosy warm clay ear palette matching our Pass 16 cheeks seamlessly!
    cav = np.clip(0.62 * concha + 0.38 * scapha + 0.34 * fossa - 0.28 * tragus - 0.26 * anti_hi, 0.0, 0.72)
    skin_rgb = np.array([218.0, 154.0, 128.0], dtype=np.float32)
    hi_rgb = np.array([234.0, 178.0, 152.0], dtype=np.float32)
    cav_rgb = np.array([136.0, 86.0, 68.0], dtype=np.float32)
    hi = np.clip(0.48 * anti_hi + 0.40 * helix_hi + 0.52 * tragus + 0.36 * crus_hel, 0.0, 1.0)
    rgb = skin_rgb[None, None, :] * (1.0 - cav[:, :, None]) + cav_rgb[None, None, :] * cav[:, :, None]
    rgb = rgb * (1.0 - 0.28 * hi[:, :, None]) + hi_rgb[None, None, :] * (0.28 * hi[:, :, None])
    Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8)).save(os.path.join(TEX_DIR, "sal_ear.png"))


def make_iris_texture():
    sz = 1024
    yy, xx = np.mgrid[0:sz, 0:sz]
    u = (xx - sz * 0.5) / (sz * 0.5)
    v = (yy - sz * 0.5) / (sz * 0.5)
    r = np.sqrt(u * u + v * v)
    ang = np.arctan2(v, u)

    # Warm clay-ivory sclera (NOT blinding pure white!) with natural upper-lid hood shadow & corner AO
    sclera = np.zeros((sz, sz, 3), dtype=np.float32)
    sclera[:, :, 0] = 224.0 - 24.0 * np.clip(r * 0.90, 0.0, 1.0)
    sclera[:, :, 1] = 216.0 - 28.0 * np.clip(r * 0.90, 0.0, 1.0)
    sclera[:, :, 2] = 208.0 - 30.0 * np.clip(r * 0.90, 0.0, 1.0)
    # Soft natural upper-eyelid shadow cast across top of sclera (v < 0 is top of eyeball in UV space)
    top_lid_shad = np.clip((-v - 0.02) / 0.36, 0.0, 1.0)
    top_lid_shad = top_lid_shad * top_lid_shad * (3.0 - 2.0 * top_lid_shad)
    sclera = sclera * (1.0 - 0.34 * top_lid_shad[:, :, None])

    r_iris = 0.325
    r_pupil = 0.146
    rng = np.random.default_rng(42)
    fibers = np.zeros_like(ang)
    for k in (9, 17, 29, 47, 73):
        ph = rng.uniform(0, 2 * math.pi)
        fibers += np.sin(k * ang + ph) * (0.28 / math.sqrt(k / 9.0))
    fibers = (fibers - fibers.min()) / max(fibers.max() - fibers.min(), 1e-6)

    t_rad = np.clip((r - r_pupil) / max(r_iris - r_pupil, 1e-5), 0.0, 1.0)
    mid_ring = np.sin(np.pi * np.clip((t_rad - 0.05) / 0.85, 0.0, 1.0)) ** 0.7
    bounce = 0.28 * np.clip((-v + 0.4 * u) / max(r_iris, 1e-5), 0.0, 1.0)
    iris_val = 10.0 + 28.0 * mid_ring * (0.48 + 0.88 * fibers) + 14.0 * bounce * mid_ring
    limbal = np.clip((t_rad - 0.74) / 0.26, 0.0, 1.0)
    iris_val = iris_val * (1.0 - 0.75 * limbal)
    iris_rgb = np.stack([iris_val * 1.06, iris_val * 0.90, iris_val * 0.78], axis=-1)

    w_iris = np.clip((r_iris + 0.012 - r) / 0.024, 0.0, 1.0)
    w_pupil = np.clip((r_pupil + 0.010 - r) / 0.020, 0.0, 1.0)
    img = sclera * (1.0 - w_iris[:, :, None]) + iris_rgb * w_iris[:, :, None]
    pupil_rgb = np.array([7.0, 8.0, 9.0], dtype=np.float32)
    img = img * (1.0 - w_pupil[:, :, None]) + pupil_rgb[None, None, :] * w_pupil[:, :, None]

    cx_h, cy_h = 0.088, -0.068
    d_hl = np.sqrt((u - cx_h) ** 2 + (v - cy_h) ** 2)
    w_hl = np.clip((0.052 - d_hl) / 0.018, 0.0, 1.0)
    img = img * (1.0 - 0.95 * w_hl[:, :, None]) + 255.0 * (0.95 * w_hl[:, :, None])
    Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).save(os.path.join(TEX_DIR, "sal_eyeball.png"))


def make_cigar_textures():
    w, h = 1024, 512
    vv, uu = np.mgrid[0:h, 0:w]
    u = uu / float(w)
    v = vv / float(h)

    rng = np.random.default_rng(7)
    # Smooth hand-sculpted matte clay cigar barrel (isotropic fine clay micro-grain, ZERO wood-grain streaks!)
    clay_fine = gaussian_filter(rng.normal(0.0, 1.0, (h, w)).astype(np.float32), sigma=(3.0, 3.0))
    clay_fine = clay_fine / max(np.std(clay_fine), 1e-5)
    clay_soft = gaussian_filter(rng.normal(0.0, 1.0, (h, w)).astype(np.float32), sigma=(14.0, 14.0))
    clay_soft = clay_soft / max(np.std(clay_soft), 1e-5)
    grain = 0.55 * clay_fine + 0.45 * clay_soft
    tob = np.zeros((h, w, 3), dtype=np.float32)
    tob[:, :, 0] = 122.0 + 3.2 * grain
    tob[:, :, 1] = 80.0 + 2.4 * grain
    tob[:, :, 2] = 48.0 + 1.8 * grain

    # Gold band closer to mouth matching F1
    band_m = (v >= 0.56) & (v <= 0.72)
    border_m = ((v >= 0.56) & (v <= 0.575)) | ((v >= 0.705) & (v <= 0.72))
    tob[band_m] = np.array([224.0, 184.0, 62.0], dtype=np.float32)
    tob[border_m] = np.array([186.0, 142.0, 38.0], dtype=np.float32)

    # F1's rounded-rectangle GREY front label on gold band
    dv = (v - 0.64) / 0.064
    du = (u - 0.50) / 0.135
    r_lbl = (np.abs(dv) ** 4.0 + np.abs(du) ** 4.0) ** 0.25
    tob[r_lbl <= 1.0] = np.array([178.0, 176.0, 172.0], dtype=np.float32)
    tob[(r_lbl > 0.90) & (r_lbl <= 1.04)] = np.array([138.0, 136.0, 132.0], dtype=np.float32)

    # Darker charred charcoal-ash collar near burning tip (v < 0.17) matching F1's burnt cigar end
    ash_t = np.clip((0.17 - v) / 0.14, 0.0, 1.0)
    ash_noise = gaussian_filter(rng.normal(0.0, 1.0, (h, w)).astype(np.float32), sigma=1.6)
    ash_col = np.clip(52.0 + 24.0 * ash_noise, 18, 108)
    tob = tob * (1.0 - ash_t[:, :, None]) + ash_col[:, :, None] * ash_t[:, :, None]
    Image.fromarray(np.clip(tob, 0, 255).astype(np.uint8)).save(os.path.join(TEX_DIR, "sal_cigar_barrel.png"))

    # Dark charred charcoal-ash outer rim around high-contrast mottled red-orange glowing coals (like F1!)
    es = 512
    ey, ex = np.mgrid[0:es, 0:es]
    eu = (ex - es * 0.5) / (es * 0.5)
    ev = (ey - es * 0.5) / (es * 0.5)
    er = np.sqrt(eu * eu + ev * ev)
    coals_fine = gaussian_filter(rng.normal(0.0, 1.0, (es, es)).astype(np.float32), sigma=1.8)
    coals_med = gaussian_filter(rng.normal(0.0, 1.0, (es, es)).astype(np.float32), sigma=4.5)
    coals_char = gaussian_filter(rng.normal(0.0, 1.0, (es, es)).astype(np.float32), sigma=2.8)
    c_raw = (
        0.52 * (coals_fine / max(coals_fine.std(), 1e-5))
        + 0.36 * (coals_med / max(coals_med.std(), 1e-5))
    )
    # High-contrast glowing coal pockets separated by dark charred charcoal veins (less flat bright orange!)
    c_hot = np.clip((c_raw - 0.05) / 1.45, 0.0, 1.0)
    char_vein = np.clip(0.55 + 0.55 * (coals_char / max(coals_char.std(), 1e-5)), 0.0, 1.0)
    # Thick dark charred ash rim around outer circumference (er > 0.64)
    ash_rim = np.clip((er - 0.62) / 0.24, 0.0, 1.0)
    ash_rim = ash_rim * ash_rim * (3.0 - 2.0 * ash_rim)
    glow = np.clip((0.78 - er) / 0.22, 0.0, 1.0) * (0.28 + 0.72 * char_vein)

    rim_grain = np.clip(32.0 + 18.0 * (coals_fine / max(coals_fine.std(), 1e-5)), 14, 68)
    emb = np.zeros((es, es, 3), dtype=np.float32)
    emb[:, :, 0] = (22.0 + glow * (155.0 + 100.0 * (c_hot ** 0.9))) * (1.0 - ash_rim) + rim_grain * ash_rim
    emb[:, :, 1] = (14.0 + glow * (14.0 + 115.0 * (c_hot ** 1.9))) * (1.0 - ash_rim) + (rim_grain * 0.92) * ash_rim
    emb[:, :, 2] = (12.0 + glow * (2.0 + 26.0 * (c_hot ** 3.2))) * (1.0 - ash_rim) + (rim_grain * 0.88) * ash_rim
    Image.fromarray(np.clip(emb, 0, 255).astype(np.uint8)).save(os.path.join(TEX_DIR, "sal_cigar_ember.png"))

    # Dedicated emission map: ZERO emission on dark charred outer rim, vivid hot red-orange only on inner coals!
    emit = np.zeros((es, es, 3), dtype=np.float32)
    emit_w = glow * (1.0 - ash_rim) * np.clip((c_hot - 0.12) / 0.88, 0.0, 1.0)
    emit[:, :, 0] = emit_w * 255.0
    emit[:, :, 1] = emit_w * (18.0 + 135.0 * (c_hot ** 1.8))
    emit[:, :, 2] = emit_w * (2.0 + 24.0 * (c_hot ** 3.0))
    Image.fromarray(np.clip(emit, 0, 255).astype(np.uint8)).save(os.path.join(TEX_DIR, "sal_cigar_ember_emit.png"))


def main():
    verts = compute_head_verts()
    thickness, strand_disp = compute_hair_fields(verts)
    brow_thick, brow_strand = compute_brow_fields(verts)

    rel_p1s = np.load(os.path.join(MOGE_DIR, "p1_side_relief.npy"))
    ear_crop = rel_p1s[226:372, 174:246]
    e_lo, e_hi = np.percentile(ear_crop, [5, 95])
    ear_norm = gaussian_filter(np.clip((ear_crop - e_lo) / max(e_hi - e_lo, 1e-5), 0.0, 1.0), sigma=1.2)

    np.save(os.path.join(PREP_DIR, "head_verts.npy"), verts)
    np.save(os.path.join(PREP_DIR, "hair_thickness.npy"), thickness)
    np.save(os.path.join(PREP_DIR, "hair_strand.npy"), strand_disp)
    np.save(os.path.join(PREP_DIR, "brow_thickness.npy"), brow_thick)
    np.save(os.path.join(PREP_DIR, "brow_strand.npy"), brow_strand)
    np.save(os.path.join(PREP_DIR, "ear_relief.npy"), ear_norm.astype(np.float32))

    bake_multiview_skin_texture(verts)
    make_ear_texture()
    make_hair_texture()
    make_brow_texture()
    make_iris_texture()
    make_cigar_textures()
    print("PREPARE_ALT_HEAD DONE ->", PREP_DIR)


if __name__ == "__main__":
    main()
