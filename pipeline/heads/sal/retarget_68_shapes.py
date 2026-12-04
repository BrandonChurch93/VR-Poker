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

    # Rich warm dark-brown iris matching Approved F1
    fibers = (
        0.5
        + 0.25 * np.sin(ang * 28.0 + r * 6.0)
        + 0.15 * np.sin(ang * 47.0 - r * 4.0)
        + 0.10 * np.cos(ang * 13.0)
    )
    inner_rgb = np.array([58.0, 40.0, 28.0], dtype=np.float64)
    mid_rgb = np.array([32.0, 22.0, 15.0], dtype=np.float64)
    limbal_rgb = np.array([10.0, 7.0, 6.0], dtype=np.float64)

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

    # ONE crisp specular white catchlight at viewer's upper-right (-X, +Z), cleanly outside the pupil
    d_catch = np.sqrt((u + 0.35) ** 2 + (v - 0.35) ** 2)
    catch = 1.0 - _smooth(0.075, 0.115, d_catch)
    rgb = rgb * (1.0 - catch[:, :, None]) + np.array([255.0, 253.0, 250.0])[None, None, :] * catch[:, :, None]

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
        # 6 passes of boundary-loop smoothing turn grid-cut sawtooth rims into smooth rounded clay contours
        for _ in range(6):
            nxt = bv_out.copy()
            for bi in range(nb):
                nb_b = bnd_adj[bi]
                if len(nb_b) >= 2:
                    avg = bv_out[list(nb_b)].mean(axis=0)
                    nxt[bi] = 0.45 * bv_out[bi] + 0.55 * avg
            bv_out = nxt
        # 2 gentle passes on 1-ring interior neighbors next to boundary so rim stays C1 smooth
        near_bnd = {w for bi in range(nb) if bnd_adj[bi] for w in b_adj[bi] if not bnd_adj[w]}
        for _ in range(2):
            nxt = bv_out.copy()
            for bi in near_bnd:
                if b_adj[bi]:
                    nxt[bi] = 0.65 * bv_out[bi] + 0.35 * bv_out[list(b_adj[bi])].mean(axis=0)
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

    # Smooth the normal clearance field across brow mesh edges so there is zero per-vertex wrinkling
    if brows_tris is not None:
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
            s_arr[bi] = max(shifts[bi] - 0.0002, 0.0018 - hull_hs[bi])
        else:
            s_arr[bi] = max(shifts[bi], 0.0030 - hull_hs[bi])
    if brows_tris is not None:
        for _ in range(2):
            nxt_s = s_arr.copy()
            for bi in range(nb):
                if b_adj[bi]:
                    nxt_s[bi] = max(s_arr[bi], 0.5 * s_arr[bi] + 0.5 * float(s_arr[list(b_adj[bi])].mean()))
            s_arr = nxt_s
    for bi in range(nb):
        bv_out[bi] = bv_out[bi] + normals[bi] * s_arr[bi]

    # Front-ray clearance guarantee: cast a ray from in front of each brow vertex along +Y
    # onto the retargeted head skin so ZERO forehead/brow-ridge skin can ever poke through.
    y_push = np.zeros(nb, dtype=np.float64)
    for bi in range(nb):
        p = bv_out[bi]
        orig = Vector((float(p[0]), float(p[1]) - 0.030, float(p[2])))
        rloc, _rnrm, _rfi, _rdist = bvh.ray_cast(orig, Vector((0.0, 1.0, 0.0)), 0.060)
        if rloc is not None:
            min_clear = 0.0014 if bnd_adj[bi] else 0.0024
            need = (float(p[1]) - (float(rloc.y) - min_clear))
            if need > 0.0:
                y_push[bi] = need
    if brows_tris is not None and y_push.max() > 0.0:
        for _ in range(5):
            nxt_y = y_push.copy()
            for bi in range(nb):
                if b_adj[bi]:
                    nxt_y[bi] = 0.45 * y_push[bi] + 0.55 * float(y_push[list(b_adj[bi])].mean())
            y_push = nxt_y
    bv_out[:, 1] -= y_push

    # Unified Pass 17: Smooth interior brow surface to remove the crumpled/lumpy dent on the
    # viewer's right brow arch, then re-verify clean front clearance (+0.6 mm) with zero spikes.
    if brows_tris is not None:
        for _ in range(5):
            nxt_b = bv_out.copy()
            for bi in range(nb):
                if b_adj[bi] and not bnd_adj[bi]:
                    nxt_b[bi] = 0.55 * bv_out[bi] + 0.45 * bv_out[list(b_adj[bi])].mean(axis=0)
            bv_out = nxt_b
        y_push2 = np.zeros(nb, dtype=np.float64)
        for bi in range(nb):
            p = bv_out[bi]
            orig = Vector((float(p[0]), float(p[1]) - 0.030, float(p[2])))
            rloc, _rnrm, _rfi, _rdist = bvh.ray_cast(orig, Vector((0.0, 1.0, 0.0)), 0.060)
            if rloc is not None:
                min_clear = 0.0022 if bnd_adj[bi] else 0.0030
                need = (float(p[1]) - (float(rloc.y) - min_clear))
                if need > 0.0:
                    y_push2[bi] = need
        if y_push2.max() > 0.0:
            for _ in range(4):
                nxt_y2 = y_push2.copy()
                for bi in range(nb):
                    if b_adj[bi]:
                        nxt_y2[bi] = 0.45 * y_push2[bi] + 0.55 * float(y_push2[list(b_adj[bi])].mean())
                y_push2 = nxt_y2
            bv_out[:, 1] -= (y_push2 + 0.0006)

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
    tex_size=1536,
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
        skin_full = _resize_rgb(skin_sub, S, S).astype(np.float32) / 255.0
        albedo[skin_mask] = skin_full[skin_mask]

        # Pass 18 Step 3(i) & (b): Less red on cheeks, nose, and under-eye bags; matte, mottled clay
        # with subtle fine creases and crisp dark nostrils (no red ring around eyes!)
        sp = pos_map[skin_mask]
        sx, sy, sz = sp[:, 0], sp[:, 1], sp[:, 2]
        sc = albedo[skin_mask].astype(np.float64)

        # 1. Cooler/paler forehead & upper dome (F1 stop-motion clay)
        fore_w = _smooth(0.030, 0.072, sz) * _smooth(0.060, -0.015, sy)
        sc[:, 0] += 0.022 * fore_w
        sc[:, 1] += 0.024 * fore_w
        sc[:, 2] += 0.030 * fore_w

        # 2. Reduce excess redness on cheeks, nose, and under-eye bags ("take red ring out", "less red on cheeks and nose")
        clay_putty = np.array([0.81, 0.65, 0.55], dtype=np.float64)
        cheek_nose_zone = (
            _smooth(0.035, -0.018, sy)
            * _smooth(-0.075, -0.035, sz)
            * (1.0 - _smooth(0.008, 0.030, sz))
            * (1.0 - _smooth(0.078, 0.095, np.abs(sx)))
        )
        # Measure redness excess (R - G) and gently pull high-red pixels toward matte putty clay
        red_ex = np.clip((sc[:, 0] - sc[:, 1]) - 0.145, 0.0, 0.25) * 2.1 * cheek_nose_zone
        sc = sc * (1.0 - red_ex[:, None]) + clay_putty[None, :] * red_ex[:, None]

        # Specifically remove any red ring around/under the eyes (Step 3b)
        under_eye_ring = (
            np.exp(-0.5 * ((np.abs(sx) - 0.036) / 0.022) ** 2)
            * np.exp(-0.5 * ((sz - (-0.014)) / 0.014) ** 2)
            * _smooth(0.012, -0.016, sy)
        )
        ring_red = np.clip((sc[:, 0] - sc[:, 1]) - 0.125, 0.0, 0.25) * 3.0 * under_eye_ring
        sc = sc * (1.0 - ring_red[:, None]) + clay_putty[None, :] * ring_red[:, None]

        # 3. Subtle warm mottled clay variation (3D procedural low + medium frequency mottling, no UV seam!)
        mottle_lo = (
            np.sin(sx * 48.0 + sy * 31.0 + 0.7) * np.cos(sz * 44.0 - sx * 29.0)
            + 0.6 * np.sin(sx * 92.0 - sz * 78.0 + sy * 53.0)
        ) / 1.6
        mottle_hi = (
            np.sin(sx * 240.0 + sz * 210.0) * np.cos(sy * 230.0 - sx * 190.0)
        )
        mottle_val = 0.014 * mottle_lo + 0.006 * mottle_hi
        sc[:, 0] += mottle_val * 0.90
        sc[:, 1] += mottle_val * 1.00
        sc[:, 2] += mottle_val * 1.12

        # 4. Warm muted clay lips (subtle natural clay tint, not glossy red)
        lip_tint = (
            np.exp(-0.5 * (sx / 0.028) ** 2)
            * np.exp(-0.5 * ((sz - (-0.068)) / 0.010) ** 2)
            * _smooth(0.000, -0.022, sy)
        )
        sc[:, 0] += 0.024 * lip_tint
        sc[:, 1] -= 0.010 * lip_tint
        sc[:, 2] -= 0.008 * lip_tint

        # 5. Crisp dark nostrils (Step 3a) + subtle warm clay crease shading (geometry carries the real fold depth!)
        nostril_l = np.exp(-0.5 * (((sx + 0.0115) / 0.0048) ** 2 + ((sz - (-0.0495)) / 0.0036) ** 2)) * _smooth(-0.012, -0.032, sy)
        nostril_r = np.exp(-0.5 * (((sx - 0.0115) / 0.0048) ** 2 + ((sz - (-0.0495)) / 0.0036) ** 2)) * _smooth(-0.012, -0.032, sy)
        nostril_k = np.clip(nostril_l + nostril_r, 0.0, 1.0)
        sc *= (1.0 - 0.72 * nostril_k[:, None])

        eye_r2 = ((np.abs(sx) - 0.036) / 0.018) ** 2 + ((sz - 0.003) / 0.009) ** 2
        lid_ao = np.exp(-0.5 * ((np.sqrt(eye_r2) - 0.96) / 0.28) ** 2) * _smooth(-0.002, 0.009, sz) * _smooth(0.005, -0.018, sy)
        alar_ao = np.exp(-0.5 * (sx / 0.023) ** 2) * np.exp(-0.5 * ((sz - (-0.050)) / 0.0045) ** 2) * _smooth(0.005, -0.018, sy)
        ao_k = np.clip(0.16 * lid_ao + 0.14 * alar_ao, 0.0, 0.24)
        sc[:, 0] *= (1.0 - 0.85 * ao_k)
        sc[:, 1] *= (1.0 - 0.95 * ao_k)
        sc[:, 2] *= (1.0 - 1.00 * ao_k)

        # 6. BROKEN #3 + Step 3(c) FIX: Replace Pass 16's diagonal-striped brows on skin with thick, solid,
        #    sculpted grey-brown peaked-arch clay brows (inner ends angled hard down toward nose, sitting low on lids)
        brow_clean_zone = (
            _smooth(0.006, 0.013, np.abs(sx))
            * (1.0 - _smooth(0.068, 0.080, np.abs(sx)))
            * _smooth(0.008, 0.015, sz)
            * (1.0 - _smooth(0.038, 0.048, sz))
            * _smooth(0.012, -0.012, sy)
        )
        # First erase old striped dark brow paint + soft halo completely back to warm forehead clay
        fore_probe = (np.abs(sx) < 0.045) & (sz > 0.042) & (sz < 0.066) & (sy < 0.005)
        fore_rgb = np.median(sc[fore_probe], axis=0) if fore_probe.any() else np.array([0.82, 0.67, 0.58])
        lum_sc = 0.299 * sc[:, 0] + 0.587 * sc[:, 1] + 0.114 * sc[:, 2]
        brow_clean_wide = (
            _smooth(0.005, 0.011, np.abs(sx))
            * (1.0 - _smooth(0.062, 0.072, np.abs(sx)))
            * _smooth(0.004, 0.010, sz)
            * (1.0 - _smooth(0.036, 0.044, sz))
            * _smooth(0.014, -0.012, sy)
        )
        old_brow_k = _smooth(0.75, 0.56, lum_sc) * brow_clean_wide
        sc = sc * (1.0 - old_brow_k[:, None]) + fore_rgb[None, :] * old_brow_k[:, None]

        # Now paint thick, solid, peaked-arch grey-brown brows (F1 brow_thickness ~ 0.054*H, sitting low on lids)
        b_ax = np.abs(sx)
        # Peaked arch centerline z_b(x): inner end angled hard down (+0.0155 at |x|=0.014), peak at |x|=0.040 (+0.0268), outer taper (+0.0200 at |x|=0.060)
        t_in = np.clip((b_ax - 0.012) / 0.028, 0.0, 1.0)
        t_out = np.clip((b_ax - 0.040) / 0.022, 0.0, 1.0)
        z_arch = np.where(
            b_ax <= 0.040,
            0.0155 + 0.0113 * (t_in ** 0.72),
            0.0268 - 0.0068 * (t_out ** 1.25),
        )
        # Vertical half-height (~7.0mm -> ~14mm full height = 0.054*H) tapering smoothly at rounded ends
        end_taper = (1.0 - 0.48 * np.clip((b_ax - 0.046) / 0.017, 0.0, 1.0)) * (1.0 - 0.28 * np.clip((0.021 - b_ax) / 0.011, 0.0, 1.0))
        h_arch = 0.0070 * end_taper
        in_x = _smooth(0.011, 0.017, b_ax) * (1.0 - _smooth(0.056, 0.063, b_ax))
        in_z = 1.0 - _smooth(0.70, 1.05, np.abs(sz - z_arch) / np.maximum(h_arch, 1e-5))
        brow_new = in_x * in_z * _smooth(0.012, -0.010, sy)
        # Subtle organic clay brow grain in warm grey-brown (NO stripes, matches hair tone!)
        b_grain = 0.5 + 0.5 * (
            0.6 * np.sin((sz - z_arch) * 320.0 + b_ax * 140.0 + 0.8 * np.sin(b_ax * 95.0))
            + 0.4 * np.cos(b_ax * 260.0 - sz * 210.0)
        )
        b_col = np.array([0.235, 0.198, 0.172])[None, :] * (1.0 - 0.40 * b_grain[:, None]) + np.array([0.385, 0.338, 0.300])[None, :] * (0.40 * b_grain[:, None])
        sc = sc * (1.0 - brow_new[:, None]) + b_col * brow_new[:, None]

        # 7. BROKEN #2 FIX: Even out any baked curved dark shadow line on the cheek just ahead of the ear
        preaur_tex = (
            _smooth(0.060, 0.072, np.abs(sx))
            * _smooth(0.004, 0.022, sy)
            * (1.0 - _smooth(0.056, 0.072, sy))
            * _smooth(-0.072, -0.055, sz)
            * (1.0 - _smooth(0.005, 0.020, sz))
        )
        cheek_ref_m = (np.abs(sx) > 0.055) & (sy > -0.025) & (sy < 0.010) & (sz > -0.055) & (sz < -0.015)
        if cheek_ref_m.any():
            cheek_ref_rgb = np.median(sc[cheek_ref_m], axis=0)
            sc = sc * (1.0 - 0.55 * preaur_tex[:, None]) + cheek_ref_rgb[None, :] * (0.55 * preaur_tex[:, None])

        albedo[skin_mask] = np.clip(sc, 0.0, 1.0).astype(np.float32)

        # BROKEN #1 FIX: Smooth lower neck blending with NO hard vertical cutoff at y=0.015!
        # Blend smoothly across both Z and Y into the surrounding cheek/jaw skin tone so zero vertical seam shows.
        neck_probe = (
            skin_mask
            & (pos_map[:, :, 2] > -0.115)
            & (pos_map[:, :, 2] < -0.075)
            & (pos_map[:, :, 1] > -0.010)
            & (pos_map[:, :, 1] < 0.075)
        )
        if neck_probe.any():
            neck_rgb = np.median(albedo[neck_probe], axis=0).astype(np.float32)
            neck_low = skin_mask & (pos_map[:, :, 2] < -0.095)
            if neck_low.any():
                tz = np.clip((-0.095 - pos_map[neck_low, 2]) / 0.048, 0.0, 1.0)
                tz = (tz * tz * (3.0 - 2.0 * tz))
                # Smoothly cover the whole lower neck circumference (no sharp y=0.015 step!)
                ty = _smooth(-0.045, 0.035, pos_map[neck_low, 1])
                w_nk = (0.78 * tz * (0.45 + 0.55 * ty))[:, None].astype(np.float32)
                albedo[neck_low] = albedo[neck_low] * (1.0 - w_nk) + neck_rgb[None, :] * w_nk

    if use_direct_ear_uv and target_form.get("ear_img") is not None:
        _blit_uv_box(albedo, pid_map, target_form["ear_img"], 0.742, 0.992, 0.285, 0.495, 1)
        # Subtle rosy warm clay tint on ears matching F1's color-temperature zones
        ear_m_dir = pid_map == 1
        if ear_m_dir.any():
            ec = albedo[ear_m_dir].astype(np.float64)
            ec[:, 0] += 0.022
            ec[:, 1] -= 0.008
            ec[:, 2] -= 0.010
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

    # BROKEN #3 + Step 3(g) FIX: 3D-projected organic grey-brown curved hair strands sweeping OVER & BEHIND the ear
    # and curving down into the nape — ZERO horizontal band stretching, matte grey-brown clay palette!
    hair_mask = pid_map == 2
    if hair_mask.any():
        pos_h = pos_map[hair_mask]
        hx, hy, hz = pos_h[:, 0], pos_h[:, 1], pos_h[:, 2]
        # Polar coordinates around ear-center (y=0.055, z=-0.048) so strands arch smoothly over the ear and sweep down behind it
        dy_e = hy - 0.052
        dz_e = hz - (-0.052)
        r_e = np.sqrt(dy_e * dy_e + dz_e * dz_e + 1e-6)
        ang_e = np.arctan2(dz_e, dy_e)
        # Across-strand coordinate (r_e modulated gently by ang_e and |x|) -> fine curved locks sweeping back & down
        across = r_e * 52.0 + 1.6 * np.sin(ang_e * 2.2) + 0.7 * np.cos(hx * 28.0)
        along = ang_e * 5.0 + np.abs(hx) * 20.0
        strand_lo = 0.5 + 0.5 * np.sin(across * 3.6 + 0.9 * np.sin(along * 1.4))
        strand_mid = 0.5 + 0.5 * np.sin(across * 8.2 - 0.7 * np.cos(along * 2.3))
        strand_hi = 0.5 + 0.5 * np.sin(across * 17.5 + 0.8 * np.sin(along * 3.7))
        s_val = 0.42 * strand_lo + 0.36 * strand_mid + 0.22 * strand_hi
        # Subtle silver-grey temple/sideburn wisps (F1/P1 grey-brown hair)
        silver_w = (
            _smooth(0.052, 0.082, np.abs(hx))
            * _smooth(0.118, 0.032, hy)
            * np.clip((strand_hi - 0.52) * 2.4, 0.0, 1.0)
        )
        # Warm matte grey-brown clay sRGB palette (soft organic contrast, zero harsh bands)
        c_dark = np.array([0.295, 0.262, 0.236], dtype=np.float64)
        c_mid = np.array([0.415, 0.376, 0.344], dtype=np.float64)
        c_light = np.array([0.505, 0.466, 0.432], dtype=np.float64)
        c_silv = np.array([0.625, 0.600, 0.576], dtype=np.float64)
        hc = c_dark[None, :] * (1.0 - s_val[:, None]) + c_mid[None, :] * s_val[:, None]
        hi_w = np.clip((s_val - 0.54) / 0.46, 0.0, 1.0)[:, None]
        hc = hc * (1.0 - 0.45 * hi_w) + c_light[None, :] * (0.45 * hi_w)
        hc = hc * (1.0 - 0.35 * silver_w[:, None]) + c_silv[None, :] * (0.35 * silver_w[:, None])
        # Subtle darker under-nape roll AO
        nape_ao = _smooth(-0.048, -0.068, hz) * 0.20
        hc *= (1.0 - nape_ao[:, None])
        albedo[hair_mask] = np.clip(hc, 0.0, 1.0).astype(np.float32)

    # BROKEN #3 + Step 3(c) FIX: 3D-projected solid sculpted grey-brown clay brows (no stretched diagonal stripes!)
    brow_mask = pid_map == 8
    if brow_mask.any():
        pos_b = pos_map[brow_mask]
        bx, by, bz = pos_b[:, 0], pos_b[:, 1], pos_b[:, 2]
        # Fine organic outward-sweeping brow hairs following each brow's arch
        b_flow = (bz * 42.0 - np.abs(bx) * 18.0) + 0.35 * np.sin(np.abs(bx) * 120.0)
        b_tex = (
            0.55 * (0.5 + 0.5 * np.sin(b_flow * 4.5 + np.cos(bx * 180.0)))
            + 0.45 * (0.5 + 0.5 * np.sin(b_flow * 9.5 - np.sin(bz * 240.0)))
        )
        bc_dark = np.array([0.145, 0.120, 0.104], dtype=np.float64)
        bc_light = np.array([0.285, 0.242, 0.210], dtype=np.float64)
        bc = bc_dark[None, :] * (1.0 - b_tex[:, None]) + bc_light[None, :] * b_tex[:, None]
        albedo[brow_mask] = np.clip(bc, 0.0, 1.0).astype(np.float32)

    # Paint solid inner-hair UV box around (0.735, 0.615) so hidden inner cap never reads dark/skin
    hair_mean = np.array([0.24, 0.205, 0.18], dtype=np.float32)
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


def _gauss_smooth_1d(arr: np.ndarray, sigma: float = 2.0) -> np.ndarray:
    r = max(1, int(round(3.0 * sigma)))
    kx = np.arange(-r, r + 1, dtype=np.float64)
    k = np.exp(-0.5 * (kx / sigma) ** 2)
    k /= k.sum()
    pad = np.pad(arr, (r, r), mode="edge")
    return np.convolve(pad, k, mode="valid")


def apply_rowwise_mass_warp(
    H: dict,
    ear_v0: int | None = None,
    ear_count: int = 0,
) -> None:
    """Pass 18 Step 2: ONE smooth row-wise C2 warp of the whole head (face, skull, hair, brows, ears, neck)
    matching F1's front pear outline and P1's side profile outline, carrying every shape's delta through the warp
    so all 68 shapes survive with 0/288 blink leak and 0 px lip backface.
    """
    repo = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", ".."))
    f1_path = os.path.join(repo, "references", "approved", "VR Poker - R4 F1 - 2400x1792.png")
    p1_path = os.path.join(repo, "references", "approved", "VR Poker - R4 P1 - 2400x1792.png")
    tbl_path = os.path.join(repo, "pipeline", "blender", "look", "sal_table.json")
    with open(tbl_path, "r", encoding="utf-8") as f:
        tbl = json.load(f)

    # Exact camera parameters matching render_m185_5a_proof.py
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

    f1_mpp = float(tbl["meta"]["f1_mpp"])
    mpp_p1 = 2.0 * f1_mpp * 1.132
    p1_box = tbl["p1_side"]["cut_box"]
    p1_eye_x = float(tbl["p1_side"]["points"]["eye_centre"][0])
    p1_eye_y = float(tbl["p1_side"]["points"]["eye_centre"][1])
    p1_crown_y = float(tbl["p1_side"]["origin"]["row"])
    z_crown_p1 = (p1_eye_y - p1_crown_y) * mpp_p1
    p1_cx = 0.5 * (p1_box[0] + p1_box[2])
    p1_cy = 0.5 * (p1_box[1] + p1_box[3])
    side_y_c = (p1_eye_x - p1_cx) * mpp_p1
    side_z_c = z_crown_p1 - (p1_cy - p1_crown_y) * mpp_p1
    ortho_span = float(p1_box[2] - p1_box[0]) * mpp_p1
    mpp_side = ortho_span / 600.0

    # --- Extract clean F1 front silhouette (head/skull/jaw/chin) using _load_png_rgb (no PIL dependency) ---
    def _resize_rgb(img: np.ndarray, out_w: int, out_h: int) -> np.ndarray:
        h_in, w_in = img.shape[:2]
        ys = np.linspace(0.0, h_in - 1.0, out_h)
        xs = np.linspace(0.0, w_in - 1.0, out_w)
        xx, yy = np.meshgrid(xs, ys)
        u = xx / max(w_in - 1.0, 1.0)
        # _sample_image_bilinear expects v=0 at bottom, whereas numpy row 0 is top
        v = 1.0 - yy / max(h_in - 1.0, 1.0)
        return _sample_image_bilinear(img, u.ravel(), v.ravel()).reshape(out_h, out_w, 3)

    f1_full = _load_png_rgb(f1_path)
    b0 = tbl["f1_front"]["cut_box"]
    f1_crop = f1_full[b0[1]:b0[3], b0[0]:b0[2]]
    arr_f1 = _resize_rgb(f1_crop, 700, 740).astype(np.float32)
    bg_f1 = np.median(np.concatenate([arr_f1[:12, :12].reshape(-1, 3), arr_f1[:12, -12:].reshape(-1, 3)], axis=0), axis=0)
    m_f1 = np.linalg.norm(arr_f1 - bg_f1[None, None, :], axis=2) > 14.0
    m_f1[:, 596:] = False
    m_f1[440:538, 566:] = False
    jaw_ky = np.array([505, 525, 550, 575, 600, 625, 650, 675], dtype=np.float64)
    jaw_kl = np.array([126, 130, 140, 155, 178, 206, 248, 340], dtype=np.float64)
    jaw_kr = np.array([566, 561, 552, 536, 514, 486, 442, 355], dtype=np.float64)
    for py in range(505, 676):
        lx = int(round(float(np.interp(py, jaw_ky, jaw_kl))))
        rx = int(round(float(np.interp(py, jaw_ky, jaw_kr))))
        m_f1[py, :lx] = False
        m_f1[py, rx + 1:] = False
        m_f1[py, lx:rx + 1] = True
    m_f1[676:, :] = False

    # Build target F1 left/right pixel x on py_grid (exact front camera pixel rows 46..665)
    py_f1_grid = np.arange(46, 666, dtype=np.float64)
    f1_xl_px = np.full_like(py_f1_grid, np.nan)
    f1_xr_px = np.full_like(py_f1_grid, np.nan)
    for idx_p, py in enumerate(py_f1_grid):
        xs = np.where(m_f1[int(py)])[0]
        if len(xs) >= 12:
            f1_xl_px[idx_p] = float(xs[0])
            f1_xr_px[idx_p] = float(xs[-1])

    def _fill_nan_grid(grid, a):
        ok = ~np.isnan(a)
        if not ok.any():
            return np.zeros_like(a)
        return np.interp(grid, grid[ok], a[ok])

    f1_xl_px = _fill_nan_grid(py_f1_grid, f1_xl_px)
    f1_xr_px = _fill_nan_grid(py_f1_grid, f1_xr_px)

    # --- Extract clean P1 side silhouette (preserving lips, masking only cigar & suit) ---
    p1_full = _load_png_rgb(p1_path)
    pb = tbl["p1_side"]["cut_box"]
    p1_crop = p1_full[pb[1]:pb[3], pb[0]:pb[2]]
    scaled_h = int(round(600.0 * p1_crop.shape[0] / p1_crop.shape[1]))
    res_p1 = _resize_rgb(p1_crop, 600, scaled_h)
    bg_px = res_p1[4, 4].copy()
    arr_p1 = np.broadcast_to(bg_px[None, None, :], (600, 600, 3)).astype(np.float32).copy()
    y_off = (600 - scaled_h) // 2
    arr_p1[y_off : y_off + scaled_h, :, :] = res_p1.astype(np.float32)
    bg_p1 = np.median(np.concatenate([arr_p1[:12, :12].reshape(-1, 3), arr_p1[:12, -12:].reshape(-1, 3)], axis=0), axis=0)
    m_p1 = np.linalg.norm(arr_p1 - bg_p1[None, None, :], axis=2) > 15.0
    m_p1[:, 550:] = False
    m_p1[378:454, 499:] = False
    r1, g1, b1 = arr_p1[:, :, 0], arr_p1[:, :, 1], arr_p1[:, :, 2]
    is_suit = (r1 < 140) & (g1 < 120) & ((r1 - b1) < 35)
    is_collar = (r1 > 180) & (g1 > 160) & (b1 > 120) & ((r1 - g1) < 30)
    for py in range(390, 600):
        xs = np.where(m_p1[py])[0]
        if len(xs) < 10:
            continue
        lx = int(xs[0])
        while lx < 420 and (is_suit[py, lx] or is_collar[py, lx] or not m_p1[py, lx]):
            lx += 1
        m_p1[py, :lx] = False

    p1_zs, p1_yf, p1_yb = [], [], []
    for py in range(52, 558):
        xs = np.where(m_p1[py])[0]
        if len(xs) >= 12:
            z3 = side_z_c + (300.0 - py) * mpp_side
            yb = side_y_c - (xs[0] - 300.0) * mpp_side
            yf = side_y_c - (xs[-1] - 300.0) * mpp_side
            p1_zs.append(z3)
            p1_yf.append(yf)
            p1_yb.append(yb)
    p1_zs = np.array(p1_zs[::-1], dtype=np.float64)
    p1_yf = np.array(p1_yf[::-1], dtype=np.float64)
    p1_yb = np.array(p1_yb[::-1], dtype=np.float64)

    # --- Build smooth target & current envelopes ---
    V = H["verts"].copy()
    parts = H["part"]
    ext_mask = (parts == "skin")
    z_grid = np.linspace(-0.205, 0.112, 160)

    # Target crown lift: align crown top to P1/F1 (~0.1060 m so side & front dome match smoothly)
    z_crown_cur = float(np.percentile(V[ext_mask, 2], 99.85))
    z_crown_tgt = 0.1060
    dz_crown = np.clip(z_crown_tgt - z_crown_cur, -0.004, 0.014)

    def _lift_z(z_arr: np.ndarray, x_arr: np.ndarray | None = None, y_arr: np.ndarray | None = None) -> np.ndarray:
        t = np.clip((z_arr - 0.018) / 0.072, 0.0, 1.0)
        t = t * t * (3.0 - 2.0 * t)
        zn = z_arr + dz_crown * t
        # Soft-cap any extreme crown apex above 0.1068m so the dome stays smoothly rounded
        over = np.maximum(zn - 0.1068, 0.0)
        zn = zn - 0.70 * over
        # Bulbous nose-tip underside drop so nose underside aligns cleanly with P1 (py=334..346)
        if x_arr is not None and y_arr is not None:
            nose_drop = (
                np.exp(-0.5 * (x_arr / 0.032) ** 2)
                * np.exp(-0.5 * ((zn - (-0.040)) / 0.018) ** 2)
                * _smooth(-0.020, -0.048, y_arr)
            )
            zn = zn - 0.0085 * nose_drop
        return zn

    Vz = _lift_z(V[:, 2], V[:, 0], V[:, 1])

    # 1. Side (ortho) Y-envelope on z_grid
    yf_cur_g = np.full_like(z_grid, np.nan)
    yb_cur_g = np.full_like(z_grid, np.nan)
    for i, zg in enumerate(z_grid):
        m = ext_mask & (np.abs(Vz - zg) < 0.0045)
        if m.sum() >= 6:
            yf_cur_g[i] = float(np.percentile(V[m, 1], 0.3))
            yb_cur_g[i] = float(np.percentile(V[m, 1], 99.7))
    yf_cur_g = _gauss_smooth_1d(_fill_nan_grid(z_grid, yf_cur_g), sigma=1.4)
    yb_cur_g = _gauss_smooth_1d(_fill_nan_grid(z_grid, yb_cur_g), sigma=1.5)

    yf_tgt_g = np.interp(z_grid, p1_zs, p1_yf)
    yb_tgt_g = np.interp(z_grid, p1_zs, p1_yb)
    p1_back_valid = p1_zs >= -0.078
    if p1_back_valid.any():
        yb_at_nape = float(np.interp(-0.078, p1_zs[p1_back_valid], p1_yb[p1_back_valid]))
        below_nape = z_grid < -0.078
        t_bn = np.clip((-0.078 - z_grid[below_nape]) / 0.095, 0.0, 1.0)
        yb_tgt_g[below_nape] = yb_at_nape + 0.016 * t_bn
    below_chin = z_grid < -0.148
    if below_chin.any():
        yf_at_chin = float(np.interp(-0.148, p1_zs, p1_yf))
        t_bc = np.clip((-0.148 - z_grid[below_chin]) / 0.045, 0.0, 1.0)
        t_bc = t_bc * t_bc * (3.0 - 2.0 * t_bc)
        yf_tgt_g[below_chin] = yf_at_chin + 0.052 * t_bc

    yf_tgt_g = _gauss_smooth_1d(yf_tgt_g, sigma=1.4)
    yb_tgt_g = _gauss_smooth_1d(yb_tgt_g, sigma=1.5)

    dyf_g = np.clip(yf_tgt_g - yf_cur_g, -0.032, 0.032)
    dyb_g = np.clip(yb_tgt_g - yb_cur_g, -0.032, 0.032)
    eye_z_band = np.exp(-0.5 * ((z_grid - 0.0) / 0.012) ** 2)
    dyf_g = dyf_g * (1.0 - 0.85 * eye_z_band)
    dyf_g = _gauss_smooth_1d(dyf_g, sigma=1.4)
    dyb_g = _gauss_smooth_1d(dyb_g, sigma=1.5)

    def _apply_zy(P: np.ndarray) -> np.ndarray:
        Q = P.copy()
        zn = _lift_z(Q[:, 2], Q[:, 0], Q[:, 1])
        Q[:, 2] = zn
        r_el = np.sqrt(((Q[:, 0] + 0.036) / 0.021) ** 2 + (zn / 0.017) ** 2 + ((Q[:, 1] + 0.020) / 0.030) ** 2)
        r_er = np.sqrt(((Q[:, 0] - 0.036) / 0.021) ** 2 + (zn / 0.017) ** 2 + ((Q[:, 1] + 0.020) / 0.030) ** 2)
        eye_hold = np.exp(-0.5 * np.minimum(r_el, r_er) ** 2)
        yf0 = np.interp(zn, z_grid, yf_cur_g)
        yb0 = np.interp(zn, z_grid, yb_cur_g)
        dyf = np.interp(zn, z_grid, dyf_g)
        dyb = np.interp(zn, z_grid, dyb_g)
        uy = np.clip((Q[:, 1] - yf0) / np.maximum(yb0 - yf0, 0.075), 0.0, 1.0)
        Q[:, 1] = Q[:, 1] + ((1.0 - uy) * dyf + uy * dyb) * (1.0 - 0.90 * eye_hold)
        return Q

    # 2. Front (perspective) X-envelope measured on EXACT projected pixel rows py AFTER Z/Y warp!
    # Note: Blender camera sensor_fit='AUTO' on portrait 700x740 maps sensor_width=36mm to max(700,740)=740px!
    mpp_cam = front_span_x / 740.0
    V_zy = _apply_zy(V)
    dist_zy = np.maximum(V_zy[:, 1] - cam_y, 0.25)
    scale_zy = front_cam_d / dist_zy
    px_zy = 350.0 + (V_zy[:, 0] - cam_x) * scale_zy / mpp_cam
    py_zy = 370.0 - (V_zy[:, 2] - cam_z) * scale_zy / mpp_cam

    cur_xl_px = np.full_like(py_f1_grid, np.nan)
    cur_xr_px = np.full_like(py_f1_grid, np.nan)
    for idx_p, py in enumerate(py_f1_grid):
        m = ext_mask & (np.abs(py_zy - py) < 3.0)
        if m.sum() >= 6:
            cur_xl_px[idx_p] = float(np.percentile(px_zy[m], 0.3))
            cur_xr_px[idx_p] = float(np.percentile(px_zy[m], 99.7))
    cur_xl_px = _gauss_smooth_1d(_fill_nan_grid(py_f1_grid, cur_xl_px), sigma=4.0)
    cur_xr_px = _gauss_smooth_1d(_fill_nan_grid(py_f1_grid, cur_xr_px), sigma=4.0)

    # Target F1 pixel edges, smoothly widened below py=625 (neck under collar, Front 8)
    tgt_xl_px = f1_xl_px.copy()
    tgt_xr_px = f1_xr_px.copy()
    neck_py = py_f1_grid > 625.0
    if neck_py.any():
        t_np = np.clip((py_f1_grid[neck_py] - 625.0) / 40.0, 0.0, 1.0)
        t_np = t_np * t_np * (3.0 - 2.0 * t_np)
        xl625 = float(np.interp(625.0, py_f1_grid, f1_xl_px))
        xr625 = float(np.interp(625.0, py_f1_grid, f1_xr_px))
        tgt_xl_px[neck_py] = xl625 * (1.0 - t_np) + 188.0 * t_np
        tgt_xr_px[neck_py] = xr625 * (1.0 - t_np) + 512.0 * t_np
    tgt_xl_px = _gauss_smooth_1d(tgt_xl_px, sigma=4.0)
    tgt_xr_px = _gauss_smooth_1d(tgt_xr_px, sigma=4.0)

    dxl_px_g = _gauss_smooth_1d(np.clip(tgt_xl_px - cur_xl_px, -65.0, 65.0), sigma=4.0)
    dxr_px_g = _gauss_smooth_1d(np.clip(tgt_xr_px - cur_xr_px, -65.0, 65.0), sigma=4.0)

    def _warp_pts(P: np.ndarray) -> np.ndarray:
        Q = _apply_zy(P)
        zn = Q[:, 2]
        r_el = np.sqrt(((Q[:, 0] + 0.036) / 0.021) ** 2 + (zn / 0.017) ** 2 + ((Q[:, 1] + 0.020) / 0.030) ** 2)
        r_er = np.sqrt(((Q[:, 0] - 0.036) / 0.021) ** 2 + (zn / 0.017) ** 2 + ((Q[:, 1] + 0.020) / 0.030) ** 2)
        eye_hold = np.exp(-0.5 * np.minimum(r_el, r_er) ** 2)

        dist_q = np.maximum(Q[:, 1] - cam_y, 0.25)
        scale_q = front_cam_d / dist_q
        px_q = 350.0 + (Q[:, 0] - cam_x) * scale_q / mpp_cam
        py_q = 370.0 - (zn - cam_z) * scale_q / mpp_cam

        xl0 = np.interp(py_q, py_f1_grid, cur_xl_px)
        xr0 = np.interp(py_q, py_f1_grid, cur_xr_px)
        dxl = np.interp(py_q, py_f1_grid, dxl_px_g)
        dxr = np.interp(py_q, py_f1_grid, dxr_px_g)
        ux = np.clip((px_q - xl0) / np.maximum(xr0 - xl0, 40.0), 0.0, 1.0)
        dpx = (1.0 - ux) * dxl + ux * dxr
        dx_m = (dpx * mpp_cam / scale_q) * (1.0 - eye_hold)
        # Smooth 3D Gaussian ear-rim tuck (only on outer ears y > +0.015 so cheek stays 100% smooth)
        ear_tuck_w = (
            _smooth(0.088, 0.112, np.abs(Q[:, 0]))
            * _smooth(0.012, 0.038, Q[:, 1])
            * np.exp(-0.5 * ((zn - (-0.018)) / 0.034) ** 2)
        )
        dx_m = dx_m - 0.0055 * np.sign(Q[:, 0]) * ear_tuck_w
        Q[:, 0] = Q[:, 0] + dx_m
        return Q

    V_new = _warp_pts(V)
    H["verts"] = V_new
    for k in list(H["shapes"].keys()):
        H["shapes"][k] = _warp_pts(V + H["shapes"][k]) - V_new
    if "rest0" in H:
        V0 = H["rest0"].copy()
        V0_new = _warp_pts(V0)
        H["rest0"] = V0_new
        if "shapes0" in H:
            for k in list(H["shapes0"].keys()):
                H["shapes0"][k] = _warp_pts(V0 + H["shapes0"][k]) - V0_new
    if "speech_sets" in H:
        for sn, ss in H["speech_sets"].items():
            for k in list(ss.keys()):
                ss[k] = _warp_pts(V + ss[k]) - V_new
    print(
        f"[retarget] Pass 18 Step 2 rowwise mass warp applied: dz_crown={dz_crown*1000:+.2f}mm, "
        f"dxl_px=[{dxl_px_g.min():+.1f}..{dxl_px_g.max():+.1f}]px, "
        f"dxr_px=[{dxr_px_g.min():+.1f}..{dxr_px_g.max():+.1f}]px, "
        f"dyf=[{dyf_g.min()*1000:+.1f}..{dyf_g.max()*1000:+.1f}]mm, "
        f"dyb=[{dyb_g.min()*1000:+.1f}..{dyb_g.max()*1000:+.1f}]mm"
    )


def apply_step3_feature_sculpt(
    H: dict,
    ear_v0: int | None = None,
    ear_count: int = 0,
    hair_v0: int | None = None,
    hair_count: int = 0,
    brows_v0: int | None = None,
    brows_count: int = 0,
) -> None:
    """Pass 18 Step 3: Sculpt features (a)-(h) + preauricular cheek smoothing while carrying all 68 shapes."""
    V = H["verts"].copy()
    parts = H["part"]
    n_v = len(V)

    is_ear = np.zeros(n_v, dtype=bool)
    if ear_v0 is not None and ear_count > 0:
        is_ear[ear_v0 : ear_v0 + ear_count] = True
    is_hair = np.zeros(n_v, dtype=bool)
    if hair_v0 is not None and hair_count > 0:
        is_hair[hair_v0 : hair_v0 + hair_count] = True
    is_brows = np.zeros(n_v, dtype=bool)
    if brows_v0 is not None and brows_count > 0:
        is_brows[brows_v0 : brows_v0 + brows_count] = True
    is_skin = (parts == "skin") & (~is_ear) & (~is_hair) & (~is_brows)

    # Precompute ear centroids & hair/brow bounds on rest pose
    ear_ctrs = {}
    if is_ear.any():
        for side_s, side_m in ((-1, is_ear & (V[:, 0] < 0)), (1, is_ear & (V[:, 0] >= 0))):
            if side_m.any():
                ear_ctrs[side_s] = V[side_m].mean(axis=0)
    brow_ctrs = {}
    if is_brows.any():
        for side_s, side_m in ((-1, is_brows & (V[:, 0] < 0)), (1, is_brows & (V[:, 0] >= 0))):
            if side_m.any():
                brow_ctrs[side_s] = V[side_m].mean(axis=0)

    def _sculpt_pts(P: np.ndarray) -> np.ndarray:
        Q = P.copy()
        x, y, z = Q[:, 0], Q[:, 1], Q[:, 2]
        ax = np.abs(x)
        sx_sign = np.where(x >= 0.0, 1.0, -1.0)
        sk = is_skin.astype(np.float64)

        # --- (a) NOSE: rounder bulbous tip, wider fleshy wings, slightly shorter length & tip projection ---
        nose_tip_w = (
            sk
            * np.exp(-0.5 * (x / 0.022) ** 2)
            * np.exp(-0.5 * ((z - (-0.044)) / 0.015) ** 2)
            * _smooth(-0.015, -0.042, y)
        )
        # Push bulbous nose ball slightly forward (-1.8mm Y) & lift underside (+2.2mm Z) to hit P1's round ball
        Q[:, 1] -= 0.0018 * nose_tip_w
        Q[:, 2] += 0.0022 * nose_tip_w
        # Widen fleshy alar wings (+2.4mm outward in |x|, rounded forward)
        ala_w = (
            sk
            * np.exp(-0.5 * ((ax - 0.019) / 0.009) ** 2)
            * np.exp(-0.5 * ((z - (-0.045)) / 0.010) ** 2)
            * _smooth(-0.005, -0.032, y)
        )
        Q[:, 0] += 0.0024 * sx_sign * ala_w
        Q[:, 1] -= 0.0020 * ala_w

        # --- CROWN DOME ROUNDING: gentle smoothing at apex without flattening top row ---
        crown_peak_w = (
            sk
            * np.exp(-0.5 * (x / 0.024) ** 2)
            * _smooth(0.088, 0.105, z)
        )
        Q[:, 2] -= 0.0012 * crown_peak_w

        # --- (c) HEAVY OVERHANGING 3D BROW RIDGE ON SKIN (gentle ridge staying right on P1's brow line) ---
        t_in_b = np.clip((ax - 0.011) / 0.029, 0.0, 1.0)
        t_out_b = np.clip((ax - 0.040) / 0.024, 0.0, 1.0)
        z_arch_b = np.where(
            ax <= 0.040,
            0.0140 + 0.0115 * (t_in_b ** 0.72),
            0.0255 - 0.0068 * (t_out_b ** 1.25),
        )
        brow_ridge_w = (
            sk
            * _smooth(0.007, 0.015, ax)
            * (1.0 - _smooth(0.058, 0.068, ax))
            * np.exp(-0.5 * ((z - z_arch_b) / 0.0085) ** 2)
            * _smooth(0.012, -0.014, y)
        )
        Q[:, 1] -= 0.0005 * brow_ridge_w

        # --- (b) EYES & LIDS: heavy hooded upper lid squint, wider inner-eye bridge, stacked under-eye bags ---
        # Heavy hooded upper lid: lower upper-lid hood & lid margin (-4.8mm Z, +1.0mm forward -Y so zero eyeball clip)
        upper_lid_w = (
            sk
            * np.exp(-0.5 * ((ax - 0.036) / 0.017) ** 2)
            * np.exp(-0.5 * ((z - 0.0060) / 0.0085) ** 2)
            * _smooth(0.005, -0.018, y)
        )
        Q[:, 2] -= 0.0048 * upper_lid_w
        Q[:, 1] -= 0.0010 * upper_lid_w

        # Raise lower lid margin slightly (+2.0mm Z) for F1 squint
        lower_lid_w = (
            sk
            * np.exp(-0.5 * ((ax - 0.036) / 0.015) ** 2)
            * np.exp(-0.5 * ((z - (-0.0075)) / 0.0055) ** 2)
            * _smooth(0.005, -0.018, y)
        )
        Q[:, 2] += 0.0020 * lower_lid_w
        Q[:, 1] -= 0.0008 * lower_lid_w

        # Widen inner-eye bridge / narrow medial canthus outward (+2.0mm in |x|) so inner-eye dist & eye width match F1
        medial_w = (
            sk
            * np.exp(-0.5 * ((ax - 0.020) / 0.0085) ** 2)
            * np.exp(-0.5 * ((z - (-0.001)) / 0.010) ** 2)
            * _smooth(0.005, -0.016, y)
        )
        Q[:, 0] += 0.0020 * sx_sign * medial_w

        # Heavy stacked under-eye bags (two full fleshy rolls with a crease trough between them!)
        bag1_w = (
            sk
            * np.exp(-0.5 * ((ax - 0.036) / 0.018) ** 2)
            * np.exp(-0.5 * ((z - (-0.0165)) / 0.0052) ** 2)
            * _smooth(0.008, -0.016, y)
        )
        bag_crease_w = (
            sk
            * np.exp(-0.5 * ((ax - 0.036) / 0.017) ** 2)
            * np.exp(-0.5 * ((z - (-0.0230)) / 0.0026) ** 2)
            * _smooth(0.008, -0.016, y)
        )
        bag2_w = (
            sk
            * np.exp(-0.5 * ((ax - 0.038) / 0.020) ** 2)
            * np.exp(-0.5 * ((z - (-0.0295)) / 0.0060) ** 2)
            * _smooth(0.010, -0.016, y)
        )
        Q[:, 1] -= 0.0032 * bag1_w + 0.0024 * bag2_w
        Q[:, 1] += 0.0016 * bag_crease_w

        # --- (d) MOUTH & CHIN: narrower downturned corners, full forward lower lip, forward round chin ball ---
        mouth_corner_w = (
            sk
            * np.exp(-0.5 * ((ax - 0.034) / 0.010) ** 2)
            * np.exp(-0.5 * ((z - (-0.072)) / 0.010) ** 2)
            * _smooth(0.005, -0.020, y)
        )
        # Pull outer mouth corners slightly inward (-2.5mm) and turn down hard (-3.4mm Z)
        Q[:, 0] -= 0.0025 * sx_sign * mouth_corner_w
        Q[:, 2] -= 0.0034 * mouth_corner_w

        # Push full lower lip slightly forward (-0.6mm Y)
        low_lip_w = (
            sk
            * np.exp(-0.5 * (x / 0.024) ** 2)
            * np.exp(-0.5 * ((z - (-0.080)) / 0.0075) ** 2)
            * _smooth(0.002, -0.022, y)
        )
        Q[:, 1] -= 0.0006 * low_lip_w

        # Round chin ball standing forward (-5.5mm Y) with labiomental crease above & submental crease below
        chin_ball_w = (
            sk
            * np.exp(-0.5 * (x / 0.028) ** 2)
            * np.exp(-0.5 * ((z - (-0.106)) / 0.014) ** 2)
            * _smooth(0.012, -0.018, y)
        )
        chin_top_crease = (
            sk
            * np.exp(-0.5 * (x / 0.025) ** 2)
            * np.exp(-0.5 * ((z - (-0.090)) / 0.0040) ** 2)
            * _smooth(0.005, -0.020, y)
        )
        chin_bot_crease = (
            sk
            * np.exp(-0.5 * (x / 0.036) ** 2)
            * np.exp(-0.5 * ((z - (-0.123)) / 0.0048) ** 2)
            * _smooth(0.018, -0.014, y)
        )
        Q[:, 1] -= 0.0055 * chin_ball_w
        Q[:, 1] += 0.0018 * chin_top_crease + 0.0026 * chin_bot_crease

        # --- (e) FOLDS IN GEOMETRY (not painted): nasolabial, marionette, forehead, glabella "11", crow's-feet ---
        # Deep nose-to-mouth (nasolabial) folds on both sides + fleshy cheek overhang above/outside
        t_nl = np.clip((-0.040 - z) / 0.040, 0.0, 1.0)
        x_nl = 0.023 + 0.018 * t_nl
        nl_trough = (
            sk
            * np.exp(-0.5 * ((ax - x_nl) / 0.0038) ** 2)
            * _smooth(-0.084, -0.074, z)
            * (1.0 - _smooth(-0.044, -0.036, z))
            * _smooth(0.010, -0.016, y)
        )
        nl_ridge = (
            sk
            * np.exp(-0.5 * ((ax - (x_nl + 0.0095)) / 0.0075) ** 2)
            * _smooth(-0.084, -0.072, z)
            * (1.0 - _smooth(-0.044, -0.034, z))
            * _smooth(0.015, -0.014, y)
        )
        Q[:, 1] += 0.0028 * nl_trough
        Q[:, 1] -= 0.0022 * nl_ridge

        # Marionette lines from mouth corners down toward chin
        mar_trough = (
            sk
            * np.exp(-0.5 * ((ax - 0.035) / 0.0038) ** 2)
            * _smooth(-0.118, -0.106, z)
            * (1.0 - _smooth(-0.080, -0.072, z))
            * _smooth(0.012, -0.014, y)
        )
        Q[:, 1] += 0.0020 * mar_trough

        # Forehead horizontal creases (2 crisp clay troughs)
        fh_c1 = sk * np.exp(-0.5 * (x / 0.040) ** 2) * np.exp(-0.5 * ((z - 0.045) / 0.0026) ** 2) * _smooth(0.012, -0.012, y)
        fh_c2 = sk * np.exp(-0.5 * (x / 0.035) ** 2) * np.exp(-0.5 * ((z - 0.059) / 0.0026) ** 2) * _smooth(0.016, -0.008, y)
        Q[:, 1] += 0.0015 * (fh_c1 + 0.85 * fh_c2)

        # Vertical frown furrows ("11" lines) between the brows
        glab_c = (
            sk
            * np.exp(-0.5 * ((ax - 0.0082) / 0.0025) ** 2)
            * np.exp(-0.5 * ((z - 0.023) / 0.0095) ** 2)
            * _smooth(0.005, -0.016, y)
        )
        Q[:, 1] += 0.0022 * glab_c

        # Crow's-feet creases at outer eye corners
        cf1 = sk * np.exp(-0.5 * ((ax - 0.058) / 0.0075) ** 2) * np.exp(-0.5 * ((z - (0.002 + 0.18 * (ax - 0.052))) / 0.0018) ** 2) * _smooth(0.018, -0.008, y)
        cf2 = sk * np.exp(-0.5 * ((ax - 0.058) / 0.0075) ** 2) * np.exp(-0.5 * ((z - (-0.004 - 0.22 * (ax - 0.052))) / 0.0018) ** 2) * _smooth(0.018, -0.008, y)
        Q[:, 1] += 0.0013 * (cf1 + cf2)

        # --- (h) NAPE: stacked rolls with a deep fold directly under the hairline ---
        nape_zone = sk * _smooth(0.052, 0.082, y) * np.exp(-0.5 * (x / 0.068) ** 2)
        nape_fold = nape_zone * np.exp(-0.5 * ((z - (-0.072)) / 0.0065) ** 2)
        nape_roll1 = nape_zone * np.exp(-0.5 * ((z - (-0.092)) / 0.0110) ** 2)
        nape_fold2 = nape_zone * np.exp(-0.5 * ((z - (-0.110)) / 0.0065) ** 2)
        nape_roll2 = nape_zone * np.exp(-0.5 * ((z - (-0.128)) / 0.0120) ** 2)
        Q[:, 1] += (-0.0052 * nape_fold + 0.0048 * nape_roll1 - 0.0038 * nape_fold2 + 0.0052 * nape_roll2)

        # --- (c) BROWS: thicker (+28%), solid peaked arch, inner ends angled hard down, overhanging forward ---
        if is_brows.any():
            for side_s, ctr in brow_ctrs.items():
                m_b = is_brows & ((P[:, 0] < 0) if side_s < 0 else (P[:, 0] >= 0))
                if not m_b.any():
                    continue
                bx = Q[m_b, 0]
                by = Q[m_b, 1]
                bz = Q[m_b, 2]
                bax = np.abs(bx)
                # Thicken vertically 1.32x around brow centroid
                bz_new = ctr[2] + (bz - ctr[2]) * 1.32
                # Inner ends angled hard down (-5.5mm at |x| < 0.022), peaked arch (+2.4mm at |x| ~ 0.040), lower slightly onto lids
                inner_drop = -0.0058 * _smooth(0.036, 0.014, bax)
                peak_arch = 0.0024 * np.exp(-0.5 * ((bax - 0.041) / 0.010) ** 2)
                bz_new = bz_new + inner_drop + peak_arch - 0.0018
                # Heavy overhanging ridge standing forward ahead of eye in profile P1 (-4.2mm Y)
                by_new = by - 0.0042
                Q[m_b, 1] = by_new
                Q[m_b, 2] = bz_new

        # --- (f) EARS: shorter (0.72x Z), rounder/wider (1.18x Y), tilted back 15 deg, raised to brow..nose_base ---
        if is_ear.any():
            ang = math.radians(15.0)  # tilt top back (+Y), bottom forward (-Y) to match P1 ~14 deg
            ca, sa = math.cos(ang), math.sin(ang)
            for side_s, ctr in ear_ctrs.items():
                m_e = is_ear & ((P[:, 0] < 0) if side_s < 0 else (P[:, 0] >= 0))
                if not m_e.any():
                    continue
                rel = Q[m_e] - ctr[None, :]
                # Scale shorter in Z (matches P1 ear height), rounder in Y (matches P1 ear width), fleshy in X
                rx = rel[:, 0] * 1.05
                ry = rel[:, 1] * 1.18
                rz = rel[:, 2] * 0.78
                # Rotate around X-axis so top (+Z) tilts back (+Y)
                ry_r = ry * ca + rz * sa
                rz_r = -ry * sa + rz * ca
                # Raise +3.8mm in Z so ear sits between brow row and nose base (F1/P1)
                Q[m_e, 0] = ctr[0] + rx
                Q[m_e, 1] = ctr[1] + ry_r
                Q[m_e, 2] = ctr[2] + rz_r + 0.0038

        # Fill out upper cheek directly below the shortened ear so front silhouette stays locked to F1
        sub_ear_cheek = (
            sk
            * _smooth(0.056, 0.078, ax)
            * np.exp(-0.5 * ((z - (-0.046)) / 0.012) ** 2)
            * _smooth(-0.025, 0.015, y)
            * (1.0 - _smooth(0.065, 0.095, y))
        )
        Q[:, 0] += 0.0042 * sx_sign * sub_ear_cheek

        # --- (g) HAIR: raised clay mass off temples, rolled under at nape, staying locked to P1 back outline ---
        if is_hair.any():
            hx = Q[is_hair, 0]
            hy = Q[is_hair, 1]
            hz = Q[is_hair, 2]
            hax = np.abs(hx)
            hsx = np.where(hx >= 0.0, 1.0, -1.0)
            # Raised thickness off temples (+2.0mm outward in |x|)
            temple_w = _smooth(0.055, 0.082, hax) * _smooth(0.105, 0.015, hy) * _smooth(-0.045, 0.015, hz)
            # Subtle fullness behind the ear without overshooting P1's back silhouette
            behind_ear_w = _smooth(0.068, 0.115, hy) * _smooth(-0.068, -0.015, hz) * (1.0 - _smooth(0.032, 0.058, hz))
            # Rolled-under nape lip at bottom of back hair (z < -0.046)
            nape_roll_h = _smooth(0.075, 0.118, hy) * _smooth(-0.040, -0.062, hz)
            # Eliminate notch above ear: pull lower-side hair gently down toward ear top
            above_ear_notch = _smooth(0.065, 0.088, hax) * np.exp(-0.5 * ((hy - 0.068) / 0.025) ** 2) * _smooth(-0.010, -0.035, hz)
            Q[is_hair, 0] = hx + hsx * (0.0020 * temple_w + 0.0018 * behind_ear_w)
            Q[is_hair, 1] = hy + 0.0006 * behind_ear_w - 0.0048 * nape_roll_h
            Q[is_hair, 2] = hz - 0.0045 * above_ear_notch

        return Q

    V_new = _sculpt_pts(V)

    # BROKEN #2 FIX: Gentle Laplacian smoothing on preauricular cheek strip ahead of ear (erases curved cheek line & ripples)
    # + gentle smoothing on hair interior to remove faceted horizontal banding
    adj = _build_adj(n_v, H["polys"])
    preaur_w = (
        is_skin.astype(np.float64)
        * _smooth(0.056, 0.074, np.abs(V_new[:, 0]))
        * _smooth(-0.005, 0.020, V_new[:, 1])
        * (1.0 - _smooth(0.058, 0.076, V_new[:, 1]))
        * _smooth(-0.082, -0.060, V_new[:, 2])
        * (1.0 - _smooth(0.010, 0.028, V_new[:, 2]))
    )
    V_new = _laplacian_smooth(V_new, adj, preaur_w, iters=18, lam=0.45)

    H["verts"] = V_new
    for k in list(H["shapes"].keys()):
        H["shapes"][k] = _sculpt_pts(V + H["shapes"][k]) - _sculpt_pts(V)

    # Lip backface guard (keeps 0 px skin backface on both film and rough at LP u0.51 and u0.6):
    # During mouthUpperUpLeft/Right, lift the inner upper-lip wall (behind the outer vermilion) up and back
    # so the upper lip underside never turns to face the front or player camera. Zero change to rest pose.
    inner_up_lip_w = (
        is_skin.astype(np.float64)
        * (1.0 - _smooth(0.028, 0.036, np.abs(V_new[:, 0])))
        * _smooth(-0.0318, -0.0268, V_new[:, 1])
        * (1.0 - _smooth(-0.010, -0.004, V_new[:, 1]))
        * _smooth(-0.084, -0.076, V_new[:, 2])
        * (1.0 - _smooth(-0.062, -0.054, V_new[:, 2]))
    )
    for k, dz_l, dy_l in (
        ("mouthUpperUpLeft", 0.0115, 0.002),
        ("mouthUpperUpRight", 0.0115, 0.002),
    ):
        if k in H["shapes"]:
            side_w = _smooth(-0.006, 0.004, V_new[:, 0]) if k.endswith("Left") else _smooth(-0.006, 0.004, -V_new[:, 0])
            w_lip = inner_up_lip_w * np.maximum(side_w, 0.5)
            H["shapes"][k][:, 2] += dz_l * w_lip
            H["shapes"][k][:, 1] += dy_l * w_lip

    if "rest0" in H:
        V0 = H["rest0"].copy()
        V0_new = _sculpt_pts(V0)
        V0_new = _laplacian_smooth(V0_new, adj, preaur_w, iters=18, lam=0.45)
        H["rest0"] = V0_new
        if "shapes0" in H:
            for k in list(H["shapes0"].keys()):
                H["shapes0"][k] = _sculpt_pts(V0 + H["shapes0"][k]) - _sculpt_pts(V0)
            for k, dz_l, dy_l in (
                ("mouthUpperUpLeft", 0.0115, 0.002),
                ("mouthUpperUpRight", 0.0115, 0.002),
            ):
                if k in H["shapes0"]:
                    side_w = _smooth(-0.006, 0.004, V0_new[:, 0]) if k.endswith("Left") else _smooth(-0.006, 0.004, -V0_new[:, 0])
                    w_lip = inner_up_lip_w * np.maximum(side_w, 0.5)
                    H["shapes0"][k][:, 2] += dz_l * w_lip
                    H["shapes0"][k][:, 1] += dy_l * w_lip
    if "speech_sets" in H:
        for sn, ss in H["speech_sets"].items():
            for k in list(ss.keys()):
                ss[k] = _sculpt_pts(V + ss[k]) - _sculpt_pts(V)

    print("[retarget] Pass 18 Step 3 feature sculpt (a-h) + preauricular smoothing applied across all 68 shapes")


