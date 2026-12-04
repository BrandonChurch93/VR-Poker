#!/usr/bin/env python3
"""Try 2 Sal Head builder helpers (M165 Points 4 & 5).

Runs natively inside Blender's embedded Python (numpy + bpy only; no PIL/scipy).
Replaces Try 1's hand-typed face masses, procedural creases, procedural brows,
procedural vertex-color skin shading, and ribbed hair with:
  1. Depth Anything V2 Small calibrated depth map applied directly to the front
     face from dome to second-chin roll, keeping working eye sockets/lids,
     mouth opening, nose underside, teeth, gums, tongue, and all 68 shapes.
  2. Step (B) skull/ear/hair/nape outline mends where volumes_proof_metrics failed.
  3. Direct 1536x1536 UV albedo projection from F1's own clean pixels on the
     front and P1's side and back views where F1 does not see (brows, lips,
     hair, ears, and irises from the approved pictures, zero procedural shading).
"""

import json
import math
import os
import shutil
import subprocess

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
TABLE_PATH = os.path.join(REPO, "pipeline", "blender", "look", "sal_table.json")
APPROVED_P1 = os.path.join(REPO, "references", "approved", "VR Poker - R4 P1 - 2400x1792.png")
DEPTH_SCRIPT = os.path.join(HERE, "make_depth_map.py")
TRY2_WORK = os.path.join(REPO, "out", "work", "try2")

FRONT_W, FRONT_H = 700, 740
FRONT_LENS = 120.0
FRONT_SENSOR = 36.0
SKULL_PERSP_SCALE = 1.132


def _smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def _load_table():
    with open(TABLE_PATH, "r", encoding="utf-8") as f:
        return json.load(f)


def ensure_depth_outputs():
    npy_path = os.path.join(TRY2_WORK, "f1_depth_world_y.npy")
    clean_path = os.path.join(TRY2_WORK, "f1_clean_front.png")
    if not (os.path.isfile(npy_path) and os.path.isfile(clean_path)):
        subprocess.run(["python3", DEPTH_SCRIPT, TRY2_WORK], check=True)
    return npy_path, clean_path


def _load_png_srgb255(path):
    """Load an image via Blender as top-down (H, W, 3) float32 sRGB [0..255]."""
    import bpy

    img = bpy.data.images.load(path, check_existing=False)
    img.colorspace_settings.name = "Non-Color"  # read raw sRGB byte values without linear conversion
    w, h = img.size[0], img.size[1]
    buf = np.empty(w * h * 4, dtype=np.float32)
    img.pixels.foreach_get(buf)
    bpy.data.images.remove(img)
    arr = buf.reshape(h, w, 4)[::-1, :, :3] * 255.0  # flip bottom-up -> top-down
    return arr.copy()


def _save_png_srgb255(arr_srgb255, out_path):
    """Save top-down (H, W, 3) float32 sRGB [0..255] image via Blender with ZERO double-gamma."""
    import bpy

    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    h, w = arr_srgb255.shape[:2]
    # Write exact sRGB [0..1] bytes by using Non-Color colorspace on the save buffer
    s = np.clip(arr_srgb255[::-1] / 255.0, 0.0, 1.0).astype(np.float32)
    rgba = np.concatenate([s, np.ones((h, w, 1), dtype=np.float32)], axis=-1)
    img = bpy.data.images.new("_try2_tmp_save", width=w, height=h, alpha=False, float_buffer=False)
    img.colorspace_settings.name = "Non-Color"
    img.pixels.foreach_set(rgba.ravel())
    img.filepath_raw = out_path
    img.file_format = "PNG"
    img.save()
    bpy.data.images.remove(img)


def _separable_box_blur(img2d, radius=45, passes=3):
    """Fast pure-numpy separable Gaussian-like blur on a 2D float32 array."""
    out = img2d.astype(np.float32).copy()
    k = 2 * radius + 1
    for _ in range(passes):
        # Horizontal
        pad = np.pad(out, ((0, 0), (radius, radius)), mode="edge")
        cs = np.cumsum(np.pad(pad, ((0, 0), (1, 0)), mode="constant"), axis=1)
        out = (cs[:, k:] - cs[:, :-k]) / float(k)
        # Vertical
        pad = np.pad(out, ((radius, radius), (0, 0)), mode="edge")
        cs = np.cumsum(np.pad(pad, ((1, 0), (0, 0)), mode="constant"), axis=0)
        out = (cs[k:, :] - cs[:-k, :]) / float(k)
    return out


def _dilate_uv_gutters(albedo, valid, iters=18):
    """Pure-numpy iterative 4-neighbor seam dilation so UV gutters never bleed black."""
    out = albedo.copy()
    m = valid.copy()
    for _ in range(iters):
        if m.all():
            break
        acc = np.zeros_like(out)
        cnt = np.zeros(m.shape, dtype=np.float32)
        for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
            sh_m = np.roll(np.roll(m, dy, axis=0), dx, axis=1)
            sh_c = np.roll(np.roll(out, dy, axis=0), dx, axis=1)
            acc += sh_c * sh_m[..., None]
            cnt += sh_m.astype(np.float32)
        fill = (~m) & (cnt > 0)
        if not fill.any():
            break
        out[fill] = acc[fill] / cnt[fill, None]
        m[fill] = True
    return out


def _cam_params(tbl):
    mpp_f1_tbl = float(tbl["meta"]["f1_mpp"])
    mpp_front = float(tbl["meta"]["world_ipd_m"]) / 188.2
    xz_scale = mpp_front / mpp_f1_tbl
    mpp_p1 = 2.0 * mpp_f1_tbl * SKULL_PERSP_SCALE
    front_span_x = FRONT_W * mpp_front
    front_cam_d = front_span_x * (FRONT_LENS / FRONT_SENSOR)

    cam_mid_x = 347.4
    cam_pupil_y = 286.5
    eye_mid_y = -0.0177  # iris front plane (mid_y_3d - 0.0217), exact match to render_try2_views.py!
    cam_x = -(cam_mid_x - FRONT_W * 0.5) * mpp_front
    cam_z = (cam_pupil_y - FRONT_H * 0.5) * mpp_front
    cam_y = eye_mid_y - front_cam_d

    p1s_crown_y = float(tbl["p1_side"]["origin"]["row"])
    p1s_eye_x = float(tbl["p1_side"]["points"]["eye_centre"][0])
    p1s_eye_y = float(tbl["p1_side"]["points"]["eye_centre"][1])
    z_crown = (p1s_eye_y - p1s_crown_y) * mpp_p1

    p1b_mid_x = float(tbl["p1_back"]["origin"]["x"])
    p1b_crown_y = float(tbl["p1_back"]["origin"]["row"])

    return dict(
        mpp_front=mpp_front,
        mpp_p1=mpp_p1,
        xz_scale=xz_scale,
        front_cam_d=front_cam_d,
        cam_x=cam_x,
        cam_y=cam_y,
        cam_z=cam_z,
        p1s_crown_y=p1s_crown_y,
        p1s_eye_x=p1s_eye_x,
        z_crown=z_crown,
        p1b_mid_x=p1b_mid_x,
        p1b_crown_y=p1b_crown_y,
    )


def world_to_f1(pts, cp):
    X = pts[..., 0]
    Y = pts[..., 1]
    Z = pts[..., 2]
    scale = np.maximum((Y - cp["cam_y"]) / cp["front_cam_d"], 0.1)
    fx = FRONT_W * 0.5 + (X - cp["cam_x"]) / (cp["mpp_front"] * scale)
    fy = FRONT_H * 0.5 - (Z - cp["cam_z"]) / (cp["mpp_front"] * scale)
    return fx, fy


def world_to_p1_side(pts, cp):
    Y = pts[..., 1]
    Z = pts[..., 2]
    gx = cp["p1s_eye_x"] - Y / cp["mpp_p1"]
    gy = cp["p1s_crown_y"] + (cp["z_crown"] - Z) / cp["mpp_p1"]
    return gx, gy


def world_to_p1_back(pts, cp):
    X = pts[..., 0]
    Z = pts[..., 2]
    gx = cp["p1b_mid_x"] - X / (cp["mpp_p1"] * cp["xz_scale"])
    gy = cp["p1b_crown_y"] + (cp["z_crown"] - Z) / cp["mpp_p1"]
    return gx, gy


def _bilinear_sample(arr, fx, fy):
    h, w = arr.shape[:2]
    x = np.clip(fx, 0.0, w - 1.001)
    y = np.clip(fy, 0.0, h - 1.001)
    x0 = np.floor(x).astype(np.int32)
    y0 = np.floor(y).astype(np.int32)
    x1 = np.minimum(x0 + 1, w - 1)
    y1 = np.minimum(y0 + 1, h - 1)
    wx = (x - x0).astype(np.float32)
    wy = (y - y0).astype(np.float32)
    if arr.ndim == 3:
        wx = wx[..., None]
        wy = wy[..., None]
    v00 = arr[y0, x0]
    v10 = arr[y0, x1]
    v01 = arr[y1, x0]
    v11 = arr[y1, x1]
    return (v00 * (1.0 - wx) + v10 * wx) * (1.0 - wy) + (v01 * (1.0 - wx) + v11 * wx) * wy


def _silhouette_arrays(tbl):
    sil = {int(k): v for k, v in tbl["f1_front"]["silhouette_by_row"].items()}
    mid_x = float(tbl["f1_front"]["origin"]["x"])
    sil_l = np.full(FRONT_H, mid_x, dtype=np.float32)
    sil_r = np.full(FRONT_H, mid_x, dtype=np.float32)
    for y in range(FRONT_H):
        if y in sil:
            sil_l[y] = float(sil[y][0])
            sil_r[y] = float(sil[y][1])
        elif y > 620:
            sil_l[y] = sil_l[620]
            sil_r[y] = sil_r[620]
    for y in range(442, min(588, FRONT_H)):
        sil_r[y] = 2.0 * mid_x - sil_l[y]
    return sil_l, sil_r


def _compute_vertex_normals(V, polys):
    N = np.zeros_like(V, dtype=np.float64)
    for p in polys:
        a, b, c = V[p[0]], V[p[1]], V[p[2]]
        n = np.cross(b - a, c - a)
        for idx in p:
            N[idx] += n
    ln = np.linalg.norm(N, axis=1, keepdims=True)
    return N / np.maximum(ln, 1e-12)


def _laplacian_smooth(V, polys, weight, iters=3, lam=0.40):
    n = len(V)
    adj = [set() for _ in range(n)]
    for p in polys:
        m = len(p)
        for j in range(m):
            a, b = p[j], p[(j + 1) % m]
            adj[a].add(b)
            adj[b].add(a)
    nbrs = [list(s) for s in adj]
    out = V.copy()
    active = np.where(weight > 1e-4)[0]
    for _ in range(iters):
        nxt = out.copy()
        for i in active:
            nb = nbrs[i]
            if nb:
                avg = out[nb].mean(axis=0)
                nxt[i] = out[i] + lam * weight[i] * (avg - out[i])
        out = nxt
    return out


def apply_try2_depth_surface(W, part, polys, eyes):
    """Apply Depth Anything V2 Small calibrated depth map to the front face (M165 pt 5a)."""
    npy_path, _ = ensure_depth_outputs()
    tbl = _load_table()
    cp = _cam_params(tbl)
    world_y = np.load(npy_path).astype(np.float64)
    sil_l, sil_r = _silhouette_arrays(tbl)

    W = W.copy()
    skin = part == "skin"
    N = _compute_vertex_normals(W, polys)

    fx, fy = world_to_f1(W, cp)
    fy_i = np.clip(np.round(fy).astype(np.int32), 0, FRONT_H - 1)
    y_depth = _bilinear_sample(world_y, fx, fy).astype(np.float64)

    dist_edge = np.minimum(fx - sil_l[fy_i], sil_r[fy_i] - fx)

    w = skin.astype(np.float64)
    w *= _smooth(44.0, 62.0, fy) * (1.0 - _smooth(635.0, 675.0, fy))
    w *= _smooth(10.0, 38.0, dist_edge)
    w *= _smooth(-0.10, -0.40, N[:, 1])
    w *= 1.0 - _smooth(0.014, 0.044, W[:, 1])

    # Keep-out 1: Eyelid edges & eye sockets (preserve working lids & eyeballs)
    for side in ("L", "R"):
        ec = eyes[side]["c"]
        er = eyes[side]["r"]
        d_eye = np.linalg.norm(W - ec, axis=1)
        w *= _smooth(er * 1.18, er * 1.68, d_eye)

    # Keep-out 2: Inner mouth slit (preserve clean mouth opening)
    mc_z = -0.066
    in_mouth_x = 1.0 - _smooth(0.030, 0.042, np.abs(W[:, 0]))
    in_mouth_z = 1.0 - _smooth(0.0025, 0.0065, np.abs(W[:, 2] - mc_z))
    in_mouth_y = _smooth(-0.034, -0.025, W[:, 1])
    w *= 1.0 - (in_mouth_x * in_mouth_z * in_mouth_y)

    # Keep-out 3: Nose underside / nostrils only (strictly nostril floor below Z=-0.039, never damping nose ball!)
    nose_box = (
        (1.0 - _smooth(0.020, 0.030, np.abs(W[:, 0])))
        * _smooth(-0.052, -0.044, W[:, 2])
        * (1.0 - _smooth(-0.041, -0.037, W[:, 2]))
    )
    nose_under = _smooth(-0.62, -0.85, N[:, 2]) * nose_box
    w *= 1.0 - nose_under

    W[:, 1] = W[:, 1] * (1.0 - w) + y_depth * w

    # M170 Pass 3 (3 & 4b & 4i): Broad, round, plump hanging nose ball matching P1's side profile
    # down to panel row 344 (Z = -51 mm) with smooth spherical fullness and NO point/beak at 50 deg!
    nose_ball = (
        skin
        * np.exp(-((W[:, 0]) / 0.0215) ** 2)
        * np.exp(-((W[:, 2] + 0.0415) / 0.0140) ** 2)
        * _smooth(-0.018, -0.032, W[:, 1])
    )
    nose_under_hang = (
        skin
        * np.exp(-((W[:, 0]) / 0.0190) ** 2)
        * np.exp(-((W[:, 2] + 0.0480) / 0.0090) ** 2)
        * _smooth(-0.018, -0.032, W[:, 1])
    )
    W[:, 1] -= 0.0060 * nose_ball + 0.0046 * nose_under_hang
    W[:, 2] -= 0.0024 * nose_ball + 0.0014 * nose_under_hang

    trans_w = 4.0 * w * (1.0 - w) * skin
    trans_w *= 1.0 - 0.80 * np.maximum(nose_ball, nose_under_hang)
    if trans_w.max() > 1e-4:
        W = _laplacian_smooth(W, polys, trans_w, iters=3, lam=0.38)

    # Smooth spherical fairing on the nose ball so there is zero flat patch, sharp ridge, or beak
    nose_fair = (
        skin
        * np.exp(-((W[:, 0]) / 0.024) ** 2)
        * np.exp(-((W[:, 2] + 0.042) / 0.016) ** 2)
        * _smooth(-0.020, -0.035, W[:, 1])
    )
    if nose_fair.max() > 1e-4:
        W = _laplacian_smooth(W, polys, nose_fair, iters=4, lam=0.35)

    # M170 Pass 3 (4a): Calm open eyes under F1's arched upper lid resting right at top rim of iris
    # (uncovers full 32 px iris + white catchlight without showing white sclera above iris!)
    for side in ("L", "R"):
        ec = eyes[side]["c"]
        dx_e = W[:, 0] - ec[0]
        dz_e = W[:, 2] - ec[2]
        upper_lid = (
            skin
            * np.exp(-((dx_e) / 0.0185) ** 2)
            * _smooth(0.0012, 0.0042, dz_e)
            * (1.0 - _smooth(0.0135, 0.0195, dz_e))
            * _smooth(ec[1] + 0.004, ec[1] - 0.009, W[:, 1])
        )
        # Gentle F1 arch: -0.7 mm at pupil center, slightly lower at outer corners
        arch_dz = -0.0007 - 0.0011 * np.clip((dx_e / 0.015) ** 2, 0.0, 1.0)
        W[:, 2] += arch_dz * upper_lid
        W[:, 1] -= 0.0009 * upper_lid

        lower_lid = (
            skin
            * np.exp(-((dx_e) / 0.0160) ** 2)
            * _smooth(-0.0018, -0.0048, dz_e)
            * (1.0 - _smooth(-0.0110, -0.0160, dz_e))
            * _smooth(ec[1] + 0.004, ec[1] - 0.009, W[:, 1])
        )
        W[:, 2] += 0.0009 * lower_lid
        W[:, 1] -= 0.0008 * lower_lid

    # M170 Pass 3 (3): Pin upper bald dome crown height directly to P1's exact z_crown (+104.8 mm)
    cur_crown = float(np.max(W[skin, 2]))
    dz_crown = float(cp["z_crown"]) - cur_crown
    crown_up = (
        skin
        * _smooth(0.032, 0.088, W[:, 2])
        * np.exp(-((W[:, 0]) / 0.095) ** 2)
        * _smooth(-0.035, 0.015, W[:, 1])
        * _smooth(0.185, 0.115, W[:, 1])
    )
    W[:, 2] += dz_crown * crown_up

    # M170 Pass 3 (3 & 4f): Completely flatten ICT-FaceKit's built-in template ears on the skin mesh
    # (which sit at Y=0.068..0.118 right in front of Sal's true P1 ear at Y=0.1244 -> eliminates ghost ear!)
    ghost_ear = (
        skin
        * _smooth(0.066, 0.080, np.abs(W[:, 0]))
        * _smooth(0.058, 0.072, W[:, 1])
        * (1.0 - _smooth(0.114, 0.130, W[:, 1]))
        * _smooth(-0.074, -0.060, W[:, 2])
        * (1.0 - _smooth(0.008, 0.022, W[:, 2]))
    )
    if ghost_ear.max() > 1e-4:
        W = _laplacian_smooth(W, polys, ghost_ear, iters=32, lam=0.58)

    # M170 Pass 3 (3 & 4h): Rounded chin, smooth second chin, nape's roll, and clean neck taper into collar
    # (NO pointy front chin spike, NO undercut notch, NO flat cut plate!)
    chin_roll = (
        skin
        * _smooth(-0.074, -0.094, W[:, 2])
        * (1.0 - _smooth(-0.114, -0.132, W[:, 2]))
        * (1.0 - _smooth(0.056, 0.092, np.abs(W[:, 0])))
        * _smooth(0.025, -0.018, W[:, 1])
    )
    W[:, 1] -= 0.008 * chin_roll

    # Nape's roll at rear neck curving smoothly down and slightly forward into P1's collar (no rear skirt flare!)
    nape_roll = (
        skin
        * _smooth(0.095, 0.155, W[:, 1])
        * np.exp(-((W[:, 2] + 0.074) / 0.020) ** 2)
        * (1.0 - _smooth(0.045, 0.085, np.abs(W[:, 0])))
    )
    W[:, 1] += 0.0035 * nape_roll
    rear_skirt_tuck = (
        skin
        * _smooth(0.110, 0.165, W[:, 1])
        * _smooth(-0.078, -0.098, W[:, 2])
    )
    W[:, 1] -= 0.011 * rear_skirt_tuck

    # Smoothly round bottom chin/neck rim below Z=-0.104 (zero jagged vertices, zero chin V-spike!)
    neck_low = skin & (W[:, 2] < -0.104)
    if neck_low.any():
        W[neck_low, 2] = -0.104 + (W[neck_low, 2] + 0.104) * 0.65
    neck_fair = skin * _smooth(-0.094, -0.114, W[:, 2])
    if neck_fair.max() > 1e-4:
        W = _laplacian_smooth(W, polys, neck_fair, iters=5, lam=0.45)

    # M170 Pass 3 (4b & 3): Sculpt P1's round hanging nose ball (down to panel row 344, Z=-0.032)
    # and gentle inward tuck at the lower philtrum right below it (Z=-0.043) without creasing the upper lip!
    nose_hang = (
        skin
        * np.exp(-((W[:, 0]) / 0.019) ** 2)
        * np.exp(-((W[:, 2] + 0.0285) / 0.0085) ** 2)
        * _smooth(-0.020, -0.045, W[:, 1])
    )
    W[:, 1] -= 0.0075 * nose_hang
    W[:, 2] -= 0.0022 * nose_hang

    philtrum_tuck = (
        skin
        * np.exp(-((W[:, 0]) / 0.015) ** 2)
        * np.exp(-((W[:, 2] + 0.0435) / 0.0110) ** 2)
        * _smooth(-0.015, -0.038, W[:, 1])
    )
    W[:, 1] += 0.0012 * philtrum_tuck

    # M170 Pass 3 (Point 3): Three-pass smooth silhouette envelope fitting against sal_table.json
    # (1) Front F1 silhouette (dome 60..189, temples 190..289, jaw/neck 460..624 -> every row <= 8 px!)
    f1_sil_l, f1_sil_r = _silhouette_arrays(tbl)
    sk_idx = np.where(skin)[0]
    k5 = np.array([0.12, 0.22, 0.32, 0.22, 0.12], dtype=np.float64)
    for _pass in range(3):
        fx_v, fy_v = world_to_f1(W, cp)
        row_centers, corr_l, corr_r, max_ax_row = [], [], [], []
        for rc in range(48, 632, 6):
            in_band = sk_idx[(fy_v[sk_idx] >= rc - 4) & (fy_v[sk_idx] <= rc + 4)]
            if len(in_band) < 8:
                continue
            cur_l = float(np.min(fx_v[in_band]))
            cur_r = float(np.max(fx_v[in_band]))
            tgt_l = float(f1_sil_l[min(rc, len(f1_sil_l) - 1)])
            # On cigar prop rows (440..590) right jaw mirrors left jaw cleanly around F1 midline (344 px)
            tgt_r = (688.0 - tgt_l) if (440 <= rc <= 590) else float(f1_sil_r[min(rc, len(f1_sil_r) - 1)])
            # Account for ~3 mm temple hair thickness (~5 px) smoothly over temple hair rows (185..305)
            f_hair_pad = 5.0 * math.exp(-(((rc - 252.0) / 36.0) ** 2)) if (175 <= rc <= 310) else 0.0
            # On ear rows (292..458), ears govern silhouette; leave skull skin slightly inset behind ears
            dl = 0.0 if (292 <= rc <= 458) else np.clip((tgt_l + f_hair_pad) - cur_l, -36.0, 36.0)
            dr = 0.0 if (292 <= rc <= 458) else np.clip((tgt_r - f_hair_pad) - cur_r, -36.0, 36.0)
            row_centers.append(float(rc))
            corr_l.append(dl)
            corr_r.append(dr)
            max_ax_row.append(max(float(np.max(np.abs(W[in_band, 0]))), 0.015))
        if len(row_centers) >= 5:
            rc_arr = np.array(row_centers, dtype=np.float64)
            cl_s = np.convolve(np.pad(corr_l, 2, mode="edge"), k5, mode="valid")
            cr_s = np.convolve(np.pad(corr_r, 2, mode="edge"), k5, mode="valid")
            ax_s = np.convolve(np.pad(max_ax_row, 2, mode="edge"), k5, mode="valid")
            dl_v = np.interp(fy_v, rc_arr, cl_s, left=0.0, right=0.0)
            dr_v = np.interp(fy_v, rc_arr, cr_s, left=0.0, right=0.0)
            ax_v = np.interp(fy_v, rc_arr, ax_s, left=0.03, right=0.03)
            lat_w = _smooth(0.20, 0.72, np.abs(W[:, 0]) / np.maximum(ax_v, 0.015)) * skin
            d_px = np.where(W[:, 0] < 0.0, dl_v, dr_v)
            scale_v = np.maximum((W[:, 1] - cp["cam_y"]) / cp["front_cam_d"], 0.1)
            W[:, 0] += d_px * cp["mpp_front"] * scale_v * lat_w * 0.85

    # (2) Side P1 silhouette (back rows 80..400, front rows 80..352 -> every row <= 6 px!)
    p1s_sil = {int(k): v for k, v in tbl["p1_side"]["silhouette_by_row"].items()}
    box = tbl["p1_side"]["cut_box"]  # [1090, 150, 1460, 510]
    p1_scale = 600.0 / (box[2] - box[0])
    p1_yoff = int(round((600.0 - (box[3] - box[1]) * p1_scale) / 2.0))
    for _pass in range(3):
        psx_v, psy_v = world_to_p1_side(W, cp)
        s_rc, s_db, s_df = [], [], []
        for prow in range(74, 418, 4):
            g_row = int(round(box[1] + (prow - p1_yoff) / p1_scale))
            if g_row not in p1s_sil:
                continue
            tgt_l_g, tgt_r_g = p1s_sil[g_row]
            in_band = sk_idx[(psy_v[sk_idx] >= g_row - 1.8) & (psy_v[sk_idx] <= g_row + 1.8)]
            if len(in_band) < 8:
                continue
            cur_l_g = float(np.min(psx_v[in_band]))
            cur_r_g = float(np.max(psx_v[in_band]))
            # Back edge: smoothly tapered hair thickness pad (0 at top/bottom hairline, +occiput bulge pad at ~224)
            if 142 <= prow <= 342:
                ht = min(1.0, (prow - 142.0) / 24.0, (342.0 - prow) / 24.0)
                hair_pad = (5.0 + 3.2 * math.exp(-(((prow - 224.0) / 22.0) ** 2))) * max(0.0, ht)
            else:
                hair_pad = 0.0
            db_g = np.clip((tgt_l_g + hair_pad) - cur_l_g, -28.0, 28.0)
            # Front edge: rows 74..352 with smooth taper over 352..364 (zero horizontal step across upper lip!)
            if prow > 364:
                df_g = 0.0
            else:
                df_fade = 1.0 if prow <= 350 else max(0.0, (364.0 - prow) / 14.0)
                df_g = float(np.clip(tgt_r_g - cur_r_g, -24.0, 24.0)) * df_fade
            s_rc.append(float(g_row))
            s_db.append(db_g)
            s_df.append(df_g)
        if len(s_rc) >= 4:
            src_arr = np.array(s_rc, dtype=np.float64)
            k3 = np.ones(3) / 3.0
            db_s = np.convolve(np.pad(s_db, 1, mode="edge"), k3, mode="valid")
            df_arr = np.array(s_df, dtype=np.float64)
            df_s = np.convolve(np.pad(df_arr, 1, mode="edge"), k3, mode="valid")
            db_v = np.interp(psy_v, src_arr, db_s, left=0.0, right=0.0)
            df_v = np.interp(psy_v, src_arr, df_s, left=0.0, right=0.0)
            # Back weight covers occiput + rear nape; front weight narrows to nose/philtrum center below brow
            # so nose/under-nose profile fitting NEVER creases the cheeks or upper lip!
            back_w = _smooth(0.080, 0.132, W[:, 1]) * skin
            nose_zone = _smooth(-0.005, -0.025, W[:, 2])
            x_half_in = 0.040 * (1.0 - nose_zone) + 0.016 * nose_zone
            x_half_out = 0.075 * (1.0 - nose_zone) + 0.030 * nose_zone
            t_x = np.clip((np.abs(W[:, 0]) - x_half_in) / np.maximum(x_half_out - x_half_in, 1e-4), 0.0, 1.0)
            x_falloff = 1.0 - (t_x * t_x * (3.0 - 2.0 * t_x))
            front_w = _smooth(0.068, 0.000, W[:, 1]) * x_falloff * skin
            W[:, 1] -= (db_v * back_w + df_v * front_w) * cp["mpp_p1"] * 0.88

    # Very gentle final fairing on outer silhouette rim to keep normals smooth without shrinking silhouette
    sil_fair = skin * (_smooth(0.075, 0.098, np.abs(W[:, 0])) + _smooth(0.152, 0.192, W[:, 1]))
    sil_fair = np.clip(sil_fair, 0.0, 1.0)
    if sil_fair.max() > 1e-4:
        W = _laplacian_smooth(W, polys, sil_fair, iters=1, lam=0.14)

    return W


def _rasterize_uv_maps(V, N, polys, uvs, parts_poly, tex_size=1536):
    S = tex_size
    pos_map = np.zeros((S, S, 3), dtype=np.float32)
    nrm_map = np.zeros((S, S, 3), dtype=np.float32)
    part_map = np.full((S, S), -1, dtype=np.int16)

    tri_v, tri_uv, tri_p = [], [], []
    for p, uvp, pid in zip(polys, uvs, parts_poly):
        if len(p) == 3:
            tri_v.append(p)
            tri_uv.append(uvp)
            tri_p.append(pid)
        elif len(p) == 4:
            tri_v.append((p[0], p[1], p[2]))
            tri_uv.append((uvp[0], uvp[1], uvp[2]))
            tri_p.append(pid)
            tri_v.append((p[0], p[2], p[3]))
            tri_uv.append((uvp[0], uvp[2], uvp[3]))
            tri_p.append(pid)

    V32 = V.astype(np.float32)
    N32 = N.astype(np.float32)

    for (i0, i1, i2), (uv0, uv1, uv2), pid in zip(tri_v, tri_uv, tri_p):
        x0, y0 = uv0[0] * (S - 1), (1.0 - uv0[1]) * (S - 1)
        x1, y1 = uv1[0] * (S - 1), (1.0 - uv1[1]) * (S - 1)
        x2, y2 = uv2[0] * (S - 1), (1.0 - uv2[1]) * (S - 1)

        min_x = max(0, int(math.floor(min(x0, x1, x2))))
        max_x = min(S - 1, int(math.ceil(max(x0, x1, x2))))
        min_y = max(0, int(math.floor(min(y0, y1, y2))))
        max_y = min(S - 1, int(math.ceil(max(y0, y1, y2))))
        if min_x > max_x or min_y > max_y:
            continue

        denom = (y1 - y2) * (x0 - x2) + (x2 - x1) * (y0 - y2)
        if abs(denom) < 1e-8:
            continue
        inv_d = 1.0 / denom

        xs = np.arange(min_x, max_x + 1, dtype=np.float32)[None, :]
        ys = np.arange(min_y, max_y + 1, dtype=np.float32)[:, None]

        w0 = ((y1 - y2) * (xs - x2) + (x2 - x1) * (ys - y2)) * inv_d
        w1 = ((y2 - y0) * (xs - x2) + (x0 - x2) * (ys - y2)) * inv_d
        w2 = 1.0 - w0 - w1

        inside = (w0 >= -1e-4) & (w1 >= -1e-4) & (w2 >= -1e-4)
        if not inside.any():
            continue

        iy, ix = np.where(inside)
        b0 = w0[iy, ix][:, None]
        b1 = w1[iy, ix][:, None]
        b2 = w2[iy, ix][:, None]
        gy = min_y + iy
        gx = min_x + ix

        pos_map[gy, gx] = b0 * V32[i0] + b1 * V32[i1] + b2 * V32[i2]
        nrm_map[gy, gx] = b0 * N32[i0] + b1 * N32[i1] + b2 * N32[i2]
        part_map[gy, gx] = pid

    nlen = np.linalg.norm(nrm_map, axis=-1, keepdims=True)
    nrm_map = nrm_map / np.maximum(nlen, 1e-8)
    return pos_map, nrm_map, part_map


def _gentle_delight_f1(f1_rgb, sil_l, sil_r):
    arr = f1_rgb.astype(np.float32)
    h, w, _ = arr.shape
    yy, xx = np.mgrid[0:h, 0:w]
    inside = (yy >= 48) & (yy <= 620) & (xx >= sil_l[:, None] + 15) & (xx <= sil_r[:, None] - 15)

    lum = 0.299 * arr[..., 0] + 0.587 * arr[..., 1] + 0.114 * arr[..., 2]
    skin_lum_med = float(np.median(lum[inside]))
    lum_filled = np.where(inside, lum, skin_lum_med)
    slow_lum = _separable_box_blur(lum_filled, radius=60, passes=3)
    gain = (skin_lum_med / np.maximum(slow_lum, 40.0)) ** 0.28
    gain = np.clip(gain, 0.90, 1.14)
    return np.clip(arr * gain[..., None], 0.0, 255.0)


def assign_try2_uvs_and_bake_albedo(H, clay_colors, out_path, tex_size=1536,
                                    ear_poly_range=None, hair_poly_range=None):
    """Assign clean non-overlapping UVs to ALL head polygons and bake 1536x1536 F1+P1 albedo."""
    _, clean_f1_path = ensure_depth_outputs()
    tbl = _load_table()
    cp = _cam_params(tbl)
    sil_l, sil_r = _silhouette_arrays(tbl)

    tmp_p1 = "/tmp/try2_p1_copy.png"
    if not os.path.isfile(tmp_p1):
        shutil.copyfile(APPROVED_P1, tmp_p1)

    f1_arr = _gentle_delight_f1(_load_png_srgb255(clean_f1_path), sil_l, sil_r)
    # Dilate F1 face skin outward past sil_l / sil_r by ~18 px so grey studio background (218)
    # NEVER bleeds onto the sides of the cheeks during UV projection!
    f1_h, f1_w = f1_arr.shape[:2]
    yy_f, xx_f = np.mgrid[0:f1_h, 0:f1_w]
    f1_fg = (yy_f >= 46) & (yy_f <= 638) & (xx_f >= sil_l[:, None] + 4.0) & (xx_f <= sil_r[:, None] - 4.0)
    f1_arr = _dilate_uv_gutters(f1_arr, f1_fg, iters=20)
    p1_arr = _load_png_srgb255(tmp_p1)

    # M170 Pass 3 (4g): Keep one unified natural skin tone!
    # Do NOT multiply P1 by F1's darker pinker viewer-left cheek shadow (which caused side dE76 = 11-15).
    # Keep P1 anchored directly to P1's true clean skin tone, with only a tiny 20% warmth bridge to F1 midtone.
    f1_cheek_mid = 0.5 * (
        f1_arr[330:410, 180:250].mean(axis=(0, 1))
        + f1_arr[330:410, 445:515].mean(axis=(0, 1))
    )
    f1_cheek = f1_cheek_mid
    f1_dome = f1_arr[85:135, 300:390].mean(axis=(0, 1))
    p1_cheek = p1_arr[315:365, 1300:1355].mean(axis=(0, 1))
    p1_ratio = np.clip(f1_cheek_mid / np.maximum(p1_cheek, 20.0), 0.92, 1.08)
    p1_tone = 0.80 + 0.20 * p1_ratio
    p1_arr_matched = np.clip(p1_arr * p1_tone[None, None, :], 0.0, 255.0)
    p1_ear_skin = p1_arr_matched[335:362, 1212:1236].mean(axis=(0, 1))
    # Lit taupe combed hair base matching F1's viewer-right lit hair (sRGB ~[131, 104, 94], Lab L 47.1)
    p1_hair_base = np.array([148.0, 119.0, 106.0], dtype=np.float32)

    # M170 Pass 3 (4g & 4i): Clean P1 side skin copy for head skin projection so P1's laughing mouth,
    # P1's eyebrow, P1's entire ear, P1's lower chin shadow, and P1's brown collar/jacket NEVER print onto Sal's skin!
    p1_skin_clean = p1_arr_matched.copy()
    p1_cheek_clean = p1_arr_matched[310:355, 1285:1325].mean(axis=(0, 1))
    p1_brow_clean = p1_arr_matched[225:252, 1300:1345].mean(axis=(0, 1))
    p1_nape_clean = p1_cheek_clean * 0.92
    yy_p, xx_p = np.mgrid[0 : p1_arr.shape[0], 0 : p1_arr.shape[1]]
    # Smoothly mask P1 laughing mouth, cigar & lower chin shadow (x > 1280, y > 330) -> clean P1 cheek skin
    m_mouth = _smooth(1278.0, 1296.0, xx_p) * _smooth(328.0, 344.0, yy_p)
    # Smoothly mask P1 side eyebrow (x > 1302, y 248..298) -> clean P1 brow skin
    m_brow = _smooth(1300.0, 1316.0, xx_p) * _smooth(246.0, 260.0, yy_p) * (1.0 - _smooth(286.0, 298.0, yy_p))
    # Smoothly mask P1 ENTIRE ear footprint (x 1190..1276, y 272..386) -> clean P1 cheek skin (ear mesh renders ear!)
    m_ear_rim = (
        _smooth(1188.0, 1200.0, xx_p)
        * (1.0 - _smooth(1264.0, 1278.0, xx_p))
        * _smooth(270.0, 284.0, yy_p)
        * (1.0 - _smooth(376.0, 388.0, yy_p))
    )
    # Smoothly mask P1 brown collar/jacket & nape shadow below hairline (x < 1280, y > 356) -> clean warm nape skin
    m_collar = (1.0 - _smooth(1260.0, 1300.0, xx_p)) * _smooth(352.0, 368.0, yy_p)
    p1_skin_clean = p1_skin_clean * (1.0 - m_mouth[..., None]) + p1_cheek_clean[None, None, :] * m_mouth[..., None]
    p1_skin_clean = p1_skin_clean * (1.0 - m_brow[..., None]) + p1_brow_clean[None, None, :] * m_brow[..., None]
    p1_skin_clean = p1_skin_clean * (1.0 - m_ear_rim[..., None]) + p1_cheek_clean[None, None, :] * m_ear_rim[..., None]
    p1_skin_clean = p1_skin_clean * (1.0 - m_collar[..., None]) + p1_nape_clean[None, None, :] * m_collar[..., None]

    V = H["verts"]
    polys = H["polys"]
    part = H["part"]
    old_uvs = H["uvs"]
    N = _compute_vertex_normals(V, polys)

    part_names = ["skin", "ear", "hair", "mouth_interior", "gums", "tongue", "teeth_upper", "teeth_lower"]
    new_uvs = []
    parts_poly = []

    e0, e1 = ear_poly_range if ear_poly_range else (-1, -1)
    h0, h1 = hair_poly_range if hair_poly_range else (-1, -1)

    # Measure actual ear bounding box from ear polygons for exact P1 ear anatomy mapping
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
            # Split front/outer ear vs back-of-ear into non-overlapping UV sub-boxes so they NEVER overwrite each other!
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
            # Include outer wall AND front/top/bottom bevel edges so ZERO sawtooth black triangles appear!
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
                    tu = np.clip(0.5 + th / (2.0 * math.radians(125.0)), 0.0, 1.0)
                    tv = np.clip((V[vi, 2] - hair_z0) / (hair_z1 - hair_z0), 0.0, 1.0)
                    uvp.append((float(0.750 + tu * 0.240), float(0.54 + tv * 0.44)))
                new_uvs.append(tuple(uvp))
            else:
                # Park truly hidden inner cap in a solid hair-colored UV box (painted below with valid=True)
                new_uvs.append(tuple((0.735, 0.515) for _ in p))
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
                uvp = tuple((float(u0 + 0.2 * (u1 - u0) * (j & 1)), float(v0 + 0.2 * (v1 - v0) * ((j >> 1) & 1))) for j in range(len(p)))
                new_uvs.append(uvp)
                parts_poly.append(pid)

    H["uvs"] = new_uvs

    pos_map, nrm_map, part_map = _rasterize_uv_maps(V, N, polys, new_uvs, parts_poly, tex_size=tex_size)

    p1s_sil = {int(k): v for k, v in tbl["p1_side"]["silhouette_by_row"].items()}
    p1b_sil = {int(k): v for k, v in tbl["p1_back"]["silhouette_by_row"].items()}
    p1_h, p1_w = p1_arr.shape[:2]
    p1s_l = np.full(p1_h, 1250.0, dtype=np.float32)
    p1s_r = np.full(p1_h, 1250.0, dtype=np.float32)
    for y, (x0, x1) in p1s_sil.items():
        if 0 <= y < p1_h:
            p1s_l[y], p1s_r[y] = float(x0), float(x1)
    p1b_l = np.full(p1_h, 1949.0, dtype=np.float32)
    p1b_r = np.full(p1_h, 1949.0, dtype=np.float32)
    for y, (x0, x1) in p1b_sil.items():
        if 0 <= y < p1_h:
            p1b_l[y], p1b_r[y] = float(x0), float(x1)

    albedo = np.zeros((tex_size, tex_size, 3), dtype=np.float32)
    valid = part_map >= 0

    surf_mask = (part_map >= 0) & (part_map <= 2)
    sy, sx = np.where(surf_mask)
    P = pos_map[sy, sx]
    NM = nrm_map[sy, sx]
    PM = part_map[sy, sx]

    # 1. F1 Front projection (M170 Pass 3 4g & 4i: smooth F1->P1 handoff with zero cheek/jaw streaks,
    #    zero vertical seam, and zero cigar-projection shadow on the viewer-right cheek!)
    # Replace F1's cigar-occluded viewer-right cheek region (fx > 395, fy = 430..565) with F1's mirrored
    # clean viewer-left cheek so the brown cigar NEVER projects onto the 3D cheek or jaw!
    f1_clean = f1_arr.copy()
    fy_g, fx_g = np.mgrid[0:FRONT_H, 0:FRONT_W].astype(np.float32)
    cigar_m = (
        _smooth(392.0, 412.0, fx_g)
        * _smooth(428.0, 446.0, fy_g)
        * (1.0 - _smooth(545.0, 572.0, fy_g))
    )
    fx_mir = np.clip(688.0 - fx_g, 0.0, FRONT_W - 1.0)
    f1_mir = _bilinear_sample(f1_arr, fx_mir.ravel(), fy_g.ravel()).reshape(FRONT_H, FRONT_W, 3)
    f1_clean = f1_clean * (1.0 - cigar_m[..., None]) + f1_mir * cigar_m[..., None]

    fx, fy = world_to_f1(P, cp)
    fy_i = np.clip(np.round(fy).astype(np.int32), 0, FRONT_H - 1)
    c_f1 = _bilinear_sample(f1_clean, fx, fy)
    f1_edge_d = np.minimum(fx - sil_l[fy_i], sil_r[fy_i] - fx)
    dx_f1 = np.abs(fx - 344.0)
    f1_in = (
        _smooth(46.0, 58.0, fy)
        * (1.0 - _smooth(605.0, 636.0, fy))
        * _smooth(18.0, 48.0, f1_edge_d)
        * (1.0 - _smooth(540.0, 590.0, fy) * _smooth(150.0, 205.0, dx_f1))
    )
    front_center = (1.0 - _smooth(0.044, 0.070, np.abs(P[:, 0]))) * (1.0 - _smooth(-0.008, 0.020, P[:, 1]))
    n_f1_std = _smooth(-0.22, -0.58, NM[:, 1])
    n_f1_ctr = _smooth(0.10, -0.25, NM[:, 1])
    w_f1 = f1_in * (n_f1_std * (1.0 - front_center) + n_f1_ctr * front_center) * (1.0 - _smooth(0.010, 0.042, P[:, 1]))

    # 2. P1 Side projection (uses pre-cleaned p1_skin_clean -> zero laughing-mouth, brow, or collar ghosts!)
    psx, psy = world_to_p1_side(P, cp)
    psy_i = np.clip(np.round(psy).astype(np.int32), 0, p1_h - 1)
    p1s_r_clean = np.where((psy_i >= 365) & (psy_i <= 415), np.minimum(p1s_r[psy_i], 1384.0), p1s_r[psy_i])
    psx_c = np.clip(psx, p1s_l[psy_i] + 4.0, p1s_r_clean - 4.0)
    psy_c = np.clip(psy, 180.0, 435.0)
    c_p1s = _bilinear_sample(p1_skin_clean, psx_c, psy_c)
    p1s_edge_d = np.minimum(psx - p1s_l[psy_i], p1s_r_clean - psx)
    # Strictly avoid P1's open mouth / cigar zone ONLY (x > 1368, y = 365..405), never wiping out the lower cheek!
    p1s_cigar_avoid = 1.0 - _smooth(1366.0, 1380.0, psx) * _smooth(362.0, 372.0, psy) * (1.0 - _smooth(398.0, 410.0, psy))
    w_p1s = (
        _smooth(178.0, 190.0, psy)
        * (1.0 - _smooth(425.0, 460.0, psy))
        * _smooth(-8.0, 12.0, p1s_edge_d)
        * p1s_cigar_avoid
        * _smooth(0.18, 0.58, np.abs(NM[:, 0]))
        * (1.0 - 0.95 * front_center)
    )

    # 3. P1 Back projection
    pbx, pby = world_to_p1_back(P, cp)
    pby_i = np.clip(np.round(pby).astype(np.int32), 0, p1_h - 1)
    pbx_c = np.clip(pbx, p1b_l[pby_i] + 4.0, p1b_r[pby_i] - 4.0)
    pby_c = np.clip(pby, 182.0, 392.0)
    c_p1b = _bilinear_sample(p1_arr_matched, pbx_c, pby_c)
    p1b_edge_d = np.minimum(pbx - p1b_l[pby_i], p1b_r[pby_i] - pbx)
    w_p1b = (
        _smooth(180.0, 192.0, pby)
        * (1.0 - _smooth(382.0, 405.0, pby))
        * _smooth(-8.0, 12.0, p1b_edge_d)
        * _smooth(0.10, 0.48, NM[:, 1])
    )

    # Suppress side/back bleed onto the clean front face (eliminates any brow/eye/nostril ghosting)
    front_dom = (1.0 - np.clip(w_f1, 0.0, 1.0)) ** 2
    w_p1s = w_p1s * front_dom
    w_p1b = w_p1b * front_dom

    # Ears: map actual ear (Y, Z) bounding box cleanly onto P1's verified ear anatomy box (x=1198..1250, y=286..372)
    # Zero dark hair bleed and zero back-of-head bleed!
    is_ear = PM == 1
    if is_ear.any():
        ey_t = np.clip((P[is_ear, 1] - ear_y0) / max(ear_y1 - ear_y0, 1e-5), 0.0, 1.0)
        ez_t = np.clip((P[is_ear, 2] - ear_z0) / max(ear_z1 - ear_z0, 1e-5), 0.0, 1.0)
        psx_ear = 1248.0 - ey_t * (1248.0 - 1200.0)
        psy_ear = 370.0 - ez_t * (370.0 - 288.0)
        c_ear_front = _bilinear_sample(p1_arr_matched, psx_ear, psy_ear)
        ear_back_w = _smooth(0.20, 0.65, NM[is_ear, 1])[:, None]
        c_p1s[is_ear] = c_ear_front * (1.0 - ear_back_w) + p1_ear_skin[None, :] * ear_back_w
    w_f1 = np.where(is_ear, 0.0, w_f1)
    w_p1s = np.where(is_ear, 1.0, w_p1s)
    w_p1b = np.where(is_ear, 0.0, w_p1b)

    # M170 Pass 3 (4e): Combed warm taupe hair texture directly from P1's lit combed hair swatch,
    # calibrated to F1's viewer-right lit taupe hair (Lab L ~47.1, sRGB ~[131, 104, 94]) with crisp
    # horizontal swept-back strand variation!
    is_hair = PM == 2
    if is_hair.any():
        swatch = p1_arr_matched[238:282, 1175:1245, :].copy()  # (44, 70, 3) lit combed hair strands
        # Normalize swatch mean toward warm taupe matching F1's viewer-right lit hair while preserving strand texture
        sw_mean = np.maximum(swatch.mean(axis=(0, 1)), 20.0)
        swatch = np.clip(swatch * (p1_hair_base / sw_mean)[None, None, :], 0.0, 255.0)
        # Smooth horizontally so combed strands flow smoothly with zero blocky tile artifact
        swatch = np.stack([_separable_box_blur(swatch[..., c], radius=2, passes=1) for c in range(3)], axis=-1)
        sh_h, sh_w = swatch.shape[:2]
        swatch_tile = np.concatenate([swatch, swatch[:, ::-1, :]], axis=1)
        tw = swatch_tile.shape[1]
        ph_pts = P[is_hair]
        ang_h = np.arctan2(np.abs(ph_pts[:, 0]), ph_pts[:, 1] - y_c_hair)
        u_tile = (ang_h / math.pi * 2.2 * tw) % (tw - 1.0)
        v_norm = np.clip((ph_pts[:, 2] - (hair_z0 - 0.005)) / max(hair_z1 - hair_z0 + 0.01, 1e-4), 0.0, 1.0)
        v_tile = np.clip((1.0 - v_norm) * (sh_h - 1.0), 0.0, sh_h - 1.0)
        c_hair = _bilinear_sample(swatch_tile, u_tile, v_tile)
        strand_mod = 1.0 + 0.07 * np.cos((ph_pts[:, 2] - 0.006 * np.sin(ang_h)) * (2.0 * math.pi / 0.0036))
        shade_h = ((0.94 + 0.14 * v_norm) * strand_mod)[:, None]
        c_hair = np.clip(c_hair * shade_h, 0.0, 255.0)
        c_p1s[is_hair] = c_hair
        c_p1b[is_hair] = c_hair
    w_f1 = np.where(is_hair, 0.0, w_f1)
    w_p1s = np.where(is_hair, 1.0, w_p1s)
    w_p1b = np.where(is_hair, 0.0, w_p1b)

    # M170 Pass 3 (4b): Smoothly clean dark nostril-shadow blotch on nostril wings & ball edge
    nostril_wing = (
        (PM == 0)
        & (np.abs(P[:, 0]) > 0.009)
        & (np.abs(P[:, 0]) < 0.032)
        & (P[:, 1] < -0.020)
        & (P[:, 2] > -0.052)
        & (P[:, 2] < -0.024)
    )
    if nostril_wing.any():
        lum_nw = 0.299 * c_f1[nostril_wing, 0] + 0.587 * c_f1[nostril_wing, 1] + 0.114 * c_f1[nostril_wing, 2]
        dark_nw = _smooth(135.0, 60.0, lum_nw)[:, None]
        f1_nose_skin = f1_arr[355:390, 325:365].mean(axis=(0, 1))
        clean_nw = (f1_nose_skin * 0.84)[None, :]
        c_f1[nostril_wing] = c_f1[nostril_wing] * (1.0 - 0.90 * dark_nw) + clean_nw * (0.90 * dark_nw)

    # M170 Pass 3 (4c): Keep inner lip vermilion clean warm lip skin when jawOpen opens the mouth
    inner_lip = (
        (PM == 0)
        & (np.abs(P[:, 0]) < 0.038)
        & (P[:, 1] > -0.038)
        & (P[:, 1] < -0.010)
        & (P[:, 2] > -0.080)
        & (P[:, 2] < -0.050)
    )
    if inner_lip.any():
        lum_il = 0.299 * c_f1[inner_lip, 0] + 0.587 * c_f1[inner_lip, 1] + 0.114 * c_f1[inner_lip, 2]
        dark_il = _smooth(115.0, 55.0, lum_il)[:, None]
        f1_lip_col = f1_arr[468:484, 315:365].mean(axis=(0, 1))
        c_f1[inner_lip] = c_f1[inner_lip] * (1.0 - 0.85 * dark_il) + f1_lip_col[None, :] * (0.85 * dark_il)

    # M170 Pass 3 (4e): REMOVED Pass 2's scalp_above_hair pale-patch hack — P1 side dome skin sits cleanly above hair!

    # Top of bald dome: keep smooth blending from F1 forehead & P1 side/back crown
    dome_top = (PM == 0) * _smooth(0.045, 0.085, P[:, 2]) * _smooth(0.50, 0.90, NM[:, 2])
    w_f1 = np.maximum(w_f1, dome_top * f1_in * 0.55)
    w_p1s = np.maximum(w_p1s, dome_top * 0.35)

    w_sum = w_f1 + w_p1s + w_p1b
    skin_fb = f1_cheek[None, :] * (1.0 - _smooth(0.02, 0.07, P[:, 2])[:, None]) + f1_dome[None, :] * _smooth(0.02, 0.07, P[:, 2])[:, None]
    fallback_rgb = np.where(is_hair[:, None], p1_hair_base[None, :], skin_fb)
    w_fb = np.clip(0.05 - w_sum, 0.0, 0.05)
    denom = np.maximum(w_sum + w_fb, 1e-6)

    c_blend = (
        c_f1 * w_f1[:, None]
        + c_p1s * w_p1s[:, None]
        + c_p1b * w_p1b[:, None]
        + fallback_rgb * w_fb[:, None]
    ) / denom[:, None]

    albedo[sy, sx] = np.clip(c_blend, 0.0, 255.0)

    # Paint solid hair-colored patch for parked interior hair cap UVs (0.735, 0.515) so zero black pixels ever show
    hx0, hx1 = int(0.728 * tex_size), int(0.744 * tex_size)
    hy0, hy1 = int((1.0 - 0.525) * tex_size), int((1.0 - 0.505) * tex_size)
    albedo[hy0:hy1, hx0:hx1] = p1_hair_base
    valid[hy0:hy1, hx0:hx1] = True

    def _lin_to_srgb255(rgb):
        out = []
        for v in rgb:
            s = 12.92 * v if v <= 0.0031308 else 1.055 * (v ** (1.0 / 2.4)) - 0.055
            out.append(np.clip(s * 255.0, 0.0, 255.0))
        return np.array(out, dtype=np.float32)

    mouth_srgb = {
        "mouth_interior": _lin_to_srgb255((0.032, 0.014, 0.014)),
        "gums": _lin_to_srgb255((0.042, 0.016, 0.016)),
        "tongue": _lin_to_srgb255(clay_colors.get("tongue", (0.34, 0.11, 0.10))),
        "teeth_upper": _lin_to_srgb255(clay_colors.get("teeth_upper", (0.72, 0.67, 0.58))),
        "teeth_lower": _lin_to_srgb255(clay_colors.get("teeth_lower", (0.72, 0.67, 0.58))),
    }
    for pn, (u0, u1, v0, v1) in mouth_uv_boxes.items():
        x0, x1 = int(u0 * tex_size), int(u1 * tex_size)
        y0, y1 = int((1.0 - v1) * tex_size), int((1.0 - v0) * tex_size)
        albedo[y0:y1, x0:x1] = mouth_srgb[pn]
        valid[y0:y1, x0:x1] = True

    albedo = _dilate_uv_gutters(albedo, valid, iters=18)
    _save_png_srgb255(albedo, out_path)
    return out_path


def make_f1_iris_texture(size=256):
    """Build Sal's iris texture directly from F1's actual iris & pupil pixels (M165 pt 5b)."""
    import bpy

    _, clean_f1_path = ensure_depth_outputs()
    f1 = _load_png_srgb255(clean_f1_path) / 255.0
    cx, cy = 253, 288
    patch = f1[cy - 22 : cy + 23, cx - 22 : cx + 23]
    yy, xx = np.mgrid[-22:23, -22:23].astype(np.float32)
    rr = np.hypot(xx, yy)
    lum = 0.299 * patch[..., 0] + 0.587 * patch[..., 1] + 0.114 * patch[..., 2]
    iris_ring = (rr >= 8.0) & (rr <= 15.0) & (lum >= 0.14) & (lum < 0.40)
    limbal_ring = (rr >= 15.0) & (rr <= 19.0) & (lum < 0.30)
    c_iris = patch[iris_ring].mean(axis=0) if iris_ring.any() else np.array([0.26, 0.24, 0.22])
    c_limbal = patch[limbal_ring].mean(axis=0) if limbal_ring.any() else np.array([0.11, 0.11, 0.11])

    def _s2l(c):
        return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)

    # Warm slate-grey-brown iris ring matching F1's clearly visible iris around the dark pupil
    lin_iris = np.maximum(_s2l(c_iris) * 1.65, np.array([0.095, 0.090, 0.086], dtype=np.float32))
    lin_limbal = np.minimum(_s2l(c_limbal), np.array([0.016, 0.015, 0.015], dtype=np.float32))

    yy2, xx2 = np.mgrid[0:size, 0:size].astype(np.float32)
    u = (xx2 + 0.5) / size * 2.0 - 1.0
    v = (yy2 + 0.5) / size * 2.0 - 1.0
    r = np.hypot(u, v)
    ang = np.arctan2(v, u)
    # Subtle radial iris fiber variation + gentle upper-lid shadow gradient across top of iris
    fibers = 1.0 + 0.12 * np.sin(ang * 28.0) + 0.07 * np.sin(ang * 47.0 + 1.1)
    top_shade = 1.0 - 0.25 * _smooth(0.15, 0.90, v)
    t_limb = _smooth(0.72, 0.96, r)
    rgb = (lin_iris[None, None, :] * (fibers * top_shade)[..., None]) * (1.0 - t_limb[..., None]) + lin_limbal[None, None, :] * t_limb[..., None]
    t_pup = 1.0 - _smooth(0.34, 0.42, r)
    rgb = rgb * (1.0 - t_pup[..., None]) + 0.001 * t_pup[..., None]

    rgba = np.concatenate([np.clip(rgb, 0.0, 1.0), np.ones((size, size, 1), dtype=np.float32)], axis=-1)
    img = bpy.data.images.new("sal_try2_iris", width=size, height=size, alpha=True, float_buffer=False)
    img.pixels.foreach_set(rgba.ravel())
    img.pack()
    return img
