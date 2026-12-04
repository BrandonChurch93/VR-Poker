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

    # Top crown height calibrated so P1 side dome reaches its true apex smoothly (ZERO flat plateau!)
    # AND front perspective crown matches F1's broad rounded dome (ZERO egg peak!)
    z_top_p1 = float(zs_p1[-1]) - 0.0003
    z_grid = np.linspace(-0.205, z_top_p1 + 0.0005, 520)

    # Smooth back profile cleanly with PCHIP + Gaussian (removes integer-pixel staircase banding!)
    # Extends smoothly down into sturdy anatomical nape & neck (NO flat cut plate under the jaw!)
    y_back = np.interp(z_grid, zs_p1, yb_p1)
    for i, z in enumerate(z_grid):
        if z < -0.068:
            t = np.clip((-0.068 - z) / 0.137, 0.0, 1.0)
            y_neck = 0.194 + 0.004 * math.exp(-0.5 * ((z - (-0.080)) / 0.013) ** 2) - 0.042 * (t ** 1.25)
            w_b = np.clip((-0.068 - z) / 0.016, 0.0, 1.0)
            w_b = w_b * w_b * (3.0 - 2.0 * w_b)
            y_back[i] = y_back[i] * (1.0 - w_b) + y_neck * w_b
    y_back = gaussian_filter(y_back, sigma=4.0)
    y_back_low = gaussian_filter(y_back, sigma=7.5)
    w_sm_b = np.clip((-0.050 - z_grid) / 0.022, 0.0, 1.0)
    w_sm_b = w_sm_b * w_sm_b * (3.0 - 2.0 * w_sm_b)
    y_back = y_back * (1.0 - w_sm_b) + y_back_low * w_sm_b

    # Front profile: exact smooth P1 from crown through forehead, brow arch, eye bridge, big round drooping nose ball (z >= -0.051),
    # then rest closed lips + fleshy double chin curving smoothly into a thick neck running down into the collar (NO flat cut plate!)
    y_front_exact = gaussian_filter(np.interp(z_grid, zs_p1, yf_p1), sigma=2.6)
    z_rest_ctrl = np.array(
        [-0.205, -0.184, -0.166, -0.150, -0.134, -0.118, -0.100, -0.088, -0.076, -0.066, -0.058, -0.052, -0.046]
    )
    # Full hefty double chin (z ~ -0.118..-0.156) sweeping smoothly back into sturdy throat/neck (ZERO horizontal pinch!)
    y_rest_ctrl = np.array(
        [+0.014, +0.001, -0.016, -0.0275, -0.0315, -0.0305, -0.0272, -0.0252, -0.0278, -0.0242, -0.0274, -0.0255, -0.0260]
    )
    y_front_rest = gaussian_filter(PchipInterpolator(z_rest_ctrl, y_rest_ctrl)(np.clip(z_grid, z_rest_ctrl[0], z_rest_ctrl[-1])), sigma=4.0)
    # Keep P1's full drooping lower nose ball curving smoothly (NO sharp horizontal underside shelf!) into upper lip
    w_rest = np.clip((-0.0505 - z_grid) / 0.0155, 0.0, 1.0)
    w_rest = w_rest * w_rest * (3.0 - 2.0 * w_rest)
    y_front = y_front_exact * (1.0 - w_rest) + y_front_rest * w_rest

    # Keep smooth natural P1 dome curvature all the way to the crown apex (ZERO inflection/nipple, ZERO flat plateau!)
    y_front = gaussian_filter(y_front, sigma=2.2)
    # Extra smooth circular rounding across the nose-ball-to-lip underside (z in [-0.062..-0.028]) -> plump drooping potato ball!
    y_front_nose_sm = gaussian_filter(y_front, sigma=4.2)
    w_nsm = np.exp(-0.5 * ((z_grid - (-0.0485)) / 0.0110) ** 2)
    y_front = y_front * (1.0 - 0.78 * w_nsm) + y_front_nose_sm * (0.78 * w_nsm)
    y_back = gaussian_filter(y_back, sigma=2.2)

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
            if 55 <= r <= 205:
                # Broaden upper forehead/crown dome toward F1's fuller round silhouette (less egg-shaped taper!)
                t_d = math.sin(math.pi * (r - 55.0) / 150.0)
                arr_hw[i] += 4.6 * (max(0.0, t_d) ** 0.78)
            if 168 <= r <= 315:
                t_h = math.sin(math.pi * (r - 168.0) / 147.0)
                arr_hw[i] -= 5.8 * max(0.0, t_h)
            if 285 <= r <= 455:
                t_e = (r - 285.0) / (455.0 - 285.0)
                target_cheek = 214.0 * (1.0 - t_e) + 225.0 * t_e + 3.0 * math.sin(math.pi * t_e)
                arr_hw[i] = min(arr_hw[i], target_cheek)
            if 470 < r <= 585:
                # Broad, heavy lower jaw & double chin matching F1's solid clay weight
                t_j = math.sin(math.pi * (r - 470.0) / 115.0)
                arr_hw[i] += 3.6 * max(0.0, t_j)
            if r > 585:
                # Prevent F1's jacket shoulders/collar below row 585 from flaring the neck!
                arr_hw[i] = min(arr_hw[i], jaw_cap + 2.5)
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
    z_clamped = np.clip(z_grid, z_f1_u[0], z_f1_u[-1])
    rxl_grid = PchipInterpolator(z_f1_u, rxl_f1[uniq])(z_clamped)
    rxr_grid = PchipInterpolator(z_f1_u, rxr_f1[uniq])(z_clamped)
    rxl_grid = np.maximum(0.001, rxl_grid)
    rxr_grid = np.maximum(0.001, rxr_grid)

    for rx_arr in (rxl_grid, rxr_grid):
        for i, z in enumerate(z_grid):
            if z < -0.138:
                # Smoothly curve from heavy double chin into sturdy cylindrical neck running down into collar (no front pinch!)
                t = np.clip((-0.138 - z) / 0.062, 0.0, 1.0)
                t = t * t * (3.0 - 2.0 * t)
                rx_arr[i] = rx_arr[i] * (1.0 - t) + 0.084 * t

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
        # Broad heavy lower jowl fullness below cheekbones (z < -0.030) matching F1's solid jaw weight
        t_jowl = np.clip((-0.030 - z) / 0.065, 0.0, 1.0)
        p_exp = 2.00 + 0.14 * t_jowl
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
        # Damp MoGe-2's forward brow-ridge overhang on outer brows so brow hugs the curved skull flush in side & ±50 deg!
        brow_shelf_m = (
            np.exp(-0.5 * ((np.abs(x_base) - 0.036) / 0.026) ** 2)
            * math.exp(-0.5 * ((z - 0.024) / 0.011) ** 2)
        )
        w_det = w_det * (1.0 - 0.90 * cig_dent_m) * (1.0 - 0.62 * brow_shelf_m)

        # Add crisp MoGe-2 local sculpture onto smooth anatomical hull (preserves 3D cranium & cheek curvature!)
        y_blended = y_base - 1.24 * det_val * w_det
        # Add smooth fleshy lower-lip/chin cushion below cigar so viewer-right chin is plump & convex like F1!
        cig_fill = (
            np.exp(-0.5 * ((x_base - 0.035) / 0.023) ** 2)
            * math.exp(-0.5 * ((z - (-0.103)) / 0.018) ** 2)
            * np.clip((ct - 0.40) / 0.35, 0.0, 1.0)
        )
        y_blended = y_blended - 0.0046 * cig_fill

        # Pin smooth P1 profile along midline:
        # 1) Big bulbous drooping rounded P1 potato nose ball + full rounded nostril wings + sharp alar/nasolabial creases
        if -0.068 <= z <= 0.024:
            nose_w = np.exp(-0.5 * (x_base / 0.022) ** 2) * np.clip((ct - 0.40) / 0.38, 0.0, 1.0)
            y_blended = y_blended * (1.0 - 0.96 * nose_w) + yf_p1_z[iz] * (0.96 * nose_w)
            # True drooping bulbous P1 nose silhouette: lock midline closely to P1's smooth round ball (NO beak, NO horizontal underside shelf!)
            # Gentle dorsal-to-lower-belly rounding at midline; wide potato fullness & nostril wings stay strictly lateral!
            ball_round = (
                math.exp(-0.5 * ((z - (-0.0300)) / 0.0110) ** 2) * 0.0018
                + math.exp(-0.5 * ((z - (-0.0470)) / 0.0075) ** 2) * 0.0024
            ) * np.exp(-0.5 * (x_base / 0.0175) ** 2)
            # Strictly lateral bulbous fullness (gated off midline so side silhouette stays pure P1 drooping ball!)
            lat_only = np.clip((np.abs(x_base) - 0.005) / 0.009, 0.0, 1.0)
            lat_only = lat_only * lat_only * (3.0 - 2.0 * lat_only)
            ball_lat = (
                math.exp(-0.5 * ((z - (-0.0385)) / 0.0145) ** 2)
                * np.exp(-0.5 * ((np.abs(x_base) - 0.0155) / 0.0115) ** 2)
                * 0.0064 * lat_only
            )
            bridge_fill = math.exp(-0.5 * ((z - (-0.012)) / 0.0115) ** 2) * np.exp(-0.5 * (x_base / 0.0160) ** 2) * 0.0018
            ala_z = math.exp(-0.5 * ((z - (-0.0435)) / 0.0095) ** 2)
            ala_x = np.exp(-0.5 * ((np.abs(x_base) - 0.0215) / 0.0092) ** 2) * 0.0062 * lat_only
            # Crisp nostril alar crease tucking neatly behind the alar wing
            ala_crease = (
                math.exp(-0.5 * ((z - (-0.0415)) / 0.0075) ** 2)
                * np.exp(-0.5 * ((np.abs(x_base) - 0.0285) / 0.0036) ** 2)
                * 0.0028
            )
            # Crisp nasolabial fold sweeping down from alar wing toward mouth corners
            nl_x_center = 0.0295 + 0.42 * max(0.0, -0.040 - z)
            nl_crease = (
                math.exp(-0.5 * ((z - (-0.056)) / 0.016) ** 2)
                * np.exp(-0.5 * ((np.abs(x_base) - nl_x_center) / 0.0034) ** 2)
                * 0.0022
            )
            n_front = np.clip((ct - 0.42) / 0.36, 0.0, 1.0)
            y_blended = y_blended - (ball_round + ball_lat + bridge_fill + ala_z * ala_x) * n_front + (ala_crease + nl_crease) * n_front

        # 2) Subtle flush brow contour (ZERO protruding shelf!) + side-visible crow's-feet & cheek-fold modeling
        if -0.085 <= z <= 0.018:
            # P1's lateral radiating crow's-feet wrinkles visible in side & 3/4 views
            lat_x = np.exp(-0.5 * ((np.abs(x_base) - 0.058) / 0.015) ** 2) * np.clip((ct - 0.04) / 0.34, 0.0, 1.0)
            cf1 = math.exp(-0.5 * ((z - (+0.005)) / 0.0022) ** 2)
            cf2 = math.exp(-0.5 * ((z - (-0.002)) / 0.0022) ** 2)
            cf3 = math.exp(-0.5 * ((z - (-0.009)) / 0.0024) ** 2)
            y_blended = y_blended + 0.0022 * (cf1 + cf2 + cf3) * lat_x
            # Subtle 3D side-visible malar cheek swell & diagonal cheek/jowl fold matching P1's side cheek anatomy
            side_m = np.exp(-0.5 * ((np.abs(x_base) - 0.068) / 0.018) ** 2) * np.clip((ct - 0.02) / 0.30, 0.0, 1.0)
            malar_swell = math.exp(-0.5 * ((z - (-0.026)) / 0.016) ** 2)
            cheek_fold = math.exp(-0.5 * ((z - (-0.056)) / 0.0075) ** 2)
            y_blended = y_blended + (-0.0026 * malar_swell + 0.0018 * cheek_fold) * side_m

        # 3) Hefty rounded P1 double chin sweeping smoothly into neck (C2-smooth ramp below nose underside — ZERO knife-edge cliff!)
        if -0.175 <= z <= -0.056:
            z_chin_ramp = np.clip((-0.056 - z) / 0.020, 0.0, 1.0)
            z_chin_ramp = z_chin_ramp * z_chin_ramp * (3.0 - 2.0 * z_chin_ramp)
            chin_w = np.exp(-0.5 * (x_base / 0.034) ** 2) * np.clip((ct - 0.45) / 0.35, 0.0, 1.0) * z_chin_ramp
            y_blended = y_blended * (1.0 - 0.76 * chin_w) + yf_p1_z[iz] * (0.76 * chin_w)
            # Broad rounded double-chin mass sweeping naturally downward into the neck (NO pinch crease!)
            dc_roll = math.exp(-0.5 * ((z - (-0.136)) / 0.0185) ** 2) * np.exp(-0.5 * (x_base / 0.052) ** 2)
            dc_m = np.clip((ct - 0.30) / 0.42, 0.0, 1.0)
            y_blended = y_blended - 0.0052 * dc_roll * dc_m

        # 4) Sculpt wide, heavy-hooded F1 EYELIDS with 100% C2-smooth vertical transition (ZERO nose-bridge seam!)
        # Eyeball center sits at y = +0.0130, front at y = -0.0087; lids overhang cleanly without over-recessing side!
        for ex in (-0.036, +0.036):
            sgn = 1.0 if ex > 0 else -1.0
            dx = x_base - ex
            dz = (z - (-0.0004)) + 0.062 * (dx * sgn)
            # C2-smooth upper/lower transition in dz -> COMPLETELY ELIMINATES the horizontal seam across nose bridge!
            t_up = 0.5 * (1.0 + np.tanh(dz / 0.0024))
            rx_open = 0.0168
            rz_open = 0.0049 * (1.0 - t_up) + 0.0046 * t_up
            p_eye = 2.0 + 0.45 * t_up
            r_norm = (np.abs(dx / rx_open) ** p_eye + np.abs(dz / rz_open) ** p_eye) ** (1.0 / p_eye)
            front_m = np.clip((ct - 0.42) / 0.32, 0.0, 1.0)
            # Taper lid push cleanly to zero across the nose bridge (|x| < 0.015) so nose bridge stays 100% smooth!
            nose_clear = np.clip((np.abs(x_base) - 0.014) / 0.010, 0.0, 1.0)
            nose_clear = nose_clear * nose_clear * (3.0 - 2.0 * nose_clear)

            in_open = np.clip((1.02 - r_norm) / 0.24, 0.0, 1.0) * front_m
            in_open = in_open * in_open * (3.0 - 2.0 * in_open)
            y_recess = 0.0132 + 0.0023 * np.clip((ct - 0.72) / 0.22, 0.0, 1.0)
            y_blended = y_blended * (1.0 - in_open) + np.maximum(y_blended, y_recess) * in_open

            # Thick overhanging upper lid hood + crisp supratarsal fold + puffy under-eye bag & infraorbital crease!
            rim_band = np.exp(-0.5 * ((r_norm - 1.24) / 0.38) ** 2) * front_m * nose_clear
            lid_push = -0.0080 * (1.0 - t_up) + (-0.0138) * t_up
            y_blended = y_blended + lid_push * rim_band

            # Crisp upper-eyelid supratarsal fold crease tucked above upper lid hood
            up_crease = (
                np.exp(-0.5 * ((dx / 0.0195) ** 2))
                * np.exp(-0.5 * (((dz - 0.0086) / 0.0018) ** 2))
                * front_m * nose_clear
            )
            # Puffy F1 lower under-eye bag roll + crisp infraorbital bag crease right underneath!
            bag_roll = (
                np.exp(-0.5 * ((dx / 0.0205) ** 2))
                * np.exp(-0.5 * (((dz + 0.0112) / 0.0038) ** 2))
                * front_m * nose_clear
            )
            bag_crease = (
                np.exp(-0.5 * ((dx / 0.0215) ** 2))
                * np.exp(-0.5 * (((dz + 0.0172) / 0.0022) ** 2))
                * front_m * nose_clear
            )
            y_blended = y_blended + (0.0028 * up_crease - 0.0040 * bag_roll + 0.0028 * bag_crease)

        # 5) Crisp rolled lips + dark mouth crease + tight lip-wrapped viewer-right cigar pinch (~8% slimmer cigar!)
        if -0.098 <= z <= -0.046:
            front_m = np.clip((ct - 0.45) / 0.35, 0.0, 1.0)
            # Closed mouth horizontal crease on viewer-left & center (x in [-0.036, +0.022]), aligned to F1 lip slit
            mx_t = np.clip((x_base + 0.036) / 0.008, 0.0, 1.0) * np.clip((0.023 - x_base) / 0.008, 0.0, 1.0)
            z_lip_seam = -0.0690 - 0.0020 * ((x_base + 0.004) / 0.030) ** 2
            seam_d = np.exp(-0.5 * ((z - z_lip_seam) / 0.0014) ** 2)
            # Crisply rolled upper & lower lips framing the closed mouth crease (matches F1's sculpted clay lips!)
            upper_lip_roll = np.exp(-0.5 * ((z - (z_lip_seam + 0.0046)) / 0.0032) ** 2)
            lower_lip_roll = np.exp(-0.5 * ((z - (z_lip_seam - 0.0052)) / 0.0038) ** 2)
            y_blended = y_blended + (0.0064 * seam_d - 0.0028 * upper_lip_roll - 0.0034 * lower_lip_roll) * mx_t * front_m

            # Tight C2 organic mouth-corner recess snugly gripping the ~8% slimmer cigar barrel
            cx_cav, cz_cav = +0.0258, -0.0668
            r_cav = np.sqrt(((x_base - cx_cav) / 0.0130) ** 2 + ((z - cz_cav) / 0.0075) ** 2)
            in_cav = np.clip((1.12 - r_cav) / 0.54, 0.0, 1.0) * front_m
            in_cav = in_cav * in_cav * (3.0 - 2.0 * in_cav)
            y_blended = y_blended * (1.0 - in_cav) + np.maximum(y_blended, +0.0042) * in_cav

            # Crisp lip pinch hugging top & bottom of cigar entry tightly
            t_low_lip = 0.5 * (1.0 + np.tanh((cz_cav - z) / 0.0028))
            lip_wrap = np.exp(-0.5 * ((r_cav - 1.18) / 0.30) ** 2) * front_m
            lip_wrap_push = -0.0048 * (1.0 - t_low_lip) + (-0.0074) * t_low_lip
            y_blended = y_blended + lip_wrap_push * lip_wrap

        # 6) Subtle sculpted nape roll fold at back
        if -0.105 <= z <= -0.055:
            back_m = np.clip((-ct - 0.30) / 0.50, 0.0, 1.0)
            nape_bump = 0.0035 * math.exp(-0.5 * ((z - (-0.076)) / 0.012) ** 2)
            nape_crease = -0.0025 * math.exp(-0.5 * ((z - (-0.058)) / 0.006) ** 2)
            y_blended = y_blended + (nape_bump + nape_crease) * back_m

        # 7) Lateral 3D P1 fleshy sagging jowl, curved submental fold & cheek-to-ear depth (strictly side-face X!)
        x_sculpted = x_base.copy()
        if -0.175 <= z <= -0.015:
            # Gated cleanly to the lateral cheek/jaw between chin and ear so front silhouette & ear stay untouched!
            lat_gate = (
                np.clip((np.abs(thetas) - 0.72) / 0.34, 0.0, 1.0)
                * np.clip((2.28 - np.abs(thetas)) / 0.34, 0.0, 1.0)
                * np.clip((y_base - (-0.015)) / 0.025, 0.0, 1.0)
                * np.clip((0.118 - y_base) / 0.026, 0.0, 1.0)
            )
            sgn_x = np.sign(x_base)
            # Hefty sagging jowl bulge sweeping diagonally down-and-forward from below ear toward chin
            z_jowl_c = -0.098 + 0.24 * (y_base - 0.020)
            jowl_bulge = np.exp(-0.5 * ((z - z_jowl_c) / 0.021) ** 2)
            # Soft curved submental / under-jaw fold separating heavy jowl from rounded double-chin/neck roll
            z_fold_c = -0.130 + 0.26 * (y_base - 0.020)
            subm_fold = np.exp(-0.5 * ((z - z_fold_c) / 0.0105) ** 2)
            # Rounded fleshy lower double-chin/neck roll directly underneath the curved submental fold
            z_neck_c = -0.152 + 0.22 * (y_base - 0.020)
            neck_roll = np.exp(-0.5 * ((z - z_neck_c) / 0.015) ** 2)
            # Subtle cheek-to-ear hollow just in front of the ear under the cheekbone (gives P1's sculpted clay depth!)
            ear_hollow = (
                np.exp(-0.5 * ((y_base - 0.062) / 0.026) ** 2)
                * math.exp(-0.5 * ((z - (-0.052)) / 0.022) ** 2)
            )
            x_sculpted = x_base + sgn_x * (0.0058 * jowl_bulge - 0.0052 * subm_fold + 0.0034 * neck_roll - 0.0038 * ear_hollow) * lat_gate

        verts[iz, :, 0] = x_sculpted
        verts[iz, :, 1] = y_blended
        verts[iz, :, 2] = z

    verts[:, :, 0] = gaussian_filter(verts[:, :, 0], sigma=(0.8, 0.9), mode=("nearest", "wrap"))
    verts[:, :, 1] = gaussian_filter(verts[:, :, 1], sigma=(0.8, 0.9), mode=("nearest", "wrap"))

    # Strong vertical+tangential smoothing on side cheeks, mid-forehead, and lower jowl-to-neck transition!
    # Taper smoothing to zero over top 20 mm crown cap so our exact elliptical dome never shrinks or flattens!
    side_m = np.clip((np.abs(thetas)[None, :] - 0.66) / 0.38, 0.0, 1.0)
    side_m = side_m * side_m * (3.0 - 2.0 * side_m)
    cap_keep = np.clip((z_top_p1 - 0.016 - z_vals)[:, None] / 0.018, 0.0, 1.0)
    dome_m = np.clip((z_vals[:, None] - 0.036) / 0.028, 0.0, 1.0) * cap_keep
    low_m = np.clip((-0.105 - z_vals)[:, None] / 0.032, 0.0, 1.0)
    w_sm_extra = np.clip(0.86 * side_m * cap_keep + 0.65 * dome_m + 0.80 * low_m, 0.0, 0.92)
    for c in range(2):
        sm_c = gaussian_filter(verts[:, :, c], sigma=(4.5, 2.5), mode=("nearest", "wrap"))
        verts[:, :, c] = verts[:, :, c] * (1.0 - w_sm_extra) + sm_c * w_sm_extra

    # Re-pin exact P1 forehead/bridge & chin midline lightly after smoothing, leaving the sculpted nose ball intact!
    for iz in range(n_z):
        z = z_vals[iz]
        ct = np.cos(thetas)
        x_row = verts[iz, :, 0]
        if -0.008 <= z <= 0.088:
            nw = np.exp(-0.5 * (x_row / 0.013) ** 2) * np.clip((ct - 0.65) / 0.30, 0.0, 1.0)
            verts[iz, :, 1] = verts[iz, :, 1] * (1.0 - 0.85 * nw) + yf_p1_z[iz] * (0.85 * nw)
        elif -0.145 <= z < -0.056:
            cw = np.exp(-0.5 * (x_row / 0.022) ** 2) * np.clip((ct - 0.65) / 0.30, 0.0, 1.0)
            verts[iz, :, 1] = verts[iz, :, 1] * (1.0 - 0.68 * cw) + yf_p1_z[iz] * (0.68 * cw)

    # Re-enforce SMOOTH C2 hooded eye opening recess (NO hard boolean step -> silky smooth lid margin!)
    for ex in (-0.036, +0.036):
        sgn = 1.0 if ex > 0 else -1.0
        dx = verts[:, :, 0] - ex
        dz = (verts[:, :, 2] - (-0.0004)) + 0.062 * (dx * sgn)
        t_up = 0.5 * (1.0 + np.tanh(dz / 0.0022))
        rz_open = 0.0046 * (1.0 - t_up) + 0.0042 * t_up
        p_eye = 2.0 + 0.45 * t_up
        r_norm = (np.abs(dx / 0.0165) ** p_eye + np.abs(dz / rz_open) ** p_eye) ** (1.0 / p_eye)
        in_open = np.clip((1.05 - r_norm) / 0.30, 0.0, 1.0) * (verts[:, :, 1] < 0.015)
        in_open = in_open * in_open * (3.0 - 2.0 * in_open)
        verts[:, :, 1] = verts[:, :, 1] * (1.0 - in_open) + np.maximum(verts[:, :, 1], +0.0135) * in_open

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

    # Exact P1 side panel arched upper hairline (px -> py_top) measured directly from P1 600x600!
    px_ctrl = np.array([50.0, 80.0, 105.0, 130.0, 160.0, 195.0, 222.0, 255.0, 285.0, 312.0, 335.0])
    py_top_ctrl = np.array([230.0, 206.0, 178.0, 158.0, 142.0, 133.0, 132.0, 142.0, 158.0, 176.0, 208.0])

    # Exact P1 front temple/sideburn hairline (py -> px_front), pushed forward at upper temples for plush F1 side hair
    py_f_ctrl = np.array([130.0, 160.0, 185.0, 215.0, 245.0, 275.0, 298.0])
    px_f_ctrl = np.array([274.0, 320.0, 336.0, 330.0, 312.0, 288.0, 264.0])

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

            # Lower hairline: sideburn ends cleanly at py=288 in front of ear, nape at py=364 behind ear
            t_behind = np.clip((245.0 - px) / 55.0, 0.0, 1.0)
            py_bot = 288.0 * (1.0 - t_behind) + 364.0 * t_behind

            # Front temple/sideburn edge (px <= px_front(py))
            px_front = float(np.interp(py, py_f_ctrl, px_f_ctrl))

            # Organic ear exclusion ellipse (centered inside P1 ear box [174, 226, 246, 372])
            de_x = (px - 212.0) / 34.0
            de_y = (py - 298.0) / 68.0
            r_ear = math.sqrt(de_x * de_x + de_y * de_y)
            w_not_ear = np.clip((r_ear - 0.86) / 0.24, 0.0, 1.0)

            # Smooth weights in P1 panel pixels
            w_top = np.clip((py - py_top) / 22.0, 0.0, 1.0)
            w_bot = np.clip((py_bot - py) / 20.0, 0.0, 1.0)
            w_front = np.clip((px_front - px) / 22.0, 0.0, 1.0)
            w = w_top * w_bot * w_front * w_not_ear
            w = w * w * (3.0 - 2.0 * w)
            if w <= 0.002:
                continue

            # Fuller plush 3D hair volume matching F1's lush front-visible temple tufts & P1's arched parietal mass
            tuft_boost = 0.0046 * math.exp(-0.5 * ((abs_th - 1.30) / 0.38) ** 2) * np.clip((z + 0.015) / 0.028, 0.0, 1.0)
            thick = (0.0050 + tuft_boost) * (w ** 0.78)

            # Smooth swept P1 hair strands flowing parallel to P1's arched hairline (ZERO V-shaped chevron!)
            w_back_flow = np.clip((abs_th - 2.30) / 0.55, 0.0, 1.0)
            # Distance from the smooth arched upper hairline py_top -> strands sweep smoothly back & down over the ear!
            d_arch = py - py_top + 0.14 * (250.0 - px)
            phase_side = d_arch * 0.48 + 1.6 * math.sin(px * 0.028)
            phase_back = x * 520.0 + 1.2 * math.sin(z * 30.0)
            s_side = 0.56 * math.sin(phase_side) + 0.32 * math.sin(phase_side * 1.85 + 0.7) + 0.14 * math.sin(phase_side * 3.1)
            s_back = 0.56 * math.sin(phase_back) + 0.32 * math.sin(phase_back * 1.85 + 0.5)
            strand = (s_side * (1.0 - w_back_flow) + s_back * w_back_flow) * 0.00145 * w

            thickness[iz, it] = thick
            strand_disp[iz, it] = strand

    thickness = gaussian_filter(thickness, sigma=(1.6, 1.6), mode=("nearest", "wrap"))
    return thickness, strand_disp


def make_hair_texture():
    """Bake 1024x1024 warm medium-dark chestnut-brown combed-strand hair texture matching P1/F1."""
    w, h = 1024, 1024
    vv, uu = np.mgrid[0:h, 0:w]
    v = vv / float(h)

    rng = np.random.default_rng(19)
    fine = gaussian_filter(rng.normal(0.0, 1.0, (h, w)).astype(np.float32), sigma=(1.1, 18.0))
    fine = fine / max(np.std(fine), 1e-5)
    med = gaussian_filter(rng.normal(0.0, 1.0, (h, w)).astype(np.float32), sigma=(2.6, 32.0))
    med = med / max(np.std(med), 1e-5)

    # Warm medium-brown swept hair matching P1's actual sunlit chestnut waves (rich dark grooves + warm strand sheen)
    vert_grad = 0.86 + 0.24 * np.clip((v - 0.32) / 0.35, 0.0, 1.0)
    val = np.clip(0.50 + 0.32 * fine + 0.18 * med, 0.0, 1.0)

    rgb = np.zeros((h, w, 3), dtype=np.float32)
    rgb[:, :, 0] = (74.0 + 74.0 * val) * vert_grad
    rgb[:, :, 1] = (54.0 + 58.0 * val) * vert_grad
    rgb[:, :, 2] = (44.0 + 48.0 * val) * vert_grad

    Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8)).save(os.path.join(TEX_DIR, "sal_hair.png"))


def compute_brow_fields(head_verts):
    """Crisp sculpted 3D combed eyebrows fitted parametrically to F1's exact arched brow curves (ZERO eyelid shadow leak!)."""
    n_z, n_t, _ = head_verts.shape
    thetas = np.linspace(-np.pi, np.pi, n_t, endpoint=False)
    ct = np.cos(thetas)[None, :]
    wx, wy, wz = head_verts[:, :, 0], head_verts[:, :, 1], head_verts[:, :, 2]
    u_f1, v_f1 = world_to_f1_px(wx, wy, wz)

    w_brow = np.zeros((n_z, n_t), dtype=np.float64)
    # Viewer-left brow: u in [164..312], compact thick arched F1 clay brow hugging the curved brow bone flush!
    t_l = (u_f1 - 164.0) / (312.0 - 164.0)
    in_l = (t_l > 0.0) & (t_l < 1.0)
    tl_c = np.clip(t_l, 0.0, 1.0)
    vc_l = 238.0 - 24.5 * np.sin(np.pi * (tl_c ** 0.78)) + 13.5 * ((1.0 - tl_c) ** 1.8)
    hh_l = 16.0 * (np.sin(np.pi * tl_c) ** 0.54) + 1.8
    # Full rounded medial head & cleanly tapered outer tail right past the outer eye corner (NO long flat temple ribbon!)
    tip_l = np.clip(tl_c / 0.16, 0.0, 1.0) * np.clip((1.0 - tl_c) / 0.10, 0.0, 1.0)
    dv_l = np.abs(v_f1 - vc_l) / np.maximum(hh_l, 1.0)
    wl = np.where(in_l, np.clip((1.0 - dv_l) / 0.42, 0.0, 1.0) * tip_l, 0.0)

    # Viewer-right brow: u in [382..530], compact thick arched F1 clay brow hugging the curved brow bone flush!
    t_r = (u_f1 - 382.0) / (530.0 - 382.0)
    in_r = (t_r > 0.0) & (t_r < 1.0)
    tr_c = np.clip(t_r, 0.0, 1.0)
    vc_r = 236.0 - 24.0 * np.sin(np.pi * ((1.0 - tr_c) ** 0.78)) + 13.5 * (tr_c ** 1.8)
    hh_r = 15.8 * (np.sin(np.pi * tr_c) ** 0.54) + 1.8
    tip_r = np.clip(tr_c / 0.10, 0.0, 1.0) * np.clip((1.0 - tr_c) / 0.16, 0.0, 1.0)
    dv_r = np.abs(v_f1 - vc_r) / np.maximum(hh_r, 1.0)
    wr = np.where(in_r, np.clip((1.0 - dv_r) / 0.42, 0.0, 1.0) * tip_r, 0.0)

    w_brow = np.maximum(wl, wr)
    w_brow = w_brow * w_brow * (3.0 - 2.0 * w_brow)
    w_brow *= np.clip((ct - 0.44) / 0.32, 0.0, 1.0)

    # Ultra-flush sculpted 3D clay brow (~0.85 mm max thickness, seated -0.50 mm into skin -> ~0.35 mm flush ridge!)
    # Hugs the curved skull/brow bone tightly with ZERO jutting awning/shelf in side profile or ±50 deg turns!
    brow_thick = 0.00085 * (w_brow ** 0.90)
    # Crisp diagonal combed ridges sweeping up-and-outward (matching F1's diagonal combed brows)
    diag = np.abs(wx) * 560.0 - wz * 360.0
    grooves = 0.62 * np.sin(diag) + 0.30 * np.sin(diag * 2.0 + 0.6)
    brow_strand = grooves * 0.00020 * w_brow
    brow_thick = gaussian_filter(brow_thick, sigma=(1.0, 1.0), mode=("nearest", "wrap"))
    return brow_thick, brow_strand


def make_brow_texture():
    """Bake 512x512 warm medium-taupe combed eyebrow texture matching F1/P1's soft sculpted brows."""
    sz = 512
    vv, uu = np.mgrid[0:sz, 0:sz]
    u = uu / float(sz)
    v = vv / float(sz)
    # Diagonal combed hair ridges matching the 3D groove phase
    diag = (u * 28.0 - v * 18.0) * 2.0 * math.pi
    rng = np.random.default_rng(77)
    fine = gaussian_filter(rng.normal(0.0, 1.0, (sz, sz)).astype(np.float32), sigma=(1.2, 6.0))
    fine = fine / max(np.std(fine), 1e-5)
    ridge = 0.5 + 0.36 * np.sin(diag) + 0.14 * np.sin(diag * 2.0 + 0.5) + 0.10 * fine
    ridge = np.clip(ridge, 0.0, 1.0)
    # Warm medium chestnut-taupe matching F1/P1's soft combed brows (never a harsh black shelf on side!)
    rgb = np.zeros((sz, sz, 3), dtype=np.float32)
    rgb[:, :, 0] = 78.0 + 78.0 * ridge
    rgb[:, :, 1] = 56.0 + 62.0 * ridge
    rgb[:, :, 2] = 46.0 + 50.0 * ridge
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

    dome_rgb = np.array([232.0, 184.0, 158.0], dtype=np.float32)
    cheek_rgb = np.array([224.0, 166.0, 138.0], dtype=np.float32)
    neck_rgb = np.array([210.0, 154.0, 128.0], dtype=np.float32)

    t_mid = np.clip((0.03 - wz) / 0.11, 0.0, 1.0)[:, :, None]
    t_low = np.clip((-0.09 - wz) / 0.08, 0.0, 1.0)[:, :, None]
    skin_base = dome_rgb * (1.0 - t_mid) + cheek_rgb * t_mid
    skin_base = skin_base * (1.0 - t_low) + neck_rgb * t_low
    skin_base = np.clip(skin_base + 1.4 * pore[:, :, None], 0, 255)

    # Sample F1 clean on front face only where surface faces forward (-ny > 0.52) so front paint NEVER smears
    # horizontally onto the side eye, brow, or temple in P1 side & ±50 deg views!
    u_f1, v_f1 = world_to_f1_px(wx, wy, wz)
    u_f1_c = np.clip(u_f1, 165.0, 525.0)
    v_f1_c = np.clip(v_f1, 52.0, 622.0)
    c_f1 = np.stack([map_coordinates(f1_delit[:, :, c], [v_f1_c, u_f1_c], order=1) for c in range(3)], axis=-1)

    m_u = np.clip((175.0 - np.abs(u_f1 - 344.0)) / 42.0, 0.0, 1.0)
    m_v_top = np.clip((v_f1 - 52.0) / 32.0, 0.0, 1.0)
    m_v_bot = np.clip((615.0 - v_f1) / 38.0, 0.0, 1.0)
    m_front = np.clip((-ny - 0.52) / 0.32, 0.0, 1.0)
    w_f1 = gaussian_filter(m_u * m_v_top * m_v_bot * m_front, sigma=5.5)

    tex = skin_base * (1.0 - w_f1[:, :, None]) + c_f1 * w_f1[:, :, None]

    # Paint clean P1 lateral-eye crow's-feet wrinkles & subtle under-eye/submental fold creases on the side face
    side_face_m = np.clip((np.abs(wx) - 0.044) / 0.014, 0.0, 1.0) * np.clip((0.082 - np.abs(wx)) / 0.014, 0.0, 1.0)
    side_face_m *= np.clip((0.032 - wy) / 0.024, 0.0, 1.0) * np.clip((wy - (-0.018)) / 0.018, 0.0, 1.0)
    # 3 gentle radiating crow's-feet creases fanning back from the outer canthus (matching P1!)
    d_canth_y = np.maximum(0.0, wy - (-0.002))
    cf_a = np.exp(-0.5 * ((wz - (0.003 + 0.14 * d_canth_y)) / 0.0014) ** 2)
    cf_b = np.exp(-0.5 * ((wz - (-0.003 - 0.04 * d_canth_y)) / 0.0014) ** 2)
    cf_c = np.exp(-0.5 * ((wz - (-0.009 - 0.18 * d_canth_y)) / 0.0015) ** 2)
    cf_w = np.clip((cf_a + cf_b + cf_c) * side_face_m, 0.0, 1.0)
    crease_col = np.array([150.0, 96.0, 78.0], dtype=np.float32)
    tex = tex * (1.0 - 0.46 * cf_w[:, :, None]) + crease_col[None, None, :] * (0.46 * cf_w[:, :, None])

    # Warm curved P1 submental/under-jaw fold & cheek-to-ear hollow shading (strictly lateral so front jaw stays smooth!)
    z_fold_tex = -0.130 + 0.26 * (wy - 0.020)
    subm_w = (
        np.exp(-0.5 * ((wz - z_fold_tex) / 0.0095) ** 2)
        * np.clip((0.112 - wy) / 0.032, 0.0, 1.0)
        * np.clip((wy - (-0.015)) / 0.028, 0.0, 1.0)
        * np.clip((np.abs(wx) - 0.042) / 0.024, 0.0, 1.0)
    )
    tex = tex * (1.0 - 0.24 * subm_w[:, :, None]) + crease_col[None, None, :] * (0.24 * subm_w[:, :, None])

    # Warm rosy clay depth in the cheek-to-ear hollow & under-jowl transition visible in P1 side profile
    ear_depth_w = (
        np.exp(-0.5 * ((wy - 0.062) / 0.030) ** 2)
        * np.exp(-0.5 * ((wz - (-0.056)) / 0.028) ** 2)
        * np.clip((np.abs(wx) - 0.052) / 0.022, 0.0, 1.0)
    )
    depth_col = np.array([178.0, 122.0, 100.0], dtype=np.float32)
    tex = tex * (1.0 - 0.18 * ear_depth_w[:, :, None]) + depth_col[None, None, :] * (0.18 * ear_depth_w[:, :, None])

    # Subtle warm rosy cheek blush on mid-cheeks matching F1's warm sculpted clay shading
    cheek_blush = (
        np.exp(-0.5 * ((np.abs(wx) - 0.052) / 0.030) ** 2)
        * np.exp(-0.5 * ((wz - (-0.036)) / 0.030) ** 2)
        * np.clip((-ny - 0.20) / 0.45, 0.0, 1.0)
    )
    blush_delta = np.array([+6.5, -1.5, -3.5], dtype=np.float32)
    tex = np.clip(tex + cheek_blush[:, :, None] * blush_delta[None, None, :], 0, 255)

    # Replace ALL F1 eye-interior pixels on the head mesh with clean warm rosy eyelid skin
    # and add subtle warm orbital hood/crease shading visible from both front & side (P1)!
    for ex in (-0.036, +0.036):
        sgn = 1.0 if ex > 0 else -1.0
        dx = wx - ex
        dz = (wz - (-0.0004)) + 0.062 * (dx * sgn)
        r_e = np.sqrt((dx / 0.0195) ** 2 + (dz / 0.0090) ** 2)
        in_e = np.clip((1.06 - r_e) / 0.26, 0.0, 1.0) * np.clip((-ny - 0.15) / 0.35, 0.0, 1.0)
        in_e = in_e * in_e * (3.0 - 2.0 * in_e)
        lid_skin = np.array([204.0, 152.0, 128.0], dtype=np.float32)
        tex = tex * (1.0 - in_e[:, :, None]) + lid_skin[None, None, :] * in_e[:, :, None]

        # Subtle warm upper-eyelid hood crease & lower orbital bag crease shading (reads cleanly in front, side & 3/4!)
        r_hood = np.sqrt((dx / 0.0215) ** 2 + ((dz - 0.0080) / 0.0022) ** 2)
        in_hood = np.clip((1.0 - r_hood) / 0.45, 0.0, 1.0) * np.clip((-ny - 0.10) / 0.35, 0.0, 1.0)
        hood_col = np.array([148.0, 96.0, 78.0], dtype=np.float32)
        tex = tex * (1.0 - 0.38 * in_hood[:, :, None]) + hood_col[None, None, :] * (0.38 * in_hood[:, :, None])

        r_bag = np.sqrt((dx / 0.0220) ** 2 + ((dz + 0.0170) / 0.0024) ** 2)
        in_bag = np.clip((1.0 - r_bag) / 0.48, 0.0, 1.0) * np.clip((-ny - 0.25) / 0.35, 0.0, 1.0)
        tex = tex * (1.0 - 0.30 * in_bag[:, :, None]) + hood_col[None, None, :] * (0.30 * in_bag[:, :, None])

        # Subtle dark lashline along upper eyelid margin (gives crisp F1 & P1 hooded eye definition)
        r_lash = np.sqrt((dx / 0.0172) ** 2 + ((dz - 0.0038) / 0.0014) ** 2)
        in_lash = np.clip((1.0 - r_lash) / 0.38, 0.0, 1.0) * np.clip((dz - 0.0012) / 0.0018, 0.0, 1.0) * np.clip((-ny - 0.18) / 0.32, 0.0, 1.0)
        lash_col = np.array([64.0, 42.0, 36.0], dtype=np.float32)
        tex = tex * (1.0 - 0.66 * in_lash[:, :, None]) + lash_col[None, None, :] * (0.66 * in_lash[:, :, None])

    # Subtle warm clay crease shading along nostril alar grooves & nasolabial folds (crisp F1 nose-cheek contact!)
    front_ao = np.clip((-ny - 0.35) / 0.35, 0.0, 1.0)
    ala_ao = (
        np.exp(-0.5 * ((wz - (-0.0425)) / 0.0068) ** 2)
        * np.exp(-0.5 * ((np.abs(wx) - 0.0280) / 0.0032) ** 2)
        * front_ao
    )
    nl_xc = 0.0295 + 0.42 * np.maximum(0.0, -0.040 - wz)
    nl_ao = (
        np.exp(-0.5 * ((wz - (-0.056)) / 0.015) ** 2)
        * np.exp(-0.5 * ((np.abs(wx) - nl_xc) / 0.0032) ** 2)
        * front_ao
    )
    fold_ao = np.clip(0.32 * ala_ao + 0.24 * nl_ao, 0.0, 0.42)
    tex = tex * (1.0 - fold_ao[:, :, None]) + crease_col[None, None, :] * fold_ao[:, :, None]

    # Tightly shade the crisp lip pinch & recessed viewer-right mouth corner cavity gripping the ~8% slimmer cigar
    r_cav = np.sqrt(((wx - 0.0258) / 0.0124) ** 2 + ((wz - (-0.0668)) / 0.0070) ** 2)
    in_cav = np.clip((1.04 - r_cav) / 0.42, 0.0, 1.0) * np.clip((-ny - 0.28) / 0.36, 0.0, 1.0)
    in_cav = in_cav * in_cav * (3.0 - 2.0 * in_cav)
    cav_col = np.array([26.0, 14.0, 12.0], dtype=np.float32)
    tex = tex * (1.0 - 0.92 * in_cav[:, :, None]) + cav_col[None, None, :] * (0.92 * in_cav[:, :, None])

    # Crisp dark horizontal closed-lip crease leading into the cigar pinch (aligned to F1's exact lip slit!)
    mx_lip = np.clip((wx + 0.034) / 0.007, 0.0, 1.0) * np.clip((0.022 - wx) / 0.006, 0.0, 1.0)
    z_lip_seam = -0.0690 - 0.0020 * ((wx + 0.004) / 0.030) ** 2
    in_seam = np.exp(-0.5 * ((wz - z_lip_seam) / 0.0011) ** 2) * mx_lip * np.clip((-ny - 0.45) / 0.30, 0.0, 1.0)
    seam_col = np.array([48.0, 22.0, 18.0], dtype=np.float32)
    tex = tex * (1.0 - 0.58 * in_seam[:, :, None]) + seam_col[None, None, :] * (0.58 * in_seam[:, :, None])

    # Gentle warm rosy clay grade + subtle fine matte clay micro-texture across full head
    tex = tex * np.array([1.022, 0.994, 0.970], dtype=np.float32)[None, None, :] + 0.9 * pore[:, :, None]
    tex_u8 = np.clip(tex, 0, 255).astype(np.uint8)
    Image.fromarray(tex_u8[::-1, :, :]).save(os.path.join(TEX_DIR, "sal_skin_multiview.png"))


def make_ear_texture():
    """Bake 256x256 packed anatomical ear skin texture matching P1's broad round sculpted ear (helix, Y-antihelix, fossa, concha, tragus)."""
    sz = 256
    yy, xx = np.mgrid[0:sz, 0:sz]
    # u in [0, 1] -> ly_shaped in [-1, +1] (front to back); v in [0, 1] -> lz in [-1, +1] (bottom to top)
    ly = (xx / float(sz - 1)) * 2.0 - 1.0
    lz = 1.0 - (yy / float(sz - 1)) * 2.0

    r_hel = np.sqrt((ly * 0.94) ** 2 + (lz * 0.90) ** 2)
    hel_arc = 1.0 - 0.80 * np.exp(-0.5 * ((ly + 0.72) / 0.30) ** 2) * np.exp(-0.5 * ((lz + 0.14) / 0.42) ** 2)
    scapha = np.exp(-0.5 * ((r_hel - 0.66) / 0.095) ** 2) * hel_arc * np.where(lz > -0.50, 1.0, 0.15)

    # Upper triangular fossa shadow between Y-antihelix crura
    d_fossa = np.sqrt(((ly + 0.14) / 0.24) ** 2 + ((lz - 0.36) / 0.18) ** 2)
    fossa = np.maximum(0.0, 1.0 - d_fossa * d_fossa) ** 1.3

    # Concha bowl (cymba + cavum, split by crus of helix so it's NOT a plain oval dot!)
    d_concha = np.sqrt(((ly + 0.26) / 0.34) ** 2 + ((lz + 0.10) / 0.32) ** 2)
    concha = np.maximum(0.0, 1.0 - d_concha * d_concha) ** 1.25
    crus_hel = np.exp(-0.5 * ((lz - 0.04) / 0.09) ** 2) * np.exp(-0.5 * ((ly + 0.44) / 0.30) ** 2)
    concha = concha * (1.0 - 0.68 * crus_hel)

    # Highlight on rolled helix, Y-antihelix, tragus & plump lobe
    d_tragus = np.sqrt(((ly + 0.68) / 0.18) ** 2 + ((lz + 0.16) / 0.20) ** 2)
    tragus = np.exp(-0.5 * d_tragus * d_tragus)
    r_anti = np.sqrt(((ly + 0.04) / 0.52) ** 2 + ((lz - 0.04) / 0.56) ** 2)
    anti_hi = np.exp(-0.5 * ((r_anti - 0.86) / 0.14) ** 2) * np.clip((ly + 0.35) / 0.35, 0.0, 1.0) * np.clip((lz + 0.55) / 0.35, 0.0, 1.0)

    cav = np.clip(0.88 * concha + 0.52 * scapha + 0.50 * fossa - 0.35 * tragus - 0.22 * anti_hi, 0.0, 1.0)
    skin_rgb = np.array([228.0, 170.0, 142.0], dtype=np.float32)
    hi_rgb = np.array([242.0, 188.0, 160.0], dtype=np.float32)
    cav_rgb = np.array([134.0, 76.0, 62.0], dtype=np.float32)
    hi = np.clip(0.45 * anti_hi + 0.50 * tragus + 0.35 * crus_hel, 0.0, 1.0)
    rgb = skin_rgb[None, None, :] * (1.0 - cav[:, :, None]) + cav_rgb[None, None, :] * cav[:, :, None]
    rgb = rgb * (1.0 - 0.32 * hi[:, :, None]) + hi_rgb[None, None, :] * (0.32 * hi[:, :, None])
    Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8)).save(os.path.join(TEX_DIR, "sal_ear.png"))


def make_iris_texture():
    sz = 1024
    yy, xx = np.mgrid[0:sz, 0:sz]
    u = (xx - sz * 0.5) / (sz * 0.5)
    v = (yy - sz * 0.5) / (sz * 0.5)
    r = np.sqrt(u * u + v * v)
    ang = np.arctan2(v, u)

    sclera = np.zeros((sz, sz, 3), dtype=np.float32)
    sclera[:, :, 0] = 244.0 - 16.0 * np.clip(r * 0.85, 0.0, 1.0)
    sclera[:, :, 1] = 240.0 - 18.0 * np.clip(r * 0.85, 0.0, 1.0)
    sclera[:, :, 2] = 236.0 - 20.0 * np.clip(r * 0.85, 0.0, 1.0)

    r_iris = 0.282
    r_pupil = 0.128
    rng = np.random.default_rng(42)
    fibers = np.zeros_like(ang)
    for k in (9, 17, 29, 47, 73):
        ph = rng.uniform(0, 2 * math.pi)
        fibers += np.sin(k * ang + ph) * (0.28 / math.sqrt(k / 9.0))
    fibers = (fibers - fibers.min()) / max(fibers.max() - fibers.min(), 1e-6)

    t_rad = np.clip((r - r_pupil) / max(r_iris - r_pupil, 1e-5), 0.0, 1.0)
    mid_ring = np.sin(np.pi * np.clip((t_rad - 0.05) / 0.85, 0.0, 1.0)) ** 0.7
    bounce = 0.28 * np.clip((-v + 0.4 * u) / max(r_iris, 1e-5), 0.0, 1.0)
    iris_val = 14.0 + 36.0 * mid_ring * (0.50 + 0.90 * fibers) + 16.0 * bounce * mid_ring
    limbal = np.clip((t_rad - 0.78) / 0.22, 0.0, 1.0)
    iris_val = iris_val * (1.0 - 0.65 * limbal)
    iris_rgb = np.stack([iris_val * 1.08, iris_val * 0.94, iris_val * 0.84], axis=-1)

    w_iris = np.clip((r_iris + 0.012 - r) / 0.024, 0.0, 1.0)
    w_pupil = np.clip((r_pupil + 0.010 - r) / 0.020, 0.0, 1.0)
    img = sclera * (1.0 - w_iris[:, :, None]) + iris_rgb * w_iris[:, :, None]
    pupil_rgb = np.array([10.0, 11.0, 12.0], dtype=np.float32)
    img = img * (1.0 - w_pupil[:, :, None]) + pupil_rgb[None, None, :] * w_pupil[:, :, None]

    cx_h, cy_h = 0.088, -0.068
    d_hl = np.sqrt((u - cx_h) ** 2 + (v - cy_h) ** 2)
    w_hl = np.clip((0.048 - d_hl) / 0.020, 0.0, 1.0)
    img = img * (1.0 - 0.90 * w_hl[:, :, None]) + 252.0 * (0.90 * w_hl[:, :, None])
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
