#!/usr/bin/env python3
"""Prepare geometry arrays and packed textures for Sal's Second Free Local Take (system Python).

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
P1_BOX = TBL["p1_side"]["cut_box"]
P1_SCALE = 600.0 / float(P1_BOX[2] - P1_BOX[0])
P1_H_S = int(round((P1_BOX[3] - P1_BOX[1]) * P1_SCALE))
P1_Y_OFF = (600 - P1_H_S) // 2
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
    sil_p1 = {int(k): v for k, v in TBL["p1_side"]["silhouette_by_row"].items()}
    zs_p1, yf_p1, yb_p1 = [], [], []
    for y_glob in sorted(sil_p1.keys()):
        y_panel = P1_Y_OFF + (y_glob - P1_BOX[1]) * P1_SCALE
        xl_panel = (float(sil_p1[y_glob][0]) - P1_BOX[0]) * P1_SCALE
        xr_panel = (float(sil_p1[y_glob][1]) - P1_BOX[0]) * P1_SCALE
        wy_back, wz = p1_panel_to_yz(xl_panel, y_panel)
        wy_front, _ = p1_panel_to_yz(xr_panel, y_panel)
        zs_p1.append(wz)
        yf_p1.append(wy_front)
        yb_p1.append(wy_back)
    zs_p1 = np.array(zs_p1, dtype=np.float64)[::-1]
    yf_p1 = np.array(yf_p1, dtype=np.float64)[::-1]
    yb_p1 = np.array(yb_p1, dtype=np.float64)[::-1]

    z_grid = np.linspace(-0.172, Z_CROWN + 0.001, 400)
    y_back = np.interp(z_grid, zs_p1, yb_p1)
    # Smoothly form plump nape roll below Z=-0.068 and run neck smoothly down into collar
    for i, z in enumerate(z_grid):
        if z < -0.068:
            t = np.clip((-0.068 - z) / 0.104, 0.0, 1.0)
            # Soft rounded nape roll peaking around Z=-0.078 then sweeping smoothly into neck
            y_neck = 0.194 + 0.003 * math.exp(-0.5 * ((z - (-0.078)) / 0.012) ** 2) - 0.048 * (t ** 1.45)
            w_b = np.clip((-0.068 - z) / 0.014, 0.0, 1.0)
            y_back[i] = y_back[i] * (1.0 - w_b) + y_neck * w_b
    # Smooth only the lower back transition (Z < -0.045) so upper skull stays exact P1
    y_back_sm = gaussian_filter(y_back, sigma=5.0)
    w_sm = np.clip((-0.048 - z_grid) / 0.015, 0.0, 1.0)
    y_back = y_back * (1.0 - w_sm) + y_back_sm * w_sm

    # Front profile: exact P1 from crown down to under-nose (Z = -0.055), then rest closed lips + chin + second chin
    y_front_exact = np.interp(z_grid, zs_p1, yf_p1)
    z_rest_ctrl = np.array([-0.172, -0.156, -0.140, -0.124, -0.108, -0.093, -0.080, -0.071, -0.063, -0.055])
    y_rest_ctrl = np.array([+0.044, +0.010, -0.022, -0.032, -0.0355, -0.0295, -0.0310, -0.0245, -0.0315, -0.0295])
    y_front_rest = np.interp(z_grid, z_rest_ctrl, y_rest_ctrl)
    w_rest = np.clip((-0.053 - z_grid) / 0.008, 0.0, 1.0)
    y_front = y_front_exact * (1.0 - w_rest) + y_front_rest * w_rest

    y_front_nonose = y_front.copy()
    mask_nose_z = (z_grid >= -0.056) & (z_grid <= 0.012)
    z_nn = z_grid[mask_nose_z]
    t_nn = (z_nn - (-0.056)) / (0.012 - (-0.056))
    y_front_nonose[mask_nose_z] = -0.029 * (1.0 - t_nn) + (-0.022) * t_nn + 0.004 * np.sin(np.pi * t_nn)
    y_front_nonose = gaussian_filter(y_front_nonose, sigma=3.0)

    # F1 front skin half-width vs Z
    sil_f1 = {int(k): v for k, v in TBL["f1_front"]["silhouette_by_row"].items()}
    rows_f1 = np.arange(42, 652)
    half_w_px = np.zeros(len(rows_f1), dtype=np.float64)
    for i, r in enumerate(rows_f1):
        if r in sil_f1:
            xl, xr = float(sil_f1[r][0]), float(sil_f1[r][1])
            if 435 <= r <= 540:
                hw = 344.0 - xl
            elif r >= 595:
                hw = xr - 344.0
            else:
                hw = 0.5 * (xr - xl)
        else:
            hw = 0.0
        half_w_px[i] = hw

    # Strip ear protrusion (rows 285..452) and temple hair tuft thickness (rows 168..315)
    # so base skull sits cleanly underneath the 3D hair tufts & 3D protruding ears!
    hw_skin_px = half_w_px.copy()
    for i, r in enumerate(rows_f1):
        if 168 <= r <= 315:
            t_h = math.sin(math.pi * (r - 168.0) / 147.0)
            hw_skin_px[i] -= 7.5 * max(0.0, t_h)
        if 285 <= r <= 455:
            t_e = (r - 285.0) / (455.0 - 285.0)
            target_cheek = 216.0 * (1.0 - t_e) + 224.0 * t_e + 4.0 * math.sin(math.pi * t_e)
            hw_skin_px[i] = min(hw_skin_px[i], target_cheek)
        if 455 < r <= 560:
            hw_skin_px[i] += 5.5
    hw_skin_px = gaussian_filter(hw_skin_px, sigma=2.8)

    # Perspective correction at head's mid-Y plane (~ +0.055 m)
    y_mid_est = 0.055
    persp_k = (y_mid_est - CAM_Y) / FRONT_CAM_D
    z_f1 = CAM_Z + (370.0 - rows_f1) * MPP_FRONT * persp_k
    rx_f1 = hw_skin_px * MPP_FRONT * persp_k

    order = np.argsort(z_f1)
    z_f1 = z_f1[order]
    rx_f1 = rx_f1[order]

    rx_grid = np.interp(z_grid, z_f1, rx_f1)
    for i, z in enumerate(z_grid):
        if z < -0.145:
            t = np.clip((-0.145 - z) / 0.027, 0.0, 1.0)
            rx_grid[i] = rx_grid[i] * (1.0 - t) + 0.068 * t
        elif z > Z_CROWN - 0.002:
            rx_grid[i] = max(0.001, rx_grid[i] * max(0.0, (Z_CROWN + 0.001 - z) / 0.003) ** 0.5)

    return z_grid, y_front, y_front_nonose, y_back, rx_grid


def compute_head_verts():
    z_grid, y_front_p1, y_front_nonose, y_back_p1, rx_grid = build_profile_curves()
    rel_f1 = np.load(os.path.join(MOGE_DIR, "f1_moge2_relief.npy"))
    rel_h, rel_w = rel_f1.shape

    n_theta = 220
    n_z = 210
    s_vals = np.linspace(0.0, 1.0, n_z)
    z_vals = -0.170 + (Z_CROWN - (-0.170)) * 0.5 * (1.0 - np.cos(np.pi * s_vals))
    thetas = np.linspace(-np.pi, np.pi, n_theta, endpoint=False)

    yf_p1_z = np.interp(z_vals, z_grid, y_front_p1)
    yf_nn_z = np.interp(z_vals, z_grid, y_front_nonose)
    yb_z = np.interp(z_vals, z_grid, y_back_p1)
    rx_z = np.interp(z_vals, z_grid, rx_grid)

    verts = np.zeros((n_z, n_theta, 3), dtype=np.float64)

    for iz in range(n_z):
        z = z_vals[iz]
        yc = 0.5 * (yf_nn_z[iz] + yb_z[iz])
        ry_f = max(0.004, yc - yf_nn_z[iz])
        ry_b = max(0.004, yb_z[iz] - yc)
        rx = max(0.004, rx_z[iz])
        if iz == 0 or iz == n_z - 1:
            rx = ry_f = ry_b = 0.001

        ct = np.cos(thetas)
        st = np.sin(thetas)
        p_exp = 2.06 if z < 0.02 else 2.0
        x_base = rx * np.sign(st) * (np.abs(st) ** (2.0 / p_exp))
        y_base = np.where(
            ct >= 0.0,
            yc - ry_f * (np.abs(ct) ** (2.0 / p_exp)),
            yc + ry_b * (np.abs(ct) ** (2.0 / p_exp)),
        )

        u_f1, v_f1 = world_to_f1_px(x_base, y_base, np.full_like(x_base, z))
        u_c = np.clip(u_f1, 0.0, rel_w - 1.0)
        v_c = np.clip(v_f1, 0.0, rel_h - 1.0)
        rel_val = map_coordinates(rel_f1, [v_c, u_c], order=1, mode="nearest")

        w_ang = np.clip((ct - 0.14) / 0.50, 0.0, 1.0)
        w_ang = w_ang * w_ang * (3.0 - 2.0 * w_ang)
        w_z_top = np.clip((0.085 - z) / 0.030, 0.0, 1.0)
        w_z_bot = np.clip((z - (-0.152)) / 0.022, 0.0, 1.0)
        w_moge = w_ang * w_z_top * w_z_bot

        y_moge = -rel_val
        y_blended = y_base * (1.0 - w_moge * 0.84) + y_moge * (w_moge * 0.84)

        # Pin exact P1 side profile on nose & midline (rows 80..352)
        nose_x_w = np.exp(-0.5 * (x_base / 0.0175) ** 2) * np.clip((ct - 0.4) / 0.45, 0.0, 1.0)
        if -0.056 <= z <= 0.075:
            y_mid_target = yf_p1_z[iz]
            y_blended = y_blended * (1.0 - 0.98 * nose_x_w) + y_mid_target * (0.98 * nose_x_w)

        # Carve F1's HEAVY HOODED EYELIDS (covering top ~40% of iris, ~72x26 px opening, ~34 px side sliver!)
        for ex in (-0.036, +0.036):
            dx = x_base - ex
            # Heavy hooded upper lid sits low & flat across top third of iris
            dz = (z - (-0.0036)) + 0.09 * (dx * (1.0 if ex > 0 else -1.0))
            rx_open = 0.0112
            rz_open = np.where(dz >= 0.0, 0.0014, 0.0034)
            r_norm = np.sqrt((dx / rx_open) ** 2 + (dz / rz_open) ** 2)
            front_m = np.clip((ct - 0.40) / 0.35, 0.0, 1.0)

            in_open = np.clip((1.00 - r_norm) / 0.16, 0.0, 1.0) * front_m
            in_open = in_open * in_open * (3.0 - 2.0 * in_open)
            y_blended = y_blended * (1.0 - in_open) + np.maximum(y_blended, +0.010) * in_open

            # Thick overhanging upper lid hood protruding well ahead of eyeball front (-0.0175 m)
            rim_band = np.exp(-0.5 * ((r_norm - 1.25) / 0.42) ** 2) * front_m
            lid_push = np.where(dz >= 0.0, -0.0102, -0.0046)
            y_blended = y_blended + lid_push * rim_band

        # Subtle sculpted horizontal nape roll fold at back
        if -0.105 <= z <= -0.055:
            back_m = np.clip((-ct - 0.30) / 0.50, 0.0, 1.0)
            nape_bump = 0.0035 * math.exp(-0.5 * ((z - (-0.076)) / 0.012) ** 2)
            nape_crease = -0.0025 * math.exp(-0.5 * ((z - (-0.058)) / 0.006) ** 2)
            y_blended = y_blended + (nape_bump + nape_crease) * back_m

        verts[iz, :, 0] = x_base
        verts[iz, :, 1] = y_blended
        verts[iz, :, 2] = z

    verts[:, :, 0] = gaussian_filter(verts[:, :, 0], sigma=(0.6, 0.8), mode=("nearest", "wrap"))
    verts[:, :, 1] = gaussian_filter(verts[:, :, 1], sigma=(0.6, 0.8), mode=("nearest", "wrap"))

    # Smooth out side-neck transition crease while preserving sharp front facial relief
    side_m = np.clip((np.abs(thetas)[None, :] - 0.65) / 0.45, 0.0, 1.0)
    low_m = np.clip((-0.070 - z_vals)[:, None] / 0.035, 0.0, 1.0)
    w_sm_neck = 0.65 * side_m * low_m
    for c in range(2):
        sm_c = gaussian_filter(verts[:, :, c], sigma=(3.0, 2.2), mode=("nearest", "wrap"))
        verts[:, :, c] = verts[:, :, c] * (1.0 - w_sm_neck) + sm_c * w_sm_neck

    # Re-pin exact P1 nose/forehead/under-nose midline after smoothing so side silhouette stays <= 4 px!
    for iz in range(n_z):
        z = z_vals[iz]
        if -0.056 <= z <= 0.075:
            x_row = verts[iz, :, 0]
            ct = np.cos(thetas)
            nw = np.exp(-0.5 * (x_row / 0.012) ** 2) * np.clip((ct - 0.65) / 0.30, 0.0, 1.0)
            verts[iz, :, 1] = verts[iz, :, 1] * (1.0 - 0.92 * nw) + yf_p1_z[iz] * (0.92 * nw)

    # Re-enforce crisp hooded eye opening recess
    for ex in (-0.036, +0.036):
        dx = verts[:, :, 0] - ex
        dz = (verts[:, :, 2] - (-0.0036)) + 0.09 * (dx * (1.0 if ex > 0 else -1.0))
        rz_open = np.where(dz >= 0.0, 0.0015, 0.0035)
        r_norm = np.sqrt((dx / 0.0112) ** 2 + (dz / rz_open) ** 2)
        in_open = (r_norm < 0.96) & (verts[:, :, 1] < 0.012)
        verts[:, :, 1] = np.where(in_open, np.maximum(verts[:, :, 1], +0.010), verts[:, :, 1])

    return verts


def compute_hair_fields(head_verts):
    """Smooth 3D hair mass wrapping sides & back with temple tufts fitting F1 & P1 cleanly."""
    n_z, n_t, _ = head_verts.shape
    thetas = np.linspace(-np.pi, np.pi, n_t, endpoint=False)
    thickness = np.zeros((n_z, n_t), dtype=np.float64)
    strand_disp = np.zeros((n_z, n_t), dtype=np.float64)

    for iz in range(n_z):
        for it in range(n_t):
            x, y, z = head_verts[iz, it]
            abs_th = abs(thetas[it])
            if abs_th < 1.00:
                continue
            # Upper hairline matching P1 side (y=134 over ear -> Z=+0.060) and P1 back U-dip (Z=+0.042)
            # and F1 temple tuft top (row 170 -> Z=+0.048)
            t_side = np.clip((abs_th - 1.08) / 0.65, 0.0, 1.0)
            t_back = np.clip((abs_th - 1.85) / (math.pi - 1.85), 0.0, 1.0)
            z_top = 0.048 + 0.012 * math.sin(math.pi * 0.5 * t_side) - 0.016 * (t_back ** 1.4)

            # Lower hairline: sideburn in front of ear ends at Z=-0.022; behind ear & back ends at Z=-0.048
            t_behind = np.clip((y - 0.105) / 0.042, 0.0, 1.0)
            z_bot = -0.022 * (1.0 - t_behind) + (-0.048) * t_behind

            # Smooth curved temple front hairline with tapered sideburn in front of ear (NO vertical wall!)
            # Curves back gently at top corner (z > 0.035) and tapers gracefully into sideburn (z < 0.0)
            y_front_h = 0.070 + 0.016 * np.clip((z - 0.026) / 0.028, 0.0, 1.0) ** 1.6 + 0.018 * np.clip((-0.004 - z) / 0.026, 0.0, 1.0) ** 1.3

            # Smooth organic ellipse around ear attachment (ZERO squared notch!)
            de_y = (y - 0.123) / 0.020
            de_z = (z - (-0.026)) / 0.036
            r_ear = math.sqrt(de_y * de_y + de_z * de_z)
            w_not_ear = np.clip((r_ear - 0.85) / 0.25, 0.0, 1.0)

            w_top = np.clip((z_top - z) / 0.015, 0.0, 1.0)
            w_bot = np.clip((z - z_bot) / 0.014, 0.0, 1.0)
            w_front = np.clip((y - y_front_h) / 0.018, 0.0, 1.0)
            w = w_top * w_bot * w_front * w_not_ear
            w = w * w * (3.0 - 2.0 * w)
            if w <= 0.002:
                continue

            # Tighter, sleeker thickness matching F1 temple silhouette (rows 170..330)
            tuft_boost = 0.0032 * math.exp(-0.5 * ((abs_th - 1.36) / 0.30) ** 2) * np.clip((z + 0.015) / 0.025, 0.0, 1.0)
            thick = (0.0052 + tuft_boost) * (w ** 0.82)

            # Fine swept strands flowing smoothly over/behind the ear (NO coarse horizontal creases!)
            w_back_flow = np.clip((abs_th - 2.15) / 0.65, 0.0, 1.0)
            arch_z = z + 0.28 * max(0.0, y - 0.125) ** 1.2 - 0.10 * max(0.0, 0.115 - y)
            phase_side = arch_z * 620.0 + 1.8 * math.sin(y * 42.0)
            phase_back = x * 520.0 + 1.5 * math.sin(z * 32.0)
            s_side = 0.55 * math.sin(phase_side) + 0.30 * math.sin(phase_side * 1.85 + 0.9)
            s_back = 0.55 * math.sin(phase_back) + 0.30 * math.sin(phase_back * 1.90 + 0.6)
            strand = (s_side * (1.0 - w_back_flow) + s_back * w_back_flow) * 0.00075 * w

            thickness[iz, it] = thick
            strand_disp[iz, it] = strand

    thickness = gaussian_filter(thickness, sigma=(1.8, 1.8), mode=("nearest", "wrap"))
    return thickness, strand_disp


def make_hair_texture():
    """Bake 1024x1024 warm chestnut-brown combed-strand hair texture (Lab L ~20-26 on side, matching P1/F1)."""
    w, h = 1024, 1024
    vv, uu = np.mgrid[0:h, 0:w]
    v = vv / float(h)

    rng = np.random.default_rng(19)
    fine = gaussian_filter(rng.normal(0.0, 1.0, (h, w)).astype(np.float32), sigma=(1.1, 16.0))
    fine = fine / max(np.std(fine), 1e-5)
    med = gaussian_filter(rng.normal(0.0, 1.0, (h, w)).astype(np.float32), sigma=(2.6, 30.0))
    med = med / max(np.std(med), 1e-5)

    # Warm medium-dark brown matching P1 (Lab L ~20..26 in rendered Cycles lighting!)
    vert_grad = 0.80 + 0.28 * np.clip((v - 0.32) / 0.35, 0.0, 1.0)
    val = np.clip(0.50 + 0.22 * fine + 0.14 * med, 0.0, 1.0)

    rgb = np.zeros((h, w, 3), dtype=np.float32)
    rgb[:, :, 0] = (72.0 + 54.0 * val) * vert_grad
    rgb[:, :, 1] = (54.0 + 42.0 * val) * vert_grad
    rgb[:, :, 2] = (44.0 + 34.0 * val) * vert_grad

    Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8)).save(os.path.join(TEX_DIR, "sal_hair.png"))


def bake_multiview_skin_texture(verts):
    """Bake seamless 1024x1024 skin texture: F1 front blended smoothly into clean warm P1 side/back skin."""
    f1_clean = np.asarray(Image.open(os.path.join(MOGE_DIR, "f1_clean.png")).convert("RGB"), dtype=np.float32)
    p1_full = Image.open(APPROVED_P1).convert("RGB")
    p1_side_im = Image.new("RGB", (600, 600), (218, 218, 218))
    p1_side_im.paste(
        p1_full.crop((P1_BOX[0], P1_BOX[1], P1_BOX[2], P1_BOX[3])).resize((600, P1_H_S), Image.Resampling.LANCZOS),
        (0, P1_Y_OFF),
    )
    p1_side = np.asarray(p1_side_im, dtype=np.float32)

    # Match P1 dome & cheek medians cleanly to F1 neutral warm skin
    f1_fh = f1_clean[115:185, 290:400].mean(axis=(0, 1))
    p1_dome = p1_side[85:145, 240:360].mean(axis=(0, 1))
    p1_cheek = p1_side[260:330, 310:400].mean(axis=(0, 1))

    # Gently de-light F1's strong left-to-right shading (~40%) so Cycles viewer-right key light
    # gives crisp F1-matched lighting without doubling shadows!
    h1, w1, _ = f1_clean.shape
    # Clean any residual greyish cigar-shadow smudge below the viewer-right mouth corner (x 360..535, y 455..580)
    yy1, xx1 = np.mgrid[0:h1, 0:w1]
    warm_chin = np.median(f1_clean[505:565, 225:315].reshape(-1, 3), axis=0)
    blotch = (xx1 >= 360) & (xx1 <= 535) & (yy1 >= 455) & (yy1 <= 580)
    sat_rb = f1_clean[:, :, 0] - f1_clean[:, :, 2]
    is_smudge = blotch & ((sat_rb < 42.0) | (f1_clean[:, :, 0] < warm_chin[0] - 12.0))
    sm_w = np.clip(gaussian_filter(is_smudge.astype(np.float32), sigma=8.5) * 1.65, 0.0, 0.96)
    sm_w = np.where((yy1 < 464) & (xx1 < 422), 0.0, sm_w)
    for c in range(3):
        f1_clean[:, :, c] = f1_clean[:, :, c] * (1.0 - sm_w) + warm_chin[c] * sm_w

    delight = 1.0 + 0.085 * np.clip((344.0 - xx1.astype(np.float32)) / 220.0, -0.5, 1.0)
    f1_delit = np.clip(f1_clean * delight[:, :, None], 0, 255)

    # Smooth warm skin base calibrated to F1 forehead & P1 cheek (ZERO hard cutout blotches!)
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

    # Clean smooth warm skin base (dome slightly lighter/warmer -> cheek rosy-warm -> neck slightly deeper)
    rng = np.random.default_rng(101)
    pore = gaussian_filter(rng.normal(0.0, 1.0, (tex_h, tex_w)).astype(np.float32), sigma=1.8)
    pore = pore / max(np.std(pore), 1e-5)

    dome_rgb = np.array([224.0, 184.0, 162.0], dtype=np.float32)
    cheek_rgb = np.array([216.0, 170.0, 148.0], dtype=np.float32)
    neck_rgb = np.array([202.0, 156.0, 136.0], dtype=np.float32)

    t_mid = np.clip((0.03 - wz) / 0.11, 0.0, 1.0)[:, :, None]
    t_low = np.clip((-0.09 - wz) / 0.08, 0.0, 1.0)[:, :, None]
    skin_base = dome_rgb * (1.0 - t_mid) + cheek_rgb * t_mid
    skin_base = skin_base * (1.0 - t_low) + neck_rgb * t_low
    skin_base = np.clip(skin_base + 2.2 * pore[:, :, None], 0, 255)

    # Sample F1 clean on the front face (staying well inside clean skin: u in [165, 525], v in [52, 622]
    # so ZERO hair, ZERO ears, ZERO collar ever leak into the skin texture!)
    u_f1, v_f1 = world_to_f1_px(wx, wy, wz)
    u_f1_c = np.clip(u_f1, 165.0, 525.0)
    v_f1_c = np.clip(v_f1, 52.0, 622.0)
    c_f1 = np.stack([map_coordinates(f1_delit[:, :, c], [v_f1_c, u_f1_c], order=1) for c in range(3)], axis=-1)

    # Smooth feather mask for F1 projection (ZERO hard step -> ZERO +30/+50 deg cheek band!)
    # Stay strictly inside clean face interior (not hair/ears/collar)
    m_u = np.clip((182.0 - np.abs(u_f1 - 344.0)) / 42.0, 0.0, 1.0)
    m_v_top = np.clip((v_f1 - 52.0) / 30.0, 0.0, 1.0)
    m_v_bot = np.clip((615.0 - v_f1) / 38.0, 0.0, 1.0)
    m_front = np.clip((-ny - 0.30) / 0.45, 0.0, 1.0)
    w_f1 = (m_u * m_v_top * m_v_bot * m_front)
    w_f1 = gaussian_filter(w_f1, sigma=6.0)

    # Blend F1 front smoothly into clean warm skin_base!
    tex = skin_base * (1.0 - w_f1[:, :, None]) + c_f1 * w_f1[:, :, None]

    # Soften eyelid rim interior with warm skin tone (NO dark eyeliner!)
    for ex in (-0.036, +0.036):
        dx = wx - ex
        dz = wz - (-0.0008)
        r_e = np.sqrt((dx / 0.0138) ** 2 + (dz / 0.0062) ** 2)
        in_e = np.clip((1.05 - r_e) / 0.25, 0.0, 1.0) * np.clip((-ny - 0.4) / 0.3, 0.0, 1.0)
        lid_skin = np.array([196.0, 150.0, 130.0], dtype=np.float32)
        tex = tex * (1.0 - in_e[:, :, None]) + lid_skin[None, None, :] * in_e[:, :, None]

    tex_u8 = np.clip(tex, 0, 255).astype(np.uint8)
    Image.fromarray(tex_u8[::-1, :, :]).save(os.path.join(TEX_DIR, "sal_skin_multiview.png"))


def make_iris_texture():
    sz = 1024
    yy, xx = np.mgrid[0:sz, 0:sz]
    u = (xx - sz * 0.5) / (sz * 0.5)
    v = (yy - sz * 0.5) / (sz * 0.5)
    r = np.sqrt(u * u + v * v)
    ang = np.arctan2(v, u)

    sclera = np.zeros((sz, sz, 3), dtype=np.float32)
    sclera[:, :, 0] = 230.0 - 28.0 * np.clip(r * 0.90, 0.0, 1.0)
    sclera[:, :, 1] = 221.0 - 32.0 * np.clip(r * 0.90, 0.0, 1.0)
    sclera[:, :, 2] = 214.0 - 34.0 * np.clip(r * 0.90, 0.0, 1.0)

    r_iris = 0.278
    r_pupil = 0.125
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
    # Rich dark espresso-brown/charcoal iris matching F1
    iris_rgb = np.stack([iris_val * 1.08, iris_val * 0.94, iris_val * 0.84], axis=-1)

    w_iris = np.clip((r_iris + 0.012 - r) / 0.024, 0.0, 1.0)
    w_pupil = np.clip((r_pupil + 0.010 - r) / 0.020, 0.0, 1.0)
    img = sclera * (1.0 - w_iris[:, :, None]) + iris_rgb * w_iris[:, :, None]
    pupil_rgb = np.array([10.0, 11.0, 12.0], dtype=np.float32)
    img = img * (1.0 - w_pupil[:, :, None]) + pupil_rgb[None, None, :] * w_pupil[:, :, None]

    # Crisp corneal catchlight at F1's upper-right position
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
    grain = gaussian_filter(rng.normal(0.0, 1.0, (h, w)).astype(np.float32), sigma=(12.0, 2.0))
    grain = grain / max(np.std(grain), 1e-5)
    tob = np.zeros((h, w, 3), dtype=np.float32)
    tob[:, :, 0] = 112.0 + 10.0 * grain
    tob[:, :, 1] = 74.0 + 7.0 * grain
    tob[:, :, 2] = 44.0 + 5.0 * grain

    # Gold band closer to mouth (v in [0.58, 0.74] since v=0 is ember, v=1 is mouth) matching F1!
    band_m = (v >= 0.58) & (v <= 0.74)
    border_m = ((v >= 0.58) & (v <= 0.595)) | ((v >= 0.725) & (v <= 0.74))
    tob[band_m] = np.array([224.0, 184.0, 62.0], dtype=np.float32)
    tob[border_m] = np.array([186.0, 142.0, 38.0], dtype=np.float32)

    # F1's rounded-rectangle GREY front label on gold band
    dv = (v - 0.66) / 0.064
    du = (u - 0.50) / 0.135
    r_lbl = (np.abs(dv) ** 4.0 + np.abs(du) ** 4.0) ** 0.25
    tob[r_lbl <= 1.0] = np.array([178.0, 176.0, 172.0], dtype=np.float32)
    tob[(r_lbl > 0.90) & (r_lbl <= 1.04)] = np.array([138.0, 136.0, 132.0], dtype=np.float32)

    # Charred ash collar near burning tip (v < 0.15)
    ash_t = np.clip((0.15 - v) / 0.15, 0.0, 1.0)
    ash_noise = gaussian_filter(rng.normal(0.0, 1.0, (h, w)).astype(np.float32), sigma=2.0)
    ash_col = np.clip(48.0 + 18.0 * ash_noise, 20, 92)
    tob = tob * (1.0 - ash_t[:, :, None]) + ash_col[:, :, None] * ash_t[:, :, None]
    Image.fromarray(np.clip(tob, 0, 255).astype(np.uint8)).save(os.path.join(TEX_DIR, "sal_cigar_barrel.png"))

    # Full fiery orange-red-yellow ember filling end inside charred grey-black ash rim (like F1!)
    es = 512
    ey, ex = np.mgrid[0:es, 0:es]
    eu = (ex - es * 0.5) / (es * 0.5)
    ev = (ey - es * 0.5) / (es * 0.5)
    er = np.sqrt(eu * eu + ev * ev)
    coals = gaussian_filter(rng.normal(0.0, 1.0, (es, es)).astype(np.float32), sigma=2.0)
    coals2 = gaussian_filter(rng.normal(0.0, 1.0, (es, es)).astype(np.float32), sigma=5.0)
    c_val = np.clip(0.50 + 0.34 * (coals / max(coals.std(), 1e-5)) + 0.24 * (coals2 / max(coals2.std(), 1e-5)), 0.0, 1.0)
    ash_rim = np.clip((er - 0.72) / 0.22, 0.0, 1.0)
    glow = np.clip((0.88 - er) / 0.18, 0.0, 1.0)
    emb = np.zeros((es, es, 3), dtype=np.float32)
    emb[:, :, 0] = (32.0 + glow * (175.0 + 78.0 * c_val)) * (1.0 - 0.65 * ash_rim) + 54.0 * ash_rim
    emb[:, :, 1] = (18.0 + glow * (22.0 + 122.0 * (c_val ** 1.7))) * (1.0 - 0.72 * ash_rim) + 48.0 * ash_rim
    emb[:, :, 2] = (16.0 + glow * (4.0 + 34.0 * (c_val ** 2.8))) * (1.0 - 0.62 * ash_rim) + 46.0 * ash_rim
    Image.fromarray(np.clip(emb, 0, 255).astype(np.uint8)).save(os.path.join(TEX_DIR, "sal_cigar_ember.png"))


def main():
    verts = compute_head_verts()
    thickness, strand_disp = compute_hair_fields(verts)

    rel_p1s = np.load(os.path.join(MOGE_DIR, "p1_side_relief.npy"))
    ear_crop = rel_p1s[226:372, 174:246]
    e_lo, e_hi = np.percentile(ear_crop, [5, 95])
    ear_norm = gaussian_filter(np.clip((ear_crop - e_lo) / max(e_hi - e_lo, 1e-5), 0.0, 1.0), sigma=1.2)

    np.save(os.path.join(PREP_DIR, "head_verts.npy"), verts)
    np.save(os.path.join(PREP_DIR, "hair_thickness.npy"), thickness)
    np.save(os.path.join(PREP_DIR, "hair_strand.npy"), strand_disp)
    np.save(os.path.join(PREP_DIR, "ear_relief.npy"), ear_norm.astype(np.float32))

    bake_multiview_skin_texture(verts)
    make_hair_texture()
    make_iris_texture()
    make_cigar_textures()
    print("PREPARE_ALT_HEAD DONE ->", PREP_DIR)


if __name__ == "__main__":
    main()
