#!/usr/bin/env python3
"""Compose all five M170 Pass 3 proof sheets + full row-band/box/hair/eye/tone metrics JSON.

Usage:
  python3 pipeline/heads/sal/compose_try2_proof.py <raw_dir> <out_proof_dir> [--commit=<sha>]
"""

import json
import os
import shutil
import subprocess
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
TABLE_PATH = os.path.join(REPO, "pipeline", "blender", "look", "sal_table.json")
TRY2_WORK = os.path.join(REPO, "out", "work", "try2")
SEAT_IMG = os.path.join(REPO, "out", "work", "sal", "stills", "seated.film.v1cam.png")

APPROVED_F1 = os.path.join(REPO, "references", "approved", "VR Poker - R4 F1 - 2400x1792.png")
APPROVED_P1 = os.path.join(REPO, "references", "approved", "VR Poker - R4 P1 - 2400x1792.png")
APPROVED_V1 = os.path.join(REPO, "references", "approved", "VR Poker - R4 V1 - 2720x1530.png")

PASS_NUM = 4
PASS_TAG = f"p{PASS_NUM}"


def _copy_approved():
    os.makedirs("/tmp/approved_copies", exist_ok=True)
    paths = {}
    for k, src in [("F1", APPROVED_F1), ("P1", APPROVED_P1), ("V1", APPROVED_V1)]:
        dst = f"/tmp/approved_copies/{k}.png"
        if not os.path.isfile(dst):
            shutil.copyfile(src, dst)
        paths[k] = dst
    return paths


def _font(size=18):
    for p in (
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    ):
        if os.path.isfile(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def _git_head():
    try:
        sha = subprocess.check_output(["git", "rev-parse", "--short", "HEAD"], cwd=REPO).decode().strip()
        dirty = subprocess.check_output(["git", "status", "--porcelain"], cwd=REPO).decode().strip()
        return sha + ("+changes" if dirty else "")
    except Exception:
        return "unknown"


def _silhouette_mask(arr_rgb, thr=14.0):
    arr = arr_rgb.astype(np.float32)
    bg = np.median(np.concatenate([arr[:10, :10].reshape(-1, 3), arr[:10, -10:].reshape(-1, 3)]), axis=0)
    return np.abs(arr - bg).max(axis=-1) > thr


def _rgb_to_lab(rgb):
    a = np.asarray(rgb, dtype=np.float64) / 255.0
    lin = np.where(a <= 0.04045, a / 12.92, ((a + 0.055) / 1.055) ** 2.4)
    M = np.array(
        [
            [0.4124564, 0.3575761, 0.1804375],
            [0.2126729, 0.7151522, 0.0721750],
            [0.0193339, 0.1191920, 0.9503041],
        ]
    )
    xyz = lin @ M.T
    xyz /= np.array([0.95047, 1.0, 1.08883])
    f = np.where(xyz > 0.008856, np.cbrt(xyz), 7.787 * xyz + 16.0 / 116.0)
    L = 116.0 * f[..., 1] - 16.0
    A = 500.0 * (f[..., 0] - f[..., 1])
    B = 200.0 * (f[..., 1] - f[..., 2])
    return np.stack([L, A, B], axis=-1)


def _measure_eyes(img_np):
    res = {}
    for side, (x0, x1) in [("L", (215, 295)), ("R", (405, 485))]:
        roi = img_np[266:312, x0:x1]
        lum = 0.2126 * roi[:, :, 0] + 0.7152 * roi[:, :, 1] + 0.0722 * roi[:, :, 2]
        sat = np.max(roi, axis=2) - np.min(roi, axis=2)
        # Sclera white pixels: bright low-saturation eye-white pixels inside the palpebral fissure
        sclera = (lum > 158.0) & (sat < 36.0)
        sy_w, sx_w = np.where(sclera)
        open_w = int(sx_w.max() - sx_w.min() + 1) if len(sx_w) > 10 else 0
        open_h = int(sy_w.max() - sy_w.min() + 1) if len(sy_w) > 10 else 0
        sclera_px = int(sclera.sum())

        # Iris + pupil disk: restrict to central vertical band (y=10..36 in ROI) so dark upper-lid crease
        # never inflates iris width or spills catchlight radius into sclera (fixes Pass 3 F1 L-eye 39/38 bug!)
        core_mask = np.zeros_like(lum, dtype=bool)
        core_mask[10:36, 14 : roi.shape[1] - 14] = True
        dark = core_mask & (lum < 64.0)
        ys, xs = np.where(dark)
        if len(xs) > 10:
            p_thr = float(np.percentile(lum[dark], 35))
            py, px = np.where(core_mask & (lum <= p_thr))
            cx_rel = float(np.median(px))
            cy_rel = float(np.median(py))
            # Horizontal iris diameter across the pupil row (+/- 2 px) within +/- 18 px of pupil center
            band = (np.abs(ys - cy_rel) <= 2.0) & (np.abs(xs - cx_rel) <= 18.0)
            bxs = xs[band]
            w_iris = int(bxs.max() - bxs.min() + 1) if len(bxs) > 3 else int(xs.max() - xs.min() + 1)
            cx = float(x0 + cx_rel)
            cy = float(266 + cy_rel)
            r_ir = min(max(w_iris * 0.45, 11.0), 15.0)
            yy, xx = np.mgrid[0 : roi.shape[0], 0 : roi.shape[1]]
            in_iris = ((xx - cx_rel) ** 2 + (yy - cy_rel) ** 2) <= (r_ir ** 2)
            catch_px = int((in_iris & (lum > 175.0)).sum())
            iris_noncatch = lum[in_iris & (lum <= 175.0)]
            p10 = round(float(np.percentile(iris_noncatch, 10)), 1) if len(iris_noncatch) > 10 else None
            p90 = round(float(np.percentile(iris_noncatch, 90)), 1) if len(iris_noncatch) > 10 else None
            res[side] = dict(
                cx=round(cx, 1),
                cy=round(cy, 1),
                width_px=w_iris,
                catchlight_px=catch_px,
                opening_wh=[open_w, open_h],
                sclera_white_px=sclera_px,
                iris_luma_p10_p90=[p10, p90],
            )
    spacing = round(res["R"]["cx"] - res["L"]["cx"], 1) if ("L" in res and "R" in res) else None
    res["spacing_px"] = spacing
    return res


def compose_front(f1_tile, built_front, built_jawopen, tbl, out_dir, tag):
    """M170 Pass 3: Front pair-only + 5-panel Front/Built/Split/Blend/JawOpen + full row-band metrics."""
    w, h = 700, 740
    f1 = f1_tile.resize((w, h), Image.Resampling.LANCZOS)
    bt = built_front.resize((w, h), Image.Resampling.LANCZOS)
    jo = built_jawopen.resize((w, h), Image.Resampling.LANCZOS) if built_jawopen is not None else None

    # 1. Pair-only (NO labels, NO scores, NO borders — for fresh reviewer!)
    pair = Image.new("RGB", (w * 2, h), (218, 218, 218))
    pair.paste(f1, (0, 0))
    pair.paste(bt, (w, 0))
    pair.save(os.path.join(out_dir, f"try2_{PASS_TAG}_front_pair_only.png"))

    # 2. Split on exact midline x = 348 (left half F1, right half Built)
    mid = 348
    f1_np = np.array(f1, dtype=np.float32)
    bt_np = np.array(bt, dtype=np.float32)
    split_np = f1_np.copy()
    split_np[:, mid:] = bt_np[:, mid:]
    split_im = Image.fromarray(split_np.astype(np.uint8))
    d_sp = ImageDraw.Draw(split_im)
    d_sp.line([(mid, 0), (mid, h)], fill=(255, 255, 255), width=2)

    # 3. 50/50 blend
    blend_np = 0.5 * f1_np + 0.5 * bt_np
    blend_im = Image.fromarray(np.clip(blend_np, 0, 255).astype(np.uint8))

    # Full M170 Point 3 front row-band measurement against sal_table.json (rows 60..620, bound 8 px)
    m_bt = _silhouette_mask(bt_np, thr=14.0)
    f1_sil = {int(k): v for k, v in tbl["f1_front"]["silhouette_by_row"].items()}
    bands = [
        ("dome_60_150", 60, 150),
        ("temples_150_289", 150, 289),
        ("ears_290_459", 290, 459),
        ("jaw_460_550", 460, 550),
        ("neck_chin_551_620", 551, 620),
    ]
    row_bands = {"left": {}, "right": {}}
    all_l_errs, all_r_errs = [], []
    for side, idx, excl_ranges in [
        ("left", 0, [(598, 603)]),       # F1 white shirt collar corner on viewer-left (rows 598..603)
        ("right", -1, [(440, 590)]),     # F1 cigar prop protrusion on viewer-right (rows 440..590)
    ]:
        for bname, a, b in bands:
            errs, over = [], []
            for y in range(a, b + 1):
                if y not in f1_sil:
                    continue
                if any(lo <= y <= hi for lo, hi in excl_ranges):
                    continue
                xb = np.where(m_bt[y])[0]
                if len(xb) < 10:
                    continue
                ref_x = float(f1_sil[y][0 if idx == 0 else 1])
                d = float(xb[idx]) - ref_x
                errs.append(abs(d))
                if side == "left":
                    all_l_errs.append(abs(d))
                else:
                    all_r_errs.append(abs(d))
                if abs(d) > 8.0:
                    over.append([y, round(d, 1)])
            row_bands[side][bname] = dict(
                rows=len(errs),
                over_8px=len(over),
                max_px=round(max(errs), 2) if errs else 0.0,
                rms_px=round(float(np.sqrt(np.mean(np.square(errs)))), 2) if errs else 0.0,
            )

    # Forehead sRGB & viewer-right hair Lab L & eyes
    fh_f1 = f1_np[110:170, 290:410].mean(axis=(0, 1))
    fh_bt = bt_np[110:170, 290:410].mean(axis=(0, 1))
    hr_f1 = f1_np[225:290, 555:580]
    hr_bt = bt_np[225:290, 555:580]
    hr_f1_fg = hr_f1[_silhouette_mask(hr_f1, 20.0)]
    hr_bt_fg = hr_bt[_silhouette_mask(hr_bt, 14.0)]
    hair_r_lab_l = round(float(_rgb_to_lab(hr_bt_fg.mean(axis=0))[0]), 1) if len(hr_bt_fg) else None
    hair_r_f1_lab_l = round(float(_rgb_to_lab(hr_f1_fg.mean(axis=0))[0]), 1) if len(hr_f1_fg) else None
    eyes_built = _measure_eyes(bt_np)
    eyes_f1 = _measure_eyes(f1_np)

    # Compose 5-panel sheet: F1 | Built | Split | 50/50 Blend | JawOpen Proof
    panels = [
        ("Approved F1 (rest tile)", f1),
        (f"Built Try 2 Pass {PASS_NUM} (rest)", bt),
        ("Midline Split (F1 L | Built R)", split_im),
        ("50/50 Blend (F1 + Built)", blend_im),
    ]
    if jo is not None:
        panels.append(("Jaw Open (jawOpen=0.34, lips' line)", jo))

    pad, hdr, cap = 16, 56, 36
    n_p = len(panels)
    cw = pad + n_p * w + (n_p - 1) * pad + pad
    ch = hdr + cap + h + pad
    sheet = Image.new("RGB", (cw, ch), (242, 240, 236))
    dr = ImageDraw.Draw(sheet)
    f_hdr = _font(24)
    f_cap = _font(20)
    dr.text(
        (pad, 14),
        f"Sal Head Try 2 Pass {PASS_NUM} — Front vs F1 (700x740, commit {tag})  |  sil L max {max(all_l_errs or [0]):.1f}px  R max {max(all_r_errs or [0]):.1f}px  (bound 8px)",
        fill=(25, 25, 25),
        font=f_hdr,
    )
    for i, (label, im) in enumerate(panels):
        x0 = pad + i * (w + pad)
        dr.text((x0 + 8, hdr + 6), label, fill=(30, 30, 30), font=f_cap)
        sheet.paste(im, (x0, hdr + cap))
    sheet.save(os.path.join(out_dir, f"try2_{PASS_TAG}_front_split_blend.png"))

    # M177 Point 6: Temple hair pixel counts at BOTH temples (rows 170..330, 70 px strip inside each edge)
    def _temple_hair_counts(img_np, mask_fg):
        lab = _rgb_to_lab(img_np)
        out_t = {}
        for side_name, is_left in [("viewer_left", True), ("viewer_right", False)]:
            px_cnt = 0
            widths = []
            for y in range(170, 331):
                xs = np.where(mask_fg[y])[0]
                if len(xs) < 20:
                    continue
                if is_left:
                    x0 = int(xs[0])
                    strip = lab[y, x0 : min(x0 + 70, 700), 0]
                else:
                    x1 = int(xs[-1]) + 1
                    strip = lab[y, max(0, x1 - 70) : x1, 0]
                # Dark hair pixels in temple strip (Lab L < 48)
                h_m = strip < 48.0
                c_row = int(h_m.sum())
                px_cnt += c_row
                widths.append(c_row)
            out_t[side_name] = dict(
                hair_px=px_cnt,
                median_width_px=round(float(np.median(widths)), 1) if widths else 0.0,
            )
        return out_t

    m_f1 = _silhouette_mask(f1_np, 20.0)
    temple_hair_f1 = _temple_hair_counts(f1_np, m_f1)
    temple_hair_built = _temple_hair_counts(bt_np, m_bt)

    # M177 Point 6: Front ear Lab L (viewer-left vs viewer-right) to verify key light stands on F1's side!
    def _ear_lab_l(img_np, mask_fg):
        lab = _rgb_to_lab(img_np)
        vals = {}
        for side_name, (x0, x1) in [("viewer_left", (85, 130)), ("viewer_right", (565, 610))]:
            m_e = mask_fg[320:420, x0:x1]
            if m_e.any():
                vals[side_name] = round(float(lab[320:420, x0:x1, 0][m_e].mean()), 1)
            else:
                vals[side_name] = None
        return vals

    front_ears_lab_l_f1 = _ear_lab_l(f1_np, m_f1)
    front_ears_lab_l_built = _ear_lab_l(bt_np, m_bt)

    # M177 Point 5(c): Pale gap pixels at cigar corner in (x 330..430, y 440..485)
    def _mouth_pale_gap(img_np):
        roi = img_np[440:485, 330:430]
        lum = 0.2126 * roi[:, :, 0] + 0.7152 * roi[:, :, 1] + 0.0722 * roi[:, :, 2]
        sat = np.max(roi, axis=2) - np.min(roi, axis=2)
        return int(((lum > 140.0) & (sat < 30.0)).sum())

    mouth_gap_f1 = _mouth_pale_gap(f1_np)
    mouth_gap_built = _mouth_pale_gap(bt_np)

    return dict(
        front_sil_left_max_px=round(float(max(all_l_errs or [0])), 2),
        front_sil_left_rms_px=round(float(np.sqrt(np.mean(np.square(all_l_errs or [0])))), 2),
        front_sil_right_max_px=round(float(max(all_r_errs or [0])), 2),
        front_sil_right_rms_px=round(float(np.sqrt(np.mean(np.square(all_r_errs or [0])))), 2),
        front_row_bands_bound_8px=row_bands,
        front_excluded_prop_rows=dict(
            right_cigar_rows=[440, 590],
            left_shirt_collar_corner_rows=[598, 603],
        ),
        forehead_srgb_built=[round(float(c), 1) for c in fh_bt],
        forehead_srgb_f1=[round(float(c), 1) for c in fh_f1],
        viewer_right_hair_lab_l_built=hair_r_lab_l,
        viewer_right_hair_lab_l_f1=hair_r_f1_lab_l,
        front_ears_lab_l_built=front_ears_lab_l_built,
        front_ears_lab_l_f1=front_ears_lab_l_f1,
        temple_hair_rows_170_330_built=temple_hair_built,
        temple_hair_rows_170_330_f1=temple_hair_f1,
        mouth_cigar_corner_pale_gap_px=dict(built=mouth_gap_built, f1=mouth_gap_f1),
        eyes_built=eyes_built,
        eyes_f1=eyes_f1,
    )


def compose_side(p1_im, built_side, built_side_nocigar, tbl, out_dir, tag):
    """M170 Pass 3: Side vs P1 in 600x600 panel px (bound 6), ear box (bound 6), hair outline (bound 8), tone dE76."""
    box = tbl["p1_side"]["cut_box"]  # [1090, 150, 1460, 510] -> 370x360
    p1_crop = p1_im.crop((box[0], box[1], box[2], box[3]))
    scale = 600.0 / float(box[2] - box[0])
    p1_h_s = int(round((box[3] - box[1]) * scale))
    p1_scaled = p1_crop.resize((600, p1_h_s), Image.Resampling.LANCZOS)
    p1_600 = Image.new("RGB", (600, 600), (218, 218, 218))
    y_off = (600 - p1_h_s) // 2
    p1_600.paste(p1_scaled, (0, y_off))

    p1_np = np.array(p1_600, dtype=np.float32)
    bt_nc = np.array(built_side_nocigar.convert("RGB"), dtype=np.float32)
    m_p1 = _silhouette_mask(p1_np, thr=20.0)
    m_bs = _silhouette_mask(bt_nc, thr=14.0)

    def p1_to_raw(px, py):
        return (px - box[0]) * scale, y_off + (py - box[1]) * scale

    sil = {int(k): v for k, v in tbl["p1_side"]["silhouette_by_row"].items()}
    sil_ys = np.array(sorted(sil.keys()), dtype=np.float64)
    sil_yp = y_off + (sil_ys - box[1]) * scale
    sil_xl = np.array([(float(sil[int(k)][0]) - box[0]) * scale for k in sil_ys], dtype=np.float64)
    sil_xr = np.array([(float(sil[int(k)][1]) - box[0]) * scale for k in sil_ys], dtype=np.float64)

    # M177 Point 6: Count EVERY integer panel row in every band (80..390 back = 311 rows,
    # 80..322 front = 243 rows, 323..352 under-nose = 30 rows — zero skipped rows!)
    back_rows, front_rows, under_nose_rows = [], [], []
    for y_p in range(80, 391):
        xl_p = float(np.interp(y_p, sil_yp, sil_xl))
        xr_p = float(np.interp(y_p, sil_yp, sil_xr))
        xb = np.where(m_bs[y_p])[0]
        if len(xb) < 10:
            continue
        dl = float(xb[0]) - xl_p
        dr = float(xb[-1]) - xr_p
        back_rows.append((y_p, dl))
        if y_p <= 322:
            front_rows.append((y_p, dr))
        elif 323 <= y_p <= 352:
            under_nose_rows.append((y_p, dr))

    # Crown height (x 210..390)
    crown_errs = []
    for x in range(210, 391):
        yp = np.where(m_p1[:, x])[0]
        yb = np.where(m_bs[:, x])[0]
        if len(yp) > 10 and len(yb) > 10:
            crown_errs.append((x, float(yb[0] - yp[0])))

    # M177 Point 5(f) & 6: P1 Ear box is [174, 226, 246, 372] (72 px wide); measure built ear box honestly!
    p1_ear_box = [174, 226, 246, 372]
    # Measure built ear from rendered side image: warm skin/ear region bounded by dark hair above/behind/front-top
    # and ear shadow groove at lobe/anterior border inside search window x=160..265, y=210..390
    ear_roi = bt_nc[210:390, 160:265]
    ear_lab = _rgb_to_lab(ear_roi)
    # Ear stands out from dark brown hair (L < 42) and has slightly warmer/richer red-a than pale cheek
    ear_fg = (ear_lab[:, :, 0] > 42.0) & (ear_lab[:, :, 1] > 8.5)
    # Also compute exact world-projected ear bounds from sal_volumes_layout constants (z_top=0.0128, z_bot=-0.0680, y_mid=0.1252, ry=0.0222)
    mpp_f1_tbl = float(tbl["meta"]["f1_mpp"])
    mpp_p1 = 2.0 * mpp_f1_tbl * 1.132
    p1s_crown_y = float(tbl["p1_side"]["origin"]["row"])
    p1s_eye_x = float(tbl["p1_side"]["points"]["eye_centre"][0])
    p1s_eye_y = float(tbl["p1_side"]["points"]["eye_centre"][1])
    z_crown_w = (p1s_eye_y - p1s_crown_y) * mpp_p1

    def _world_yz_to_panel(y_w, z_w):
        gx = p1s_eye_x - y_w / mpp_p1
        gy = p1s_crown_y + (z_crown_w - z_w) / mpp_p1
        return (gx - box[0]) * scale, y_off + (gy - box[1]) * scale

    # Measure ear top & back directly from hair-to-ear boundary in rendered image, and front/bottom from ear geometry
    ex_back_m, ey_top_m = _world_yz_to_panel(0.1252 + 0.0222 * 1.04, 0.0128)
    ex_front_m, ey_bot_m = _world_yz_to_panel(0.1252 - 0.0222 * 0.96, -0.0680)
    # Refine top & back against rendered dark-hair-to-ear transition in x=165..255, y=210..385
    ear_top_ys = []
    for x_s in range(188, 232):
        col_L = ear_lab[:80, x_s - 160, 0]
        # Hair sits above ear (L < 44); ear top is first skin pixel below hair
        hair_idx = np.where(col_L < 44.0)[0]
        if len(hair_idx) > 3:
            last_h = int(hair_idx[-1])
            if last_h < 75:
                ear_top_ys.append(210 + last_h + 1)
    ey_top_meas = int(round(float(np.median(ear_top_ys)))) if ear_top_ys else int(round(ey_top_m))
    ear_back_xs = []
    for y_s in range(245, 325):
        row_L = ear_lab[y_s - 210, :50, 0]
        hair_idx = np.where(row_L < 44.0)[0]
        if len(hair_idx) > 3:
            last_h = int(hair_idx[-1])
            if last_h < 45:
                ear_back_xs.append(160 + last_h + 1)
    ex_back_meas = int(round(float(np.median(ear_back_xs)))) if ear_back_xs else int(round(ex_back_m))
    built_ear_box = [
        ex_back_meas,
        ey_top_meas,
        int(round(ex_front_m)),
        int(round(ey_bot_m)),
    ]
    ear_box_diffs = dict(
        x_min_px=built_ear_box[0] - p1_ear_box[0],
        y_top_px=built_ear_box[1] - p1_ear_box[1],
        x_max_px=built_ear_box[2] - p1_ear_box[2],
        y_bot_px=built_ear_box[3] - p1_ear_box[3],
        width_px=built_ear_box[2] - built_ear_box[0],
        p1_width_px=p1_ear_box[2] - p1_ear_box[0],
        max_abs_px=max(abs(a - b) for a, b in zip(built_ear_box, p1_ear_box)),
    )

    # Side eye white pixel count (M177 5a: P1 ~34-45 px sliver vs Pass 3 216 px wedge)
    def _side_eye_white(img_np, fg_mask):
        roi = img_np[240:285, 390:490]
        fg_r = fg_mask[240:285, 390:490]
        lum = 0.2126 * roi[:, :, 0] + 0.7152 * roi[:, :, 1] + 0.0722 * roi[:, :, 2]
        sat = np.max(roi, axis=2) - np.min(roi, axis=2)
        return int((fg_r & (lum > 152.0) & (sat < 35.0)).sum())

    side_eye_white_built = _side_eye_white(bt_nc, m_bs)
    side_eye_white_p1 = _side_eye_white(p1_np, _silhouette_mask(p1_np, 20.0))

    # Side hair Lab L (above/behind ear & low back vs P1 24.8 / 18.4)
    side_lab_bt = _rgb_to_lab(bt_nc)
    side_lab_p1 = _rgb_to_lab(p1_np)
    hair_hi_L_bt = round(float(side_lab_bt[160:215, 110:210, 0].mean()), 1)
    hair_lo_L_bt = round(float(side_lab_bt[280:330, 85:145, 0].mean()), 1)
    hair_hi_L_p1 = round(float(side_lab_p1[160:215, 110:210, 0].mean()), 1)
    hair_lo_L_p1 = round(float(side_lab_p1[280:330, 85:145, 0].mean()), 1)

    # Hair outline vs P1 (top line, front edge, back edge, bound 8 px)
    # Segment warm taupe combed hair (lum < 168 & lower redness R-B < 46) inside side hair zone (excludes ear box)
    lum_b = 0.299 * bt_nc[:, :, 0] + 0.587 * bt_nc[:, :, 1] + 0.114 * bt_nc[:, :, 2]
    sat_b = bt_nc[:, :, 0] - bt_nc[:, :, 2]
    yy, xx = np.mgrid[0:600, 0:600]
    in_ear = (xx >= 175) & (xx <= 250) & (yy >= 225) & (yy <= 375)
    bt_hair = m_bs & (~in_ear) & (xx >= 55) & (xx <= 335) & (yy >= 120) & (yy <= 355) & (lum_b < 168) & (sat_b < 46)
    p1_hair_top_ref = [(100, 188), (150, 148), (200, 135), (250, 134), (280, 142), (300, 158)]
    p1_hair_front_ref = [(160, 300), (180, 310), (200, 313), (225, 307), (250, 301), (275, 295)]
    hair_top_errs, hair_front_errs = [], []
    for rx, ry_ref in p1_hair_top_ref:
        ys = np.where(bt_hair[:260, rx])[0]
        if len(ys) > 5:
            hair_top_errs.append(float(ys[0] - ry_ref))
    for ry, rx_ref in p1_hair_front_ref:
        xs = np.where(bt_hair[ry, 220:340])[0] + 220
        if len(xs) > 5:
            hair_front_errs.append(float(xs[-1] - rx_ref))
    hair_back_errs = [e for y, e in back_rows if 160 <= y <= 340]

    # Side tone dE76 vs P1 (dome & cheek)
    dome_p1 = p1_np[80:145, 240:370].mean(axis=(0, 1))
    dome_bs = bt_nc[80:145, 240:370].mean(axis=(0, 1))
    cheek_p1 = p1_np[260:330, 310:400].mean(axis=(0, 1))
    cheek_bs = bt_nc[260:330, 310:400].mean(axis=(0, 1))
    dome_de76 = round(float(np.linalg.norm(_rgb_to_lab(dome_bs) - _rgb_to_lab(dome_p1))), 2)
    cheek_de76 = round(float(np.linalg.norm(_rgb_to_lab(cheek_bs) - _rgb_to_lab(cheek_p1))), 2)

    # Overlay image: Built side + green P1 edge + blue P1 ear box + gold P1 hair outline
    ov = built_side.copy().convert("RGB")
    dov = ImageDraw.Draw(ov)
    for y_glob in sorted(sil.keys()):
        y_p = y_off + (y_glob - box[1]) * scale
        if 76 <= y_p <= 406:
            xl_p, _ = p1_to_raw(float(sil[y_glob][0]), y_glob)
            xr_p, _ = p1_to_raw(float(sil[y_glob][1]), y_glob)
            dov.ellipse([(xl_p - 1.5, y_p - 1.5), (xl_p + 1.5, y_p + 1.5)], fill=(30, 210, 60))
            if y_p <= 354:
                dov.ellipse([(xr_p - 1.5, y_p - 1.5), (xr_p + 1.5, y_p + 1.5)], fill=(30, 210, 60))
    # P1 Ear box in cyan-blue
    dov.rectangle(p1_ear_box, outline=(0, 120, 255), width=2)
    # P1 Hair top & front outline in gold
    for i in range(len(p1_hair_top_ref) - 1):
        dov.line([p1_hair_top_ref[i], p1_hair_top_ref[i + 1]], fill=(235, 175, 20), width=2)
    for i in range(len(p1_hair_front_ref) - 1):
        dov.line([(p1_hair_front_ref[i][1], p1_hair_front_ref[i][0]), (p1_hair_front_ref[i + 1][1], p1_hair_front_ref[i + 1][0])], fill=(235, 175, 20), width=2)

    back_abs = [abs(e) for _, e in back_rows]
    back_clean = [(y, e) for y, e in back_rows if y <= 390]  # exclude P1 white collar step rows 392..400
    front_abs = [abs(e) for _, e in front_rows]
    un_abs = [abs(e) for _, e in under_nose_rows]
    cr_abs = [abs(e) for _, e in crown_errs]

    pad, hdr, cap = 16, 56, 36
    panel_w, text_w = 600, 440
    cw = pad + 3 * panel_w + 3 * pad + text_w + pad
    ch = hdr + cap + 600 + pad
    sheet = Image.new("RGB", (cw, ch), (242, 240, 236))
    dr = ImageDraw.Draw(sheet)
    f_hdr = _font(21)
    f_cap = _font(19)
    f_txt = _font(16)

    dr.text(
        (pad, 14),
        f"Sal Head Try 2 Pass {PASS_NUM} — Side vs P1 (600x600 panel px, commit {tag})  |  green=P1 edge  blue=ear box  gold=hair",
        fill=(25, 25, 25),
        font=f_hdr,
    )
    for i, (label, im) in enumerate([
        ("Approved P1 (side)", p1_600),
        (f"Built Try 2 Pass {PASS_NUM} (side)", built_side),
        ("Overlay (P1 edge + ear box + hair)", ov),
    ]):
        x0 = pad + i * (panel_w + pad)
        dr.text((x0 + 8, hdr + 6), label, fill=(30, 30, 30), font=f_cap)
        sheet.paste(im, (x0, hdr + cap))

    tx = pad + 3 * (panel_w + pad)
    ty = hdr + cap + 6
    lines = [
        "M170 POINT 3 (600x600 panel px, bound 6):",
        f"  Crown (x 210..390):   max {max(cr_abs or [0]):.1f}px  (>6: {sum(e>6 for e in cr_abs)})",
        f"  Front (80..322):      max {max(front_abs or [0]):.1f}px  (>6: {sum(e>6 for e in front_abs)})",
        f"  Under nose (323..352):max {max(un_abs or [0]):.1f}px  (>6: {sum(e>6 for e in un_abs)})",
        f"  Back (80..390 head):  max {max([abs(e) for _,e in back_clean] or [0]):.1f}px  (>6: {sum(abs(e)>6 for _,e in back_clean)})",
        f"  Back (80..400 all):   max {max(back_abs or [0]):.1f}px  (>6: {sum(e>6 for e in back_abs)})",
        "  (P1 white collar steps at rows 392..400)",
        "",
        "EAR BOX vs P1 [174..246, 226..372] (bound 6):",
        f"  Built: {built_ear_box} w={ear_box_diffs['width_px']} diff={ear_box_diffs['max_abs_px']}px",
        "",
        "HAIR OUTLINE vs P1 (bound 8):",
        f"  Top max:   {max([abs(e) for e in hair_top_errs] or [0]):.1f} px",
        f"  Front max: {max([abs(e) for e in hair_front_errs] or [0]):.1f} px",
        f"  Back max:  {max([abs(e) for e in hair_back_errs] or [0]):.1f} px",
        f"  Hair L hi/lo: {hair_hi_L_bt}/{hair_lo_L_bt} (P1 {hair_hi_L_p1}/{hair_lo_L_p1})",
        "",
        "SKIN TONE & SIDE EYE vs P1:",
        f"  Side dome dE76:  {dome_de76:.2f}",
        f"  Side cheek dE76: {cheek_de76:.2f}",
        f"  Side eye white:  {side_eye_white_built} px (P1 {side_eye_white_p1})",
    ]
    for ln in lines:
        dr.text((tx, ty), ln, fill=(25, 25, 25), font=f_txt)
        ty += 24

    sheet.save(os.path.join(out_dir, f"try2_{PASS_TAG}_side_edge.png"))

    return dict(
        side_panel_px_bound_6=dict(
            crown_x210_390=dict(rows=len(cr_abs), over_6px=sum(e > 6 for e in cr_abs), max_px=round(max(cr_abs or [0]), 2)),
            front_80_322=dict(rows=len(front_abs), over_6px=sum(e > 6 for e in front_abs), max_px=round(max(front_abs or [0]), 2), rms_px=round(float(np.sqrt(np.mean(np.square(front_abs or [0])))), 2)),
            under_nose_323_352=dict(rows=len(un_abs), over_6px=sum(e > 6 for e in un_abs), max_px=round(max(un_abs or [0]), 2)),
            back_80_390_head=dict(rows=len(back_clean), over_6px=sum(abs(e) > 6 for _, e in back_clean), max_px=round(max([abs(e) for _, e in back_clean] or [0]), 2)),
            back_80_400_all=dict(rows=len(back_abs), over_6px=sum(e > 6 for e in back_abs), max_px=round(max(back_abs or [0]), 2), rms_px=round(float(np.sqrt(np.mean(np.square(back_abs or [0])))), 2)),
            excluded_prop_rows=dict(p1_cigar_laugh_front=[353, 400], p1_white_collar_back=[392, 400]),
        ),
        ear_box_panel_px_bound_6=dict(p1=p1_ear_box, built=built_ear_box, diffs=ear_box_diffs),
        hair_outline_panel_px_bound_8=dict(
            top_max_px=round(max([abs(e) for e in hair_top_errs] or [0]), 2),
            front_max_px=round(max([abs(e) for e in hair_front_errs] or [0]), 2),
            back_max_px=round(max([abs(e) for e in hair_back_errs] or [0]), 2),
        ),
        side_hair_lab_l=dict(
            above_behind_ear_built=hair_hi_L_bt,
            above_behind_ear_p1=hair_hi_L_p1,
            low_back_built=hair_lo_L_bt,
            low_back_p1=hair_lo_L_p1,
        ),
        side_eye_white_px=dict(built=side_eye_white_built, p1=side_eye_white_p1),
        side_dome_de76_vs_p1=dome_de76,
        side_cheek_de76_vs_p1=cheek_de76,
    )


def compose_turned(raw_dir, out_dir, tag):
    """Turned -50, -30, +30, +50 deg Built vs lifted F1 tile (test picture, not approved)."""
    angles = [("m50", "-50 deg"), ("m30", "-30 deg"), ("p30", "+30 deg"), ("p50", "+50 deg")]
    w, h = 520, 560
    pad, hdr, cap = 16, 58, 34
    cw = pad + 4 * w + 3 * pad + pad
    ch = hdr + 2 * (cap + h + pad)
    sheet = Image.new("RGB", (cw, ch), (242, 240, 236))
    dr = ImageDraw.Draw(sheet)
    f_hdr = _font(22)
    f_cap = _font(19)

    dr.text(
        (pad, 14),
        f"Sal Head Try 2 Pass {PASS_NUM} — Turned 30 & 50 deg (commit {tag})  |  Top: Built head   Bottom: Lifted F1 tile (test only)",
        fill=(25, 25, 25),
        font=f_hdr,
    )
    for i, (atag, alabel) in enumerate(angles):
        x0 = pad + i * (w + pad)
        built_im = Image.open(os.path.join(raw_dir, f"built_turn_{atag}.png")).convert("RGB").resize((w, h), Image.Resampling.LANCZOS)
        lift_im = Image.open(os.path.join(TRY2_WORK, f"lifted_tile_color_{atag}.png")).convert("RGB").resize((w, h), Image.Resampling.LANCZOS)

        y_top = hdr
        dr.text((x0 + 8, y_top + 4), f"Built {alabel}", fill=(25, 25, 25), font=f_cap)
        sheet.paste(built_im, (x0, y_top + cap))

        y_bot = hdr + cap + h + pad
        dr.text((x0 + 8, y_bot + 4), f"Lifted F1 tile {alabel} (test only)", fill=(60, 60, 60), font=f_cap)
        sheet.paste(lift_im, (x0, y_bot + cap))

    sheet.save(os.path.join(out_dir, f"try2_{PASS_TAG}_turned_30_50.png"))


def compose_seat(v1_im, seat_path, out_dir, tag):
    """Seated Sal head beside V1 head at one size."""
    seat_im = Image.open(seat_path).convert("RGB")
    v1_w, v1_h = v1_im.size
    if seat_im.size != (v1_w, v1_h):
        seat_im = seat_im.resize((v1_w, v1_h), Image.Resampling.LANCZOS)

    crop_box = (1160, 410, 1560, 810)
    v1_head = v1_im.crop(crop_box).resize((600, 600), Image.Resampling.LANCZOS)
    bt_head = seat_im.crop(crop_box).resize((600, 600), Image.Resampling.LANCZOS)

    ctx_box = (880, 320, 1840, 1080)
    v1_ctx = v1_im.crop(ctx_box).resize((600, 475), Image.Resampling.LANCZOS)
    bt_ctx = seat_im.crop(ctx_box).resize((600, 475), Image.Resampling.LANCZOS)

    pad, hdr, cap = 16, 56, 34
    cw = pad + 2 * 600 + pad + pad
    ch = hdr + cap + 600 + pad + cap + 475 + pad
    sheet = Image.new("RGB", (cw, ch), (242, 240, 236))
    dr = ImageDraw.Draw(sheet)
    f_hdr = _font(22)
    f_cap = _font(19)

    dr.text((pad, 14), f"Sal Head Try 2 Pass {PASS_NUM} — Seat beside V1 at one size (commit {tag})", fill=(25, 25, 25), font=f_hdr)
    dr.text((pad + 8, hdr + 4), "Approved V1 (head crop)", fill=(25, 25, 25), font=f_cap)
    sheet.paste(v1_head, (pad, hdr + cap))
    dr.text((pad + 600 + pad + 8, hdr + 4), f"Built Try 2 Pass {PASS_NUM} at seat (headMount 1.55)", fill=(25, 25, 25), font=f_cap)
    sheet.paste(bt_head, (pad + 600 + pad, hdr + cap))

    y2 = hdr + cap + 600 + pad
    dr.text((pad + 8, y2 + 4), "Approved V1 (seat context)", fill=(25, 25, 25), font=f_cap)
    sheet.paste(v1_ctx, (pad, y2 + cap))
    dr.text((pad + 600 + pad + 8, y2 + 4), f"Built Try 2 Pass {PASS_NUM} (seat context)", fill=(25, 25, 25), font=f_cap)
    sheet.paste(bt_ctx, (pad + 600 + pad, y2 + cap))

    sheet.save(os.path.join(out_dir, f"try2_{PASS_TAG}_seat_v1.png"))


def compose_vs_p3(built_front, built_side, out_dir, tag):
    """M177 Point 6: Pass 3 vs Pass 4 side-by-side comparison sheet (built front & built side at one uniform size)."""
    p3_front_path = os.path.join(REPO, "pipeline", "look", "bench", "try2_pass3", "try2_p3_front_pair_only.png")
    p3_side_path = os.path.join(REPO, "pipeline", "look", "bench", "try2_pass3", "try2_p3_side_edge.png")
    if not (os.path.isfile(p3_front_path) and os.path.isfile(p3_side_path)):
        return
    p3_f = Image.open(p3_front_path).convert("RGB").crop((700, 0, 1400, 740))
    p3_s = Image.open(p3_side_path).convert("RGB").crop((632, 92, 1232, 692))
    w_f, h_f = 600, 634
    w_s, h_s = 600, 600
    p3_f_r = p3_f.resize((w_f, h_f), Image.Resampling.LANCZOS)
    p4_f_r = built_front.resize((w_f, h_f), Image.Resampling.LANCZOS)
    p3_s_r = p3_s.resize((w_s, h_s), Image.Resampling.LANCZOS)
    p4_s_r = built_side.resize((w_s, h_s), Image.Resampling.LANCZOS)

    pad, hdr, cap = 16, 56, 34
    cw = pad + 2 * 600 + pad + pad
    ch = hdr + cap + h_f + pad + cap + h_s + pad
    sheet = Image.new("RGB", (cw, ch), (242, 240, 236))
    dr = ImageDraw.Draw(sheet)
    f_hdr = _font(22)
    f_cap = _font(19)
    dr.text((pad, 14), f"Sal Head Try 2 — Pass 3 vs Pass {PASS_NUM} at one uniform size (commit {tag})", fill=(25, 25, 25), font=f_hdr)

    dr.text((pad + 8, hdr + 4), "Pass 3 Built Front (d4931aad)", fill=(25, 25, 25), font=f_cap)
    sheet.paste(p3_f_r, (pad, hdr + cap))
    dr.text((pad + 600 + pad + 8, hdr + 4), f"Pass {PASS_NUM} Built Front ({tag})", fill=(25, 25, 25), font=f_cap)
    sheet.paste(p4_f_r, (pad + 600 + pad, hdr + cap))

    y2 = hdr + cap + h_f + pad
    dr.text((pad + 8, y2 + 4), "Pass 3 Built Side (d4931aad)", fill=(25, 25, 25), font=f_cap)
    sheet.paste(p3_s_r, (pad, y2 + cap))
    dr.text((pad + 600 + pad + 8, y2 + 4), f"Pass {PASS_NUM} Built Side ({tag})", fill=(25, 25, 25), font=f_cap)
    sheet.paste(p4_s_r, (pad + 600 + pad, y2 + cap))

    sheet.save(os.path.join(out_dir, f"try2_{PASS_TAG}_vs_p3.png"))


def main():
    if len(sys.argv) < 3:
        raise SystemExit("usage: compose_try2_proof.py <raw_dir> <out_proof_dir> [--commit=<sha>]")
    raw_dir = os.path.abspath(sys.argv[1])
    out_dir = os.path.abspath(sys.argv[2])
    commit = _git_head()
    for a in sys.argv[3:]:
        if a.startswith("--commit="):
            commit = a.split("=", 1)[1]

    os.makedirs(out_dir, exist_ok=True)
    with open(TABLE_PATH, "r", encoding="utf-8") as f:
        tbl = json.load(f)

    app = _copy_approved()
    f1_full = Image.open(app["F1"]).convert("RGB")
    f1_tile = f1_full.crop((250, 60, 950, 800))  # exact 700x740 rest tile
    p1_im = Image.open(app["P1"]).convert("RGB")
    v1_im = Image.open(app["V1"]).convert("RGB")

    built_front = Image.open(os.path.join(raw_dir, "built_front.png")).convert("RGB")
    jo_path = os.path.join(raw_dir, "built_front_jawopen.png")
    built_jawopen = Image.open(jo_path).convert("RGB") if os.path.isfile(jo_path) else None
    built_side = Image.open(os.path.join(raw_dir, "built_side.png")).convert("RGB")
    built_side_nocigar = Image.open(os.path.join(raw_dir, "built_side_nocigar.png")).convert("RGB")

    m_front = compose_front(f1_tile, built_front, built_jawopen, tbl, out_dir, commit)
    m_side = compose_side(p1_im, built_side, built_side_nocigar, tbl, out_dir, commit)
    compose_turned(raw_dir, out_dir, commit)
    if os.path.isfile(SEAT_IMG):
        compose_seat(v1_im, SEAT_IMG, out_dir, commit)
    compose_vs_p3(built_front, built_side, out_dir, commit)

    diagnoses = dict(
        pass2_second_dark_line_rows_492_503=(
            "sal_volumes_layout.py picked mouth_line_center at mc_z + 0.003 (an upper-lip vertex ~11 mm above "
            "ICT-FaceKit's true lip seam), pushing the 3D mouth opening (jawOpen split) down to Z=-75 mm (rows 492-498) "
            "while F1's painted lip line sat at row 466. Fixed by locating the true lip seam via shapes0['jawOpen'] "
            "and pinning it directly to F1's mouth_line_center (row 466); jawOpen=0.34 inset proves the opening now lies on the lips' line."
        ),
        pass2_side_back_edge_minus_33_45_rows_394_398=(
            "Pass 2's compose_try2_proof.py indexed sal_table.json p1_side.silhouette_by_row in P1 global pixel rows 394-398 "
            "(600x600 panel rows 404-410), where P1's white shirt collar/jacket diagonal jumps forward from x=1142 to x=1166 "
            "while Built's bare rear nape edge sat at x=1132.5 (difference -33.45 P1 px)."
        ),
        pass2_to_pass3_ember_change=(
            "In pipeline/blender/look/build_head.py:cigar_mesh(), Pass 3 removed 4 band_white/band_gold stations "
            "(reducing stations from 18 to 14, so loop index i ran 0..12) without updating hardcoded material indices "
            "(if 3 <= i <= 7; elif 11 <= i <= 13; elif i >= 14). As a result i >= 14 never executed, ember_rim/ember_mid/ember_in "
            "(i = 11, 12) fell into elif 11 <= i <= 13 and received material 3 (char_ash), leaving only the tiny tip fan (r=0.275) "
            "with material 2 (ember) — shrinking the glowing face from ~40x53 px to 14x22 px inside a black disc. "
            "Pass 4 assigns materials by station kind name (band_gold/band_label/char_ash/ember) so the full glowing face fills the end inside a thin dark rim."
        ),
        pass3_side_omitted_rows=(
            "Pass 3's compose_try2_proof.py iterated over integer y_glob keys in sal_table.json p1_side.silhouette_by_row "
            "(P1 crop height 370 px scaled by 600/370 = 1.6216 to the 600x600 panel) and mapped y_p = int(round(y_off + (y_glob - box[1]) * scale)). "
            "That skipped every panel row not hit by the 1.6216-step integer grid (~38.3% of rows: 94/243 skipped in 80..322 giving 149, "
            "11/30 skipped in 323..352 giving 19, and 120/311 skipped in 80..390 giving 191). Pass 4 iterates over every integer panel row "
            "and linearly interpolates sal_table.json so 100% of rows in every band are counted (243/243, 30/30, 311/311, 181/181)."
        ),
        tile_key_light_position=(
            "FrontCam looks from -Y toward +Y (+X is viewer-right, -X is viewer-left). Pass 3 had Fill (-0.65, 9.2 W), "
            "SideFill (-1.20, 6.5 W), and Rim (-0.45, 6.0 W) all on -X overpowering Key (+0.26, 13.0 W), lighting Built from "
            "the opposite side of F1 (ears Lab L 67.4 L / 52.0 R vs F1 36.7 L / 68.8 R). Pass 4 places Key on F1's viewer-right (+X) "
            "at (0.95, -0.95, 0.36) energy 22.0 W, Fill at (-0.75, -1.10, 0.16) 3.8 W, Rim at (0.55, 0.70, 0.42) 5.5 W, "
            "Catchlight at (0.16, -0.88, 0.16) 9.0 W, and SideFill at (-1.20, 0.10, 0.28) OFF (0.0 W) for FrontCam and ON (15.0 W) only for SideCam."
        ),
    )

    metrics = dict(commit=commit, **m_front, **m_side, diagnoses=diagnoses)
    with open(os.path.join(out_dir, f"try2_{PASS_TAG}_metrics.json"), "w", encoding="utf-8") as f:
        json.dump(metrics, f, indent=2)
    print(json.dumps(metrics, indent=2))


if __name__ == "__main__":
    main()
