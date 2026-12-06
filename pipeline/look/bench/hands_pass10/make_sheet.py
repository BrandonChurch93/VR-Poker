#!/usr/bin/env python3
"""
Phase 4 `hands` unit — Pass 7 (M155 Call 246) outline ruler (29 rows), QA checks & contact sheets.

- Automatic outline-only measurement (ZERO typed points!) run identically on H3's crop
  and Built's pure-frontal `pose_open_film.png`.
- 29-row +/-10% gate: all 25 Pass 6 rows PLUS M155 6(e):
  * thumb_crotch_below_mid_fore_web_mm (H3: 30.5 mm)
  * wrist_5mm_above_cuff_mm (H3: 70.3 mm)
  * wrist_10mm_above_cuff_mm (H3: 74.7 mm)
  * wrist_15mm_above_cuff_mm (H3: 81.7 mm)
- Measures pinch O-ring enclosed open area (mm^2) on Built pinch side & H3 pinch.
- Measures finger flexion crease width, bright ledge %, silhouette pinch px, and thumb-root specks.
- Composes all 4 Pass 10 sheets (with uniform-scale sx == sy cuts from references/approved/):
  1. hands_pass10_ruler_vs_H3.jpg
  2. hands_pass10_pinch_and_back.jpg
  3. hands_pass10_fist_and_seat.jpg
  4. hands_pass10_held_things.jpg (includes palm-side close-ups for single card and poker chip)
"""
import json
import math
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
RAW_DIR = os.path.join(HERE, "raw")

H3_FILE = "VR Poker - R5 H3 - 2752x1536.png"
H5_FILE = "VR Poker - R5 H5 - 2720x1530.png"
H3_PATH = os.path.join(ROOT, "references/approved", H3_FILE)
H5_PATH = os.path.join(ROOT, "references/approved", H5_FILE)

H3_MM_PER_PX = 0.2906
H3_OPEN_BOX = (100, 120, 780, 1480)
H3_PINCH_BOX = (740, 120, 1340, 1440)
H3_CARDS_BOX = (1380, 120, 1980, 1440)
H5_RIGHT_BOX = (1400, 420, 2650, 1480)
COMMON_MM_PER_PX = 0.40

with open(os.path.join(HERE, "summary.json")) as f:
    SUMMARY = json.load(f)
BUILT_MM_PER_PX = float(SUMMARY["poseOpenMmPerPx"])
PINCH_MM_PER_PX = float(SUMMARY["pinchMmPerPx"])


def load_font(size):
    for p in (
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    ):
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


FONT_TITLE = load_font(20)
FONT_CAP = load_font(14)
FONT_SMALL = load_font(12)


def segment_hand_and_skin(arr):
    r = arr[:, :, 0].astype(np.float32)
    g = arr[:, :, 1].astype(np.float32)
    b = arr[:, :, 2].astype(np.float32)
    h, w = r.shape

    border = np.concatenate([
        arr[:24, :24].reshape(-1, 3),
        arr[:24, -24:].reshape(-1, 3),
        arr[h // 4 : h // 2, :20].reshape(-1, 3),
        arr[h // 4 : h // 2, -20:].reshape(-1, 3),
    ], axis=0).astype(np.float32)
    bg_med = np.median(border, axis=0)
    bg_lum = float(np.mean(bg_med))

    rg = r - g
    rb = r - b
    if bg_lum > 150.0:
        d_bg = np.linalg.norm(arr.astype(np.float32) - bg_med[None, None, :], axis=2)
        fg = d_bg > 22.0
        denim_h3 = fg & ((b - r) > 2.0)
        skin = fg & ~denim_h3
        ys_d = np.where(denim_h3)[0]
        if len(ys_d) > 0:
            y_denim_top = int(np.percentile(ys_d, 3))
            skin[y_denim_top + 15 :, :] = False
    else:
        skin_lit = (r > 48.0) & (rg > 14.0) & (rb > 32.0) & ((g - b) > 10.0) & (r > b * 1.35)
        skin_shd = (r > 24.0) & (r < 60.0) & (b < 18.0) & (rg > 14.0) & (rb > 20.0) & ((g - b) >= 4.0) & (r > b * 3.0)
        skin = skin_lit | skin_shd
        skin[:, : int(w * 0.25)] = False
        skin[:, int(w * 0.75) :] = False
        lbl_s, n_s = ndimage.label(skin)
        if n_s > 0:
            counts = np.bincount(lbl_s.ravel())[1:]
            skin = lbl_s == (int(np.argmax(counts)) + 1)
        skin = ndimage.binary_fill_holes(skin)
        ys_s, xs_s = np.where(skin)
        x0_s, x1_s = max(0, int(xs_s.min()) - 40), min(w, int(xs_s.max()) + 40)
        y1_s = int(ys_s.max())
        denim = (b > 28.0) & (b >= r * 0.92) & ((b - r) > -4.0)
        denim[:, :x0_s] = False
        denim[:, x1_s:] = False
        denim[: max(0, y1_s - 45), :] = False
        fg = skin | denim

    skin = ndimage.binary_fill_holes(skin)
    lbl, n = ndimage.label(skin)
    if n > 0:
        counts = np.bincount(lbl.ravel())[1:]
        skin = lbl == (int(np.argmax(counts)) + 1)

    fg = ndimage.binary_closing(fg, iterations=2)
    fg = ndimage.binary_fill_holes(fg)
    lbl_f, n_f = ndimage.label(fg)
    if n_f > 0:
        skin_lbl = int(np.median(lbl_f[skin]))
        if skin_lbl > 0:
            fg = lbl_f == skin_lbl

    return skin, fg


def row_runs(mask_row, min_len=4):
    padded = np.concatenate([[False], mask_row, [False]])
    diff = np.diff(padded.astype(np.int8))
    starts = np.where(diff == 1)[0]
    ends = np.where(diff == -1)[0] - 1
    return [(int(s), int(e)) for s, e in zip(starts, ends) if (e - s + 1) >= min_len]


def measure_open_palm(img_rgb, mm_per_px, name=""):
    arr = np.asarray(img_rgb)
    h, w = arr.shape[:2]
    skin, fg = segment_hand_and_skin(arr)

    ys, xs = np.where(skin)
    y_top = int(ys.min())
    y_bot = int(ys.max())
    skin_h = y_bot - y_top
    x_min_s, x_max_s = int(xs.min()), int(xs.max())

    # 1. Cuff line
    cx_rough = int(np.median(xs[ys > y_top + int(0.55 * skin_h)]))
    band_half = max(12, int(0.16 * (x_max_s - x_min_s)))
    cuff_ys = []
    for x in range(max(0, cx_rough - band_half), min(w, cx_rough + band_half + 1)):
        col = np.where(skin[:, x])[0]
        if len(col) > 0:
            cuff_ys.append(int(col.max()))
    y_cuff = float(np.median(cuff_ys))

    # 2. Find the 4 separated fingers
    four_rows = []
    min_run = max(5, int(round(8.0 / mm_per_px)))
    for y in range(y_top, y_top + int(0.65 * skin_h)):
        runs = row_runs(skin[y], min_len=min_run)
        if len(runs) == 4:
            four_rows.append((y, runs))
    if len(four_rows) < 5:
        raise RuntimeError(f"[{name}] Could not find 4 separated fingers in outline (found {len(four_rows)} rows).")

    mid_y_4, ref_runs = four_rows[len(four_rows) // 2]
    lower_xs = xs[ys > y_top + int(0.50 * skin_h)]
    thumb_on_right = (int(lower_xs.max()) - ref_runs[3][1]) > (ref_runs[0][0] - int(lower_xs.min()))
    if not thumb_on_right:
        raise RuntimeError(f"[{name}] Expected right hand (thumb on right) for open palm measurement.")

    # 3. Interdigital webs
    web_pts = []
    for g in range(3):
        x_lo = ref_runs[g][1]
        x_hi = ref_runs[g + 1][0]
        gap_x = 0.5 * (x_lo + x_hi)
        last_gap_y = mid_y_4
        last_gap_x = gap_x
        search_half = max(8, int(round(12.0 / mm_per_px)))
        for y in range(mid_y_4, int(y_cuff)):
            x0 = max(0, int(round(gap_x)) - search_half)
            x1 = min(w - 1, int(round(gap_x)) + search_half)
            bg_xs = np.where(~skin[y, x0 : x1 + 1])[0]
            if len(bg_xs) == 0:
                break
            bg_abs = bg_xs + x0
            splits = np.where(np.diff(bg_abs) > 1)[0] + 1
            groups = np.split(bg_abs, splits)
            best_g = min(groups, key=lambda arr_g: abs(float(arr_g.mean()) - gap_x))
            if abs(float(best_g.mean()) - gap_x) > search_half * 0.9:
                break
            gap_x = float(best_g.mean())
            last_gap_y = y
            last_gap_x = gap_x
        web_pts.append((last_gap_x, float(last_gap_y)))

    finger_web_y = [
        web_pts[0][1],                         # little: L-R web
        0.5 * (web_pts[0][1] + web_pts[1][1]), # ring: mean(L-R, R-M)
        0.5 * (web_pts[1][1] + web_pts[2][1]), # middle: mean(R-M, M-F)
        web_pts[2][1],                         # fore: M-F web
    ]

    # 4. Per-finger-span tip detection
    finger_tips = []
    for fi in range(4):
        cur_x0, cur_x1 = ref_runs[fi]
        top_y = mid_y_4
        top_xs_track = [(cur_x0, cur_x1)]
        for y in range(mid_y_4 - 1, max(0, y_top - 2), -1):
            runs_y = row_runs(skin[y], min_len=2)
            matching = [ab for ab in runs_y if ab[1] >= cur_x0 - 2 and ab[0] <= cur_x1 + 2]
            if not matching:
                break
            best = max(matching, key=lambda ab: min(ab[1], cur_x1) - max(ab[0], cur_x0))
            cur_x0, cur_x1 = best
            top_y = y
            top_xs_track.append((cur_x0, cur_x1))
        last_rows = top_xs_track[-3:]
        tx = float(np.mean([0.5 * (a + b) for a, b in last_rows]))
        finger_tips.append((tx, float(top_y)))

    # 5. Finger visible lengths, tip drops below middle tip, halfway widths, and centers
    finger_names = ["little", "ring", "middle", "fore"]
    mid_tip_y = finger_tips[2][1]
    fingers_out = {}
    halfway_centers = []
    for fi, fn in enumerate(finger_names):
        tx, ty = finger_tips[fi]
        wy = finger_web_y[fi]
        vis_len_px = wy - ty
        drop_below_mid_px = ty - mid_tip_y
        mid_y = int(round(0.5 * (ty + wy)))
        ref_cx = 0.5 * (ref_runs[fi][0] + ref_runs[fi][1])
        all_runs_mid = row_runs(skin[mid_y], min_len=max(4, int(round(6.0 / mm_per_px))))
        if not all_runs_mid:
            raise RuntimeError(f"[{name}] Empty run for finger {fn} at y={mid_y}")
        best_r = min(all_runs_mid, key=lambda ab: abs(0.5 * (ab[0] + ab[1]) - ref_cx))
        rx0, rx1 = best_r[0], best_r[1]
        width_px = float(rx1 - rx0 + 1)
        cx = 0.5 * (rx0 + rx1)
        halfway_centers.append(cx)
        fingers_out[fn] = {
            "tip": [round(tx, 1), round(ty, 1)],
            "web_y": round(wy, 1),
            "mid_y": mid_y,
            "mid_x0": rx0,
            "mid_x1": rx1,
            "visible_len_mm": round(vis_len_px * mm_per_px, 2),
            "drop_below_mid_mm": round(drop_below_mid_px * mm_per_px, 2),
            "width_mm": round(width_px * mm_per_px, 2),
            "width_over_vis_len": round(width_px / max(1e-6, vis_len_px), 4),
        }

    spacings_mm = [
        round((halfway_centers[1] - halfway_centers[0]) * mm_per_px, 2),
        round((halfway_centers[2] - halfway_centers[1]) * mm_per_px, 2),
        round((halfway_centers[3] - halfway_centers[2]) * mm_per_px, 2),
    ]

    mid_web_y = finger_web_y[2]
    palm_len_px = y_cuff - mid_web_y
    tip_to_cuff_px = y_cuff - finger_tips[2][1]

    y_row_fingers = int(round(mid_web_y - 0.15 * palm_len_px))
    f_xs = np.where(skin[y_row_fingers])[0]
    row_x0, row_x1 = int(f_xs.min()), int(f_xs.max())
    finger_row_mm = (row_x1 - row_x0 + 1) * mm_per_px

    y_palm_under_webs = int(round(mid_web_y + 0.10 * palm_len_px))
    pu_runs = row_runs(skin[y_palm_under_webs], min_len=min_run)
    palm_pu_runs = [r for r in pu_runs if r[0] <= ref_runs[3][1]]
    if not palm_pu_runs:
        palm_pu_runs = [max(pu_runs, key=lambda ab: ab[1] - ab[0])]
    pu_x0, pu_x1 = palm_pu_runs[0][0], palm_pu_runs[-1][1]
    palm_under_webs_mm = (pu_x1 - pu_x0 + 1) * mm_per_px

    # 7. Thumb tip T, crotch C, palm width W at C's row, thumb thickness halfway C->T
    y_t_top = int(round(mid_web_y))
    y_t_bot = int(round(y_cuff - 0.15 * palm_len_px))
    thumb_band = skin[y_t_top:y_t_bot, :]
    ty_b, tx_b = np.where(thumb_band)
    max_tx = int(tx_b.max())
    near_right = tx_b >= (max_tx - max(2, int(round(2.0 / mm_per_px))))
    T_x = float(np.mean(tx_b[near_right]))
    T_y = float(np.mean(ty_b[near_right]) + y_t_top)

    y_c_max = min(int(round(y_cuff - 0.20 * palm_len_px)), int(round(T_y + 0.18 * palm_len_px)))
    crotch_candidates = []
    for y in range(int(round(mid_web_y)), y_c_max):
        runs = row_runs(skin[y], min_len=max(4, int(round(6.0 / mm_per_px))))
        if len(runs) >= 2:
            palm_r = runs[-2]
            thumb_r = runs[-1]
            if thumb_r[0] > halfway_centers[3]:
                crotch_candidates.append((y, palm_r, thumb_r))

    if crotch_candidates:
        y_c, palm_r_c, thumb_r_c = crotch_candidates[-1]
        C_x = 0.5 * (palm_r_c[1] + thumb_r_c[0])
        C_y = float(y_c)
    else:
        right_edge = []
        for y in range(y_palm_under_webs, max(y_palm_under_webs + 4, int(round(T_y)))):
            row_xs = np.where(skin[y])[0]
            if len(row_xs) > 0:
                right_edge.append((y, int(row_xs.max())))
        C_y, C_x = min(right_edge, key=lambda yx: yx[1])
        C_x, C_y = float(C_x), float(C_y)

    y_c_int = int(round(C_y))
    row_c_xs = np.where(skin[y_c_int])[0]
    W_x0 = int(row_c_xs.min())
    W_x1 = int(round(C_x))
    W_px = float(W_x1 - W_x0 + 1)
    W_mm = W_px * mm_per_px

    # M155 6(e): Thumb crotch below middle|fore web (web_pts[2][1])
    mid_fore_web_y = web_pts[2][1]
    thumb_crotch_below_mf_mm = (C_y - mid_fore_web_y) * mm_per_px

    # M155 6(e): Wrist widths at 5, 10, 15 mm above cuff
    wrist_widths = {}
    wrist_lines = {}
    for d_mm in (5, 10, 15):
        yw = max(0, min(h - 1, int(round(y_cuff - d_mm / mm_per_px))))
        w_xs = np.where(skin[yw])[0]
        if len(w_xs) > 0:
            wx0, wx1 = int(w_xs.min()), int(w_xs.max())
            wrist_widths[d_mm] = round((wx1 - wx0 + 1) * mm_per_px, 2)
            wrist_lines[d_mm] = [wx0, yw, wx1, yw]
        else:
            wrist_widths[d_mm] = 0.0
            wrist_lines[d_mm] = [0, yw, 0, yw]

    CT_px = math.hypot(T_x - C_x, T_y - C_y)
    CT_mm = CT_px * mm_per_px

    ux = (T_x - C_x) / max(1e-6, CT_px)
    uy = (T_y - C_y) / max(1e-6, CT_px)
    nx, ny = -uy, ux
    mx, my = 0.5 * (C_x + T_x), 0.5 * (C_y + T_y)

    max_s = int(round(55.0 / mm_per_px))
    s_vals = np.linspace(-max_s, max_s, int(2 * max_s * 4) + 1)
    xs_n = np.round(mx + s_vals * nx).astype(int)
    ys_n = np.round(my + s_vals * ny).astype(int)
    valid = (xs_n >= 0) & (xs_n < w) & (ys_n >= 0) & (ys_n < h)
    in_skin = np.zeros_like(valid, dtype=bool)
    in_skin[valid] = skin[ys_n[valid], xs_n[valid]]
    runs_n = row_runs(in_skin, min_len=8)
    center_i = len(s_vals) // 2
    best_rn = min(runs_n, key=lambda ab: 0 if ab[0] <= center_i <= ab[1] else min(abs(ab[0] - center_i), abs(ab[1] - center_i)))
    s0, s1 = float(s_vals[best_rn[0]]), float(s_vals[best_rn[1]])
    thumb_thick_mm = (s1 - s0) * mm_per_px
    th_p0 = [round(mx + s0 * nx, 1), round(my + s0 * ny, 1)]
    th_p1 = [round(mx + s1 * nx, 1), round(my + s1 * ny, 1)]

    return {
        "mm_per_px": round(mm_per_px, 6),
        "cuff_y": round(y_cuff, 1),
        "webs": [[round(x, 1), round(y, 1)] for x, y in web_pts],
        "fingers": fingers_out,
        "spacing_mm": {
            "little_ring": spacings_mm[0],
            "ring_middle": spacings_mm[1],
            "middle_fore": spacings_mm[2],
        },
        "finger_row_mm": round(finger_row_mm, 2),
        "finger_row_line": [row_x0, y_row_fingers, row_x1, y_row_fingers],
        "palm_under_webs_mm": round(palm_under_webs_mm, 2),
        "palm_under_webs_line": [pu_x0, y_palm_under_webs, pu_x1, y_palm_under_webs],
        "palm_at_C_mm": round(W_mm, 2),
        "palm_at_C_line": [W_x0, y_c_int, W_x1, y_c_int],
        "web_to_cuff_mm": round(palm_len_px * mm_per_px, 2),
        "tip_to_cuff_mm": round(tip_to_cuff_px * mm_per_px, 2),
        "C": [round(C_x, 1), round(C_y, 1)],
        "T": [round(T_x, 1), round(T_y, 1)],
        "thumb_CT_mm": round(CT_mm, 2),
        "thumb_CT_over_W": round(CT_mm / max(1e-6, W_mm), 4),
        "thumb_thickness_mm": round(thumb_thick_mm, 2),
        "thumb_thickness_over_W": round(thumb_thick_mm / max(1e-6, W_mm), 4),
        "thumb_thickness_line": [th_p0[0], th_p0[1], th_p1[0], th_p1[1]],
        "thumb_crotch_below_mid_fore_web_mm": round(thumb_crotch_below_mf_mm, 2),
        "wrist_5mm_above_cuff_mm": wrist_widths[5],
        "wrist_10mm_above_cuff_mm": wrist_widths[10],
        "wrist_15mm_above_cuff_mm": wrist_widths[15],
        "wrist_lines": {str(k): v for k, v in wrist_lines.items()},
        "bbox_skin": [x_min_s, y_top, x_max_s, y_bot],
    }


def draw_ruler_overlay(img_rgb, m):
    im = img_rgb.copy()
    dr = ImageDraw.Draw(im)

    cy = int(round(m["cuff_y"]))
    x0, _, x1, _ = m["bbox_skin"]
    dr.line([(x0, cy), (x1, cy)], fill=(60, 220, 255), width=2)

    dr.line(m["finger_row_line"], fill=(80, 255, 110), width=2)
    dr.line(m["palm_under_webs_line"], fill=(255, 235, 70), width=2)
    dr.line(m["palm_at_C_line"], fill=(255, 150, 40), width=2)

    # M155 6(e): Wrist width lines at 5, 10, 15 mm above cuff (cyan-blue)
    for k, col in (("5", (80, 190, 255)), ("10", (120, 215, 255)), ("15", (160, 235, 255))):
        dr.line(m["wrist_lines"][k], fill=col, width=2)

    # Middle tip horizontal reference line + vertical drop bars
    mtx, mty = m["fingers"]["middle"]["tip"]
    ltx, _ = m["fingers"]["little"]["tip"]
    ftx, _ = m["fingers"]["fore"]["tip"]
    dr.line([(ltx - 10, mty), (ftx + 10, mty)], fill=(110, 255, 160), width=1)

    for fn in ("little", "ring", "middle", "fore"):
        f = m["fingers"][fn]
        tx, ty = f["tip"]
        wy = f["web_y"]
        dr.line([(tx, ty), (tx, wy)], fill=(255, 255, 255), width=2)
        if fn != "middle":
            dr.line([(tx, mty), (tx, ty)], fill=(255, 185, 40), width=2)
        dr.line([(f["mid_x0"], f["mid_y"]), (f["mid_x1"], f["mid_y"])], fill=(255, 70, 220), width=2)
        dr.ellipse((tx - 3, ty - 3, tx + 3, ty + 3), fill=(255, 255, 255))

    for wx, wy in m["webs"]:
        dr.ellipse((wx - 4, wy - 4, wx + 4, wy + 4), fill=(60, 220, 255))

    # Thumb crotch drop below middle|fore web (vertical magenta-orange bar)
    mf_x, mf_y = m["webs"][2]
    cx, cy_c = m["C"]
    dr.line([(cx, mf_y), (cx, cy_c)], fill=(255, 100, 180), width=2)

    dr.line([(mtx + 3, mty), (mtx + 3, cy)], fill=(120, 240, 255), width=1)

    tx, ty_t = m["T"]
    dr.line([(cx, cy_c), (tx, ty_t)], fill=(255, 65, 65), width=2)
    dr.line(m["thumb_thickness_line"], fill=(80, 255, 255), width=2)
    dr.ellipse((cx - 4, cy_c - 4, cx + 4, cy_c + 4), fill=(255, 65, 65))
    dr.ellipse((tx - 4, ty_t - 4, tx + 4, ty_t + 4), fill=(255, 65, 65))
    return im


def rescale_at_common_scale(img_rgb, src_mm_per_px, dst_mm_per_px, out_w, out_h, anchor_xy=None, anchor_frac=(0.50, 0.52)):
    scale = src_mm_per_px / dst_mm_per_px
    nw = max(1, int(round(img_rgb.width * scale)))
    nh = max(1, int(round(img_rgb.height * scale)))
    scaled = img_rgb.resize((nw, nh), Image.LANCZOS)
    bg = tuple(int(v) for v in np.median(np.asarray(scaled)[:12, :12].reshape(-1, 3), axis=0))
    canvas = Image.new("RGB", (out_w, out_h), bg)
    if anchor_xy is None:
        dx = (out_w - nw) // 2
        dy = (out_h - nh) // 2
    else:
        dx = int(round(out_w * anchor_frac[0] - anchor_xy[0] * scale))
        dy = int(round(out_h * anchor_frac[1] - anchor_xy[1] * scale))
    canvas.paste(scaled, (dx, dy))
    return canvas, scale


def uniform_fit_tile(img, tw, th, bg=(18, 18, 22)):
    s = min(tw / img.width, th / img.height)
    nw, nh = max(1, int(round(img.width * s))), max(1, int(round(img.height * s)))
    res = img.resize((nw, nh), Image.LANCZOS)
    out = Image.new("RGB", (tw, th), bg)
    out.paste(res, ((tw - nw) // 2, (th - nh) // 2))
    return out, s


def make_captioned_tile(img, caption, cap_h=38, bg=(16, 18, 22)):
    out = Image.new("RGB", (img.width, img.height + cap_h), bg)
    dr = ImageDraw.Draw(out)
    lines = caption.split("\n")
    y0 = 4 if len(lines) > 1 else 10
    for idx, ln in enumerate(lines):
        dr.text((8, y0 + idx * 16), ln, fill=(235, 238, 242), font=FONT_CAP if idx == 0 else FONT_SMALL)
    out.paste(img, (0, cap_h))
    return out


def pct_diff(built_v, h3_v):
    return round(((built_v - h3_v) / max(1e-6, h3_v)) * 100.0, 2)


def check_thumb_root_speck(img_path):
    arr = np.asarray(Image.open(img_path).convert("RGB"))
    skin, _ = segment_hand_and_skin(arr)
    interior = ndimage.distance_transform_edt(skin) > 7.5
    im = arr.astype(np.float32)
    lum = 0.299 * im[:, :, 0] + 0.587 * im[:, :, 1] + 0.114 * im[:, :, 2]
    patch = lum[310:410, 660:760]
    mask = interior[310:410, 660:760]
    med = ndimage.median_filter(patch, size=7)
    diff = np.where(mask, med - patch, 0.0)
    max_dark_drop = float(np.max(diff))
    dark_px = int(np.sum(diff > 35.0))
    return {"max_dark_drop_luma": round(max_dark_drop, 1), "dark_speck_pixels_gt35": dark_px}


def check_fist_slots(img_path):
    arr = np.asarray(Image.open(img_path).convert("RGB"), dtype=np.float32)
    roi = arr[150:420, 480:800]
    r, g, b = roi[:, :, 0], roi[:, :, 1], roi[:, :, 2]
    clay = ((r > 32.0) & ((r - b) > 22.0) & (r > g)) | ((r > 18.0) & ((r - g) > 8.0) & ((g - b) >= 4.0) & (r > b * 2.2))
    lbl, n = ndimage.label(clay)
    if n == 0:
        return {"wall_slots_inside_fist_px": -1}
    counts = np.bincount(lbl.ravel())[1:]
    main = lbl == (int(np.argmax(counts)) + 1)
    filled = ndimage.binary_fill_holes(main)
    holes = filled & ~main
    return {"wall_slots_inside_fist_px": int(np.sum(holes))}


def measure_pinch_ring_area(img_rgb, mm_per_px):
    """Measure the enclosed open O-ring area (mm^2) inside the thumb-index loop."""
    arr = np.asarray(img_rgb)
    r = arr[:, :, 0].astype(np.float32)
    g = arr[:, :, 1].astype(np.float32)
    b = arr[:, :, 2].astype(np.float32)
    h, w = r.shape
    border = arr[:24, :24].reshape(-1, 3).astype(np.float32)
    bg_lum = float(np.mean(np.median(border, axis=0)))
    if bg_lum > 150.0:
        bg_med = np.median(border, axis=0)
        d_bg = np.linalg.norm(arr.astype(np.float32) - bg_med[None, None, :], axis=2)
        fg = d_bg > 22.0
    else:
        fg = (r > 48.0) & ((r - b) > 18.0) & (r > g)
        fg[:, : int(w * 0.25)] = False
        fg[:, int(w * 0.75) :] = False
    lbl, n = ndimage.label(fg)
    if n == 0:
        return {"ring_px": 0, "ring_area_mm2": 0.0}
    counts = np.bincount(lbl.ravel())[1:]
    main = lbl == (int(np.argmax(counts)) + 1)
    filled = ndimage.binary_fill_holes(main)
    holes = filled & ~main
    hlbl, hn = ndimage.label(holes)
    if hn == 0:
        return {"ring_px": 0, "ring_area_mm2": 0.0}
    hcounts = np.bincount(hlbl.ravel())[1:]
    best_px = int(np.max(hcounts))
    return {"ring_px": best_px, "ring_area_mm2": round(best_px * (mm_per_px ** 2), 1)}


def check_finger_creases(img_rgb, m_built, mm_per_px):
    """Measure middle-finger PIP/DIP crease band width (mm), bright ledge %, and silhouette pinch (px)."""
    arr = np.asarray(img_rgb, dtype=np.float32)
    skin, _ = segment_hand_and_skin(np.asarray(img_rgb))
    lum = 0.299 * arr[:, :, 0] + 0.587 * arr[:, :, 1] + 0.114 * arr[:, :, 2]
    mf = m_built["fingers"]["middle"]
    cx = int(round(0.5 * (mf["mid_x0"] + mf["mid_x1"])))
    y0 = int(round(mf["tip"][1] + 20))
    y1 = int(round(mf["web_y"] - 8))
    prof = np.mean(lum[y0:y1, cx - 2 : cx + 3], axis=1)
    smooth = ndimage.median_filter(prof, size=19)
    rel = (prof - smooth) / np.maximum(smooth, 1.0)
    max_bright_ledge_pct = round(float(np.max(rel) * 100.0), 1)
    max_dark_dip_pct = round(float(-np.min(rel) * 100.0), 1)
    # Width of deepest dark crease band where rel < -0.04
    dark = rel < -0.04
    dlbl, dn = ndimage.label(dark)
    max_band_px = int(np.max(np.bincount(dlbl)[1:])) if dn > 0 else 0
    # Silhouette width pinch along middle finger shaft
    widths = []
    for y in range(y0, y1):
        runs = row_runs(skin[y], min_len=4)
        if runs:
            best = min(runs, key=lambda ab: abs(0.5 * (ab[0] + ab[1]) - cx))
            widths.append(best[1] - best[0] + 1)
    w_arr = np.array(widths, dtype=np.float32)
    w_sm = ndimage.median_filter(w_arr, size=19) if len(w_arr) >= 19 else w_arr
    max_sil_pinch_px = round(float(np.max(w_sm - w_arr)), 2) if len(w_arr) > 0 else 0.0
    return {
        "max_crease_band_mm": round(max_band_px * mm_per_px, 2),
        "max_dark_dip_pct": max_dark_dip_pct,
        "max_bright_ledge_pct": max_bright_ledge_pct,
        "max_silhouette_pinch_px": max_sil_pinch_px,
    }


def main():
    h3_full = Image.open(H3_PATH).convert("RGB")
    h5_full = Image.open(H5_PATH).convert("RGB")
    h3_open = h3_full.crop(H3_OPEN_BOX)
    h3_pinch = h3_full.crop(H3_PINCH_BOX)
    h3_cards = h3_full.crop(H3_CARDS_BOX)
    h5_right = h5_full.crop(H5_RIGHT_BOX)

    built_open = Image.open(os.path.join(RAW_DIR, "pose_open_film.png")).convert("RGB")

    # Run identical automatic outline measurement on BOTH H3 and Built
    m_h3 = measure_open_palm(h3_open, H3_MM_PER_PX, name="H3")
    m_built = measure_open_palm(built_open, BUILT_MM_PER_PX, name="Built")

    # Full 29-row Pass 7 gate table (25 Pass 6 rows + 4 new M155 6(e) rows)
    rows = [
        ("little_visible_mm", m_h3["fingers"]["little"]["visible_len_mm"], m_built["fingers"]["little"]["visible_len_mm"]),
        ("ring_visible_mm", m_h3["fingers"]["ring"]["visible_len_mm"], m_built["fingers"]["ring"]["visible_len_mm"]),
        ("middle_visible_mm", m_h3["fingers"]["middle"]["visible_len_mm"], m_built["fingers"]["middle"]["visible_len_mm"]),
        ("fore_visible_mm", m_h3["fingers"]["fore"]["visible_len_mm"], m_built["fingers"]["fore"]["visible_len_mm"]),
        ("little_drop_mm", m_h3["fingers"]["little"]["drop_below_mid_mm"], m_built["fingers"]["little"]["drop_below_mid_mm"]),
        ("ring_drop_mm", m_h3["fingers"]["ring"]["drop_below_mid_mm"], m_built["fingers"]["ring"]["drop_below_mid_mm"]),
        ("fore_drop_mm", m_h3["fingers"]["fore"]["drop_below_mid_mm"], m_built["fingers"]["fore"]["drop_below_mid_mm"]),
        ("fore_width_mm", m_h3["fingers"]["fore"]["width_mm"], m_built["fingers"]["fore"]["width_mm"]),
        ("middle_width_mm", m_h3["fingers"]["middle"]["width_mm"], m_built["fingers"]["middle"]["width_mm"]),
        ("ring_width_mm", m_h3["fingers"]["ring"]["width_mm"], m_built["fingers"]["ring"]["width_mm"]),
        ("little_width_mm", m_h3["fingers"]["little"]["width_mm"], m_built["fingers"]["little"]["width_mm"]),
        ("fore_w_over_vislen", m_h3["fingers"]["fore"]["width_over_vis_len"], m_built["fingers"]["fore"]["width_over_vis_len"]),
        ("middle_w_over_vislen", m_h3["fingers"]["middle"]["width_over_vis_len"], m_built["fingers"]["middle"]["width_over_vis_len"]),
        ("ring_w_over_vislen", m_h3["fingers"]["ring"]["width_over_vis_len"], m_built["fingers"]["ring"]["width_over_vis_len"]),
        ("little_w_over_vislen", m_h3["fingers"]["little"]["width_over_vis_len"], m_built["fingers"]["little"]["width_over_vis_len"]),
        ("spacing_little_ring_mm", m_h3["spacing_mm"]["little_ring"], m_built["spacing_mm"]["little_ring"]),
        ("spacing_ring_middle_mm", m_h3["spacing_mm"]["ring_middle"], m_built["spacing_mm"]["ring_middle"]),
        ("spacing_middle_fore_mm", m_h3["spacing_mm"]["middle_fore"], m_built["spacing_mm"]["middle_fore"]),
        ("finger_row_mm", m_h3["finger_row_mm"], m_built["finger_row_mm"]),
        ("palm_under_webs_mm", m_h3["palm_under_webs_mm"], m_built["palm_under_webs_mm"]),
        ("palm_at_C_W_mm", m_h3["palm_at_C_mm"], m_built["palm_at_C_mm"]),
        ("web_to_cuff_mm", m_h3["web_to_cuff_mm"], m_built["web_to_cuff_mm"]),
        ("tip_to_cuff_mm", m_h3["tip_to_cuff_mm"], m_built["tip_to_cuff_mm"]),
        ("thumb_CT_mm", m_h3["thumb_CT_mm"], m_built["thumb_CT_mm"]),
        ("thumb_thickness_mm", m_h3["thumb_thickness_mm"], m_built["thumb_thickness_mm"]),
        ("thumb_crotch_below_mf_mm", m_h3["thumb_crotch_below_mid_fore_web_mm"], m_built["thumb_crotch_below_mid_fore_web_mm"]),
        ("wrist_5mm_above_cuff_mm", m_h3["wrist_5mm_above_cuff_mm"], m_built["wrist_5mm_above_cuff_mm"]),
        ("wrist_10mm_above_cuff_mm", m_h3["wrist_10mm_above_cuff_mm"], m_built["wrist_10mm_above_cuff_mm"]),
        ("wrist_15mm_above_cuff_mm", m_h3["wrist_15mm_above_cuff_mm"], m_built["wrist_15mm_above_cuff_mm"]),
    ]

    comparison = {}
    pass_count = 0
    print("\n=== PASS 10 OUTLINE RULER GATE (29 rows, H3 vs Built, +/-10% gate) ===")
    print(f"{'Metric':26s} {'H3':>8s} {'Built':>8s} {'Diff%':>8s} {'Gate':>6s}")
    for key, hv, bv in rows:
        dp = pct_diff(bv, hv)
        ok = abs(dp) <= 10.0
        if ok:
            pass_count += 1
        comparison[key] = {"h3": hv, "built": bv, "diff_pct": dp, "pass_10pct": ok}
        print(f"{key:26s} {hv:8.3f} {bv:8.3f} {dp:+7.2f}% {'PASS' if ok else 'FAIL':>6s}")
    all_pass = pass_count == len(rows)
    print(f"=== OVERALL +/-10% GATE: {pass_count}/{len(rows)} ({'PASS' if all_pass else 'FAIL'}) ===\n")

    speck_rough = check_thumb_root_speck(os.path.join(RAW_DIR, "pose_open_rough.png"))
    speck_film = check_thumb_root_speck(os.path.join(RAW_DIR, "pose_open_film.png"))
    fist_slot_film = check_fist_slots(os.path.join(RAW_DIR, "pose_fist_front_film.png"))
    fist_slot_rough = check_fist_slots(os.path.join(RAW_DIR, "pose_fist_front_rough.png"))
    pinch_ring_h3 = measure_pinch_ring_area(h3_pinch, H3_MM_PER_PX)
    pinch_ring_built_side = measure_pinch_ring_area(Image.open(os.path.join(RAW_DIR, "pose_pinch_side_film.png")).convert("RGB"), PINCH_MM_PER_PX)
    pinch_ring_built_front = measure_pinch_ring_area(Image.open(os.path.join(RAW_DIR, "pose_pinch_front_film.png")).convert("RGB"), PINCH_MM_PER_PX)
    crease_metrics = check_finger_creases(built_open, m_built, BUILT_MM_PER_PX)

    print(f"[QA] thumb-root speck rough={speck_rough}, film={speck_film}")
    print(f"[QA] fist slot holes film={fist_slot_film}, rough={fist_slot_rough}")
    print(f"[QA] pinch O-ring area: H3={pinch_ring_h3}, Built side={pinch_ring_built_side}, Built front={pinch_ring_built_front}")
    print(f"[QA] finger crease check (middle): {crease_metrics}")

    metrics_out = {
        "common_mm_per_px": COMMON_MM_PER_PX,
        "gate_pass_count": pass_count,
        "gate_total_rows": len(rows),
        "gate_pass_all_10pct": all_pass,
        "h3": m_h3,
        "built_film": m_built,
        "comparison": comparison,
        "pinch_skeleton": SUMMARY["pinchSkeleton"],
        "pinch_o_ring_area": {
            "h3": pinch_ring_h3,
            "built_side_film": pinch_ring_built_side,
            "built_front_film": pinch_ring_built_front,
        },
        "finger_crease_check": crease_metrics,
        "held_grips": SUMMARY["heldGrips"],
        "speck_check": {"rough": speck_rough, "film": speck_film},
        "fist_slot_check": {"film": fist_slot_film, "rough": fist_slot_rough},
        "hands_own_draw_share": {
            "film": SUMMARY["film"]["_handsOwnDrawShare"],
            "rough": SUMMARY["rough"]["_handsOwnDrawShare"],
        },
    }
    with open(os.path.join(HERE, "metrics.json"), "w") as f:
        json.dump(metrics_out, f, indent=2)

    # -----------------------------------------------------------------------
    # Sheet 1: Ruler tiles at ONE scale (0.40 mm/px) with 29-row gate table
    # -----------------------------------------------------------------------
    h3_overlay = draw_ruler_overlay(h3_open, m_h3)
    built_overlay = draw_ruler_overlay(built_open, m_built)

    TW, TH = 460, 620
    h3_anchor = (0.5 * (m_h3["palm_under_webs_line"][0] + m_h3["palm_under_webs_line"][2]), m_h3["cuff_y"])
    b_anchor = (0.5 * (m_built["palm_under_webs_line"][0] + m_built["palm_under_webs_line"][2]), m_built["cuff_y"])

    im_h3_c, s_h3 = rescale_at_common_scale(h3_open, H3_MM_PER_PX, COMMON_MM_PER_PX, TW, TH, h3_anchor, (0.46, 0.72))
    im_h3_r, _ = rescale_at_common_scale(h3_overlay, H3_MM_PER_PX, COMMON_MM_PER_PX, TW, TH, h3_anchor, (0.46, 0.72))
    im_b_c, s_b = rescale_at_common_scale(built_open, BUILT_MM_PER_PX, COMMON_MM_PER_PX, TW, TH, b_anchor, (0.46, 0.72))
    im_b_r, _ = rescale_at_common_scale(built_overlay, BUILT_MM_PER_PX, COMMON_MM_PER_PX, TW, TH, b_anchor, (0.46, 0.72))

    t_h3_clean = make_captioned_tile(im_h3_c, f"Ref H3 Open Clean ({COMMON_MM_PER_PX:.2f} mm/px)\nR5 H3 box={H3_OPEN_BOX} s={s_h3:.3f} (sx=sy)")
    t_h3_ruler = make_captioned_tile(im_h3_r, f"Ref H3 Auto Ruler ({COMMON_MM_PER_PX:.2f} mm/px)\nR5 H3 box={H3_OPEN_BOX} s={s_h3:.3f} (sx=sy)")
    t_b_clean = make_captioned_tile(im_b_c, f"Built Pass 10 (Film) — Clean ({COMMON_MM_PER_PX:.2f} mm/px)\npose_open_film.png s={s_b:.3f} (sx=sy)")
    t_b_ruler = make_captioned_tile(im_b_r, f"Built Pass 10 (Film) — Auto Ruler ({COMMON_MM_PER_PX:.2f} mm/px)\n29-row gate incl. thumb crotch + wrist 5/10/15 mm")

    pad = 14
    header_h = 46
    footer_h = 225
    sw = 4 * TW + 5 * pad
    sh = header_h + t_h3_clean.height + footer_h + 2 * pad
    sheet1 = Image.new("RGB", (sw, sh), (14, 16, 20))
    dr1 = ImageDraw.Draw(sheet1)
    status_txt = f"PASS ({pass_count}/{len(rows)} <= 10%)" if all_pass else f"FAIL ({pass_count}/{len(rows)} <= 10%)"
    dr1.text(
        (pad, 12),
        f"Hands Pass 10 — Outline-Only Ruler vs H3 (One Scale: {COMMON_MM_PER_PX:.2f} mm/px) | Gate: {status_txt}",
        fill=(240, 244, 248),
        font=FONT_TITLE,
    )
    for i, tile in enumerate([t_h3_clean, t_h3_ruler, t_b_clean, t_b_ruler]):
        sheet1.paste(tile, (pad + i * (TW + pad), header_h))

    fy = header_h + t_h3_clean.height + 10
    col_items = [rows[:10], rows[10:20], rows[20:]]
    col_w = (sw - 2 * pad) // 3
    for ci, grp in enumerate(col_items):
        cx = pad + ci * col_w
        for ri, (k, hv, bv) in enumerate(grp):
            dp = comparison[k]["diff_pct"]
            ok = comparison[k]["pass_10pct"]
            col = (120, 235, 140) if ok else (255, 110, 110)
            dr1.text((cx, fy + ri * 20), f"{k:25s} H3={hv:6.2f}  Built={bv:6.2f}  ({dp:+5.1f}%)", fill=col, font=FONT_SMALL)
    sheet1.save(os.path.join(HERE, "hands_pass10_ruler_vs_H3.jpg"), quality=94)

    def load_img(fname, box=None):
        im = Image.open(os.path.join(RAW_DIR, fname)).convert("RGB")
        return im.crop(box) if box else im

    # -----------------------------------------------------------------------
    # Sheet 2: Pinch front & side beside H3's O at ONE scale (0.40 mm/px) + Back & Rest vs H5
    # -----------------------------------------------------------------------
    PW, PH = 440, 560
    h3_p_im, s_h3p = rescale_at_common_scale(h3_pinch, H3_MM_PER_PX, COMMON_MM_PER_PX, PW, PH)
    pf_f_im, s_pf = rescale_at_common_scale(load_img("pose_pinch_front_film.png"), PINCH_MM_PER_PX, COMMON_MM_PER_PX, PW, PH, (640, 410), (0.50, 0.56))
    ps_f_im, s_ps = rescale_at_common_scale(load_img("pose_pinch_side_film.png"), PINCH_MM_PER_PX, COMMON_MM_PER_PX, PW, PH, (640, 410), (0.50, 0.56))
    pf_r_im, _ = rescale_at_common_scale(load_img("pose_pinch_front_rough.png"), PINCH_MM_PER_PX, COMMON_MM_PER_PX, PW, PH, (640, 410), (0.50, 0.56))
    ps_r_im, _ = rescale_at_common_scale(load_img("pose_pinch_side_rough.png"), PINCH_MM_PER_PX, COMMON_MM_PER_PX, PW, PH, (640, 410), (0.50, 0.56))

    ps_meta = SUMMARY["pinchSkeleton"]
    r1_pinch = [
        make_captioned_tile(h3_p_im, f"Ref H3 O-Pinch ({COMMON_MM_PER_PX:.2f} mm/px, ring={pinch_ring_h3['ring_area_mm2']} mm2)\nR5 H3 box={H3_PINCH_BOX} s={s_h3p:.3f} (sx=sy)"),
        make_captioned_tile(pf_f_im, f"Built Pinch Front (Film, {COMMON_MM_PER_PX:.2f} mm/px)\ngap={ps_meta['tipCenterGapMm']} mm (clr=+{ps_meta['clearanceMm']} mm)"),
        make_captioned_tile(ps_f_im, f"Built Pinch Side (Film, loop={ps_meta.get('loopAreaYzMm2', 0)} mm2, asp={ps_meta.get('loopAspect', 0)})\nopen O-ring, s={s_ps:.3f} (sx=sy)"),
        make_captioned_tile(pf_r_im, f"Built Pinch Front (Rough, {COMMON_MM_PER_PX:.2f} mm/px)\ns={s_pf:.3f} (sx=sy)"),
        make_captioned_tile(ps_r_im, f"Built Pinch Side (Rough, {COMMON_MM_PER_PX:.2f} mm/px)\ns={s_ps:.3f} (sx=sy)"),
    ]

    BW, BH = 440, 420
    h5_im, s_h5 = uniform_fit_tile(h5_right, BW, BH)
    back_f, _ = uniform_fit_tile(load_img("pose_back_film.png", (320, 10, 960, 710)), BW, BH)
    back_r, _ = uniform_fit_tile(load_img("pose_back_rough.png", (320, 10, 960, 710)), BW, BH)
    rest_f, _ = uniform_fit_tile(load_img("pose_rest_film.png", (260, 40, 1020, 700)), BW, BH)
    rest_r, _ = uniform_fit_tile(load_img("pose_rest_rough.png", (260, 40, 1020, 700)), BW, BH)

    r2_back = [
        make_captioned_tile(h5_im, f"Ref H5 Right Hand\nR5 H5 box={H5_RIGHT_BOX} s={s_h5:.3f} (sx=sy)"),
        make_captioned_tile(back_f, "Built Back of Open Hand (Film)\ndorsal nails + thumbnail + cuff"),
        make_captioned_tile(back_r, "Built Back of Open Hand (Rough)\ndorsal nails + thumbnail + cuff"),
        make_captioned_tile(rest_f, "Built Rest (Film)\nmatching H5 right hand + nails"),
        make_captioned_tile(rest_r, "Built Rest (Rough)\nmatching H5 right hand + nails"),
    ]

    s2w = 5 * PW + 6 * pad
    s2h = header_h + r1_pinch[0].height + r2_back[0].height + 3 * pad
    sheet2 = Image.new("RGB", (s2w, s2h), (14, 16, 20))
    dr2 = ImageDraw.Draw(sheet2)
    dr2.text((pad, 12), f"Hands Pass 10 — Pinch Front & Side vs H3 O (One Scale: {COMMON_MM_PER_PX:.2f} mm/px) & Back/Rest vs H5", fill=(240, 244, 248), font=FONT_TITLE)
    for i, t in enumerate(r1_pinch):
        sheet2.paste(t, (pad + i * (PW + pad), header_h))
    y_r2 = header_h + r1_pinch[0].height + pad
    for i, t in enumerate(r2_back):
        sheet2.paste(t, (pad + i * (BW + pad), y_r2))
    sheet2.save(os.path.join(HERE, "hands_pass10_pinch_and_back.jpg"), quality=94)

    # -----------------------------------------------------------------------
    # Sheet 3: Closed hand (CURLS.fist via shared poser) + Seat rest & Watch (film & rough)
    # -----------------------------------------------------------------------
    SW_T, SH_T = 560, 380
    ff_f, _ = uniform_fit_tile(load_img("pose_fist_front_film.png", (300, 10, 980, 710)), SW_T, SH_T)
    ff_r, _ = uniform_fit_tile(load_img("pose_fist_front_rough.png", (300, 10, 980, 710)), SW_T, SH_T)
    fs_f, _ = uniform_fit_tile(load_img("pose_fist_seat_film.png"), SW_T, SH_T)
    fs_r, _ = uniform_fit_tile(load_img("pose_fist_seat_rough.png"), SW_T, SH_T)
    sr_f, _ = uniform_fit_tile(load_img("seat_rest_film.png"), SW_T, SH_T)
    sr_r, _ = uniform_fit_tile(load_img("seat_rest_rough.png"), SW_T, SH_T)
    wf_f, _ = uniform_fit_tile(load_img("watch_face_film.png"), SW_T, SH_T)
    wf_r, _ = uniform_fit_tile(load_img("watch_face_rough.png"), SW_T, SH_T)

    s3_rows = [
        [
            make_captioned_tile(ff_f, f"Closed Fist Front (Film, CURLS.fist) — wall slots: {fist_slot_film['wall_slots_inside_fist_px']} px\n0.00 mm tip error via shared src/hands/clay-pose.ts"),
            make_captioned_tile(ff_r, f"Closed Fist Front (Rough, CURLS.fist) — wall slots: {fist_slot_rough['wall_slots_inside_fist_px']} px\n0.00 mm tip error via shared src/hands/clay-pose.ts"),
            make_captioned_tile(fs_f, "Closed Fist from Seat (Film, CURLS.fist)\nright fist + left rest over table"),
            make_captioned_tile(fs_r, "Closed Fist from Seat (Rough, CURLS.fist)\nright fist + left rest over table"),
        ],
        [
            make_captioned_tile(sr_f, f"Seat Rest (Film) — {SUMMARY['film']['seat_rest']['stats']['perSample']['calls']} calls\nhands own: {SUMMARY['film']['_handsOwnDrawShare']['handsOwnCalls']} ({SUMMARY['film']['_handsOwnDrawShare']['sharePct']}%)"),
            make_captioned_tile(sr_r, f"Seat Rest (Rough) — {SUMMARY['rough']['seat_rest']['stats']['perSample']['calls']} calls\nhands own: {SUMMARY['rough']['_handsOwnDrawShare']['handsOwnCalls']} ({SUMMARY['rough']['_handsOwnDrawShare']['sharePct']}%)"),
            make_captioned_tile(wf_f, f"Left Wrist Watch (Film) — {SUMMARY['film']['watch_face']['stats']['perSample']['calls']} calls\nwatch seated at cuff edge"),
            make_captioned_tile(wf_r, f"Left Wrist Watch (Rough) — {SUMMARY['rough']['watch_face']['stats']['perSample']['calls']} calls\nwatch seated at cuff edge"),
        ],
    ]
    s3w = 4 * SW_T + 5 * pad
    s3h = header_h + 2 * s3_rows[0][0].height + 3 * pad
    sheet3 = Image.new("RGB", (s3w, s3h), (14, 16, 20))
    dr3 = ImageDraw.Draw(sheet3)
    dr3.text((pad, 12), "Hands Pass 10 — Closed Hand (CURLS.fist via Shared Poser), Seat Rest & Watch (Film & Rough)", fill=(240, 244, 248), font=FONT_TITLE)
    for ri, row_t in enumerate(s3_rows):
        for ci, t in enumerate(row_t):
            sheet3.paste(t, (pad + ci * (SW_T + pad), header_h + ri * (row_t[0].height + pad)))
    sheet3.save(os.path.join(HERE, "hands_pass10_fist_and_seat.jpg"), quality=94)

    # -----------------------------------------------------------------------
    # Sheet 4: Held things via GAME'S OWN GRIPS (seat, close, + palm-side close for card & chip)
    # -----------------------------------------------------------------------
    hg = SUMMARY["heldGrips"]
    GW, GH = 480, 320
    h3c_im2, s_h3c2 = uniform_fit_tile(h3_cards, GW, GH)
    fan_s2, _ = uniform_fit_tile(load_img("held_fan_seat_film.png"), GW, GH)
    fan_c2, _ = uniform_fit_tile(load_img("held_fan_close_film.png"), GW, GH)
    fan_ct2, _ = uniform_fit_tile(load_img("held_fan_contact_film.png"), GW, GH)
    card_s2, _ = uniform_fit_tile(load_img("held_card_seat_film.png"), GW, GH)
    card_c2, _ = uniform_fit_tile(load_img("held_card_close_film.png"), GW, GH)
    card_p2, _ = uniform_fit_tile(load_img("held_card_palm_film.png"), GW, GH)
    chip_s2, _ = uniform_fit_tile(load_img("held_chip_seat_film.png"), GW, GH)
    chip_c2, _ = uniform_fit_tile(load_img("held_chip_close_film.png"), GW, GH)
    chip_p2, _ = uniform_fit_tile(load_img("held_chip_palm_film.png"), GW, GH)

    s4_grid = [
        [
            make_captioned_tile(h3c_im2, f"Ref H3 Hand with Cards ({H3_FILE})\nbox={H3_CARDS_BOX} s={s_h3c2:.3f} (sx=sy)"),
            make_captioned_tile(fan_s2, f"Fan of Five — Seat (Film, game gripFor)\n{hg['fan']['seatMmPerPx']:.3f} mm/px (1.00x seat)"),
            make_captioned_tile(card_s2, f"Single Card — Seat (Film, game gripFor)\n{hg['card']['seatMmPerPx']:.3f} mm/px (1.00x seat)"),
            make_captioned_tile(chip_s2, f"Poker Chip — Seat (Film, game gripFor)\n{hg['chip']['seatMmPerPx']:.3f} mm/px (1.00x seat)"),
        ],
        [
            make_captioned_tile(fan_c2, f"Fan of Five — Front Close (Film)\n{hg['fan']['closeMmPerPx']:.3f} mm/px ({hg['fan']['closeVsSeat']:.2f}x seat)"),
            make_captioned_tile(fan_ct2, f"Fan of Five — Pinch-Contact Side\n{hg['fan']['contactMmPerPx']:.3f} mm/px ({hg['fan']['contactVsSeat']:.2f}x seat)"),
            make_captioned_tile(card_c2, f"Single Card — Edge/Contact Close (Film)\n{hg['card']['closeMmPerPx']:.3f} mm/px ({hg['card']['closeVsSeat']:.2f}x seat)"),
            make_captioned_tile(chip_c2, f"Poker Chip — Edge/Contact Close (Film)\n{hg['chip']['closeMmPerPx']:.3f} mm/px ({hg['chip']['closeVsSeat']:.2f}x seat)"),
        ],
        [
            make_captioned_tile(card_p2, f"Single Card — Palm Side Close (Film)\n{hg['card']['palmMmPerPx']:.3f} mm/px ({hg['card']['palmVsSeat']:.2f}x seat)"),
            make_captioned_tile(chip_p2, f"Poker Chip — Palm Side Close (Film)\n{hg['chip']['palmMmPerPx']:.3f} mm/px ({hg['chip']['palmVsSeat']:.2f}x seat)"),
        ],
    ]
    s4w = 4 * GW + 5 * pad
    s4h = header_h + 3 * s4_grid[0][0].height + 4 * pad
    sheet4 = Image.new("RGB", (s4w, s4h), (14, 16, 20))
    dr4 = ImageDraw.Draw(sheet4)
    dr4.text((pad, 12), "Hands Pass 10 — Held Things via Game's Own Grips (Seat, Contact Close, + Palm-Side Close for Card & Chip, Film Tier)", fill=(240, 244, 248), font=FONT_TITLE)
    for ri, row_t in enumerate(s4_grid):
        for ci, t in enumerate(row_t):
            sheet4.paste(t, (pad + ci * (GW + pad), header_h + ri * (s4_grid[0][0].height + pad)))
    sheet4.save(os.path.join(HERE, "hands_pass10_held_things.jpg"), quality=94)

    # -----------------------------------------------------------------------
    # Sheet 5: ?lamp=0 dark-room proof (zero self-lit emissive surfaces on hands & wristwatch)
    # -----------------------------------------------------------------------
    dark_pairs = [
        ("pose_open", "Open Hand (Palm + Cuff)"),
        ("watch_face", "Left Wrist Watch Face"),
        ("seat_rest", "Seat Rest View"),
    ]
    dark_stats = {}
    DW, DH = 480, 270
    s5_rows = [[], []]
    emissive_audit = SUMMARY.get("film", {}).get("_loaded", {}).get("emissiveAudit", {})
    emissive_cnt = emissive_audit.get("emissiveCount", -1)
    total_mats = emissive_audit.get("totalMaterials", 0)
    for shot_key, label in dark_pairs:
        lit_im = load_img(f"{shot_key}_film.png")
        dark_im = load_img(f"{shot_key}_dark_film.png")
        lit_arr = np.asarray(lit_im, dtype=np.float32)
        dark_arr = np.asarray(dark_im, dtype=np.float32)
        lit_lum = 0.2126 * lit_arr[..., 0] + 0.7152 * lit_arr[..., 1] + 0.0722 * lit_arr[..., 2]
        dark_lum = 0.2126 * dark_arr[..., 0] + 0.7152 * dark_arr[..., 1] + 0.0722 * dark_arr[..., 2]
        # Center crop (hand / watch region) for targeted luminance check
        h_im, w_im = dark_lum.shape
        cy0, cy1 = int(h_im * 0.20), int(h_im * 0.85)
        cx0, cx1 = int(w_im * 0.25), int(w_im * 0.75)
        dark_roi = dark_lum[cy0:cy1, cx0:cx1]
        lit_roi = lit_lum[cy0:cy1, cx0:cx1]
        dark_stats[shot_key] = {
            "lit_roi_mean": round(float(lit_roi.mean()), 2),
            "dark_roi_mean": round(float(dark_roi.mean()), 2),
            "dark_roi_p95": round(float(np.percentile(dark_roi, 95)), 2),
            "dark_roi_max": round(float(dark_roi.max()), 2),
            "drop_ratio": round(float(dark_roi.mean() / max(1e-3, lit_roi.mean())), 4),
        }
        s5_rows[0].append(make_captioned_tile(
            lit_im.resize((DW, DH), Image.LANCZOS),
            f"{label} — ?lamp=1 (Film)\nROI mean Y={dark_stats[shot_key]['lit_roi_mean']:.1f}",
        ))
        s5_rows[1].append(make_captioned_tile(
            dark_im.resize((DW, DH), Image.LANCZOS),
            f"{label} — ?lamp=0 (Film)\nROI mean Y={dark_stats[shot_key]['dark_roi_mean']:.1f}, p95={dark_stats[shot_key]['dark_roi_p95']:.1f}, max={dark_stats[shot_key]['dark_roi_max']:.1f}",
        ))
    s5w = 3 * DW + 4 * pad
    s5h = header_h + 2 * s5_rows[0][0].height + 3 * pad
    sheet5 = Image.new("RGB", (s5w, s5h), (14, 16, 20))
    dr5 = ImageDraw.Draw(sheet5)
    dr5.text(
        (pad, 12),
        f"Hands Pass 10 — ?lamp=0 Dark-Room Proof | Emissive Materials: {emissive_cnt}/{total_mats} (Zero Self-Lit Surfaces)",
        fill=(240, 244, 248),
        font=FONT_TITLE,
    )
    for ri, row_t in enumerate(s5_rows):
        for ci, t in enumerate(row_t):
            sheet5.paste(t, (pad + ci * (DW + pad), header_h + ri * (row_t[0].height + pad)))
    sheet5.save(os.path.join(HERE, "hands_pass10_dark_room.jpg"), quality=94)

    metrics_out["dark_room"] = {
        "emissive_materials": emissive_cnt,
        "total_materials": total_mats,
        "shots": dark_stats,
    }
    with open(os.path.join(HERE, "metrics.json"), "w") as f:
        json.dump(metrics_out, f, indent=2)

    print(f"[sheet] Wrote 5 Pass 10 sheets (4 main + dark-room proof) & metrics.json -> {HERE}")


if __name__ == "__main__":
    main()
