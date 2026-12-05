#!/usr/bin/env python3
"""B747 (2) Measuring tool for Sal's head proof renders vs /tmp copies of F1 & P1.

Reads proof renders (rest_front.png, laugh_front.png, rest_side.png / laugh_side.png)
and /tmp copies of F1.png and P1.png (never reading references/approved/), and
prints every ratio and pixel metric from the B747 blind-reader evaluation with bars:
  - Every ratio within 10% (10 in 100) of Sheet
  - Laugh eye closing within 20% (20 in 100) of Sheet's closing

Usage:
  python3 pipeline/heads/sal/measure_b747.py \
      --sheet-dir /tmp/blind_d11_refs \
      --film-dir /tmp/blind_d11_work/film \
      --rough-dir /tmp/blind_d11_work/rough
"""

import argparse
import json
import os
import numpy as np
from PIL import Image, ImageFilter


def _assert_not_approved(path: str) -> None:
    real = os.path.realpath(path)
    if "references/approved" in real.replace("\\", "/"):
        raise RuntimeError(f"Refusing to read inside references/approved/: {real}")


def _pad_and_crop(img: Image.Image, box, bg_rgb) -> Image.Image:
    x0, y0, x1, y1 = box
    w, h = x1 - x0, y1 - y0
    canvas = Image.new("RGB", (w, h), bg_rgb)
    sx0, sy0 = max(0, x0), max(0, y0)
    sx1, sy1 = min(img.width, x1), min(img.height, y1)
    if sx1 > sx0 and sy1 > sy0:
        canvas.paste(img.crop((sx0, sy0, sx1, sy1)), (sx0 - x0, sy0 - y0))
    return canvas


def load_sheet_crops(sheet_dir: str):
    f1_p = os.path.join(sheet_dir, "F1.png")
    p1_p = os.path.join(sheet_dir, "P1.png")
    _assert_not_approved(f1_p)
    _assert_not_approved(p1_p)
    f1 = Image.open(f1_p).convert("RGB")
    p1 = Image.open(p1_p).convert("RGB")
    f1_bg = f1.getpixel((20, 20))
    p1_bg = p1.getpixel((960, 120))
    # Clean crops matching the 600x680 blind-pack scale without clipping ears/skull/cigar
    rest_front = _pad_and_crop(f1, (220, 40, 960, 878), f1_bg).resize((600, 680), Image.Resampling.LANCZOS)
    laugh_front = _pad_and_crop(f1, (1420, 0, 2160, 838), f1_bg).resize((600, 680), Image.Resampling.LANCZOS)
    side = _pad_and_crop(p1, (990, 90, 1510, 679), p1_bg).resize((600, 680), Image.Resampling.LANCZOS)
    return {
        "rest_front": np.asarray(rest_front, dtype=np.float32),
        "laugh_front": np.asarray(laugh_front, dtype=np.float32),
        "side": np.asarray(side, dtype=np.float32),
    }


def load_build_views(view_dir: str):
    _assert_not_approved(view_dir)
    rf = Image.open(os.path.join(view_dir, "rest_front.png")).convert("RGB")
    lf = Image.open(os.path.join(view_dir, "laugh_front.png")).convert("RGB")
    side_p = os.path.join(view_dir, "laugh_side.png")
    if not os.path.isfile(side_p):
        side_p = os.path.join(view_dir, "rest_side.png")
    sd = Image.open(side_p).convert("RGB")
    return {
        "rest_front": np.asarray(rf, dtype=np.float32),
        "laugh_front": np.asarray(lf, dtype=np.float32),
        "side": np.asarray(sd, dtype=np.float32),
        "side_file": os.path.basename(side_p),
    }


def _lum(arr: np.ndarray) -> np.ndarray:
    return 0.2126 * arr[:, :, 0] + 0.7152 * arr[:, :, 1] + 0.0722 * arr[:, :, 2]


def _sat(arr: np.ndarray) -> np.ndarray:
    mx = arr.max(axis=-1)
    mn = arr.min(axis=-1)
    return np.where(mx > 1.0, (mx - mn) / np.maximum(mx, 1e-6), 0.0)


def _fg_mask(arr: np.ndarray, thr: float = 34.0) -> np.ndarray:
    # Use row-local left/right border median when clean, falling back to top-corner median
    top_bg = np.median(
        np.concatenate([arr[:10, :10].reshape(-1, 3), arr[:10, -10:].reshape(-1, 3)]),
        axis=0,
    )
    diff = np.linalg.norm(arr - top_bg, axis=-1)
    # Also exclude very bright studio-gradient corners (L > 215 and low saturation)
    L = _lum(arr)
    S = _sat(arr)
    bg_bright = (L > 218.0) & (S < 0.08)
    return (diff > thr) & (~bg_bright)


def find_pupils(arr: np.ndarray):
    L = _lum(arr)
    res = []
    for x0, x1 in [(150, 290), (310, 450)]:
        y0, y1 = 200, 355
        patch = L[y0:y1, x0:x1]
        dark = patch < 65.0
        ys, xs = np.where(dark)
        good = []
        for y, x in zip(ys, xs):
            row = patch[max(0, y - 2) : min(patch.shape[0], y + 3), max(0, x - 18) : min(patch.shape[1], x + 19)]
            if row.max() > 130.0:
                good.append((y + y0, x + x0, patch[y, x]))
        if not good:
            py, px = np.unravel_index(int(np.argmin(patch)), patch.shape)
            res.append((float(py + y0), float(px + x0)))
        else:
            g = np.asarray(good)
            thr = np.percentile(g[:, 2], 30)
            core = g[g[:, 2] <= thr]
            res.append((float(np.median(core[:, 0])), float(np.median(core[:, 1]))))
    (ly, lx), (ry, rx) = res
    ipd = float(np.hypot(rx - lx, ry - ly))
    return (lx, ly), (rx, ry), ipd


def measure_eyes(arr: np.ndarray, L_pt, R_pt, ipd: float):
    L = _lum(arr)
    S = _sat(arr)
    opens = []
    sclera_peaks = []
    iris_maxs = []
    eye_tops = []
    for (px, py) in [L_pt, R_pt]:
        ix, iy = int(round(px)), int(round(py))
        eb = L[iy - 14 : iy + 15, ix - 22 : ix + 23]
        sb = S[iy - 14 : iy + 15, ix - 22 : ix + 23]
        skin_l = float(np.median(L[iy + 16 : iy + 24, ix - 15 : ix + 16]))
        scl = (sb < 0.23) & (eb > max(80.0, 0.72 * skin_l))

        yy, xx = np.ogrid[:29, :45]
        not_iris = ((yy - 14) ** 2 + (xx - 22) ** 2) > 8**2
        scl_only = scl & not_iris
        if scl_only.any():
            sclera_peaks.append(float(np.percentile(eb[scl_only], 95)))

        iris = ((yy - 14) ** 2 + (xx - 22) ** 2 <= 8**2) & (eb < 65.0)
        ap = scl | iris
        hs = []
        tops = []
        for c in range(14, 31):
            ys = np.where(ap[:, c])[0]
            if len(ys) >= 2:
                hs.append(float(ys.max() - ys.min() + 1))
                tops.append(float(iy - 14 + ys.min()))
        if hs:
            opens.append(float(np.percentile(hs, 85)))
            eye_tops.append(float(np.percentile(tops, 15)))
        else:
            opens.append(0.0)
            eye_tops.append(float(iy))

        ibox = L[iy - 7 : iy + 8, ix - 7 : ix + 8]
        iris_maxs.append(float(ibox.max()))
    return {
        "eye_open_px": float(np.mean(opens)),
        "eye_open_ipd": float(np.mean(opens)) / ipd,
        "sclera_peak_lum": float(np.mean(sclera_peaks)) if sclera_peaks else 0.0,
        "iris_max_lum": float(np.max(iris_maxs)) if iris_maxs else 0.0,
        "eye_top_y": float(np.mean(eye_tops)),
    }


def measure_brows(arr: np.ndarray, L_pt, R_pt, ipd: float, eye_top_y: float):
    L = _lum(arr)
    bands = []
    undersides = []
    inner_drops = []
    for side_idx, (px, py) in enumerate([L_pt, R_pt]):
        ix, iy = int(round(px)), int(round(py))
        y0 = max(0, int(round(iy - 0.50 * ipd)))
        y1 = max(y0 + 5, int(round(iy - 0.09 * ipd)))
        x0 = max(0, ix - int(round(0.32 * ipd)))
        x1 = min(arr.shape[1], ix + int(round(0.32 * ipd)))
        patch_L = L[y0:y1, x0:x1]
        skin_L = float(np.percentile(L[max(0, y0 - 15) : y0 + 5, x0:x1], 70))
        # Dark brow hair strictly (exclude soft brow-ridge shadow)
        brow_mask = patch_L < min(100.0, skin_L - 38.0)
        col_heights = []
        col_bot = []
        col_top = []
        for c in range(brow_mask.shape[1]):
            ys = np.where(brow_mask[:, c])[0]
            if len(ys) >= 4:
                col_heights.append(float(ys.max() - ys.min() + 1))
                col_bot.append((c, float(y0 + ys.max())))
                col_top.append((c, float(y0 + ys.min())))
        if col_heights:
            bands.append(float(np.percentile(col_heights, 80)))
            undersides.append(float(np.median([b for _, b in col_bot])))
            col_top.sort(key=lambda t: t[0])
            peak_y = min(t for _, t in col_top)
            inner_slice = col_top[-max(3, len(col_top) // 5) :] if side_idx == 0 else col_top[: max(3, len(col_top) // 5)]
            inner_y = float(np.median([t for _, t in inner_slice]))
            inner_drops.append((inner_y - peak_y) / ipd)
    band_px = float(np.mean(bands)) if bands else 0.0
    under_y = float(np.mean(undersides)) if undersides else eye_top_y
    return {
        "brow_band_px": band_px,
        "brow_band_ipd": band_px / ipd,
        "brow_to_eye_top_ipd": (eye_top_y - under_y) / ipd,
        "brow_inner_drop_ipd": float(np.mean(inner_drops)) if inner_drops else 0.0,
    }


def measure_head_width_and_ears(arr: np.ndarray, L_pt, R_pt, ipd: float):
    fg = _fg_mask(arr)
    L = _lum(arr)
    RB = arr[:, :, 0].astype(float) - arr[:, :, 2].astype(float)
    eye_y = int(round(0.5 * (L_pt[1] + R_pt[1])))
    H, W_img = L.shape
    # B762 (2): W is skin width at pupils' height (eye_y +/- 6 px), hair and ears left out,
    # read identically on sheet and build by walking outward from just past each outer eye corner
    # until hitting background, non-skin/hair (R-B < 24 or L < 48), or an ear-root crease trough
    # (L < 85 immediately outside bright temple skin L > 135).
    ws = []
    xl_meds, xr_meds = [], []
    for y in range(max(0, eye_y - 6), min(H, eye_y + 7)):
        xl0 = int(round(L_pt[0] - 0.35 * ipd))
        x_left = xl0
        for x in range(xl0, 0, -1):
            local = float(np.median(L[y, min(W_img - 1, x + 4) : min(W_img, x + 16)]))
            if (
                (not fg[y, x])
                or (RB[y, x] < 24.0)
                or (L[y, x] < 48.0)
                or (x < L_pt[0] - 0.50 * ipd and L[y, x] < 85.0 and local > 135.0)
            ):
                x_left = x + 1
                break
        xr0 = int(round(R_pt[0] + 0.35 * ipd))
        x_right = xr0
        for x in range(xr0, W_img):
            local = float(np.median(L[y, max(0, x - 16) : max(1, x - 4)]))
            if (
                (not fg[y, x])
                or (RB[y, x] < 24.0)
                or (L[y, x] < 48.0)
                or (x > R_pt[0] + 0.50 * ipd and L[y, x] < 85.0 and local > 135.0)
            ):
                x_right = x - 1
                break
        if x_right > x_left + 50:
            ws.append(float(x_right - x_left))
            xl_meds.append(float(x_left))
            xr_meds.append(float(x_right))
    W = float(np.median(ws)) if ws else 360.0
    x_left_ref = float(np.median(xl_meds)) if xl_meds else 100.0
    x_right_ref = float(np.median(xr_meds)) if xr_meds else 500.0

    ear_prots = []
    ear_heights = []
    ear_tops = []
    for side in ("L", "R"):
        ey_rows = []
        prots = []
        for y in range(max(0, int(eye_y - 0.24 * ipd)), min(arr.shape[0], int(eye_y + 0.95 * ipd))):
            xs = np.where(fg[y])[0]
            if not len(xs):
                continue
            p = (x_left_ref - xs.min()) if side == "L" else (xs.max() - x_right_ref)
            if p > 4.0:
                ey_rows.append(y)
                prots.append(float(p))
        if ey_rows:
            ear_heights.append(float(max(ey_rows) - min(ey_rows) + 1))
            ear_prots.append(float(max(prots)))
            ear_tops.append(float(eye_y - min(ey_rows)))
    return {
        "W_px": W,
        "ipd_over_w": ipd / W,
        "ear_h_over_w": (float(np.mean(ear_heights)) / W) if ear_heights else 0.0,
        "ear_protrude_over_w": (float(np.mean(ear_prots)) / W) if ear_prots else 0.0,
        "ear_top_above_pupil_ipd": (float(np.mean(ear_tops)) / ipd) if ear_tops else 0.0,
    }


def measure_nose_mouth_chin_rest(arr: np.ndarray, L_pt, R_pt, ipd: float):
    L = _lum(arr)
    cx = int(round(0.5 * (L_pt[0] + R_pt[0])))
    ey = float(0.5 * (L_pt[1] + R_pt[1]))

    my0 = int(round(ey + 0.72 * ipd))
    my1 = int(round(ey + 1.42 * ipd))
    mx0 = int(round(cx - 0.32 * ipd))
    mx1 = int(round(cx + 0.04 * ipd))
    m_prof = L[my0:my1, mx0:mx1].mean(axis=1)
    mouth_y = float(my0 + int(np.argmin(m_prof)))

    ny0 = int(round(ey + 0.32 * ipd))
    # B858 (1): stop above the philtrum / upper-lip shadow (0.28 IPD above mouth_y; Sheet F1 nose base is 0.335 IPD)
    ny1 = max(ny0 + 5, int(round(mouth_y - 0.28 * ipd)))
    n_prof = L[ny0:ny1, cx - 12 : cx + 13].mean(axis=1)
    nose_base_y = float(ny0 + int(np.argmin(n_prof)))

    nos_ys = []
    for dx in (-int(round(0.20 * ipd)), int(round(0.20 * ipd))):
        np_c = L[ny0:ny1, cx + dx - 8 : cx + dx + 9].mean(axis=1)
        nos_ys.append(float(ny0 + int(np.argmin(np_c))))
    nostrils_y = float(np.mean(nos_ys))
    nose_tip_hang_ipd = (nose_base_y - nostrils_y) / ipd

    cy0 = int(round(mouth_y + 0.10 * ipd))
    cy1 = min(arr.shape[0] - 4, int(round(ey + 2.45 * ipd)))
    c_prof = L[cy0:cy1, cx - 22 : cx + 23].mean(axis=1)
    sm = np.convolve(c_prof, np.ones(5) / 5.0, mode="same")
    creases = []
    for i in range(4, len(sm) - 4):
        if sm[i] <= sm[i - 3 : i + 4].min():
            l_max = sm[max(0, i - 14) : i].max() if i > 0 else sm[i]
            r_max = sm[i + 1 : min(len(sm), i + 15)].max() if i + 1 < len(sm) else sm[i]
            prom = min(l_max, r_max) - sm[i]
            if prom >= 3.5:
                y_abs = cy0 + i
                if not creases or (y_abs - creases[-1][0]) > 14:
                    creases.append((y_abs, float(prom)))
    ll_sh = [((y - mouth_y) / ipd) for y, _ in creases if 0.12 * ipd <= (y - mouth_y) <= 0.42 * ipd]
    under_mouth_ipd = [round((y - ey) / ipd, 2) for y, _ in creases if (y - ey) / ipd >= 1.45]

    return {
        "mouth_y": mouth_y,
        "nose_base_to_mouth_ipd": (mouth_y - nose_base_y) / ipd,
        "nose_tip_hang_ipd": nose_tip_hang_ipd,
        "lower_lip_shadow_ipd": ll_sh[0] if ll_sh else 0.0,
        "under_mouth_creases_ipd": under_mouth_ipd,
        "under_mouth_crease_count": len(under_mouth_ipd),
    }


def measure_laugh_metrics(rest_arr: np.ndarray, laugh_arr: np.ndarray, L_r, R_r, ipd_r: float, L_l, R_l, ipd_l: float):
    L_l_img = _lum(laugh_arr)
    S_l_img = _sat(laugh_arr)
    cx = int(round(0.5 * (L_l[0] + R_l[0])))
    ey = float(0.5 * (L_l[1] + R_l[1]))

    my0 = int(round(ey + 0.85 * ipd_l))
    my1 = int(round(ey + 1.45 * ipd_l))
    mx0 = max(0, int(round(cx - 0.70 * ipd_l)))
    mx1 = int(round(cx + 0.15 * ipd_l))
    mp_L = L_l_img[my0:my1, mx0:mx1]
    mp_S = S_l_img[my0:my1, mx0:mx1]

    cav = mp_L < 52.0
    ys_d, xs_d = np.where(cav)
    if len(xs_d):
        near_c = np.abs((mx0 + xs_d) - (cx - 0.12 * ipd_l)) < 18
        mid_y = float(my0 + np.median(ys_d[near_c])) if near_c.any() else float(my0 + np.median(ys_d))
        in_band = np.abs((my0 + ys_d) - mid_y) < 0.24 * ipd_l
        ys_b, xs_b = ys_d[in_band], xs_d[in_band]
        c_idx = int(np.argmin(xs_b))
        corner_x = float(mx0 + xs_b[c_idx])
        corner_y = float(my0 + ys_b[c_idx])
        corner_upturn_ipd = (mid_y - corner_y) / ipd_l
        corner_outside_pupil_px = float(L_l[0] - corner_x)
    else:
        corner_upturn_ipd = 0.0
        corner_outside_pupil_px = -99.0

    if len(ys_d):
        ty0 = max(0, int(ys_d.min()) - 6)
        ty1 = min(mp_L.shape[0], int(ys_d.max()) + 4)
        tx0 = max(0, int(xs_d.min()))
        tx1 = min(mp_L.shape[1], int(xs_d.max()))
        t_L = mp_L[ty0:ty1, tx0:tx1]
        t_S = mp_S[ty0:ty1, tx0:tx1]
        teeth = (t_S < 0.22) & (t_L > 85.0)
        teeth_p95 = float(np.percentile(t_L[teeth], 95)) if teeth.any() else 0.0
    else:
        teeth_p95 = 0.0

    fg_r = _fg_mask(rest_arr)
    fg_l = _fg_mask(laugh_arr)
    dw_list = []
    for frac in (0.45, 0.55, 0.65):
        yr = min(rest_arr.shape[0] - 1, int(round(0.5 * (L_r[1] + R_r[1]) + frac * ipd_r)))
        yl = min(laugh_arr.shape[0] - 1, int(round(ey + frac * ipd_l)))
        xr = np.where(fg_r[yr])[0]
        xl = np.where(fg_l[yl])[0]
        if len(xr) and len(xl):
            # Scale-normalized cheek width delta (laugh - rest) in IPD units * ipd_r (px)
            w_r = float(xr.max() - xr.min()) / ipd_r
            w_l = float(xl.max() - xl.min()) / ipd_l
            dw_list.append((w_l - w_r) * ipd_r)
    cheek_outline_delta_px = float(np.mean(dw_list)) if dw_list else 0.0

    return {
        "mouth_corner_upturn_ipd": corner_upturn_ipd,
        "mouth_corner_vs_pupil_px": corner_outside_pupil_px,
        "teeth_lum_p95": teeth_p95,
        "cheek_outline_rise_px": cheek_outline_delta_px,
    }


def measure_skin_and_detail(arr: np.ndarray, L_pt, R_pt, ipd: float):
    im_L = Image.fromarray(np.clip(_lum(arr), 0, 255).astype(np.uint8))
    blur_L = np.asarray(im_L.filter(ImageFilter.GaussianBlur(radius=2.0)), dtype=np.float32)
    diff = _lum(arr) - blur_L

    cx = int(round(0.5 * (L_pt[0] + R_pt[0])))
    ey = int(round(0.5 * (L_pt[1] + R_pt[1])))
    r = int(round(0.22 * ipd))

    def _box_sd(yc, xc, h, w):
        patch = diff[max(0, yc - h) : yc + h, max(0, xc - w) : xc + w]
        return float(patch.std())

    cheek_sd = _box_sd(int(ey + 0.65 * ipd), int(L_pt[0] - 0.18 * ipd), r, r)
    chin_sd = _box_sd(int(ey + 1.55 * ipd), cx, r, r)
    ue_sd = _box_sd(int(ey + 0.20 * ipd), int(L_pt[0]), int(0.12 * ipd), int(0.22 * ipd))

    ch_rgb = arr[int(ey + 0.50 * ipd) : int(ey + 0.80 * ipd), int(L_pt[0] - 0.30 * ipd) : int(L_pt[0])]
    skin_sat = float(_sat(ch_rgb).mean())
    skin_blue = float(ch_rgb[:, :, 2].mean())
    return {
        "detail_sd_cheek": cheek_sd,
        "detail_sd_chin": chin_sd,
        "detail_sd_undereye": ue_sd,
        "skin_sat": skin_sat,
        "skin_blue": skin_blue,
    }


def measure_hair_and_outline(arr: np.ndarray, L_pt, R_pt, ipd: float, W_px: float):
    fg = _fg_mask(arr)
    L = _lum(arr)
    ey = int(round(0.5 * (L_pt[1] + R_pt[1])))

    bands = []
    hair_lums = []
    for y in range(max(0, int(ey - 0.30 * ipd)), min(arr.shape[0], int(ey + 0.02 * ipd))):
        xs = np.where(fg[y])[0]
        if len(xs) < 60:
            continue
        x0, x1 = int(xs.min()), int(xs.max())
        skin_l = float(np.median(L[y, x0 + 50 : x1 - 50]))
        lw = 0
        for x in range(x0, min(x1, x0 + 55)):
            if L[y, x] < skin_l - 18.0:
                lw += 1
                hair_lums.append(float(L[y, x]))
            elif lw > 0:
                break
        rw = 0
        for x in range(x1, max(x0, x1 - 55), -1):
            if L[y, x] < skin_l - 18.0:
                rw += 1
                hair_lums.append(float(L[y, x]))
            elif rw > 0:
                break
        if lw > 0 or rw > 0:
            bands.append(0.5 * (lw + rw))
    side_hair_w = (float(np.median(bands)) / W_px) if bands else 0.0
    hair_lum = float(np.median(hair_lums)) if hair_lums else 0.0

    ys_o = list(range(int(ey + 0.15 * ipd), min(arr.shape[0] - 5, int(ey + 1.45 * ipd))))
    xs_o = [int(np.where(fg[y])[0].min()) if fg[y].any() else 0 for y in ys_o]
    xs_arr = np.asarray(xs_o, dtype=np.float32)
    d2 = np.abs(np.diff(xs_arr, n=2))
    straight_pct = float((d2 == 0).mean() * 100.0) if len(d2) else 0.0

    return {
        "side_hair_band_over_w": side_hair_w,
        "hair_lum": hair_lum,
        "outline_straight_pct": straight_pct,
    }


def measure_side(arr: np.ndarray):
    fg = _fg_mask(arr)
    L = _lum(arr)
    ys, _ = np.where(fg)
    y_crown = int(ys.min())
    fx = np.array([int(np.where(fg[y])[0].max()) if fg[y].any() else -1 for y in range(arr.shape[0])])
    bx = np.array([int(np.where(fg[y])[0].min()) if fg[y].any() else -1 for y in range(arr.shape[0])])

    # Nose tip: peak front_x in mid-upper head (y_crown + 170 .. y_crown + 320)
    ny0, ny1 = y_crown + 170, min(arr.shape[0] - 20, y_crown + 320)
    nose_y = int(ny0 + np.argmax(fx[ny0:ny1]))
    nose_x = int(fx[nose_y])

    # Chin bottom / neck tuck: lowest row of the chin overhang (minimum front_x between chin and throat)
    c0 = min(arr.shape[0] - 10, nose_y + 110)
    c1 = min(arr.shape[0] - 5, nose_y + 270)
    if c1 > c0 + 10:
        chin_bot_y = c0 + int(np.argmin(fx[c0:c1]))
    else:
        chin_bot_y = arr.shape[0] - 10
    H = float(max(360, chin_bot_y - y_crown))

    valid_b = bx[y_crown + 70 : nose_y + 60]
    back_x = int(valid_b[valid_b >= 0].min())
    back_to_nose_h = (nose_x - back_x) / H

    lips_x = int(np.median(fx[nose_y + 25 : nose_y + 42]))
    cig_sl = fx[nose_y + 38 : min(arr.shape[0], nose_y + 140)]
    cig_tip = int(cig_sl.max())
    cig_rows = np.where(cig_sl > lips_x + 10)[0]
    cigar_past_lips_h = max(0.0, (cig_tip - lips_x) / H)
    cigar_thick_h = float(len(cig_rows)) / H

    mx0 = max(0, lips_x - 75)
    mx1 = min(arr.shape[1], lips_x + 15)
    mouth_patch = L[nose_y + 25 : min(arr.shape[0], nose_y + 110), mx0:mx1]
    side_dark_mouth_px = int((mouth_patch < 55.0).sum())

    return {
        "side_H_px": H,
        "side_back_to_nose_h": back_to_nose_h,
        "side_cigar_past_lips_h": cigar_past_lips_h,
        "side_cigar_thick_h": cigar_thick_h,
        "side_dark_mouth_px": side_dark_mouth_px,
    }


def measure_all(views: dict) -> dict:
    rf = views["rest_front"]
    lf = views["laugh_front"]
    sd = views["side"]

    L_r, R_r, ipd_r = find_pupils(rf)
    L_l, R_l, ipd_l = find_pupils(lf)

    eyes_r = measure_eyes(rf, L_r, R_r, ipd_r)
    eyes_l = measure_eyes(lf, L_l, R_l, ipd_l)
    eye_close_pct = ((eyes_l["eye_open_ipd"] - eyes_r["eye_open_ipd"]) / max(eyes_r["eye_open_ipd"], 1e-6)) * 100.0

    brows_r = measure_brows(rf, L_r, R_r, ipd_r, eyes_r["eye_top_y"])
    brows_l = measure_brows(lf, L_l, R_l, ipd_l, eyes_l["eye_top_y"])

    hw = measure_head_width_and_ears(rf, L_r, R_r, ipd_r)
    nmc = measure_nose_mouth_chin_rest(rf, L_r, R_r, ipd_r)
    laugh_m = measure_laugh_metrics(rf, lf, L_r, R_r, ipd_r, L_l, R_l, ipd_l)
    skin_m = measure_skin_and_detail(rf, L_r, R_r, ipd_r)
    hair_m = measure_hair_and_outline(rf, L_r, R_r, ipd_r, hw["W_px"])
    side_m = measure_side(sd)

    return {
        "ipd_rest_px": ipd_r,
        "ipd_laugh_px": ipd_l,
        "eye_open_rest_ipd": eyes_r["eye_open_ipd"],
        "eye_open_laugh_ipd": eyes_l["eye_open_ipd"],
        "eye_close_pct": eye_close_pct,
        "mouth_corner_upturn_ipd": laugh_m["mouth_corner_upturn_ipd"],
        "mouth_corner_vs_pupil_px": laugh_m["mouth_corner_vs_pupil_px"],
        "teeth_lum_p95": laugh_m["teeth_lum_p95"],
        "cheek_outline_rise_px": laugh_m["cheek_outline_rise_px"],
        "brow_band_rest_ipd": brows_r["brow_band_ipd"],
        "brow_band_laugh_ipd": brows_l["brow_band_ipd"],
        "nose_base_to_mouth_ipd": nmc["nose_base_to_mouth_ipd"],
        "ipd_over_w": hw["ipd_over_w"],
        "lower_lip_shadow_ipd": nmc["lower_lip_shadow_ipd"],
        "under_mouth_crease_count": nmc["under_mouth_crease_count"],
        "under_mouth_creases_ipd": nmc["under_mouth_creases_ipd"],
        "nose_tip_hang_ipd": nmc["nose_tip_hang_ipd"],
        "sclera_peak_lum": eyes_r["sclera_peak_lum"],
        "iris_max_lum": eyes_r["iris_max_lum"],
        "brow_to_eye_top_ipd": brows_r["brow_to_eye_top_ipd"],
        "brow_inner_drop_ipd": brows_r["brow_inner_drop_ipd"],
        "detail_sd_cheek": skin_m["detail_sd_cheek"],
        "detail_sd_chin": skin_m["detail_sd_chin"],
        "detail_sd_undereye": skin_m["detail_sd_undereye"],
        "skin_sat": skin_m["skin_sat"],
        "skin_blue": skin_m["skin_blue"],
        "ear_h_over_w": hw["ear_h_over_w"],
        "ear_protrude_over_w": hw["ear_protrude_over_w"],
        "ear_top_above_pupil_ipd": hw["ear_top_above_pupil_ipd"],
        "side_hair_band_over_w": hair_m["side_hair_band_over_w"],
        "hair_lum": hair_m["hair_lum"],
        "outline_straight_pct": hair_m["outline_straight_pct"],
        "side_back_to_nose_h": side_m["side_back_to_nose_h"],
        "side_cigar_past_lips_h": side_m["side_cigar_past_lips_h"],
        "side_cigar_thick_h": side_m["side_cigar_thick_h"],
        "side_dark_mouth_px": side_m["side_dark_mouth_px"],
    }


def _check_bar(sheet_v: float, build_v: float, rel_tol: float | None = 0.10) -> str:
    if rel_tol is None or abs(sheet_v) < 1e-6:
        return "INFO"
    tol = abs(sheet_v) * rel_tol
    return "PASS" if abs(build_v - sheet_v) <= tol else "FAIL"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--sheet-dir", required=True, help="Directory with /tmp copies of F1.png and P1.png")
    ap.add_argument("--film-dir", required=True, help="Directory with film proof renders")
    ap.add_argument("--rough-dir", required=True, help="Directory with rough proof renders")
    ap.add_argument("--json-out", default=None, help="Optional JSON output path")
    args = ap.parse_args()

    sheet = measure_all(load_sheet_crops(args.sheet_dir))
    film = measure_all(load_build_views(args.film_dir))
    rough = measure_all(load_build_views(args.rough_dir))

    rows = [
        ("(a) LAUGH", "eye_open_rest_ipd", "Eye open rest (IPD)", ".3f", 0.10),
        ("(a) LAUGH", "eye_open_laugh_ipd", "Eye open laugh (IPD)", ".3f", 0.10),
        ("(a) LAUGH", "eye_close_pct", "Laugh eye close (%)", "+.1f", 0.20),
        ("(a) LAUGH", "mouth_corner_upturn_ipd", "Mouth corner upturn (IPD)", "+.3f", 0.10),
        ("(a) LAUGH", "mouth_corner_vs_pupil_px", "Mouth corner vs pupil (px)", "+.1f", 0.10),
        ("(a) LAUGH", "teeth_lum_p95", "Teeth lum p95", ".1f", 0.10),
        ("(a) LAUGH", "cheek_outline_rise_px", "Cheek outline shift (px)", "+.1f", None),
        ("(a) LAUGH", "brow_band_rest_ipd", "Brow band rest (IPD)", ".3f", 0.10),
        ("(a) LAUGH", "brow_band_laugh_ipd", "Brow band laugh (IPD)", ".3f", 0.10),
        ("(b) RATIO", "nose_base_to_mouth_ipd", "Nose base to mouth (IPD)", ".3f", 0.10),
        ("(b) RATIO", "ipd_over_w", "IPD / W", ".3f", 0.10),
        ("(c) LIP/CHIN", "lower_lip_shadow_ipd", "Lower lip shadow (IPD)", ".3f", 0.10),
        ("(c) LIP/CHIN", "under_mouth_crease_count", "Under-mouth crease count", ".0f", 0.10),
        ("(c) LIP/CHIN", "nose_tip_hang_ipd", "Nose tip hang (IPD)", ".3f", 0.10),
        ("(d) EYE/SKIN", "sclera_peak_lum", "Sclera peak lum", ".1f", 0.10),
        ("(d) EYE/SKIN", "iris_max_lum", "Iris max lum (catchlight)", ".1f", 0.10),
        ("(d) EYE/SKIN", "brow_to_eye_top_ipd", "Brow to eye top (IPD)", ".3f", 0.10),
        ("(d) EYE/SKIN", "brow_inner_drop_ipd", "Brow inner drop (IPD)", ".3f", 0.10),
        ("(d) EYE/SKIN", "detail_sd_cheek", "Fine detail SD cheek", ".2f", 0.10),
        ("(d) EYE/SKIN", "detail_sd_chin", "Fine detail SD chin", ".2f", 0.10),
        ("(d) EYE/SKIN", "detail_sd_undereye", "Fine detail SD under-eye", ".2f", 0.10),
        ("(d) EYE/SKIN", "skin_sat", "Skin saturation", ".3f", 0.10),
        ("(d) EYE/SKIN", "skin_blue", "Skin blue mean", ".1f", 0.10),
        ("(e) EAR/HAIR", "ear_h_over_w", "Ear height / W", ".3f", 0.10),
        ("(e) EAR/HAIR", "ear_protrude_over_w", "Ear protrude / W", ".3f", 0.10),
        ("(e) EAR/HAIR", "ear_top_above_pupil_ipd", "Ear top above pupil (IPD)", "+.3f", 0.10),
        ("(e) EAR/HAIR", "side_hair_band_over_w", "Side hair band / W", ".3f", 0.10),
        ("(e) EAR/HAIR", "hair_lum", "Hair luminance", ".1f", 0.10),
        ("(e) EAR/HAIR", "outline_straight_pct", "Outline straight runs (%)", ".1f", 0.10),
        ("(f) SIDE", "side_back_to_nose_h", "Side back-to-nose / H", ".3f", 0.10),
        ("(f) SIDE", "side_cigar_past_lips_h", "Side cigar past lips / H", ".3f", None),
        ("(f) SIDE", "side_cigar_thick_h", "Side cigar thick / H", ".3f", 0.10),
        ("(f) SIDE", "side_dark_mouth_px", "Side dark mouth px", ".0f", 0.10),
    ]

    print(f"{'Group':12s} | {'Metric':28s} | {'Sheet':>8s} | {'Film':>8s} | {'F-Bar':5s} | {'Rough':>8s} | {'R-Bar':5s}")
    print("-" * 92)
    for grp, key, label, fmt, tol in rows:
        sv, fv, rv = float(sheet[key]), float(film[key]), float(rough[key])
        fb = _check_bar(sv, fv, rel_tol=tol)
        rb = _check_bar(sv, rv, rel_tol=tol)
        print(f"{grp:12s} | {label:28s} | {format(sv, fmt):>8s} | {format(fv, fmt):>8s} | {fb:5s} | {format(rv, fmt):>8s} | {rb:5s}")

    print(f"\nUnder-mouth creases (IPD below pupils): Sheet={sheet['under_mouth_creases_ipd']} | Film={film['under_mouth_creases_ipd']} | Rough={rough['under_mouth_creases_ipd']}")

    if args.json_out:
        with open(args.json_out, "w") as f:
            json.dump({"sheet": sheet, "film": film, "rough": rough}, f, indent=2)


if __name__ == "__main__":
    main()
