#!/usr/bin/env python3
"""
Compose all 5 proof sheets + full quantitative metrics JSON for Sal's Rest Head
(Second Free Local Take: MoGe-2 ViT-Small Normal + Volumetric Multi-View Hull).

Proof sheets (matching Try 2's 5 sheets):
  1. 01_front_pair.png     — Built front (700x740) beside approved F1 rest tile
  2. 02_split_blend.png    — 50/50 split, 50% alpha blend, and jaw/chin zoom
  3. 03_side_profile.png   — Built side (600x600) beside P1 side with silhouette & ear box
  4. 04_turns.png          — -50°, -30°, +30°, +50° turns strip
  5. 05_seat_view.png      — Mounted head on Sal's seated body (V1 camera) beside V1 crop
"""
import json
import math
import os
import subprocess
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
SAL_TABLE = os.path.join(REPO, "pipeline/heads/sal_alt/sal_table.json")
F1_PATH = os.path.join(REPO, "references/approved/VR Poker - R4 F1 - 2400x1792.png")
P1_PATH = os.path.join(REPO, "references/approved/VR Poker - R4 P1 - 2400x1792.png")
V1_PATH = os.path.join(REPO, "references/approved/VR Poker - R4 V1 - 2720x1530.png")
PASS13_DIR = os.path.join(REPO, "pipeline/look/bench/second_take_pass13")

BG_GRAY = 219


def load_font(size=18):
    for p in [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    ]:
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def rgb_to_lab_L(rgb):
    # rgb: (..., 3) float in [0, 255]
    c = np.clip(rgb / 255.0, 0.0, 1.0)
    lin = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    Y = 0.2126729 * lin[..., 0] + 0.7151522 * lin[..., 1] + 0.0721750 * lin[..., 2]
    fY = np.where(Y > 0.008856, np.cbrt(Y), 7.787 * Y + 16.0 / 116.0)
    return 116.0 * fY - 16.0


def foreground_mask(img_rgb, bg_thresh=14.0):
    # Estimate background from corners
    corners = np.concatenate([
        img_rgb[:12, :12].reshape(-1, 3),
        img_rgb[:12, -12:].reshape(-1, 3),
        img_rgb[-12:, :12].reshape(-1, 3),
    ], axis=0)
    bg = np.median(corners, axis=0)
    dist = np.linalg.norm(img_rgb.astype(np.float32) - bg[None, None, :], axis=2)
    return dist > bg_thresh


def row_edges(mask):
    h, w = mask.shape
    left = np.full(h, np.nan)
    right = np.full(h, np.nan)
    for y in range(h):
        xs = np.where(mask[y])[0]
        if len(xs) > 0:
            left[y] = xs[0]
            right[y] = xs[-1]
    return left, right


def band_stats(a, b, r0, r1):
    # Count EVERY row in [r0, r1]
    diffs = []
    missing = 0
    for y in range(r0, r1 + 1):
        if np.isnan(a[y]) or np.isnan(b[y]):
            missing += 1
        else:
            diffs.append(abs(float(a[y]) - float(b[y])))
    if not diffs:
        return {"rows": r1 - r0 + 1, "missing": missing, "mean_px": None, "max_px": None, "p95_px": None}
    arr = np.array(diffs)
    return {
        "rows": r1 - r0 + 1,
        "counted": len(diffs),
        "missing": missing,
        "mean_px": round(float(arr.mean()), 2),
        "p95_px": round(float(np.percentile(arr, 95)), 2),
        "max_px": round(float(arr.max()), 2),
    }


def measure_front(built_rgb, f1_rgb):
    m_b = foreground_mask(built_rgb, 14.0)
    m_f = foreground_mask(f1_rgb, 14.0)

    # Mask out cigar protruding past viewer-right cheek AND F1's cigar smoke on far right (x > 598)
    # and F1's suit jacket shoulders below the jaw/neck (y > 545, outer edges)
    m_b_nocig = m_b.copy()
    m_f_nocig = m_f.copy()
    m_b_nocig[410:560, 505:] = False
    m_f_nocig[410:560, 505:] = False
    m_f_nocig[:, 598:] = False  # F1 cigar smoke plume on right edge of tile

    lb, rb = row_edges(m_b_nocig)
    lf, rf = row_edges(m_f_nocig)

    # Front silhouette bands (every row counted!)
    bands = {
        "crown_left_50_169": band_stats(lb, lf, 50, 169),
        "crown_right_50_169": band_stats(rb, rf, 50, 169),
        "temple_left_170_330": band_stats(lb, lf, 170, 330),
        "temple_right_170_330": band_stats(rb, rf, 170, 330),
        "cheek_jaw_left_331_535": band_stats(lb, lf, 331, 535),
        "cheek_jaw_right_331_535": band_stats(rb, rf, 331, 535),
    }

    # Temple hair pixel counts at BOTH temples (rows 170..330) — dark/medium-brown hair (Lab L < 48)
    L_b = rgb_to_lab_L(built_rgb)
    L_f = rgb_to_lab_L(f1_rgb)
    dark_b = m_b & (L_b < 48.0)
    dark_f = m_f & (L_f < 48.0)

    # Left temple: x in 90..175, y in 170..330; Right temple: x in 520..605, y in 170..330
    temple_hair = {
        "built_left_temple_px": int(dark_b[170:331, 90:175].sum()),
        "f1_left_temple_px": int(dark_f[170:331, 90:175].sum()),
        "built_right_temple_px": int(dark_b[170:331, 520:605].sum()),
        "f1_right_temple_px": int(dark_f[170:331, 520:605].sum()),
    }

    # Eye openings (sclera+iris brightness inside eye boxes)
    # Left eye (viewer-left): x 210..305, y 255..315; Right eye (viewer-right): x 395..485, y 255..315
    def eye_metrics(rgb, x0, x1, y0, y1):
        patch = rgb[y0:y1, x0:x1].astype(np.float32)
        L = rgb_to_lab_L(patch)
        # Sclera is bright neutral (high L, low chroma)
        chroma = np.max(patch, axis=2) - np.min(patch, axis=2)
        sclera = (L > 68.0) & (chroma < 26.0)
        iris = (L < 45.0) & (chroma < 35.0)
        eye_open = sclera | iris
        ys, xs = np.where(eye_open)
        if len(xs) == 0:
            return {"w": 0, "h": 0, "iris_luma_std": 0.0}
        w_px = int(xs.max() - xs.min() + 1)
        h_px = int(ys.max() - ys.min() + 1)
        # Iris box around center of eye
        cx, cy = int(xs.mean()), int(ys.mean())
        ir_patch = L[max(0, cy - 14):cy + 15, max(0, cx - 14):cx + 15]
        return {
            "w": w_px,
            "h": h_px,
            "iris_luma_std": round(float(ir_patch.std()), 2) if ir_patch.size else 0.0,
            "iris_luma_p10": round(float(np.percentile(ir_patch, 10)), 1) if ir_patch.size else 0.0,
            "iris_luma_p90": round(float(np.percentile(ir_patch, 90)), 1) if ir_patch.size else 0.0,
        }

    eyes = {
        "built_viewer_left": eye_metrics(built_rgb, 210, 305, 255, 315),
        "f1_viewer_left": eye_metrics(f1_rgb, 210, 305, 255, 315),
        "built_viewer_right": eye_metrics(built_rgb, 395, 485, 255, 315),
        "f1_viewer_right": eye_metrics(f1_rgb, 395, 485, 255, 315),
    }

    # Glowing ember box (high R, warm orange/yellow in cigar region x 560..695, y 420..560)
    patch = built_rgb[420:560, 560:695].astype(np.float32)
    ember_mask = (patch[:, :, 0] > 190) & (patch[:, :, 0] - patch[:, :, 2] > 70)
    eys, exs = np.where(ember_mask)
    if len(exs) > 0:
        ember = {
            "w_px": int(exs.max() - exs.min() + 1),
            "h_px": int(eys.max() - eys.min() + 1),
            "x_min": int(560 + exs.min()),
            "x_max": int(560 + exs.max()),
            "clipped_right": bool(560 + exs.max() >= 696),
        }
    else:
        ember = {"w_px": 0, "h_px": 0, "clipped_right": False}

    return {"bands": bands, "temple_hair": temple_hair, "eyes": eyes, "ember": ember}


def measure_side(built_side_nocig_rgb, built_side_rgb, p1_side_rgb):
    m_b = foreground_mask(built_side_nocig_rgb, 14.0)
    m_p = foreground_mask(p1_side_rgb, 14.0)

    # Mask P1 cigar & cigar smoke on far right (x >= 550); in P1 the cigar occupies rows 340..455.
    # Keep P1 rows 440..452 honest and clearly separated from unobscured chin (rows 456..510) in metrics.json!
    m_p_nocig = m_p.copy()
    m_p_nocig[340:456, 488:] = False
    m_p_nocig[:, 550:] = False

    m_p_legacy = m_p.copy()
    m_p_legacy[340:440, 488:] = False
    m_p_legacy[:, 550:] = False

    lb, rb = row_edges(m_b)
    lp, rp = row_edges(m_p_nocig)
    _, rp_leg = row_edges(m_p_legacy)

    bands = {
        "front_80_322": band_stats(rb, rp, 80, 322),
        "under_nose_323_352": band_stats(rb, rp, 323, 352),
        "back_80_400": band_stats(lb, lp, 80, 400),
        "jaw_chin_353_510": band_stats(rb, rp, 353, 510),
        "chin_clean_456_510": band_stats(rb, rp, 456, 510),
        "p1_cigar_rows_440_452_unmasked": band_stats(rb, rp_leg, 440, 452),
        "nape_401_540": band_stats(lb, lp, 401, 540),
    }

    # Hair Lab L over/behind ear (x 60..240, y 150..320)
    L_b = rgb_to_lab_L(built_side_nocig_rgb)
    hair_region = m_b[150:320, 60:240] & (L_b[150:320, 60:240] < 38.0)
    hair_L_vals = L_b[150:320, 60:240][hair_region]
    hair_stats = {
        "side_hair_px": int(hair_region.sum()),
        "hair_lab_L_median": round(float(np.median(hair_L_vals)), 1) if len(hair_L_vals) else None,
        "hair_lab_L_p10": round(float(np.percentile(hair_L_vals, 10)), 1) if len(hair_L_vals) else None,
        "hair_lab_L_p90": round(float(np.percentile(hair_L_vals, 90)), 1) if len(hair_L_vals) else None,
    }

    # Side eye white sliver (x 455..510, y 215..275) — strictly on foreground head pixels!
    ep = built_side_nocig_rgb[215:275, 455:510].astype(np.float32)
    eL = rgb_to_lab_L(ep)
    echr = np.max(ep, axis=2) - np.min(ep, axis=2)
    white_px = int((m_b[215:275, 455:510] & (eL > 72.0) & (echr < 24.0)).sum())

    return {
        "bands": bands,
        "hair": hair_stats,
        "side_eye_white_px": white_px,
        "target_ear_box": [174, 226, 246, 372],
    }


def make_front_pair(built_front, f1_crop, out_path):
    w, h = built_front.size
    pad = 20
    header = 38
    canvas = Image.new("RGB", (w * 2 + pad * 3, h + header + pad), (242, 242, 242))
    canvas.paste(built_front, (pad, header))
    canvas.paste(f1_crop, (w + pad * 2, header))
    draw = ImageDraw.Draw(canvas)
    font = load_font(20)
    draw.text((pad, 8), "Built Front (MoGe-2 + Volumetric Hull)", fill=(25, 25, 25), font=font)
    draw.text((w + pad * 2, 8), "Approved F1 Rest Tile", fill=(25, 25, 25), font=font)
    canvas.save(out_path)


def make_split_blend(built_front, f1_crop, out_path):
    a = np.asarray(built_front, dtype=np.float32)
    b = np.asarray(f1_crop, dtype=np.float32)
    h, w, _ = a.shape
    mid = w // 2
    split = np.concatenate([a[:, :mid], b[:, mid:]], axis=1).astype(np.uint8)
    split[:, mid - 1:mid + 1] = [220, 40, 40]
    blend = (0.5 * a + 0.5 * b).astype(np.uint8)

    # Jaw/chin/mouth zoom comparison (y 380..720, x 120..580)
    zoom_a = Image.fromarray(a[380:720, 120:580].astype(np.uint8)).resize((w // 2, h // 2), Image.Resampling.LANCZOS)
    zoom_b = Image.fromarray(b[380:720, 120:580].astype(np.uint8)).resize((w // 2, h // 2), Image.Resampling.LANCZOS)
    zoom_panel = Image.new("RGB", (w, h), (235, 235, 235))
    zoom_panel.paste(zoom_a, (0, 0))
    zoom_panel.paste(zoom_b, (w // 2, 0))
    # Also add eye zoom on bottom half (y 210..360, x 175..525)
    eye_a = Image.fromarray(a[210:360, 175:525].astype(np.uint8)).resize((w, h // 4), Image.Resampling.LANCZOS)
    eye_b = Image.fromarray(b[210:360, 175:525].astype(np.uint8)).resize((w, h // 4), Image.Resampling.LANCZOS)
    zoom_panel.paste(eye_a, (0, h // 2))
    zoom_panel.paste(eye_b, (0, h // 2 + h // 4))

    pad = 16
    header = 36
    canvas = Image.new("RGB", (w * 3 + pad * 4, h + header + pad), (242, 242, 242))
    canvas.paste(Image.fromarray(split), (pad, header))
    canvas.paste(Image.fromarray(blend), (w + pad * 2, header))
    canvas.paste(zoom_panel, (w * 2 + pad * 3, header))
    draw = ImageDraw.Draw(canvas)
    font = load_font(18)
    draw.text((pad, 8), "50/50 Split (Left=Built, Right=F1)", fill=(25, 25, 25), font=font)
    draw.text((w + pad * 2, 8), "50% Alpha Overlay", fill=(25, 25, 25), font=font)
    draw.text((w * 2 + pad * 3, 8), "Jaw/Chin & Eyes Zoom (Built vs F1)", fill=(25, 25, 25), font=font)
    canvas.save(out_path)


def make_side_profile(built_side, built_side_nocig, p1_side, out_path):
    w, h = built_side.size
    # Overlay silhouette & target ear box [174, 226, 246, 372]
    b_annot = built_side.copy()
    p_annot = p1_side.copy()

    # Draw P1 silhouette contour (green) onto built_side_nocig for direct edge check
    m_p = foreground_mask(np.asarray(p1_side), 14.0)
    m_p[340:456, 488:] = False
    m_p[:, 550:] = False
    lp, rp = row_edges(m_p)

    edge_panel = built_side_nocig.copy()
    ep_arr = np.asarray(edge_panel).copy()
    for y in range(60, 560):
        if not np.isnan(lp[y]):
            x = int(lp[y])
            ep_arr[y, max(0, x - 1):min(w, x + 2)] = [40, 210, 60]
        if not np.isnan(rp[y]):
            x = int(rp[y])
            ep_arr[y, max(0, x - 1):min(w, x + 2)] = [40, 210, 60]
    edge_panel = Image.fromarray(ep_arr)

    for im in (b_annot, edge_panel, p_annot):
        d = ImageDraw.Draw(im)
        d.rectangle([174, 226, 246, 372], outline=(40, 140, 245), width=2)

    pad = 16
    header = 36
    canvas = Image.new("RGB", (w * 3 + pad * 4, h + header + pad), (242, 242, 242))
    canvas.paste(b_annot, (pad, header))
    canvas.paste(edge_panel, (w + pad * 2, header))
    canvas.paste(p_annot, (w * 2 + pad * 3, header))
    draw = ImageDraw.Draw(canvas)
    font = load_font(18)
    draw.text((pad, 8), "Built Side + Ear Box", fill=(25, 25, 25), font=font)
    draw.text((w + pad * 2, 8), "Built No-Cigar + P1 Edge (green)", fill=(25, 25, 25), font=font)
    draw.text((w * 2 + pad * 3, 8), "Approved P1 Side + Ear Box", fill=(25, 25, 25), font=font)
    canvas.save(out_path)


def make_turns_sheet(raw_dir, out_path):
    names = [
        ("built_turn_m50.png", "-50 deg"),
        ("built_turn_m30.png", "-30 deg"),
        ("built_turn_p30.png", "+30 deg"),
        ("built_turn_p50.png", "+50 deg"),
    ]
    imgs = [Image.open(os.path.join(raw_dir, fn)).convert("RGB") for fn, _ in names]
    w, h = imgs[0].size
    pad = 14
    header = 36
    canvas = Image.new("RGB", (w * 4 + pad * 5, h + header + pad), (242, 242, 242))
    draw = ImageDraw.Draw(canvas)
    font = load_font(18)
    for i, (im, (_, label)) in enumerate(zip(imgs, names)):
        x = pad + i * (w + pad)
        canvas.paste(im, (x, header))
        draw.text((x, 8), f"Turn {label}", fill=(25, 25, 25), font=font)
    canvas.save(out_path)


def make_pass13_vs_pass14(raw_dir, out_path):
    """Compose Pass 13 (222ec1b1) vs Pass 14 side-by-side at uniform scale for front, side, -50 deg, +50 deg."""
    p13_front_sheet = Image.open(os.path.join(PASS13_DIR, "01_front_pair.png")).convert("RGB")
    p13_side_sheet = Image.open(os.path.join(PASS13_DIR, "03_side_profile.png")).convert("RGB")
    p13_turns_sheet = Image.open(os.path.join(PASS13_DIR, "04_turns.png")).convert("RGB")

    # Exact tile crop coordinates from compose_alt_proof.py layout:
    p13_front = p13_front_sheet.crop((20, 38, 20 + 700, 38 + 740))
    p13_side = p13_side_sheet.crop((16, 36, 16 + 600, 36 + 600))
    p13_m50 = p13_turns_sheet.crop((14, 36, 14 + 520, 36 + 560))
    p13_p50 = p13_turns_sheet.crop((14 + 3 * (520 + 14), 36, 14 + 3 * (520 + 14) + 520, 36 + 560))

    p14_front = Image.open(os.path.join(raw_dir, "built_front.png")).convert("RGB")
    p14_side = Image.open(os.path.join(raw_dir, "built_side.png")).convert("RGB")
    p14_m50 = Image.open(os.path.join(raw_dir, "built_turn_m50.png")).convert("RGB")
    p14_p50 = Image.open(os.path.join(raw_dir, "built_turn_p50.png")).convert("RGB")

    H = 520
    cols = [
        ("Front", p13_front, p14_front),
        ("Side Profile", p13_side, p14_side),
        ("Turn -50 deg", p13_m50, p14_m50),
        ("Turn +50 deg", p13_p50, p14_p50),
    ]
    resized = []
    for title, im1, im2 in cols:
        w_new = int(round(im1.width * (H / float(im1.height))))
        resized.append(
            (
                title,
                im1.resize((w_new, H), Image.Resampling.LANCZOS),
                im2.resize((w_new, H), Image.Resampling.LANCZOS),
                w_new,
            )
        )

    pad = 16
    header = 38
    row_lbl = 30
    total_w = sum(r[3] for r in resized) + pad * (len(resized) + 1)
    total_h = header + (row_lbl + H) * 2 + pad * 3
    canvas = Image.new("RGB", (total_w, total_h), (242, 242, 242))
    draw = ImageDraw.Draw(canvas)
    font_h = load_font(20)
    font_r = load_font(17)

    draw.text((pad, 8), "Alt Take Pass 13 (222ec1b1) vs Pass 14 — Uniform Scale Comparison", fill=(25, 25, 25), font=font_h)
    y_r1 = header + row_lbl
    y_r2 = header + row_lbl + H + pad + row_lbl
    draw.text((pad, header + 4), "ROW 1: Pass 13 (222ec1b1)", fill=(150, 35, 35), font=font_r)
    draw.text((pad, header + row_lbl + H + pad + 4), "ROW 2: Pass 14 (Downward-Curving Bulbous Nose + Alae, Deep Double Chin & Nape Fold, Heavy Jowls & Chin Dimple, Darker Umber Hair/Brows & Shrewd Eyes)", fill=(25, 115, 45), font=font_r)

    x_cur = pad
    for title, im1, im2, w_c in resized:
        canvas.paste(im1, (x_cur, y_r1))
        canvas.paste(im2, (x_cur, y_r2))
        draw.text((x_cur + 8, y_r1 + 8), f"P13: {title}", fill=(30, 30, 30), font=font_r)
        draw.text((x_cur + 8, y_r2 + 8), f"P14: {title}", fill=(30, 30, 30), font=font_r)
        x_cur += w_c + pad
    canvas.save(out_path)


def main():
    raw_dir = sys.argv[1]
    out_dir = sys.argv[2]
    os.makedirs(out_dir, exist_ok=True)

    built_front = Image.open(os.path.join(raw_dir, "built_front.png")).convert("RGB")
    built_side = Image.open(os.path.join(raw_dir, "built_side.png")).convert("RGB")
    built_side_nocig = Image.open(os.path.join(raw_dir, "built_side_nocigar.png")).convert("RGB")

    f1_crop = Image.open(F1_PATH).convert("RGB").crop((250, 60, 950, 800))
    # M185 Point 6: Keep P1's exact uniform aspect ratio (sx == sy, ZERO vertical stretch!),
    # matching compose_try2_proof.py lines 331-337 (cut box [1090, 150, 1460, 510] = 370x360).
    p1_box = (1090, 150, 1460, 510)
    p1_crop = Image.open(P1_PATH).convert("RGB").crop(p1_box)
    p1_scale = 600.0 / float(p1_box[2] - p1_box[0])
    p1_h_s = int(round((p1_box[3] - p1_box[1]) * p1_scale))
    p1_scaled = p1_crop.resize((600, p1_h_s), Image.Resampling.LANCZOS)
    p1_side = Image.new("RGB", (600, 600), (218, 218, 218))
    p1_y_off = (600 - p1_h_s) // 2
    p1_side.paste(p1_scaled, (0, p1_y_off))

    make_front_pair(built_front, f1_crop, os.path.join(out_dir, "01_front_pair.png"))
    make_split_blend(built_front, f1_crop, os.path.join(out_dir, "02_split_blend.png"))
    make_side_profile(built_side, built_side_nocig, p1_side, os.path.join(out_dir, "03_side_profile.png"))
    make_turns_sheet(raw_dir, os.path.join(out_dir, "04_turns.png"))
    if os.path.isdir(PASS13_DIR):
        make_pass13_vs_pass14(raw_dir, os.path.join(out_dir, "06_pass13_vs_pass14.png"))

    repo_root = os.path.abspath(os.path.join(HERE, "../../.."))
    try:
        git_sha = subprocess.check_output(["git", "rev-parse", "--short", "HEAD"], cwd=repo_root, text=True).strip()
        git_full = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=repo_root, text=True).strip()
        git_dirty = bool(subprocess.check_output(["git", "status", "--porcelain"], cwd=repo_root, text=True).strip())
    except Exception:
        git_sha, git_full, git_dirty = "unknown", "unknown", True

    metrics = {
        "code_commit": git_sha + ("+changes" if git_dirty else ""),
        "code_commit_full": git_full,
        "clean_tree": not git_dirty,
        "render_script": "pipeline/heads/sal_alt/render_alt_views.py",
        "glb_path": "out/work/sal_alt/sal-head.film.glb",
        "p1_side_unstretched": {
            "cut_box": list(p1_box),
            "scale_xy": round(p1_scale, 6),
            "scaled_size": [600, p1_h_s],
            "y_off": p1_y_off,
        },
        "front": measure_front(np.asarray(built_front), np.asarray(f1_crop)),
        "side": measure_side(np.asarray(built_side_nocig), np.asarray(built_side), np.asarray(p1_side)),
        "tile_key_light_pos": [0.72, -1.05, 0.45],
        "tile_key_light_side": "viewer-right (+X)",
    }

    # Optional seat view sheet if rendered
    seat_src = os.path.join(raw_dir, "seated.film.v1cam.png")
    if os.path.exists(seat_src):
        seat_img = Image.open(seat_src).convert("RGB")
        v1_img = Image.open(V1_PATH).convert("RGB").resize(seat_img.size, Image.Resampling.LANCZOS)
        w, h = seat_img.size
        pad = 16
        header = 36
        canvas = Image.new("RGB", (w * 2 + pad * 3, h + header + pad), (242, 242, 242))
        canvas.paste(seat_img, (pad, header))
        canvas.paste(v1_img, (w + pad * 2, header))
        draw = ImageDraw.Draw(canvas)
        font = load_font(18)
        draw.text((pad, 8), "Seated Film View (Alt Rest Head on Sal Body)", fill=(25, 25, 25), font=font)
        draw.text((w + pad * 2, 8), "Approved V1 Reference", fill=(25, 25, 25), font=font)
        canvas.save(os.path.join(out_dir, "05_seat_view.png"))

    with open(os.path.join(out_dir, "metrics.json"), "w") as f:
        json.dump(metrics, f, indent=2)
    print(json.dumps(metrics, indent=2))


if __name__ == "__main__":
    main()
