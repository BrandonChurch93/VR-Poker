#!/usr/bin/env python3
"""Reproducible Depth Anything V2 Small depth-map generator for Sal Head Try 2 (M165).

1. Verifies (or downloads into git-ignored .tools/depth-anything-v2-small/model.onnx)
   Depth Anything V2 Small ONNX (Apache-2.0, 99,060,839 bytes, exact SHA-256).
2. Copies F1 to /tmp/ (never opens references/approved/ for writing), cuts the
   700x740 rest tile (250, 60, 950, 800), masks out the cigar and smoke, and fills
   the occluded viewer-right mouth corner / lower cheek by mirroring the clean
   viewer-left half across midline x=344.
3. Runs Depth Anything V2 Small locally on CPU via onnxruntime.
4. Fits ONE scale, ONE offset, and ONE vertical tilt strictly on sal_table.json's
   p1_side landmarks from forehead_fullest to nose_base (zero post-hoc eye fit).
5. Saves the calibrated world-Y depth map, clean F1 texture, depth visualization,
   lifted-tile turntable renders (-50, -30, +30, +50 deg in F1 colour and plain clay),
   and pipeline/heads/sal/depth_record.json.
"""

import hashlib
import json
import math
import os
import shutil
import sys
import urllib.request

import numpy as np
import onnxruntime as ort
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
TABLE_PATH = os.path.join(REPO, "pipeline", "blender", "look", "sal_table.json")
APPROVED_F1 = os.path.join(REPO, "references", "approved", "VR Poker - R4 F1 - 2400x1792.png")

MODEL_NAME = "onnx-community/depth-anything-v2-small (onnx/model.onnx)"
MODEL_URL = "https://huggingface.co/onnx-community/depth-anything-v2-small/resolve/main/onnx/model.onnx"
MODEL_LICENSE = "apache-2.0"
MODEL_EXPECTED_BYTES = 99060839
MODEL_EXPECTED_SHA256 = "afb6a5c28f3b6bf1618c6e43f02073ef9dfdc70e937502d51603e57b0a1df10c"
MODEL_PATH = os.path.join(REPO, ".tools", "depth-anything-v2-small", "model.onnx")

OUT_DIR = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.join(REPO, "out", "work", "try2")
RECORD_PATH = os.path.join(HERE, "depth_record.json")

# Shared camera/table constants matching sal_volumes_layout.py & call241_bench.py
FRONT_W, FRONT_H = 700, 740
FRONT_LENS = 120.0
FRONT_SENSOR = 36.0
SKULL_PERSP_SCALE = 1.132


def ensure_model():
    os.makedirs(os.path.dirname(MODEL_PATH), exist_ok=True)
    if not os.path.isfile(MODEL_PATH):
        print(f"[depth] downloading {MODEL_URL} -> {MODEL_PATH}")
        urllib.request.urlretrieve(MODEL_URL, MODEL_PATH + ".part")
        os.replace(MODEL_PATH + ".part", MODEL_PATH)
    size = os.path.getsize(MODEL_PATH)
    h = hashlib.sha256()
    with open(MODEL_PATH, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    digest = h.hexdigest()
    if size != MODEL_EXPECTED_BYTES or digest != MODEL_EXPECTED_SHA256:
        raise SystemExit(
            f"FAIL: model integrity mismatch: got {size} bytes / {digest}, "
            f"expected {MODEL_EXPECTED_BYTES} / {MODEL_EXPECTED_SHA256}"
        )
    return size, digest


def load_f1_tile(tbl):
    tmp_f1 = "/tmp/try2_f1_copy.png"
    if not os.path.isfile(tmp_f1):
        shutil.copyfile(APPROVED_F1, tmp_f1)
    im = Image.open(tmp_f1).convert("RGB")
    box = tuple(tbl["f1_front"]["cut_box"])
    return im.crop(box)


def build_clean_f1_tile(tile_im, tbl):
    """Mask out the cigar, its cast shadow, and the rising smoke on F1's rest tile.

    - Background smoke (x > 580, y < 520) and protruding cigar (outside face outline)
      are replaced with F1's studio background colour sampled from top corners.
    - Inside the face silhouette on viewer-right (cigar & shadow region around mouth
      corner / lower cheek), pixels are filled by mirroring the clean viewer-left half
      across midline x=344 with smooth feathering and local tone matching.
    """
    arr = np.array(tile_im, dtype=np.float32)
    h, w, _ = arr.shape
    mid_x = float(tbl["f1_front"]["origin"]["x"])  # 344.0

    # Sample studio background from clean top-left & top-right corners
    bg_rgb = np.median(
        np.vstack([arr[8:36, 8:60].reshape(-1, 3), arr[8:36, 610:645].reshape(-1, 3)]),
        axis=0,
    )

    # Build clean face silhouette x_right(y) by mirroring clean viewer-left silhouette
    # across midline x=344 for rows occluded by cigar (440..540)
    sil = {int(k): v for k, v in tbl["f1_front"]["silhouette_by_row"].items()}
    sil_r = np.full(h, 580.0, dtype=np.float32)
    sil_l = np.full(h, 110.0, dtype=np.float32)
    for y in range(h):
        if y in sil:
            sil_l[y] = float(sil[y][0])
            sil_r[y] = float(sil[y][1])
        elif y < 42:
            sil_l[y] = mid_x
            sil_r[y] = mid_x
        else:
            sil_l[y] = sil_l[min(y - 1, 620)] if y > 0 else 155.0
            sil_r[y] = sil_r[min(y - 1, 620)] if y > 0 else 530.0
    # Smoothly mirror viewer-left edge over cigar-occluded rows 442..538
    for y in range(442, 539):
        sil_r[y] = 2.0 * mid_x - sil_l[y]
    # Also enforce symmetric smooth jawline for rows 442..560
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)

    # 1. Mask rising smoke on right side (strictly outside face & ear)
    smoke_mask = (xx > 588.0) & (yy < 555.0)
    # Include the lower smoke wisp near cigar tip
    smoke_mask |= (xx > sil_r[:, None] + 6.0) & (yy >= 415.0) & (yy <= 595.0)
    smoke_soft = gaussian_filter(smoke_mask.astype(np.float32), sigma=2.0)

    # 2. Build cigar + shadow + cheek-smoke mask on viewer-right mouth corner & lower cheek
    # Covers cigar, ember, mouth corner stretch, cast shadow, and faint smoke wisp on right cheek
    cigar_poly_img = Image.new("L", (w, h), 0)
    draw = ImageDraw.Draw(cigar_poly_img)
    poly = [
        (354, 452),
        (392, 428),
        (468, 418),
        (560, 408),
        (670, 412),
        (670, 598),
        (565, 602),
        (445, 586),
        (370, 542),
        (350, 492),
    ]
    draw.polygon(poly, fill=255)
    cigar_mask = np.array(cigar_poly_img, dtype=np.float32) / 255.0
    cigar_soft = gaussian_filter(cigar_mask, sigma=6.5)
    cigar_soft = np.clip(cigar_soft * 1.18, 0.0, 1.0)

    # Mirror viewer-left half across midline x = 344.0, clamping well inside warm viewer-left skin
    # (never sample the dark grey rim shadow or suit collar at x < 178!)
    mouth_mid_x = 344.0
    x_mir_raw = np.round(2.0 * mouth_mid_x - xx).astype(np.int32)
    x_min_skin = np.clip(np.maximum(np.round(sil_l[:, None] + 36.0), 178.0).astype(np.int32), 0, w - 1)
    x_mir = np.clip(np.maximum(x_mir_raw, x_min_skin), 0, w - 1)
    mirrored = arr[yy.astype(np.int32), x_mir]

    # Smooth per-channel RGB lighting transfer from viewer-left to viewer-right:
    # At midline (x=344..420) gain is ~1.03; on outer cheek/jowl (x=445..565) match the
    # clean unoccluded viewer-right cheek tone measured on rows y=345..405.
    ref_r_cheek = arr[345:405, 455:535, :]
    ref_l_cheek = mirrored[345:405, 455:535, :]
    outer_gain = np.clip(
        np.median(ref_r_cheek, axis=(0, 1)) / np.maximum(np.median(ref_l_cheek, axis=(0, 1)), 25.0),
        1.02,
        1.45,
    )
    mid_gain = np.array([1.03, 1.03, 1.03], dtype=np.float32)
    t_jowl = np.clip((xx[0] - 415.0) / 110.0, 0.0, 1.0)
    t_smooth = (t_jowl * t_jowl * (3.0 - 2.0 * t_jowl))[:, None]
    col_gain = mid_gain[None, :] * (1.0 - t_smooth) + outer_gain[None, :] * t_smooth
    mirrored_matched = np.clip(mirrored * col_gain[None, :, :], 0.0, 255.0)

    # On the outer right cheek (x >= 470, y >= 400), blend with warm skin sampled from clean
    # unoccluded upper cheek (y=365..400) with gentle downward shading so ZERO grey rim shadow leaks in.
    upper_cheek_row = np.median(arr[365:400, :, :], axis=0)  # (W, 3)
    # Gently darken slightly toward lower jaw (y=400 -> 1.00, y=565 -> 0.86)
    y_shade = 1.0 - 0.14 * np.clip((yy - 400.0) / 165.0, 0.0, 1.0)
    warm_extrap = np.clip(upper_cheek_row[None, :, :] * y_shade[:, :, None], 0.0, 255.0)
    t_outer_cheek = np.clip((xx - 475.0) / 55.0, 0.0, 1.0) * np.clip((yy - 395.0) / 35.0, 0.0, 1.0)
    t_outer_cheek = t_outer_cheek * t_outer_cheek * (3.0 - 2.0 * t_outer_cheek)
    mirrored_matched = (
        mirrored_matched * (1.0 - 0.72 * t_outer_cheek[:, :, None])
        + warm_extrap * (0.72 * t_outer_cheek[:, :, None])
    )

    # Smoothly reconstruct sil_r[420..588] without any notch by mirroring sil_l and smoothing
    for y in range(420, min(588, h)):
        sil_r[y] = 2.0 * mouth_mid_x - sil_l[y]
    # Smooth sil_r across the transition
    sil_r[405:595] = gaussian_filter(sil_r[405:595], sigma=4.0)
    inside_face = (xx <= sil_r[:, None] + 2.0).astype(np.float32)
    inside_soft = gaussian_filter(inside_face, sigma=1.5)

    clean = arr.copy()
    # Apply smoke mask (outside face)
    clean = clean * (1.0 - smoke_soft[:, :, None]) + bg_rgb[None, None, :] * smoke_soft[:, :, None]
    # Apply cigar mask: mirrored face inside silhouette, background outside
    cigar_fill = (
        mirrored_matched * inside_soft[:, :, None]
        + bg_rgb[None, None, :] * (1.0 - inside_soft[:, :, None])
    )
    clean = clean * (1.0 - cigar_soft[:, :, None]) + cigar_fill * cigar_soft[:, :, None]

    clean_im = Image.fromarray(np.clip(np.round(clean), 0, 255).astype(np.uint8))
    return clean_im, bg_rgb, sil_l, sil_r


def run_depth_anything_v2(clean_im):
    """Run Depth Anything V2 Small ONNX locally on CPU, return 700x740 float32 nearness map."""
    # Aspect-preserving input divisible by 14 (518 x 546 for 700 x 740)
    in_w, in_h = 518, 546
    resized = clean_im.resize((in_w, in_h), Image.BICUBIC)
    x = np.array(resized, dtype=np.float32) / 255.0
    mean = np.array([0.485, 0.456, 0.406], dtype=np.float32)
    std = np.array([0.229, 0.224, 0.225], dtype=np.float32)
    x = (x - mean) / std
    x = np.transpose(x, (2, 0, 1))[None, ...]  # (1, 3, H, W)

    sess = ort.InferenceSession(MODEL_PATH, providers=["CPUExecutionProvider"])
    in_name = sess.get_inputs()[0].name
    out = sess.run(None, {in_name: x})[0]  # (1, H, W)
    depth_small = out[0].astype(np.float32)

    # Upsample to exact 700x740 and apply gentle 1.2 px Gaussian blur (M165 pt 4)
    depth_pil = Image.fromarray(depth_small, mode="F").resize((FRONT_W, FRONT_H), Image.BICUBIC)
    depth = np.array(depth_pil, dtype=np.float32)
    depth_smooth = gaussian_filter(depth, sigma=1.2)
    return depth_smooth


def fit_depth_to_side_points(depth_map, tbl):
    """Fit ONE scale, ONE offset, and ONE vertical tilt strictly on sal_table.json's
    p1_side points from forehead_fullest to nose_base.

    World coordinate system (matching sal_volumes_layout.py):
      +X viewer-right (Sal-left), -Y forward toward front camera, +Z up.
      Origin = midpoint of eyes.
      p1_to_y(px) = (p1s_eye_x - px) * mpp_p1   (more negative Y = closer to camera)
    """
    mpp_f1_tbl = float(tbl["meta"]["f1_mpp"])
    mpp_p1 = 2.0 * mpp_f1_tbl * SKULL_PERSP_SCALE
    p1s_eye_x = float(tbl["p1_side"]["points"]["eye_centre"][0])

    def p1_to_y(px):
        return (p1s_eye_x - float(px)) * mpp_p1

    # 5 midline landmarks from forehead_fullest to nose_base (M165 pt 5a)
    fit_pairs = [
        ("forehead_fullest", "forehead_fullest", "forehead_fullest"),
        ("brow", "brow_center", "brow"),
        ("nose_root", "nose_root", "nose_root"),
        ("nose_tip", "nose_tip", "nose_tip"),
        ("nose_base", "nose_base", "nose_base"),
    ]

    row_ref = float(tbl["f1_front"]["origin"]["row"])  # 286.5 (pupil row)
    f1_pts = tbl["f1_front"]["points"]
    p1_pts = tbl["p1_side"]["points"]

    A_rows = []
    b_vals = []
    samples = []
    for label, f1_k, p1_k in fit_pairs:
        fx, fy = f1_pts[f1_k]
        px, py = p1_pts[p1_k]
        # Average small 5x5 patch in depth_map to avoid single-pixel noise
        ix, iy = int(round(fx)), int(round(fy))
        d_val = float(depth_map[iy - 2 : iy + 3, ix - 2 : ix + 3].mean())
        y_target = p1_to_y(px)
        A_rows.append([d_val, 1.0, fy - row_ref])
        b_vals.append(y_target)
        samples.append((label, fx, fy, d_val, y_target))

    A = np.array(A_rows, dtype=np.float64)
    b = np.array(b_vals, dtype=np.float64)
    # Solve ordinary least squares: y_world = scale * d + offset + tilt * (row - row_ref)
    coeffs, _, _, _ = np.linalg.lstsq(A, b, rcond=None)
    scale, offset, tilt = float(coeffs[0]), float(coeffs[1]), float(coeffs[2])

    yy = np.arange(FRONT_H, dtype=np.float64)[:, None]
    world_y = (scale * depth_map.astype(np.float64) + offset + tilt * (yy - row_ref)).astype(np.float32)

    fit_report = []
    for label, fx, fy, d_val, y_target in samples:
        y_pred = scale * d_val + offset + tilt * (fy - row_ref)
        fit_report.append({
            "landmark": label,
            "f1_xy": [fx, fy],
            "raw_depth": round(d_val, 5),
            "target_y_mm": round(y_target * 1000.0, 2),
            "pred_y_mm": round(y_pred * 1000.0, 2),
            "err_mm": round((y_pred - y_target) * 1000.0, 2),
        })

    # Check key non-fitted points (chin, cheek, eye) for diagnostic visibility
    diag_pts = {}
    for k in ("chin_center", "second_chin_fullest", "cheek_pad_left_fullest", "cheek_pad_right_fullest", "eye_centre_left", "eye_centre_right"):
        fx, fy = f1_pts[k]
        ix, iy = int(round(fx)), int(round(fy))
        diag_pts[k] = round(float(world_y[iy, ix]) * 1000.0, 2)

    return world_y, dict(
        scale_m_per_unit=scale,
        offset_m=offset,
        tilt_m_per_row=tilt,
        row_ref=row_ref,
        fit_points=fit_report,
        diag_pred_y_mm=diag_pts,
    )


def render_lifted_tile(clean_im, world_y, tbl, sil_l, sil_r, yaw_deg, mode="color", out_size=500):
    """Render the lifted F1 rest tile rotated by yaw_deg around head center (z-buffer splat)."""
    arr = np.array(clean_im, dtype=np.float32) / 255.0
    h, w, _ = arr.shape
    mpp_front = float(tbl["meta"]["world_ipd_m"]) / 197.0
    mid_x = float(tbl["f1_front"]["origin"]["x"])
    mid_y_row = float(tbl["f1_front"]["origin"]["row"])

    # Mask to head foreground (crown y=42 to chin/second-chin y=640, within silhouette)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    fg = (yy >= 44) & (yy <= 638) & (xx >= sil_l[:, None] + 4) & (xx <= sil_r[:, None] - 4)
    # Exclude shirt collar at bottom corners
    dx_norm = np.abs(xx - mid_x)
    collar_cut = (yy > 530) & (dx_norm > 215 - (yy - 530) * 1.1)
    fg &= ~collar_cut

    # 3D coordinates in meters (center rotation pivot slightly behind face at y_pivot = +0.02m)
    X = (xx - mid_x) * mpp_front
    Z = (mid_y_row - yy) * mpp_front
    Y = world_y.astype(np.float32)

    # Compute surface normals for clay shading
    dYdx = np.gradient(Y, mpp_front, axis=1)
    dYdz = -np.gradient(Y, mpp_front, axis=0)
    # Exclude extreme depth-discontinuity silhouette cliffs so lifted tile renders cleanly
    fg &= (np.hypot(dYdx, dYdz) < 12.0)
    # Surface point (X, Y(X,Z), Z); tangent_x = (1, dYdx, 0), tangent_z = (0, dYdz, 1)
    # Normal pointing toward -Y (front): cross(tangent_x, tangent_z) = (dYdx, -1, dYdz)
    nx = dYdx
    ny = -np.ones_like(Y)
    nz = dYdz
    nlen = np.sqrt(nx * nx + ny * ny + nz * nz) + 1e-8
    nx /= nlen
    ny /= nlen
    nz /= nlen

    # Rotate around Z axis by yaw_deg about pivot (0, 0.015, 0)
    th = math.radians(yaw_deg)
    c, s = math.cos(th), math.sin(th)
    y_piv = 0.015
    Yr = Y - y_piv
    Xr = c * X - s * Yr
    Yrot = s * X + c * Yr + y_piv
    Zr = Z

    # Rotated normals for clay lighting
    nxr = c * nx - s * ny
    nyr = s * nx + c * ny
    nzr = nz

    # Soft frontal-upper-right studio light for clay mode
    lx, ly, lz = 0.25, -0.88, 0.40
    ll = math.sqrt(lx * lx + ly * ly + lz * lz)
    lx, ly, lz = lx / ll, ly / ll, lz / ll
    ndotl = np.clip(nxr * lx + nyr * ly + nzr * lz, 0.0, 1.0)
    clay_sh = 0.24 + 0.72 * ndotl
    clay_rgb = np.stack([clay_sh * 0.78, clay_sh * 0.73, clay_sh * 0.70], axis=-1)

    rgb = arr if mode == "color" else clay_rgb

    # Project with orthographic-like 120mm lens camera at Y = -1.20 m
    cam_d = 1.20
    persp = cam_d / np.maximum(cam_d + Yrot, 0.2)
    scale_px = (out_size * 0.80) / (FRONT_H * mpp_front)
    u = np.round(out_size * 0.5 + Xr * persp * scale_px).astype(np.int32)
    v = np.round(out_size * 0.46 - Zr * persp * scale_px).astype(np.int32)

    # Z-buffer render with 2x2 splat to prevent gaps on steep angles
    out_img = np.full((out_size, out_size, 3), 218.0 / 255.0, dtype=np.float32)
    zbuf = np.full((out_size, out_size), 1e9, dtype=np.float32)

    ys_i, xs_i = np.where(fg)
    # Sort back-to-front (largest Yrot first) so nearer pixels overwrite
    depths = Yrot[ys_i, xs_i]
    order = np.argsort(-depths)
    ys_i = ys_i[order]
    xs_i = xs_i[order]

    uu = u[ys_i, xs_i]
    vv = v[ys_i, xs_i]
    dd = Yrot[ys_i, xs_i]
    cc = rgb[ys_i, xs_i]

    for dv in (0, 1):
        for du in (0, 1):
            u2 = uu + du
            v2 = vv + dv
            valid = (u2 >= 0) & (u2 < out_size) & (v2 >= 0) & (v2 < out_size)
            u2, v2, d2, c2 = u2[valid], v2[valid], dd[valid], cc[valid]
            # Since sorted back-to-front, direct write keeps nearest surface
            out_img[v2, u2] = c2
            zbuf[v2, u2] = d2

    return Image.fromarray(np.clip(np.round(out_img * 255.0), 0, 255).astype(np.uint8))


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    size, digest = ensure_model()
    with open(TABLE_PATH, "r", encoding="utf-8") as f:
        tbl = json.load(f)

    tile_im = load_f1_tile(tbl)
    clean_im, bg_rgb, sil_l, sil_r = build_clean_f1_tile(tile_im, tbl)
    clean_path = os.path.join(OUT_DIR, "f1_clean_front.png")
    clean_im.save(clean_path)

    depth_raw = run_depth_anything_v2(clean_im)
    world_y, fit_info = fit_depth_to_side_points(depth_raw, tbl)

    npy_path = os.path.join(OUT_DIR, "f1_depth_world_y.npy")
    np.save(npy_path, world_y)

    # Save visual depth map (nearer = brighter)
    d_vis = -world_y
    lo, hi = np.percentile(d_vis[80:600, 150:550], [2, 99.5])
    d_norm = np.clip((d_vis - lo) / max(hi - lo, 1e-6), 0.0, 1.0)
    vis_path = os.path.join(OUT_DIR, "f1_depth_vis.png")
    Image.fromarray((d_norm * 255.0).astype(np.uint8)).save(vis_path)

    # Render lifted-tile test views at -50, -30, +30, +50 deg (color & clay)
    lifted_files = {}
    for yaw in (-50, -30, 30, 50):
        tag = f"m{abs(yaw)}" if yaw < 0 else f"p{yaw}"
        for mode in ("color", "clay"):
            im = render_lifted_tile(clean_im, world_y, tbl, sil_l, sil_r, yaw, mode=mode, out_size=500)
            p = os.path.join(OUT_DIR, f"lifted_tile_{mode}_{tag}.png")
            im.save(p)
            lifted_files[f"{mode}_{tag}"] = os.path.relpath(p, REPO)

    record = {
        "model": {
            "name": MODEL_NAME,
            "url": MODEL_URL,
            "license": MODEL_LICENSE,
            "bytes": size,
            "sha256": digest,
            "local_path": ".tools/depth-anything-v2-small/model.onnx",
        },
        "source_tile": {
            "source": "references/approved/VR Poker - R4 F1 - 2400x1792.png (copied to /tmp/ before read)",
            "cut_box": tbl["f1_front"]["cut_box"],
            "cigar_smoke_masked_and_mirrored_across_x": tbl["f1_front"]["origin"]["x"],
            "blur_sigma_px": 1.2,
        },
        "calibration_fit": fit_info,
        "outputs": {
            "clean_f1_front": os.path.relpath(clean_path, REPO),
            "depth_world_y_npy": os.path.relpath(npy_path, REPO),
            "depth_vis": os.path.relpath(vis_path, REPO),
            "lifted_tiles": lifted_files,
        },
    }
    with open(RECORD_PATH, "w", encoding="utf-8") as f:
        json.dump(record, f, indent=2)

    print(f"[depth] wrote {RECORD_PATH}")
    print(json.dumps(fit_info, indent=2))


if __name__ == "__main__":
    main()
