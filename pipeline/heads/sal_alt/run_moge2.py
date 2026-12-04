#!/usr/bin/env python3
"""Run Microsoft MoGe-2 ViT-Small Normal (MIT, ONNX CPU) on F1/P1 and integrate normals.

Produces:
  out/work/sal_alt/moge2/
    f1_clean.png           -- F1 rest tile with cigar & smoke cleanly masked/inpainted
    f1_moge2_relief.npy    -- Poisson-integrated normal+metric-depth relief (740x700 float32, meters)
    f1_moge2_normal.npy    -- MoGe-2 surface normals on f1_clean (740x700x3 float32)
    f1_moge2_mask.npy      -- Head foreground mask (740x700 bool)
    p1_side_relief.npy     -- Poisson-integrated side relief (600x600 float32)
    p1_side_normal.npy     -- MoGe-2 surface normals on P1 side (600x600x3 float32)
    p1_back_relief.npy     -- Poisson-integrated back relief (600x600 float32)
    model_record.json      -- Model name, byte size, sha256, license, runtime
"""

import hashlib
import json
import os
import time

import cv2
import numpy as np
import onnxruntime as ort
from PIL import Image
from scipy.ndimage import binary_dilation, gaussian_filter

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
MODEL_PATH = os.path.join(REPO, ".tools", "moge2", "model.onnx")
TABLE_PATH = os.path.join(HERE, "sal_table.json")
APPROVED_F1 = os.path.join(REPO, "references", "approved", "VR Poker - R4 F1 - 2400x1792.png")
APPROVED_P1 = os.path.join(REPO, "references", "approved", "VR Poker - R4 P1 - 2400x1792.png")
OUT_DIR = os.path.join(REPO, "out", "work", "sal_alt", "moge2")


def sha256_file(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def make_f1_clean(f1_tile_rgb):
    """Remove cigar & smoke from F1 rest tile by mirroring viewer-left skin/lip/jaw cleanly."""
    h, w, _ = f1_tile_rgb.shape
    arr = f1_tile_rgb.astype(np.float32)
    bg = np.median(
        np.concatenate([arr[:20, :20].reshape(-1, 3), arr[:20, -20:].reshape(-1, 3)]),
        axis=0,
    )

    # Midline x ~ 344
    mid_x = 344.0
    yy, xx = np.mgrid[0:h, 0:w]

    # 1. Remove smoke ribbon on far viewer-right (outside head silhouette, x > 560, y < 560)
    # Build clean head mask on viewer-right from F1 silhouette table
    with open(TABLE_PATH, "r", encoding="utf-8") as f:
        tbl = json.load(f)
    sil = {int(k): v for k, v in tbl["f1_front"]["silhouette_by_row"].items()}

    # Smooth right edge across cigar rows 440..535 using mirrored left edge
    right_edge = np.zeros(h, dtype=np.float32)
    left_edge = np.zeros(h, dtype=np.float32)
    for y in range(h):
        if y in sil:
            left_edge[y] = float(sil[y][0])
            right_edge[y] = float(sil[y][1])
        else:
            left_edge[y] = 344.0
            right_edge[y] = 344.0

    # For rows 430..560, mirror left edge around mid_x to get clean jaw/cheek right edge without cigar
    clean_right = right_edge.copy()
    for y in range(430, min(h, 625)):
        if y in sil:
            mir_r = 2.0 * mid_x - left_edge[y]
            if 435 <= y <= 550:
                clean_right[y] = mir_r

    # Create mirrored image (viewer-left flipped to viewer-right around mid_x=344)
    x_src = np.clip(np.round(2.0 * mid_x - xx).astype(np.int32), 0, w - 1)
    mirrored = arr[yy, x_src]

    # Match tone of mirrored viewer-left skin to viewer-right skin (since viewer-right is brighter!)
    patch_r = arr[350:420, 420:510]
    patch_l = arr[350:420, 178:268]
    gain = np.clip(patch_r.mean(axis=(0, 1)) / np.maximum(patch_l.mean(axis=(0, 1)), 1.0), 0.90, 1.32)
    mirrored_lit = np.clip(mirrored * gain[None, None, :], 0, 255)

    # Extract natural high-frequency skin/chin texture from mirrored viewer-left
    mir_low = np.stack([gaussian_filter(mirrored_lit[:, :, c], sigma=14.0) for c in range(3)], axis=-1)
    mir_hf = mirrored_lit - mir_low

    # Smooth warm skin base calibrated from real viewer-right cheek/chin/jaw skin
    cheek_warm = np.median(arr[355:395, 465:525].reshape(-1, 3), axis=0)
    chin_warm = np.median(arr[535:575, 290:360].reshape(-1, 3), axis=0)
    jaw_warm = np.median(arr[555:585, 420:490].reshape(-1, 3), axis=0)
    ty = np.clip((yy - 415.0) / 155.0, 0.0, 1.0)[..., None]
    tx = np.clip((xx - 375.0) / 155.0, 0.0, 1.0)[..., None]
    outer_fill = (
        cheek_warm[None, None, :] * (1.0 - ty)
        + (chin_warm[None, None, :] * (1.0 - tx) + jaw_warm[None, None, :] * tx) * ty
    )

    # Blend mirrored anatomical lip/chin structure + natural skin pore HF so ZERO flat smeared dent appears!
    t_lip = np.clip((435.0 - xx) / 48.0, 0.0, 1.0) * np.clip(1.0 - np.abs(yy - 488.0) / 56.0, 0.0, 1.0)
    t_lip = t_lip * t_lip * (3.0 - 2.0 * t_lip)
    mirrored_warm = np.clip(mirrored_lit * 0.72 + outer_fill * 0.28, 0, 255)
    fill_skin = np.clip(
        outer_fill * (1.0 - t_lip[..., None]) + mirrored_warm * t_lip[..., None] + 0.55 * mir_hf,
        0,
        255,
    )

    # Tight mask covering cigar + its immediate cast shadow under lower lip corner, preserving clean center chin & dimple!
    cigar_mask = np.zeros((h, w), dtype=np.float32)
    pts_cigar = np.array(
        [
            [384, 444],
            [452, 428],
            [640, 444],
            [640, 562],
            [510, 565],
            [474, 606],
            [442, 586],
            [422, 545],
            [396, 514],
            [380, 488],
        ],
        dtype=np.int32,
    )
    cv2.fillPoly(cigar_mask, [pts_cigar], 1.0)
    cigar_mask = gaussian_filter(cigar_mask, sigma=6.5)
    cigar_mask = np.clip(cigar_mask * 1.38, 0.0, 1.0)

    # Inside clean head boundary, replace cigar with fill_skin; outside, replace with bg
    inside_clean = np.zeros((h, w), dtype=bool)
    for y in range(42, min(h, 645)):
        if y in sil:
            xl = int(left_edge[y])
            xr = int(clean_right[y])
            inside_clean[y, max(0, xl):min(w, xr + 1)] = True
    inside_clean[548:, :] = True

    out = arr.copy()
    # Replace smoke outside head on viewer-right (y < 548, x > clean_right + 3)
    smoke_mask = np.zeros((h, w), dtype=np.float32)
    for y in range(0, 548):
        xr = int(clean_right[y]) if y in sil else 344
        if xr < w - 1:
            smoke_mask[y, min(w, xr + 3):] = 1.0
    smoke_mask = gaussian_filter(smoke_mask, sigma=2.5)
    out = out * (1.0 - smoke_mask[..., None]) + bg[None, None, :] * smoke_mask[..., None]

    # Blend fill_skin into cigar zone inside head, and bg into cigar zone outside head
    cigar_in = cigar_mask * inside_clean.astype(np.float32)
    cigar_out = cigar_mask * (1.0 - inside_clean.astype(np.float32))
    out = out * (1.0 - cigar_in[..., None]) + fill_skin * cigar_in[..., None]
    out = out * (1.0 - cigar_out[..., None]) + bg[None, None, :] * cigar_out[..., None]

    return np.clip(out, 0, 255).astype(np.uint8)


def poisson_integrate_normals(normal_map, metric_z, valid_mask, alpha_anchor=0.0025):
    """Frankot-Chellappa / Screened Poisson integration of MoGe-2 normals + metric depth anchor.

    normal_map: (H, W, 3) camera-space normals (nx right, ny down, nz toward camera or away).
    metric_z:   (H, W) metric depth (smaller = closer to camera).
    Returns height map h(y, x) where LARGER = CLOSER to camera (positive forward protrusion).
    """
    h, w = metric_z.shape
    # Check sign convention of MoGe-2 normal: on nose/forehead facing camera, nz sign
    nz_med = float(np.median(normal_map[valid_mask, 2]))
    sgn = 1.0 if nz_med > 0 else -1.0
    nx = normal_map[..., 0] * sgn
    ny = normal_map[..., 1] * sgn
    nz = np.maximum(np.abs(normal_map[..., 2]), 0.25)

    # Surface z_height(x, y): normal ~ (-dh/dx, -dh/dy, 1) -> dh/dx = -nx/nz, dh/dy = -ny/nz
    # Verify sign against metric_z gradient!
    h_metric = -metric_z.copy()
    h_metric[~valid_mask] = np.median(h_metric[valid_mask])
    h_metric = h_metric - np.median(h_metric[valid_mask])

    gx_m = np.gradient(h_metric, axis=1)
    gy_m = np.gradient(h_metric, axis=0)
    p = np.clip(-nx / nz, -2.5, 2.5)
    q = np.clip(-ny / nz, -2.5, 2.5)

    # Auto-verify gradient sign alignment with metric depth
    corr_x = float(np.mean(p[valid_mask] * gx_m[valid_mask]))
    corr_y = float(np.mean(q[valid_mask] * gy_m[valid_mask]))
    if corr_x < 0:
        p = -p
    if corr_y < 0:
        q = -q

    # Scale p, q to match metric_z units (meters per pixel)
    # Estimate meters-per-pixel from ratio of gradient norms inside face center
    p_std = float(np.std(p[valid_mask]))
    g_std = float(np.std(gx_m[valid_mask]))
    mpp_est = g_std / max(p_std, 1e-6)
    p *= mpp_est
    q *= mpp_est

    # Zero gradients outside valid mask (softly)
    w_mask = gaussian_filter(valid_mask.astype(np.float32), sigma=3.0)
    p *= w_mask
    q *= w_mask

    # Screened Poisson in Fourier domain (mirror-padded to avoid wrap-around)
    p_pad = np.pad(p, ((0, h), (0, w)), mode="reflect")
    q_pad = np.pad(q, ((0, h), (0, w)), mode="reflect")
    hm_pad = np.pad(h_metric, ((0, h), (0, w)), mode="reflect")

    H2, W2 = p_pad.shape
    fy = np.fft.fftfreq(H2)[:, None] * 2.0 * np.pi
    fx = np.fft.fftfreq(W2)[None, :] * 2.0 * np.pi

    P = np.fft.fft2(p_pad)
    Q = np.fft.fft2(q_pad)
    HM = np.fft.fft2(hm_pad)

    # Minimize ||dh/dx - p||^2 + ||dh/dy - q||^2 + alpha * ||h - h_metric||^2
    denom = fx**2 + fy**2 + alpha_anchor
    num = -1j * fx * P - 1j * fy * Q + alpha_anchor * HM
    H_hat = num / denom
    h_rec = np.real(np.fft.ifft2(H_hat))[:h, :w].astype(np.float32)
    return h_rec


def run_moge2(sess, img_rgb, num_tokens=1400):
    arr = img_rgb.astype(np.float32) / 255.0
    inp = np.transpose(arr, (2, 0, 1))[None, ...]
    t0 = time.time()
    points, normal, mask, scale = sess.run(
        None,
        {"image": inp, "num_tokens": np.array(num_tokens, dtype=np.int64)},
    )
    dt = time.time() - t0
    return points[0], normal[0], mask[0], float(scale[0]), dt


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    if not os.path.isfile(MODEL_PATH):
        raise SystemExit(f"Missing MoGe-2 model at {MODEL_PATH}")

    f1_full = Image.open(APPROVED_F1).convert("RGB")
    f1_tile = np.asarray(f1_full.crop((250, 60, 950, 800)))
    f1_clean = make_f1_clean(f1_tile)
    Image.fromarray(f1_clean).save(os.path.join(OUT_DIR, "f1_clean.png"))

    p1_full = Image.open(APPROVED_P1).convert("RGB")
    with open(TABLE_PATH, "r", encoding="utf-8") as f:
        tbl = json.load(f)
    sbox = tbl["p1_side"]["cut_box"]  # [1090, 150, 1460, 510]
    scale_s = 600.0 / float(sbox[2] - sbox[0])
    p1_h_s = int(round((sbox[3] - sbox[1]) * scale_s))
    y_off = (600 - p1_h_s) // 2
    p1_side_im = Image.new("RGB", (600, 600), (218, 218, 218))
    p1_side_im.paste(
        p1_full.crop((sbox[0], sbox[1], sbox[2], sbox[3])).resize((600, p1_h_s), Image.Resampling.LANCZOS),
        (0, y_off),
    )
    p1_side = np.asarray(p1_side_im)

    bbox = tbl["p1_back"]["cut_box"]  # [1765, 150, 2135, 510]
    p1_back_im = Image.new("RGB", (600, 600), (218, 218, 218))
    p1_back_im.paste(
        p1_full.crop((bbox[0], bbox[1], bbox[2], bbox[3])).resize((600, p1_h_s), Image.Resampling.LANCZOS),
        (0, y_off),
    )
    p1_back = np.asarray(p1_back_im)

    sess = ort.InferenceSession(MODEL_PATH, providers=["CPUExecutionProvider"])

    # Run on F1 clean, P1 side, P1 back
    pts_f1, nrm_f1, msk_f1, sc_f1, dt_f1 = run_moge2(sess, f1_clean, num_tokens=1400)
    pts_p1s, nrm_p1s, msk_p1s, sc_p1s, dt_p1s = run_moge2(sess, p1_side, num_tokens=1200)
    pts_p1b, nrm_p1b, msk_p1b, sc_p1b, dt_p1b = run_moge2(sess, p1_back, num_tokens=1200)

    # Foreground masks by background color difference
    def fg_mask(rgb, thr=16.0):
        a = rgb.astype(np.float32)
        bg = np.median(np.concatenate([a[:15, :15].reshape(-1, 3), a[:15, -15:].reshape(-1, 3)]), axis=0)
        return np.abs(a - bg).max(axis=-1) > thr

    fm_f1 = fg_mask(f1_clean, 16.0)
    fm_p1s = fg_mask(p1_side, 18.0)
    fm_p1b = fg_mask(p1_back, 18.0)

    # Screened Poisson integration of normals + metric depth
    rel_f1 = poisson_integrate_normals(nrm_f1, pts_f1[..., 2], fm_f1, alpha_anchor=0.0020)
    rel_p1s = poisson_integrate_normals(nrm_p1s, pts_p1s[..., 2], fm_p1s, alpha_anchor=0.0025)
    rel_p1b = poisson_integrate_normals(nrm_p1b, pts_p1b[..., 2], fm_p1b, alpha_anchor=0.0025)

    # Calibrate F1 relief to Sal table P1 side depths (nose_tip vs brow vs eye_centre)
    # At F1 rest tile: brow_center=(344, 240), nose_tip=(344, 368), eye_L=(253, 288), eye_R=(442, 285)
    # In sal_table P1 side: brow Y=-0.0243, nose_tip Y=-0.0502 (diff = +0.0259 m forward)
    # Also remove any linear vertical tilt so chin=(344, 578) sits at Y=-0.0277 (3.4 mm ahead of brow)
    v_brow = float(np.median(rel_f1[232:248, 336:352]))
    v_nose = float(np.median(rel_f1[358:374, 336:352]))
    v_chin = float(np.median(rel_f1[568:586, 336:352]))
    v_fh = float(np.median(rel_f1[140:160, 336:352]))

    # Remove linear vertical tilt across forehead->brow->chin
    # Target forward protrusion (-Y): forehead=+0.0009, brow=+0.0243, nose_tip=+0.0502, chin=+0.0277
    scale_cal = (0.0502 - 0.0243) / max(v_nose - v_brow, 1e-5)
    rel_cal = (rel_f1 - v_brow) * scale_cal + 0.0243
    # Measure chin after scale and apply gentle linear tilt around brow row (240)
    chin_now = float(np.median(rel_cal[568:586, 336:352]))
    tilt_per_row = (0.0277 - chin_now) / (578.0 - 240.0)
    yy = np.arange(rel_cal.shape[0], dtype=np.float32)[:, None]
    rel_cal = rel_cal + (yy - 240.0) * tilt_per_row
    # Re-anchor nose tip protrusion to 0.0502 m
    v_nose2 = float(np.median(rel_cal[358:374, 336:352]))
    v_brow2 = float(np.median(rel_cal[232:248, 336:352]))
    s2 = (0.0502 - 0.0243) / max(v_nose2 - v_brow2, 1e-5)
    rel_cal = (rel_cal - v_brow2) * s2 + 0.0243
    rel_cal = gaussian_filter(rel_cal, sigma=0.9)

    np.save(os.path.join(OUT_DIR, "f1_moge2_relief.npy"), rel_cal.astype(np.float32))
    np.save(os.path.join(OUT_DIR, "f1_moge2_normal.npy"), nrm_f1.astype(np.float32))
    np.save(os.path.join(OUT_DIR, "f1_moge2_mask.npy"), fm_f1)
    np.save(os.path.join(OUT_DIR, "p1_side_relief.npy"), rel_p1s.astype(np.float32))
    np.save(os.path.join(OUT_DIR, "p1_side_normal.npy"), nrm_p1s.astype(np.float32))
    np.save(os.path.join(OUT_DIR, "p1_back_relief.npy"), rel_p1b.astype(np.float32))

    # Save debug visualizations
    lo, hi = np.percentile(rel_cal[fm_f1], [2, 99])
    vis = np.clip((rel_cal - lo) / max(hi - lo, 1e-5) * 255.0, 0, 255).astype(np.uint8)
    Image.fromarray(vis).save(os.path.join(OUT_DIR, "f1_relief_vis.png"))

    rec = dict(
        model="Ruicheng/moge-2-vits-normal-onnx/model.onnx",
        license="MIT (Microsoft MoGe) + Apache-2.0 (DINOv2-Small)",
        size_bytes=os.path.getsize(MODEL_PATH),
        sha256=sha256_file(MODEL_PATH),
        runtime_s=dict(f1=round(dt_f1, 2), p1_side=round(dt_p1s, 2), p1_back=round(dt_p1b, 2)),
        calibration_m=dict(
            brow=round(float(np.median(rel_cal[232:248, 336:352])), 4),
            nose_tip=round(float(np.median(rel_cal[358:374, 336:352])), 4),
            chin=round(float(np.median(rel_cal[568:586, 336:352])), 4),
            forehead=round(float(np.median(rel_cal[140:160, 336:352])), 4),
        ),
    )
    with open(os.path.join(OUT_DIR, "model_record.json"), "w", encoding="utf-8") as f:
        json.dump(rec, f, indent=2)
    print(json.dumps(rec, indent=2))


if __name__ == "__main__":
    main()
