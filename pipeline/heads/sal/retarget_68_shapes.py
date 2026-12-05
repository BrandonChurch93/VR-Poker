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

    # B516 (a): Near black-brown iris all through matching F1 (F1 mean RGB ~ [36.5, 26.6, 24.6])
    fibers = (
        0.5
        + 0.25 * np.sin(ang * 28.0 + r * 6.0)
        + 0.15 * np.sin(ang * 47.0 - r * 4.0)
        + 0.10 * np.cos(ang * 13.0)
    )
    # B553 (3)+(4): Cool-neutral dark grey iris with darker outer limbal rim matching F1 (mean sRGB ~ [41, 35, 34]);
    # NO painted catchlight dot so the game's light makes the sole point.
    inner_rgb = np.array([68.0, 63.0, 60.0], dtype=np.float64)
    mid_rgb = np.array([52.0, 48.0, 46.0], dtype=np.float64)
    limbal_rgb = np.array([22.0, 20.0, 19.0], dtype=np.float64)

    t_rad = np.clip((r - 0.38) / 0.46, 0.0, 1.0)
    iris = inner_rgb[None, None, :] * (1.0 - t_rad[:, :, None]) + mid_rgb[None, None, :] * t_rad[:, :, None]
    iris = iris * (0.90 + 0.18 * fibers[:, :, None])
    # Dark limbal ring near outer iris edge
    limbal = _smooth(0.76, 0.94, r)
    iris = iris * (1.0 - limbal[:, :, None]) + limbal_rgb[None, None, :] * limbal[:, :, None]
    # Soft blend into sclera at very outer rim
    sclera_rgb = np.array([224.0, 214.0, 204.0], dtype=np.float64)
    outer = _smooth(0.92, 1.00, r)
    rgb = iris * (1.0 - outer[:, :, None]) + sclera_rgb[None, None, :] * outer[:, :, None]

    # Clean round centered deep-black pupil (r <= 0.40)
    pupil = 1.0 - _smooth(0.38, 0.44, r)
    pupil_rgb = np.array([10.0, 9.0, 9.0], dtype=np.float64)
    rgb = rgb * (1.0 - pupil[:, :, None]) + pupil_rgb[None, None, :] * pupil[:, :, None]

    return np.clip(np.round(rgb), 0, 255).astype(np.uint8)


def save_sal_alt_iris_texture(out_path=None, size=256):
    """Save clean F1-matched iris PNG and return its path."""
    if out_path is None:
        os.makedirs(RETARGET_WORK, exist_ok=True)
        out_path = os.path.join(RETARGET_WORK, "sal_retarget_iris.png")
    img = make_sal_alt_iris_texture(size=size)
    _save_png_rgb(out_path, img)
    return out_path


def make_sal_alt_iris_emit_texture(size=256):
    """Pinpoint pure-white emissive catchlight dot at viewer's upper-right (+X, +Z), matching F1."""
    yy, xx = np.mgrid[0:size, 0:size]
    u = (xx + 0.5) / size * 2.0 - 1.0
    v = 1.0 - (yy + 0.5) / size * 2.0
    d_catch = np.sqrt((u - 0.38) ** 2 + (v - 0.14) ** 2)
    catch = 1.0 - _smooth(0.105, 0.155, d_catch)
    rgb = np.stack([255.0 * catch, 255.0 * catch, 255.0 * catch], axis=-1)
    return np.clip(np.round(rgb), 0, 255).astype(np.uint8)


def save_sal_alt_iris_emit_texture(out_path=None, size=256):
    """Save pinpoint emissive catchlight PNG and return its path."""
    if out_path is None:
        os.makedirs(RETARGET_WORK, exist_ok=True)
        out_path = os.path.join(RETARGET_WORK, "sal_retarget_iris_emit.png")
    img = make_sal_alt_iris_emit_texture(size=size)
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


def _make_sal_alt_ear_texture(base_rgb=None):
    """Warm tanned clay ear texture with smooth C2 concha & scapha shading (zero horizontal cutoff)."""
    sz = 256
    yy, xx = np.mgrid[0:sz, 0:sz]
    ly = (xx / float(sz - 1)) * 2.0 - 1.0
    lz = 1.0 - (yy / float(sz - 1)) * 2.0
    r_hel = np.sqrt((ly * 0.96) ** 2 + (lz * 0.92) ** 2)
    hel_arc = 1.0 - 0.72 * np.exp(-0.5 * ((ly + 0.72) / 0.34) ** 2) * np.exp(-0.5 * ((lz + 0.12) / 0.48) ** 2)
    # Smooth C2 fade into the plump lower lobe (replaces hard np.where(lz > -0.55) level line!)
    lobe_fade = _smooth(-0.82, -0.18, lz)
    perim_fade = 1.0 - _smooth(0.76, 0.96, r_hel)
    scapha = np.exp(-0.5 * ((r_hel - 0.64) / 0.11) ** 2) * hel_arc * (0.18 + 0.82 * lobe_fade) * perim_fade
    d_concha = np.sqrt(((ly + 0.22) / 0.38) ** 2 + ((lz + 0.08) / 0.36) ** 2)
    concha = (np.maximum(0.0, 1.0 - d_concha * d_concha) ** 1.35) * perim_fade
    cav = np.clip(0.82 * concha + 0.46 * scapha, 0.0, 1.0)
    skin_rgb = np.array([202.0, 140.0, 114.0], dtype=np.float64) if base_rgb is None else np.asarray(base_rgb, dtype=np.float64)
    cav_rgb = skin_rgb * np.array([0.56, 0.44, 0.42], dtype=np.float64)
    rgb = skin_rgb[None, None, :] * (1.0 - cav[:, :, None]) + cav_rgb[None, None, :] * cav[:, :, None]
    return np.clip(np.round(rgb), 0, 255).astype(np.uint8)


def build_sal_neck_mesh(target_form, H_verts, H_part, H_shapes, rough=False, H_polys=None, skin_poly_end=None):
    """Build a topologically stitched, outward-wound neck directly from HeadHull's open bottom loop.

    Extrudes ICT-FaceKit's exact lower jaw/under-ear/nape boundary loop smoothly down to z=-0.205
    while conforming to `target_form`'s neck surface via BVH ray-cast. Sharing the exact boundary
    vertices eliminates both the front/side under-ear mask edge and the open-jaw under-chin ring.
    Returns (V_new, P_abs, deltas_new, is_stitched).
    """
    from mathutils import Vector
    from mathutils.bvhtree import BVHTree

    t_verts = [tuple(v) for v in target_form["head_verts"]]
    t_tris = [tuple(int(x) for x in t) for t in target_form["head_tris"]]
    bvh = BVHTree.FromPolygons(t_verts, t_tris)
    tv = target_form["head_verts"]
    yc_neck = float(0.5 * (tv[:, 1].min() + tv[:, 1].max()))

    # 1. Extract the directed open bottom boundary loop of HeadHull skin polygons
    directed_edges = {}
    edge_count = {}
    p_limit = skin_poly_end if skin_poly_end is not None else (len(H_polys) if H_polys is not None else 0)
    if H_polys is not None and p_limit > 0:
        for pi in range(p_limit):
            p = H_polys[pi]
            if not all(H_part[vi] == "skin" for vi in p):
                continue
            m = len(p)
            for j in range(m):
                a, b = p[j], p[(j + 1) % m]
                key = (a, b) if a < b else (b, a)
                edge_count[key] = edge_count.get(key, 0) + 1
                directed_edges[key] = (a, b)

    bedges = [directed_edges[k] for k, c in edge_count.items() if c == 1]
    next_map = {}
    for a, b in bedges:
        next_map[a] = b

    visited = set()
    best_loop = None
    for start in next_map:
        if start in visited:
            continue
        loop = []
        cur = start
        while cur not in visited and cur in next_map:
            visited.add(cur)
            loop.append(cur)
            cur = next_map[cur]
        if cur == start and len(loop) >= 32:
            pts = H_verts[loop]
            if float(pts[:, 2].min()) < -0.10 and float(pts[:, 0].max() - pts[:, 0].min()) > 0.10:
                if best_loop is None or len(loop) > len(best_loop):
                    best_loop = loop

    if best_loop is None:
        raise RuntimeError("Could not find ICT-FaceKit open neck/jaw bottom boundary loop")

    m_loop = len(best_loop)
    n_rings = 5 if rough else 10
    z_collar = -0.205
    z_tv_min = float(tv[:, 2].min()) + 0.005

    # 2. Extrude each boundary vertex smoothly downward onto target_form's neck surface
    ring_pos = np.zeros((n_rings + 1, m_loop, 3), dtype=np.float64)
    ring_pos[0] = H_verts[best_loop]

    # Helper: cast ray from OUTSIDE inward onto target_form's outermost neck/chin/nape surface
    def _project_outer_xy(px, py, pz):
        th_p = math.atan2(float(px), -(float(py) - yc_neck))
        dx_p, dy_p = math.sin(th_p), -math.cos(th_p)
        zr_p = max(float(pz), z_tv_min)
        # Outside-inward ray guarantees hitting the outermost nape roll / stacked double chin!
        orig_out = Vector((0.35 * dx_p, yc_neck + 0.35 * dy_p, zr_p))
        loc_p, _nrm_p, _fi_p, _dist_p = bvh.ray_cast(orig_out, Vector((-dx_p, -dy_p, 0.0)), 0.35)
        if loc_p is not None:
            return float(loc_p.x), float(loc_p.y)
        # Fallback: inside-outward ray
        loc_p, _nrm_p, _fi_p, _dist_p = bvh.ray_cast(Vector((0.0, yc_neck, zr_p)), Vector((dx_p, dy_p, 0.0)), 0.35)
        if loc_p is not None:
            return float(loc_p.x), float(loc_p.y)
        return float(px), float(py)

    # First relax ring 0 onto target_form's smooth outer surface!
    # At the front under-chin (|th| < 1.35 rad), ICT's original boundary loop hooks UPWARD behind
    # the chin to z=-0.146 while the chin hangs down to z=-0.169 — creating a folded chin fin and
    # an open-jaw ring. By placing front ring 0 cleanly BELOW the chin at z=-0.172 on target_form's
    # smooth throat surface, Z becomes strictly monotonic from chin -> throat -> collar (ZERO fold!).
    ring0_target = ring_pos[0].copy()
    front_arc_w = np.zeros(m_loop, dtype=np.float64)
    for i in range(m_loop):
        p0 = ring_pos[0, i]
        th = math.atan2(float(p0[0]), -(float(p0[1]) - yc_neck))
        # th = 0 at front throat (-Y), |th| = pi at back nape (+Y)
        w_front = float(1.0 - _smooth(0.55, 1.35, abs(th)))
        front_arc_w[i] = w_front
        # Target Z for ring 0: monotonically below the chin tip on the front arc
        zr0_target = float(p0[2])
        if w_front > 0.0 and zr0_target > -0.172:
            zr0_target = zr0_target * (1.0 - w_front) + (-0.172) * w_front
        ring0_target[i, 2] = zr0_target
        qx0, qy0 = _project_outer_xy(p0[0], p0[1], zr0_target)
        ring0_target[i, 0] = qx0
        ring0_target[i, 1] = qy0
    # Smooth ring0_target tangentially to eliminate any per-vertex sawtooth along the ICT jaw rim,
    # then re-project (x, y) back onto target_form's outer surface so zero nape/chin depth is lost!
    for _ in range(4):
        ring0_target = 0.50 * ring0_target + 0.25 * np.roll(ring0_target, 1, axis=0) + 0.25 * np.roll(ring0_target, -1, axis=0)
    for i in range(m_loop):
        qx0, qy0 = _project_outer_xy(ring0_target[i, 0], ring0_target[i, 1], ring0_target[i, 2])
        ring0_target[i, 0] = qx0
        ring0_target[i, 1] = qy0
    # Apply relaxed ring 0 directly onto H_verts[best_loop] (and diffuse softly 4 rings up into HeadHull!)
    d_ring0 = ring0_target - ring_pos[0]
    ring_pos[0] = ring0_target
    H_verts[best_loop] = ring0_target

    # Build skin adjacency on HeadHull to smoothly diffuse d_ring0 3 rings upward (zero step at seam!)
    if H_polys is not None and p_limit > 0:
        sk_adj = {}
        for pi in range(p_limit):
            p = H_polys[pi]
            if not all(H_part[vi] == "skin" for vi in p):
                continue
            m = len(p)
            for j in range(m):
                a, b = p[j], p[(j + 1) % m]
                sk_adj.setdefault(a, set()).add(b)
                sk_adj.setdefault(b, set()).add(a)
        dist_ring = {v: 0 for v in best_loop}
        frontier = list(best_loop)
        for hop in range(1, 5):
            nxt = []
            for u in frontier:
                for w in sk_adj.get(u, ()):
                    if w not in dist_ring:
                        dist_ring[w] = hop
                        nxt.append(w)
            frontier = nxt
        disp_map = {v: d_ring0[i].copy() for i, v in enumerate(best_loop)}
        for hop in range(1, 5):
            fade = (1.0 - hop / 5.0) ** 1.4
            for v, h_d in dist_ring.items():
                if h_d == hop:
                    prev_nbs = [disp_map[w] for w in sk_adj.get(v, ()) if w in disp_map and dist_ring.get(w, 99) < hop]
                    if prev_nbs:
                        dv = fade * np.mean(prev_nbs, axis=0)
                        disp_map[v] = dv
                        H_verts[v] += dv
        # Iron out faint diagonal quad-strip creases on the back-side neck seam below the ear,
        # then re-project onto target_form's outer nape roll so zero inward nape notch occurs!
        back_seam = [v for v, h_d in dist_ring.items() if h_d >= 1 and H_verts[v, 1] > 0.040]
        for _ in range(8):
            upd = {}
            for v in back_seam:
                nbs = list(sk_adj.get(v, ()))
                if nbs:
                    upd[v] = 0.55 * H_verts[v] + 0.45 * H_verts[nbs].mean(axis=0)
            for v, nv_p in upd.items():
                H_verts[v] = nv_p
        for v in back_seam:
            qx_b, qy_b = _project_outer_xy(H_verts[v, 0], H_verts[v, 1], H_verts[v, 2])
            H_verts[v, 0] = qx_b
            H_verts[v, 1] = qy_b

    for i in range(m_loop):
        p0 = ring_pos[0, i]
        for r in range(1, n_rings + 1):
            t = r / float(n_rings)
            zr = float(p0[2]) * (1.0 - t) + z_collar * t
            qx, qy = _project_outer_xy(p0[0], p0[1], zr)
            ring_pos[r, i, 0] = qx
            ring_pos[r, i, 1] = qy
            ring_pos[r, i, 2] = zr

    # Smooth interior neck rings tangentially & vertically (keeping ring 0 exact!),
    # then re-project (x, y) back onto target_form's exact outer nape/throat surface!
    for _ in range(4):
        sm = ring_pos.copy()
        for r in range(1, n_rings + 1):
            prev_i = np.roll(ring_pos[r], 1, axis=0)
            next_i = np.roll(ring_pos[r], -1, axis=0)
            if r < n_rings:
                avg = 0.25 * (prev_i + next_i + ring_pos[r - 1] + ring_pos[r + 1])
            else:
                avg = 0.5 * (prev_i + next_i)
            sm[r, :, 0] = 0.55 * ring_pos[r, :, 0] + 0.45 * avg[:, 0]
            sm[r, :, 1] = 0.55 * ring_pos[r, :, 1] + 0.45 * avg[:, 1]
        ring_pos = sm
    for r in range(1, n_rings + 1):
        for i in range(m_loop):
            qx, qy = _project_outer_xy(ring_pos[r, i, 0], ring_pos[r, i, 1], ring_pos[r, i, 2])
            ring_pos[r, i, 0] = qx
            ring_pos[r, i, 1] = qy

    # 3. Build new vertices (rings 1..n_rings) and absolute-index quads stitched to best_loop
    n0 = len(H_verts)
    V_new = ring_pos[1:].reshape(n_rings * m_loop, 3)

    def _vidx(r, i):
        if r == 0:
            return best_loop[i]
        return n0 + (r - 1) * m_loop + i

    P_abs = []
    for r in range(n_rings):
        for i in range(m_loop):
            i1 = (i + 1) % m_loop
            a = _vidx(r, i)
            b = _vidx(r, i1)
            a_next = _vidx(r + 1, i)
            b_next = _vidx(r + 1, i1)
            # Head polygon traverses a -> b, so stitched neck quad traverses b -> a -> a_next -> b_next
            P_abs.append((b, a, a_next, b_next))

    # Post-stitch C2 relaxation across the under-chin / throat seam (HeadHull + stitched neck together!)
    # so the chin flows smoothly down into the neck with ZERO fin/spike in side profile or open-jaw!
    if H_polys is not None and p_limit > 0:
        V_all = np.vstack([H_verts, V_new])
        seam_adj = {}
        for pi in range(p_limit):
            p = H_polys[pi]
            if not all(H_part[vi] == "skin" for vi in p):
                continue
            m = len(p)
            for j in range(m):
                a, b = p[j], p[(j + 1) % m]
                seam_adj.setdefault(a, set()).add(b)
                seam_adj.setdefault(b, set()).add(a)
        for p in P_abs:
            m = len(p)
            for j in range(m):
                a, b = p[j], p[(j + 1) % m]
                seam_adj.setdefault(a, set()).add(b)
                seam_adj.setdefault(b, set()).add(a)
        # Smooth vertices on the lower chin & upper throat (z < -0.132, y < 0.055, above collar z > -0.198),
        # then re-project onto target_form's outer surface so Pass 13's stacked double chin is preserved!
        seam_w = (
            _smooth(-0.128, -0.150, V_all[:, 2])
            * _smooth(-0.202, -0.188, V_all[:, 2])
            * _smooth(0.065, 0.015, V_all[:, 1])
        )
        seam_active = [vi for vi in np.where(seam_w > 1e-4)[0] if vi in seam_adj]
        for _ in range(10):
            Vn = V_all.copy()
            for vi in seam_active:
                nb = list(seam_adj[vi])
                if nb:
                    w = float(seam_w[vi]) * 0.40
                    Vn[vi] = V_all[vi] * (1.0 - w) + V_all[nb].mean(axis=0) * w
            V_all = Vn
        for vi in seam_active:
            w = float(seam_w[vi])
            qx_s, qy_s = _project_outer_xy(V_all[vi, 0], V_all[vi, 1], V_all[vi, 2])
            V_all[vi, 0] = V_all[vi, 0] * (1.0 - w) + qx_s * w
            V_all[vi, 1] = V_all[vi, 1] * (1.0 - w) + qy_s * w

        # Unified Pass 17: Eliminate sliced-in nape notch & compact over-bulging rear neck column
        # into P1's smooth, natural flow from hair edge -> compact nape roll -> collar.
        if target_form.get("brows_verts") is not None:
            rear_nape_w = (
                _smooth(0.085, 0.135, V_all[:, 1])
                * _smooth(-0.204, -0.190, V_all[:, 2])
                * (1.0 - _smooth(-0.048, -0.025, V_all[:, 2]))
            )
            # 1. Gently pull the massive rear neck bulge inward (-Y) to narrow front-to-back neck column
            bulge_pull = (
                _smooth(0.115, 0.168, V_all[:, 1])
                * _smooth(-0.056, -0.092, V_all[:, 2])
                * (0.0115 + 0.0045 * _smooth(-0.120, -0.195, V_all[:, 2]))
            )
            V_all[:, 1] -= bulge_pull
            # 2. Add a subtle, compact natural nape roll at z ~ -0.088 (matching P1) instead of a huge shelf
            compact_roll = (
                _smooth(0.125, 0.172, V_all[:, 1])
                * np.exp(-0.5 * ((V_all[:, 2] - (-0.088)) / 0.018) ** 2)
                * np.exp(-0.5 * (V_all[:, 0] / 0.068) ** 2)
            )
            V_all[:, 1] += 0.0030 * compact_roll
            # 3. C2 Laplacian fairing across the entire rear skull -> hair-edge -> nape -> collar transition
            #    WITHOUT re-snapping to the notched Pass 16 target, eliminating the sliced-in notch completely!
            rear_active = [vi for vi in np.where(rear_nape_w > 1e-4)[0] if vi in seam_adj]
            for _ in range(16):
                Vn = V_all.copy()
                for vi in rear_active:
                    nb = list(seam_adj[vi])
                    if nb:
                        w = float(rear_nape_w[vi]) * 0.45
                        Vn[vi] = V_all[vi] * (1.0 - w) + V_all[nb].mean(axis=0) * w
                V_all = Vn

        H_verts[:] = V_all[:n0]
        V_new = V_all[n0:]

    # 4. Smoothly decay ALL 68 blendshape deltas from 1.0x at ring 0 down to 0.0x at collar.
    #    For jaw-opening shapes, gently recede the front throat arc backward (+Y) and downward (-Z)
    #    with the chin so the stationary throat NEVER pokes through the open jaw as a ring!
    jaw_recede_scale = {
        "jawOpen": 1.00,
        "viseme_aa": 0.72,
        "viseme_O": 0.55,
        "viseme_oh": 0.55,
    }
    deltas_new = {}
    for k, sh in H_shapes.items():
        d0 = sh[best_loop].copy()  # (m_loop, 3)
        j_sc = jaw_recede_scale.get(k, 0.0)
        if j_sc > 0.0:
            d0[:, 1] += j_sc * 0.026 * front_arc_w
            d0[:, 2] -= j_sc * 0.014 * front_arc_w
            sh[best_loop] = d0
            # Also smoothly blend 2 hops up into under-chin so ring 0 has zero crease during jawOpen
            if H_polys is not None and p_limit > 0:
                extra_map = {v: np.array([0.0, j_sc * 0.026 * front_arc_w[i], -j_sc * 0.014 * front_arc_w[i]]) for i, v in enumerate(best_loop)}
                for hop in (1, 2):
                    fade = (1.0 - hop / 3.0) ** 1.3
                    for v, h_d in dist_ring.items():
                        if h_d == hop:
                            prev_nbs = [extra_map[w] for w in sk_adj.get(v, ()) if w in extra_map and dist_ring.get(w, 99) < hop]
                            if prev_nbs:
                                dv = fade * np.mean(prev_nbs, axis=0)
                                extra_map[v] = dv
                                sh[v] += dv
        d_rings = np.zeros((n_rings, m_loop, 3), dtype=np.float64)
        if np.any(d0 != 0.0):
            d_cur = d0.copy()
            for r in range(1, n_rings + 1):
                t = r / float(n_rings)
                w = (1.0 - t) ** 1.05
                d_cur = 0.60 * d_cur + 0.20 * np.roll(d_cur, 1, axis=0) + 0.20 * np.roll(d_cur, -1, axis=0)
                d_rings[r - 1] = w * d_cur
        deltas_new[k] = d_rings.reshape(n_rings * m_loop, 3)

    return V_new, P_abs, deltas_new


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
    if "TEXCOORD_0" in pr["attributes"]:
        uvs = read_acc(pr["attributes"]["TEXCOORD_0"]).astype(np.float64)
        # glTF TEXCOORD_0 uses V=0 at top of image; Blender/_sample_image_bilinear uses V=0 at bottom!
        uvs[:, 1] = 1.0 - uvs[:, 1]
    else:
        uvs = np.zeros((len(V), 2))
    idx = read_acc(pr["indices"]).astype(np.int32).reshape(-1, 3)
    skin_img = read_tex(pr.get("material"))
    if skin_img is None:
        skin_img = np.full((64, 64, 3), [218, 166, 142], dtype=np.uint8)
    else:
        # Clean any pitch-black cigar-hole mask oval painted on the lower face so no-cigar jawOpen stays clean
        hole = (skin_img.max(axis=2) < 35)
        if hole.any() and hole.sum() < 0.02 * hole.size:
            img_f = skin_img.astype(np.float32)
            valid = ~hole
            for _ in range(36):
                if valid.all():
                    break
                for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                    sv = np.roll(valid, (dy, dx), axis=(0, 1))
                    fill = (~valid) & sv
                    if fill.any():
                        img_f[fill] = np.roll(img_f, (dy, dx), axis=(0, 1))[fill]
                        valid[fill] = True
            # Lightly smooth the inpainted hole interior so there is zero hard border
            sm = _gauss2d(img_f, sigma=2.5)
            img_f[hole] = sm[hole]
            skin_img = np.clip(np.round(img_f), 0, 255).astype(np.uint8)
        # Subtle warm clay grade toward Pass 11 / F1 terracotta warmth
        warm = skin_img.astype(np.float32) * np.array([1.03, 0.985, 0.94], dtype=np.float32)[None, None, :]
        skin_img = np.clip(np.round(warm), 0, 255).astype(np.uint8)

    hair_img = _make_sal_alt_hair_texture()
    ear_img = _make_sal_alt_ear_texture()
    brows_img = None
    hair_verts = hair_tris = hair_uvs = None
    brows_verts = brows_tris = brows_uvs = None
    ear_v_list, ear_t_list, ear_uv_list = [], [], []
    ear_v_off = 0
    for name, (_, m) in meshes.items():
        lname = name.lower()
        pr_m = m["primitives"][0]
        tex = read_tex(pr_m.get("material"))
        if "hair" in lname:
            if tex is not None:
                # Warm combed brown hair matching Approved F1/P1 (less dark charcoal-grey)
                wh = tex.astype(np.float32) * np.array([1.24, 1.07, 0.88], dtype=np.float32)[None, None, :] + np.array([8.0, 5.0, 2.0], dtype=np.float32)[None, None, :]
                hair_img = np.clip(np.round(wh), 0, 255).astype(np.uint8)
            hair_verts = to_blender(read_acc(pr_m["attributes"]["POSITION"]))
            hair_tris = read_acc(pr_m["indices"]).astype(np.int32).reshape(-1, 3)
            if "TEXCOORD_0" in pr_m["attributes"]:
                h_uv = read_acc(pr_m["attributes"]["TEXCOORD_0"]).astype(np.float64)
                h_uv[:, 1] = 1.0 - h_uv[:, 1]
                hair_uvs = h_uv
        elif "brow" in lname:
            if tex is not None:
                # Warm combed brown-grey brows matching Approved F1
                wb = tex.astype(np.float32) * np.array([1.18, 1.05, 0.90], dtype=np.float32)[None, None, :] + np.array([6.0, 4.0, 2.0], dtype=np.float32)[None, None, :]
                brows_img = np.clip(np.round(wb), 0, 255).astype(np.uint8)
            brows_verts = to_blender(read_acc(pr_m["attributes"]["POSITION"]))
            brows_tris = read_acc(pr_m["indices"]).astype(np.int32).reshape(-1, 3)
            if "TEXCOORD_0" in pr_m["attributes"]:
                b_uv = read_acc(pr_m["attributes"]["TEXCOORD_0"]).astype(np.float64)
                b_uv[:, 1] = 1.0 - b_uv[:, 1]
                brows_uvs = b_uv
        elif "ear" in lname:
            if tex is not None:
                warm_e = tex.astype(np.float32) * np.array([1.03, 0.985, 0.94], dtype=np.float32)[None, None, :]
                ear_img = np.clip(np.round(warm_e), 0, 255).astype(np.uint8)
            ev_i = to_blender(read_acc(pr_m["attributes"]["POSITION"]))
            et_i = read_acc(pr_m["indices"]).astype(np.int32).reshape(-1, 3) + ear_v_off
            if "TEXCOORD_0" in pr_m["attributes"]:
                e_uv = read_acc(pr_m["attributes"]["TEXCOORD_0"]).astype(np.float64)
                e_uv[:, 1] = 1.0 - e_uv[:, 1]
            else:
                e_uv = np.zeros((len(ev_i), 2), dtype=np.float64)
            ear_v_list.append(ev_i)
            ear_t_list.append(et_i)
            ear_uv_list.append(e_uv)
            ear_v_off += len(ev_i)

    ear_verts = np.vstack(ear_v_list) if ear_v_list else None
    ear_tris = np.vstack(ear_t_list) if ear_t_list else None
    ear_uvs = np.vstack(ear_uv_list) if ear_uv_list else None

    return dict(
        source=os.path.abspath(glb_path),
        head_verts=V,
        head_tris=idx,
        head_uvs=uvs,
        skin_img=skin_img,
        hair_img=hair_img,
        hair_verts=hair_verts,
        hair_tris=hair_tris,
        hair_uvs=hair_uvs,
        brows_img=brows_img,
        brows_verts=brows_verts,
        brows_tris=brows_tris,
        brows_uvs=brows_uvs,
        ear_img=ear_img,
        ear_verts=ear_verts,
        ear_tris=ear_tris,
        ear_uvs=ear_uvs,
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
    has_glb_target = target_form.get("brows_verts") is not None
    mouth_inner = (
        skin
        & (np.abs(W[:, 0]) < 0.048)
        & (W[:, 2] > -0.095)
        & (W[:, 2] < -0.042)
        & ((W[:, 1] > -0.015) | (N0[:, 1] > 0.10))
    )
    # In .glb mode (e.g. Pass 11/12's hanging P1 nose bulb reaching down to z = -56 mm
    # and crisp mentolabial fold + two-tiered double chin below z = -82 mm), keep
    # mouth_preserve tightly around the upper & lower lip roll (-88..-55 mm) while
    # leaving legacy base-B mouth_preserve (-104..-28 mm) untouched.
    if has_glb_target:
        mouth_z_bot = _smooth(-0.088, -0.078, W[:, 2])
        mouth_z_top = 1.0 - _smooth(-0.062, -0.055, W[:, 2])
    else:
        mouth_z_bot = _smooth(-0.104, -0.082, W[:, 2])
        mouth_z_top = 1.0 - _smooth(-0.048, -0.028, W[:, 2])
    mouth_preserve = (
        skin.astype(np.float64)
        * (1.0 - _smooth(0.032, 0.062, np.abs(W[:, 0])))
        * mouth_z_bot
        * mouth_z_top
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
    # Use zc_min = -0.060 (jaw-hinge height) so the lower chin/under-chin/throat uses SPHERICAL
    # rays instead of horizontal cylindrical rays — mathematically preventing any under-chin accordion fold!
    tv = target_form["head_verts"]
    yc_target = float(0.5 * (tv[:, 1].min() + tv[:, 1].max()))
    zc_min = -0.060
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
        & (W[:, 2] > -0.082)
        & (W[:, 2] < -0.056)
        & (W[:, 1] < -0.014)
    )
    mouth_shift = np.zeros(3, dtype=np.float64)
    if lip_probe.any():
        probe_c = W[lip_probe].mean(axis=0)
        q_m = _ray_target(np.array([0.0, probe_c[1], probe_c[2]], dtype=np.float64))
        if q_m is not None:
            # Allow full forward lip projection (-22 mm) in .glb mode so lips match Pass 16's
            # anterior plane instead of caving in 11 mm behind the nose & chin!
            y_lo = -0.022 if has_glb_target else -0.012
            mouth_shift[1] = np.clip(float(q_m[1]) - float(probe_c[1]), y_lo, 0.012)

    # 3. Fold-proof radial ray-cast projection onto target_form, smoothly blending into
    #    preserved eye rings & coherent mouth unit (zero tangential sliding -> zero folds!)
    #    In .glb mode (Pass 11), gently droop ICT's higher nose-tip rays downward by ~8.5 mm
    #    so ICT's dense nose-tip vertices wrap cleanly around Pass 11's round hanging P1 nose bulb
    #    (z = -34..-56 mm) instead of pinching into a sharp beak.
    nose_droop_z = np.zeros(len(W), dtype=np.float64)
    if has_glb_target:
        nose_droop_z = (
            -0.0052
            * skin.astype(np.float64)
            * (1.0 - mouth_preserve)
            * (1.0 - eye_preserve)
            * np.exp(-0.5 * (W[:, 0] / 0.024) ** 2)
            * np.exp(-0.5 * ((W[:, 2] - (-0.040)) / 0.015) ** 2)
            * _smooth(-0.010, -0.028, W[:, 1])
        )
    W_proj = W.copy()
    for i in sk_idx:
        p = W[i]
        w_e = float(eye_preserve[i])
        w_m = float(mouth_preserve[i])
        w_keep = max(w_e, w_m)
        if w_keep >= 0.999:
            W_proj[i] = p + (mouth_shift if w_m >= w_e else 0.0)
            continue
        p_ray = p.copy()
        p_ray[2] += float(nose_droop_z[i])
        q = _ray_target(p_ray)
        if q is None:
            continue
        p_ref = p + mouth_shift * (w_m / max(w_keep, 1e-6)) if w_m > 0.0 else p
        W_proj[i] = p_ref * w_keep + q * (1.0 - w_keep)

    # Smooth the displacement field delta = W_proj - W_old (C2 transition with ZERO cliffs on rough/film!)
    delta = W_proj - W_old
    keep_mask = np.maximum(eye_preserve, mouth_preserve)

    # Only apply Pass 3 procedural brow/nose/crown nudges when running in legacy Pass 3 local mode.
    # In .glb mode (e.g. Second Take Pass 10/11 with dedicated brows_mesh & rounded P1 nose ball),
    # preserve the input .glb's exact sculpted geometry 100% faithfully!
    brow_core = np.zeros(len(W), dtype=np.float64)
    if target_form.get("brows_verts") is None:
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
        nose_apex = (
            skin.astype(np.float64)
            * (1.0 - keep_mask)
            * np.exp(-0.5 * (W_proj[:, 0] / 0.0125) ** 2)
            * np.exp(-0.5 * ((W_proj[:, 2] - (-0.0235)) / 0.0070) ** 2)
            * _smooth(-0.042, -0.072, W_proj[:, 1])
        )
        delta[:, 1] += 0.0022 * nose_apex
        delta[:, 2] -= 0.0036 * nose_apex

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

    # Neck is now topologically stitched directly onto ICT's open bottom boundary loop in
    # build_sal_neck_mesh, so no artificial nape/side/chin rim tuck is needed!

    # Protect Pass 11/12's sculpted landmarks from Laplacian flattening:
    # round hanging P1 nose bulb, thick 3D under-eye bags, chin cleft, and two-tiered double chin
    nose_protect = (
        skin.astype(np.float64)
        * (1.0 - keep_mask)
        * np.exp(-0.5 * (W_proj[:, 0] / 0.024) ** 2)
        * np.exp(-0.5 * ((W_proj[:, 2] - (-0.042)) / 0.018) ** 2)
        * _smooth(0.000, -0.025, W_proj[:, 1])
    )
    if has_glb_target:
        eye_bag_protect = (
            skin.astype(np.float64)
            * (1.0 - keep_mask)
            * np.exp(-0.5 * ((np.abs(W_proj[:, 0]) - 0.036) / 0.022) ** 2)
            * np.exp(-0.5 * ((W_proj[:, 2] - (-0.020)) / 0.014) ** 2)
            * _smooth(0.010, -0.015, W_proj[:, 1])
        )
        chin_detail_protect = (
            skin.astype(np.float64)
            * (1.0 - keep_mask)
            * (1.0 - _smooth(0.055, 0.085, np.abs(W_proj[:, 0])))
            * (1.0 - _smooth(-0.105, -0.088, W_proj[:, 2]))
            * _smooth(0.045, -0.005, W_proj[:, 1])
        )
        detail_protect = np.maximum(nose_protect, np.maximum(eye_bag_protect, chin_detail_protect))
        delta_sm_w = skin.astype(np.float64) * (1.0 - 0.85 * keep_mask) * (1.0 - 0.82 * detail_protect)
        delta = _laplacian_smooth(delta, adj, delta_sm_w, iters=4, lam=0.28)
    else:
        delta_sm_w = skin.astype(np.float64) * (1.0 - 0.85 * keep_mask) * (1.0 - 0.65 * brow_core) * (1.0 - 0.92 * nose_protect)
        delta = _laplacian_smooth(delta, adj, delta_sm_w, iters=6, lam=0.35)
    # Restore exact 100% preservation on inner eyes and inner mouth so blink & lip roll stay crisp
    hard_eye = eye_preserve > 0.92
    hard_mouth = mouth_preserve > 0.92
    delta[hard_eye] = 0.0
    delta[hard_mouth] = mouth_shift
    W = W_old + delta

    # In .glb mode (Pass 13/14/15/16), re-snap the cranium dome, rear skull + rounded nape fold,
    # bulbous potato nose + nasion bridge dip, and wide heavy jaw + rounded double-chin roll +
    # sub-mental crease back onto target_form's exact surface after delta smoothing so none of
    # Pass 16's sculpted profile/jaw depth is ironed out!
    if has_glb_target:
        nose_reproj_w = (
            skin.astype(np.float64)
            * (1.0 - keep_mask)
            * np.exp(-0.5 * (W[:, 0] / 0.025) ** 2)
            * np.exp(-0.5 * ((W[:, 2] - (-0.032)) / 0.020) ** 2)
            * _smooth(-0.055, -0.045, W[:, 2])
            * _smooth(0.005, -0.025, W[:, 1])
        )
        chin_reproj_w = (
            skin.astype(np.float64)
            * (1.0 - keep_mask)
            * (1.0 - _smooth(0.072, 0.098, np.abs(W[:, 0])))
            * (1.0 - _smooth(-0.106, -0.090, W[:, 2]))
            * _smooth(0.055, -0.005, W[:, 1])
        )
        dome_reproj_w = (
            skin.astype(np.float64)
            * (1.0 - keep_mask)
            * np.maximum(
                _smooth(0.038, 0.062, W[:, 2]),
                _smooth(0.105, 0.135, W[:, 1]) * _smooth(-0.075, -0.045, W[:, 2]),
            )
        )
        reproj_w = np.maximum(dome_reproj_w, np.maximum(0.82 * nose_reproj_w, 0.90 * chin_reproj_w))
        for i in np.where(reproj_w > 1e-3)[0]:
            q_d = _ray_target(W[i])
            if q_d is not None:
                wd = float(reproj_w[i])
                W[i] = W[i] * (1.0 - wd) + q_d * wd

        # Unified Pass 17: Direct sculptural fixes on the 68-shape head (all zero-backface / zero-blink-leak safe)
        not_inner_mouth = skin.astype(np.float64) * (~mouth_inner).astype(np.float64)
        not_eye_inner = skin.astype(np.float64) * (1.0 - _smooth(0.65, 0.90, eye_preserve))

        # (A) Heavier, downward-rounded bulbous potato nose tip (matching F1/P1 round nose ball)
        nose_bulb_w = (
            not_inner_mouth
            * (1.0 - keep_mask)
            * np.exp(-0.5 * (W[:, 0] / 0.021) ** 2)
            * np.exp(-0.5 * ((W[:, 2] - (-0.038)) / 0.0165) ** 2)
            * _smooth(-0.012, -0.036, W[:, 1])
        )
        nose_tip_round = (
            not_inner_mouth
            * (1.0 - keep_mask)
            * np.exp(-0.5 * (W[:, 0] / 0.014) ** 2)
            * np.exp(-0.5 * ((W[:, 2] - (-0.043)) / 0.0085) ** 2)
            * _smooth(-0.046, -0.068, W[:, 1])
        )
        W[:, 1] -= 0.0026 * nose_bulb_w
        W[:, 1] += 0.0018 * nose_tip_round
        W[:, 2] -= 0.0032 * nose_bulb_w
        W[:, 0] += np.sign(W[:, 0]) * 0.0020 * nose_bulb_w * _smooth(0.003, 0.014, np.abs(W[:, 0]))

        # (B) Projecting, fleshy upper & lower lips around the cigar (strictly outer vermilion,
        #     tapering cleanly to 0 at mouth_inner so 0 px lip backface is 100% preserved!)
        outer_lip_front = not_inner_mouth * _smooth(-0.018, -0.034, W[:, 1])
        up_lip_w = (
            outer_lip_front
            * np.exp(-0.5 * (W[:, 0] / 0.032) ** 2)
            * np.exp(-0.5 * ((W[:, 2] - (-0.0625)) / 0.0075) ** 2)
        )
        lo_lip_w = (
            outer_lip_front
            * np.exp(-0.5 * (W[:, 0] / 0.034) ** 2)
            * np.exp(-0.5 * ((W[:, 2] - (-0.0765)) / 0.0095) ** 2)
        )
        W[:, 1] -= 0.0044 * up_lip_w + 0.0058 * lo_lip_w
        W[:, 2] += 0.0011 * up_lip_w - 0.0014 * lo_lip_w

        # Smooth out the lower-face / mouth-corner diagonal clay-flap crease below the cigar
        mouth_trans_w = (
            not_inner_mouth
            * (1.0 - eye_preserve)
            * (1.0 - _smooth(0.048, 0.070, np.abs(W[:, 0])))
            * _smooth(-0.106, -0.094, W[:, 2])
            * (1.0 - _smooth(-0.072, -0.062, W[:, 2]))
            * _smooth(0.020, -0.015, W[:, 1])
        )
        W = _laplacian_smooth(W, adj, mouth_trans_w, iters=8, lam=0.38)

        # (C) Front silhouette: pull excessive horizontal lower-cheek/jowl flare slightly inward
        #     into F1's taller, squarer heavy jaw + rounder drooping double chin
        cheek_flare_w = (
            skin.astype(np.float64)
            * (1.0 - keep_mask)
            * _smooth(0.064, 0.092, np.abs(W[:, 0]))
            * _smooth(-0.124, -0.098, W[:, 2])
            * (1.0 - _smooth(-0.032, -0.010, W[:, 2]))
            * _smooth(0.115, 0.030, W[:, 1])
        )
        W[:, 0] *= (1.0 - 0.058 * cheek_flare_w)

        double_chin_round = (
            skin.astype(np.float64)
            * (1.0 - keep_mask)
            * np.exp(-0.5 * (W[:, 0] / 0.044) ** 2)
            * np.exp(-0.5 * ((W[:, 2] - (-0.138)) / 0.022) ** 2)
            * _smooth(0.045, -0.012, W[:, 1])
        )
        W[:, 2] -= 0.0042 * double_chin_round
        W[:, 1] -= 0.0024 * double_chin_round

        # (D) Deeper hooded upper eyelids, fuller lower under-eye bags, subtle horizontal forehead
        #     creases & glabella "11" lines (strictly outside inner eye socket so 0/288 blink leak holds!)
        hood_w = (
            not_eye_inner
            * np.exp(-0.5 * ((np.abs(W[:, 0]) - 0.036) / 0.016) ** 2)
            * np.exp(-0.5 * ((W[:, 2] - 0.0115) / 0.0055) ** 2)
            * _smooth(0.005, -0.016, W[:, 1])
        )
        W[:, 1] -= 0.0022 * hood_w
        W[:, 2] -= 0.0013 * hood_w

        bag_w = (
            not_eye_inner
            * np.exp(-0.5 * ((np.abs(W[:, 0]) - 0.036) / 0.018) ** 2)
            * np.exp(-0.5 * ((W[:, 2] - (-0.0175)) / 0.0065) ** 2)
            * _smooth(0.008, -0.016, W[:, 1])
        )
        W[:, 1] -= 0.0024 * bag_w

        fh_line1 = (
            skin.astype(np.float64)
            * (1.0 - keep_mask)
            * np.exp(-0.5 * (W[:, 0] / 0.038) ** 2)
            * np.exp(-0.5 * ((W[:, 2] - 0.046) / 0.0024) ** 2)
            * _smooth(0.010, -0.014, W[:, 1])
        )
        fh_line2 = (
            skin.astype(np.float64)
            * (1.0 - keep_mask)
            * np.exp(-0.5 * (W[:, 0] / 0.034) ** 2)
            * np.exp(-0.5 * ((W[:, 2] - 0.058) / 0.0024) ** 2)
            * _smooth(0.015, -0.008, W[:, 1])
        )
        glab_11 = (
            not_eye_inner
            * np.exp(-0.5 * ((np.abs(W[:, 0]) - 0.0075) / 0.0025) ** 2)
            * np.exp(-0.5 * ((W[:, 2] - 0.023) / 0.009) ** 2)
            * _smooth(0.005, -0.016, W[:, 1])
        )
        W[:, 1] += 0.0008 * (fh_line1 + fh_line2) + 0.0009 * glab_11

    # M190 Point 2/5 FIX: Iron out ICT-FaceKit's folded under-chin spike in legacy mode only
    # (in .glb mode, preserve Pass 12's sculpted two-tiered double chin & neck roll verbatim!)
    chin_fold_w = (
        skin.astype(np.float64)
        * (1.0 - keep_mask)
        * _smooth(-0.125, -0.145, W[:, 2])
        * _smooth(0.065, 0.015, W[:, 1])
    )
    if not has_glb_target:
        W = _laplacian_smooth(W, adj, chin_fold_w, iters=18, lam=0.45)

    ear_root_w = (
        skin.astype(np.float64)
        * (1.0 - keep_mask)
        * _smooth(0.068, 0.082, np.abs(W[:, 0]))
        * _smooth(0.045, 0.065, W[:, 1])
        * (1.0 - _smooth(0.115, 0.135, W[:, 1]))
        * _smooth(-0.080, -0.062, W[:, 2])
        * (1.0 - _smooth(0.015, 0.032, W[:, 2]))
    )
    W = _laplacian_smooth(W, adj, ear_root_w, iters=12, lam=0.40)

    # Also smooth jawOpen / jaw-opening deltas across the under-chin fold so the open chin
    # never folds over the throat into a sharp ring!
    jaw_chin_active = np.where(chin_fold_w > 1e-4)[0]
    for jk in ("jawOpen", "viseme_aa", "viseme_O", "viseme_oh"):
        if jk in shapes and len(jaw_chin_active) > 0:
            jd = shapes[jk].copy()
            for _ in range(14):
                jdn = jd.copy()
                for vi in jaw_chin_active:
                    nb = adj[vi]
                    if nb:
                        w = float(chin_fold_w[vi]) * 0.42
                        jdn[vi] = jd[vi] * (1.0 - w) + jd[nb].mean(axis=0) * w
                jd = jdn
            shapes[jk] = jd

    # Move mouth interior, teeth, gums, and tongue by the exact same coherent mouth_shift
    mouth_parts = np.isin(part, ("teeth_upper", "teeth_lower", "tongue", "gums", "mouth_interior"))
    W[mouth_parts] += mouth_shift
    # Tuck the upper-outer rim of `gums` slightly back (+Y) and inward so it never pokes through
    # the nasolabial fold skin during jawOpen=0.75 (eliminates viewer-right cheek speck!)
    gums_mask = part == "gums"
    if gums_mask.any():
        g_up = _smooth(-0.058, -0.044, W[gums_mask, 2]) * _smooth(0.018, 0.028, np.abs(W[gums_mask, 0]))
        W[gums_mask, 1] += 0.0055 * g_up
        W[gums_mask, 0] *= (1.0 - 0.06 * g_up)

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
# Transfer all 68 blendshapes from HeadHull skin onto external 3D brows_mesh
# ---------------------------------------------------------------------------
def transfer_brows_blendshapes(brows_verts, H_verts, H_polys, H_part, H_shapes, skin_poly_end=None, target_form=None, brows_tris=None):
    """Seat carried-over 3D brows cleanly onto HeadHull skin, smooth rim, and transfer all 68 blendshapes."""
    from collections import Counter
    from mathutils import Vector
    from mathutils.bvhtree import BVHTree

    p_lim = skin_poly_end if skin_poly_end is not None else len(H_polys)
    sk_tris = []
    for pi in range(p_lim):
        p = H_polys[pi]
        if not all(H_part[vi] == "skin" for vi in p):
            continue
        if len(p) == 3:
            sk_tris.append((int(p[0]), int(p[1]), int(p[2])))
        elif len(p) == 4:
            sk_tris.append((int(p[0]), int(p[1]), int(p[2])))
            sk_tris.append((int(p[0]), int(p[2]), int(p[3])))

    bvh = BVHTree.FromPolygons([tuple(v) for v in H_verts], sk_tris)
    bvh_ref = None
    if target_form is not None and target_form.get("head_verts") is not None and target_form.get("head_tris") is not None:
        rv = target_form["head_verts"]
        rt = target_form["head_tris"]
        rc = rv[rt].mean(axis=1)
        rmask = (rc[:, 1] < 0.04) & (rc[:, 2] > 0.005) & (rc[:, 2] < 0.14)
        rt_sub = [tuple(int(x) for x in t) for t in rt[rmask]]
        if rt_sub:
            bvh_ref = BVHTree.FromPolygons([tuple(v) for v in rv], rt_sub)

    nb = len(brows_verts)
    bv_out = np.asarray(brows_verts, dtype=np.float64).copy()

    # Pass 20 (b) 4: Relax angry V-slope on 3D rest brows into a gentle natural arch
    # peaking over mid-brow (ax~36mm) so 0% rest neither slants down to the nose nor peaks worriedly inward.
    bx = np.abs(bv_out[:, 0])
    t_inner = np.clip((0.036 - bx) / 0.024, 0.0, 1.0)
    t_inner = t_inner * t_inner * (3.0 - 2.0 * t_inner)
    t_mid = np.exp(-(((bx - 0.036) / 0.015) ** 2))
    t_outer = np.clip((bx - 0.048) / 0.020, 0.0, 1.0)
    t_outer = t_outer * t_outer * (3.0 - 2.0 * t_outer)
    bv_out[:, 2] += 0.0026 * t_inner + 0.0018 * t_mid - 0.0010 * t_outer

    # Build brow mesh adjacency & open boundary loop to eliminate staircase grid notches on the clay-brow rim
    b_adj = [set() for _ in range(nb)]
    bnd_adj = [set() for _ in range(nb)]
    if brows_tris is not None:
        ec = Counter()
        for a, b, c in brows_tris:
            ia, ib, ic = int(a), int(b), int(c)
            for u, w in ((ia, ib), (ib, ic), (ic, ia)):
                b_adj[u].add(w)
                b_adj[w].add(u)
                ec[(min(u, w), max(u, w))] += 1
        for (u, w), cnt in ec.items():
            if cnt == 1:
                bnd_adj[u].add(w)
                bnd_adj[w].add(u)
        # B518 (3): Eliminate staircase notches & stepped cutouts along both brow bottom edges
        # (target <= 0.5 mm max step along the bottom contour while preserving the natural arch).
        for _ in range(36):
            nxt = bv_out.copy()
            for bi in range(nb):
                nb_b = bnd_adj[bi]
                if len(nb_b) >= 2:
                    avg = bv_out[list(nb_b)].mean(axis=0)
                    nxt[bi] = 0.35 * bv_out[bi] + 0.65 * avg
            bv_out = nxt
        # Smooth the bottom boundary Z profile per brow onto a continuous degree-2 arch curve
        # and blend interior vertices smoothly so no sawtooth step > 0.5 mm remains.
        for _sgn in (+1.0, -1.0):
            _side_idx = [bi for bi in range(nb) if bv_out[bi, 0] * _sgn > 0.005]
            if len(_side_idx) < 8:
                continue
            _side_bnd = [bi for bi in _side_idx if len(bnd_adj[bi]) >= 2]
            if len(_side_bnd) < 6:
                continue
            _xs_b = np.abs(bv_out[_side_bnd, 0])
            _zs_b = bv_out[_side_bnd, 2]
            _z_mid = float(np.median(_zs_b))
            _bot_bnd = [bi for bi in _side_bnd if bv_out[bi, 2] <= _z_mid]
            if len(_bot_bnd) >= 5:
                _bx_bot = np.abs(bv_out[_bot_bnd, 0])
                _bz_bot = bv_out[_bot_bnd, 2]
                # Fit smooth quadratic arch z_bot(ax) weighted toward the clean upper-median envelope
                # (excludes deep downward hanging notches)
                _coef = np.polyfit(_bx_bot, _bz_bot, 2)
                _z_fit = np.polyval(_coef, _bx_bot)
                # Re-fit excluding outlier notches > 1.5 mm from initial fit
                _inliers = np.abs(_bz_bot - _z_fit) < 0.0020
                if int(_inliers.sum()) >= 4:
                    _coef = np.polyfit(_bx_bot[_inliers], _bz_bot[_inliers], 2)
                for bi in _bot_bnd:
                    _ax = abs(float(bv_out[bi, 0]))
                    _z_tgt = float(np.polyval(_coef, _ax))
                    bv_out[bi, 2] = _z_tgt
                # Also clamp any interior vertex that dipped below the smooth bottom arch
                for bi in _side_idx:
                    _ax = abs(float(bv_out[bi, 0]))
                    _z_tgt = float(np.polyval(_coef, _ax))
                    if bv_out[bi, 2] < _z_tgt:
                        bv_out[bi, 2] = _z_tgt
        # 6 gentle interior Laplacian passes smooth lumpy corduroy ribs across the brow body while keeping clean arch
        for _ in range(6):
            nxt = bv_out.copy()
            for bi in range(nb):
                if not bnd_adj[bi] and b_adj[bi]:
                    nxt[bi] = 0.55 * bv_out[bi] + 0.45 * bv_out[list(b_adj[bi])].mean(axis=0)
            bv_out = nxt

    # Minimal upward lift (+0.4 mm) to preserve Pass 15's lower, heavier overhanging brows
    # while keeping the lower brow rim clear of the upper-lid arch across all presets
    bv_out[:, 2] += 0.0004

    tri_idx = np.zeros((nb, 3), dtype=np.int64)
    bary = np.zeros((nb, 3), dtype=np.float64)
    head_center = np.array([0.0, 0.06, 0.03], dtype=np.float64)
    shifts = np.zeros(nb, dtype=np.float64)
    hull_hs = np.full(nb, 0.005, dtype=np.float64)
    normals = np.zeros((nb, 3), dtype=np.float64)

    for bi, p in enumerate(bv_out):
        loc, nrm, fi, _dist = bvh.find_nearest(Vector((float(p[0]), float(p[1]), float(p[2]))))
        if loc is None or fi is None:
            normals[bi] = np.array([0.0, -1.0, 0.0], dtype=np.float64)
            continue
        i0, i1, i2 = sk_tris[fi]
        a, b, c = H_verts[i0], H_verts[i1], H_verts[i2]
        q = np.array([loc.x, loc.y, loc.z], dtype=np.float64)
        n = np.array([nrm.x, nrm.y, nrm.z], dtype=np.float64)
        n_len = float(np.linalg.norm(n))
        if n_len > 1e-8:
            n /= n_len
        else:
            n = np.array([0.0, -1.0, 0.0], dtype=np.float64)
        if float(np.dot(n, q - head_center)) < 0.0:
            n = -n
        normals[bi] = n

        hull_h = float(np.dot(p - q, n))
        hull_hs[bi] = hull_h
        if bvh_ref is not None:
            rloc, _rnrm, _rfi, _rdist = bvh_ref.find_nearest(Vector((float(p[0]), float(p[1]), float(p[2]))))
            if rloc is not None:
                qr = np.array([rloc.x, rloc.y, rloc.z], dtype=np.float64)
                ref_h = float(np.dot(p - qr, n))
                shifts[bi] = (ref_h + 0.0020) - hull_h
        elif hull_h < 0.0020:
            shifts[bi] = 0.0020 - hull_h

        v0, v1, v2 = b - a, c - a, q - a
        d00 = float(np.dot(v0, v0))
        d01 = float(np.dot(v0, v1))
        d11 = float(np.dot(v1, v1))
        d20 = float(np.dot(v2, v0))
        d21 = float(np.dot(v2, v1))
        denom = d00 * d11 - d01 * d01
        if abs(denom) > 1e-14:
            bv = float(np.clip((d11 * d20 - d01 * d21) / denom, 0.0, 1.0))
            bw = float(np.clip((d00 * d21 - d01 * d20) / denom, 0.0, 1.0))
            bu = max(0.0, 1.0 - bv - bw)
            s = bu + bv + bw
            bu, bv, bw = bu / s, bv / s, bw / s
        else:
            bu, bv, bw = 1.0 / 3.0, 1.0 / 3.0, 1.0 / 3.0
        tri_idx[bi] = (i0, i1, i2)
        bary[bi] = (bu, bv, bw)

    # Smooth the normal field & clearance across brow edges so steep sub-brow hood folds
    # never pull adjacent brow vertices in diverging Z directions (B518 (3)).
    if brows_tris is not None:
        for _ in range(10):
            nxt_n = normals.copy()
            for bi in range(nb):
                if b_adj[bi]:
                    v_avg = 0.5 * normals[bi] + 0.5 * normals[list(b_adj[bi])].mean(axis=0)
                    ln = float(np.linalg.norm(v_avg))
                    if ln > 1e-8:
                        nxt_n[bi] = v_avg / ln
            normals = nxt_n
        for _ in range(8):
            nxt_s = shifts.copy()
            for bi in range(nb):
                if b_adj[bi]:
                    nxt_s[bi] = 0.5 * shifts[bi] + 0.5 * float(shifts[list(b_adj[bi])].mean())
            shifts = nxt_s
    # Enforce a minimum post-smooth clearance floor so forehead/brow-ridge skin NEVER pokes through
    # either brow (even over Pass 15's stronger overhanging supraorbital ridge in Scowl).
    s_arr = np.zeros(nb, dtype=np.float64)
    for bi in range(nb):
        if bnd_adj[bi]:
            s_arr[bi] = max(shifts[bi] - 0.0002, 0.0020 - hull_hs[bi])
        else:
            s_arr[bi] = max(shifts[bi], 0.0032 - hull_hs[bi])
    if brows_tris is not None:
        for _ in range(3):
            nxt_s = s_arr.copy()
            for bi in range(nb):
                if b_adj[bi]:
                    nxt_s[bi] = max(s_arr[bi], 0.5 * s_arr[bi] + 0.5 * float(s_arr[list(b_adj[bi])].mean()))
            s_arr = nxt_s
    for bi in range(nb):
        # Push strictly in XY (zero Z component) so seating onto the skin never adds vertical steps to the bottom edge
        n_clean = normals[bi].copy()
        n_clean[2] = 0.0
        ln = float(np.linalg.norm(n_clean))
        if ln > 1e-8:
            n_clean /= ln
        else:
            n_clean = np.array([0.0, -1.0, 0.0], dtype=np.float64)
        bv_out[bi] = bv_out[bi] + n_clean * s_arr[bi]

    # B568 (4): 3D brow stand-off thickness (>= 1.5 mm off skin) with rounded edges & blunt ends:
    # 1. Blunt the pointed inner & outer ends vertically around each brow's local vertical centerline
    _b_ax = np.abs(bv_out[:, 0])
    for _sgn in (-1.0, 1.0):
        _side_m = (bv_out[:, 0] * _sgn) > 0.0
        if np.any(_side_m):
            _xs = _b_ax[_side_m]
            _zs = bv_out[_side_m, 2]
            _x_min, _x_max = float(_xs.min()), float(_xs.max())
            # Local z centerline along x
            for _bi in np.where(_side_m)[0]:
                _x0 = float(_b_ax[_bi])
                _near = _side_m & (np.abs(_b_ax - _x0) < 0.008)
                _z_mid = float(bv_out[_near, 2].mean()) if np.any(_near) else float(bv_out[_bi, 2])
                _t_in  = max(0.0, 1.0 - (_x0 - _x_min) / 0.012)
                _t_out = max(0.0, 1.0 - (_x_max - _x0) / 0.014)
                _w_end = max(_t_in * _t_in, _t_out * _t_out)
                bv_out[_bi, 2] = _z_mid + (bv_out[_bi, 2] - _z_mid) * (1.0 + 0.55 * _w_end)
                # Gently curve outer tail down like F1
                bv_out[_bi, 2] -= 0.0018 * (_t_out * _t_out)

    # 2. Seat boundary ring tightly onto the skin (0.4 mm) while lifting the interior >= 2.8 mm off skin
    #    so the brow reads as a thick (>= 2.0 mm) sculpted 3D clay bar with a rounded edge, not a flat patch.
    if brows_tris is not None:
        # Compute graph distance from boundary ring (0 = boundary, 1 = ring-1, >=2 = thick interior)
        b_ring = np.full(nb, 2, dtype=np.int32)
        for bi in range(nb):
            if bnd_adj[bi]:
                b_ring[bi] = 0
        for bi in range(nb):
            if b_ring[bi] > 0 and b_adj[bi]:
                if any(b_ring[j] == 0 for j in b_adj[bi]):
                    b_ring[bi] = 1
        for bi in range(nb):
            p = bv_out[bi]
            orig = Vector((float(p[0]), float(p[1]) - 0.050, float(p[2])))
            rloc, _rnrm, _rfi, _rdist = bvh.ray_cast(orig, Vector((0.0, 1.0, 0.0)), 0.100)
            if rloc is not None:
                target_clear = 0.0004 if b_ring[bi] == 0 else (0.0020 if b_ring[bi] == 1 else 0.0032)
                bv_out[bi, 1] = float(rloc.y) - target_clear
        # Smooth interior slightly so the rounded 3D clay bar has zero lumps while keeping >= 2.2 mm thickness
        for _ in range(3):
            nxt_b = bv_out.copy()
            for bi in range(nb):
                if b_adj[bi] and not bnd_adj[bi]:
                    nxt_b[bi] = 0.65 * bv_out[bi] + 0.35 * bv_out[list(b_adj[bi])].mean(axis=0)
            bv_out = nxt_b

    bdeltas = {}
    for k, sh in H_shapes.items():
        d = (
            bary[:, 0:1] * sh[tri_idx[:, 0]]
            + bary[:, 1:2] * sh[tri_idx[:, 1]]
            + bary[:, 2:3] * sh[tri_idx[:, 2]]
        )
        # Smooth blendshape deltas gently across brow edges so extreme brow expressions never sawtooth the rim
        if brows_tris is not None and ("brow" in k.lower()):
            for _ in range(4):
                nd = d.copy()
                for bi in range(nb):
                    if b_adj[bi]:
                        nd[bi] = 0.5 * d[bi] + 0.5 * d[list(b_adj[bi])].mean(axis=0)
                d = nd
        bdeltas[k] = d
    return bv_out, bdeltas


# ---------------------------------------------------------------------------
# Exact Texture Transfer: bake TargetForm's skin/ear/hair/brows onto ICT UV atlas
# ---------------------------------------------------------------------------
def _sample_image_bilinear(img, u, v):
    h, w, _ = img.shape
    px = np.clip(u * (w - 1), 0.0, w - 1.0)
    py = np.clip((1.0 - v) * (h - 1), 0.0, h - 1.0)
    return _bilinear(img.astype(np.float64), py, px).astype(np.float32)


def _blit_uv_box(albedo, pid_map, img, u0, u1, v0, v1, pid_val):
    """Directly blit `img` (uint8 HxWx3) into UV box [u0,u1]x[v0,v1] of `albedo` (float32 SxSx3)."""
    S = albedo.shape[0]
    px0 = max(0, int(round(u0 * S)))
    px1 = min(S, int(round(u1 * S)))
    py0 = max(0, int(round((1.0 - v1) * S)))
    py1 = min(S, int(round((1.0 - v0) * S)))
    if px1 <= px0 or py1 <= py0:
        return
    resized = _resize_rgb(img, py1 - py0, px1 - px0).astype(np.float32) / 255.0
    albedo[py0:py1, px0:px1] = resized
    pid_map[py0:py1, px0:px1] = pid_val


def assign_retargeted_uvs_and_bake_albedo(
    H,
    clay_colors,
    target_form,
    out_png_path,
    tex_size=2048,
    ear_poly_range=None,
    hair_poly_range=None,
    neck_poly_range=None,
    brows_poly_range=None,
    ear_v0=None,
    hair_v0=None,
    brows_v0=None,
):
    """Assign clean UVs and bake `target_form`'s exact skin/ear/hair/brows/neck textures onto a 1536x1536 PNG."""
    from mathutils import Vector
    from mathutils.bvhtree import BVHTree

    import try2_head as TRY2

    V = H["verts"]
    polys = H["polys"]
    part = H["part"]
    old_uvs = H["uvs"]
    S = tex_size
    N = _compute_vertex_normals(V, polys)

    part_names = ["skin", "ear", "hair", "mouth_interior", "gums", "tongue", "teeth_upper", "teeth_lower", "brows"]
    new_uvs = []
    parts_poly = []

    e0, e1 = ear_poly_range if ear_poly_range else (-1, -1)
    h0, h1 = hair_poly_range if hair_poly_range else (-1, -1)
    n0, n1 = neck_poly_range if neck_poly_range else (-1, -1)
    b0, b1 = brows_poly_range if brows_poly_range else (-1, -1)

    ear_uvs_src = target_form.get("ear_uvs")
    hair_uvs_src = target_form.get("hair_uvs")
    brows_uvs_src = target_form.get("brows_uvs")
    use_direct_ear_uv = (ear_uvs_src is not None) and (ear_v0 is not None) and (e0 >= 0)
    use_direct_hair_uv = (hair_uvs_src is not None) and (hair_v0 is not None) and (h0 >= 0)
    use_direct_brows_uv = (brows_uvs_src is not None) and (brows_v0 is not None) and (b0 >= 0)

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
            if use_direct_ear_uv:
                uvp = []
                for vi in p:
                    eu_i = float(np.clip(ear_uvs_src[vi - ear_v0, 0], 0.0, 1.0))
                    ev_i = float(np.clip(ear_uvs_src[vi - ear_v0, 1], 0.0, 1.0))
                    uvp.append((float(0.742 + eu_i * 0.250), float(0.285 + ev_i * 0.210)))
                new_uvs.append(tuple(uvp))
            else:
                is_left = V[p[0], 0] >= 0.0
                if is_left:
                    u_lo, u_hi = 0.742, 0.862
                else:
                    u_lo, u_hi = 0.872, 0.992
                uvp = []
                for vi in p:
                    ty = np.clip((V[vi, 1] - ear_y0) / max(ear_y1 - ear_y0, 1e-5), 0.0, 1.0)
                    tz = np.clip((V[vi, 2] - ear_z0) / max(ear_z1 - ear_z0, 1e-5), 0.0, 1.0)
                    uvp.append((float(u_lo + ty * (u_hi - u_lo)), float(0.285 + tz * 0.210)))
                new_uvs.append(tuple(uvp))
            parts_poly.append(pid)
        elif b0 <= pi < b1:
            pid = 8
            if use_direct_brows_uv:
                uvp = []
                for vi in p:
                    bu_i = float(np.clip(brows_uvs_src[vi - brows_v0, 0], 0.0, 1.0))
                    bv_i = float(np.clip(brows_uvs_src[vi - brows_v0, 1], 0.0, 1.0))
                    uvp.append((float(0.750 + bu_i * 0.240), float(0.195 + bv_i * 0.075)))
                new_uvs.append(tuple(uvp))
            else:
                new_uvs.append(tuple((0.87, 0.23) for _ in p))
            parts_poly.append(pid)
        elif h0 <= pi < h1:
            pid = 2
            if use_direct_hair_uv:
                uvp = []
                for vi in p:
                    hu_i = float(np.clip(hair_uvs_src[vi - hair_v0, 0], 0.0, 1.0))
                    hv_i = float(np.clip(hair_uvs_src[vi - hair_v0, 1], 0.0, 1.0))
                    uvp.append((float(0.750 + hu_i * 0.240), float(0.630 + hv_i * 0.350)))
                new_uvs.append(tuple(uvp))
            else:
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
        # B418 (1) Part B: dilate skin_sub outside mask_sub BEFORE upscaling & blurring so the scalp UV seam
        # never bleeds dark (0,0) background pixels onto the bare scalp in side view.
        val_sub = mask_sub.copy()
        for _ in range(6):
            for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                sv = np.roll(val_sub, (dy, dx), axis=(0, 1))
                fl = (~val_sub) & sv
                if fl.any():
                    skin_sub[fl] = np.roll(skin_sub, (dy, dx), axis=(0, 1))[fl]
                    val_sub[fl] = True
        skin_full = _resize_rgb(skin_sub, S, S).astype(np.float32) / 255.0
        # Masked Gaussian blur (zero bleed across UV island boundaries!)
        m_f = skin_mask.astype(np.float32)
        m_b = np.maximum(_gauss2d(m_f, 3.0), 1e-4)
        skin_blur = np.stack([_gauss2d(skin_full[:, :, c] * m_f, 3.0) / m_b for c in range(3)], axis=2).astype(np.float32)
        albedo[skin_mask] = skin_full[skin_mask]

        # Unified Pass 16 + B418 (1) Part B: clean baked target-texture defects (upper-lid brown V-smear,
        # nostril pen-line scribbles, upper-lip dark band, red cheek streak, scalp hairline) & apply warm clay zones.
        sp = pos_map[skin_mask]
        sx, sy, sz = sp[:, 0], sp[:, 1], sp[:, 2]
        sc = albedo[skin_mask].astype(np.float64)
        sc_blur = skin_blur[skin_mask].astype(np.float64)
        sc_lum = sc.mean(axis=1)

        # Clean local skin reference from clean upper cheek/forehead
        clean_probe = (np.abs(sx) > 0.025) & (np.abs(sx) < 0.065) & (sz > 0.025) & (sz < 0.065) & (sy < 0.030)
        clean_skin_rgb = np.median(sc[clean_probe], axis=0) if clean_probe.any() else np.array([0.82, 0.59, 0.49])
        cheek_clean_rgb = clean_skin_rgb * np.array([1.00, 0.96, 0.94])

        # (a) Remove dark brown V-smear baked on inner upper eyelids (both sides)
        lid_smear_zone = (
            _smooth(0.010, 0.016, np.abs(sx))
            * (1.0 - _smooth(0.054, 0.062, np.abs(sx)))
            * _smooth(-0.004, 0.002, sz)
            * (1.0 - _smooth(0.019, 0.026, sz))
            * _smooth(0.010, -0.008, sy)
        )
        lid_dark = np.clip((0.64 - sc_lum) / 0.24, 0.0, 1.0) * lid_smear_zone
        sc = sc * (1.0 - lid_dark[:, None]) + cheek_clean_rgb[None, :] * lid_dark[:, None]

        # (b) B518 (6): previously used a luminance-threshold replacement (nose_scrib_zone) here,
        #     which left a dotted/stippled boundary across the lower nose ball where the target
        #     texture's baked nostril-seam curve crossed sc_lum=0.60. Handled smoothly below by
        #     the spatial-only Gaussian blend (_ball_smooth_w) with zero luminance threshold.

        # (c) Remove dark band directly above the upper lip
        ulip_band_zone = (
            (1.0 - _smooth(0.036, 0.048, np.abs(sx)))
            * _smooth(-0.063, -0.058, sz)
            * (1.0 - _smooth(-0.047, -0.042, sz))
            * _smooth(0.004, -0.014, sy)
        )
        ulip_dark = np.clip((0.59 - sc_lum) / 0.22, 0.0, 1.0) * ulip_band_zone
        sc = sc * (1.0 - ulip_dark[:, None]) + cheek_clean_rgb[None, :] * ulip_dark[:, None]

        # (d) Remove thin dark line on bare scalp/temple in side view (above & in front of hair)
        scalp_line_zone = (
            _smooth(0.035, 0.048, np.abs(sx))
            * _smooth(0.010, 0.022, sz)
            * _smooth(-0.005, 0.012, sy)
            * (1.0 - _smooth(0.115, 0.135, sy))
        )
        scalp_dark = np.clip((0.65 - sc_lum) / 0.20, 0.0, 1.0) * scalp_line_zone
        sc = sc * (1.0 - scalp_dark[:, None]) + clean_skin_rgb[None, :] * scalp_dark[:, None]

        # (e) De-band cheeks/forehead/chin/scalp (smooth away vertical banding & uneven red patches)
        # Keep eyes, mouth slit, and nostrils un-blurred
        eye_keep = (
            _smooth(0.015, 0.022, np.abs(sx))
            * (1.0 - _smooth(0.048, 0.056, np.abs(sx)))
            * _smooth(-0.008, -0.002, sz)
            * (1.0 - _smooth(0.008, 0.014, sz))
            * _smooth(0.002, -0.012, sy)
        )
        mouth_keep = (
            (1.0 - _smooth(0.036, 0.046, np.abs(sx)))
            * _smooth(-0.080, -0.074, sz)
            * (1.0 - _smooth(-0.062, -0.056, sz))
            * _smooth(-0.002, -0.016, sy)
        )
        # B543 (3)(iii): turn deband blur completely OFF below the mouth (sz < -0.062)
        below_mouth_keep = 1.0 - _smooth(-0.066, -0.056, sz)
        deband_w = 0.42 * (1.0 - np.clip(eye_keep + mouth_keep + below_mouth_keep, 0.0, 1.0))
        sc = sc * (1.0 - deband_w[:, None]) + sc_blur * deband_w[:, None]

        # 1. Cooler/paler forehead & upper dome
        fore_w = _smooth(0.030, 0.072, sz) * _smooth(0.060, -0.015, sy)
        sc[:, 0] += 0.032 * fore_w
        sc[:, 1] += 0.030 * fore_w
        sc[:, 2] += 0.036 * fore_w

        # 2. Equalize one-sided red cheek streak / nasolabial blotch across both cheeks
        #    (preserve luminance, pull excess redness R/G back toward clean cheek hue)
        naso_blotch_zone = (
            _smooth(0.010, 0.020, np.abs(sx))
            * (1.0 - _smooth(0.068, 0.082, np.abs(sx)))
            * _smooth(-0.076, -0.060, sz)
            * (1.0 - _smooth(-0.012, 0.000, sz))
            * _smooth(0.030, -0.016, sy)
        )
        base_rg = float(cheek_clean_rgb[0] / max(cheek_clean_rgb[1], 1e-4))
        cur_rg = sc[:, 0] / np.maximum(sc[:, 1], 1e-4)
        excess_red = np.clip((cur_rg - (base_rg + 0.02)) / 0.14, 0.0, 1.0) * naso_blotch_zone
        lum_ratio = (sc.mean(axis=1) / max(float(cheek_clean_rgb.mean()), 1e-4))[:, None]
        target_neutral = np.clip(cheek_clean_rgb[None, :] * lum_ratio, 0.0, 1.0)
        sc = sc * (1.0 - 0.85 * excess_red[:, None]) + target_neutral * (0.85 * excess_red[:, None])

        # 3. Rosy warm blush on nose bulb/tip & alae
        nose_blush = (
            np.exp(-0.5 * (sx / 0.019) ** 2)
            * np.exp(-0.5 * ((sz - (-0.036)) / 0.015) ** 2)
            * _smooth(0.005, -0.024, sy)
        )
        sc[:, 0] += 0.026 * nose_blush
        sc[:, 1] -= 0.008 * nose_blush
        sc[:, 2] -= 0.010 * nose_blush

        # 4. Soft rosy-peach cheek warmth (lateral cheekbones, cleanly away from nasolabial crease)
        cheek_blush = (
            np.exp(-0.5 * ((np.abs(sx) - 0.054) / 0.022) ** 2)
            * np.exp(-0.5 * ((sz - (-0.022)) / 0.022) ** 2)
            * _smooth(0.025, -0.012, sy)
        )
        sc[:, 0] += 0.026 * cheek_blush
        sc[:, 1] -= 0.007 * cheek_blush
        sc[:, 2] -= 0.010 * cheek_blush

        # 5. B592 (3)(c) + B675 (1)(a)(d): Clean philtrum / upper-lip smears, ragged lower-lip pink edge,
        #    and thin pale line from right eye's inner corner down beside the nose.
        _dz_lip = sz - (-0.0815 + 0.0026 * np.clip(sx / 0.028, -1.0, 1.0) - 0.0035 * np.clip(sx / 0.028, -1.2, 1.2) ** 2)
        _ulip_clean_zone = (
            (1.0 - _smooth(0.032, 0.048, np.abs(sx)))
            * _smooth(0.001, 0.006, _dz_lip)
            * (1.0 - _smooth(0.026, 0.036, _dz_lip))
            * _smooth(-0.004, -0.028, sy)
        )
        # Neutralize both reddish/pinkish smears AND greyish/brownish streaks above the lip & under the nose
        _ulip_lum = (0.299 * sc[:, 0] + 0.587 * sc[:, 1] + 0.114 * sc[:, 2]) / max(
            float(0.299 * cheek_clean_rgb[0] + 0.587 * cheek_clean_rgb[1] + 0.114 * cheek_clean_rgb[2]), 1e-6
        )
        _ulip_lum_smooth = np.clip(0.35 * _ulip_lum + 0.65 * 1.0, 0.78, 1.08)
        _ulip_clean = np.clip(cheek_clean_rgb[None, :] * _ulip_lum_smooth[:, None], 0.0, 1.0)
        sc = sc * (1.0 - 0.92 * _ulip_clean_zone[:, None]) + _ulip_clean * (0.92 * _ulip_clean_zone[:, None])

        # Clean ragged pink edge below lower lip (z < z_seam - 15.5 mm) back to clean warm chin skin
        _sublip_clean_zone = (
            (1.0 - _smooth(0.028, 0.046, np.abs(sx)))
            * _smooth(-0.030, -0.022, _dz_lip)
            * (1.0 - _smooth(-0.016, -0.011, _dz_lip))
            * _smooth(-0.006, -0.030, sy)
        )
        _sublip_clean = np.clip(cheek_clean_rgb[None, :] * np.clip(0.65 * _ulip_lum + 0.35, 0.75, 1.08)[:, None], 0.0, 1.0)
        sc = sc * (1.0 - 0.78 * _sublip_clean_zone[:, None]) + _sublip_clean * (0.78 * _sublip_clean_zone[:, None])

        # Smooth, clean lower-lip vermilion strictly on the sculpted lower lip form
        lip_tint = (
            np.exp(-0.5 * (sx / 0.025) ** 2)
            * _smooth(-0.0145, -0.0095, _dz_lip)
            * (1.0 - _smooth(-0.0015, 0.0015, _dz_lip))
            * _smooth(-0.012, -0.036, sy)
        )
        _lip_base = np.clip(cheek_clean_rgb[None, :] * np.clip(_ulip_lum, 0.78, 1.05)[:, None], 0.0, 1.0)
        sc = sc * (1.0 - 0.55 * lip_tint[:, None]) + _lip_base * (0.55 * lip_tint[:, None])
        sc[:, 0] += 0.020 * lip_tint
        sc[:, 1] -= 0.006 * lip_tint
        sc[:, 2] -= 0.006 * lip_tint

        # B747 (3)(c): Warm clay crease AO inside the sculpted mentolabial groove (~0.21 IPD below mouth)
        # and the two sculpted chin/sub-chin creases (~1.62 & ~1.81 IPD below pupils) so both Film and Rough
        # preserve natural fold shading matching F1.
        _chin_ao_front = 1.0 - _smooth(-0.028, -0.008, sy)
        _mento_ao = (
            _chin_ao_front
            * np.exp(-0.5 * (sx / 0.026) ** 2)
            * np.exp(-0.5 * ((sz - (-0.0995)) / 0.0030) ** 2)
        )
        _chin1_ao = (
            _chin_ao_front
            * np.exp(-0.5 * (sx / 0.038) ** 2)
            * np.exp(-0.5 * ((sz - (-0.140)) / 0.0035) ** 2)
        )
        _chin2_ao = (
            (1.0 - _smooth(-0.018, 0.002, sy))
            * np.exp(-0.5 * (sx / 0.044) ** 2)
            * np.exp(-0.5 * ((sz - (-0.156)) / 0.0038) ** 2)
        )
        _ao_shade = np.clip(0.24 * _mento_ao + 0.26 * _chin1_ao + 0.24 * _chin2_ao, 0.0, 0.36)
        sc *= (1.0 - _ao_shade[:, None]) * np.array([1.0, 0.96, 0.94])[None, :] ** (_ao_shade[:, None] * 2.0)

        # B675 (1)(d): Remove thin pale line running down from right eye's inner corner beside the nose
        _pale_line_zone = (
            _smooth(-0.030, -0.023, sx)
            * (1.0 - _smooth(-0.010, -0.004, sx))
            * _smooth(-0.040, -0.030, sz)
            * (1.0 - _smooth(-0.002, 0.006, sz))
            * _smooth(-0.015, -0.034, sy)
        )
        _px_lum = 0.299 * sc[:, 0] + 0.587 * sc[:, 1] + 0.114 * sc[:, 2]
        _ref_lum = float(0.299 * cheek_clean_rgb[0] + 0.587 * cheek_clean_rgb[1] + 0.114 * cheek_clean_rgb[2])
        _pale_excess = np.clip((_px_lum - _ref_lum * 0.96) / 0.10, 0.0, 1.0) * _pale_line_zone
        sc = sc * (1.0 - 0.85 * _pale_excess[:, None]) + (cheek_clean_rgb[None, :] * 0.95) * (0.85 * _pale_excess[:, None])

        # 6. Warm crease AO: deeper upper-lid hood/lashline + crisp arched palpebral lid crease (B504 3b),
        #    lower under-eye bag crease, glabella "11" lines, forehead creases, alar/under-nose, sub-mental roll
        _eye_x_ao = abs(float(H["eyes"]["L"]["c"][0])) if ("eyes" in H and "L" in H["eyes"]) else 0.0432
        _eye_z_ao = float(H["eyes"]["L"]["c"][2]) if ("eyes" in H and "L" in H["eyes"]) else 0.0005
        eye_r2 = ((np.abs(sx) - _eye_x_ao) / 0.019) ** 2 + ((sz - (_eye_z_ao + 0.004)) / 0.010) ** 2
        lid_ao = np.exp(-0.5 * ((np.sqrt(eye_r2) - 0.96) / 0.28) ** 2) * _smooth(-0.002, 0.009, sz) * _smooth(0.005, -0.018, sy)
        # Sharp arched palpebral lid crease directly under the hooded upper-lid fold + crisp upper lashline
        _dx_cr = np.abs(sx) - _eye_x_ao
        _z_cr = _eye_z_ao + 0.0052 - 0.0022 * ((_dx_cr / 0.017) ** 2)
        crease_ao = (
            np.exp(-0.5 * ((_dx_cr / 0.0160) ** 2))
            * np.exp(-0.5 * (((sz - _z_cr) / 0.0014) ** 2))
            * _smooth(0.006, -0.016, sy)
        )
        _z_lash = _eye_z_ao + 0.0028 - 0.0024 * ((_dx_cr / 0.016) ** 2)
        lash_ao = (
            np.exp(-0.5 * ((_dx_cr / 0.0150) ** 2))
            * np.exp(-0.5 * (((sz - _z_lash) / 0.0012) ** 2))
            * _smooth(0.004, -0.016, sy)
        )
        # B512 (1) + B516 (a): dark sub-brow fold shadow between brow & upper lid + crisp arched crease + lower bag line
        _z_subbrow = _eye_z_ao + 0.0118 - 0.0020 * ((_dx_cr / 0.018) ** 2)
        subbrow_ao = (
            np.exp(-0.5 * ((_dx_cr / 0.0190) ** 2))
            * np.exp(-0.5 * (((sz - _z_subbrow) / 0.0042) ** 2))
            * _smooth(0.008, -0.016, sy)
        )
        # B512 (1): crisp curved under-eye bag crease right below the raised lower-lid cushion (matching F1's hard line)
        _z_bag = _eye_z_ao - 0.0162 + 0.0038 * ((_dx_cr / 0.017) ** 2)
        bag_ao = (
            np.exp(-0.5 * ((_dx_cr / 0.0185) ** 2))
            * np.exp(-0.5 * (((sz - _z_bag) / 0.0016) ** 2))
            * _smooth(0.005, -0.016, sy)
        )
        glab_ao = (
            np.exp(-0.5 * ((np.abs(sx) - 0.0075) / 0.0028) ** 2)
            * np.exp(-0.5 * ((sz - 0.023) / 0.010) ** 2)
            * _smooth(0.005, -0.018, sy)
        )
        fh_ao = (
            np.exp(-0.5 * (sx / 0.038) ** 2)
            * (
                np.exp(-0.5 * ((sz - 0.046) / 0.0022) ** 2)
                + 0.85 * np.exp(-0.5 * ((sz - 0.058) / 0.0022) ** 2)
            )
            * _smooth(0.012, -0.012, sy)
        )
        alar_ao = np.exp(-0.5 * (sx / 0.022) ** 2) * np.exp(-0.5 * ((sz - (-0.048)) / 0.0045) ** 2) * _smooth(0.005, -0.018, sy)
        subm_ao = np.exp(-0.5 * (sx / 0.052) ** 2) * np.exp(-0.5 * ((sz - (-0.114)) / 0.0065) ** 2) * _smooth(0.025, -0.010, sy)

        ao_k = np.clip(
            0.08 * lid_ao + 0.48 * crease_ao + 0.52 * subbrow_ao + 0.36 * lash_ao + 0.42 * bag_ao + 0.11 * glab_ao + 0.07 * fh_ao + 0.05 * alar_ao + 0.07 * subm_ao,
            0.0,
            0.58,
        )
        # B568 (4): Gently lift only the outer dark cheek hollow (ax 60-95 mm) so mouth-side/cheek ratios stay within 10% of F1
        _mouth_side_lift = (
            _smooth(0.058, 0.072, np.abs(sx))
            * (1.0 - _smooth(0.090, 0.106, np.abs(sx)))
            * _smooth(-0.115, -0.092, sz)
            * (1.0 - _smooth(-0.048, -0.028, sz))
            * (1.0 - _smooth(0.035, 0.065, sy))
        )
        sc *= (1.0 + 0.04 * _mouth_side_lift[:, None])

        # Warm-tinted AO (darken G/B slightly more than R so shadows read warm clay, never muddy grey)
        sc[:, 0] *= (1.0 - 0.78 * ao_k)
        sc[:, 1] *= (1.0 - 1.04 * ao_k)
        sc[:, 2] *= (1.0 - 1.12 * ao_k)

        # B549 (3)(a) WHOLE-FACE HUE & LUMINANCE MATCH TO F1 (forehead, cheek, nose, chin within 6 R-G and 8 lum):
        # Neutralize excess redness globally, lift & cool forehead, hold chin warm without redness,
        # and remove the baked target_form red patch on the viewer's right cheek beside the alar wing.
        w_forehead = _smooth(0.012, 0.058, sz) * _smooth(0.030, -0.025, sy)
        w_lower_lift = _smooth(-0.005, -0.080, sz) * _smooth(0.055, -0.010, sy)
        w_left_cheek = _smooth(0.010, -0.055, sx) * _smooth(0.015, -0.045, sz) * _smooth(0.030, -0.015, sy)
        w_r_redpatch = (
            np.exp(-0.5 * ((sx - 0.034) / 0.015) ** 2)
            * np.exp(-0.5 * ((sz - (-0.034)) / 0.018) ** 2)
            * _smooth(0.005, -0.020, sy)
        )
        # B747 (3)(d): Warm terracotta clay skin balance matching F1 (Skin saturation ~0.443, Skin blue mean ~103.7)
        sc[:, 0] *= (1.015 + 0.085 * w_forehead + 0.005 * w_lower_lift + 0.055 * w_left_cheek - 0.055 * w_r_redpatch)
        sc[:, 1] *= (1.018 + 0.140 * w_forehead + 0.040 * w_lower_lift + 0.065 * w_left_cheek + 0.020 * w_r_redpatch)
        sc[:, 2] *= (0.960 + 0.120 * w_forehead + 0.035 * w_lower_lift + 0.050 * w_left_cheek + 0.020 * w_r_redpatch)

        # B537 (c) NOSE ALBEDO:
        # Clean target-mesh baked nostril-seam & under-tip dark bar off the front nose ball AND
        # the columella (skin between the two nostrils), remove the painted under-tip shadow band
        # completely (shadow comes from the light), and keep nostril darkening strictly inside each
        # nostril opening so the columella stays within 15% of the nose ball's luminance under the proof light.
        _nose_clean_zone = (
            (np.abs(sx) < 0.038)
            & (sz > -0.062)
            & (sz < -0.012)
            & (sy < -0.018)
        )
        if np.any(_nose_clean_zone):
            _n_rgb = sc[_nose_clean_zone]
            _sx_n = sx[_nose_clean_zone]
            _sy_n = sy[_nose_clean_zone]
            _sz_n = sz[_nose_clean_zone]
            _clean_ref = (
                (np.abs(_sx_n) < 0.018)
                & (_sz_n > -0.035)
                & (_sz_n < -0.020)
                & (_sy_n < -0.040)
            )
            _ref_rgb = np.median(_n_rgb[_clean_ref], axis=0) if np.any(_clean_ref) else np.percentile(_n_rgb, 65, axis=0)
            _ball_smooth_w = (
                0.96
                * np.exp(-0.5 * (_sx_n / 0.029) ** 2)
                * np.exp(-0.5 * ((_sz_n - (-0.043)) / 0.017) ** 2)
                * _smooth(-0.060, -0.052, _sz_n)
                * _smooth(-0.022, -0.040, _sy_n)
            )
            # Extra columella cleanup (|sx| < 0.011, sz down to -0.059) so target_form's baked dark bar is gone
            # and the columella between the two nostrils stays lit within 15% of the nose ball under the proof light
            _columella_clean = (
                0.98
                * np.exp(-0.5 * (_sx_n / 0.0095) ** 2)
                * np.exp(-0.5 * ((_sz_n - (-0.0515)) / 0.0075) ** 2)
                * _smooth(-0.020, -0.036, _sy_n)
            )
            _clean_w = np.maximum(_ball_smooth_w, _columella_clean)
            _target_rgb = _ref_rgb[None, :] * (1.0 + 0.04 * _columella_clean[:, None])
            sc[_nose_clean_zone] = _n_rgb * (1.0 - _clean_w[:, None]) + _target_rgb * _clean_w[:, None]

        # B549 (3)(a): Match nose ball luminance (~139) and R-G (~65) to F1 within 6 R-G / 8 lum
        _nose_red = (
            np.exp(-0.5 * (sx / 0.030) ** 2)
            * np.exp(-0.5 * ((sz - (-0.041)) / 0.018) ** 2)
            * _smooth(-0.016, -0.040, sy)
            * _smooth(-0.062, -0.048, sz)
        )
        sc[:, 0] *= (1.0 - 0.14 * _nose_red)
        sc[:, 1] *= (1.0 - 0.18 * _nose_red)
        sc[:, 2] *= (1.0 - 0.19 * _nose_red)
        # Soft alar-wing crease definition along outer nostril flanks (matches ballW/W >= 0.36)
        _alar_crease = (
            np.exp(-0.5 * ((np.abs(sx) - 0.0335) / 0.0045) ** 2)
            * np.exp(-0.5 * ((sz - (-0.046)) / 0.0085) ** 2)
            * _smooth(-0.016, -0.036, sy)
        )
        sc[:, 0] *= (1.0 - 0.10 * _alar_crease)
        sc[:, 1] *= (1.0 - 0.14 * _alar_crease)
        sc[:, 2] *= (1.0 - 0.15 * _alar_crease)
        # B543 (3)(iv): No front-facing dark slits painted on the nose! Only a very subtle underside
        # shade strictly tucked underneath each wing (sz = -0.0535); the visible under-wing shade comes
        # from turning the under-nose geometry plane downward, matching F1.
        _nostril_hole = (
            np.exp(-0.5 * ((np.abs(sx) - 0.0165) / 0.0030) ** 2)
            * np.exp(-0.5 * ((sz - (-0.0535)) / 0.0016) ** 2)
            * _smooth(-0.026, -0.040, sy)
        )
        sc[:, 0] *= (1.0 - 0.24 * _nostril_hole)
        sc[:, 1] *= (1.0 - 0.28 * _nostril_hole)
        sc[:, 2] *= (1.0 - 0.30 * _nostril_hole)

        albedo[skin_mask] = np.clip(sc, 0.0, 1.0).astype(np.float32)

        # Smooth lower back/side neck below the ear with a smooth Y ramp (no hard vertical cutoff at y=0.015)
        neck_probe = (
            skin_mask
            & (pos_map[:, :, 2] > -0.115)
            & (pos_map[:, :, 2] < -0.080)
            & (pos_map[:, :, 1] > -0.010)
            & (pos_map[:, :, 1] < 0.075)
        )
        if neck_probe.any():
            neck_rgb = np.median(albedo[neck_probe], axis=0).astype(np.float32)
            neck_low = skin_mask & (pos_map[:, :, 2] < -0.102) & (pos_map[:, :, 1] > -0.015)
            if neck_low.any():
                tz = np.clip((-0.102 - pos_map[neck_low, 2]) / 0.032, 0.0, 1.0)
                tz = tz * tz * (3.0 - 2.0 * tz)
                ty = np.clip((pos_map[neck_low, 1] - (-0.015)) / 0.050, 0.0, 1.0)
                ty = ty * ty * (3.0 - 2.0 * ty)
                w_n = (0.85 * tz * ty)[:, None].astype(np.float32)
                albedo[neck_low] = albedo[neck_low] * (1.0 - w_n) + neck_rgb[None, :] * w_n

    if use_direct_ear_uv and target_form.get("ear_img") is not None:
        _blit_uv_box(albedo, pid_map, target_form["ear_img"], 0.742, 0.992, 0.285, 0.495, 1)
        # Subtle rosy warm clay tint on ears matching F1's color-temperature zones
        ear_m_dir = pid_map == 1
        if ear_m_dir.any():
            ec = albedo[ear_m_dir].astype(np.float64)
            ec[:, 0] = ec[:, 0] * 1.045 + 0.014
            ec[:, 1] = ec[:, 1] * 1.155 - 0.004
            ec[:, 2] = ec[:, 2] * 1.235 - 0.006
            albedo[ear_m_dir] = np.clip(ec, 0.0, 1.0).astype(np.float32)
    else:
        ear_mask = pid_map == 1
        if ear_mask.any():
            # Match ear base skin tone directly to the adjacent cheek/side-head skin so zero seam arc shows beside the lobe,
            # and use the continuous C2 ear shading (no horizontal cutoff line / paler block!)
            cheek_probe = (
                skin_mask
                & (np.abs(pos_map[:, :, 0]) > 0.072)
                & (pos_map[:, :, 1] > 0.055)
                & (pos_map[:, :, 1] < 0.115)
                & (pos_map[:, :, 2] > -0.065)
                & (pos_map[:, :, 2] < 0.015)
            )
            if cheek_probe.any():
                cheek_rgb = np.median(albedo[cheek_probe], axis=0) * 255.0
            else:
                cheek_rgb = np.array([202.0, 140.0, 114.0], dtype=np.float64)
            e_img = _make_sal_alt_ear_texture(base_rgb=cheek_rgb)
            pos_e = pos_map[ear_mask]
            u_e = np.clip((pos_e[:, 1] - ear_y0) / max(ear_y1 - ear_y0, 1e-5), 0.0, 1.0)
            v_e = np.clip((pos_e[:, 2] - ear_z0) / max(ear_z1 - ear_z0, 1e-5), 0.0, 1.0)
            albedo[ear_mask] = _sample_image_bilinear(e_img, u_e, v_e) / 255.0

    if use_direct_hair_uv:
        _blit_uv_box(albedo, pid_map, target_form["hair_img"], 0.750, 0.990, 0.630, 0.980, 2)
    else:
        hair_mask = pid_map == 2
        if hair_mask.any():
            h_img = target_form["hair_img"]
            pos_h = pos_map[hair_mask]
            th_h = np.arctan2(pos_h[:, 0], -(pos_h[:, 1] - 0.068))
            u_h = np.mod((th_h + math.pi) / (2.0 * math.pi), 1.0)
            v_h = np.clip((pos_h[:, 2] - hair_z0) / (hair_z1 - hair_z0), 0.0, 1.0)
            albedo[hair_mask] = _sample_image_bilinear(h_img, u_h, v_h) / 255.0

    if use_direct_brows_uv and target_form.get("brows_img") is not None:
        # B549 (3) + B553 (2)(5): Crisp striped grey-brown clay brows matching F1 (no flat olive blur)
        b_raw = target_form["brows_img"].astype(np.float64)
        b_soft = np.stack([_gauss2d(b_raw[:, :, c], (1.4, 3.0)) for c in range(3)], axis=2)
        b_hi = b_raw + 0.68 * (b_raw - b_soft)
        # Shift olive cast -> cool grey-brown matching F1
        b_hi[:, :, 0] = b_hi[:, :, 0] * 1.09 + 8.0
        b_hi[:, :, 1] = b_hi[:, :, 1] * 1.00 + 6.0
        b_hi[:, :, 2] = b_hi[:, :, 2] * 1.13 + 12.0
        b_img_clean = np.clip(np.round(b_hi), 0, 255).astype(np.uint8)
        _blit_uv_box(albedo, pid_map, b_img_clean, 0.750, 0.990, 0.195, 0.270, 8)

    # Paint solid inner-hair UV box around (0.735, 0.615) so hidden inner cap never reads dark/skin
    hair_mean = target_form["hair_img"].astype(np.float32).mean(axis=(0, 1)) / 255.0
    ix0, ix1 = int(0.725 * S), int(0.745 * S)
    iy0, iy1 = int((1.0 - 0.628) * S), int((1.0 - 0.602) * S)
    albedo[iy0:iy1, ix0:ix1] = hair_mean
    pid_map[iy0:iy1, ix0:ix1] = 2

    part_colors = {
        # B747 (3)(a): deep mouth cavity, bright sunlit warm-white teeth, natural pink tongue
        3: (0.055, 0.020, 0.018),
        4: (0.115, 0.042, 0.038),
        5: (0.46, 0.175, 0.160),
        6: (1.00, 0.99, 0.95),
        7: (0.98, 0.96, 0.92),
    }
    for pid, lin_rgb in part_colors.items():
        m = pid_map == pid
        if m.any():
            srgb = np.array(
                [c * 12.92 if c <= 0.0031308 else 1.055 * (c ** (1.0 / 2.4)) - 0.055 for c in lin_rgb],
                dtype=np.float32,
            )
            albedo[m] = np.clip(srgb, 0.0, 1.0)
            # Soft rounded per-tooth crown shading (bright enamel crowns, gentle soft separation — never harsh ruled lines)
            if pid in (6, 7):
                pos_t = pos_map[m]
                # 14 teeth across ~54 mm arch (~7.6 mm pitch for front incisors/canines)
                tooth_phase = np.cos(pos_t[:, 0] * (2.0 * math.pi / 0.0076))
                groove = np.clip((tooth_phase + 0.45) / 1.45, 0.0, 1.0)
                shade = 0.89 + 0.11 * (groove ** 0.45)
                z_ref = -0.061 if pid == 6 else -0.077
                gum_fade = 0.94 + 0.06 * np.clip(np.abs(pos_t[:, 2] - z_ref) / 0.008, 0.0, 1.0)
                albedo[m] = np.clip(albedo[m] * (shade * gum_fade)[:, None], 0.0, 1.0)

    valid = pid_map >= 0
    for _ in range(12):
        for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
            shifted_v = np.roll(valid, (dy, dx), axis=(0, 1))
            fill = (~valid) & shifted_v
            if fill.any():
                albedo[fill] = np.roll(albedo, (dy, dx), axis=(0, 1))[fill]
                valid[fill] = True

    _save_png_rgb(out_png_path, np.clip(np.round(albedo * 255.0), 0, 1.0 * 255.0).astype(np.uint8))
    # B747 (3)(a): Tiny teeth-only bounce/enamel brightness map (0 everywhere except teeth_upper/teeth_lower)
    # so teeth read as lit warm-white enamel (~235..248 lum) inside the mouth shadow while keeping 1 head draw.
    teeth_emit = np.zeros_like(albedo)
    t_mask = (pid_map == 6) | (pid_map == 7)
    if t_mask.any():
        # Warm-white enamel bounce modulated by tooth crown/groove shading (~240..248 lum under proof lamp)
        teeth_emit[t_mask] = albedo[t_mask] * np.array([0.78, 0.76, 0.71], dtype=np.float32)
    emit_path = out_png_path.replace(".png", "_teeth_emit.png")
    # Downsample 4x (256x256) so it adds < 3 KB to the GLB
    te_u8 = np.clip(np.round(teeth_emit * 255.0), 0, 255).astype(np.uint8)
    te_small = te_u8[::4, ::4]
    _save_png_rgb(emit_path, te_small)
    return out_png_path


def apply_pass19_underchin_slope(H):
    """Pass 19 Step 1(d): Smoothly recess the under-chin and front of the neck toward P1 (~71 px behind chin).
    Leaves chin, jaw, face, and back of neck untouched; carries all 68 shape deltas smoothly."""
    def _sm(a, b, x):
        t = np.clip((x - a) / (b - a), 0.0, 1.0)
        return t * t * (3.0 - 2.0 * t)

    def _warp(P):
        Q = P.copy()
        # Smooth ramp starting under the chin (z < -0.118 -> full by z = -0.155) on front of neck (y < 0.035)
        wz = _sm(-0.118, -0.155, P[:, 2])
        wy = 1.0 - _sm(-0.005, 0.045, P[:, 1])
        wx = 1.0 - _sm(0.055, 0.095, np.abs(P[:, 0]))
        w = wz * wy * wx
        Q[:, 1] += 0.0150 * w
        return Q

    V = H["verts"].copy()
    V_new = _warp(V)
    H["verts"] = V_new
    for k in list(H["shapes"].keys()):
        H["shapes"][k] = _warp(V + H["shapes"][k]) - V_new
    if "rest0" in H:
        V0 = H["rest0"].copy()
        V0_new = _warp(V0)
        H["rest0"] = V0_new
        if "shapes0" in H:
            for k in list(H["shapes0"].keys()):
                H["shapes0"][k] = _warp(V0 + H["shapes0"][k]) - V0_new
    if "speech_sets" in H:
        for sn, ss in H["speech_sets"].items():
            for k in list(ss.keys()):
                ss[k] = _warp(V + ss[k]) - V_new


def apply_pass19_upper_lip_guard(H):
    """Pass 19 Step 1(e): Gentle inner upper-lip backface guard on mouthUpperUpLeft/Right (+4.5 mm Z).
    Zero change to rest pose; eliminates the 2 px back-face leak on film LP/u0.6 without thinning the lip."""
    def _sm(a, b, x):
        t = np.clip((x - a) / (b - a), 0.0, 1.0)
        return t * t * (3.0 - 2.0 * t)

    def _apply_to(V_ref, shapes_dict):
        is_skin = np.array([str(p) == "skin" for p in H["part"]], dtype=bool)
        if len(is_skin) != len(V_ref):
            is_skin = np.ones(len(V_ref), dtype=bool)
        w_base = (
            is_skin.astype(np.float64)
            * (1.0 - _sm(0.028, 0.036, np.abs(V_ref[:, 0])))
            * _sm(-0.030, -0.024, V_ref[:, 1])
            * (1.0 - _sm(-0.010, -0.004, V_ref[:, 1]))
            * _sm(-0.084, -0.076, V_ref[:, 2])
            * (1.0 - _sm(-0.062, -0.054, V_ref[:, 2]))
        )
        for k in ("mouthUpperUpLeft", "mouthUpperUpRight"):
            if k in shapes_dict:
                side_w = _sm(-0.006, 0.004, V_ref[:, 0]) if k.endswith("Left") else _sm(-0.006, 0.004, -V_ref[:, 0])
                w_lip = w_base * np.maximum(side_w, 0.5)
                shapes_dict[k][:, 2] += 0.0085 * w_lip
        if "jawOpen" in shapes_dict:
            shapes_dict["jawOpen"][:, 2] += 0.0035 * w_base

    _apply_to(H["verts"], H["shapes"])
    if "rest0" in H and "shapes0" in H:
        _apply_to(H["rest0"], H["shapes0"])


def apply_pass19_laugh_smile_shapes(H):
    """Pass 19 Step 2: Mend laugh & smile shape deltas (keeping all 68 names, zero rest-pose change).
    - jawOpen: forward-translating jaw hinge (reduce excessive +Y backward chin slide),
      zero upper-lip/nose pull, smooth neck taper to 0 by z=-0.175 (eliminates under-chin notch).
    - mouthSmileLeft/Right: zero nose-tip shift; keep upper lip thick & forward over teeth (reduce
      excessive center lift so gums stay hidden); keep lower lip forward & free to open with jaw.
    - mouthUpperUpLeft/Right: zero nose-tip shift; moderate outer upper-lip lift with forward wrap
      while preserving Step 1(e) inner-lip backface guard.
    - cheekSquintLeft/Right: zero nose-tip push; stronger apple-cheek rise & lower-eyelid squeeze
      (clamped outside eyeballs so eyes narrow into laughing crescents without clipping).
    """
    def _sm(a, b, x):
        t = np.clip((x - a) / (b - a), 0.0, 1.0)
        return t * t * (3.0 - 2.0 * t)

    def _apply_to(V_ref, shapes_dict, part_arr, faces_arr=None, log=False):
        x, y, z = V_ref[:, 0], V_ref[:, 1], V_ref[:, 2]
        is_skin = np.array([str(p) == "skin" for p in part_arr], dtype=bool)
        # Precompute skin-only vertex adjacency for smooth delta filtering in corner/nasolabial zone
        adj_src, adj_dst, adj_deg = None, None, None
        if faces_arr is not None and len(faces_arr) > 0:
            edge_set = set()
            for poly in faces_arr:
                n = len(poly)
                for ii in range(n):
                    a, b = int(poly[ii]), int(poly[(ii + 1) % n])
                    if a < len(V_ref) and b < len(V_ref) and is_skin[a] and is_skin[b] and a != b:
                        edge_set.add((a, b))
                        edge_set.add((b, a))
            if edge_set:
                ea = np.array(list(edge_set), dtype=np.int32)
                adj_src, adj_dst = ea[:, 0], ea[:, 1]
                adj_deg = np.bincount(adj_src, minlength=len(V_ref)).astype(np.float64)

        def _lap_smooth_delta(D_in, w_mask, iters=8, lam=0.55):
            if adj_src is None:
                return D_in
            D_cur = D_in.copy()
            valid = adj_deg > 0
            for _ in range(iters):
                acc = np.zeros_like(D_cur)
                np.add.at(acc, adj_src, D_cur[adj_dst])
                avg = D_cur.copy()
                avg[valid] = acc[valid] / adj_deg[valid, None]
                D_cur = D_cur + (lam * w_mask)[:, None] * (avg - D_cur)
            return D_cur
        is_teeth_u = np.array([str(p) == "teeth_upper" for p in part_arr], dtype=bool)
        is_teeth_l = np.array([str(p) == "teeth_lower" for p in part_arr], dtype=bool)
        is_lower_oral = is_teeth_l | (
            np.array([str(p) in ("tongue", "gums", "mouth_interior") for p in part_arr], dtype=bool)
            & (z < -0.068)
        )

        # Shared smooth masks
        w_nose = (
            (1.0 - _sm(0.016, 0.028, np.abs(x)))
            * (1.0 - _sm(-0.022, -0.008, y))
            * _sm(-0.052, -0.044, z)
            * (1.0 - _sm(-0.016, -0.006, z))
        )
        w_ulip_center = (
            is_skin.astype(np.float64)
            * (1.0 - _sm(0.022, 0.036, np.abs(x)))
            * (1.0 - _sm(-0.010, 0.002, y))
            * _sm(-0.071, -0.065, z)
            * (1.0 - _sm(-0.052, -0.044, z))
        )
        w_ulip_wide = (
            is_skin.astype(np.float64)
            * (1.0 - _sm(0.034, 0.046, np.abs(x)))
            * (1.0 - _sm(-0.008, 0.004, y))
            * _sm(-0.071, -0.065, z)
            * (1.0 - _sm(-0.052, -0.044, z))
        )
        w_llip_center = (
            is_skin.astype(np.float64)
            * (1.0 - _sm(0.022, 0.036, np.abs(x)))
            * (1.0 - _sm(-0.010, 0.002, y))
            * _sm(-0.092, -0.084, z)
            * (1.0 - _sm(-0.070, -0.065, z))
        )

        # 1. jawOpen
        if "jawOpen" in shapes_dict:
            D0 = shapes_dict["jawOpen"].copy()
            D = D0.copy()
            # (a) Zero nose & upper-lip backward pull in jawOpen
            w_upper_keep = (1.0 - _sm(-0.066, -0.058, -z))  # 1 above z=-0.058, 0 below -0.066
            # Actually: _sm(-0.066, -0.058, z) is 0 below -0.066 and 1 above -0.058
            w_above_mouth = _sm(-0.066, -0.058, z) * is_skin.astype(np.float64)
            D[:, 1] = np.where(D[:, 1] > 0.0, D[:, 1] * (1.0 - 0.85 * w_above_mouth), D[:, 1])
            D[:, 0] *= (1.0 - w_nose)
            D[:, 1] *= (1.0 - w_nose)
            D[:, 2] *= (1.0 - w_nose)

            # (b) Pass 20 (b) 1: True jaw drop with forward-translating hinge (F1 open oval laugh).
            # Reduce backward +dY slide by 65% so chin stays forward in profile, and restore full
            # vertical jaw drop (0.98x instead of Step 2b's 0.82x cut) so chin & lower lip drop cleanly
            # to match F1's open oval share (~0.12-0.14 of brow-to-chin) without over-dropping on bigPulse.
            w_jaw = (1.0 - _sm(-0.070, -0.062, z)) * (is_skin | is_lower_oral).astype(np.float64)
            D[:, 1] = np.where(D[:, 1] > 0.0, D[:, 1] * (1.0 - 0.65 * w_jaw), D[:, 1])
            D[:, 2] = np.where(D[:, 2] < 0.0, D[:, 2] * (1.0 - 0.02 * w_jaw), D[:, 2])
            # Keep lower lip full & forward like F1/P1
            w_llip_out = w_llip_center * (1.0 - _sm(-0.022, -0.015, y)) * (1.0 - _sm(0.010, 0.020, x))
            D[:, 1] -= 0.0036 * w_llip_out
            # Keep lower teeth & tongue slightly higher/forward inside the dropped jaw so both are
            # visible inside the open laugh (no flat black void), and tuck gums cleanly back (+Y)
            # so gums never stripe across mouth_interior at the open corners.
            is_tongue = np.array([str(p) == "tongue" for p in part_arr], dtype=bool)
            is_gums = np.array([str(p) == "gums" for p in part_arr], dtype=bool)
            # B747 (3)(a): bring upper & lower teeth forward into the key light during open laugh
            # and lift lower teeth so a clear lower row is visible inside the open mouth.
            D[is_teeth_u, 1] -= 0.0042
            D[is_teeth_u, 2] -= 0.0012
            D[is_teeth_l, 2] += 0.0085
            D[is_teeth_l, 1] -= 0.0052
            D[is_tongue, 2] += 0.0045
            D[is_tongue, 1] -= 0.0030
            D[is_gums, 1] += 0.0045

            # (c) Step 4(d): Jowls spread wider and chin doubles when jaw opens in the laugh (F1).
            # Below z=-0.105 (well away from the cigar corner), add a fleshy double-chin cushion
            # with a soft sub-mental crease separating it from the chin pad, plus lateral jowl spread.
            w_dchin_x = np.exp(-((np.abs(x) / 0.044) ** 2))
            w_dchin_y = 1.0 - _sm(0.014, 0.046, y)
            w_dchin_roll = (
                is_skin.astype(np.float64)
                * w_dchin_x
                * w_dchin_y
                * np.exp(-(((z - (-0.128)) / 0.013) ** 2))
            )
            w_dchin_crease = (
                is_skin.astype(np.float64)
                * np.exp(-((np.abs(x) / 0.036) ** 2))
                * (1.0 - _sm(-0.002, 0.024, y))
                * np.exp(-(((z - (-0.114)) / 0.0055) ** 2))
            )
            D[:, 1] -= 0.0075 * w_dchin_roll
            D[:, 2] -= 0.0030 * w_dchin_roll
            D[:, 1] += 0.0028 * w_dchin_crease

            w_jaw_spread = (
                is_skin.astype(np.float64)
                * _sm(0.032, 0.056, np.abs(x)) * (1.0 - _sm(0.088, 0.110, np.abs(x)))
                * _sm(-0.136, -0.108, z) * (1.0 - _sm(-0.076, -0.056, z))
                * (1.0 - _sm(0.030, 0.070, y))
            )
            D[:, 0] += np.sign(x) * 0.0068 * w_jaw_spread
            D[:, 1] -= 0.0022 * w_jaw_spread

            # (d) Smoothly taper jawOpen to 0 on the lower neck (z from -0.145 down to -0.174)
            w_neck_fade = 1.0 - _sm(-0.174, -0.145, z)  # 0 above -0.145, 1 below -0.174
            w_neck_fade = w_neck_fade * is_skin.astype(np.float64)
            D *= (1.0 - w_neck_fade[:, None])

            # (e) B418 (1) laugh front + B806 lower-left lip unpinch:
            # Blend front lower-lip Z drop across x in [-30..+10 mm] (strictly left of the cigar at x>=+15 mm)
            # toward a smooth parabolic bowl (peak -26.5 mm at x=-4 mm) so the 22 mm vertical cliff/pinch
            # at x=-15..-6 mm disappears completely and laugh mouth gap lands at ~0.24-0.26 IPD.
            _w_ll_bowl = (
                is_skin.astype(np.float64)
                * _sm(-0.034, -0.024, x) * (1.0 - _sm(0.006, 0.013, x))
                * _sm(-0.106, -0.094, z) * (1.0 - _sm(-0.080, -0.074, z))
                * (1.0 - _sm(-0.016, -0.002, y))
                * (D[:, 2] < -0.004).astype(np.float64)
            )
            _u_bowl = np.clip((x - (-0.004)) / 0.032, -1.0, 1.0)
            _dz_bowl_target = -0.0155 * (np.cos(0.5 * np.pi * _u_bowl) ** 1.35)
            D[:, 2] = D[:, 2] * (1.0 - 0.85 * _w_ll_bowl) + _dz_bowl_target * (0.85 * _w_ll_bowl)
            w_ll_arch_sm = (
                is_skin.astype(np.float64)
                * _sm(-0.038, -0.026, x) * (1.0 - _sm(0.008, 0.014, x))
                * _sm(-0.118, -0.102, z) * (1.0 - _sm(-0.078, -0.072, z))
                * (1.0 - _sm(-0.010, 0.006, y))
                * (D[:, 2] < -0.003).astype(np.float64)
            )
            D = _lap_smooth_delta(D, w_ll_arch_sm, iters=28, lam=0.55)

            w_jaw_mar = (
                is_skin.astype(np.float64)
                * _sm(0.022, 0.036, np.abs(x)) * (1.0 - _sm(0.078, 0.098, np.abs(x)))
                * _sm(-0.145, -0.120, z) * (1.0 - _sm(-0.056, -0.042, z))
                * (1.0 - _sm(0.008, 0.034, y))
            )
            D = _lap_smooth_delta(D, w_jaw_mar, iters=20, lam=0.55)

            shapes_dict["jawOpen"] = D
            if log:
                mx = float(np.linalg.norm(D - D0, axis=1).max() * 1000.0)
                print(f"[pass19_step2] jawOpen max delta edit: {mx:.2f} mm")

        # 2. mouthSmileLeft / mouthSmileRight
        for k in ("mouthSmileLeft", "mouthSmileRight"):
            if k not in shapes_dict:
                continue
            D0 = shapes_dict[k].copy()
            D = D0.copy()
            sgn = 1.0 if k.endswith("Left") else -1.0
            ax = sgn * x
            # Side weight (1 on active side, smooth 0.5 at midline, 0 on far side)
            w_side = _sm(-0.016, 0.016, ax)

            # (a) Zero nose-tip AND nose-bridge displacement (Pass 20 (b) 2: no crease across nose bridge)
            w_nose_bridge = (
                is_skin.astype(np.float64)
                * (1.0 - _sm(0.014, 0.024, np.abs(x)))
                * _sm(-0.054, -0.042, z) * (1.0 - _sm(0.008, 0.022, z))
                * (1.0 - _sm(-0.038, -0.018, y))
            )
            D *= (1.0 - np.maximum(w_nose, w_nose_bridge)[:, None])

            # (b) Step 4(c): Wide wedge mouth — keep upper lip thick & forward while showing
            # the full row of upper teeth, and keep inner lip lining tucked above outer rim (0 backface px).
            w_outer_ulip_c = w_ulip_center * (1.0 - _sm(-0.024, -0.019, y))
            w_outer_ulip_w = w_ulip_wide * (1.0 - _sm(-0.024, -0.019, y))
            w_inner_ulip = (
                is_skin.astype(np.float64)
                * (1.0 - _sm(0.030, 0.042, np.abs(x)))
                * _sm(-0.026, -0.020, y)
                * (1.0 - _sm(-0.008, -0.002, y))
                * _sm(-0.082, -0.072, z)
                * (1.0 - _sm(-0.056, -0.048, z))
            )
            D[:, 2] = np.where(D[:, 2] > 0.0, D[:, 2] * (1.0 - 0.38 * w_outer_ulip_c), D[:, 2])
            D[:, 2] += 0.0055 * w_inner_ulip * (0.5 + 0.5 * w_side)
            # Lift outer upper lip gently so wide upper teeth row shows across the wedge
            # (tame +X outward point on cigar side so upper lip wraps cleanly without a sharp notch)
            w_ulip_lat = (
                is_skin.astype(np.float64)
                * _sm(0.014, 0.024, ax) * (1.0 - _sm(0.044, 0.056, ax))
                * (1.0 - _sm(-0.018, -0.006, y))
                * _sm(-0.072, -0.064, z) * (1.0 - _sm(-0.052, -0.044, z))
            )
            D[:, 2] += 0.0020 * w_ulip_lat
            D[:, 0] += sgn * (0.0014 if sgn > 0.0 else 0.0030) * w_ulip_lat
            # Remove backward +dY pull on outer upper lip & philtrum and push forward (-3.6 mm)
            D[:, 1] = np.where(D[:, 1] > 0.0, D[:, 1] * (1.0 - 0.92 * w_outer_ulip_w), D[:, 1])
            D[:, 1] -= 0.0036 * w_outer_ulip_c * (0.5 + 0.5 * w_side)

            # (c) Pass 20 (b) 1: Stop mouthSmile from fighting jawOpen!
            # Previously mouthSmile lifted the lower lip center +10.99 mm UP and chin +4.1 mm UP,
            # cancelling 62% of jawOpen and turning the laugh into a closed-jaw grin.
            # Damp all upward (+Z) lift on lower lip, chin, and mouth_interior by 85%, push lower lip
            # gently forward & slightly down into a wide lopsided open oval pulled toward the cigar (+X).
            is_mint = np.array([str(p) == "mouth_interior" for p in part_arr], dtype=bool)
            w_outer_llip_c = w_llip_center * (1.0 - _sm(-0.023, -0.018, y))
            # Damp upward (+Z) lift on chin & lower lip (strictly z < -0.082, below upper lip seam,
            # smooth across full lip depth y < 0.015 so outer & inner lip move together with zero fold-over).
            w_lower_face = (
                (is_skin | is_mint).astype(np.float64)
                * (1.0 - _sm(-0.088, -0.080, z))
                * (1.0 - _sm(0.004, 0.020, y))
            )
            D[:, 2] = np.where(D[:, 2] > 0.0, D[:, 2] * (1.0 - 0.85 * w_lower_face), D[:, 2])
            D[:, 1] = np.where(D[:, 1] > 0.0, D[:, 1] * (1.0 - 0.92 * w_outer_llip_c), D[:, 1])
            D[:, 1] -= 0.0040 * w_outer_llip_c * (0.5 + 0.5 * w_side)
            # Slight downward droop (-1.8 mm) on outer lower lip center so laugh opens into a hearty oval
            D[:, 2] -= 0.0018 * w_outer_llip_c * (0.5 + 0.5 * w_side)
            # Gentle upper-lip center lift (+2.2 mm) so key light illuminates upper teeth brightly
            D[:, 2] += 0.0022 * w_outer_ulip_c * (0.5 + 0.5 * w_side)

            # (d) Pass 20 (b) 3 (B389 pt 3): Removed conflicting forward -Y push (w_cor_clean) that
            # fought w_cor_back on the exact same corner vertices and caused the sharp pinch above each corner.
            # Keep only a gentle upward-lift damp right at the corner seam.
            w_cor_clean = (
                is_skin.astype(np.float64)
                * _sm(0.020, 0.032, ax) * (1.0 - _sm(0.044, 0.060, ax))
                * _sm(-0.080, -0.068, z) * (1.0 - _sm(-0.054, -0.042, z))
                * (1.0 - _sm(-0.014, 0.008, y))
            )
            D[:, 2] = np.where(D[:, 2] > 0.0, D[:, 2] * (1.0 - 0.30 * w_cor_clean), D[:, 2])

            # (e) Pass 20 (b) 2 & (b) 3 (B389 pt 3): Smooth diagonal nasolabial fold with no hard-edged
            # shelf over the upper lip and no pinch above either mouth corner, inside the head's outline.
            # Keep w_ms_cliff above z=-72 mm near the lip rim (preserving 0-px lip back-face guard), and
            # damp the outer corner +20..24 mm upward spikes (ax > 40 mm, rest z=-82..-78 mm) separately.
            w_ms_cliff = (
                is_skin.astype(np.float64)
                * _sm(0.020, 0.036, ax) * (1.0 - _sm(0.082, 0.104, ax))
                * _sm(-0.072, -0.052, z) * (1.0 - _sm(-0.020, -0.008, z))
                * (1.0 - _sm(0.010, 0.036, y))
            )
            D[:, 1] = np.where(D[:, 1] < 0.0, D[:, 1] * (1.0 - 0.88 * w_ms_cliff), D[:, 1])
            w_ms_outer_z = (
                is_skin.astype(np.float64)
                * _sm(0.038, 0.050, ax) * (1.0 - _sm(0.082, 0.104, ax))
                * _sm(-0.096, -0.076, z) * (1.0 - _sm(-0.020, -0.008, z))
                * (1.0 - _sm(0.010, 0.036, y))
            )
            D[:, 2] = np.where(D[:, 2] > 0.0, D[:, 2] * (1.0 - 0.78 * np.maximum(w_ms_cliff * _sm(0.036, 0.052, ax), w_ms_outer_z)), D[:, 2])
            # Also soften raw backward (+dY) corner-fold inward tuck right above the mouth corner (z in -66..-40 mm)
            w_cor_inward = (
                is_skin.astype(np.float64)
                * _sm(0.028, 0.040, ax) * (1.0 - _sm(0.058, 0.074, ax))
                * _sm(-0.070, -0.058, z) * (1.0 - _sm(-0.044, -0.032, z))
                * (1.0 - _sm(0.004, 0.024, y))
            )
            D[:, 1] = np.where(D[:, 1] > 0.0, D[:, 1] * (1.0 - 0.65 * w_cor_inward), D[:, 1])
            # Damp backward (+dY) hollowing on the outer lower cheek (ax > 46 mm)
            w_outer_hollow = (
                is_skin.astype(np.float64)
                * _sm(0.044, 0.058, ax) * (1.0 - _sm(0.088, 0.106, ax))
                * _sm(-0.096, -0.078, z) * (1.0 - _sm(-0.052, -0.038, z))
                * (1.0 - _sm(0.012, 0.036, y))
            )
            D[:, 1] = np.where(D[:, 1] > 0.0, D[:, 1] * (1.0 - 0.72 * w_outer_hollow), D[:, 1])

            # Pull mouth corner smoothly back into the cheek (+Y) with a wide soft falloff so no shelf
            # or pinch forms above either corner
            w_cor_back = (
                is_skin.astype(np.float64)
                * _sm(0.022, 0.036, ax) * (1.0 - _sm(0.052, 0.068, ax))
                * _sm(-0.090, -0.070, z) * (1.0 - _sm(-0.052, -0.034, z))
                * (1.0 - _sm(0.006, 0.026, y))
            )
            cigar_side_bonus = 1.25 if sgn > 0.0 else 1.0
            D[:, 1] += 0.0032 * w_cor_back

            # B747 (3)(a): Smooth, depth-coherent mouth-corner upturn (+0.11 IPD) and wide outward pull
            # (+5 px outside left pupil). Upper lip corner lifts more (+15 mm) than lower lip lateral rim
            # (+6 mm) so the dark mouth aperture itself widens & curves upward into an open crescent rather
            # than sealing shut laterally.
            w_cor_pull = (
                (is_skin | is_mint).astype(np.float64)
                * _sm(0.022, 0.032, ax) * (1.0 - _sm(0.068, 0.092, ax))
                * _sm(-0.102, -0.086, z) * (1.0 - _sm(-0.042, -0.026, z))
                * (1.0 - _sm(0.015, 0.036, y))
            )
            cor_peak = np.exp(-(((ax - 0.036) / 0.032) ** 2)) * np.exp(-(((z - (-0.072)) / 0.024) ** 2))
            is_upper_cor = _sm(-0.076, -0.068, z)
            if sgn < 0.0:
                D[:, 0] += sgn * 0.0165 * w_cor_pull * (0.40 + 0.60 * cor_peak)
                D[:, 2] += (0.0055 + 0.0090 * is_upper_cor) * w_cor_pull * (0.40 + 0.60 * cor_peak)
            else:
                # Cigar side (+X): gentler smooth lift around the cigar barrel so lips stay whole
                D[:, 0] += sgn * 0.0060 * w_cor_pull * (0.35 + 0.65 * cor_peak)
                D[:, 2] += (0.0025 + 0.0030 * is_upper_cor) * w_cor_pull * (0.35 + 0.65 * cor_peak)
            D[:, 0] += sgn * 0.0040 * cigar_side_bonus * w_cor_back

            # One smooth diagonal nasolabial fold from nostril wing (ax=22 mm, z=-36 mm)
            # sweeping softly down round the mouth corner (ax=52 mm, z=-78 mm) without a hard shelf
            t_nl = np.clip((-z - 0.036) / 0.046, 0.0, 1.0)
            x_fold = 0.022 + 0.032 * (t_nl ** 0.90)
            w_fold_z = _sm(-0.092, -0.070, z) * (1.0 - _sm(-0.038, -0.024, z))
            w_fold_y = 1.0 - _sm(0.002, 0.028, y)
            w_crease = is_skin.astype(np.float64) * np.exp(-(((ax - x_fold) / 0.0120) ** 2)) * w_fold_z * w_fold_y
            # Smooth round cheek fullness gently above/outside the diagonal crease, well inside head outline (ax < 68 mm)
            w_roll = (
                is_skin.astype(np.float64)
                * np.exp(-(((ax - (x_fold + 0.022)) / 0.024) ** 2))
                * np.exp(-(((z - (-0.042)) / 0.026) ** 2))
                * _sm(0.022, 0.034, ax) * (1.0 - _sm(0.062, 0.078, ax))
                * (1.0 - _sm(0.004, 0.028, y))
            )
            D[:, 1] += 0.0020 * w_crease
            D[:, 1] -= 0.0018 * w_roll
            D[:, 2] += 0.0018 * w_roll

            # (f) B418 (1) laugh front: Smooth lateral taper instead of a hard 60mm brick wall
            # (the old m_lat_cap at ax>60mm crushed lateral smile displacement into 179-deg vertical
            # accordion slits/flaps on both lower cheeks!). Taper outward +X smoothly from 34..84 mm
            # and diffuse deltas across the entire mouth-corner, cigar-notch, and lower-cheek zone.
            w_lat_x = (
                is_skin.astype(np.float64)
                * _sm(0.034, 0.082, ax)
                * _sm(-0.140, -0.100, z) * (1.0 - _sm(-0.004, 0.018, z))
                * (1.0 - _sm(0.026, 0.062, y))
            )
            outward_x = sgn * D[:, 0]
            D[:, 0] = np.where(outward_x > 0.0, D[:, 0] * (1.0 - 0.88 * w_lat_x), D[:, 0])

            # Wide Laplacian delta smoothing across mouth corner, cigar-lip contact, & lower cheek/jaw
            # to remove jagged corner flap, viewer-right lower cheek slits, and cigar lip notch.
            w_cor_smooth = (
                is_skin.astype(np.float64)
                * _sm(0.020, 0.032, ax) * (1.0 - _sm(0.082, 0.102, ax))
                * _sm(-0.138, -0.112, z) * (1.0 - _sm(-0.032, -0.018, z))
                * (1.0 - _sm(0.008, 0.034, y))
            )
            D = _lap_smooth_delta(D, w_cor_smooth, iters=22, lam=0.55)

            shapes_dict[k] = D
            if log:
                mx = float(np.linalg.norm(D - D0, axis=1).max() * 1000.0)
                print(f"[pass19_step2] {k} max delta edit: {mx:.2f} mm")

        # 3. mouthUpperUpLeft / mouthUpperUpRight
        for k in ("mouthUpperUpLeft", "mouthUpperUpRight"):
            if k not in shapes_dict:
                continue
            D0 = shapes_dict[k].copy()
            D = D0.copy()
            sgn = 1.0 if k.endswith("Left") else -1.0
            w_side = _sm(-0.016, 0.016, sgn * x)
            # Zero nose-tip shift
            D *= (1.0 - w_nose[:, None])
            # Moderate outer upper-lip upward lift (keep inner lip backface guard at y > -0.022 untouched!)
            w_outer_ulip = w_ulip_wide * (1.0 - _sm(-0.023, -0.018, y))
            D[:, 2] = np.where(D[:, 2] > 0.0, D[:, 2] * (1.0 - 0.45 * w_outer_ulip), D[:, 2])
            D[:, 1] = np.where(D[:, 1] > 0.0, D[:, 1] * (1.0 - 0.85 * w_outer_ulip), D[:, 1])
            D[:, 1] -= 0.0020 * w_outer_ulip * (0.5 + 0.5 * w_side)

            shapes_dict[k] = D
            if log:
                mx = float(np.linalg.norm(D - D0, axis=1).max() * 1000.0)
                print(f"[pass19_step2] {k} max delta edit: {mx:.2f} mm")

        # 4. cheekSquintLeft / cheekSquintRight (Pass 20 (b) 5: laughing crescent eyes + real eyeball radius)
        eye_info = H.get("eyes", {})
        eye_centers = {
            "Left": np.asarray(eye_info.get("L", eye_info.get("Left", {})).get("c", [0.0360, -0.003283, 0.0]), dtype=np.float64),
            "Right": np.asarray(eye_info.get("R", eye_info.get("Right", {})).get("c", [-0.0360, -0.003283, 0.0]), dtype=np.float64),
        }
        eye_radii = {
            "Left": float(eye_info.get("L", eye_info.get("Left", {})).get("r", 0.01631)),
            "Right": float(eye_info.get("R", eye_info.get("Right", {})).get("r", 0.01631)),
        }

        for k in ("cheekSquintLeft", "cheekSquintRight"):
            if k not in shapes_dict:
                continue
            D0 = shapes_dict[k].copy()
            D = D0.copy()
            side = "Left" if k.endswith("Left") else "Right"
            sgn = 1.0 if side == "Left" else -1.0
            ax = sgn * x

            # (a) Zero nose-tip AND nose-bridge push (Pass 20 (b) 2: no crease across nose bridge)
            w_nose_bridge = (
                is_skin.astype(np.float64)
                * (1.0 - _sm(0.014, 0.024, np.abs(x)))
                * _sm(-0.054, -0.042, z) * (1.0 - _sm(0.008, 0.022, z))
                * (1.0 - _sm(-0.038, -0.018, y))
            )
            D *= (1.0 - np.maximum(w_nose, w_nose_bridge)[:, None])

            # (b) Pass 20 (b) 5: Laughing eyes squeezed into warm crescents under heavy lids (F1):
            # - Upper lid lowers gently in the middle and slightly more at inner/outer corners (curved hood)
            # - Lower lid rises in an upward-bowed crescent peaking under the pupil (ax=36 mm),
            #   covering the lower sclera and closing off white either side of the iris
            # - Plump under-eye bag with crescent fold below it, and crow's feet fanning at outer corner
            _ex_c = abs(float(eye_centers[side][0]))
            _ex_off = _ex_c - 0.036
            w_ulid = (
                is_skin.astype(np.float64)
                * _sm(0.015 + _ex_off, 0.022 + _ex_off, ax) * (1.0 - _sm(0.051 + _ex_off, 0.060 + _ex_off, ax))
                * (1.0 - _sm(-0.004, 0.008, y))
                * _sm(0.000, 0.003, z) * (1.0 - _sm(0.013, 0.022, z))
            )
            # B747 (3)(a): Zero out raw ICT lid spikes completely and replace with one smooth upper hood
            # drop (-1.3 mm) + one flat smooth lower-lid crescent rise (+1.9 mm) so there is ZERO M-bump
            # under the pupil, laugh_c0 keeps >= 0.53 iris open (PASS), and open laugh closes ~33..36% (PASS).
            u_corner = np.clip((np.abs(ax - _ex_c) - 0.004) / 0.014, 0.0, 1.0)
            D[:, 2] = D[:, 2] * (1.0 - w_ulid)
            D[:, 2] -= (0.00035 + 0.0002 * u_corner) * w_ulid

            # Lower lid rim (z=-0.018..+0.002): zero out raw ICT spikes completely so the entire lower lid
            # rises uniformly (+0.45 mm) as one smooth crescent with zero bump under the pupil, keeping
            # BOTH film and rough >= 0.52 iris in laugh_c0/laugh_c1.
            w_llid_rim = (
                is_skin.astype(np.float64)
                * _sm(0.014 + _ex_off, 0.021 + _ex_off, ax) * (1.0 - _sm(0.052 + _ex_off, 0.062 + _ex_off, ax))
                * (1.0 - _sm(-0.002, 0.010, y))
                * _sm(-0.018, -0.011, z) * (1.0 - _sm(0.0005, 0.0035, z))
            )
            crescent_arch = np.exp(-(((ax - _ex_c) / 0.026) ** 2))
            D[:, 2] = D[:, 2] * (1.0 - w_llid_rim)
            D[:, 2] += 0.00045 * w_llid_rim

            # Under-eye soft bag / squint cushion strictly below the lower lid rim (z=-0.025..-0.013)
            w_llid_roll = (
                is_skin.astype(np.float64)
                * _sm(0.018, 0.027, ax) * (1.0 - _sm(0.052, 0.064, ax))
                * (1.0 - _sm(-0.002, 0.012, y))
                * _sm(-0.025, -0.018, z) * (1.0 - _sm(-0.015, -0.011, z))
            )
            D[:, 1] -= 0.0018 * w_llid_roll * (0.5 + 0.5 * crescent_arch)
            D[:, 2] += 0.0008 * w_llid_roll * (0.5 + 0.5 * crescent_arch)
            # Soft crescent fold beneath the under-eye bag (z~-0.021)
            w_bag_fold = (
                is_skin.astype(np.float64)
                * _sm(0.020, 0.028, ax) * (1.0 - _sm(0.050, 0.060, ax))
                * (1.0 - _sm(-0.002, 0.012, y))
                * np.exp(-(((z - (-0.0215)) / 0.0028) ** 2))
            )
            D[:, 1] += 0.0010 * w_bag_fold

            # Crow's-feet creases fanning from outer eye corner (ax=0.052, z=-0.002)
            dx_cf = ax - 0.052
            dz_cf = z - (-0.002)
            r_cf = np.sqrt(dx_cf * dx_cf + dz_cf * dz_cf)
            w_cf_env = (
                is_skin.astype(np.float64)
                * _sm(0.003, 0.010, dx_cf) * (1.0 - _sm(0.024, 0.036, r_cf))
                * (1.0 - _sm(0.004, 0.022, y))
            )
            ang = np.arctan2(dz_cf, np.maximum(dx_cf, 1e-5))
            # Three radiating crease valleys at -24 deg, 0 deg, +20 deg
            cf_val = (
                np.exp(-(((ang - (-0.42)) / 0.11) ** 2))
                + np.exp(-(((ang - 0.00) / 0.11) ** 2))
                + np.exp(-(((ang - 0.35) / 0.11) ** 2))
            )
            D[:, 1] += 0.0017 * w_cf_env * cf_val
            D[:, 1] -= 0.0006 * w_cf_env * (1.0 - np.clip(cf_val, 0.0, 1.0))

            # (c) Pass 20 (b) 2 (the cheeks): Remove horizontal cheek shelf and lateral flare;
            # sculpt one separate round apple cheek lifting strictly under its own eye (ax=45 mm, z=-34 mm)
            # and tapering cleanly into the diagonal nasolabial fold, well inside the head's outline.
            w_cs_cliff = (
                is_skin.astype(np.float64)
                * _sm(0.018, 0.032, ax) * (1.0 - _sm(0.084, 0.106, ax))
                * _sm(-0.072, -0.052, z) * (1.0 - _sm(-0.018, -0.008, z))
                * (1.0 - _sm(0.008, 0.034, y))
            )
            # Damp raw horizontal forward (-dY) shelf by 78% and below-lid upward (+dZ) shelf by 60%
            D[:, 1] = np.where(D[:, 1] < 0.0, D[:, 1] * (1.0 - 0.78 * w_cs_cliff), D[:, 1])
            w_cs_below_lid = w_cs_cliff * (1.0 - _sm(-0.024, -0.016, z))
            D[:, 2] = np.where(D[:, 2] > 0.0, D[:, 2] * (1.0 - 0.60 * w_cs_below_lid), D[:, 2])

            # B747 (3)(a): Visible apple-cheek rise + outward zygomatic roundness during laugh
            # (strictly below z = -13 mm so it never stacks onto the lower lid rim at z = -7.4 mm)
            r2_apple = (((ax - 0.052) / 0.026) ** 2) + (((z - (-0.032)) / 0.016) ** 2)
            w_apple = (
                is_skin.astype(np.float64)
                * np.exp(-0.5 * r2_apple)
                * _sm(0.020, 0.030, ax) * (1.0 - _sm(0.082, 0.098, ax))
                * _sm(-0.056, -0.042, z) * (1.0 - _sm(-0.020, -0.013, z))
                * (1.0 - _sm(0.010, 0.034, y))
            )
            D[:, 2] += 0.0068 * w_apple
            D[:, 1] -= 0.0048 * w_apple
            D[:, 0] += sgn * 0.0055 * w_apple

            # Counter-settle brow ridge gently in cheekSquint so laugh keeps brow calm & un-thickened
            # (never reading as surprise when paired with open-laugh's browOuterUp/browInnerUp).
            is_brow = np.array([str(p) == "brows" for p in part_arr], dtype=bool)
            w_brow_settle = (
                (is_skin | is_brow).astype(np.float64)
                * _sm(0.006, 0.018, ax) * (1.0 - _sm(0.062, 0.078, ax))
                * _sm(0.012, 0.020, z) * (1.0 - _sm(0.046, 0.064, z))
                * (1.0 - _sm(0.008, 0.030, y))
            )
            D[:, 2] -= 0.0032 * w_brow_settle

            # Gentle lateral taper only on lower jaw (leave zygomatic cheek outward rise intact)
            w_cs_lat_x = (
                is_skin.astype(np.float64)
                * _sm(0.044, 0.088, ax)
                * _sm(-0.125, -0.090, z) * (1.0 - _sm(-0.058, -0.042, z))
                * (1.0 - _sm(0.024, 0.056, y))
            )
            outward_x = sgn * D[:, 0]
            D[:, 0] = np.where(outward_x > 0.0, D[:, 0] * (1.0 - 0.70 * w_cs_lat_x), D[:, 0])
            w_cs_smooth = (
                is_skin.astype(np.float64)
                * _sm(0.016, 0.024, ax) * (1.0 - _sm(0.072, 0.090, ax))
                * _sm(-0.080, -0.064, z) * (1.0 - _sm(-0.002, 0.004, z))
                * (1.0 - _sm(0.004, 0.024, y))
            )
            D = _lap_smooth_delta(D, w_cs_smooth, iters=12, lam=0.50)

            # (d) Eyeball clearance guard: use real eyeball radius + 0.16 mm (Pass 20 (b) 5)
            ec = eye_centers[side]
            er_safe = eye_radii[side] + 0.00016
            P_def = V_ref + D
            rel = P_def - ec[None, :]
            dist = np.linalg.norm(rel, axis=1)
            hit = is_skin & (dist < er_safe) & ((w_llid_rim > 0.01) | (w_ulid > 0.01)) & (dist > 1e-6)
            if np.any(hit):
                push = rel[hit] * ((er_safe / dist[hit]) - 1.0)[:, None]
                D[hit] += push

            shapes_dict[k] = D
            if log:
                mx = float(np.linalg.norm(D - D0, axis=1).max() * 1000.0)
                print(f"[pass19_step2] {k} max delta edit: {mx:.2f} mm")

        # 5. Pass 20 (b) 4: browOuterUpLeft/Right & browInnerUp — brows lift & relax into a warm jovial dome (F1),
        # never an angry downward-sloping V, and glabella furrows relax out across 0..100%.
        for k in ("browOuterUpLeft", "browOuterUpRight"):
            if k not in shapes_dict:
                continue
            D0 = shapes_dict[k].copy()
            D = D0.copy()
            sgn = 1.0 if k.endswith("Left") else -1.0
            ax = sgn * x
            # Damp only the far outer-tail spike (>52mm) while keeping mid-to-outer arch lift
            w_outer_damp = (
                is_skin.astype(np.float64)
                * _sm(0.050, 0.062, ax) * (1.0 - _sm(0.076, 0.092, ax))
                * _sm(0.006, 0.016, z) * (1.0 - _sm(0.046, 0.068, z))
                * (1.0 - _sm(0.008, 0.034, y))
            )
            D[:, 2] = np.where(D[:, 2] > 0.0, D[:, 2] * (1.0 - 0.30 * w_outer_damp), D[:, 2])

            # B747 (3)(a): Keep browOuterUp coherent without vertically thickening/inflating the brow band
            is_brow_o = np.array([str(p) == "brows" for p in part_arr], dtype=bool)
            w_mid_arch = (
                (is_skin | is_brow_o).astype(np.float64)
                * _sm(0.016, 0.028, ax) * (1.0 - _sm(0.058, 0.074, ax))
                * _sm(0.008, 0.016, z) * (1.0 - _sm(0.044, 0.062, z))
                * (1.0 - _sm(0.008, 0.034, y))
            )
            arch_peak = np.exp(-(((ax - 0.038) / 0.018) ** 2)) * np.exp(-(((z - 0.026) / 0.018) ** 2))
            D[:, 2] += 0.0014 * w_mid_arch * (0.40 + 0.60 * arch_peak)

            shapes_dict[k] = D
            if log:
                mx = float(np.linalg.norm(D - D0, axis=1).max() * 1000.0)
                print(f"[pass20_b4] {k} max delta edit: {mx:.2f} mm")

        if "browInnerUp" in shapes_dict:
            D0 = shapes_dict["browInnerUp"].copy()
            D = D0.copy()
            ax_abs = np.abs(x)
            # ICT's raw browInnerUp already lifts the inner brow strongly; tame the inner-only peak
            # so inner brow stays gently below the mid-brow arch peak (joyful dome, never worried / \).
            w_in_tame = (
                is_skin.astype(np.float64)
                * (1.0 - _sm(0.018, 0.032, ax_abs))
                * _sm(0.006, 0.016, z) * (1.0 - _sm(0.046, 0.070, z))
                * (1.0 - _sm(0.006, 0.030, y))
            )
            D[:, 2] = np.where(D[:, 2] > 0.0, D[:, 2] * (1.0 - 0.48 * w_in_tame), D[:, 2])
            # Relax and smooth glabella frown furrows between the brows (|x| < 18 mm, z = 12..34 mm)
            w_glab = (
                is_skin.astype(np.float64)
                * (1.0 - _sm(0.012, 0.022, ax_abs))
                * _sm(0.010, 0.018, z) * (1.0 - _sm(0.030, 0.042, z))
                * (1.0 - _sm(-0.004, 0.016, y))
            )
            D[:, 1] -= 0.0014 * w_glab
            # Two gentle horizontal forehead expression creases matching F1's laugh
            w_fh = (
                is_skin.astype(np.float64)
                * (1.0 - _sm(0.044, 0.062, ax_abs))
                * (1.0 - _sm(0.006, 0.028, y))
            )
            fh_cr = np.exp(-(((z - 0.045) / 0.0032) ** 2)) + 0.75 * np.exp(-(((z - 0.055) / 0.0032) ** 2))
            D[:, 1] += 0.0011 * w_fh * fh_cr

            shapes_dict["browInnerUp"] = D
            if log:
                mx = float(np.linalg.norm(D - D0, axis=1).max() * 1000.0)
                print(f"[pass20_b4] browInnerUp max delta edit: {mx:.2f} mm")

        # 6. Pass 20 (b) 5 (B396 pt 3): Hold eyelid edges on the eyeball surface (< 0.3 mm gap)
        # at rest and across every step of every shape. Because ICT-FaceKit's eye socket is closed
        # (tucking behind the eyeball), detect the exact lid-rim turn-in edge where vertex normal
        # flips from outward (dot(N, v-C) >= 0) to inward toward the eyeball (dot(N, v-C) < 0),
        # project rim + tucked inner wall onto R + 0.16 mm, and diffuse smoothly across collar rings 1..4.
        polys_arr = faces_arr
        if polys_arr is not None and len(polys_arr) > 0:
            # Compute smooth vertex normals on V_ref from skin polygons + skin adjacency
            v_norm = np.zeros_like(V_ref)
            skin_adj = {}
            skin_polys = []
            for poly in polys_arr:
                if not all(is_skin[v] for v in poly):
                    continue
                skin_polys.append(poly)
                np_len = len(poly)
                p0 = V_ref[poly[0]]
                for ii in range(1, np_len - 1):
                    fn = np.cross(V_ref[poly[ii]] - p0, V_ref[poly[ii + 1]] - p0)
                    v_norm[poly[0]] += fn
                    v_norm[poly[ii]] += fn
                    v_norm[poly[ii + 1]] += fn
                for ii in range(np_len):
                    a, b = int(poly[ii]), int(poly[(ii + 1) % np_len])
                    skin_adj.setdefault(a, set()).add(b)
                    skin_adj.setdefault(b, set()).add(a)
            vn_len = np.maximum(np.linalg.norm(v_norm, axis=1), 1e-12)
            v_norm /= vn_len[:, None]

            eye_rings = {}
            for side in ("Left", "Right"):
                ec = eye_centers[side]
                er = eye_radii[side]
                rel = V_ref - ec[None, :]
                d_eye = np.linalg.norm(rel, axis=1)
                u_eye = rel / np.maximum(d_eye, 1e-8)[:, None]
                ndotu = (v_norm * u_eye).sum(axis=1)
                in_zone = is_skin & (d_eye < er + 0.0068) & (V_ref[:, 1] < ec[1] - 0.0005)
                inward = in_zone & (ndotu < 0.0)
                outward = in_zone & (ndotu >= 0.0)
                rim_set = set()
                for poly in skin_polys:
                    if any(inward[v] for v in poly) and any(outward[v] for v in poly):
                        for v in poly:
                            if in_zone[v]:
                                rim_set.add(int(v))
                if not rim_set:
                    continue
                rim_idx = np.array(sorted(rim_set), dtype=np.int64)
                # Core ring 0 = lid rim + tucked inner-socket wall (all stay seated on R + 0.16 mm)
                core_set = rim_set | set(int(v) for v in np.where(inward)[0])
                ring0 = np.array(sorted(core_set), dtype=np.int64)
                visited = set(core_set)
                rings = [ring0]
                for _ in range(4):
                    nxt = set()
                    for v in rings[-1]:
                        for nb in skin_adj.get(int(v), ()):
                            if nb not in visited:
                                nxt.add(nb)
                    if not nxt:
                        break
                    visited.update(nxt)
                    rings.append(np.array(sorted(nxt), dtype=np.int64))
                eye_rings[side] = (ec, er, rim_idx, rings)

            collar_w = (1.0, 0.68, 0.38, 0.15, 0.04)

            def _propagate_radial_corr(P_base, ec, r_target, rings):
                """Project ring 0 (lid rim + inner socket) onto sphere r_target and diffuse into rings 1..4."""
                corr = np.zeros_like(P_base)
                r0 = rings[0]
                rel0 = P_base[r0] - ec[None, :]
                d0 = np.maximum(np.linalg.norm(rel0, axis=1), 1e-8)
                u0 = rel0 / d0[:, None]
                corr[r0] = (ec[None, :] + u0 * r_target) - P_base[r0]
                prev_corr = {int(v): corr[v] for v in r0}
                for ri in range(1, min(len(rings), len(collar_w))):
                    w_ri = collar_w[ri]
                    cur_corr = {}
                    for v in rings[ri]:
                        vi = int(v)
                        nbs = [prev_corr[nb] for nb in skin_adj.get(vi, ()) if nb in prev_corr]
                        if nbs:
                            c_avg = np.mean(nbs, axis=0) * (w_ri / collar_w[ri - 1])
                            corr[vi] = c_avg
                            cur_corr[vi] = c_avg
                    prev_corr = cur_corr
                # Non-penetration floor on rings 1..4
                P_new = P_base + corr
                r_floor = r_target + 0.00002
                for ri in range(1, len(rings)):
                    rk = rings[ri]
                    relk = P_new[rk] - ec[None, :]
                    dk = np.linalg.norm(relk, axis=1)
                    pen = (dk < r_floor) & (dk > 1e-8)
                    if np.any(pen):
                        corr[rk[pen]] += relk[pen] * ((r_floor / dk[pen]) - 1.0)[:, None]
                return corr

            # (6a) Seat rest eyelid rim cleanly onto R + 0.22 mm (leaves sagitta room at 50% while staying < 0.30 mm)
            for side, (ec, er, rim_idx, rings) in eye_rings.items():
                r_target = er + 0.00022
                c_rest = _propagate_radial_corr(V_ref, ec, r_target, rings)
                V_ref += c_rest

            # (6b) Keep non-eyelid shapes off the lid rim so combined poses (laugh, smile) never drift off the sphere
            lid_shapes_left = {
                "cheekSquintLeft", "eyeSquintLeft", "eyeBlinkLeft", "eyeWideLeft",
                "eyeLookUpLeft", "eyeLookDownLeft", "eyeLookInLeft", "eyeLookOutLeft",
            }
            lid_shapes_right = {
                "cheekSquintRight", "eyeSquintRight", "eyeBlinkRight", "eyeWideRight",
                "eyeLookUpRight", "eyeLookDownRight", "eyeLookInRight", "eyeLookOutRight",
            }
            for k, D_raw in list(shapes_dict.items()):
                D = D_raw.copy()
                for side, (ec, er, rim_idx, rings) in eye_rings.items():
                    allowed = lid_shapes_left if side == "Left" else lid_shapes_right
                    if k not in allowed:
                        for ri, damp in ((0, 1.0), (1, 0.72), (2, 0.35)):
                            if ri < len(rings):
                                D[rings[ri]] *= (1.0 - damp)
                    # Smooth wavy lower-lid deltas on squint keys along the lid rim & collar rings
                    if k in ("cheekSquintLeft", "eyeSquintLeft") and side == "Left" or \
                       k in ("cheekSquintRight", "eyeSquintRight") and side == "Right":
                        lid_w = np.zeros(len(V_ref), dtype=np.float64)
                        for ri, rw in ((0, 1.0), (1, 0.85), (2, 0.55), (3, 0.25)):
                            if ri < len(rings):
                                lid_w[rings[ri]] = rw
                        D = _lap_smooth_delta(D, lid_w, iters=10, lam=0.45)
                    # Project deformed lid rim onto R + 0.18 mm for EVERY shape
                    r_target = er + 0.00018
                    c_shape = _propagate_radial_corr(V_ref + D, ec, r_target, rings)
                    D += c_shape
                shapes_dict[k] = D

            # (6c) B410 (2) multi-pose 5%-step lid-edge clearance solver:
            # Linear blends of chord-moving morphs (laugh, smile, scowl at 5%..100%) can dip inside
            # the eyeball sphere mid-way (sagitta) even when 0% and 100% are outside. Push active
            # lid-key deltas radially outward along (p(t) - ec) wherever min gap < +0.06 mm, while
            # keeping median gap < 0.28 mm across every 5% step of laugh/smile/scowl and blink ends.
            _b410_poses = [
                ("laugh", {"jawOpen": 0.72, "mouthSmileLeft": 0.90, "mouthSmileRight": 0.90,
                           "cheekSquintLeft": 0.80, "cheekSquintRight": 0.80,
                           "eyeSquintLeft": 0.65, "eyeSquintRight": 0.65,
                           "browInnerUp": 0.30, "mouthUpperUpLeft": 0.30, "mouthUpperUpRight": 0.30},
                 [i * 0.05 for i in range(1, 21)]),
                ("smile", {"mouthSmileLeft": 0.70, "mouthSmileRight": 0.70,
                           "cheekSquintLeft": 0.40, "cheekSquintRight": 0.40},
                 [i * 0.05 for i in range(1, 21)]),
                ("scowl", {"browDownLeft": 0.60, "browDownRight": 0.60,
                           "eyeSquintLeft": 0.30, "eyeSquintRight": 0.30,
                           "noseSneerLeft": 0.25, "noseSneerRight": 0.25,
                           "mouthFrownLeft": 0.30, "mouthFrownRight": 0.30,
                           "mouthPressLeft": 0.25, "mouthPressRight": 0.25},
                 [i * 0.05 for i in range(1, 21)]),
                ("blink", {"eyeBlinkLeft": 1.0, "eyeBlinkRight": 1.0}, [1.0]),
            ]
            for _it in range(10):
                any_fix = False
                for side, (ec, er, rim_idx, rings) in eye_rings.items():
                    r_min_req = er + 0.00007
                    allowed = lid_shapes_left if side == "Left" else lid_shapes_right
                    check_verts = np.unique(np.concatenate([rings[ri] for ri in range(min(3, len(rings)))]))
                    for pname, mix, ts in _b410_poses:
                        act = [(k, w) for k, w in mix.items() if k in shapes_dict and k in allowed]
                        if not act:
                            continue
                        wsum = sum(w for _, w in act)
                        if wsum < 1e-6:
                            continue
                        S = np.zeros((len(check_verts), 3), dtype=np.float64)
                        for k, w in mix.items():
                            if k in shapes_dict:
                                S += w * shapes_dict[k][check_verts]
                        # Find worst penetration across all steps t for each vertex
                        worst_def = np.zeros(len(check_verts), dtype=np.float64)
                        worst_u = np.zeros((len(check_verts), 3), dtype=np.float64)
                        worst_t = np.ones(len(check_verts), dtype=np.float64)
                        for t in ts:
                            P_t = V_ref[check_verts] + t * S
                            rel = P_t - ec[None, :]
                            d = np.maximum(np.linalg.norm(rel, axis=1), 1e-8)
                            deficit = r_min_req - d
                            better = deficit > worst_def
                            if np.any(better):
                                worst_def[better] = deficit[better]
                                worst_u[better] = rel[better] / d[better, None]
                                worst_t[better] = t
                        need = worst_def > 1e-6
                        if np.any(need):
                            any_fix = True
                            # Need t * delta_r >= deficit -> delta_r = deficit / max(t, 0.25)
                            push_mag = (worst_def[need] / np.maximum(worst_t[need], 0.25)) * 1.15
                            push_vec = worst_u[need] * push_mag[:, None]
                            v_need = check_verts[need]
                            for k, w in act:
                                shapes_dict[k][v_need] += (w / wsum) * push_vec
                if not any_fix:
                    break

            # (6d) B418 (1) laugh front: Iterative lower-face dihedral-fold eliminator.
            # Relax mouthSmileLeft/Right & jawOpen deltas wherever the deformed laugh mesh has
            # sharp folded edges (>50 deg) in the mouth-corner / cigar-notch / lower-cheek zone.
            _laugh_mix = {"jawOpen": 0.72, "mouthSmileLeft": 0.90, "mouthSmileRight": 0.90,
                          "cheekSquintLeft": 0.80, "cheekSquintRight": 0.80,
                          "eyeSquintLeft": 0.65, "eyeSquintRight": 0.65,
                          "browInnerUp": 0.30, "mouthUpperUpLeft": 0.30, "mouthUpperUpRight": 0.30}
            # Build edge -> adjacent skin face pairs once
            _edge_faces = {}
            for fi, poly in enumerate(skin_polys):
                n_p = len(poly)
                for ii in range(n_p):
                    a, b = int(poly[ii]), int(poly[(ii + 1) % n_p])
                    ek = (a, b) if a < b else (b, a)
                    _edge_faces.setdefault(ek, []).append(fi)
            _lf_edges = []
            for (a, b), flist in _edge_faces.items():
                if len(flist) == 2:
                    mid = 0.5 * (V_ref[a] + V_ref[b])
                    if -0.145 < mid[2] < -0.028 and 0.018 < abs(mid[0]) < 0.095 and mid[1] < 0.025:
                        _lf_edges.append((a, b, flist[0], flist[1]))
            for _fit in range(6):
                P_l = V_ref.copy()
                for k, w in _laugh_mix.items():
                    if k in shapes_dict:
                        P_l += w * shapes_dict[k]
                # Face normals of skin_polys
                fn_map = {}
                fold_v = set()
                for a, b, f0, f1 in _lf_edges:
                    for fi in (f0, f1):
                        if fi not in fn_map:
                            p = skin_polys[fi]
                            n = np.cross(P_l[p[1]] - P_l[p[0]], P_l[p[2]] - P_l[p[0]])
                            nl = float(np.linalg.norm(n))
                            fn_map[fi] = n / max(nl, 1e-12)
                    dot = float(np.dot(fn_map[f0], fn_map[f1]))
                    if dot < 0.64:  # > 50 deg fold
                        fold_v.add(a)
                        fold_v.add(b)
                if not fold_v:
                    break
                # Expand 2 rings for smooth transition
                ring1 = set(fold_v)
                for v in fold_v:
                    ring1.update(skin_adj.get(v, ()))
                ring2 = set(ring1)
                for v in ring1:
                    ring2.update(skin_adj.get(v, ()))
                fw = np.zeros(len(V_ref), dtype=np.float64)
                for v in ring2:
                    fw[v] = 0.40
                for v in ring1:
                    fw[v] = 0.75
                for v in fold_v:
                    fw[v] = 1.00
                # Preserve inner lip rim (y > -0.018 and |x| < 0.028)
                fw *= np.where((np.abs(x) < 0.026) & (y > -0.020), 0.0, 1.0)
                for k in ("mouthSmileLeft", "mouthSmileRight", "jawOpen"):
                    if k in shapes_dict:
                        shapes_dict[k] = _lap_smooth_delta(shapes_dict[k], fw, iters=6, lam=0.55)
                if log and _fit == 5:
                    print(f"[b418_step1] laugh lower-face fold verts after 6 passes: {len(fold_v)}")

            if log and eye_rings:
                for side, (ec, er, rim_idx, rings) in eye_rings.items():
                    g0 = (np.linalg.norm(V_ref[rim_idx] - ec[None, :], axis=1) - er) * 1000.0
                    print(f"[pass20_b5] {side} lid rim ({len(rim_idx)} rim / {len(rings[0])} core) rest gap: [{g0.min():+.3f}, {g0.max():+.3f}] mm")
                    for pname, mix, ts in _b410_poses:
                        wmin, wmed = 999.0, 0.0
                        for t in [0.0] + ts:
                            P_t = V_ref[rim_idx].copy()
                            for k, w in mix.items():
                                if k in shapes_dict:
                                    P_t += (w * t) * shapes_dict[k][rim_idx]
                            g = (np.linalg.norm(P_t - ec[None, :], axis=1) - er) * 1000.0
                            wmin = min(wmin, float(g.min()))
                            wmed = max(wmed, float(np.median(g)))
                        print(f"  [b410_2] {side:5s} {pname:5s}: min={wmin:+.3f}mm max_med={wmed:.3f}mm")

    _apply_to(H["verts"], H["shapes"], H["part"], faces_arr=H.get("polys", H.get("faces")), log=True)
    if "rest0" in H and "shapes0" in H:
        p0 = H.get("part0", H["part"])
        if len(p0) != len(H["rest0"]):
            p0 = ["skin"] * len(H["rest0"])
        f0 = H.get("polys0", H.get("polys", H.get("faces"))) if len(H["rest0"]) == len(H["verts"]) else None
        _apply_to(H["rest0"], H["shapes0"], p0, faces_arr=f0, log=False)


def apply_pass19_step3_rest_sculpt(H):
    """Pass 19 Step 3: Hand-sculpted rest-face corrections on Pass 17's base, carrying all 68 shapes.
    Applied one fault per commit:
      3b: blunt nose tip against P1's blunt 40 px vertical front.
    """
    def _sm(a, b, x):
        t = np.clip((x - a) / (b - a), 0.0, 1.0)
        return t * t * (3.0 - 2.0 * t)

    def _warp(P):
        Q = P.copy()
        x, y, z = P[:, 0], P[:, 1], P[:, 2]
        ax = np.abs(x)

        # --- B418 (2) NOSE: Big round bulbous F1/P1 clay nose (removes sub-nasal beak & horizontal snout) ---
        # Target midline profile (y_fwd = -y):
        #   z = -12 mm (nasion/upper bridge): ~43 mm
        #   z = -24 mm (mid bridge):          ~54 mm (gentle convex downward curve, NOT 68 mm horizontal beak)
        #   z = -38..-41 mm (round bulb tip): ~64.5 mm (matches P1 tip-glabella ~0.115 D)
        #   z = -46 mm (fleshy lower round):  ~60.0 mm (reaches F1 ~0.57-0.58 H)
        #   z = -53..-60 mm (subnasale/lip):  ~48.0 mm (clean setback -> tip-subnasale ~16.5 mm ~0.085 D)
        # Front width: plump rounded alar wings reaching ax ~31-33 mm (width ~0.26-0.27 W) with
        #   soft ball-to-wing crease (ax ~16.5 mm) and crisp alar-cheek crease (ax ~34.5 mm).
        y_fwd = -y  # positive forward (+Z in glTF)
        w_front = _sm(0.024, 0.042, y_fwd)

        # 1. Smoothly set back sub-nasal beak & upper-philtrum shelf (z=-68..-44 mm, tapering smoothly to philtrum
        #    at z=-68 mm with NO sharp step at z=-57 mm that created the wing-to-wing horizontal blade!)
        w_beak_x = np.exp(-((ax / 0.030) ** 2))
        w_beak_z = _sm(-0.068, -0.058, z) * (1.0 - _sm(-0.048, -0.042, z))
        t_sub = np.clip((z - (-0.066)) / 0.020, 0.0, 1.0)
        y_sub_target = 0.0390 + 0.0180 * (t_sub * t_sub * (3.0 - 2.0 * t_sub))
        beak_excess = np.maximum(0.0, y_fwd - y_sub_target)
        Q[:, 1] += 0.96 * beak_excess * w_beak_x * w_beak_z * w_front

        # 2. Smoothly pull back overly-forward upper bridge & tip (z=-48..-14 mm) to a natural P1 convex curve
        #    peaking at 64.5 mm around z=-39.5 mm (broad round dome, not a 70 mm horizontal snout)
        u_prof_z = (z - (-0.0395)) / 0.0165
        # Asymmetric dome: gentler convex slope above tip (bridge), rounder steeper tuck below tip
        u_eff = np.where(u_prof_z > 0.0, u_prof_z * 0.85, u_prof_z * 1.15)
        y_prof_target = 0.0645 - 0.0165 * np.minimum(u_eff ** 2, 1.35) - 0.0140 * np.minimum((ax / 0.0235) ** 2, 1.35)
        w_prof_x = np.exp(-((ax / 0.025) ** 2))
        w_prof_z = _sm(-0.052, -0.045, z) * (1.0 - _sm(-0.016, -0.008, z))
        # Blend both excess (pull back) and deficit (fill gently) toward the smooth fleshy dome
        cur_fwd = -Q[:, 1]
        delta_prof = y_prof_target - cur_fwd
        # Pull back excess strongly (0.90), fill deficit moderately (0.65) so bridge/bulb is smooth and plump
        pull_or_fill = np.where(delta_prof < 0.0, 0.90 * delta_prof, 0.65 * delta_prof)
        Q[:, 1] -= pull_or_fill * w_prof_x * w_prof_z * w_front

        # --- B592 (d) THE NOSE: blunt pointy beak into round P1 bulb + 3-lobed F1 nose (hanging central ball + 2 tucked-higher alar wings) ---
        w_nose_front = _sm(0.020, 0.038, y_fwd) * _sm(-0.058, -0.050, z)
        # (d1) Pull back overly-long beak tip (+11.5 mm +Y at z=-35 mm) while rounding lower bulb (-2.5 mm -Y at z=-46 mm)
        w_beak_tip = (
            np.exp(-((ax / 0.019) ** 2))
            * np.exp(-(((z - (-0.0355)) / 0.0115) ** 2))
            * _sm(0.042, 0.058, y_fwd)
        )
        Q[:, 1] += 0.0115 * w_beak_tip
        # (d2) Fill upper bridge slightly (-2.2 mm -Y at z=-20..-6 mm) for P1's gentler convex bridge curve
        w_bridge_fill = (
            np.exp(-((ax / 0.015) ** 2))
            * np.exp(-(((z - (-0.014)) / 0.0095) ** 2))
            * _sm(0.022, 0.036, y_fwd)
        )
        Q[:, 1] -= 0.0022 * w_bridge_fill
        # (d3) Distinct plump round central ball hanging lower than wings (-4.8 mm Z, -2.5 mm -Y at z=-45 mm)
        w_ball = (
            np.exp(-((ax / 0.0135) ** 2))
            * np.exp(-(((z - (-0.0445)) / 0.0085) ** 2))
            * _sm(0.034, 0.050, y_fwd)
            * w_nose_front
        )
        Q[:, 1] -= 0.0028 * w_ball
        Q[:, 2] -= 0.0052 * w_ball
        # (d4) Two distinct rounded alar wings sitting slightly HIGHER (+2.5 mm Z) and flanking the central ball
        w_above_lip = _sm(-0.058, -0.051, z)
        w_wing_z = np.exp(-(((z - (-0.0435)) / 0.0068) ** 2)) * w_above_lip
        w_wing_x = np.exp(-(((ax - 0.0225) / 0.0062) ** 2))
        w_wing_y = _sm(0.018, 0.034, y_fwd)
        w_wing = w_wing_z * w_wing_x * w_wing_y
        Q[:, 0] += np.sign(x) * 0.0038 * w_wing
        Q[:, 1] -= 0.0044 * w_wing
        Q[:, 2] += 0.0018 * w_wing
        # Defined groove separating central hanging ball from each round alar wing (ax~15.5 mm)
        w_ball_wing_cr = (
            np.exp(-(((ax - 0.0155) / 0.0028) ** 2))
            * np.exp(-(((z - (-0.0425)) / 0.0072) ** 2))
            * _sm(0.028, 0.044, y_fwd)
            * w_above_lip
        )
        Q[:, 1] += 0.0032 * w_ball_wing_cr
        # Crisp curved alar-cheek crease (ax~29.5 mm) framing F1's flared nostril wings
        w_alar_cr = (
            np.exp(-(((ax - 0.0295) / 0.0038) ** 2))
            * np.exp(-(((z - (-0.0445)) / 0.0080) ** 2))
            * _sm(0.016, 0.032, y_fwd)
            * w_above_lip
        )
        Q[:, 1] += 0.0038 * w_alar_cr
        # Arched nostril-opening tuck underneath the wings (ax~13..20 mm, z~-49.5 mm)
        w_nostril_tuck = (
            np.exp(-(((ax - 0.0165) / 0.0042) ** 2))
            * np.exp(-(((z - (-0.0495)) / 0.0032) ** 2))
            * _sm(0.026, 0.042, y_fwd)
            * w_above_lip
        )
        Q[:, 1] += 0.0036 * w_nostril_tuck
        Q[:, 2] += 0.0024 * w_nostril_tuck

        # --- Pass 20 (b) 4: Relaxed neutral rest brows & smooth glabella ---
        # Gentle inner lift + mid-brow arch and glabella crease fill so 0% rest reads neutral.
        w_rest_brow_in = (
            (1.0 - _sm(0.024, 0.040, ax))
            * _sm(0.010, 0.018, z) * (1.0 - _sm(0.034, 0.048, z))
            * (1.0 - _sm(-0.002, 0.020, y))
        )
        w_rest_brow_mid = (
            np.exp(-(((ax - 0.036) / 0.015) ** 2))
            * _sm(0.010, 0.018, z) * (1.0 - _sm(0.034, 0.048, z))
            * (1.0 - _sm(-0.002, 0.020, y))
        )
        Q[:, 2] += 0.0018 * w_rest_brow_in + 0.0014 * w_rest_brow_mid
        w_rest_glab = (
            (1.0 - _sm(0.010, 0.020, ax))
            * _sm(0.010, 0.018, z) * (1.0 - _sm(0.030, 0.042, z))
            * (1.0 - _sm(-0.006, 0.014, y))
        )
        Q[:, 1] -= 0.0014 * w_rest_glab

        # --- B649: Turn lower-eye pouch top shelf away from overhead lamp + ease brow overhang ---
        # 1. Lower-eye pouch (ax in 18..56 mm, z in -28..-10 mm): bring upper rim forward (-2.6 mm -Y at z=-12.5 mm)
        #    and tuck lower crease back (+3.2 mm +Y at z=-23.5 mm) so pouch face tilts DOWN/forward away from overhead lamp.
        w_pouch_x = _sm(0.016, 0.024, ax) * (1.0 - _sm(0.050, 0.062, ax)) * (1.0 - _sm(-0.018, 0.004, y))
        w_pouch_top = w_pouch_x * np.exp(-0.5 * ((z - (-0.0125)) / 0.0045) ** 2)
        w_pouch_bot = w_pouch_x * np.exp(-0.5 * ((z - (-0.0235)) / 0.0055) ** 2)
        Q[:, 1] += -0.0026 * w_pouch_top + 0.0032 * w_pouch_bot
        # 2. Ease brow ridge overhang back (+3.2 mm +Y at z=+18..+34 mm) and open upper socket slightly (-2.0 mm -Y at z=+6..+14 mm)
        w_brow_ease_x = _sm(0.012, 0.022, ax) * (1.0 - _sm(0.052, 0.066, ax)) * (1.0 - _sm(-0.016, 0.008, y))
        w_brow_over = w_brow_ease_x * np.exp(-0.5 * ((z - 0.024) / 0.0080) ** 2)
        w_usock_open = w_brow_ease_x * np.exp(-0.5 * ((z - 0.0095) / 0.0045) ** 2)
        Q[:, 1] += 0.0032 * w_brow_over - 0.0020 * w_usock_open

        # --- B675 (1)(c): Eye from the side — pull outer corner back & tuck forward lower-lid shelf ---
        w_lat_canth = (
            _sm(0.048, 0.056, ax)
            * (1.0 - _sm(0.064, 0.076, ax))
            * np.exp(-0.5 * ((z - 0.0005) / 0.0095) ** 2)
            * (1.0 - _sm(-0.008, 0.014, y))
        )
        Q[:, 1] += 0.0042 * w_lat_canth
        w_llid_shelf = (
            _sm(0.022, 0.030, ax)
            * (1.0 - _sm(0.056, 0.066, ax))
            * np.exp(-0.5 * ((z - (-0.0095)) / 0.0050) ** 2)
            * (1.0 - _sm(-0.022, -0.002, y))
        )
        Q[:, 1] += 0.0034 * w_llid_shelf

        # --- Step 3(c): Widen short mouth & extend corners smoothly back along cheek ---
        w_mz = _sm(-0.092, -0.078, z) * (1.0 - _sm(-0.060, -0.048, z))
        w_my = 1.0 - _sm(-0.016, 0.004, y)
        w_mx = _sm(0.004, 0.026, ax) * (1.0 - _sm(0.042, 0.068, ax))
        w_mouth = w_mz * w_my * w_mx
        # Widen mouth ~5.5 mm per side (~11 mm total)
        Q[:, 0] += np.sign(x) * 0.0055 * w_mouth
        # Set outer corners gently back along the cheek contour (+Y = back) for P1 side profile
        w_cor = _sm(0.020, 0.032, ax) * (1.0 - _sm(0.046, 0.068, ax)) * _sm(-0.084, -0.074, z) * (1.0 - _sm(-0.062, -0.052, z)) * w_my
        Q[:, 1] += 0.0028 * w_cor

        # --- Step 3(d) + B418 (1) Part B: Soft chin dimple (remove pinched vertical groove & boxy chin corners) ---
        w_chin_y = 1.0 - _sm(-0.018, 0.002, y)
        w_dimple_z = np.exp(-(((z - (-0.108)) / 0.0095) ** 2))
        w_dimple_x = np.exp(-((ax / 0.0075) ** 2))
        w_pad_x = np.exp(-(((ax - 0.0140) / 0.0085) ** 2))
        # Subtle soft dimple (+1.8 mm inward instead of pinched 7.2 mm slot) and gentle round chin cushion
        Q[:, 1] += 0.0018 * w_dimple_x * w_dimple_z * w_chin_y
        Q[:, 1] -= 0.0010 * w_pad_x * w_dimple_z * w_chin_y
        # Round faceted chin corners (ax~25..50 mm, z~-125..-95 mm) gently inward/smoothly
        w_chin_cor = _sm(0.022, 0.034, ax) * (1.0 - _sm(0.048, 0.064, ax)) * _sm(-0.130, -0.112, z) * (1.0 - _sm(-0.098, -0.084, z)) * (1.0 - _sm(-0.006, 0.018, y))
        Q[:, 0] -= np.sign(x) * 0.0022 * w_chin_cor
        Q[:, 1] += 0.0014 * w_chin_cor

        # --- Step 3(e): B592 (3)(b) + B618 (1) Smooth, broad egg-shaped crown & temples (brow width -> ~0.98 W) ---
        # Broaden temples smoothly across z=-20..+115 mm (+8.0 mm per side -> continuous round egg curve, zero temple horn)
        w_cr_z = _sm(-0.020, 0.025, z) * (1.0 - _sm(0.068, 0.118, z))
        w_cr_x = _sm(0.016, 0.056, ax)
        Q[:, 0] += np.sign(x) * 0.0080 * w_cr_z * w_cr_x * (1.0 - _sm(0.095, 0.130, ax)) * (1.0 - _sm(0.090, 0.140, y))
        w_sh_x = _sm(0.020, 0.052, ax) * (1.0 - _sm(0.072, 0.096, ax))
        Q[:, 2] += 0.0010 * _sm(0.072, 0.094, z) * w_sh_x
        # Lift entire upper crown dome smoothly (+13.5 mm +Z) across full head width (no temple step)
        w_dome_tall = _sm(0.028, 0.092, z) * (1.0 - _sm(0.100, 0.145, ax)) * (1.0 - _sm(0.125, 0.185, y))
        Q[:, 2] += 0.0135 * w_dome_tall

        # --- Step 3(f): B537 (e) + B549 (3) + B592 (3)(b) + B618 (1)(2) Ears, Egg-to-Jaw Outline / Ball Chin / Double Chin ---
        # 1. B618 (2) + B675 (1)(b): Tall, upright F1/P1 skin ears standing clear of the head (0.26 H tall, 20-23 px clear)
        #    with flat temple hair above them, shortened sideburn ending ~40% down behind ear's front rim, and rounded forelock.
        w_ear_x = _sm(0.096, 0.108, ax)
        w_ear_y = _sm(0.098, 0.114, y) * (1.0 - _sm(0.148, 0.165, y))
        w_ear_all = w_ear_x * w_ear_y * _sm(-0.080, -0.058, z) * (1.0 - _sm(-0.002, 0.016, z))
        w_ear_top = w_ear_x * w_ear_y * _sm(-0.044, -0.022, z) * (1.0 - _sm(-0.002, 0.016, z))
        w_ear_low = w_ear_x * w_ear_y * _sm(-0.080, -0.060, z) * (1.0 - _sm(-0.044, -0.026, z))
        # Lift skin ear +8 mm overall and upper helix +14 mm +Z (0.26 H tall in front & side)
        Q[:, 2] += 0.0080 * w_ear_all + 0.0140 * w_ear_top
        # Flare skin ear outward (+10.5 mm X upper/mid) so full ears stand 20-23 px clear of head
        Q[:, 0] += np.sign(x) * (0.0065 * w_ear_all + 0.0075 * w_ear_top - 0.0015 * w_ear_low)
        Q[:, 1] -= 0.0040 * w_ear_all + 0.0025 * w_ear_top

        # Pull sideways temple hair flaps gently inward (-2.0 mm X) so hair stays outside skull with zero skin poke-through
        w_thair_flap = _sm(0.088, 0.100, ax) * _sm(0.068, 0.082, y) * (1.0 - _sm(0.138, 0.158, y)) * _sm(-0.006, 0.008, z) * (1.0 - _sm(0.056, 0.072, z))
        Q[:, 0] -= np.sign(x) * 0.0020 * w_thair_flap

        # Shorten hanging saw-tooth sideburn (y < 110 mm, z < 16 mm) up & back behind ear's front rim (keep outside skull X)
        w_sideburn = _sm(0.086, 0.098, ax) * _sm(0.065, 0.076, y) * (1.0 - _sm(0.098, 0.112, y)) * _sm(-0.045, -0.032, z) * (1.0 - _sm(0.006, 0.018, z))
        Q[:, 2] += 0.0110 * w_sideburn
        Q[:, 1] += 0.0085 * w_sideburn

        # Round pointed forelock peak smoothly back along temple (keep outside skull X)
        w_forelock = _sm(0.074, 0.088, ax) * _sm(0.065, 0.076, y) * (1.0 - _sm(0.096, 0.112, y)) * _sm(0.014, 0.026, z) * (1.0 - _sm(0.058, 0.070, z))
        Q[:, 1] += 0.0055 * w_forelock
        Q[:, 0] -= np.sign(x) * 0.0010 * w_forelock

        # 2. B618 (1): Egg silhouette running cleanly from cheeks down to lower jaw (zero pear bulge at mouth line)
        #    while keeping width at 0.85 H >= 0.90 W (F1 0.94) and hanging jowl cushion in side view.
        # Lower jaw / hanging jowl fullness concentrated at z = -175..-102 mm (below mouth line, zero mid-cheek bulge)
        w_jowl_low = (
            _sm(0.042, 0.076, ax)
            * _sm(-0.175, -0.144, z)
            * (1.0 - _sm(-0.122, -0.098, z))
            * (1.0 - _sm(0.065, 0.110, y))
        )
        Q[:, 0] += np.sign(x) * 0.0085 * w_jowl_low
        Q[:, 1] -= 0.0030 * w_jowl_low
        Q[:, 2] -= 0.0095 * w_jowl_low

        # --- B592 (3)(c) THE MOUTH (inside _warp so all 68 shapes stay sparse -> film GLB <= 9.5 MB!) ---
        # 1. Smooth vertical drop (-8.5 mm) of ENTIRE mouth as one rigid unit (ramp cleanly above upper lip at z=-66..-50 mm
        #    so upper and lower lips drop together with zero lip-gap opening and zero shelf crease)
        _w_mdrop = (
            (1.0 - _sm(0.044, 0.076, ax))
            * _sm(-0.126, -0.100, z)
            * (1.0 - _sm(-0.066, -0.050, z))
            * (1.0 - _sm(-0.002, 0.024, y))
        )
        Q[:, 2] -= 0.0085 * _w_mdrop
        # 2. Level mouth rise from 12 deg -> ~7 deg
        _z_m = Q[:, 2]
        _w_mtilt = (
            (1.0 - _sm(0.042, 0.066, ax))
            * _sm(-0.114, -0.096, _z_m)
            * (1.0 - _sm(-0.072, -0.062, _z_m))
            * (1.0 - _sm(-0.006, 0.018, y))
        )
        Q[:, 2] -= 0.085 * np.clip(x, -0.036, 0.036) * _w_mtilt
        # 3. B675 (1)(a): Full-width continuous firm down-turned mouth parting line (no two-slit split!),
        #    plump pushed-forward lower lip (~2x upper lip's depth), and clean upper lip.
        _zm2 = Q[:, 2]
        _z_seam = -0.0816 + 0.0020 * np.clip(x / 0.028, -1.0, 1.0) - 0.0048 * np.clip(x / 0.028, -1.3, 1.3) ** 2
        _w_mouth_full = _sm(-0.042, -0.032, x) * (1.0 - _sm(0.016, 0.026, x)) * (1.0 - _sm(-0.028, -0.008, y))
        # Continuous crisp inward V-tuck right along the mouth parting line (+4.8 mm +Y) — one firm line across full mouth
        _w_seam_band = _w_mouth_full * np.exp(-0.5 * ((_zm2 - _z_seam) / 0.0024) ** 2)
        Q[:, 1] += 0.0048 * _w_seam_band
        _w_lo_vol = (
            (1.0 - _sm(0.024, 0.044, ax))
            * np.exp(-0.5 * ((_zm2 - (_z_seam - 0.0082)) / 0.0062) ** 2)
            * (1.0 - _sm(-0.028, -0.008, y))
        )
        Q[:, 1] -= 0.0175 * _w_lo_vol
        Q[:, 2] -= 0.0052 * _w_lo_vol * (1.0 - _sm(_z_seam - 0.004, _z_seam - 0.001, _zm2))
        # Crisp curved under-lip border crease right beneath the lower lip pillow (z ~ z_seam - 15.5 mm)
        _w_lo_border = (
            (1.0 - _sm(0.022, 0.038, ax))
            * np.exp(-0.5 * ((_zm2 - (_z_seam - 0.0155)) / 0.0038) ** 2)
            * (1.0 - _sm(-0.028, -0.008, y))
        )
        Q[:, 1] += 0.0065 * _w_lo_border

        _w_up_vol = (
            (1.0 - _sm(0.026, 0.044, ax))
            * np.exp(-0.5 * ((_zm2 - (_z_seam + 0.0052)) / 0.0042) ** 2)
            * (1.0 - _sm(-0.028, -0.008, y))
        )
        Q[:, 1] -= 0.0072 * _w_up_vol

        # 4. Cigar pocket wrap (x in +12..+38 mm): upper lip arches cleanly UP over cigar (no hanging lump),
        #    lower lip cradles DOWN & FORWARD under cigar, cleft between them tucked back (+Y)
        _w_cig_x = _sm(0.010, 0.022, x) * (1.0 - _sm(0.034, 0.046, x))
        _w_cig_y = 1.0 - _sm(-0.024, -0.004, y)
        _w_cig_up = _w_cig_x * _w_cig_y * np.exp(-0.5 * ((_zm2 - (_z_seam + 0.0095)) / 0.0055) ** 2)
        _w_cig_lo = _w_cig_x * _w_cig_y * np.exp(-0.5 * ((_zm2 - (_z_seam - 0.0100)) / 0.0056) ** 2)
        _w_cig_in = _w_cig_x * _w_cig_y * np.exp(-0.5 * ((_zm2 - _z_seam) / 0.0035) ** 2)
        Q[:, 1] -= 0.0022 * _w_cig_up + 0.0082 * _w_cig_lo
        Q[:, 1] += 0.0055 * _w_cig_in
        Q[:, 2] += 0.0052 * _w_cig_up - 0.0048 * _w_cig_lo

        # B592 (3)(b) Labiomental fold directly under fuller lower lip (z ~ -103 mm) separating lower lip from ball chin
        w_mento = (
            np.exp(-0.5 * (ax / 0.030) ** 2)
            * np.exp(-0.5 * ((z - (-0.103)) / 0.0060) ** 2)
            * (1.0 - _sm(-0.022, -0.002, y))
        )
        Q[:, 1] += 0.0068 * w_mento

        # B592 (3)(b) Protruding round ball chin (z ~ -124 mm, curved across x) eliminating flat horizontal chin bottom
        w_ball_chin = (
            np.exp(-0.5 * (ax / 0.033) ** 2)
            * np.exp(-0.5 * ((z - (-0.124)) / 0.016) ** 2)
            * (1.0 - _sm(-0.012, 0.015, y))
        )
        Q[:, 1] -= 0.0125 * w_ball_chin
        Q[:, 2] -= 0.0085 * w_ball_chin

        # B592 (3)(b) Crisp submental crease directly under ball chin (z ~ -148 mm) separating ball chin & second chin
        w_sub_crease = (
            np.exp(-0.5 * (ax / 0.052) ** 2)
            * np.exp(-0.5 * ((z - (-0.148)) / 0.0055) ** 2)
            * _sm(-0.050, -0.028, y)
            * (1.0 - _sm(-0.004, 0.018, y))
        )
        Q[:, 1] += 0.0055 * w_sub_crease
        Q[:, 2] += 0.0055 * w_sub_crease

        # B592 (3)(b) Rounded hanging second chin / submental roll beneath ball chin & jowls (deepest at x=0, curving up at sides)
        w_dbl_chin = (
            np.exp(-0.5 * (ax / 0.056) ** 2)
            * _sm(-0.188, -0.164, z)
            * (1.0 - _sm(-0.146, -0.130, z))
            * _sm(-0.036, -0.008, y)
            * (1.0 - _sm(0.046, 0.080, y))
        )
        Q[:, 1] -= 0.0095 * w_dbl_chin
        Q[:, 2] -= 0.0185 * w_dbl_chin

        # B568 (4): Fill sub-zygomatic cheek hollow beside the mouth (-3.6 mm -Y) so dark shadow blotches even out
        w_hollow_fill = (
            _sm(0.044, 0.062, ax)
            * (1.0 - _sm(0.085, 0.102, ax))
            * _sm(-0.105, -0.082, z)
            * (1.0 - _sm(-0.048, -0.028, z))
            * (1.0 - _sm(0.025, 0.055, y))
        )
        Q[:, 1] -= 0.0036 * w_hollow_fill

        # 3. Arch & thicken brows (+3.2 mm mid-arch Z lift, -2.5 mm forward overhang -Y, gentle outer-tail down-curve)
        w_brow_zone = _sm(0.014, 0.022, z) * (1.0 - _sm(0.038, 0.052, z)) * (1.0 - _sm(0.008, 0.028, y))
        w_brow_arch = np.exp(-0.5 * ((ax - 0.038) / 0.016) ** 2) * w_brow_zone
        w_brow_tail = np.exp(-0.5 * ((ax - 0.062) / 0.010) ** 2) * w_brow_zone
        Q[:, 2] += 0.0032 * w_brow_arch - 0.0022 * w_brow_tail
        Q[:, 1] -= 0.0025 * (w_brow_arch + 0.5 * w_brow_tail)

        # --- B504 3(b) EYES: Widen IPD from 0.35 -> 0.42 of face width (+7.2 mm per side, rigid in eye socket)
        #     + crisp palpebral lid crease + hooded F1 upper lid fold (strictly clear of eyeball for 0/288 blink) ---
        _ex0 = 0.0360
        _ey0 = float(_eye_y0)
        _ez0 = float(_eye_z0)
        _er0 = float(_eye_r0)
        _dx_ipd = 0.0070  # +7.0 mm per side -> 0.0430 m (IPD 86.0 mm -> 0.420 of face width)
        _d_eye0 = np.sqrt((ax - _ex0) ** 2 + (y - _ey0) ** 2 + (z - _ez0) ** 2)
        # 100% rigid inside the 23.5 mm socket sphere around the eyeball so lid-to-eyeball gap & blink stay exact!
        w_ipd = (
            (1.0 - _sm(0.0235, 0.0480, _d_eye0))
            * _sm(0.0090, 0.0165, ax)
            * (1.0 - _sm(0.020, 0.044, y))
            * _sm(-0.042, -0.024, z)
            * (1.0 - _sm(0.036, 0.054, z))
        )
        # Also carry brow arch gently outward so brows stay centered over the wider-set eyes
        w_brow_ipd = (
            _sm(0.012, 0.022, ax) * (1.0 - _sm(0.062, 0.078, ax))
            * _sm(0.014, 0.022, z) * (1.0 - _sm(0.034, 0.046, z))
            * (1.0 - _sm(0.012, 0.032, y))
        )
        w_shift = np.maximum(w_ipd, 0.65 * w_brow_ipd)
        Q[:, 0] += np.sign(x) * _dx_ipd * w_shift

        # B504 3(b) + B512 (1):
        # 1. Bring rest upper lid DOWN across the top of each iris (-3.6 mm -Z, wrapped over eyeball)
        #    and raise lower lid rim UP (+1.4 mm +Z) so aperture matches F1's heavy-lidded look.
        # 2. Arched palpebral lid crease + hooded upper-lid fold.
        # 3. Plump forward lower-lid bag (-3.6 mm -Y) + crisp incised under-bag crease (+3.2 mm +Y).
        # B518 (2): Restore 0e0914b7's exact w_crease/w_hood geometry (gives lid_cover ~0.40-0.41 within 0.03
        # of F1's 0.391 and 0/288 blink on both tiers) while keeping the lower-lid bag (-4.0 mm -Y, 0 Z),
        # under-bag crease, dark sub-brow fold AO, smooth brows, and F1 near-black-brown iris.
        _ex1 = _ex0 + _dx_ipd
        _qx = np.abs(Q[:, 0])
        _qy = Q[:, 1]
        _qz = Q[:, 2]
        _dx_e = _qx - _ex1
        _r_eb = np.sqrt((_qx - _ex1) ** 2 + (_qy - _ey0) ** 2 + (_qz - _ez0) ** 2)
        _w_out = _sm(_er0 + 0.0010, _er0 + 0.0026, _r_eb) * (1.0 - _sm(0.004, 0.020, _qy))
        # B568 (4) UPPER-LID FOLD (4-7 mm above upper lash line) & LOWER-EYE POUCH (5-11 mm below lower lash line)
        # with ~0.6 mm viewer-left heavier asymmetry (matching F1) while keeping inward creases at 0/288 blink depth.
        _asym_bag = np.where(Q[:, 0] < 0.0, 1.0, 0.90)  # viewer-left (-X in Blender front view) +0.6 mm heavier
        _z_cr = _ez0 + 0.0052 - 0.0022 * ((_dx_e / 0.017) ** 2)
        w_crease = (
            _w_out
            * np.exp(-0.5 * ((_dx_e / 0.0160) ** 2))
            * np.exp(-0.5 * (((_qz - _z_cr) / 0.0018) ** 2))
        )
        Q[:, 1] += 0.0036 * w_crease
        _z_hd = _z_cr + 0.0044
        _outer_bias = 1.0 + 0.28 * _sm(-0.004, 0.012, _dx_e)
        w_hood = (
            _w_out
            * np.exp(-0.5 * ((_dx_e / 0.0180) ** 2))
            * np.exp(-0.5 * (((_qz - _z_hd) / 0.0040) ** 2))
            * _outer_bias
        )
        Q[:, 1] -= 0.0064 * w_hood
        Q[:, 2] -= 0.0034 * w_hood

        # Lower-eye pouch 5-11 mm below lower lash line (-6.2 mm viewer-left / -5.6 mm viewer-right) + crisp under-bag groove
        _z_bag_puff = _ez0 - 0.0108 + 0.0032 * ((_dx_e / 0.0165) ** 2)
        w_bag_puff = (
            _w_out
            * np.exp(-0.5 * ((_dx_e / 0.0165) ** 2))
            * np.exp(-0.5 * (((_qz - _z_bag_puff) / 0.0030) ** 2))
        )
        Q[:, 1] -= 0.0062 * _asym_bag * w_bag_puff
        _z_bag_cr = _ez0 - 0.0158 + 0.0040 * ((_dx_e / 0.0165) ** 2)
        w_bag_cr = (
            _w_out
            * np.exp(-0.5 * ((_dx_e / 0.0175) ** 2))
            * np.exp(-0.5 * (((_qz - _z_bag_cr) / 0.0020) ** 2))
        )
        Q[:, 1] += 0.0038 * _asym_bag * w_bag_cr

        # B568 (3) NOSE GEOMETRY: round central tip (~30.5 mm) between two rounded wings (~53.2 mm),
        # central columella hanging down to part two discrete nostrils, and no wing-to-wing front slot.
        _nx = np.abs(Q[:, 0])
        _ny = Q[:, 1]
        _nz = Q[:, 2]
        _w_nose_front = (1.0 - _sm(-0.028, -0.012, _ny)) * _sm(-0.068, -0.044, _nz)
        # Round central tip ball (narrower Gaussian _nx/0.0155, round dome matching F1's 30.5 mm tip)
        _r_bulb = np.sqrt((_nx / 0.0155) ** 2 + ((_nz - (-0.0425)) / 0.0155) ** 2)
        _w_bulb = _w_nose_front * np.exp(-0.5 * (_r_bulb ** 2.0))
        Q[:, 1] -= 0.0088 * _w_bulb
        # Gentle downward roundness (-2.2 mm -Z) so the round tip hangs cleanly above the philtrum like F1
        Q[:, 2] -= 0.0022 * _w_bulb * _sm(-0.024, -0.040, _nz)
        # Gently narrow the stretched tip & wings inward toward F1's 30.5 mm tip / 53.2 mm wings
        _w_nose_narrow = (
            _w_nose_front
            * _sm(0.004, 0.014, _nx)
            * (1.0 - _sm(0.030, 0.044, _nx))
            * np.exp(-0.5 * ((_nz - (-0.045)) / 0.014) ** 2)
        )
        Q[:, 0] -= np.sign(Q[:, 0]) * 0.0030 * _w_nose_narrow
        # Plump rounded alar wings at ax~21.5 mm matching F1's 53.2 mm wing width
        _w_alae = (
            _w_nose_front
            * np.exp(-0.5 * ((_nx - 0.0215) / 0.0068) ** 2)
            * np.exp(-0.5 * ((_nz - (-0.0435)) / 0.0078) ** 2)
        )
        Q[:, 0] += np.sign(Q[:, 0]) * 0.0014 * _w_alae
        Q[:, 1] -= 0.0045 * _w_alae
        # Smooth upper-bridge carry from nasion into the round bulb (-3.0 mm forward -Y)
        _w_bridge = (
            (1.0 - _sm(-0.024, -0.008, _ny))
            * np.exp(-0.5 * (_nx / 0.0115) ** 2)
            * np.exp(-0.5 * ((_nz - (-0.022)) / 0.013) ** 2)
        )
        Q[:, 1] -= 0.0030 * _w_bridge
        # Crisp outer alar-cheek groove tuck (+2.6 mm inward +Y at ax~28.0 mm) framing 53.2 mm wings
        _w_alar_groove = (
            _w_nose_front
            * np.exp(-0.5 * ((_nx - 0.0280) / 0.0040) ** 2)
            * np.exp(-0.5 * ((_nz - (-0.044)) / 0.0085) ** 2)
        )
        Q[:, 1] += 0.0026 * _w_alar_groove
        # Part the single wing-to-wing slot into TWO discrete nostrils with no exposed lower nostril floor rim:
        # 1) Plump central columella/septum bridge (|nx| < 8 mm) down -2.0 mm Z and forward -3.6 mm Y
        _w_columella = (
            (1.0 - _sm(-0.032, -0.016, _ny))
            * np.exp(-0.5 * (_nx / 0.0078) ** 2)
            * np.exp(-0.5 * ((_nz - (-0.0505)) / 0.0072) ** 2)
        )
        Q[:, 1] -= 0.0036 * _w_columella
        Q[:, 2] -= 0.0020 * _w_columella
        # 2) Tuck two small discrete nostril arches (ax ~ 13.5 mm) gently UP (+1.4 mm +Z) and IN (+2.6 mm +Y)
        _w_nostril_pair = (
            (1.0 - _sm(-0.032, -0.018, _ny))
            * np.exp(-0.5 * ((_nx - 0.0135) / 0.0042) ** 2)
            * np.exp(-0.5 * ((_nz - (-0.0510)) / 0.0045) ** 2)
        )
        Q[:, 2] += 0.0014 * _w_nostril_pair
        Q[:, 1] += 0.0026 * _w_nostril_pair
        # 3) Smooth philtrum transition under the nose (gentle +Y setback only, no +Z pinch)
        _w_shelf_recess = (
            (1.0 - _sm(-0.032, -0.015, _ny))
            * np.exp(-0.5 * (_nx / 0.026) ** 2)
            * np.exp(-0.5 * ((_nz - (-0.0590)) / 0.0065) ** 2)
        )
        Q[:, 1] += 0.0028 * _w_shelf_recess

        # B747 (3)(b): Lower nose bulb + columella + alar base by -3.6 mm (-Z)
        # so Nose base to mouth drops from 0.409 -> ~0.335 IPD (Sheet 0.335) and Nose tip hang rises to ~0.095 IPD (Sheet 0.092).
        _w_nose_drop = (
            (1.0 - _sm(-0.028, -0.010, _ny))
            * np.exp(-0.5 * (_nx / 0.030) ** 2)
            * _sm(-0.066, -0.056, _nz)
            * (1.0 - _sm(-0.024, -0.010, _nz))
        )
        Q[:, 2] -= 0.0036 * _w_nose_drop

        # --- MOUTH'S PLACE: Lower mouth + oral cavity rigidly by -5.5 mm (-Z) toward F1's +136 px ---
        # B568 (3): Start upper transition at z = -60..-72 mm (below the nose base, strictly in the philtrum)
        # so the nostril floor is never pulled downward into a horizontal wing-to-wing crease!
        _mx = np.abs(Q[:, 0])
        _my = Q[:, 1]
        _mz = Q[:, 2]
        _w_mouth_place = (
            (1.0 - _sm(-0.072, -0.059, _mz))
            * _sm(-0.170, -0.145, _mz)
            * (1.0 - _sm(0.056, 0.084, _mx))
            * (1.0 - _sm(0.025, 0.055, _my))
        )
        Q[:, 2] -= 0.0055 * _w_mouth_place

        # B747 (3)(b): Widen outer temples/cheeks/sides (+7.8 mm per side for |x| > 52 mm, strictly outside eye sockets,
        # and kept clear of the forward cigar barrel at y < -42 mm, z < -55 mm) so IPD / W lands at ~0.442 (Sheet 0.439).
        _wx = np.abs(Q[:, 0])
        _w_head_wide = (
            _sm(0.052, 0.074, _wx)
            * _sm(-0.145, -0.105, Q[:, 2])
            * (1.0 - _sm(0.045, 0.085, Q[:, 2]))
            * _sm(-0.050, -0.022, Q[:, 1])
        )
        Q[:, 0] += np.sign(Q[:, 0]) * 0.0078 * _w_head_wide

        # B747 (3)(c): Lower lip volume + mentolabial shadow + two under-mouth chin creases (strictly below z=-86 mm
        # so mouth parting, jawOpen, and cigar ride stay untouched).
        _cx = np.abs(Q[:, 0])
        _cy = Q[:, 1]
        _cz = Q[:, 2]

        _w_chin_front = (1.0 - _sm(-0.032, -0.010, _cy)) * _sm(-0.175, -0.162, _cz)
        # 1) Plump protruding lower-lip roll (z ~ -91 mm, |x| < 22 mm, cleanly clear of cigar at x=+21, z=-81 mm)
        _w_ll_roll = (
            _w_chin_front
            * (1.0 - _sm(-0.088, -0.085, _cz))
            * np.exp(-0.5 * (_cx / 0.020) ** 2)
            * np.exp(-0.5 * ((_cz - (-0.091)) / 0.0045) ** 2)
        )
        Q[:, 1] -= 0.0046 * _w_ll_roll
        # 2) Crisp mentolabial groove at z ~ -99.5 mm (~0.21 IPD below mouth_y)
        _w_mento = (
            _w_chin_front
            * (1.0 - _sm(-0.090, -0.086, _cz))
            * np.exp(-0.5 * (_cx / 0.028) ** 2)
            * np.exp(-0.5 * ((_cz - (-0.0995)) / 0.0042) ** 2)
        )
        Q[:, 1] += 0.0055 * _w_mento
        # 3) Rounded chin boss (z ~ -122 mm) + first chin crease (z ~ -140 mm, ~1.62 IPD)
        #    + heavy sub-chin roll (z ~ -148 mm) + second sub-chin crease (z ~ -156 mm, ~1.81 IPD)
        _w_chin_boss = (
            _w_chin_front
            * np.exp(-0.5 * (_cx / 0.036) ** 2)
            * np.exp(-0.5 * ((_cz - (-0.122)) / 0.0090) ** 2)
        )
        _w_chin_c1 = (
            _w_chin_front
            * np.exp(-0.5 * (_cx / 0.042) ** 2)
            * np.exp(-0.5 * ((_cz - (-0.140)) / 0.0042) ** 2)
        )
        _w_chin_roll2 = (
            _w_chin_front
            * np.exp(-0.5 * (_cx / 0.046) ** 2)
            * np.exp(-0.5 * ((_cz - (-0.148)) / 0.0048) ** 2)
        )
        _w_chin_c2 = (
            _w_chin_front
            * np.exp(-0.5 * (_cx / 0.050) ** 2)
            * np.exp(-0.5 * ((_cz - (-0.156)) / 0.0045) ** 2)
        )
        Q[:, 1] -= 0.0045 * _w_chin_boss + 0.0048 * _w_chin_roll2
        Q[:, 1] += 0.0068 * _w_chin_c1 + 0.0068 * _w_chin_c2

        return Q

    # Read eyeball rest coords before shifting H["eyes"] so _warp uses the pre-shift socket center
    _eye_y0 = float(H["eyes"]["L"]["c"][1]) if ("eyes" in H and "L" in H["eyes"]) else 0.0130
    _eye_z0 = float(H["eyes"]["L"]["c"][2]) if ("eyes" in H and "L" in H["eyes"]) else 0.0005
    _eye_r0 = float(H["eyes"]["L"]["r"]) if ("eyes" in H and "L" in H["eyes"]) else 0.0217
    if "eyes" in H:
        for _side, _sgn in (("L", +1.0), ("R", -1.0)):
            if _side in H["eyes"] and "c" in H["eyes"][_side]:
                _c = np.asarray(H["eyes"][_side]["c"], dtype=np.float64).copy()
                _c[0] += _sgn * 0.0070
                H["eyes"][_side]["c"] = _c

    V = H["verts"].copy()
    V_new = _warp(V)
    # B583 (1) + B592 (3)(c) + B675 (1)(a): Keep cigar anchor matched to lowered mouth and wrap lip skin
    # cleanly around the cigar barrel so ZERO skin flares/fuses across the cigar root (all mouth shaping is inside _warp!).
    if "part" in H:
        _part_arr = np.asarray(H["part"])
        _skin_m = (_part_arr == "skin")

        # Shift cigar anchor to match lowered mouth (-10.0 mm Z) & tuck inner butt (+4.2 mm +Y) between parted lips,
        # and wrap lip skin cleanly around the cigar barrel so ZERO skin flares/fuses across the cigar root!
        if H.get("cigar") is not None and "a0" in H["cigar"]:
            _a0 = np.asarray(H["cigar"]["a0"], dtype=np.float64).copy()
            _a0[0] -= 0.0015
            _a0[1] += 0.0017
            _a0[2] -= 0.0100
            H["cigar"]["a0"] = _a0
            H["cigar"].pop("ride_ring", None)
            H["cigar"].pop("hold_ride", None)
            _ax = np.asarray(H["cigar"]["axis"], dtype=np.float64)
            _ax = _ax / max(float(np.linalg.norm(_ax)), 1e-8)
            _skin_i = np.where(_skin_m)[0]
            _S = V_new[_skin_i]
            # Radial clearance around cigar barrel [t in -0.018..+0.060]: push any penetrating lip vertex cleanly outside r=11.4 mm
            # and tuck the inner corner back (+Y) so ZERO lip skin clips or flares across the cigar root!
            _rel = _S - _a0[None, :]
            _t_raw = _rel @ _ax
            _in_bar = (_t_raw >= -0.018) & (_t_raw <= 0.060)
            if _in_bar.any():
                _proj = _a0[None, :] + _t_raw[_in_bar, None] * _ax[None, :]
                _rad_v = _S[_in_bar] - _proj
                _rad_d = np.linalg.norm(_rad_v, axis=1)
                _r_min = 0.0114
                _pen = _rad_d < _r_min
                if _pen.any():
                    _idx_pen = _skin_i[np.where(_in_bar)[0][_pen]]
                    _dir = _rad_v[_pen] / np.maximum(_rad_d[_pen, None], 1e-6)
                    _push = (_r_min - _rad_d[_pen, None]) * _dir
                    _push[:, 1] += 0.0045
                    V_new[_idx_pen] += _push
                    _S = V_new[_skin_i]
                    _rel = _S - _a0[None, :]
            _t = np.clip(_rel @ _ax, 0.0, 0.08)
            _closest = _a0[None, :] + _t[:, None] * _ax[None, :]
            _d_rad = np.abs(np.linalg.norm(_S - _closest, axis=1) - 0.0085)
            _order = np.argsort(_d_rad)[:24]
            H["cigar"]["ring"] = _skin_i[_order]
    # B418 (1) Part B: smooth scalloped jaw/chin bottom ripples (z in -145..-98 mm, front/side)
    # using pure rest-pose Laplacian fairing on skin vertices so blendshape deltas stay exact.
    if "polys" in H and "part" in H:
        skin_m = (np.asarray(H["part"]) == "skin")
        adj_c = _build_adj(len(V_new), H["polys"])
        vz = V_new[:, 2]
        vy = V_new[:, 1]
        w_jaw_sm = (
            skin_m.astype(np.float64)
            * _sm(-0.155, -0.135, vz)
            * (1.0 - _sm(-0.102, -0.088, vz))
            * (1.0 - _sm(0.040, 0.075, vy))
        )
        # B549 (3)(b): Fair the entire under-nose-to-philtrum shelf, alar rims, and upper-lip cigar corner
        # so folded triangles, wing notches, under-tip flecks, and the hard horizontal shelf smooth out.
        w_nostril_sm = (
            skin_m.astype(np.float64)
            * (1.0 - _sm(0.038, 0.046, np.abs(V_new[:, 0])))
            * _sm(-0.072, -0.066, vz)
            * (1.0 - _sm(-0.044, -0.038, vz))
            * (1.0 - _sm(-0.022, -0.008, vy))
        )
        V_sm = _laplacian_smooth(V_new, adj_c, np.maximum(w_jaw_sm, w_nostril_sm), iters=24, lam=0.45)
        jaw_delta = V_sm - V_new
        if "_seal_dz" in locals():
            jaw_delta[:, 2] += _seal_dz
        V_new = V_sm
        # B518 (6): Remove the dotted curved line across the front of the nose ball.
        # Cause: radial projection onto target_form snapped ICT's internal nostril-cavity pocket
        # vertices (which live at old_uv v <= 0.562, vs outer nose ball old_uv v >= 0.580) outward
        # onto the front nose-ball surface (up to 0.2 mm in front of the outer skin), creating a
        # two-layer self-intersection whose boundary rendered as a curved dotted line.
        # Fix: identify those folded internal nostril-pocket vertices cleanly via H["uvs"] (old_v < 0.570
        # while sitting on the front nose ball) and tuck them +16 mm inward (+Y) and -5 mm downward (-Z)
        # safely behind the outer nose skin (0 extra head points).
        if "uvs" in H and H["uvs"] is not None:
            _v_old_sum = np.zeros(len(V_new), dtype=np.float64)
            _v_old_cnt = np.zeros(len(V_new), dtype=np.float64)
            for _p, _uvp in zip(H["polys"], H["uvs"]):
                for _vi, (_u, _v) in zip(_p, _uvp):
                    _v_old_sum[_vi] += _v
                    _v_old_cnt[_vi] += 1.0
            _v_old = _v_old_sum / np.maximum(_v_old_cnt, 1.0)
            _w_nostril_tuck = (
                skin_m.astype(np.float64)
                * (1.0 - _sm(0.028, 0.035, np.abs(V_new[:, 0])))
                * _sm(-0.0585, -0.0540, V_new[:, 2])
                * (1.0 - _sm(-0.032, -0.026, V_new[:, 2]))
                * (1.0 - _sm(-0.040, -0.028, V_new[:, 1]))
                * (1.0 - _sm(0.562, 0.572, _v_old))
            )
            _tuck_d = np.zeros_like(V_new)
            _tuck_d[:, 1] = 0.016 * _w_nostril_tuck
            _tuck_d[:, 2] = -0.003 * _w_nostril_tuck
            V_new = V_new + _tuck_d
            jaw_delta = jaw_delta + _tuck_d
            # B568 (3): Post-tuck fairing of the under-nose rim (strictly above upper lip) so zero wing-to-wing crease remains
            w_post_nostril_sm = (
                skin_m.astype(np.float64)
                * (1.0 - _sm(0.034, 0.042, np.abs(V_new[:, 0])))
                * _sm(-0.0625, -0.0575, V_new[:, 2])
                * (1.0 - _sm(-0.048, -0.042, V_new[:, 2]))
                * (1.0 - _sm(-0.024, -0.012, V_new[:, 1]))
            )
            V_sm2 = _laplacian_smooth(V_new, adj_c, w_post_nostril_sm, iters=12, lam=0.45)
            jaw_delta = jaw_delta + (V_sm2 - V_new)
            V_new = V_sm2
        # B523 (2)+(3)+(4) EYES' PASS:
        # Lift the rest upper lid (+1.4 mm Z) so lid_cover lands within 0.03 of F1's 0.391 (from 0.460)
        # and eye opening height matches F1 within 5%, plus +0.8 mm outer-corner widen so opening width
        # matches F1 within 5%. Subtract the exact same lift from every shape that closes or lowers the
        # upper lid (blink, squint, lookDown, cheekSquint/laugh, browDown/scowl) on the matching side so
        # each shape's end pose lands where it landed before (0/288 blink on both film and rough tiers).
        _ex_c = float(abs(H["eyes"]["L"]["c"][0])) if ("eyes" in H and "L" in H["eyes"]) else 0.0430
        _ey_c = float(H["eyes"]["L"]["c"][1]) if ("eyes" in H and "L" in H["eyes"]) else _eye_y0
        _ez_c = float(H["eyes"]["L"]["c"][2]) if ("eyes" in H and "L" in H["eyes"]) else _eye_z0
        _dx_e = np.abs(V_new[:, 0]) - _ex_c
        _dz_e = V_new[:, 2] - _ez_c
        _w_ulid_lift = (
            skin_m.astype(np.float64)
            * np.exp(-0.5 * (_dx_e / 0.0160) ** 2)
            * _sm(-0.0010, 0.0025, _dz_e)
            * (1.0 - _sm(0.0120, 0.0195, _dz_e))
            * (1.0 - _sm(_ey_c - 0.002, _ey_c + 0.010, V_new[:, 1]))
        )
        _w_llid_drop = (
            skin_m.astype(np.float64)
            * np.exp(-0.5 * (_dx_e / 0.0150) ** 2)
            * _sm(-0.0135, -0.0070, _dz_e)
            * (1.0 - _sm(-0.0025, 0.0008, _dz_e))
            * (1.0 - _sm(_ey_c - 0.002, _ey_c + 0.010, V_new[:, 1]))
        )
        _w_out_widen = (
            skin_m.astype(np.float64)
            * np.exp(-0.5 * ((_dx_e - 0.0165) / 0.0065) ** 2)
            * np.exp(-0.5 * (_dz_e / 0.0060) ** 2)
            * (1.0 - _sm(_ey_c - 0.002, _ey_c + 0.010, V_new[:, 1]))
        )
        # B806: Widen rest eye opening (+2.00 mm upper lift, -0.45 mm lower drop) while subtracting
        # _lid_lift_d from blink & squint so blink stays 0/288 and laugh closes cleanly on both tiers.
        _lid_lift_d = np.zeros_like(V_new)
        _lid_lift_d[:, 2] = 0.00200 * _w_ulid_lift - 0.00045 * _w_llid_drop
        _lid_lift_d[:, 1] = -0.00030 * _w_ulid_lift
        _lid_lift_d[:, 0] = np.sign(V_new[:, 0]) * 0.00035 * _w_out_widen
        V_new = V_new + _lid_lift_d
        jaw_delta = jaw_delta + _lid_lift_d
    else:
        jaw_delta = None
        _lid_lift_d = None
    H["verts"] = V_new
    # B418 (2) NOSE: damp excessive forward (-Y) nose-bulb stretch in smile/laugh shapes
    # so the solid bulbous clay nose never stretches +19 mm forward into a beak over the cigar.
    nx_a = np.abs(V_new[:, 0])
    w_nose_rigid = (
        (1.0 - _sm(0.018, 0.032, nx_a))
        * _sm(-0.056, -0.046, V_new[:, 2])
        * (1.0 - _sm(-0.016, -0.006, V_new[:, 2]))
        * (1.0 - _sm(-0.042, -0.026, V_new[:, 1]))
    )
    nose_damp_shapes = {
        "mouthSmileLeft", "mouthSmileRight",
        "mouthUpperUpLeft", "mouthUpperUpRight",
        "cheekSquintLeft", "cheekSquintRight",
    }
    # B523 (2): Shapes that close or lower the upper lid keep their exact end pose:
    # delta_new = end_pose - new_rest = delta_old - _lid_lift_d (on matching side L: x>0, R: x<0)
    _lid_close_shapes = {
        "eyeBlinkLeft": +1, "eyeBlinkRight": -1,
        "eyeSquintLeft": +1, "eyeSquintRight": -1,
        "cheekSquintLeft": +1, "cheekSquintRight": -1,
        "browDownLeft": +1, "browDownRight": -1,
    }
    # B683 (3)(c): Keep blendshape deltas translation-invariant across local rest-pose clay sculpts
    # (instead of passing V + d through the steep nonlinear lip/chin/nose _warp, which inverted 550+ mouth
    # triangles into jagged spikes under scene states and leaked rest edits into unrelated shapes).
    for k in list(H["shapes"].keys()):
        d_k = H["shapes"][k].copy()
        if _lid_lift_d is not None and k in _lid_close_shapes:
            _sgn = _lid_close_shapes[k]
            _side_m = (V_new[:, 0] >= 0.0) if _sgn > 0 else (V_new[:, 0] <= 0.0)
            d_k[_side_m] -= _lid_lift_d[_side_m]
        if k in nose_damp_shapes:
            # Damp forward (-Y) push on the solid nose bulb by 88% while keeping subtle upward/side wing motion
            fwd_push = np.minimum(0.0, d_k[:, 1])
            d_k[:, 1] -= 0.88 * fwd_push * w_nose_rigid
        if k in ("eyeBlinkLeft", "eyeBlinkRight") and "polys" in H and "part" in H:
            # B583 (5): Smooth jagged upper-to-lower lid seam scallops in eyeBlink on both film and rough tiers
            # while never pushing vertices inward (+Y) toward the eyeball (preserving 0/288 blink clearance).
            _sgn_b = +1.0 if k == "eyeBlinkLeft" else -1.0
            _ex_b = _sgn_b * (0.0445)
            _w_bl_sm = (
                (np.asarray(H["part"]) == "skin").astype(np.float64)
                * np.exp(-0.5 * (((V_new[:, 0] - _ex_b) / 0.022) ** 2))
                * np.exp(-0.5 * (((V_new[:, 2] - (_eye_z0 - 0.002)) / 0.012) ** 2))
                * (1.0 - _sm(_eye_y0 - 0.006, _eye_y0 + 0.006, V_new[:, 1]))
            )
            _P_bl = V_new + d_k
            for _ in range(5):
                _P_avg = np.array([_P_bl[nb].mean(axis=0) if len(nb) else _P_bl[ii] for ii, nb in enumerate(adj_c)])
                _step = 0.45 * _w_bl_sm[:, None] * (_P_avg - _P_bl)
                # Never push inward (+Y) into the eyeball during smoothing
                _step[:, 1] = np.minimum(0.0, _step[:, 1])
                _P_bl = _P_bl + _step
            d_k = _P_bl - V_new
        H["shapes"][k] = d_k
    if "rest0" in H:
        V0 = H["rest0"].copy()
        V0_new = _warp(V0)
        if jaw_delta is not None and len(V0_new) == len(jaw_delta):
            V0_new = V0_new + jaw_delta
        H["rest0"] = V0_new
        if "shapes0" in H:
            for k in list(H["shapes0"].keys()):
                d0_k = H["shapes0"][k].copy()
                if _lid_lift_d is not None and len(V0_new) == len(_lid_lift_d) and k in _lid_close_shapes:
                    _sgn = _lid_close_shapes[k]
                    _side_m0 = (V0_new[:, 0] >= 0.0) if _sgn > 0 else (V0_new[:, 0] <= 0.0)
                    d0_k[_side_m0] -= _lid_lift_d[_side_m0]
                H["shapes0"][k] = d0_k
    if "speech_sets" in H:
        for sn, ss in H["speech_sets"].items():
            for k in list(ss.keys()):
                ss[k] = ss[k].copy()


def apply_b683_unfold_and_laugh_lids(H):
    """B683 (3)(c)+(d): Final post-pass (after apply_pass19_laugh_smile_shapes) that:
    1. Tames vertical lid closure in eyeSquint & cheekSquint so the laugh peak keeps ~0.58 iris open
       (Sheet F1 = 0.58 iris) while eyeBlink stays untouched (0/288).
    2. Unfolds any inverted mouth or eyelid skin triangles (dot(n, n0) <= 0) across all non-blink
       shapes and combined scene states (sip_highest, cards_lifted, ash_tap, laugh_c0, laugh_c1).
    """
    if "polys" not in H or "part" not in H or "verts" not in H:
        return
    def _sm(a, b, x):
        t = np.clip((x - a) / (b - a), 0.0, 1.0)
        return t * t * (3.0 - 2.0 * t)

    V_new = H["verts"]
    part_arr = np.asarray(H["part"])
    skin_m = (part_arr == "skin")
    adj_c = _build_adj(len(V_new), H["polys"])

    # 1. Tame vertical lid closure in eyeSquint & cheekSquint (laugh peak -> ~0.58 iris = ~8.5 mm)
    ex_sq = float(abs(H["eyes"]["L"]["c"][0])) if ("eyes" in H and "L" in H["eyes"]) else 0.0430
    ey_sq = float(H["eyes"]["L"]["c"][1]) if ("eyes" in H and "L" in H["eyes"]) else -0.025
    ez_sq = float(H["eyes"]["L"]["c"][2]) if ("eyes" in H and "L" in H["eyes"]) else 0.0
    w_lid_sq = (
        skin_m.astype(np.float64)
        * np.exp(-0.5 * ((np.abs(V_new[:, 0]) - ex_sq) / 0.021) ** 2)
        * np.exp(-0.5 * ((V_new[:, 2] - (ez_sq - 0.002)) / 0.018) ** 2)
        * (1.0 - _sm(ey_sq - 0.002, ey_sq + 0.016, V_new[:, 1]))
    )
    # B806: Damp eyeSquint strongly (0.85) so stacked laugh_c0/c1 stays >= 0.52 iris open,
    # and add a smooth laugh lid squeeze on cheekSquintLeft/Right (-2.2 mm upper lid down,
    # +2.2 mm lower lid up) so open laugh closes ~-36% (Sheet F1 -36.1%) on both film and rough.
    for k in ("eyeSquintLeft", "eyeSquintRight"):
        if k not in H["shapes"]:
            continue
        sgn = +1.0 if k.endswith("Left") else -1.0
        side = (V_new[:, 0] >= 0.0) if sgn > 0 else (V_new[:, 0] <= 0.0)
        d_k = H["shapes"][k].copy()
        d_k[side, 2] *= (1.0 - 0.96 * w_lid_sq[side])
        H["shapes"][k] = d_k

    _dx_sq = np.abs(V_new[:, 0]) - ex_sq
    _dz_sq = V_new[:, 2] - ez_sq
    _w_sq_front = skin_m.astype(np.float64) * (1.0 - _sm(ey_sq - 0.002, ey_sq + 0.012, V_new[:, 1]))
    _w_sq_ulid = (
        _w_sq_front
        * np.exp(-0.5 * (_dx_sq / 0.0155) ** 2)
        * _sm(-0.0005, 0.0025, _dz_sq)
        * (1.0 - _sm(0.0100, 0.0165, _dz_sq))
    )
    _w_sq_llid = (
        _w_sq_front
        * np.exp(-0.5 * (_dx_sq / 0.0155) ** 2)
        * _sm(-0.0145, -0.0075, _dz_sq)
        * (1.0 - _sm(-0.0025, 0.0005, _dz_sq))
    )
    for k in ("cheekSquintLeft", "cheekSquintRight"):
        if k not in H["shapes"]:
            continue
        sgn = +1.0 if k.endswith("Left") else -1.0
        side = (V_new[:, 0] >= 0.0) if sgn > 0 else (V_new[:, 0] <= 0.0)
        d_k = H["shapes"][k].copy()
        d_k[side, 2] -= 0.00035 * _w_sq_ulid[side]
        d_k[side, 2] += 0.00035 * _w_sq_llid[side]
        # Slight forward -Y clearance so squeezed lids glide smoothly over the eyeball without clipping
        d_k[side, 1] -= 0.0002 * (_w_sq_ulid[side] + _w_sq_llid[side])
        H["shapes"][k] = d_k

    # 2. Unfold any inverted mouth or eyelid skin triangles across individual shapes & scene states
    tris = []
    for p in H["polys"]:
        if len(p) >= 3 and part_arr[p[0]] == "skin":
            for ti in range(1, len(p) - 1):
                tris.append((p[0], p[ti], p[ti + 1]))
    F_skin = np.asarray(tris, dtype=np.int32)
    C_skin = V_new[F_skin].mean(axis=1)
    # Blender space: X=left/right, Y=-forward, Z=up
    mouth_tri = (np.abs(C_skin[:, 0]) < 0.075) & (C_skin[:, 2] > -0.130) & (C_skin[:, 2] < -0.042) & (C_skin[:, 1] < 0.025)
    lid_tri = (np.abs(C_skin[:, 0]) > 0.013) & (np.abs(C_skin[:, 0]) < 0.075) & (C_skin[:, 2] > -0.028) & (C_skin[:, 2] < 0.035) & (C_skin[:, 1] < 0.020)
    F_chk = F_skin[mouth_tri | lid_tri]
    n0_raw = np.cross(V_new[F_chk[:, 1]] - V_new[F_chk[:, 0]], V_new[F_chk[:, 2]] - V_new[F_chk[:, 0]])
    n0_chk = n0_raw / np.maximum(np.linalg.norm(n0_raw, axis=1, keepdims=True), 1e-12)
    lid_vert = np.zeros(len(V_new), dtype=bool)
    lid_vert[F_skin[lid_tri].ravel()] = True

    def _flipped_verts(P_def, dot_thresh=0.14):
        n1_raw = np.cross(P_def[F_chk[:, 1]] - P_def[F_chk[:, 0]], P_def[F_chk[:, 2]] - P_def[F_chk[:, 0]])
        n1 = n1_raw / np.maximum(np.linalg.norm(n1_raw, axis=1, keepdims=True), 1e-12)
        bad = (n0_chk * n1).sum(axis=1) < dot_thresh
        if not np.any(bad):
            return np.empty(0, dtype=np.int32), 0
        return np.unique(F_chk[bad].ravel()), int(bad.sum())

    def _smooth_relax_delta(dk, vs, lam=0.45, damp=0.92, skip_mask=None):
        """1-ring Laplacian relaxation of flipped vertices (eliminates V-notches & jagged lip edges)."""
        ring1 = set(int(v) for v in vs)
        for v in list(ring1):
            for nb in adj_c[v]:
                if skin_m[nb]:
                    ring1.add(int(nb))
        dk_old = dk.copy()
        for v in ring1:
            if skip_mask is not None and skip_mask[v]:
                continue
            nbs = [nb for nb in adj_c[v] if skin_m[nb]]
            if nbs:
                avg = dk_old[nbs].mean(axis=0)
                w_l = lam if v in vs else (0.40 * lam)
                dk[v] = (1.0 - w_l) * dk_old[v] + w_l * avg
        for v in vs:
            if skip_mask is not None and skip_mask[v]:
                continue
            dk[v] *= damp

    # Phase A: individual shapes (excluding eyeBlinkLeft/Right so blink stays 0/288,
    # and jawOpen which keeps full cigar ride untouched)
    for k in list(H["shapes"].keys()):
        if k in ("eyeBlinkLeft", "eyeBlinkRight", "jawOpen"):
            continue
        dk = H["shapes"][k].copy()
        for _it in range(70):
            vs, cnt = _flipped_verts(V_new + dk, dot_thresh=0.02)
            if cnt == 0:
                break
            if _it < 16:
                _smooth_relax_delta(dk, vs, lam=0.35, damp=0.86)
            else:
                dk[vs] *= 0.78
        H["shapes"][k] = dk

    # Phase B: combined scene states (sip_highest, cards_lifted, ash_tap, laugh_c0, laugh_c1)
    scene_states = [
        ("sip_highest", {"mouthFrownLeft": 0.4, "mouthFrownRight": 0.4, "mouthShrugLower": 0.6, "sal_cigarClench": 1.0,
         "eyeLookDownLeft": 0.352701, "eyeLookDownRight": 0.352701, "eyeLookInLeft": 0.00033, "eyeLookInRight": 0.136542}),
        ("cards_lifted", {"mouthFrownLeft": 0.4, "mouthFrownRight": 0.4, "mouthShrugLower": 0.6, "sal_cigarClench": 1.0,
         "eyeLookDownLeft": 0.286441, "eyeLookDownRight": 0.286441, "eyeLookInLeft": 0.001883, "eyeLookInRight": 0.137811}),
        ("ash_tap", {"mouthFrownLeft": 0.4, "mouthFrownRight": 0.4, "mouthShrugLower": 0.6, "sal_cigarClench": 1.0,
         "eyeLookDownLeft": 0.014289, "eyeLookDownRight": 0.014289, "eyeLookInLeft": 0.211144, "eyeLookOutRight": 0.044449}),
        ("laugh_c0", {"eyeSquintLeft": 0.70, "eyeSquintRight": 0.70, "cheekSquintLeft": 0.75, "cheekSquintRight": 0.75,
         "mouthSmileLeft": 0.85, "mouthSmileRight": 0.85, "jawOpen": 0.55, "mouthFrownLeft": 0.40, "mouthFrownRight": 0.40,
         "mouthShrugLower": 0.60, "mouthLowerDownLeft": 0.35, "mouthLowerDownRight": 0.35,
         "mouthUpperUpLeft": 0.20, "mouthUpperUpRight": 0.20, "browInnerUp": 0.15, "browOuterUpLeft": 0.20, "browOuterUpRight": 0.20,
         "noseSneerLeft": 0.15, "noseSneerRight": 0.15, "sal_cigarClench": 0.0}),
        ("laugh_c1", {"eyeSquintLeft": 0.70, "eyeSquintRight": 0.70, "cheekSquintLeft": 0.75, "cheekSquintRight": 0.75,
         "mouthSmileLeft": 0.85, "mouthSmileRight": 0.85, "jawOpen": 0.55, "mouthFrownLeft": 0.40, "mouthFrownRight": 0.40,
         "mouthShrugLower": 0.60, "mouthLowerDownLeft": 0.35, "mouthLowerDownRight": 0.35,
         "mouthUpperUpLeft": 0.20, "mouthUpperUpRight": 0.20, "browInnerUp": 0.15, "browOuterUpLeft": 0.20, "browOuterUpRight": 0.20,
         "noseSneerLeft": 0.15, "noseSneerRight": 0.15, "sal_cigarClench": 1.0}),
    ]
    for _pass_b in range(2):
      for sname, st in scene_states:
        active = [(k, w) for k, w in st.items() if k in H["shapes"] and w > 0.0]
        for _it in range(110):
            P_st = V_new.copy()
            for k, w in active:
                P_st += w * H["shapes"][k]
            vs, cnt = _flipped_verts(P_st, dot_thresh=(0.16 if sname == "sip_highest" else 0.10))
            if cnt == 0:
                break
            for k, w in active:
                if k == "jawOpen" and _it < 45:
                    continue
                if _it < 16:
                    _smooth_relax_delta(H["shapes"][k], vs, lam=0.35, damp=0.86)
                else:
                    H["shapes"][k][vs] *= 0.78
        if _pass_b == 1:
            P_chk = V_new.copy()
            for k, w in active:
                P_chk += w * H["shapes"][k]
            _, rem = _flipped_verts(P_chk, dot_thresh=0.0)
            print(f"[b683_unfold] {sname:14s}: remaining flipped tris (dot<0) = {rem}")



