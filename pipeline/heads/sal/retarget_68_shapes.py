#!/usr/bin/env python3
"""Reusable 68-shape face-rig retargeter onto ANY given Sal rest head form (M185 Point 5(a) & 5(c)).

Runs natively inside Blender's embedded Python (pure numpy + bpy; zero PIL/scipy dependencies).

Takes any target rest head form:
  - Mode A (`target_spec` is a `.glb` path): loads the external rest head GLB (e.g., `sal_alt` Pass 3
    or future Pass 4 from `agent/blender-look-alt`) and extracts its `head` surface, `hair`, `ear_L`,
    `ear_R`, and packed baseColor textures.
  - Mode B (`target_spec == "sal_alt"`, default): reproduces the second take's Pass 3 volumetric rest
    form & textures locally using `sal_table.json`, F1/P1 approved art, and M165's approved
    Depth-Anything-V2-Small depth map (`out/work/try2/f1_depth_world_y.npy`) — zero extra models
    downloaded or run (M185 Point 8 compliant).

Conforms the full 68-shape ICT-FaceKit mesh (52 ARKit + 15 Meta visemes + `sal_cigarClench`, plus
28 outward-wound teeth, tongue, gums, mouth interior, eyeballs, and closing lids) onto that target
rest head form, fixes M177 5(c) jaw-open mouth-corner slits on both sides, and transfers the target
head's exact skin/ear/hair textures onto a single 1536x1536 UV atlas.
"""

from __future__ import annotations

import json
import math
import os
import struct
import tempfile

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
TABLE_PATH = os.path.join(REPO, "pipeline", "blender", "look", "sal_table.json")
APPROVED_F1 = os.path.join(REPO, "references", "approved", "VR Poker - R4 F1 - 2400x1792.png")
APPROVED_P1 = os.path.join(REPO, "references", "approved", "VR Poker - R4 P1 - 2400x1792.png")
TRY2_WORK = os.path.join(REPO, "out", "work", "try2")
RETARGET_WORK = os.path.join(REPO, "out", "work", "retarget_5a")


def _smooth(a, b, x):
    denom = b - a
    if abs(denom) < 1e-9:
        return np.zeros_like(np.asarray(x, dtype=np.float64))
    t = np.clip((x - a) / denom, 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def _load_table():
    with open(TABLE_PATH, "r", encoding="utf-8") as f:
        return json.load(f)


# ---------------------------------------------------------------------------
# Pure NumPy + bpy image / filtering helpers (zero PIL/scipy needed)
# ---------------------------------------------------------------------------
def _load_png_rgb(path: str) -> np.ndarray:
    """Load an image via bpy as top-down (H, W, 3) uint8 sRGB."""
    import bpy

    img = bpy.data.images.load(path, check_existing=False)
    w, h = img.size[0], img.size[1]
    px = np.empty(w * h * 4, dtype=np.float32)
    img.pixels.foreach_get(px)
    bpy.data.images.remove(img)
    arr = px.reshape(h, w, 4)[::-1, :, :3]  # bpy is bottom-up -> flip to top-down
    return np.clip(np.round(arr * 255.0), 0, 255).astype(np.uint8)


def _save_png_rgb(path: str, rgb_u8: np.ndarray) -> None:
    """Save a top-down (H, W, 3) uint8 sRGB array to PNG via bpy."""
    import bpy

    os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
    h, w, _ = rgb_u8.shape
    rgba = np.ones((h, w, 4), dtype=np.float32)
    rgba[:, :, :3] = rgb_u8[::-1, :, :].astype(np.float32) / 255.0  # top-down -> bpy bottom-up
    img = bpy.data.images.new("_tmp_retarget_save", width=w, height=h, alpha=False)
    img.colorspace_settings.name = "sRGB"
    img.pixels.foreach_set(rgba.ravel())
    img.filepath_raw = os.path.abspath(path)
    img.file_format = "PNG"
    img.save()
    bpy.data.images.remove(img)


def _gauss_kernel(sigma: float) -> np.ndarray:
    if sigma <= 0.1:
        return np.array([1.0], dtype=np.float64)
    rad = max(1, int(math.ceil(3.0 * sigma)))
    x = np.arange(-rad, rad + 1, dtype=np.float64)
    k = np.exp(-0.5 * (x / sigma) ** 2)
    return k / k.sum()


def _conv1d(arr: np.ndarray, k: np.ndarray, axis: int, wrap: bool = False) -> np.ndarray:
    if len(k) == 1:
        return arr.copy()
    rad = len(k) // 2
    mode = "wrap" if wrap else "edge"
    pad_w = [(0, 0)] * arr.ndim
    pad_w[axis] = (rad, rad)
    padded = np.pad(arr, pad_w, mode=mode)
    out = np.zeros_like(arr, dtype=np.float64)
    n = arr.shape[axis]
    sl = [slice(None)] * arr.ndim
    for i, w in enumerate(k):
        sl[axis] = slice(i, i + n)
        out += float(w) * padded[tuple(sl)]
    return out


def _gauss1d(arr: np.ndarray, sigma: float, wrap: bool = False) -> np.ndarray:
    return _conv1d(arr.astype(np.float64), _gauss_kernel(sigma), axis=0, wrap=wrap)


def _gauss2d(arr: np.ndarray, sigma, wrap_x: bool = False) -> np.ndarray:
    sy, sx = (sigma, sigma) if isinstance(sigma, (int, float)) else sigma
    out = _conv1d(arr.astype(np.float64), _gauss_kernel(sy), axis=0, wrap=False)
    out = _conv1d(out, _gauss_kernel(sx), axis=1, wrap=wrap_x)
    return out


def _bilinear(arr: np.ndarray, py: np.ndarray, px: np.ndarray, wrap_x: bool = False) -> np.ndarray:
    """Vectorized bilinear sample on 2D (H, W) or 3D (H, W, C) array."""
    h, w = arr.shape[:2]
    py = np.clip(py, 0.0, h - 1.00001)
    if wrap_x:
        px = np.mod(px, float(w))
    else:
        px = np.clip(px, 0.0, w - 1.00001)
    y0 = np.floor(py).astype(np.int32)
    x0 = np.floor(px).astype(np.int32)
    y1 = np.minimum(y0 + 1, h - 1)
    x1 = (x0 + 1) % w if wrap_x else np.minimum(x0 + 1, w - 1)
    fy = (py - y0).astype(np.float64)
    fx = (px - x0).astype(np.float64)
    if arr.ndim == 3:
        fy = fy[..., None]
        fx = fx[..., None]
    v00 = arr[y0, x0]
    v01 = arr[y0, x1]
    v10 = arr[y1, x0]
    v11 = arr[y1, x1]
    return (v00 * (1.0 - fx) + v01 * fx) * (1.0 - fy) + (v10 * (1.0 - fx) + v11 * fx) * fy


def _resize_rgb(img: np.ndarray, out_h: int, out_w: int) -> np.ndarray:
    h, w, _ = img.shape
    ys = np.linspace(0.0, h - 1.0, out_h)
    xs = np.linspace(0.0, w - 1.0, out_w)
    yy, xx = np.meshgrid(ys, xs, indexing="ij")
    res = _bilinear(img.astype(np.float64), yy, xx)
    return np.clip(np.round(res), 0, 255).astype(np.uint8)


# ---------------------------------------------------------------------------
# Camera & coordinate helpers matching sal_table.json (shared by Try 2 & Alt)
# ---------------------------------------------------------------------------
def _cam_params(tbl):
    f1_mpp = float(tbl["meta"]["f1_mpp"])
    mpp_p1 = 2.0 * f1_mpp * 1.132
    p1_box = tbl["p1_side"]["cut_box"]  # [1090, 150, 1460, 510]
    p1_eye_x = float(tbl["p1_side"]["points"]["eye_centre"][0])
    p1_eye_y = float(tbl["p1_side"]["points"]["eye_centre"][1])
    p1_crown_y = float(tbl["p1_side"]["origin"]["row"])
    z_crown = (p1_eye_y - p1_crown_y) * mpp_p1
    p1_cx = 0.5 * (p1_box[0] + p1_box[2])
    p1_cy = 0.5 * (p1_box[1] + p1_box[3])
    side_y_c = (p1_eye_x - p1_cx) * mpp_p1
    side_z_c = z_crown - (p1_cy - p1_crown_y) * mpp_p1
    ortho_span = float(p1_box[2] - p1_box[0]) * mpp_p1
    mpp_p1_panel = ortho_span / 600.0

    ipd_3d = 0.072
    r_eye = 0.0217
    f1_ipd_px = 188.2
    f1_mid_x = 347.4
    f1_pupil_y = 286.5
    front_span_x = ipd_3d * (700.0 / f1_ipd_px)
    front_cam_d = front_span_x * (120.0 / 36.0)
    mpp_front = front_span_x / 700.0
    cam_x = -(f1_mid_x - 350.0) * mpp_front
    cam_z = (f1_pupil_y - 370.0) * mpp_front
    cam_y = -r_eye - front_cam_d
    return dict(
        f1_mpp=f1_mpp,
        mpp_p1=mpp_p1,
        p1_box=p1_box,
        side_y_c=side_y_c,
        side_z_c=side_z_c,
        mpp_p1_panel=mpp_p1_panel,
        r_eye=r_eye,
        f1_mid_x=f1_mid_x,
        front_cam_d=front_cam_d,
        mpp_front=mpp_front,
        cam_x=cam_x,
        cam_y=cam_y,
        cam_z=cam_z,
    )


def _p1_panel_to_yz(px, py, cp):
    wy = cp["side_y_c"] + (300.0 - px) * cp["mpp_p1_panel"]
    wz = cp["side_z_c"] + (300.0 - py) * cp["mpp_p1_panel"]
    return wy, wz


def _world_to_f1_px(wx, wy, wz, cp):
    depth = np.maximum(wy - cp["cam_y"], 0.05)
    scale = cp["front_cam_d"] / depth
    u = 350.0 + ((wx - cp["cam_x"]) * scale) / cp["mpp_front"]
    v = 370.0 - ((wz - cp["cam_z"]) * scale) / cp["mpp_front"]
    return u, v


# ---------------------------------------------------------------------------
# Mode B: Build the second take's Pass 3 rest head form & textures locally
# (uses M165's approved depth-anything-v2-small relief, ZERO new models!)
# ---------------------------------------------------------------------------
def _build_profile_curves(tbl, cp):
    p1_full = _load_png_rgb(APPROVED_P1)
    pb = cp["p1_box"]
    # Keep P1's true unstretched aspect ratio (370x360 -> 600x584 vertically centered on 600x600)
    crop = p1_full[pb[1] : pb[3], pb[0] : pb[2]]
    crop_h, crop_w, _ = crop.shape
    scaled_h = int(round(600.0 * crop_h / crop_w))
    p1_res = _resize_rgb(crop, scaled_h, 600)
    bg_px = p1_res[4, 4]
    p1_side = np.broadcast_to(bg_px, (600, 600, 3)).copy()
    y_pad = (600 - scaled_h) // 2
    p1_side[y_pad : y_pad + scaled_h, :, :] = p1_res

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
            wy_back, wz = _p1_panel_to_yz(float(xs[0]), float(py), cp)
            wy_front, _ = _p1_panel_to_yz(float(xs[-1]), float(py), cp)
            zs_p1.append(wz)
            yf_p1.append(wy_front)
            yb_p1.append(wy_back)
    zs_p1 = np.array(zs_p1, dtype=np.float64)[::-1]
    yf_p1 = np.array(yf_p1, dtype=np.float64)[::-1]
    yb_p1 = np.array(yb_p1, dtype=np.float64)[::-1]

    z_top_p1 = float(zs_p1[-1]) - 0.0003
    z_grid = np.linspace(-0.205, z_top_p1 + 0.0005, 520)

    y_back = np.interp(z_grid, zs_p1, yb_p1)
    for i, z in enumerate(z_grid):
        if z < -0.068:
            t = np.clip((-0.068 - z) / 0.137, 0.0, 1.0)
            y_neck = 0.194 + 0.004 * math.exp(-0.5 * ((z - (-0.080)) / 0.013) ** 2) - 0.042 * (t ** 1.25)
            w_b = np.clip((-0.068 - z) / 0.016, 0.0, 1.0)
            w_b = w_b * w_b * (3.0 - 2.0 * w_b)
            y_back[i] = y_back[i] * (1.0 - w_b) + y_neck * w_b
    y_back = _gauss1d(y_back, 4.0)
    y_back_low = _gauss1d(y_back, 7.5)
    w_sm_b = _smooth(-0.050, -0.072, z_grid)
    y_back = y_back * (1.0 - w_sm_b) + y_back_low * w_sm_b

    y_front_exact = _gauss1d(np.interp(z_grid, zs_p1, yf_p1), 2.2)
    z_rest_ctrl = np.array(
        [-0.205, -0.184, -0.166, -0.150, -0.134, -0.118, -0.100, -0.088, -0.076, -0.066, -0.058, -0.050, -0.044]
    )
    y_rest_ctrl = np.array(
        [+0.020, +0.012, -0.004, -0.022, -0.0315, -0.0310, -0.0265, -0.0248, -0.0278, -0.0240, -0.0274, -0.0245, -0.0250]
    )
    y_front_rest = _gauss1d(np.interp(z_grid, z_rest_ctrl, y_rest_ctrl), 3.0)
    w_rest = _smooth(-0.046, -0.055, z_grid)
    y_front = _gauss1d(y_front_exact * (1.0 - w_rest) + y_front_rest * w_rest, 2.2)
    y_back = _gauss1d(y_back, 2.2)

    y_front_nonose = y_front.copy()
    mask_nose_z = (z_grid >= -0.054) & (z_grid <= 0.015)
    z_nn = z_grid[mask_nose_z]
    t_nn = (z_nn - (-0.054)) / (0.015 - (-0.054))
    y_front_nonose[mask_nose_z] = -0.0245 * (1.0 - t_nn) + (-0.0225) * t_nn + 0.0035 * np.sin(np.pi * t_nn)
    y_front_nonose = _gauss1d(y_front_nonose, 5.5)

    sil_f1 = {int(k): v for k, v in tbl["f1_front"]["silhouette_by_row"].items()}
    rows_f1 = np.arange(42, 652)
    hw_l_px = np.zeros(len(rows_f1), dtype=np.float64)
    hw_r_px = np.zeros(len(rows_f1), dtype=np.float64)
    f1_mid_x = cp["f1_mid_x"]
    for i, r in enumerate(rows_f1):
        if r in sil_f1:
            xl, xr = float(sil_f1[r][0]), float(sil_f1[r][1])
            hl = max(0.0, f1_mid_x - xl)
            hr = max(0.0, xr - f1_mid_x)
            if 435 <= r <= 545:
                hr = max(0.0, hl - 4.0)
            elif r >= 595:
                hl = hr
            hw_l_px[i] = hl
            hw_r_px[i] = hr

    idx_555 = int(np.searchsorted(rows_f1, 555))
    for arr_hw in (hw_l_px, hw_r_px):
        jaw_cap = float(arr_hw[min(idx_555, len(arr_hw) - 1)])
        for i, r in enumerate(rows_f1):
            if 65 <= r <= 185:
                t_d = math.sin(math.pi * (r - 65.0) / 120.0)
                arr_hw[i] += 1.4 * max(0.0, t_d)
            if 168 <= r <= 315:
                t_h = math.sin(math.pi * (r - 168.0) / 147.0)
                arr_hw[i] -= 5.8 * max(0.0, t_h)
            if 285 <= r <= 455:
                t_e = (r - 285.0) / (455.0 - 285.0)
                target_cheek = 214.0 * (1.0 - t_e) + 225.0 * t_e + 3.0 * math.sin(math.pi * t_e)
                arr_hw[i] = min(arr_hw[i], target_cheek)
            if 485 < r <= 560:
                t_j = math.sin(math.pi * (r - 485.0) / 75.0)
                arr_hw[i] += 1.4 * max(0.0, t_j)
            if r > 565:
                arr_hw[i] = min(arr_hw[i], jaw_cap + 1.0)
    hw_l_px = _gauss1d(hw_l_px, 5.0)
    hw_r_px = _gauss1d(hw_r_px, 5.0)

    y_mid_row = np.where(rows_f1 < 180, 0.068 - 0.010 * np.clip((rows_f1 - 43.0) / 137.0, 0.0, 1.0), 0.058)
    persp_k = (y_mid_row - cp["cam_y"]) / cp["front_cam_d"]
    z_f1 = cp["cam_z"] + (370.0 - rows_f1) * cp["mpp_front"] * persp_k
    rxl_f1 = hw_l_px * cp["mpp_front"] * persp_k
    rxr_f1 = hw_r_px * cp["mpp_front"] * persp_k

    order = np.argsort(z_f1)
    z_f1, rxl_f1, rxr_f1 = z_f1[order], rxl_f1[order], rxr_f1[order]
    rxl_grid = np.maximum(0.001, np.interp(z_grid, z_f1, rxl_f1))
    rxr_grid = np.maximum(0.001, np.interp(z_grid, z_f1, rxr_f1))

    for rx_arr in (rxl_grid, rxr_grid):
        for i, z in enumerate(z_grid):
            if z < -0.146:
                t = np.clip((-0.146 - z) / 0.042, 0.0, 1.0)
                t = t * t * (3.0 - 2.0 * t)
                rx_arr[i] = rx_arr[i] * (1.0 - t) + 0.078 * t

    rxl_grid = _gauss1d(rxl_grid, 3.5)
    rxr_grid = _gauss1d(rxr_grid, 3.5)
    return z_grid, y_front, y_front_nonose, y_back, rxl_grid, rxr_grid, z_top_p1


def _build_sal_alt_head_grid(tbl, cp):
    """Build the closed volumetric head surface matching sal_alt Pass 3 (using M165's depth map)."""
    z_grid, y_front_p1, y_front_nonose, y_back_p1, rxl_grid, rxr_grid, z_top_p1 = _build_profile_curves(tbl, cp)

    depth_path = os.path.join(TRY2_WORK, "f1_depth_world_y.npy")
    rel_f1 = -np.load(depth_path).astype(np.float64)
    rel_low = _gauss2d(rel_f1, 24.0)
    rel_detail = rel_f1 - rel_low

    n_theta = 200
    n_z = 180
    s_vals = np.linspace(0.0, 1.0, n_z)
    z_vals = -0.170 + (z_top_p1 - (-0.170)) * 0.5 * (1.0 - np.cos(np.pi * s_vals))
    thetas = np.linspace(-np.pi, np.pi, n_theta, endpoint=False)

    yf_p1_z = np.interp(z_vals, z_grid, y_front_p1)
    yf_nn_z = np.interp(z_vals, z_grid, y_front_nonose)
    yb_z = np.interp(z_vals, z_grid, y_back_p1)
    rxl_z = np.interp(z_vals, z_grid, rxl_grid)
    rxr_z = np.interp(z_vals, z_grid, rxr_grid)

    verts = np.zeros((n_z, n_theta, 3), dtype=np.float64)
    ct = np.cos(thetas)
    st = np.sin(thetas)

    for iz in range(n_z):
        z = z_vals[iz]
        yc = 0.5 * (yf_nn_z[iz] + yb_z[iz])
        ry_f = max(0.004, yc - yf_nn_z[iz])
        ry_b = max(0.004, yb_z[iz] - yc)
        rxl = max(0.004, rxl_z[iz])
        rxr = max(0.004, rxr_z[iz])
        if iz == 0 or iz == n_z - 1:
            rxl = rxr = ry_f = ry_b = 0.001

        t_jowl = np.clip((-0.025 - z) / 0.060, 0.0, 1.0)
        p_exp = 2.00 + 0.08 * t_jowl
        rx_side = np.where(st < 0.0, rxl, rxr)
        x_base = rx_side * np.sign(st) * (np.abs(st) ** (2.0 / p_exp))
        y_base = np.where(
            ct >= 0.0,
            yc - ry_f * (np.abs(ct) ** (2.0 / p_exp)),
            yc + ry_b * (np.abs(ct) ** (2.0 / p_exp)),
        )

        u_f1, v_f1 = _world_to_f1_px(x_base, y_base, np.full_like(x_base, z), cp)
        det_val = _bilinear(rel_detail, v_f1, u_f1)
        w_ang = _smooth(0.30, 0.86, ct)
        w_z_top = 0.14 + 0.86 * np.clip((0.056 - z) / 0.032, 0.0, 1.0)
        w_z_bot = np.clip((z - (-0.142)) / 0.028, 0.0, 1.0)
        y_blended = y_base - 0.95 * det_val * (w_ang * w_z_top * w_z_bot)

        if -0.054 <= z <= 0.022:
            nose_w = np.exp(-0.5 * (x_base / 0.017) ** 2) * np.clip((ct - 0.45) / 0.40, 0.0, 1.0)
            y_blended = y_blended * (1.0 - 0.94 * nose_w) + yf_p1_z[iz] * (0.94 * nose_w)

        if 0.008 <= z <= 0.044:
            brow_z = math.exp(-0.5 * ((z - 0.0245) / 0.0075) ** 2)
            brow_x = np.exp(-0.5 * ((np.abs(x_base) - 0.029) / 0.023) ** 2)
            brow_m = brow_z * brow_x * np.clip((ct - 0.45) / 0.40, 0.0, 1.0)
            y_blended = y_blended - 0.0054 * brow_m

        if -0.145 <= z <= -0.050:
            chin_w = np.exp(-0.5 * (x_base / 0.028) ** 2) * np.clip((ct - 0.50) / 0.35, 0.0, 1.0)
            y_blended = y_blended * (1.0 - 0.72 * chin_w) + yf_p1_z[iz] * (0.72 * chin_w)

        if -0.105 <= z <= -0.055:
            back_m = np.clip((-ct - 0.30) / 0.50, 0.0, 1.0)
            nape_bump = 0.0035 * math.exp(-0.5 * ((z - (-0.076)) / 0.012) ** 2)
            nape_crease = -0.0025 * math.exp(-0.5 * ((z - (-0.058)) / 0.006) ** 2)
            y_blended = y_blended + (nape_bump + nape_crease) * back_m

        verts[iz, :, 0] = x_base
        verts[iz, :, 1] = y_blended
        verts[iz, :, 2] = z

    verts[:, :, 0] = _gauss2d(verts[:, :, 0], (0.8, 0.9), wrap_x=True)
    verts[:, :, 1] = _gauss2d(verts[:, :, 1], (0.8, 0.9), wrap_x=True)

    side_m = _smooth(0.66, 1.04, np.abs(thetas))[None, :]
    dome_m = np.clip((z_vals[:, None] - 0.036) / 0.028, 0.0, 1.0)
    low_m = np.clip((-0.095 - z_vals)[:, None] / 0.035, 0.0, 1.0)
    w_sm_extra = np.clip(0.86 * side_m + 0.75 * dome_m + 0.65 * low_m, 0.0, 0.92)
    for c in range(2):
        sm_c = _gauss2d(verts[:, :, c], (3.5, 2.0), wrap_x=True)
        verts[:, :, c] = verts[:, :, c] * (1.0 - w_sm_extra) + sm_c * w_sm_extra

    for iz in range(n_z):
        z = z_vals[iz]
        x_row = verts[iz, :, 0]
        if -0.052 <= z <= 0.095:
            nw = np.exp(-0.5 * (x_row / 0.013) ** 2) * np.clip((ct - 0.65) / 0.30, 0.0, 1.0)
            verts[iz, :, 1] = verts[iz, :, 1] * (1.0 - 0.90 * nw) + yf_p1_z[iz] * (0.90 * nw)
        elif -0.145 <= z < -0.052:
            cw = np.exp(-0.5 * (x_row / 0.022) ** 2) * np.clip((ct - 0.65) / 0.30, 0.0, 1.0)
            verts[iz, :, 1] = verts[iz, :, 1] * (1.0 - 0.80 * cw) + yf_p1_z[iz] * (0.80 * cw)

    return verts


def _brow_arch_sdf(wx, wy, wz):
    """Shared F1 arched clay brow mask (geometry + albedo) for Sal.

    Returns (mask, core, furrow) in [0, 1] for any array or scalar (wx, wy, wz).
    """
    ax = np.abs(wx)
    # Fuller, wider arch centerline matching Approved F1's chunky sculpted clay brows:
    # starts near glabella (|x|=0.0095), rises to peak (+0.0275) at |x|=0.044, tapers out to |x|=0.0645.
    t_x = np.clip((ax - 0.0095) / 0.0550, 0.0, 1.0)
    z_arch = 0.0195 + 0.0080 * np.sin(math.pi * (t_x ** 0.82)) + 0.0014 * t_x
    # Slight asymmetric Sal quirk: viewer-left brow (+x) sits ~0.5mm higher at inner arch
    z_arch = z_arch + np.where(wx > 0.0, 0.0005, 0.0)
    # Chunkier F1 clay brow thickness: 6.4mm half-height at inner/mid tapering softly to 4.2mm at outer tail
    hz = 0.0064 * (1.0 - 0.34 * (t_x ** 1.45))
    dz = (wz - z_arch) / np.maximum(hz, 1e-5)

    in_x = _smooth(0.0085, 0.0135, ax) * (1.0 - _smooth(0.0600, 0.0665, ax))
    front = _smooth(0.006, -0.014, wy)
    # Crisp rounded-bevel vertical profile
    in_z = np.clip((1.05 - np.abs(dz)) / 0.28, 0.0, 1.0)
    in_z = in_z * in_z * (3.0 - 2.0 * in_z)
    mask = in_x * in_z * front
    # Raised plateau core for chunky 3D clay ridge bevel
    core = np.clip((0.94 - np.abs(dz)) / 0.42, 0.0, 1.0)
    core = (core * core * (3.0 - 2.0 * core)) * in_x * front
    # Subtle diagonal sculpted clay hair grooves sweeping outward along the brow arch
    slope_coord = ax * 220.0 - (wz - z_arch) * 135.0
    furrow = 0.5 + 0.5 * np.sin(slope_coord * 2.0 * math.pi)
    furrow = 0.65 * furrow + 0.35 * (0.5 + 0.5 * np.sin(slope_coord * 4.3 * math.pi + 1.1))
    return mask, core, furrow


def make_sal_alt_iris_texture(size=256):
    """Clean F1-matched iris + centered round black pupil + crisp upper-right pinpoint catchlight.

    Replaces the procedural mirror-glossy cornea bulge that caused a Pac-Man highlight wedge.
    """
    yy, xx = np.mgrid[0:size, 0:size]
    # u, v in [-1, 1]; v=+1 is top of eye, u=+1 is viewer-right (+X)
    u = (xx / float(size - 1)) * 2.0 - 1.0
    v = 1.0 - (yy / float(size - 1)) * 2.0
    r = np.sqrt(u * u + v * v)
    ang = np.arctan2(v, u)

    # Rich dark warm charcoal-brown iris matching Approved F1
    fibers = (
        0.5
        + 0.25 * np.sin(ang * 28.0 + r * 6.0)
        + 0.15 * np.sin(ang * 47.0 - r * 4.0)
        + 0.10 * np.cos(ang * 13.0)
    )
    inner_rgb = np.array([72.0, 52.0, 40.0], dtype=np.float64)
    mid_rgb = np.array([46.0, 34.0, 26.0], dtype=np.float64)
    limbal_rgb = np.array([18.0, 13.0, 10.0], dtype=np.float64)

    t_rad = np.clip((r - 0.42) / 0.42, 0.0, 1.0)
    iris = inner_rgb[None, None, :] * (1.0 - t_rad[:, :, None]) + mid_rgb[None, None, :] * t_rad[:, :, None]
    iris = iris * (0.86 + 0.24 * fibers[:, :, None])
    # Dark limbal ring near outer iris edge
    limbal = _smooth(0.76, 0.94, r)
    iris = iris * (1.0 - limbal[:, :, None]) + limbal_rgb[None, None, :] * limbal[:, :, None]
    # Soft blend into sclera at very outer rim
    sclera_rgb = np.array([224.0, 214.0, 204.0], dtype=np.float64)
    outer = _smooth(0.92, 1.00, r)
    rgb = iris * (1.0 - outer[:, :, None]) + sclera_rgb[None, None, :] * outer[:, :, None]

    # Clean round centered deep-black pupil (r <= 0.43)
    pupil = 1.0 - _smooth(0.41, 0.46, r)
    pupil_rgb = np.array([7.0, 6.0, 6.0], dtype=np.float64)
    rgb = rgb * (1.0 - pupil[:, :, None]) + pupil_rgb[None, None, :] * pupil[:, :, None]

    # ONE small crisp pinpoint white catchlight at viewer's upper-right (-X, +Z), cleanly outside the pupil
    d_catch = np.sqrt((u + 0.36) ** 2 + (v - 0.36) ** 2)
    catch = 1.0 - _smooth(0.065, 0.105, d_catch)
    rgb = rgb * (1.0 - catch[:, :, None]) + np.array([252.0, 250.0, 248.0])[None, None, :] * catch[:, :, None]

    # Tiny secondary subtle glint at viewer's lower-left iris edge (+X, -Z)
    d_glint = np.sqrt((u - 0.42) ** 2 + (v + 0.36) ** 2)
    glint = 0.24 * (1.0 - _smooth(0.04, 0.08, d_glint))
    rgb = rgb * (1.0 - glint[:, :, None]) + np.array([220.0, 210.0, 200.0])[None, None, :] * glint[:, :, None]

    return np.clip(np.round(rgb), 0, 255).astype(np.uint8)


def save_sal_alt_iris_texture(out_path=None, size=256):
    """Save clean F1-matched iris PNG and return its path."""
    if out_path is None:
        os.makedirs(RETARGET_WORK, exist_ok=True)
        out_path = os.path.join(RETARGET_WORK, "sal_retarget_iris.png")
    img = make_sal_alt_iris_texture(size=size)
    _save_png_rgb(out_path, img)
    return out_path


def _bake_sal_alt_skin_texture(verts, cp):
    """Bake 768x768 seamless warm F1 clay skin texture with crisp dark sculpted brows."""
    f1_clean = _load_png_rgb(os.path.join(TRY2_WORK, "f1_clean_front.png")).astype(np.float64)
    h1, w1, _ = f1_clean.shape
    yy1, xx1 = np.mgrid[0:h1, 0:w1]

    fh_med = np.median(f1_clean[105:175, 270:420].reshape(-1, 3), axis=0)
    fh_low = np.stack([_gauss2d(f1_clean[:, :, c], 18.0) for c in range(3)], axis=-1)
    fh_mask = (
        np.clip((yy1 - 58.0) / 24.0, 0.0, 1.0)
        * np.clip((208.0 - yy1) / 30.0, 0.0, 1.0)
        * np.clip((180.0 - np.abs(xx1 - 344.0)) / 40.0, 0.0, 1.0)
    )
    f1_clean = np.clip(f1_clean + 0.55 * fh_mask[:, :, None] * (fh_med[None, None, :] - fh_low), 0, 255)
    delight = 1.0 + 0.065 * np.clip((344.0 - xx1.astype(np.float64)) / 220.0, -0.5, 1.0)
    # Warm rosy-tan clay grade matching Approved F1 (avoid pale washed-out porcelain)
    warm_grade = np.array([0.94, 0.87, 0.82], dtype=np.float64)
    f1_delit = np.clip(f1_clean * delight[:, :, None] * warm_grade[None, None, :], 0, 255)

    tex_w, tex_h = 768, 768
    n_z, n_t, _ = verts.shape
    v_idx = np.linspace(0.0, n_z - 1.0, tex_h)
    u_idx = np.linspace(0.0, float(n_t), tex_w, endpoint=False)
    vv, uu = np.meshgrid(v_idx, u_idx, indexing="ij")

    wx = _bilinear(verts[:, :, 0], vv, uu, wrap_x=True)
    wy = _bilinear(verts[:, :, 1], vv, uu, wrap_x=True)
    wz = _bilinear(verts[:, :, 2], vv, uu, wrap_x=True)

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
    pore = _gauss2d(rng.normal(0.0, 1.0, (tex_h, tex_w)), 1.6, wrap_x=True)
    pore = pore / max(np.std(pore), 1e-5)

    # Rich warm tanned terracotta-peach clay tones matching F1 & P1
    dome_rgb = np.array([210.0, 156.0, 130.0], dtype=np.float64)
    cheek_rgb = np.array([202.0, 140.0, 114.0], dtype=np.float64)
    neck_rgb = np.array([186.0, 126.0, 102.0], dtype=np.float64)

    t_mid = np.clip((0.03 - wz) / 0.11, 0.0, 1.0)[:, :, None]
    t_low = np.clip((-0.09 - wz) / 0.08, 0.0, 1.0)[:, :, None]
    skin_base = dome_rgb * (1.0 - t_mid) + cheek_rgb * t_mid
    skin_base = skin_base * (1.0 - t_low) + neck_rgb * t_low
    skin_base = np.clip(skin_base + 2.2 * pore[:, :, None], 0, 255)

    u_f1, v_f1 = _world_to_f1_px(wx, wy, wz, cp)
    u_f1_c = np.clip(u_f1, 165.0, 525.0)
    v_f1_c = np.clip(v_f1, 52.0, 622.0)
    c_f1 = _bilinear(f1_delit, v_f1_c, u_f1_c)

    m_u = np.clip((180.0 - np.abs(u_f1 - 344.0)) / 46.0, 0.0, 1.0)
    m_v_top = np.clip((v_f1 - 52.0) / 32.0, 0.0, 1.0)
    # Fade F1 projection cleanly above F1's collar/under-chin shadow so zero dark patches leak under the chin
    m_v_bot = np.clip((588.0 - v_f1) / 38.0, 0.0, 1.0) * _smooth(-0.146, -0.126, wz)
    m_front = np.clip((-ny - 0.34) / 0.44, 0.0, 1.0)
    w_f1 = _gauss2d(m_u * m_v_top * m_v_bot * m_front, 5.0, wrap_x=True)

    tex = skin_base * (1.0 - w_f1[:, :, None]) + c_f1 * w_f1[:, :, None]

    # Rosy terracotta warmth on cheeks, bulbous nose tip, and under-chin crease
    cheek_blush = (
        np.exp(-0.5 * ((np.abs(wx) - 0.050) / 0.030) ** 2)
        * np.exp(-0.5 * ((wz - (-0.036)) / 0.030) ** 2)
        * np.clip((-ny - 0.22) / 0.45, 0.0, 1.0)
    )
    nose_blush = (
        np.exp(-0.5 * (wx / 0.022) ** 2)
        * np.exp(-0.5 * ((wz - (-0.032)) / 0.020) ** 2)
        * np.clip((-ny - 0.35) / 0.40, 0.0, 1.0)
    )
    blush_delta = np.array([+10.0, -4.0, -7.0], dtype=np.float64)
    tex = np.clip(tex + (cheek_blush + 0.85 * nose_blush)[:, :, None] * blush_delta[None, None, :], 0, 255)

    # Replace F1 eye-interior pixels on head skin with clean warm tanned eyelid skin
    for ex in (-0.036, +0.036):
        sgn = 1.0 if ex > 0 else -1.0
        dx = wx - ex
        dz = (wz - (-0.0004)) + 0.062 * (dx * sgn)
        r_e = np.sqrt((dx / 0.0205) ** 2 + (dz / 0.0105) ** 2)
        in_e = np.clip((1.08 - r_e) / 0.28, 0.0, 1.0) * np.clip((-ny - 0.35) / 0.30, 0.0, 1.0)
        in_e = in_e * in_e * (3.0 - 2.0 * in_e)
        lid_skin = np.array([176.0, 124.0, 102.0], dtype=np.float64)
        tex = tex * (1.0 - in_e[:, :, None]) + lid_skin[None, None, :] * in_e[:, :, None]

    # Neutralize F1's original blurry painted brows on the brow bone BEFORE painting our crisp 3D-aligned clay brows
    # so there is zero double-brow smudge halo underneath.
    old_brow_zone = (
        _smooth(0.005, 0.012, np.abs(wx))
        * (1.0 - _smooth(0.064, 0.074, np.abs(wx)))
        * _smooth(0.006, 0.014, wz)
        * (1.0 - _smooth(0.036, 0.046, wz))
        * np.clip((-ny - 0.25) / 0.35, 0.0, 1.0)
    )
    brow_skin_fill = np.array([204.0, 146.0, 120.0], dtype=np.float64)
    # Only lift darker brow pixels (leave brighter forehead skin untouched)
    dark_brow_px = np.clip((172.0 - tex.mean(axis=2)) / 52.0, 0.0, 1.0) * old_brow_zone
    tex = tex * (1.0 - dark_brow_px[:, :, None]) + brow_skin_fill[None, None, :] * dark_brow_px[:, :, None]

    # M185 5(a) Pass 3: Fuller, chunkier dark warm-brown sculpted clay brows matching F1
    brow_m, brow_core, brow_fur = _brow_arch_sdf(wx, wy, wz)
    brow_ao_m, _, _ = _brow_arch_sdf(wx, wy, wz + 0.0050)
    brow_ao = np.clip(brow_ao_m * (1.0 - brow_m), 0.0, 1.0)
    tex = tex * (1.0 - 0.16 * brow_ao[:, :, None])
    brow_ridge_rgb = np.array([106.0, 80.0, 64.0], dtype=np.float64)
    brow_groove_rgb = np.array([56.0, 40.0, 31.0], dtype=np.float64)
    brow_rgb = brow_groove_rgb[None, None, :] * (1.0 - brow_fur[:, :, None]) + brow_ridge_rgb[None, None, :] * brow_fur[:, :, None]
    b_alpha = np.clip(brow_m * 1.18, 0.0, 1.0)
    tex = tex * (1.0 - b_alpha[:, :, None]) + brow_rgb * b_alpha[:, :, None]

    return np.clip(np.round(tex[::-1, :, :]), 0, 255).astype(np.uint8)


def _make_sal_alt_hair_texture():
    """Curved swept-back sculpted clay hair grooves matching Approved P1/F1 warm brown."""
    w, h = 512, 512
    vv, uu = np.mgrid[0:h, 0:w]
    u = uu / float(w)
    v = vv / float(h)
    # Symmetric side sweep coordinate: flows curved up-and-back from temples over ear down to nape
    d_back = np.abs(u - 0.5) * 2.0  # 0 at back center, 1 at front
    # Swept-back P1 arch: rises from temple, arches over ear, sweeps smoothly down into nape
    sweep_phase = v * 15.0 + 4.2 * np.sin(math.pi * d_back) - 3.6 * (d_back ** 1.25)
    # Soft multi-frequency sculpted clay hair strands (not high-contrast zebra stripes)
    g1 = 0.5 + 0.5 * np.sin(sweep_phase * 2.0 * math.pi + 0.7 * np.sin(u * 10.0 * math.pi))
    g2 = 0.5 + 0.5 * np.sin((sweep_phase * 2.15 + 0.35) * 2.0 * math.pi - 0.5 * np.cos(u * 7.0 * math.pi))
    rng = np.random.default_rng(19)
    clay_grain = _gauss2d(rng.normal(0.0, 1.0, (h, w)), (1.8, 4.5), wrap_x=True)
    clay_grain = clay_grain / max(np.std(clay_grain), 1e-5)

    val = np.clip(0.45 * g1 + 0.30 * g2 + 0.14 * clay_grain + 0.12, 0.0, 1.0)
    vert_grad = 0.84 + 0.24 * np.clip((v - 0.25) / 0.50, 0.0, 1.0)
    ridge_rgb = np.array([116.0, 86.0, 68.0], dtype=np.float64)
    groove_rgb = np.array([62.0, 45.0, 35.0], dtype=np.float64)
    rgb = (groove_rgb[None, None, :] * (1.0 - val[:, :, None]) + ridge_rgb[None, None, :] * val[:, :, None]) * vert_grad[:, :, None]
    return np.clip(np.round(rgb), 0, 255).astype(np.uint8)


def _make_sal_alt_ear_texture():
    """Warm tanned clay ear texture with deep terracotta concha & scapha matching P1."""
    sz = 256
    yy, xx = np.mgrid[0:sz, 0:sz]
    ly = (xx / float(sz - 1)) * 2.0 - 1.0
    lz = 1.0 - (yy / float(sz - 1)) * 2.0
    r_hel = np.sqrt((ly * 0.96) ** 2 + (lz * 0.92) ** 2)
    hel_arc = 1.0 - 0.75 * np.exp(-0.5 * ((ly + 0.72) / 0.32) ** 2) * np.exp(-0.5 * ((lz + 0.12) / 0.45) ** 2)
    scapha = np.exp(-0.5 * ((r_hel - 0.66) / 0.10) ** 2) * hel_arc * np.where(lz > -0.55, 1.0, 0.2)
    d_concha = np.sqrt(((ly + 0.24) / 0.38) ** 2 + ((lz + 0.08) / 0.36) ** 2)
    concha = np.maximum(0.0, 1.0 - d_concha * d_concha) ** 1.25
    cav = np.clip(0.95 * concha + 0.58 * scapha, 0.0, 1.0)
    skin_rgb = np.array([202.0, 140.0, 114.0], dtype=np.float64)
    cav_rgb = np.array([108.0, 56.0, 44.0], dtype=np.float64)
    rgb = skin_rgb[None, None, :] * (1.0 - cav[:, :, None]) + cav_rgb[None, None, :] * cav[:, :, None]
    return np.clip(np.round(rgb), 0, 255).astype(np.uint8)


def build_sal_neck_mesh(target_form, H_verts, H_part, H_shapes, rough=False):
    """Build a lean outward-wound sculpted double-chin + sturdy neck mesh matching Approved P1.

    Tucks smoothly inside the lower jaw/nape from z=-0.095 down to the collar at z=-0.205,
    eliminating the floating chin cutoff while staying clear of jawOpen and rough decimation.
    """
    tbl = _load_table()
    cp = _cam_params(tbl)
    z_grid, y_front_p1, _y_front_nonose, y_back_p1, rxl_grid, rxr_grid, _z_top_p1 = _build_profile_curves(tbl, cp)
    n_z = 5 if rough else 16
    n_t = 16 if rough else 32
    zs = np.linspace(-0.205, -0.102, n_z)
    thetas = np.linspace(0.0, 2.0 * math.pi, n_t, endpoint=False)

    verts = np.zeros((n_z, n_t, 3), dtype=np.float64)
    for iz, z in enumerate(zs):
        yf_raw = float(np.interp(z, z_grid, y_front_p1))
        yb_raw = float(np.interp(z, z_grid, y_back_p1))
        rxl_raw = float(np.interp(z, z_grid, rxl_grid))
        rxr_raw = float(np.interp(z, z_grid, rxr_grid))
        # Match HeadHull's back/side contour smoothly around z=-0.145..-0.105 so zero horizontal lip appears,
        # while keeping the FRONT top ring cleanly below the mouth cavity (z <= -0.102) and tucked behind the chin!
        front_tuck = float(_smooth(-0.172, -0.130, z))
        yf = yf_raw * (1.0 - front_tuck) + max(yf_raw + 0.024, -0.018) * front_tuck
        # Keep back nape flush with ICT's lower nape rim (~0.202 at z=-0.105) and flow smoothly
        # down along P1's sturdy collar contour (~0.208 at z=-0.205), tucking gently inward only on
        # the top hidden ring so zero horizontal notch and zero fin appear at z ~ -0.105!
        top_t = float(_smooth(-0.114, -0.102, z))
        back_rise_z = float(_smooth(-0.150, -0.102, z))
        t_down = float(np.clip((-0.102 - z) / 0.103, 0.0, 1.0))
        yb_p1_neck = 0.204 + 0.014 * (t_down ** 1.15) - 0.002 * float(_smooth(-0.112, -0.102, z))
        yb = max(yb_raw, yb_p1_neck)
        # Hefty Sal double-chin fullness cleanly below the chin roll (z in [-0.184, -0.145])
        dc = float(np.exp(-0.5 * ((z - (-0.164)) / 0.017) ** 2))
        rx_bridge = 1.0 + 0.045 * float(_smooth(-0.175, -0.115, z))
        for it, th in enumerate(thetas):
            s = math.sin(th)
            c = math.cos(th)
            back_w = max(0.0, -c) ** 1.25
            tuck = 1.0 - 0.14 * top_t * (1.0 - 0.78 * back_w)
            rx = (rxl_raw if s >= 0.0 else rxr_raw) * tuck * rx_bridge
            yc = 0.5 * (yf + yb)
            ry_f = max(yc - yf, 0.020) * tuck
            ry_b = max(yb - yc, 0.020) * (1.0 - 0.03 * top_t * back_w)
            ry = ry_f if c >= 0.0 else ry_b
            front_w = max(0.0, c) ** 1.4
            x = rx * s * (1.0 + 0.03 * dc * front_w)
            y = yc - ry * c - 0.0052 * dc * front_w
            # Raise back half of top neck rim smoothly inside ICT's nape (front stays <= -0.102 below mouth!)
            z_eff = z + 0.016 * back_rise_z * back_w
            verts[iz, it] = (x, y, z_eff)

    V = verts.reshape(n_z * n_t, 3)
    polys = []
    # Outward-wound side quads only (no high-valence pole fans -> zero rough-decimate flips!)
    for iz in range(n_z - 1):
        for it in range(n_t):
            it1 = (it + 1) % n_t
            a = iz * n_t + it
            b = iz * n_t + it1
            c = (iz + 1) * n_t + it
            d = (iz + 1) * n_t + it1
            polys.append((a, b, d, c))

    # Smooth jawOpen / mouth-open follow on upper front double-chin so jawOpen stays 100% clean
    deltas = {k: np.zeros((len(V), 3), dtype=np.float64) for k in H_shapes}
    chin_sel = (H_part == "skin") & (np.abs(H_verts[:, 0]) < 0.035) & (H_verts[:, 2] < -0.118) & (H_verts[:, 1] < -0.020)
    if chin_sel.any():
        front_w = _smooth(0.025, -0.045, V[:, 1]) * (1.0 - _smooth(0.055, 0.088, np.abs(V[:, 0])))
        z_follow = _smooth(-0.182, -0.125, V[:, 2])
        w_follow = (front_w * z_follow)[:, None]
        for k in ("jawOpen", "jawForward", "jawLeft", "jawRight", "viseme_aa", "viseme_O", "viseme_oh"):
            if k in H_shapes:
                c_disp = H_shapes[k][chin_sel].mean(axis=0)
                deltas[k] = w_follow * (0.78 * c_disp[None, :])

    return V, polys, deltas


def _grid_to_tri_mesh(grid_verts):
    n_z, n_t, _ = grid_verts.shape
    V = grid_verts.reshape(-1, 3).astype(np.float64)
    iz = np.repeat(np.arange(n_z), n_t)
    it = np.tile(np.arange(n_t), n_z)
    uvs = np.column_stack([it / float(n_t), iz / float(n_z - 1)]).astype(np.float64)
    tris = []
    for r in range(n_z - 1):
        base0 = r * n_t
        base1 = (r + 1) * n_t
        for c in range(n_t):
            c2 = (c + 1) % n_t
            a, b, d, e = base0 + c, base0 + c2, base1 + c2, base1 + c
            tris.append((a, b, d))
            tris.append((a, d, e))
    return V, np.array(tris, dtype=np.int32), uvs


def build_sal_alt_target_form():
    """Build the default second-take Pass 3 TargetForm dict without any extra ML model."""
    tbl = _load_table()
    cp = _cam_params(tbl)
    grid_verts = _build_sal_alt_head_grid(tbl, cp)
    skin_img = _bake_sal_alt_skin_texture(grid_verts, cp)
    V, tris, uvs = _grid_to_tri_mesh(grid_verts)
    return dict(
        source="sal_alt_pass3_local",
        head_verts=V,
        head_tris=tris,
        head_uvs=uvs,
        skin_img=skin_img,
        hair_img=_make_sal_alt_hair_texture(),
        ear_img=_make_sal_alt_ear_texture(),
        eye_L=np.array([+0.036, +0.0130, +0.0005], dtype=np.float64),
        eye_R=np.array([-0.036, +0.0130, +0.0005], dtype=np.float64),
        eye_r=0.0217,
    )


# ---------------------------------------------------------------------------
# Mode A: Load ANY external rest head GLB into the exact same TargetForm dict
# ---------------------------------------------------------------------------
def load_target_form_from_glb(glb_path: str):
    """Load any rest head `.glb` (e.g., sal_alt Pass 3 or Pass 4) as a TargetForm."""
    with open(glb_path, "rb") as f:
        raw = f.read()
    magic, _ver, _length = struct.unpack_from("<III", raw, 0)
    if magic != 0x46546C67:
        raise ValueError(f"Not a valid GLB file: {glb_path}")
    at = 12
    js = None
    blob = None
    while at < len(raw):
        clen, ctype = struct.unpack_from("<II", raw, at)
        body = raw[at + 8 : at + 8 + clen]
        if ctype == 0x4E4F534A:
            js = json.loads(body.decode("utf-8"))
        elif ctype == 0x004E4942:
            blob = body
        at += 8 + clen
    if js is None or blob is None:
        raise ValueError(f"Missing JSON or BIN chunk in {glb_path}")

    comp_dtype = {
        5126: np.float32,
        5125: np.uint32,
        5123: np.uint16,
        5122: np.int16,
        5121: np.uint8,
        5120: np.int8,
    }
    type_n = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}

    def read_acc(idx):
        a = js["accessors"][idx]
        bv = js["bufferViews"][a["bufferView"]]
        dt = comp_dtype[a["componentType"]]
        n = type_n[a["type"]]
        off = bv.get("byteOffset", 0) + a.get("byteOffset", 0)
        arr = np.frombuffer(blob, dtype=dt, count=a["count"] * n, offset=off).copy()
        return arr.reshape(a["count"], n) if n > 1 else arr

    def read_tex(mat_idx):
        if mat_idx is None:
            return None
        mat = js["materials"][mat_idx]
        ti = mat.get("pbrMetallicRoughness", {}).get("baseColorTexture", {}).get("index")
        if ti is None:
            return None
        img_idx = js["textures"][ti]["source"]
        im_def = js["images"][img_idx]
        bv = js["bufferViews"][im_def["bufferView"]]
        off = bv.get("byteOffset", 0)
        data = blob[off : off + bv["byteLength"]]
        ext = ".png" if "png" in im_def.get("mimeType", "png") else ".jpg"
        with tempfile.NamedTemporaryFile(suffix=ext, delete=False) as tf:
            tf.write(data)
            tmp_path = tf.name
        try:
            return _load_png_rgb(tmp_path)
        finally:
            if os.path.exists(tmp_path):
                os.unlink(tmp_path)

    def to_blender(P):
        out = np.empty_like(P, dtype=np.float64)
        out[:, 0] = P[:, 0]
        out[:, 1] = -P[:, 2]
        out[:, 2] = P[:, 1]
        return out

    meshes = {m.get("name", f"mesh_{i}"): (i, m) for i, m in enumerate(js.get("meshes", []))}
    head_key = "head" if "head" in meshes else next(
        (k for k in meshes if "head" in k.lower()), next(iter(meshes))
    )
    _, hm = meshes[head_key]
    pr = hm["primitives"][0]
    V = to_blender(read_acc(pr["attributes"]["POSITION"]))
    uvs = read_acc(pr["attributes"]["TEXCOORD_0"]).astype(np.float64) if "TEXCOORD_0" in pr["attributes"] else np.zeros((len(V), 2))
    idx = read_acc(pr["indices"]).astype(np.int32).reshape(-1, 3)
    skin_img = read_tex(pr.get("material"))
    if skin_img is None:
        skin_img = np.full((64, 64, 3), [218, 166, 142], dtype=np.uint8)

    hair_img = _make_sal_alt_hair_texture()
    ear_img = _make_sal_alt_ear_texture()
    for name, (_, m) in meshes.items():
        tex = read_tex(m["primitives"][0].get("material"))
        if tex is not None:
            if "hair" in name.lower():
                hair_img = tex
            elif "ear" in name.lower():
                ear_img = tex

    return dict(
        source=os.path.abspath(glb_path),
        head_verts=V,
        head_tris=idx,
        head_uvs=uvs,
        skin_img=skin_img,
        hair_img=hair_img,
        ear_img=ear_img,
        eye_L=np.array([+0.036, +0.0130, +0.0005], dtype=np.float64),
        eye_R=np.array([-0.036, +0.0130, +0.0005], dtype=np.float64),
        eye_r=0.0217,
    )


def load_target_form(target_spec: str | None = None):
    if target_spec and target_spec not in ("sal_alt", "default"):
        if os.path.isfile(target_spec):
            return load_target_form_from_glb(target_spec)
        raise FileNotFoundError(f"Target form GLB not found: {target_spec}")
    return build_sal_alt_target_form()


# ---------------------------------------------------------------------------
# Geometry helpers for smooth surface conformance & shape retargeting
# ---------------------------------------------------------------------------
def _build_adj(n_verts, polys):
    adj = [set() for _ in range(n_verts)]
    for p in polys:
        k = len(p)
        for i in range(k):
            a, b = p[i], p[(i + 1) % k]
            adj[a].add(b)
            adj[b].add(a)
    return [list(s) for s in adj]


def _laplacian_smooth(W, adj, weights, iters=3, lam=0.25):
    X = W.copy()
    active = np.where(weights > 1e-4)[0]
    for _ in range(iters):
        Y = X.copy()
        for i in active:
            nb = adj[i]
            if not nb:
                continue
            avg = X[nb].mean(axis=0)
            w = float(weights[i]) * lam
            Y[i] = X[i] * (1.0 - w) + avg * w
        X = Y
    return X


def _compute_vertex_normals(W, polys):
    N = np.zeros_like(W, dtype=np.float64)
    for p in polys:
        v0, v1, v2 = W[p[0]], W[p[1]], W[p[2]]
        fn = np.cross(v1 - v0, v2 - v0)
        for i in p:
            N[i] += fn
    lens = np.linalg.norm(N, axis=1, keepdims=True)
    return N / np.maximum(lens, 1e-12)


# ---------------------------------------------------------------------------
# Core reusable step: Conform ICT-FaceKit 68-shape mesh onto TargetForm
# ---------------------------------------------------------------------------
def retarget_ict_onto_target_form(W, part, polys, eyes, shapes, target_form):
    """Conform ICT-FaceKit `W` (with all 68 `shapes`) onto `target_form` cleanly."""
    from mathutils import Vector
    from mathutils.bvhtree import BVHTree

    W_old = W.copy()
    W = W.copy()
    skin = part == "skin"
    sk_idx = np.where(skin)[0]
    adj = _build_adj(len(W), polys)
    N0 = _compute_vertex_normals(W, polys)

    t_verts = [tuple(v) for v in target_form["head_verts"]]
    t_tris = [tuple(int(x) for x in t) for t in target_form["head_tris"]]
    bvh = BVHTree.FromPolygons(t_verts, t_tris)

    # 1. Preserve the ICT-FaceKit mouth opening & upper/lower lip roll cleanly so lip thickness
    #    and outward normal winding are NEVER crushed (guarantees tests/look.lip.test.ts = 0 px!).
    mouth_inner = (
        skin
        & (np.abs(W[:, 0]) < 0.048)
        & (W[:, 2] > -0.095)
        & (W[:, 2] < -0.042)
        & ((W[:, 1] > -0.015) | (N0[:, 1] > 0.10))
    )
    mouth_preserve = (
        skin.astype(np.float64)
        * (1.0 - _smooth(0.032, 0.062, np.abs(W[:, 0])))
        * _smooth(-0.104, -0.082, W[:, 2])
        * (1.0 - _smooth(-0.048, -0.028, W[:, 2]))
        * _smooth(0.025, -0.008, W[:, 1])
    )
    mouth_preserve = np.where(mouth_inner, 1.0, mouth_preserve)

    # 2. Preserve ICT-FaceKit eyelid sockets (including inner socket & back wall!) 100% intact relative to eyeballs
    #    so ray-casting onto closed target_form NEVER pulls eye-socket skin forward in front of the pupils!
    eye_preserve = np.zeros(len(W), dtype=np.float64)
    for side in ("L", "R"):
        ec = eyes[side]["c"]
        dx = (W[:, 0] - ec[0]) / 0.0255
        dz = (W[:, 2] - ec[2]) / 0.0175
        r = np.sqrt(dx * dx + dz * dz)
        front_w = _smooth(0.058, 0.032, W[:, 1])
        w_e = (1.0 - _smooth(0.95, 1.85, r)) * front_w
        eye_preserve = np.maximum(eye_preserve, w_e)

    # Compute target head interior centerline (star-shaped ray origin for fold-proof projection!)
    tv = target_form["head_verts"]
    yc_target = float(0.5 * (tv[:, 1].min() + tv[:, 1].max()))
    zc_min = float(tv[:, 2].min()) + 0.035
    zc_max = float(tv[:, 2].max()) - 0.035

    def _ray_target(p):
        oz = float(np.clip(p[2], zc_min, zc_max))
        orig = Vector((0.0, yc_target, oz))
        ray = Vector((float(p[0]), float(p[1]) - yc_target, float(p[2]) - oz))
        rlen = ray.length
        if rlen < 1e-6:
            return None
        ray.normalize()
        loc, _nrm, _fi, _dist = bvh.ray_cast(orig, ray, 0.5)
        if loc is None:
            loc, _nrm, _fi, _dist = bvh.find_nearest(Vector((float(p[0]), float(p[1]), float(p[2]))))
        if loc is None:
            return None
        return np.array([loc.x, loc.y, loc.z], dtype=np.float64)

    # Measure coherent Y shift from ICT-FaceKit lip front to target_form lip front via ray-cast
    lip_probe = (
        skin
        & (~mouth_inner)
        & (np.abs(W[:, 0]) < 0.024)
        & (W[:, 2] > -0.074)
        & (W[:, 2] < -0.056)
        & (W[:, 1] < -0.014)
    )
    mouth_shift = np.zeros(3, dtype=np.float64)
    if lip_probe.any():
        probe_c = W[lip_probe].mean(axis=0)
        q_m = _ray_target(np.array([0.0, probe_c[1], probe_c[2]], dtype=np.float64))
        if q_m is not None:
            mouth_shift[1] = np.clip(float(q_m[1]) - float(probe_c[1]), -0.012, 0.012)

    # 3. Fold-proof radial ray-cast projection onto target_form, smoothly blending into
    #    preserved eye rings & coherent mouth unit (zero tangential sliding -> zero folds!)
    W_proj = W.copy()
    for i in sk_idx:
        p = W[i]
        w_e = float(eye_preserve[i])
        w_m = float(mouth_preserve[i])
        w_keep = max(w_e, w_m)
        if w_keep >= 0.999:
            W_proj[i] = p + (mouth_shift if w_m >= w_e else 0.0)
            continue
        q = _ray_target(p)
        if q is None:
            continue
        p_ref = p + mouth_shift * (w_m / max(w_keep, 1e-6)) if w_m > 0.0 else p
        W_proj[i] = p_ref * w_keep + q * (1.0 - w_keep)

    # Smooth the displacement field delta = W_proj - W_old (C2 transition with ZERO cliffs on rough/film!)
    delta = W_proj - W_old
    keep_mask = np.maximum(eye_preserve, mouth_preserve)

    # M185 5(a) Pass 3 — Add fuller 3D raised clay brow ridges, rounded slightly drooping P1 nose bulb,
    # and smooth lower nape/chin-rim tuck into `delta` BEFORE Laplacian smoothing so both `film` AND
    # decimated `rough` stay 100% fold-free (0 backface px)!
    brow_m, brow_core, brow_fur = _brow_arch_sdf(W_proj[:, 0], W_proj[:, 1], W_proj[:, 2])
    brow_lift = skin.astype(np.float64) * (0.0046 * brow_core + 0.0010 * brow_m + 0.0004 * brow_core * brow_fur)
    delta[:, 1] -= brow_lift
    delta[:, 2] += skin.astype(np.float64) * (0.0008 * brow_core)
    delta[:, 0] += np.sign(W_proj[:, 0]) * (0.14 * brow_lift)

    # Fuller, rounder, slightly drooping P1 lower nose bulb
    nose_ball = (
        skin.astype(np.float64)
        * (1.0 - keep_mask)
        * np.exp(-0.5 * (W_proj[:, 0] / 0.0185) ** 2)
        * np.exp(-0.5 * ((W_proj[:, 2] - (-0.0395)) / 0.0125) ** 2)
        * _smooth(0.000, -0.038, W_proj[:, 1])
    )
    delta[:, 1] -= 0.0086 * nose_ball
    delta[:, 2] -= 0.0084 * nose_ball
    delta[:, 0] += np.sign(W_proj[:, 0]) * 0.0038 * nose_ball * _smooth(0.003, 0.015, np.abs(W_proj[:, 0]))
    # Softly round the slightly pointed upper-tip apex so side profile reads as a plump rounded P1 bulb
    nose_apex = (
        skin.astype(np.float64)
        * (1.0 - keep_mask)
        * np.exp(-0.5 * (W_proj[:, 0] / 0.0125) ** 2)
        * np.exp(-0.5 * ((W_proj[:, 2] - (-0.0235)) / 0.0070) ** 2)
        * _smooth(-0.042, -0.072, W_proj[:, 1])
    )
    delta[:, 1] += 0.0022 * nose_apex
    delta[:, 2] -= 0.0036 * nose_apex

    # M185 5(a) Pass 5: Lower the very top of the bald crown dome (~4.8mm) and round out the upper
    # temples (~3.4mm) so the front skull reads as F1's broader dome rather than slightly egg-shaped.
    crown_top = (
        skin.astype(np.float64)
        * (1.0 - keep_mask)
        * _smooth(0.042, 0.108, W_proj[:, 2])
        * np.exp(-0.5 * (W_proj[:, 0] / 0.072) ** 2)
    )
    delta[:, 2] -= 0.0048 * crown_top
    temple_round = (
        skin.astype(np.float64)
        * (1.0 - keep_mask)
        * np.exp(-0.5 * ((W_proj[:, 2] - 0.062) / 0.026) ** 2)
        * _smooth(0.028, 0.066, np.abs(W_proj[:, 0]))
        * (1.0 - _smooth(0.092, 0.112, W_proj[:, 2]))
    )
    delta[:, 0] += np.sign(W_proj[:, 0]) * 0.0034 * temple_round

    # M185 5(a) Pass 4-5: Smoothly tuck ICT's bottom-back nape AND sub-ear side rim gently onto the
    # P1 neck contour so the nape-to-neck transition flows cleanly with zero horizontal notch or fin!
    nape_tuck = (
        skin.astype(np.float64)
        * (1.0 - keep_mask)
        * _smooth(-0.088, -0.124, W_proj[:, 2])
        * _smooth(0.015, 0.090, W_proj[:, 1])
    )
    delta[:, 1] -= 0.007 * nape_tuck
    delta[:, 0] -= 0.08 * W_proj[:, 0] * nape_tuck
    delta[:, 2] -= 0.006 * nape_tuck

    side_rim_tuck = (
        skin.astype(np.float64)
        * (1.0 - keep_mask)
        * _smooth(-0.108, -0.140, W_proj[:, 2])
        * _smooth(-0.010, 0.045, W_proj[:, 1])
    )
    delta[:, 0] -= 0.10 * W_proj[:, 0] * side_rim_tuck
    delta[:, 1] -= 0.005 * side_rim_tuck

    chin_rim = (
        skin.astype(np.float64)
        * (1.0 - keep_mask)
        * _smooth(-0.136, -0.156, W_proj[:, 2])
        * _smooth(0.035, -0.025, W_proj[:, 1])
    )
    delta[:, 1] += 0.0065 * chin_rim

    delta_sm_w = skin.astype(np.float64) * (1.0 - 0.85 * keep_mask) * (1.0 - 0.65 * brow_core)
    delta = _laplacian_smooth(delta, adj, delta_sm_w, iters=6, lam=0.35)
    # Restore exact 100% preservation on inner eyes and inner mouth so blink & lip roll stay crisp
    hard_eye = eye_preserve > 0.92
    hard_mouth = mouth_preserve > 0.92
    delta[hard_eye] = 0.0
    delta[hard_mouth] = mouth_shift
    W = W_old + delta

    # Move mouth interior, teeth, gums, and tongue by the exact same coherent mouth_shift
    mouth_parts = np.isin(part, ("teeth_upper", "teeth_lower", "tongue", "gums", "mouth_interior"))
    W[mouth_parts] += mouth_shift

    # M177 5(c) ROOT FIX: Stitch `mouth_interior` seamlessly to its connected `skin` lip-seam
    # boundary! Asymmetric rest-lip shaping (Sal's downturned viewer-left corner) can leave
    # `mouth_interior` seam vertices >10mm away from their directly connected `skin` neighbors,
    # creating a stretched dark-striped bridge across the viewer-left corner when `jawOpen` opens.
    # Harmonically diffusing boundary offsets into `mouth_interior` eliminates the bridge completely.
    mi_mask = part == "mouth_interior"
    mi_idx = np.where(mi_mask)[0]
    if len(mi_idx) > 0:
        mi_boundary = []
        mi_target = {}
        for vi in mi_idx:
            sk_nbs = [u for u in adj[vi] if skin[u]]
            if sk_nbs:
                mi_boundary.append(vi)
                s_mean = W[sk_nbs].mean(axis=0)
                # Place the inner seam vertex cleanly 1.6mm behind its connected skin lip rim
                mi_target[vi] = s_mean + np.array([0.0, 0.0016, 0.0], dtype=np.float64)
        if mi_boundary:
            dm = np.zeros((len(W), 3), dtype=np.float64)
            fixed = np.zeros(len(W), dtype=bool)
            for vi in mi_boundary:
                dm[vi] = mi_target[vi] - W[vi]
                fixed[vi] = True
            mi_interior = [vi for vi in mi_idx if not fixed[vi]]
            # Harmonic diffusion into the mouth bag (25 iterations, deep throat smoothly decays to 0)
            for _ in range(25):
                dm_new = dm.copy()
                for vi in mi_interior:
                    nbs = [u for u in adj[vi] if mi_mask[u]]
                    if nbs:
                        # Deep back of mouth (y > 0.035) gently anchors toward 0
                        anchor = float(_smooth(0.025, 0.060, W[vi, 1]))
                        dm_new[vi] = (1.0 - 0.35 * anchor) * dm[nbs].mean(axis=0)
                dm = dm_new
            W[mi_idx] += dm[mi_idx]

    # M177 5(c) FIX: Smooth mouth-corner hinge diffusion on jaw/mouth opening shapes
    # so BOTH viewer-left and viewer-right corners open cleanly with ZERO black ragged slit!
    corner_band = (
        skin.astype(np.float64)
        * _smooth(0.022, 0.030, np.abs(W[:, 0]))
        * (1.0 - _smooth(0.042, 0.052, np.abs(W[:, 0])))
        * _smooth(-0.086, -0.074, W[:, 2])
        * (1.0 - _smooth(-0.056, -0.046, W[:, 2]))
        * _smooth(0.015, -0.010, W[:, 1])
    )
    jaw_shapes = [
        "jawOpen",
        "mouthLowerDownLeft",
        "mouthLowerDownRight",
        "mouthSmileLeft",
        "mouthSmileRight",
        "mouthStretchLeft",
        "mouthStretchRight",
        "mouthFrownLeft",
        "mouthFrownRight",
        "viseme_aa",
        "viseme_O",
        "viseme_E",
        "viseme_U",
        "viseme_I",
        "viseme_oh",
        "viseme_ou",
    ]
    active_c = np.where(corner_band > 1e-4)[0]
    for k in jaw_shapes:
        if k not in shapes:
            continue
        d = shapes[k].copy()
        for _ in range(5):
            dn = d.copy()
            for i in active_c:
                nb = adj[i]
                if not nb:
                    continue
                avg = d[nb].mean(axis=0)
                w = float(corner_band[i]) * 0.38
                dn[i] = d[i] * (1.0 - w) + avg * w
            d = dn
        # Also keep mouth_interior boundary deltas stitched to skin deltas during jawOpen!
        if len(mi_idx) > 0:
            for vi in mi_idx:
                sk_nbs = [u for u in adj[vi] if skin[u]]
                if sk_nbs:
                    d[vi] = d[sk_nbs].mean(axis=0)
        shapes[k] = d

    return W, shapes


# ---------------------------------------------------------------------------
# Exact Texture Transfer: bake TargetForm's skin/ear/hair onto ICT UV atlas
# ---------------------------------------------------------------------------
def _sample_image_bilinear(img, u, v):
    h, w, _ = img.shape
    px = np.clip(u * (w - 1), 0.0, w - 1.0)
    py = np.clip((1.0 - v) * (h - 1), 0.0, h - 1.0)
    return _bilinear(img.astype(np.float64), py, px).astype(np.float32)


def assign_retargeted_uvs_and_bake_albedo(
    H,
    clay_colors,
    target_form,
    out_png_path,
    tex_size=1536,
    ear_poly_range=None,
    hair_poly_range=None,
    neck_poly_range=None,
):
    """Assign clean UVs and bake `target_form`'s exact skin/ear/hair/neck textures onto a 1536x1536 PNG."""
    from mathutils import Vector
    from mathutils.bvhtree import BVHTree

    import try2_head as TRY2

    V = H["verts"]
    polys = H["polys"]
    part = H["part"]
    old_uvs = H["uvs"]
    S = tex_size
    N = _compute_vertex_normals(V, polys)

    part_names = ["skin", "ear", "hair", "mouth_interior", "gums", "tongue", "teeth_upper", "teeth_lower"]
    new_uvs = []
    parts_poly = []

    e0, e1 = ear_poly_range if ear_poly_range else (-1, -1)
    h0, h1 = hair_poly_range if hair_poly_range else (-1, -1)
    n0, n1 = neck_poly_range if neck_poly_range else (-1, -1)

    if e0 >= 0 and e1 > e0:
        ear_vidx = sorted({vi for pi in range(e0, e1) for vi in polys[pi]})
        ear_y0, ear_y1 = float(V[ear_vidx, 1].min()), float(V[ear_vidx, 1].max())
        ear_z0, ear_z1 = float(V[ear_vidx, 2].min()), float(V[ear_vidx, 2].max())
    else:
        ear_y0, ear_y1 = 0.050, 0.122
        ear_z0, ear_z1 = -0.075, 0.015
    hair_z0, hair_z1 = -0.060, 0.068
    y_c_hair = 0.110

    mouth_uv_boxes = {
        "mouth_interior": (0.75, 0.79, 0.02, 0.18),
        "gums": (0.80, 0.84, 0.02, 0.18),
        "tongue": (0.85, 0.89, 0.02, 0.18),
        "teeth_upper": (0.90, 0.94, 0.02, 0.18),
        "teeth_lower": (0.95, 0.99, 0.02, 0.18),
    }

    for pi, p in enumerate(polys):
        if e0 <= pi < e1:
            pid = 1
            pts_e = V[list(p)]
            fn_e = np.cross(pts_e[1] - pts_e[0], pts_e[2] - pts_e[0])
            fn_e_len = float(np.linalg.norm(fn_e))
            if fn_e_len > 1e-12:
                fn_e = fn_e / fn_e_len
            is_left = V[p[0], 0] >= 0.0
            is_back = float(fn_e[1]) > 0.25
            if is_left:
                u_lo, u_hi = (0.742, 0.800) if not is_back else (0.806, 0.862)
            else:
                u_lo, u_hi = (0.872, 0.930) if not is_back else (0.936, 0.992)
            uvp = []
            for vi in p:
                ty = np.clip((V[vi, 1] - ear_y0) / max(ear_y1 - ear_y0, 1e-5), 0.0, 1.0)
                tz = np.clip((V[vi, 2] - ear_z0) / max(ear_z1 - ear_z0, 1e-5), 0.0, 1.0)
                uvp.append((float(u_lo + ty * (u_hi - u_lo)), float(0.22 + tz * 0.27)))
            new_uvs.append(tuple(uvp))
            parts_poly.append(pid)
        elif h0 <= pi < h1:
            pid = 2
            pts_p = V[list(p)]
            ctr_p = pts_p.mean(axis=0)
            fn = np.cross(pts_p[1] - pts_p[0], pts_p[2] - pts_p[0])
            fn_len = float(np.linalg.norm(fn))
            if fn_len > 1e-12:
                fn = fn / fn_len
            rad_dir = np.array([ctr_p[0], ctr_p[1] - y_c_hair, 0.0])
            rad_len = float(np.linalg.norm(rad_dir))
            rad_unit = rad_dir / max(rad_len, 1e-8)
            is_outer = float(np.dot(fn, rad_unit)) > -0.58 and rad_len > 0.035
            if is_outer:
                uvp = []
                for vi in p:
                    th = math.atan2(V[vi, 0], V[vi, 1] - y_c_hair)
                    tu = np.clip(0.5 + th / (2.0 * math.radians(130.0)), 0.0, 1.0)
                    tv = np.clip((V[vi, 2] - hair_z0) / (hair_z1 - hair_z0), 0.0, 1.0)
                    uvp.append((float(0.750 + tu * 0.240), float(0.63 + tv * 0.35)))
                new_uvs.append(tuple(uvp))
            else:
                new_uvs.append(tuple((0.735, 0.615) for _ in p))
            parts_poly.append(pid)
        elif n0 <= pi < n1:
            pid = 0
            uvp = []
            # Cylindrical wrap around neck axis (x, y - 0.030) with seam at back (+Y)
            # Avoid wrap-around stretching by keeping angles consistent per polygon
            ths = [math.atan2(V[vi, 0], -(V[vi, 1] - 0.030)) for vi in p]
            if max(ths) - min(ths) > math.pi:
                ths = [t + 2.0 * math.pi if t < 0.0 else t for t in ths]
            for vi, th in zip(p, ths):
                tu = np.clip((th + math.pi) / (2.0 * math.pi), 0.0, 1.0)
                tv = np.clip((V[vi, 2] - (-0.205)) / 0.103, 0.0, 1.0)
                uvp.append((float(0.750 + tu * 0.238), float(0.508 + tv * 0.095)))
            new_uvs.append(tuple(uvp))
            parts_poly.append(pid)
        else:
            pn = str(part[p[0]])
            if pn == "skin":
                pid = 0
                ouvp = old_uvs[pi]
                uvp = tuple((float(0.01 + (u * 0.5) * 0.71), float(0.01 + v * 0.98)) for u, v in ouvp)
                new_uvs.append(uvp)
                parts_poly.append(pid)
            else:
                pid = part_names.index(pn) if pn in part_names else 3
                u0, u1, v0, v1 = mouth_uv_boxes.get(pn, (0.75, 0.79, 0.02, 0.18))
                uvp = tuple(
                    (float(u0 + 0.2 * (u1 - u0) * (j & 1)), float(v0 + 0.2 * (v1 - v0) * ((j >> 1) & 1)))
                    for j in range(len(p))
                )
                new_uvs.append(uvp)
                parts_poly.append(pid)

    H["uvs"] = new_uvs
    pos_map, nrm_map, pid_map = TRY2._rasterize_uv_maps(V, N, polys, new_uvs, parts_poly, tex_size=S)

    albedo = np.full((S, S, 3), 0.5, dtype=np.float32)
    albedo[:, :] = np.array([202.0, 140.0, 114.0], dtype=np.float32) / 255.0

    t_verts = target_form["head_verts"]
    t_tris = target_form["head_tris"]
    t_uvs = target_form["head_uvs"]
    bvh = BVHTree.FromPolygons([tuple(v) for v in t_verts], [tuple(int(x) for x in t) for t in t_tris])
    skin_img = target_form["skin_img"]

    skin_mask = pid_map == 0
    if skin_mask.any():
        sub = 2
        S2 = S // sub
        pos_sub = pos_map[::sub, ::sub]
        mask_sub = skin_mask[::sub, ::sub]
        ys2, xs2 = np.where(mask_sub)
        u_sub = np.zeros((S2, S2), dtype=np.float32)
        v_sub = np.zeros((S2, S2), dtype=np.float32)
        for iy, ix in zip(ys2, xs2):
            p = pos_sub[iy, ix]
            loc, _nrm, fi, _dist = bvh.find_nearest(Vector((float(p[0]), float(p[1]), float(p[2]))))
            if loc is None or fi is None:
                continue
            i0, i1, i2 = t_tris[fi]
            a, b, c = t_verts[i0], t_verts[i1], t_verts[i2]
            q = np.array([loc.x, loc.y, loc.z], dtype=np.float64)
            v0, v1, v2 = b - a, c - a, q - a
            d00 = float(np.dot(v0, v0))
            d01 = float(np.dot(v0, v1))
            d11 = float(np.dot(v1, v1))
            d20 = float(np.dot(v2, v0))
            d21 = float(np.dot(v2, v1))
            denom = d00 * d11 - d01 * d01
            if abs(denom) > 1e-14:
                bv = np.clip((d11 * d20 - d01 * d21) / denom, 0.0, 1.0)
                bw = np.clip((d00 * d21 - d01 * d20) / denom, 0.0, 1.0)
                bu = max(0.0, 1.0 - bv - bw)
            else:
                bu, bv, bw = 1.0 / 3.0, 1.0 / 3.0, 1.0 / 3.0
            uv = bu * t_uvs[i0] + bv * t_uvs[i1] + bw * t_uvs[i2]
            u_sub[iy, ix] = float(uv[0])
            v_sub[iy, ix] = float(uv[1])

        skin_sub = np.clip(np.round(_sample_image_bilinear(skin_img, u_sub, v_sub)), 0, 255).astype(np.uint8)
        skin_full = _resize_rgb(skin_sub, S, S).astype(np.float32) / 255.0
        albedo[skin_mask] = skin_full[skin_mask]

    ear_mask = pid_map == 1
    if ear_mask.any():
        e_img = target_form["ear_img"]
        pos_e = pos_map[ear_mask]
        u_e = np.clip((pos_e[:, 1] - ear_y0) / max(ear_y1 - ear_y0, 1e-5), 0.0, 1.0)
        v_e = np.clip((pos_e[:, 2] - ear_z0) / max(ear_z1 - ear_z0, 1e-5), 0.0, 1.0)
        albedo[ear_mask] = _sample_image_bilinear(e_img, u_e, v_e) / 255.0

    hair_mask = pid_map == 2
    if hair_mask.any():
        h_img = target_form["hair_img"]
        pos_h = pos_map[hair_mask]
        th_h = np.arctan2(pos_h[:, 0], -(pos_h[:, 1] - 0.068))
        u_h = np.mod((th_h + math.pi) / (2.0 * math.pi), 1.0)
        v_h = np.clip((pos_h[:, 2] - hair_z0) / (hair_z1 - hair_z0), 0.0, 1.0)
        albedo[hair_mask] = _sample_image_bilinear(h_img, u_h, v_h) / 255.0

    # Paint solid inner-hair UV box around (0.735, 0.615) so hidden inner cap never reads dark/skin
    hair_mean = target_form["hair_img"].astype(np.float32).mean(axis=(0, 1)) / 255.0
    ix0, ix1 = int(0.725 * S), int(0.745 * S)
    iy0, iy1 = int((1.0 - 0.628) * S), int((1.0 - 0.602) * S)
    albedo[iy0:iy1, ix0:ix1] = hair_mean
    pid_map[iy0:iy1, ix0:ix1] = 2

    part_colors = {
        3: clay_colors.get("mouth_interior", (0.015, 0.007, 0.007)),
        4: clay_colors.get("gums", (0.12, 0.045, 0.045)),
        5: clay_colors.get("tongue", (0.48, 0.165, 0.155)),
        6: clay_colors.get("teeth_upper", (0.86, 0.82, 0.72)),
        7: clay_colors.get("teeth_lower", (0.86, 0.82, 0.72)),
    }
    for pid, lin_rgb in part_colors.items():
        m = pid_map == pid
        if m.any():
            srgb = np.array(
                [c * 12.92 if c <= 0.0031308 else 1.055 * (c ** (1.0 / 2.4)) - 0.055 for c in lin_rgb],
                dtype=np.float32,
            )
            albedo[m] = np.clip(srgb, 0.0, 1.0)

    valid = pid_map >= 0
    for _ in range(12):
        for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
            shifted_v = np.roll(valid, (dy, dx), axis=(0, 1))
            fill = (~valid) & shifted_v
            if fill.any():
                albedo[fill] = np.roll(albedo, (dy, dx), axis=(0, 1))[fill]
                valid[fill] = True

    _save_png_rgb(out_png_path, np.clip(np.round(albedo * 255.0), 0, 255).astype(np.uint8))
    return out_png_path
