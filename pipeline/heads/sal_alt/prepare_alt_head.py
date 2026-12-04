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
    m_p[340:440, 488:] = False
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

    # Top crown height from P1 600x600 silhouette
    z_top_p1 = float(zs_p1[-1])
    z_grid = np.linspace(-0.172, z_top_p1 + 0.001, 400)

    # Smooth back profile gently everywhere (sigma=2.2 removes integer-pixel staircase banding!)
    y_back = np.interp(z_grid, zs_p1, yb_p1)
    for i, z in enumerate(z_grid):
        if z < -0.068:
            t = np.clip((-0.068 - z) / 0.104, 0.0, 1.0)
            y_neck = 0.194 + 0.003 * math.exp(-0.5 * ((z - (-0.078)) / 0.012) ** 2) - 0.048 * (t ** 1.45)
            w_b = np.clip((-0.068 - z) / 0.016, 0.0, 1.0)
            y_back[i] = y_back[i] * (1.0 - w_b) + y_neck * w_b
    y_back = gaussian_filter(y_back, sigma=2.2)
    y_back_low = gaussian_filter(y_back, sigma=5.0)
    w_sm_b = np.clip((-0.050 - z_grid) / 0.018, 0.0, 1.0)
    y_back = y_back * (1.0 - w_sm_b) + y_back_low * w_sm_b

    # Front profile: exact smooth P1 from crown through forehead, brow arch, eye bridge, nose tip (z >= -0.046),
    # then rest closed lips + P1's fuller forward jaw/chin & double-chin roll (rows 353..510 -> z in [-0.141, -0.056])!
    y_front_exact = gaussian_filter(np.interp(z_grid, zs_p1, yf_p1), sigma=1.6)
    z_rest_ctrl = np.array(
        [-0.172, -0.158, -0.142, -0.128, -0.114, -0.100, -0.088, -0.076, -0.066, -0.058, -0.050, -0.044]
    )
    # Fuller forward jaw/chin & double-chin roll matching P1's green silhouette at x ~ 487..500 (y ~ -0.023..-0.031)
    y_rest_ctrl = np.array(
        [+0.026, -0.006, -0.0265, -0.0305, -0.0305, -0.0260, -0.0248, -0.0278, -0.0242, -0.0272, -0.0245, -0.0250]
    )
    y_front_rest = gaussian_filter(np.interp(z_grid, z_rest_ctrl, y_rest_ctrl), sigma=2.0)
    w_rest = np.clip((-0.046 - z_grid) / 0.009, 0.0, 1.0)
    w_rest = w_rest * w_rest * (3.0 - 2.0 * w_rest)
    y_front = y_front_exact * (1.0 - w_rest) + y_front_rest * w_rest

    # Base hull front curve (without nose protrusion, smoothly bridging brow arch -> upper lip)
    y_front_nonose = y_front.copy()
    mask_nose_z = (z_grid >= -0.054) & (z_grid <= 0.015)
    z_nn = z_grid[mask_nose_z]
    t_nn = (z_nn - (-0.054)) / (0.015 - (-0.054))
    y_front_nonose[mask_nose_z] = -0.0245 * (1.0 - t_nn) + (-0.0225) * t_nn + 0.0035 * np.sin(np.pi * t_nn)
    y_front_nonose = gaussian_filter(y_front_nonose, sigma=3.2)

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

    # Strip ear protrusion (rows 285..455) and temple hair thickness (rows 168..315) from base skin hull
    for arr_hw in (hw_l_px, hw_r_px):
        for i, r in enumerate(rows_f1):
            if 168 <= r <= 315:
                t_h = math.sin(math.pi * (r - 168.0) / 147.0)
                arr_hw[i] -= 7.0 * max(0.0, t_h)
            if 285 <= r <= 455:
                t_e = (r - 285.0) / (455.0 - 285.0)
                target_cheek = 216.0 * (1.0 - t_e) + 224.0 * t_e + 4.0 * math.sin(math.pi * t_e)
                arr_hw[i] = min(arr_hw[i], target_cheek)
            if 455 < r <= 560:
                arr_hw[i] += 5.0
    hw_l_px = gaussian_filter(hw_l_px, sigma=2.5)
    hw_r_px = gaussian_filter(hw_r_px, sigma=2.5)

    # Use height-dependent perspective mid-Y (crown apex/dome sits further back at y ~ 0.080 than cheeks at 0.055!)
    y_mid_row = np.where(rows_f1 < 200, 0.076 - 0.018 * np.clip((rows_f1 - 45.0) / 155.0, 0.0, 1.0), 0.058)
    persp_k = (y_mid_row - CAM_Y) / FRONT_CAM_D
    z_f1 = CAM_Z + (370.0 - rows_f1) * MPP_FRONT * persp_k
    rxl_f1 = hw_l_px * MPP_FRONT * persp_k
    rxr_f1 = hw_r_px * MPP_FRONT * persp_k

    order = np.argsort(z_f1)
    z_f1 = z_f1[order]
    rxl_f1 = rxl_f1[order]
    rxr_f1 = rxr_f1[order]

    rxl_grid = np.interp(z_grid, z_f1, rxl_f1)
    rxr_grid = np.interp(z_grid, z_f1, rxr_f1)
    for rx_arr in (rxl_grid, rxr_grid):
        for i, z in enumerate(z_grid):
            if z < -0.145:
                t = np.clip((-0.145 - z) / 0.027, 0.0, 1.0)
                rx_arr[i] = rx_arr[i] * (1.0 - t) + 0.068 * t
            elif z > z_top_p1 - 0.002:
                rx_arr[i] = max(0.001, rx_arr[i] * max(0.0, (z_top_p1 + 0.001 - z) / 0.003) ** 0.5)

    return z_grid, y_front, y_front_nonose, y_back, rxl_grid, rxr_grid, z_top_p1


def compute_head_verts():
    z_grid, y_front_p1, y_front_nonose, y_back_p1, rxl_grid, rxr_grid, z_top_p1 = build_profile_curves()
    rel_f1 = np.load(os.path.join(MOGE_DIR, "f1_moge2_relief.npy"))
    rel_h, rel_w = rel_f1.shape

    # Decompose MoGe-2 relief into smooth global curvature + local anatomical facial sculpture!
    # This eliminates boxy cranium corner ridges, upper-forehead dent, and 3/4 relief-plate seam!
    rel_low = gaussian_filter(rel_f1, sigma=28.0)
    rel_detail = rel_f1 - rel_low

    n_theta = 240
    n_z = 220
    s_vals = np.linspace(0.0, 1.0, n_z)
    z_vals = -0.170 + (z_top_p1 - (-0.170)) * 0.5 * (1.0 - np.cos(np.pi * s_vals))
    thetas = np.linspace(-np.pi, np.pi, n_theta, endpoint=False)

    yf_p1_z = np.interp(z_vals, z_grid, y_front_p1)
    yf_nn_z = np.interp(z_vals, z_grid, y_front_nonose)
    yb_z = np.interp(z_vals, z_grid, y_back_p1)
    rxl_z = np.interp(z_vals, z_grid, rxl_grid)
    rxr_z = np.interp(z_vals, z_grid, rxr_grid)

    verts = np.zeros((n_z, n_theta, 3), dtype=np.float64)

    for iz in range(n_z):
        z = z_vals[iz]
        yc = 0.5 * (yf_nn_z[iz] + yb_z[iz])
        ry_f = max(0.004, yc - yf_nn_z[iz])
        ry_b = max(0.004, yb_z[iz] - yc)
        rxl = max(0.004, rxl_z[iz])
        rxr = max(0.004, rxr_z[iz])
        if iz == 0 or iz == n_z - 1:
            rxl = rxr = ry_f = ry_b = 0.001

        ct = np.cos(thetas)
        st = np.sin(thetas)
        # Pure smooth rounded ellipsoid on cranium/forehead (p_exp=2.00) -> ZERO boxy corner ridges!
        # Gently fuller jowl squareness only below cheekbones (z < -0.025)
        t_jowl = np.clip((-0.025 - z) / 0.060, 0.0, 1.0)
        p_exp = 2.00 + 0.08 * t_jowl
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
        w_z_bot = np.clip((z - (-0.145)) / 0.024, 0.0, 1.0)
        w_det = w_ang * w_z_top * w_z_bot

        # Add MoGe-2 local sculpture onto smooth anatomical hull (preserves 3D cranium & cheek curvature!)
        y_blended = y_base - 1.15 * det_val * w_det

        # Pin smooth P1 profile along midline:
        # 1) Nose & glabella (z in [-0.052, +0.018])
        if -0.054 <= z <= 0.022:
            nose_w = np.exp(-0.5 * (x_base / 0.017) ** 2) * np.clip((ct - 0.45) / 0.40, 0.0, 1.0)
            y_blended = y_blended * (1.0 - 0.94 * nose_w) + yf_p1_z[iz] * (0.94 * nose_w)

        # 2) Sculpted anatomical profile brow arch (z in [+0.012, +0.038])
        if 0.008 <= z <= 0.044:
            brow_z = math.exp(-0.5 * ((z - 0.024) / 0.009) ** 2)
            brow_x = np.exp(-0.5 * ((np.abs(x_base) - 0.028) / 0.024) ** 2)
            brow_m = brow_z * brow_x * np.clip((ct - 0.45) / 0.40, 0.0, 1.0)
            y_blended = y_blended - 0.0042 * brow_m

        # 3) Fuller forward chin & lower-face profile matching P1 (z in [-0.145, -0.050])
        if -0.145 <= z <= -0.050:
            chin_w = np.exp(-0.5 * (x_base / 0.028) ** 2) * np.clip((ct - 0.50) / 0.35, 0.0, 1.0)
            y_blended = y_blended * (1.0 - 0.72 * chin_w) + yf_p1_z[iz] * (0.72 * chin_w)

        # 4) Sculpt wide, heavy-hooded F1 EYELIDS (eyeball front sits at y = -0.0069; lids overhang cleanly in front!)
        for ex in (-0.036, +0.036):
            sgn = 1.0 if ex > 0 else -1.0
            dx = x_base - ex
            # Slight downward outer-corner slant matching F1; heavy flat-hooded upper lid draping over top of iris
            dz = (z - (-0.0010)) + 0.070 * (dx * sgn)
            rx_open = 0.0152
            rz_open = np.where(dz >= 0.0, 0.0038, 0.0044)
            p_eye = np.where(dz >= 0.0, 2.4, 2.0)
            r_norm = (np.abs(dx / rx_open) ** p_eye + np.abs(dz / rz_open) ** p_eye) ** (1.0 / p_eye)
            front_m = np.clip((ct - 0.42) / 0.32, 0.0, 1.0)

            in_open = np.clip((1.00 - r_norm) / 0.16, 0.0, 1.0) * front_m
            in_open = in_open * in_open * (3.0 - 2.0 * in_open)
            # Recess eye socket cleanly behind eyeball surface (eyeball center y = +0.0148, front y = -0.0069)
            y_blended = y_blended * (1.0 - in_open) + np.maximum(y_blended, +0.017) * in_open

            # Thick overhanging upper lid hood + soft lower lid rim sitting cleanly IN FRONT of the eyeball!
            rim_band = np.exp(-0.5 * ((r_norm - 1.25) / 0.42) ** 2) * front_m
            lid_push = np.where(dz >= 0.0, -0.0140, -0.0078)
            y_blended = y_blended + lid_push * rim_band

        # 5) Crisp mouth line + smooth recessed viewer-right MOUTH CORNER CAVITY gripping the cigar!
        if -0.095 <= z <= -0.048:
            front_m = np.clip((ct - 0.45) / 0.35, 0.0, 1.0)
            # Closed mouth horizontal crease on viewer-left & center (x in [-0.033, +0.016])
            mx_t = np.clip((x_base + 0.033) / 0.010, 0.0, 1.0) * np.clip((0.020 - x_base) / 0.010, 0.0, 1.0)
            z_lip_seam = -0.0645 - 0.0025 * ((x_base + 0.004) / 0.030) ** 2
            seam_d = np.exp(-0.5 * ((z - z_lip_seam) / 0.0018) ** 2)
            y_blended = y_blended + 0.0045 * seam_d * mx_t * front_m

            # Viewer-right mouth corner cavity with smooth falloff (zero polygonal jaggedness!)
            cx_cav, cz_cav = +0.0240, -0.0672
            r_cav = np.sqrt(((x_base - cx_cav) / 0.0155) ** 2 + ((z - cz_cav) / 0.0105) ** 2)
            in_cav = np.clip((1.02 - r_cav) / 0.34, 0.0, 1.0) * front_m
            in_cav = in_cav * in_cav * (3.0 - 2.0 * in_cav)
            y_blended = y_blended * (1.0 - in_cav) + np.maximum(y_blended, +0.004) * in_cav

            # Plump lower lip wrapping down & around the bottom of the cigar (matching F1!)
            lip_wrap = np.exp(-0.5 * ((r_cav - 1.28) / 0.36) ** 2) * front_m
            lip_wrap_push = np.where(z < cz_cav, -0.0056, -0.0032)
            y_blended = y_blended + lip_wrap_push * lip_wrap

        # 6) Subtle sculpted nape roll fold at back
        if -0.105 <= z <= -0.055:
            back_m = np.clip((-ct - 0.30) / 0.50, 0.0, 1.0)
            nape_bump = 0.0035 * math.exp(-0.5 * ((z - (-0.076)) / 0.012) ** 2)
            nape_crease = -0.0025 * math.exp(-0.5 * ((z - (-0.058)) / 0.006) ** 2)
            y_blended = y_blended + (nape_bump + nape_crease) * back_m

        verts[iz, :, 0] = x_base
        verts[iz, :, 1] = y_blended
        verts[iz, :, 2] = z

    verts[:, :, 0] = gaussian_filter(verts[:, :, 0], sigma=(0.7, 0.8), mode=("nearest", "wrap"))
    verts[:, :, 1] = gaussian_filter(verts[:, :, 1], sigma=(0.7, 0.8), mode=("nearest", "wrap"))

    # Extra smooth on cranium/sides/lower-neck so 3/4 turns and side profile are silky-smooth!
    side_m = np.clip((np.abs(thetas)[None, :] - 0.72) / 0.42, 0.0, 1.0)
    dome_m = np.clip((z_vals[:, None] - 0.036) / 0.028, 0.0, 1.0)
    low_m = np.clip((-0.075 - z_vals)[:, None] / 0.035, 0.0, 1.0)
    w_sm_extra = np.clip(0.55 * side_m * low_m + 0.70 * dome_m + 0.35 * side_m, 0.0, 0.80)
    for c in range(2):
        sm_c = gaussian_filter(verts[:, :, c], sigma=(2.6, 2.2), mode=("nearest", "wrap"))
        verts[:, :, c] = verts[:, :, c] * (1.0 - w_sm_extra) + sm_c * w_sm_extra

    # Re-pin exact P1 nose/forehead/chin midline lightly after smoothing so side silhouette stays <= 5 px
    for iz in range(n_z):
        z = z_vals[iz]
        ct = np.cos(thetas)
        x_row = verts[iz, :, 0]
        if -0.052 <= z <= 0.095:
            nw = np.exp(-0.5 * (x_row / 0.013) ** 2) * np.clip((ct - 0.65) / 0.30, 0.0, 1.0)
            verts[iz, :, 1] = verts[iz, :, 1] * (1.0 - 0.90 * nw) + yf_p1_z[iz] * (0.90 * nw)
        elif -0.145 <= z < -0.052:
            cw = np.exp(-0.5 * (x_row / 0.022) ** 2) * np.clip((ct - 0.65) / 0.30, 0.0, 1.0)
            verts[iz, :, 1] = verts[iz, :, 1] * (1.0 - 0.82 * cw) + yf_p1_z[iz] * (0.82 * cw)

    # Re-enforce crisp hooded eye opening recess
    for ex in (-0.036, +0.036):
        sgn = 1.0 if ex > 0 else -1.0
        dx = verts[:, :, 0] - ex
        dz = (verts[:, :, 2] - (-0.0020)) + 0.065 * (dx * sgn)
        rz_open = np.where(dz >= 0.0, 0.0020, 0.0038)
        p_eye = np.where(dz >= 0.0, 2.6, 2.0)
        r_norm = (np.abs(dx / 0.0148) ** p_eye + np.abs(dz / rz_open) ** p_eye) ** (1.0 / p_eye)
        in_open = (r_norm < 0.96) & (verts[:, :, 1] < 0.014)
        verts[:, :, 1] = np.where(in_open, np.maximum(verts[:, :, 1], +0.013), verts[:, :, 1])

    # Re-enforce crisp viewer-right mouth corner cavity recess for cigar grip
    r_cav = np.sqrt(((verts[:, :, 0] - 0.0245) / 0.0172) ** 2 + ((verts[:, :, 2] - (-0.0672)) / 0.0110) ** 2)
    in_cav = (r_cav < 0.96) & (verts[:, :, 1] < 0.008)
    verts[:, :, 1] = np.where(in_cav, np.maximum(verts[:, :, 1], +0.007), verts[:, :, 1])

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

    # Exact P1 front temple/sideburn hairline (py -> px_front)
    py_f_ctrl = np.array([130.0, 160.0, 185.0, 215.0, 245.0, 275.0, 298.0])
    px_f_ctrl = np.array([260.0, 298.0, 314.0, 308.0, 292.0, 276.0, 258.0])

    for iz in range(n_z):
        for it in range(n_t):
            x, y, z = head_verts[iz, it]
            abs_th = abs(thetas[it])
            if abs_th < 0.88:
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

            # Natural 3D hair volume matching F1 temple tuft & P1 arched parietal mass
            tuft_boost = 0.0038 * math.exp(-0.5 * ((abs_th - 1.38) / 0.34) ** 2) * np.clip((z + 0.015) / 0.030, 0.0, 1.0)
            thick = (0.0056 + tuft_boost) * (w ** 0.80)

            # Swept combed strands arching UP from temple and curving BACK over the ear (matching P1!)
            w_back_flow = np.clip((abs_th - 2.25) / 0.60, 0.0, 1.0)
            arch_py = py - 0.36 * max(0.0, px - 215.0) ** 1.08 - 0.42 * max(0.0, 195.0 - px) ** 1.08
            phase_side = arch_py * 0.52 + 1.4 * math.sin(px * 0.035)
            phase_back = x * 520.0 + 1.2 * math.sin(z * 32.0)
            s_side = 0.55 * math.sin(phase_side) + 0.30 * math.sin(phase_side * 1.9 + 0.8)
            s_back = 0.55 * math.sin(phase_back) + 0.30 * math.sin(phase_back * 1.9 + 0.5)
            strand = (s_side * (1.0 - w_back_flow) + s_back * w_back_flow) * 0.00085 * w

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

    # Warm medium-dark brown matching P1 (Lab L ~23..30 in Cycles lighting)
    vert_grad = 0.84 + 0.28 * np.clip((v - 0.32) / 0.35, 0.0, 1.0)
    val = np.clip(0.50 + 0.22 * fine + 0.14 * med, 0.0, 1.0)

    rgb = np.zeros((h, w, 3), dtype=np.float32)
    rgb[:, :, 0] = (82.0 + 58.0 * val) * vert_grad
    rgb[:, :, 1] = (62.0 + 46.0 * val) * vert_grad
    rgb[:, :, 2] = (50.0 + 36.0 * val) * vert_grad

    Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8)).save(os.path.join(TEX_DIR, "sal_hair.png"))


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

    # Gently de-light F1's left-to-right shading so Cycles viewer-right key light gives natural F1 shading
    delight = 1.0 + 0.080 * np.clip((344.0 - xx1.astype(np.float32)) / 220.0, -0.5, 1.0)
    f1_delit = np.clip(f1_clean * delight[:, :, None], 0, 255)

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
    pore = gaussian_filter(rng.normal(0.0, 1.0, (tex_h, tex_w)).astype(np.float32), sigma=1.8)
    pore = pore / max(np.std(pore), 1e-5)

    dome_rgb = np.array([224.0, 184.0, 162.0], dtype=np.float32)
    cheek_rgb = np.array([216.0, 170.0, 148.0], dtype=np.float32)
    neck_rgb = np.array([202.0, 156.0, 136.0], dtype=np.float32)

    t_mid = np.clip((0.03 - wz) / 0.11, 0.0, 1.0)[:, :, None]
    t_low = np.clip((-0.09 - wz) / 0.08, 0.0, 1.0)[:, :, None]
    skin_base = dome_rgb * (1.0 - t_mid) + cheek_rgb * t_mid
    skin_base = skin_base * (1.0 - t_low) + neck_rgb * t_low
    skin_base = np.clip(skin_base + 2.0 * pore[:, :, None], 0, 255)

    # Sample F1 clean on front face (strictly inside clean face skin so zero hair/ears/collar leak)
    u_f1, v_f1 = world_to_f1_px(wx, wy, wz)
    u_f1_c = np.clip(u_f1, 165.0, 525.0)
    v_f1_c = np.clip(v_f1, 52.0, 622.0)
    c_f1 = np.stack([map_coordinates(f1_delit[:, :, c], [v_f1_c, u_f1_c], order=1) for c in range(3)], axis=-1)

    m_u = np.clip((180.0 - np.abs(u_f1 - 344.0)) / 46.0, 0.0, 1.0)
    m_v_top = np.clip((v_f1 - 52.0) / 32.0, 0.0, 1.0)
    m_v_bot = np.clip((615.0 - v_f1) / 38.0, 0.0, 1.0)
    m_front = np.clip((-ny - 0.34) / 0.44, 0.0, 1.0)
    w_f1 = gaussian_filter(m_u * m_v_top * m_v_bot * m_front, sigma=6.5)

    tex = skin_base * (1.0 - w_f1[:, :, None]) + c_f1 * w_f1[:, :, None]

    # Replace ALL F1 eye-interior pixels on the head mesh with clean warm eyelid skin
    # so ZERO white sclera pixels from F1 can ever bleed onto the lower eyelid!
    for ex in (-0.036, +0.036):
        sgn = 1.0 if ex > 0 else -1.0
        dx = wx - ex
        dz = (wz - (-0.0020)) + 0.065 * (dx * sgn)
        r_e = np.sqrt((dx / 0.0185) ** 2 + (dz / 0.0085) ** 2)
        in_e = np.clip((1.06 - r_e) / 0.24, 0.0, 1.0) * np.clip((-ny - 0.35) / 0.30, 0.0, 1.0)
        lid_skin = np.array([196.0, 150.0, 130.0], dtype=np.float32)
        tex = tex * (1.0 - in_e[:, :, None]) + lid_skin[None, None, :] * in_e[:, :, None]

        # Subtle dark lashline only right along upper eyelid margin (gives crisp F1 hooded eye definition)
        r_lash = np.sqrt((dx / 0.0150) ** 2 + ((dz - 0.0020) / 0.0012) ** 2)
        in_lash = np.clip((1.0 - r_lash) / 0.35, 0.0, 1.0) * (dz > 0.0008) * np.clip((-ny - 0.45) / 0.30, 0.0, 1.0)
        lash_col = np.array([62.0, 40.0, 34.0], dtype=np.float32)
        tex = tex * (1.0 - 0.72 * in_lash[:, :, None]) + lash_col[None, None, :] * (0.72 * in_lash[:, :, None])

    # Shade recessed viewer-right mouth corner cavity dark warm interior so cigar grips cleanly into mouth!
    r_cav = np.sqrt(((wx - 0.0245) / 0.0175) ** 2 + ((wz - (-0.0672)) / 0.0110) ** 2)
    in_cav = np.clip((1.02 - r_cav) / 0.24, 0.0, 1.0) * np.clip((-ny - 0.30) / 0.35, 0.0, 1.0)
    cav_col = np.array([28.0, 14.0, 13.0], dtype=np.float32)
    tex = tex * (1.0 - 0.94 * in_cav[:, :, None]) + cav_col[None, None, :] * (0.94 * in_cav[:, :, None])

    tex_u8 = np.clip(tex, 0, 255).astype(np.uint8)
    Image.fromarray(tex_u8[::-1, :, :]).save(os.path.join(TEX_DIR, "sal_skin_multiview.png"))


def make_ear_texture():
    """Bake 256x256 packed ear skin texture with warm rosy cavity shading for glTF export."""
    sz = 256
    yy, xx = np.mgrid[0:sz, 0:sz]
    # u in [0, 1] -> ly_shaped in [-1, +1] (front to back); v in [0, 1] -> lz in [-1, +1] (bottom to top)
    ly = (xx / float(sz - 1)) * 2.0 - 1.0
    lz = 1.0 - (yy / float(sz - 1)) * 2.0

    r_hel = np.sqrt((ly * 0.96) ** 2 + (lz * 0.92) ** 2)
    hel_arc = 1.0 - 0.75 * np.exp(-0.5 * ((ly + 0.72) / 0.32) ** 2) * np.exp(-0.5 * ((lz + 0.12) / 0.45) ** 2)
    scapha = np.exp(-0.5 * ((r_hel - 0.66) / 0.10) ** 2) * hel_arc * np.where(lz > -0.55, 1.0, 0.2)

    d_concha = np.sqrt(((ly + 0.24) / 0.38) ** 2 + ((lz + 0.08) / 0.36) ** 2)
    concha = np.maximum(0.0, 1.0 - d_concha * d_concha) ** 1.3

    cav = np.clip(0.88 * concha + 0.42 * scapha, 0.0, 1.0)
    # Warm rosy skin matching F1/P1 ears, shading down into warm deep terracotta in concha bowl & scapha
    skin_rgb = np.array([218.0, 168.0, 146.0], dtype=np.float32)
    cav_rgb = np.array([142.0, 86.0, 72.0], dtype=np.float32)
    rgb = skin_rgb[None, None, :] * (1.0 - cav[:, :, None]) + cav_rgb[None, None, :] * cav[:, :, None]
    Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8)).save(os.path.join(TEX_DIR, "sal_ear.png"))


def make_iris_texture():
    sz = 1024
    yy, xx = np.mgrid[0:sz, 0:sz]
    u = (xx - sz * 0.5) / (sz * 0.5)
    v = (yy - sz * 0.5) / (sz * 0.5)
    r = np.sqrt(u * u + v * v)
    ang = np.arctan2(v, u)

    sclera = np.zeros((sz, sz, 3), dtype=np.float32)
    sclera[:, :, 0] = 232.0 - 26.0 * np.clip(r * 0.88, 0.0, 1.0)
    sclera[:, :, 1] = 224.0 - 30.0 * np.clip(r * 0.88, 0.0, 1.0)
    sclera[:, :, 2] = 218.0 - 32.0 * np.clip(r * 0.88, 0.0, 1.0)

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
    grain = gaussian_filter(rng.normal(0.0, 1.0, (h, w)).astype(np.float32), sigma=(12.0, 2.0))
    grain = grain / max(np.std(grain), 1e-5)
    tob = np.zeros((h, w, 3), dtype=np.float32)
    tob[:, :, 0] = 114.0 + 10.0 * grain
    tob[:, :, 1] = 75.0 + 7.0 * grain
    tob[:, :, 2] = 44.0 + 5.0 * grain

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

    # Textured charred grey-white ash collar near burning tip (v < 0.16)
    ash_t = np.clip((0.16 - v) / 0.14, 0.0, 1.0)
    ash_noise = gaussian_filter(rng.normal(0.0, 1.0, (h, w)).astype(np.float32), sigma=1.8)
    ash_col = np.clip(76.0 + 28.0 * ash_noise, 24, 138)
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
    c_val = np.clip(
        0.50 + 0.34 * (coals / max(coals.std(), 1e-5)) + 0.24 * (coals2 / max(coals2.std(), 1e-5)), 0.0, 1.0
    )
    ash_rim = np.clip((er - 0.70) / 0.22, 0.0, 1.0)
    glow = np.clip((0.86 - er) / 0.18, 0.0, 1.0)
    emb = np.zeros((es, es, 3), dtype=np.float32)
    emb[:, :, 0] = (32.0 + glow * (175.0 + 78.0 * c_val)) * (1.0 - 0.65 * ash_rim) + 64.0 * ash_rim
    emb[:, :, 1] = (18.0 + glow * (22.0 + 122.0 * (c_val ** 1.7))) * (1.0 - 0.72 * ash_rim) + 58.0 * ash_rim
    emb[:, :, 2] = (16.0 + glow * (4.0 + 34.0 * (c_val ** 2.8))) * (1.0 - 0.62 * ash_rim) + 54.0 * ash_rim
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
    make_ear_texture()
    make_hair_texture()
    make_iris_texture()
    make_cigar_textures()
    print("PREPARE_ALT_HEAD DONE ->", PREP_DIR)


if __name__ == "__main__":
    main()
