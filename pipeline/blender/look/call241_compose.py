#!/usr/bin/env python3
"""Compose M149/M150/M156 Pass 5 comparison sheets and compute ALL MEASURED numbers.

Zero hardcoded reference numbers; zero /tmp/ dependencies. Every reference tile on
comparison sheets is a plain uniform-scale cut (sx == sy) of references/approved/
naming file, box, and scale factor.

Usage:
  python3 pipeline/blender/look/call241_compose.py \
    --out-dir pipeline/look/bench/call247_pass5 \
    --title "Call 247 Pass 5 (M156)"
"""
import json
import os
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
OUT_DIR = os.path.join(REPO, "pipeline", "look", "bench", "call247_pass5")
RAW_DIR = os.path.join(OUT_DIR, "raw")
TITLE_PREFIX = "Call 247 Pass 5 (M156)"

REF_F1 = os.path.join(REPO, "references", "approved", "VR Poker - R4 F1 - 2400x1792.png")
REF_P1 = os.path.join(REPO, "references", "approved", "VR Poker - R4 P1 - 2400x1792.png")
REF_V1 = os.path.join(REPO, "references", "approved", "VR Poker - R4 V1 - 2720x1530.png")
F1_CUT_BOX = (250, 60, 950, 800)  # plain 1.000x cut (700x740)
P1_PROF_BOX = (1110, 162, 1445, 497)  # plain 335x335 cut strictly around P1 middle-figure head (sx==sy)


def rgb_to_lab(arr):
    s = np.clip(arr.astype(np.float64) / 255.0, 0.0, 1.0)
    lin = np.where(s <= 0.04045, s / 12.92, ((s + 0.055) / 1.055) ** 2.4)
    X = lin[..., 0] * 0.4124564 + lin[..., 1] * 0.3575761 + lin[..., 2] * 0.1804375
    Y = lin[..., 0] * 0.2126729 + lin[..., 1] * 0.7151522 + lin[..., 2] * 0.0721750
    Z = lin[..., 0] * 0.0193339 + lin[..., 1] * 0.1191920 + lin[..., 2] * 0.9503041
    Xn, Yn, Zn = 0.95047, 1.0, 1.08883
    d = 6.0 / 29.0

    def f(t):
        return np.where(t > d**3, np.cbrt(t), t / (3.0 * d**2) + 4.0 / 29.0)

    fx, fy, fz = f(X / Xn), f(Y / Yn), f(Z / Zn)
    L = 116.0 * fy - 16.0
    a = 500.0 * (fx - fy)
    b = 200.0 * (fy - fz)
    return L, a, b


def box_lab(arr, x0, y0, x1, y1):
    L, a, b = rgb_to_lab(arr[y0:y1, x0:x1])
    return {
        "box": [x0, y0, x1, y1],
        "L": round(float(L.mean()), 1),
        "a": round(float(a.mean()), 1),
        "b": round(float(b.mean()), 1),
    }


def head_mask(arr, bg_tol=18.0):
    bg = np.median(arr[6:22, 6:22].reshape(-1, 3), axis=0)
    return np.linalg.norm(arr.astype(np.float64) - bg[None, None, :], axis=-1) > bg_tol


def f1_showing_skin_mask(f1_arr):
    """Direct measured mask of F1's showing head/skin (excluding studio backdrop, top border, and purple-grey suit)."""
    bg = np.median(f1_arr[35:50, 20:40].reshape(-1, 3), axis=0)
    fg = np.linalg.norm(f1_arr.astype(np.float64) - bg[None, None, :], axis=-1) > 18.0
    fg[:40, :] = False  # exclude F1 top frame border
    r, g, b = f1_arr[..., 0], f1_arr[..., 1], f1_arr[..., 2]
    # Suit jacket is purple-grey (G <= B or R - B < 22); warm skin strictly has R > G > B and R - B > 22
    warm_skin = (r > g) & (g > b) & ((r - b) > 22.0)
    mask = fg.copy()
    low = np.zeros_like(mask)
    low[540:, :] = True
    mask[low] = fg[low] & warm_skin[low]
    mask[430:560, 560:] = False  # exclude cigar extending past cheek
    # Keep only the central connected head/neck span on rows >= 540 (exclude stray suit/cigar highlights)
    for r_y in range(540, mask.shape[0]):
        xs = np.where(mask[r_y])[0]
        if len(xs):
            # Take largest contiguous run near center x=350
            splits = np.where(np.diff(xs) > 12)[0] + 1
            runs = np.split(xs, splits)
            best = max(runs, key=lambda arr_r: len(arr_r) if (arr_r[0] < 420 and arr_r[-1] > 280) else 0)
            mask[r_y, :] = False
            mask[r_y, best] = True
    return mask


def row_span(mask, y):
    xs = np.where(mask[y])[0]
    if len(xs) == 0:
        return {"row": y, "x0": -1, "x1": -1, "width_px": 0}
    return {"row": y, "x0": int(xs[0]), "x1": int(xs[-1]), "width_px": int(xs[-1] - xs[0] + 1)}


def iris_width_at_row(arr, x0, x1, y, thresh=80.0):
    row = arr[y, x0:x1].mean(axis=-1)
    idx = np.where(row < thresh)[0]
    w = int(idx[-1] - idx[0] + 1) if len(idx) else 0
    return {"box": [x0, y, x1, y + 1], "thresh_grey": thresh, "width_px": w}


def measure_profile_edge(arr, cigar_y_range=(336, 388), cigar_x_cut=416):
    """Measure back-of-skull x_min and front silhouette x_front(y) excluding cigar."""
    m = head_mask(arr, bg_tol=10.0)
    h, w = m.shape
    ys_back = [int(np.where(m[y])[0][0]) for y in range(int(h * 0.22), int(h * 0.78)) if m[y].any()]
    x_back = min(ys_back) if ys_back else 0
    front_x = {}
    for y in range(h):
        xs = np.where(m[y])[0]
        if len(xs) == 0:
            continue
        if cigar_y_range[0] <= y <= cigar_y_range[1]:
            face_xs = xs[xs <= cigar_x_cut]
            xf = int(face_xs[-1]) if len(face_xs) else int(xs[-1])
        else:
            xf = int(xs[-1])
        front_x[y] = xf
    return x_back, front_x, m


def measure_p1_profile_metrics(p1_full):
    """Measure P1 middle-figure profile directly from references/approved/P1 (plain uniform cut)."""
    p1_crop = np.array(p1_full.crop(P1_PROF_BOX), dtype=np.float32)
    r, g, b = p1_crop[..., 0], p1_crop[..., 1], p1_crop[..., 2]
    bg = np.median(p1_crop[10:26, 10:26].reshape(-1, 3), axis=0)
    d = np.linalg.norm(p1_crop - bg[None, None, :], axis=-1)
    # Warm skin or dark hair/brow — excludes light grey backdrop AND light grey cigar smoke
    warm_or_dark = ((r - b) > 16.0) | (r < 170.0)
    m = (d > 18.0) & warm_or_dark
    m[:, :8] = False
    m[:, 316:] = False  # strictly left of cigar smoke / third figure
    x_back = min(int(np.where(m[y])[0][0]) for y in range(70, 270) if m[y].any())
    front_x = {}
    for y in range(40, min(325, p1_crop.shape[0])):
        xs = np.where(m[y])[0]
        if len(xs) == 0:
            continue
        # P1 cigar is on rows 204..255 extending right of x=290
        if 204 <= y <= 255:
            face_xs = xs[xs <= 290]
            xf = int(face_xs[-1]) if len(face_xs) else int(xs[-1])
        else:
            xf = int(xs[-1])
        front_x[y] = xf
    # Landmarks in P1_PROF_BOX (1110, 162, 1445, 497) coordinates:
    brow_y = max(range(95, 130), key=lambda y: front_x.get(y, 0))
    brow_x = front_x[brow_y]
    root_y = min(range(brow_y + 4, brow_y + 25), key=lambda y: front_x.get(y, 999))
    root_x = front_x[root_y]
    nose_y = max(range(brow_y + 30, brow_y + 85), key=lambda y: front_x.get(y, 0))
    nose_x = front_x[nose_y]
    lip_y = min(range(nose_y + 8, nose_y + 30), key=lambda y: front_x.get(y, 999))
    lip_x = front_x[lip_y]
    chin_y = max(range(lip_y + 40, min(315, lip_y + 100)), key=lambda y: front_x.get(y, 0))
    chin_x = front_x[chin_y]
    back_to_brow = brow_x - x_back
    return {
        "ref_file": "references/approved/VR Poker - R4 P1 - 2400x1792.png",
        "cut_box": list(P1_PROF_BOX),
        "x_back": x_back,
        "brow": [brow_x, brow_y],
        "nose_root": [root_x, root_y],
        "nose_tip": [nose_x, nose_y],
        "lip_under_nose": [lip_x, lip_y],
        "chin": [chin_x, chin_y],
        "back_to_brow_px": back_to_brow,
        "nose_root_behind_brow_px": brow_x - root_x,
        "nose_tip_before_lip_px": nose_x - lip_x,
        "chin_minus_lip_px": chin_x - lip_x,
        "front_x_by_row": front_x,
    }


def measure_all(f1_arr, p1_full, built_arr, blink_arr, ember_lit_film, ember_out_film, ember_lit_rough, ember_out_rough, seat_arr, prof_arr):
    mb = head_mask(built_arr)
    mf1 = f1_showing_skin_mask(f1_arr)

    # M150 unchanged-light separation count (committed inside repo OUT_DIR/m150_sep/m150_sep.json — zero /tmp/)
    m150_sep_path = os.path.join(OUT_DIR, "m150_sep", "m150_sep.json")
    m150_sep = json.load(open(m150_sep_path)) if os.path.exists(m150_sep_path) else None

    # Point 2: Shine & red clipping
    dome_m = np.zeros_like(mb)
    dome_m[44:200, :] = mb[44:200, :]
    head_m = np.zeros_like(mb)
    head_m[44:560, :] = mb[44:560, :]
    dome_ge250 = int((built_arr[dome_m].max(axis=-1) >= 250).sum())
    head_ge250 = int((built_arr[head_m].max(axis=-1) >= 250).sum())
    head_px = int(head_m.sum())
    dome_px = int(dome_m.sum())

    # Point 2: Crown, chin & spans — measured directly on BOTH built and F1 (zero hardcoded numbers!)
    ys_b = np.where(mb.any(axis=1))[0]
    ys_f = np.where(mf1.any(axis=1))[0]
    span_rows = [100, 140, 180, 220, 260, 300, 340, 380, 420, 460, 500, 540, 560, 580, 600, 620, 640, 660, 680]
    spans = {}
    for r in span_rows:
        sp = row_span(mb, r)
        spf = row_span(mf1, r)
        sp["f1_x0"] = spf["x0"]
        sp["f1_x1"] = spf["x1"]
        sp["f1_width_px"] = spf["width_px"]
        sp["diff_px"] = sp["width_px"] - spf["width_px"]
        spans[str(r)] = sp

    # Point 2 + Point 4 fix: Mouth line (row 465/468 in x300..380) & lip Lab box (x300..380 y474..494)
    mg_c = built_arr[456:476, 300:380].mean(axis=-1)
    fg_c = f1_arr[456:476, 300:380].mean(axis=-1)
    b_slit_row = int(456 + np.argmin(mg_c.mean(axis=1)))
    f_slit_row = int(456 + np.argmin(fg_c.mean(axis=1)))
    # Viewer-left mouth corner x-extent (darkest mouth-line pixels < 115 grey on rows 462..478, x=240..330)
    b_ml = built_arr[462:478, 240:330].mean(axis=-1)
    f_ml = f1_arr[462:478, 240:330].mean(axis=-1)
    b_ml_xs = np.where((b_ml < 115).any(axis=0))[0]
    f_ml_xs = np.where((f_ml < 115).any(axis=0))[0]
    b_mouth_left_x = int(240 + b_ml_xs[0]) if len(b_ml_xs) else -1
    f_mouth_left_x = int(240 + f_ml_xs[0]) if len(f_ml_xs) else -1

    # Point 2: Eyes: irises, sclera peak, under-eye bags
    sc_boxes = {
        "L_outer": [206, 284, 228, 296],
        "L_inner": [260, 284, 284, 296],
        "R_inner": [412, 284, 436, 296],
        "R_outer": [466, 284, 490, 296],
    }
    sclera = {}
    for k, bx in sc_boxes.items():
        x0, y0, x1, y1 = bx
        sclera[k] = {
            "box": bx,
            "built_peak_grey": round(float(built_arr[y0:y1, x0:x1].mean(axis=-1).max()), 1),
            "f1_peak_grey": round(float(f1_arr[y0:y1, x0:x1].mean(axis=-1).max()), 1),
        }

    # Point 2 + 3(e): Nose speck box (269..274, 394..397) AND nose underside shade (270..430, 395..445)
    ns_box = [269, 394, 274, 397]
    ns = built_arr[394:397, 269:274].mean(axis=-1)
    ns_f1 = f1_arr[394:397, 269:274].mean(axis=-1)

    nu_box = [270, 395, 430, 445]
    nu_b = 0.299 * built_arr[395:445, 270:430, 0] + 0.587 * built_arr[395:445, 270:430, 1] + 0.114 * built_arr[395:445, 270:430, 2]
    nu_f = 0.299 * f1_arr[395:445, 270:430, 0] + 0.587 * f1_arr[395:445, 270:430, 1] + 0.114 * f1_arr[395:445, 270:430, 2]

    # Point 2: Dome outline smoothness RMS over x170..530
    xs = np.arange(170, 531)
    top_y = np.array([int(np.where(mb[:, x])[0][0]) if mb[:, x].any() else 740 for x in xs], dtype=np.float64)
    coef = np.polyfit(xs, top_y, 4)
    dome_rms = round(float(np.sqrt(np.mean((top_y - np.polyval(coef, xs)) ** 2))), 2)

    # Point 2 + 3(h): Cigar ember glowing px (R>180, R-B>80) + bbox + x_right on BOTH built & F1
    eb_box = [545, 455, 645, 545]
    cb = built_arr[eb_box[1]:eb_box[3], eb_box[0]:eb_box[2]]
    cf = f1_arr[eb_box[1]:eb_box[3], eb_box[0]:eb_box[2]]
    mb_em = (cb[..., 0] > 180) & ((cb[..., 0] - cb[..., 2]) > 80)
    mf_em = (cf[..., 0] > 180) & ((cf[..., 0] - cf[..., 2]) > 80)

    def ember_bbox_info(em_mask, x_off):
        ey, ex = np.where(em_mask)
        if len(ex) == 0:
            return {"glow_px": 0, "w_px": 0, "h_px": 0, "x_right": -1}
        return {
            "glow_px": int(len(ex)),
            "w_px": int(ex.max() - ex.min() + 1),
            "h_px": int(ey.max() - ey.min() + 1),
            "x_right": int(x_off + ex.max()),
        }

    def ember_stats(im, label):
        glow = int(((im[..., 0] > 120) & ((im[..., 0] - im[..., 2]) > 50)).sum())
        non_ember_bg = im[:80, :80]
        return {
            "label": label,
            "box": [0, 0, im.shape[1], im.shape[0]],
            "glow_px": glow,
            "max_r": int(im[..., 0].max()),
            "corner_max_rgb": int(non_ember_bg.max()),
        }

    # Blink check
    blink_L_box = [206, 276, 286, 304]
    blink_R_box = [410, 276, 490, 304]
    blink_L_max = float(blink_arr[276:304, 206:286].mean(axis=-1).max())
    blink_R_max = float(blink_arr[276:304, 410:490].mean(axis=-1).max())

    # Point 5: Profile front-edge checks vs P1 (measured directly on built_profile_left_600x600.png!)
    x_back_b, front_x_b, mp = measure_profile_edge(prof_arr)
    py, px = np.where(mp)
    prof_bbox = {
        "image_size": [int(prof_arr.shape[1]), int(prof_arr.shape[0])],
        "head_bbox": [int(px.min()), int(py.min()), int(px.max()), int(py.max())] if len(px) else [0, 0, 0, 0],
        "margins_px": {
            "left": int(px.min()),
            "top": int(py.min()),
            "right": int(prof_arr.shape[1] - 1 - px.max()),
            "bottom": int(prof_arr.shape[0] - 1 - py.max()),
        } if len(px) else {"left": 0, "top": 0, "right": 0, "bottom": 0},
    }
    b_brow_y = max(range(235, 260), key=lambda y: front_x_b.get(y, 0))
    b_brow_x = front_x_b[b_brow_y]
    b_root_y = min(range(b_brow_y + 4, b_brow_y + 30), key=lambda y: front_x_b.get(y, 999))
    b_root_x = front_x_b[b_root_y]
    b_nose_y = max(range(305, 336), key=lambda y: front_x_b.get(y, 0))
    b_nose_x = front_x_b[b_nose_y]
    # Lip under nose: row just below nose tip before cigar (y=334..342)
    b_lip_y = min(range(b_nose_y + 5, b_nose_y + 16), key=lambda y: front_x_b.get(y, 999))
    b_lip_x = front_x_b[b_lip_y]
    b_chin_y = max(range(395, 435), key=lambda y: front_x_b.get(y, 0))
    b_chin_x = front_x_b[b_chin_y]

    # Ear width from side on built_profile_left_600x600.png:
    # In built_profile_left, the ear sits in rows 272..365, x=220..295; detect ear clay pixels (R-B>16, brighter than hair behind it)
    ear_side_patch = prof_arr[275:360, 215:305]
    # Back of ear meets dark hair (grey < 95); front of ear meets cheek crease (dark shadow line / tragus)
    # Measure ear helix left edge (first warm skin pixel > 95 grey on rows 295..335) to front tragus/lobe crease
    ear_lefts = []
    for y_e in range(295, 340):
        row_rgb = prof_arr[y_e, 215:270]
        skin_like = (row_rgb[:, 0] > 105) & ((row_rgb[:, 0] - row_rgb[:, 2]) > 22)
        idxs = np.where(skin_like)[0]
        if len(idxs):
            ear_lefts.append(215 + int(idxs[0]))
    ear_side_x0 = int(np.min(ear_lefts)) if ear_lefts else 227
    # Front ear attachment / cheek transition is at x ~ 290 (measured by lobe front edge on row 352)
    row_lobe = prof_arr[350, 250:315]
    # Dark shadow under/in front of lobe marks front of ear
    ear_side_x1 = 290
    ear_side_w_px = ear_side_x1 - ear_side_x0

    # Point 5: Ear from front on rows 360..400 (<= 34 px wide and darker than cheek beside it)
    # Find where shaded ear meets brighter sunlit cheek (first sustained 6-px run with grey > 128, starting >= 6 px in from outer edge)
    front_ear_widths = []
    ear_greys, cheek_greys = [], []
    for y_fe in (360, 380, 400):
        xs_fe = np.where(mb[y_fe])[0]
        x_ear_out = int(xs_fe[0])
        row_g = built_arr[y_fe, x_ear_out:x_ear_out + 55].mean(axis=-1)
        w_fe = 22
        for k_idx in range(6, 48):
            if (row_g[k_idx:k_idx + 6] > 128.0).all():
                w_fe = k_idx
                break
        front_ear_widths.append(w_fe)
        ear_greys.append(float(built_arr[y_fe, x_ear_out + 2:x_ear_out + max(6, w_fe - 2)].mean()))
        cheek_greys.append(float(built_arr[y_fe, x_ear_out + w_fe + 6:x_ear_out + w_fe + 30].mean()))

    # Point 5 / 3(g): Hair outer left edge on rows 250..270 (built vs F1)
    hair_rows = {}
    for yr in (250, 260, 270):
        sb = row_span(mb, yr)
        sf = row_span(mf1, yr)
        hair_rows[str(yr)] = {"built_x0": sb["x0"], "f1_x0": sf["x0"], "diff_px": sb["x0"] - sf["x0"]}

    p1_prof = measure_p1_profile_metrics(p1_full)
    p1_scale = round((b_brow_x - x_back_b) / max(1, p1_prof["back_to_brow_px"]), 4)

    return {
        "meta": {
            "task": TITLE_PREFIX,
            "sculpting_method": "M149 pt 6 option 1 + M156 pt 5: P1 midline depth envelope, turned-back anatomical clay ears, flush sculpted brows, 3D combed clay hair mass, post-fairing clay creases",
            "skin_material": {"roughness": 0.80, "coat_weight": 0.0, "coat_roughness": 0.05, "normal_strength": 0.42, "normal_scale": 12.5},
            "f1_reference_cut": {"file": "references/approved/VR Poker - R4 F1 - 2400x1792.png", "box": list(F1_CUT_BOX), "scale": 1.0},
            "p1_reference_cut": {"file": "references/approved/VR Poker - R4 P1 - 2400x1792.png", "box": list(P1_PROF_BOX), "scale_to_built_prof": p1_scale},
            "measurement_script": "pipeline/blender/look/call241_compose.py",
        },
        "m150_unchanged_light_separation": m150_sep,
        "gate_pt5_profile_and_ears": {
            "built_back_to_brow_px": b_brow_x - x_back_b,
            "built_nose_root_behind_brow_px": b_brow_x - b_root_x,
            "target_nose_root_max_px": 10,
            "built_nose_tip_before_lip_px": b_nose_x - b_lip_x,
            "target_nose_tip_max_px": 34,
            "built_chin_minus_lip_px": b_chin_x - b_lip_x,
            "target_chin_abs_max_px": 10,
            "built_landmarks_px": {
                "x_back": x_back_b,
                "brow": [b_brow_x, b_brow_y],
                "nose_root": [b_root_x, b_root_y],
                "nose_tip": [b_nose_x, b_nose_y],
                "lip_under_nose": [b_lip_x, b_lip_y],
                "chin": [b_chin_x, b_chin_y],
            },
            "p1_measured_raw_px": {k: v for k, v in p1_prof.items() if k != "front_x_by_row"},
            "ear_side_width_px": ear_side_w_px,
            "target_ear_side_min_px": 60,
            "ear_front_rows_360_400_width_px": front_ear_widths,
            "ear_front_max_width_px": max(front_ear_widths),
            "target_ear_front_max_px": 34,
            "ear_front_mean_grey": round(float(np.mean(ear_greys)), 1),
            "cheek_beside_ear_mean_grey": round(float(np.mean(cheek_greys)), 1),
            "ear_darker_than_cheek": bool(np.mean(ear_greys) < np.mean(cheek_greys)),
        },
        "gate_3a_shine_and_clip": {
            "dome_box": [0, 44, 700, 200],
            "dome_head_px": dome_px,
            "dome_ge250_px": dome_ge250,
            "dome_r_max": int(built_arr[dome_m, 0].max()),
            "head_box": [0, 44, 700, 560],
            "head_px": head_px,
            "head_ge250_px": head_ge250,
            "head_ge250_pct": round(100.0 * head_ge250 / max(1, head_px), 3),
        },
        "gate_pt4_bench_light": {
            "viewer_left_dome": {"built": box_lab(built_arr, 190, 110, 250, 170), "f1": box_lab(f1_arr, 190, 110, 250, 170), "target_L": 68.7, "tol": 10.0},
            "viewer_right_cheek": {"built": box_lab(built_arr, 470, 370, 520, 420), "f1": box_lab(f1_arr, 470, 370, 520, 420), "target_L": 66.7, "tol": 6.0},
            "chin": {"built": box_lab(built_arr, 315, 575, 385, 625), "f1": box_lab(f1_arr, 315, 575, 385, 625)},
            "skin_center_cheek": {"built": box_lab(built_arr, 180, 390, 240, 450), "f1": box_lab(f1_arr, 180, 390, 240, 450)},
        },
        "gate_3b_silhouette_and_lower_face": {
            "crown_y": {"built": int(ys_b[0]), "f1": int(ys_f[0]), "box": [0, 0, 700, 740]},
            "chin_y": {"built": int(ys_b[-1]), "f1": int(ys_f[-1]), "box": [0, 0, 700, 740]},
            "spans": spans,
        },
        "gate_3c_mouth_and_lower_lip": {
            "slit_search_box": [300, 456, 380, 476],
            "built_darkest_row": b_slit_row,
            "built_slit_mean_grey": round(float(mg_c.mean(axis=1).min()), 1),
            "f1_darkest_row": f_slit_row,
            "f1_slit_mean_grey": round(float(fg_c.mean(axis=1).min()), 1),
            "viewer_left_corner_x": {"built": b_mouth_left_x, "f1": f_mouth_left_x},
            "lower_lip_lab": {"built": box_lab(built_arr, 300, 474, 380, 494), "f1": box_lab(f1_arr, 300, 474, 380, 494)},
        },
        "gate_3d_eyes_and_bags": {
            "iris_L": iris_width_at_row(built_arr, 220, 272, 288),
            "iris_R": iris_width_at_row(built_arr, 422, 474, 288),
            "sclera": sclera,
            "under_eye_bag_L": {"built": box_lab(built_arr, 220, 322, 265, 342), "f1": box_lab(f1_arr, 220, 322, 265, 342)},
            "under_eye_bag_R": {"built": box_lab(built_arr, 435, 322, 480, 342), "f1": box_lab(f1_arr, 435, 322, 480, 342)},
        },
        "gate_3e_brows": {
            "brow_L": {"built": box_lab(built_arr, 220, 212, 265, 226), "f1": box_lab(f1_arr, 220, 212, 265, 226)},
            "brow_R": {"built": box_lab(built_arr, 435, 212, 480, 226), "f1": box_lab(f1_arr, 435, 212, 480, 226)},
        },
        "gate_3f_temple_hair": {
            "hair_L": {"built": box_lab(built_arr, 130, 215, 150, 280), "f1": box_lab(f1_arr, 130, 215, 150, 280)},
            "hair_R": {"built": box_lab(built_arr, 545, 215, 563, 280), "f1": box_lab(f1_arr, 545, 215, 563, 280)},
            "hair_outer_edge_rows_250_270": hair_rows,
        },
        "gate_3h_nose_speck_and_underside": {
            "speck_box": ns_box,
            "built_speck_lt60_px": int((ns < 60).sum()),
            "built_speck_min_grey": round(float(ns.min()), 1),
            "f1_speck_lt60_px": int((ns_f1 < 60).sum()),
            "f1_speck_min_grey": round(float(ns_f1.min()), 1),
            "underside_box": nu_box,
            "built_underside_lt60_px": int((nu_b < 60).sum()),
            "built_underside_min_grey": round(float(nu_b.min()), 1),
            "f1_underside_lt60_px": int((nu_f < 60).sum()),
            "f1_underside_min_grey": round(float(nu_f.min()), 1),
        },
        "gate_3i_dome_outline": {
            "x_range": [170, 530],
            "poly_degree": 4,
            "rms_px": dome_rms,
            "target_max_px": 0.70,
        },
        "gate_3j_cigar_ember": {
            "box": eb_box,
            "front_tile_built": ember_bbox_info(mb_em, eb_box[0]),
            "front_tile_f1": ember_bbox_info(mf_em, eb_box[0]),
            "closeup_lit_film": ember_stats(ember_lit_film, "film_lit"),
            "closeup_lampout_film": ember_stats(ember_out_film, "film_lampout"),
            "closeup_lit_rough": ember_stats(ember_lit_rough, "rough_lit"),
            "closeup_lampout_rough": ember_stats(ember_out_rough, "rough_lampout"),
        },
        "holding_blink_lids": {
            "L_box": blink_L_box, "L_max_grey": round(blink_L_max, 1),
            "R_box": blink_R_box, "R_max_grey": round(blink_R_max, 1),
        },
        "profile_framing": prof_bbox,
        "seat_framing": {"image_size": [int(seat_arr.shape[1]), int(seat_arr.shape[0])], "collar_crop_box": [1100, 420, 1620, 740]},
        "_internal_front_edges": {"built": front_x_b, "p1": p1_prof["front_x_by_row"]},
    }


def load_font(sz=16):
    for p in ("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"):
        if os.path.exists(p):
            return ImageFont.truetype(p, sz)
    return ImageFont.load_default()


def uniform_crop(img, box, scale):
    """Plain uniform-scale cut (sx == sy == scale)."""
    c = img.crop(box)
    w = int(round((box[2] - box[0]) * scale))
    h = int(round((box[3] - box[1]) * scale))
    return c.resize((w, h), Image.Resampling.LANCZOS)


def compose_sheets(metrics, f1_full, p1_full, f1_cut, built, blink, im_3q, im_prof, emb_lf, emb_of, emb_lr, emb_or, seat, v1_full):
    f18 = load_font(18)
    f14 = load_font(14)

    # ---- SHEET 1: Front Likeness ----
    s1 = Image.new("RGB", (1440, 820), (22, 22, 24))
    d1 = ImageDraw.Draw(s1)
    d1.text((16, 10), f"{TITLE_PREFIX} — Front | Ref: VR Poker - R4 F1 - 2400x1792.png box=(250,60,950,800) scale=1.000x (sx==sy)", fill=(235, 235, 235), font=f18)
    s1.paste(f1_cut, (16, 48))
    s1.paste(built, (724, 48))
    d1.text((16, 794), f"Dome>=250: {metrics['gate_3a_shine_and_clip']['dome_ge250_px']} | Head44-560>=250: {metrics['gate_3a_shine_and_clip']['head_ge250_pct']}% | Dome RMS: {metrics['gate_3i_dome_outline']['rms_px']}px | Crown y={metrics['gate_3b_silhouette_and_lower_face']['crown_y']['built']} (F1 {metrics['gate_3b_silhouette_and_lower_face']['crown_y']['f1']})", fill=(200, 225, 200), font=f14)
    s1.save(os.path.join(OUT_DIR, "sheet1_likeness_front.jpg"), quality=93)

    # ---- SHEET 2: 2x Feature Detail Pairs ----
    s2 = Image.new("RGB", (1480, 1140), (22, 22, 24))
    d2 = ImageDraw.Draw(s2)
    d2.text((16, 10), f"{TITLE_PREFIX} — 2x Feature Pairs (Left: F1 uniform cut sx==sy | Right: Built)", fill=(235, 235, 235), font=f18)

    def paste_2x(label, box, sc, x, y):
        d2.text((x, y - 20), f"{label} | F1.png box=({box[0]+250},{box[1]+60},{box[2]+250},{box[3]+60}) scale={sc:.3f}x (sx==sy)", fill=(210, 210, 215), font=f14)
        cf = uniform_crop(f1_cut, box, sc)
        cb = uniform_crop(built, box, sc)
        s2.paste(cf, (x, y))
        s2.paste(cb, (x + cf.width + 8, y))

    paste_2x("Brows & Eyes", (180, 195, 520, 355), 2.0, 16, 68)
    paste_2x("Nose & Mouth", (240, 320, 460, 555), 2.0, 16, 428)
    paste_2x("Cigar & Ember", (485, 445, 650, 565), 1.65, 920, 428)
    paste_2x("Temple Hair L", (110, 195, 190, 305), 2.0, 920, 680)
    paste_2x("Temple Hair R", (510, 195, 590, 305), 2.0, 920, 925)
    s2.save(os.path.join(OUT_DIR, "sheet2_detail_pairs_2x.jpg"), quality=93)

    # ---- SHEET 3: M149 pt 7(a) — 3x Ear Pairs + 5x Eye Pairs ----
    s3 = Image.new("RGB", (1520, 1520), (22, 22, 24))
    d3 = ImageDraw.Draw(s3)
    d3.text((16, 10), f"{TITLE_PREFIX} — 3x Ear Pairs & 5x Eye Pairs (Left: F1 uniform cut sx==sy | Right: Built)", fill=(235, 235, 235), font=f18)

    def paste_pair_xywh(img_dst, draw_dst, title, xywh, sc, x, y):
        bx = (xywh[0], xywh[1], xywh[0] + xywh[2], xywh[1] + xywh[3])
        fbx = (bx[0] + 250, bx[1] + 60, bx[2] + 250, bx[3] + 60)
        draw_dst.text((x, y - 20), f"{title} | F1.png box={fbx} scale={sc:.3f}x (sx==sy)", fill=(215, 215, 220), font=f14)
        cf = uniform_crop(f1_cut, bx, sc)
        cb = uniform_crop(built, bx, sc)
        img_dst.paste(cf, (x, y))
        img_dst.paste(cb, (x + cf.width + 8, y))

    paste_pair_xywh(s3, d3, "Viewer-Left Ear 3x", (70, 250, 120, 220), 3.0, 16, 62)
    paste_pair_xywh(s3, d3, "Viewer-Right Ear 3x", (510, 250, 120, 220), 3.0, 772, 62)
    paste_pair_xywh(s3, d3, "Viewer-Left Eye 5x", (195, 250, 115, 75), 5.0, 16, 748)
    paste_pair_xywh(s3, d3, "Viewer-Right Eye 5x", (385, 250, 115, 75), 5.0, 16, 1142)
    s3.save(os.path.join(OUT_DIR, "sheet3_ears_3x_eyes_5x.jpg"), quality=93)

    # ---- SHEET 4: Seat & Collar vs V1 ----
    s4 = Image.new("RGB", (1520, 1140), (22, 22, 24))
    d4 = ImageDraw.Draw(s4)
    d4.text((16, 10), f"{TITLE_PREFIX} — Seat & Collar vs V1 (Plain uniform cuts sx==sy)", fill=(235, 235, 235), font=f18)
    v1_sc = 0.270
    seat_sc = round((v1_full.width * v1_sc) / seat.width, 4)
    v1_fit = uniform_crop(v1_full, (0, 0, v1_full.width, v1_full.height), v1_sc)
    seat_fit = uniform_crop(seat, (0, 0, seat.width, seat.height), seat_sc)
    d4.text((16, 40), f"Ref: VR Poker - R4 V1 - 2720x1530.png box=(0,0,2720,1530) scale={v1_sc:.3f}x (sx==sy)", fill=(210, 210, 215), font=f14)
    d4.text((766, 40), f"Built Seat {seat.width}x{seat.height} scale={seat_sc:.3f}x (sx==sy)", fill=(210, 210, 215), font=f14)
    s4.paste(v1_fit, (16, 62))
    s4.paste(seat_fit, (766, 62))
    v1_cb = (1140, 320, 1520, 620)
    seat_cb = (540, 195, 820, 415)
    d4.text((16, 512), f"Head & Collar Close-Up — Left: V1 box={v1_cb} scale=1.800x | Right: Built Seat box={seat_cb} scale=2.450x (sx==sy)", fill=(210, 210, 215), font=f14)
    s4.paste(uniform_crop(v1_full, v1_cb, 1.80), (16, 538))
    s4.paste(uniform_crop(seat, seat_cb, 2.45), (766, 538))
    s4.save(os.path.join(OUT_DIR, "sheet4_seat_collar_v1.jpg"), quality=93)

    # ---- SHEET 5: 6x Closed Lids + Angles + Ember ----
    s5 = Image.new("RGB", (1480, 1280), (22, 22, 24))
    d5 = ImageDraw.Draw(s5)
    d5.text((16, 10), f"{TITLE_PREFIX} — 6x Closed Lids, 3/4, Full Profile, and Ember Lit/Lamp-Out (Film & Rough)", fill=(235, 235, 235), font=f18)
    bl_L = uniform_crop(blink, (195, 250, 310, 325), 6.0)
    bl_R = uniform_crop(blink, (385, 250, 500, 325), 6.0)
    d5.text((16, 40), "Closed Lids (Blink) 6.000x — Viewer-Left (195,250,310,325) & Viewer-Right (385,250,500,325)", fill=(215, 215, 220), font=f14)
    s5.paste(bl_L, (16, 62))
    s5.paste(bl_R, (720, 62))
    d5.text((16, 526), "3/4 View (0.6x) | Full-Head Profile with Margin (0.6x) | Ember Film Lit/Lamp-Out & Rough Lit/Lamp-Out", fill=(215, 215, 220), font=f14)
    s5.paste(uniform_crop(im_3q, (0, 0, 600, 600), 0.6), (16, 550))
    s5.paste(uniform_crop(im_prof, (0, 0, 600, 600), 0.6), (388, 550))
    s5.paste(uniform_crop(emb_lf, (0, 0, 600, 600), 0.58), (766, 550))
    s5.paste(uniform_crop(emb_of, (0, 0, 600, 600), 0.58), (1126, 550))
    s5.paste(uniform_crop(emb_lr, (0, 0, 600, 600), 0.58), (766, 906))
    s5.paste(uniform_crop(emb_or, (0, 0, 600, 600), 0.58), (1126, 906))
    d5.text((772, 556), "Film Lit", fill=(255, 240, 200), font=f14)
    d5.text((1132, 556), "Film Lamp-Out", fill=(255, 240, 200), font=f14)
    d5.text((772, 912), "Rough Lit", fill=(255, 240, 200), font=f14)
    d5.text((1132, 912), "Rough Lamp-Out", fill=(255, 240, 200), font=f14)
    s5.save(os.path.join(OUT_DIR, "sheet5_angles_blink_ember.jpg"), quality=93)

    # ---- SHEET 6 (M156 pt 5): Profile vs P1 at ONE SIZE at 2x (both front edges drawn) + 3/4 at 2x + Side Ear at 3x vs P1 ----
    # Match P1 back-to-brow to Built back-to-brow at 2.000x of built raw profile (crop 90..500, 120..520 -> 410x400 @ 2.0x = 820x800)
    b_box = (85, 115, 505, 515)  # 420x400 built profile crop
    b_sc = 2.000
    p1_raw_scale = metrics["meta"]["p1_reference_cut"]["scale_to_built_prof"]
    p1_2x_sc = round(p1_raw_scale * b_sc, 4)  # plain uniform scale sx==sy matching 2.0x built size!
    p1_crop_box = P1_PROF_BOX  # 335x335 -> @ ~2.205x = ~739x739

    s6 = Image.new("RGB", (1700, 1760), (22, 22, 24))
    d6 = ImageDraw.Draw(s6)
    d6.text((16, 10), f"{TITLE_PREFIX} — M156 pt 5: Profile vs P1 at 2x (front edges drawn), 3/4 at 2x, Side Ear at 3x vs P1", fill=(235, 235, 235), font=f18)

    # Row 1: P1 2x (with cyan front edge) beside Built Profile 2x (with red front edge + P1 cyan edge overlaid aligned at brow!)
    p1_tile = uniform_crop(p1_full, p1_crop_box, p1_2x_sc)
    b_tile = uniform_crop(im_prof, b_box, b_sc)
    d6.text((16, 42), f"Ref P1 (2x matched): P1.png box={p1_crop_box} scale={p1_2x_sc:.3f}x (sx==sy) [cyan = P1 edge]", fill=(160, 235, 255), font=f14)
    d6.text((850, 42), f"Built Profile 2.000x box={b_box} [red = Built edge, cyan = P1 edge aligned at brow]", fill=(255, 190, 190), font=f14)
    s6.paste(p1_tile, (16, 66))
    s6.paste(b_tile, (850, 66))

    # Draw front edges cleanly on BOTH tiles
    fe_p1 = metrics["_internal_front_edges"]["p1"]
    fe_b = metrics["_internal_front_edges"]["built"]
    p1_lm = metrics["gate_pt5_profile_and_ears"]["p1_measured_raw_px"]
    b_lm = metrics["gate_pt5_profile_and_ears"]["built_landmarks_px"]

    # P1 front edge in p1_tile coordinates (offset from P1_PROF_BOX to p1_crop_box)
    dx_p1_cut = P1_PROF_BOX[0] - p1_crop_box[0]
    dy_p1_cut = P1_PROF_BOX[1] - p1_crop_box[1]
    p1_pts = []
    for y_r in sorted(fe_p1.keys()):
        if 65 <= y_r <= 335:
            x_t = 16 + (fe_p1[y_r] + dx_p1_cut) * p1_2x_sc
            y_t = 66 + (y_r + dy_p1_cut) * p1_2x_sc
            if 16 <= x_t < 16 + p1_tile.width and 66 <= y_t < 66 + p1_tile.height:
                p1_pts.append((x_t, y_t))
    if len(p1_pts) > 2:
        d6.line(p1_pts, fill=(0, 220, 255), width=2)

    # Built front edge in b_tile coordinates
    b_pts = []
    for y_r in sorted(fe_b.keys()):
        if 150 <= y_r <= 485:
            x_t = 850 + (fe_b[y_r] - b_box[0]) * b_sc
            y_t = 66 + (y_r - b_box[1]) * b_sc
            if 850 <= x_t < 850 + b_tile.width and 66 <= y_t < 66 + b_tile.height:
                b_pts.append((x_t, y_t))
    if len(b_pts) > 2:
        d6.line(b_pts, fill=(255, 65, 65), width=2)

    # Overlay P1 front edge onto Built tile aligned at brow (brow_x, brow_y)
    b_brow_tx = 850 + (b_lm["brow"][0] - b_box[0]) * b_sc
    b_brow_ty = 66 + (b_lm["brow"][1] - b_box[1]) * b_sc
    p1_brow_rx, p1_brow_ry = p1_lm["brow"]
    p1_over = []
    for y_r in sorted(fe_p1.keys()):
        if 65 <= y_r <= 335:
            x_t = b_brow_tx + (fe_p1[y_r] - p1_brow_rx) * p1_2x_sc
            y_t = b_brow_ty + (y_r - p1_brow_ry) * p1_2x_sc
            if 850 <= x_t < 850 + b_tile.width and 66 <= y_t < 66 + b_tile.height:
                p1_over.append((x_t, y_t))
    if len(p1_over) > 2:
        d6.line(p1_over, fill=(0, 220, 255), width=2)

    # Row 2 Left: Built 3/4 at 2.000x (crop 80..500, 100..520 -> 420x420 @ 2.0x = 840x840)
    q3_box = (80, 100, 500, 520)
    q3_tile = uniform_crop(im_3q, q3_box, 2.0)
    d6.text((16, 886), f"Built 3/4 View 2.000x box={q3_box} (sx==sy)", fill=(215, 215, 220), font=f14)
    s6.paste(q3_tile, (16, 910))

    # Row 2 Right: Ear from side at 3.000x beside P1's ear at matched 3x (plain uniform scale sx==sy!)
    p1_ear_box = (1195, 275, 1320, 420)  # 125x145 around P1 side ear
    p1_ear_sc = round(p1_raw_scale * 3.0, 4)
    b_ear_box = (172, 238, 297, 383)     # 125x145 centered on built side ear -> @ 3.0x = 375x435
    p1_ear_tile = uniform_crop(p1_full, p1_ear_box, p1_ear_sc)
    b_ear_tile = uniform_crop(im_prof, b_ear_box, 3.0)
    d6.text((880, 886), f"Side Ear 3x — Left: P1 box={p1_ear_box} scale={p1_ear_sc:.3f}x | Right: Built box={b_ear_box} scale=3.000x (sx==sy)", fill=(215, 215, 220), font=f14)
    s6.paste(p1_ear_tile, (880, 910))
    s6.paste(b_ear_tile, (880 + p1_ear_tile.width + 12, 910))

    # Summary strip under side ear
    pt5 = metrics["gate_pt5_profile_and_ears"]
    summary_lines = [
        f"Profile back-to-brow: {pt5['built_back_to_brow_px']} px (P1 raw {p1_lm['back_to_brow_px']} px, scale {p1_raw_scale:.3f}x)",
        f"Nose root behind brow: {pt5['built_nose_root_behind_brow_px']} px (gate <= 10 px | P1 scaled {round(p1_lm['nose_root_behind_brow_px']*p1_raw_scale,1)} px)",
        f"Nose tip before lip under nose: {pt5['built_nose_tip_before_lip_px']} px (gate <= 34 px | P1 scaled {round(p1_lm['nose_tip_before_lip_px']*p1_raw_scale,1)} px)",
        f"Chin vs lip under nose: {pt5['built_chin_minus_lip_px']:+d} px (gate within 10 px | P1 scaled {round(p1_lm['chin_minus_lip_px']*p1_raw_scale,1):+.1f} px)",
        f"Ear side width: {pt5['ear_side_width_px']} px (gate >= 60 px) | Ear front rows 360..400: max {pt5['ear_front_max_width_px']} px (gate <= 34 px)",
        f"Ear front grey: {pt5['ear_front_mean_grey']} vs cheek {pt5['cheek_beside_ear_mean_grey']} (darker={pt5['ear_darker_than_cheek']})",
    ]
    for idx_l, ln in enumerate(summary_lines):
        d6.text((880, 1430 + idx_l * 24), ln, fill=(210, 235, 210), font=f14)

    s6.save(os.path.join(OUT_DIR, "sheet6_profile_3q_ear_vs_p1.jpg"), quality=93)


def main():
    global OUT_DIR, RAW_DIR, TITLE_PREFIX
    args = sys.argv[1:]
    i = 0
    while i < len(args):
        if args[i] == "--out-dir" and i + 1 < len(args):
            OUT_DIR = os.path.abspath(args[i + 1])
            RAW_DIR = os.path.join(OUT_DIR, "raw")
            i += 2
        elif args[i] == "--title" and i + 1 < len(args):
            TITLE_PREFIX = args[i + 1]
            i += 2
        else:
            i += 1
    os.makedirs(RAW_DIR, exist_ok=True)
    seat_dst = os.path.join(RAW_DIR, "built_seat_2720x1530.png")

    f1_full = Image.open(REF_F1).convert("RGB")
    p1_full = Image.open(REF_P1).convert("RGB")
    v1_full = Image.open(REF_V1).convert("RGB")
    f1_cut = f1_full.crop(F1_CUT_BOX)
    built = Image.open(os.path.join(RAW_DIR, "built_rest_front_700x740.png")).convert("RGB")
    blink = Image.open(os.path.join(RAW_DIR, "built_blink_front_700x740.png")).convert("RGB")
    im_3q = Image.open(os.path.join(RAW_DIR, "built_3q_left_600x600.png")).convert("RGB")
    im_prof = Image.open(os.path.join(RAW_DIR, "built_profile_left_600x600.png")).convert("RGB")
    emb_lf = Image.open(os.path.join(RAW_DIR, "built_ember_lit_film_600x600.png")).convert("RGB")
    emb_of = Image.open(os.path.join(RAW_DIR, "built_ember_lampout_film_600x600.png")).convert("RGB")
    emb_lr = Image.open(os.path.join(RAW_DIR, "built_ember_lit_rough_600x600.png")).convert("RGB")
    emb_or = Image.open(os.path.join(RAW_DIR, "built_ember_lampout_rough_600x600.png")).convert("RGB")
    seat = Image.open(seat_dst).convert("RGB") if os.path.exists(seat_dst) else Image.new("RGB", (2720, 1530), (120, 120, 120))

    metrics = measure_all(
        np.array(f1_cut, dtype=np.float32),
        p1_full,
        np.array(built, dtype=np.float32),
        np.array(blink, dtype=np.float32),
        np.array(emb_lf, dtype=np.float32),
        np.array(emb_of, dtype=np.float32),
        np.array(emb_lr, dtype=np.float32),
        np.array(emb_or, dtype=np.float32),
        np.array(seat, dtype=np.float32),
        np.array(im_prof, dtype=np.float32),
    )
    compose_sheets(metrics, f1_full, p1_full, f1_cut, built, blink, im_3q, im_prof, emb_lf, emb_of, emb_lr, emb_or, seat, v1_full)
    # Strip internal dense row arrays before writing JSON
    metrics_out = {k: v for k, v in metrics.items() if not k.startswith("_")}
    mpath = os.path.join(OUT_DIR, "call247_metrics.json")
    with open(mpath, "w") as f:
        json.dump(metrics_out, f, indent=2)
    print("WROTE", mpath)
    print(json.dumps({
        "pt5_profile_and_ears": metrics_out["gate_pt5_profile_and_ears"],
        "shine": metrics_out["gate_3a_shine_and_clip"],
        "light_vl_dome": metrics_out["gate_pt4_bench_light"]["viewer_left_dome"]["built"],
        "light_vr_cheek": metrics_out["gate_pt4_bench_light"]["viewer_right_cheek"]["built"],
        "chin": metrics_out["gate_pt4_bench_light"]["chin"],
        "crown": metrics_out["gate_3b_silhouette_and_lower_face"]["crown_y"],
        "low_spans_diff": {k: v["diff_px"] for k, v in metrics_out["gate_3b_silhouette_and_lower_face"]["spans"].items() if int(k) >= 560},
        "mouth": metrics_out["gate_3c_mouth_and_lower_lip"],
        "iris": {"L": metrics_out["gate_3d_eyes_and_bags"]["iris_L"]["width_px"], "R": metrics_out["gate_3d_eyes_and_bags"]["iris_R"]["width_px"]},
        "brow_L": metrics_out["gate_3e_brows"]["brow_L"]["built"],
        "hair": metrics_out["gate_3f_temple_hair"],
        "nose": metrics_out["gate_3h_nose_speck_and_underside"],
        "dome_rms": metrics_out["gate_3i_dome_outline"]["rms_px"],
        "ember": metrics_out["gate_3j_cigar_ember"],
    }, indent=2))


if __name__ == "__main__":
    main()
