#!/usr/bin/env python3
"""
Phase 4 `hands` unit — Pass 5 (M142 Call 235) outline ruler & contact sheet builder.

Implements M142 Point 9 & Point 10:
- Automatic outline-only measurement (ZERO typed points!) run identically on H3's crop
  and Built's pure-frontal `pose_open_film.png`.
- Resamples H3 and Built open-palm tiles to ONE identical mm/px scale (0.38 mm/px).
- Draws ruler lines on a copy with the clean tile beside it.
- Places all captions OUTSIDE every picture (zero pixels covered!).
- Commits raw renders into `pipeline/look/bench/hands_pass5/raw/`.
- Writes `pipeline/look/bench/hands_pass5/metrics.json` with every Point 5 line,
  each finger's width/visible-length ratio, % diff vs H3, and +/-10% gate status.
"""
import json
import math
import os
import shutil
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
RENDER_DIR = os.path.join(ROOT, "out/work/hands_pass5/renders")
RAW_DIR = os.path.join(HERE, "raw")
os.makedirs(RAW_DIR, exist_ok=True)

H3_PATH = os.path.join(ROOT, "references/approved/VR Poker - R5 H3 - 2752x1536.png")
H5_PATH = os.path.join(ROOT, "references/approved/VR Poker - R5 H5 - 2720x1530.png")

# Known scales (mm/px):
# H3: 63.5 mm standard poker card width / 218.5 px measured in H3 = 0.2906 mm/px (M142 pt 2).
H3_MM_PER_PX = 0.2906
H3_OPEN_CROP = (100, 120, 780, 1480)  # right open palm + cuff ONLY (excludes pinch pose!)
COMMON_MM_PER_PX = 0.40  # shared scale for H3 and Built tiles (Point 9b)

with open(os.path.join(RENDER_DIR, "summary.json")) as f:
    SUMMARY = json.load(f)
BUILT_MM_PER_PX = float(SUMMARY["poseOpenMmPerPx"])


def load_font(size):
    for p in (
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    ):
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


FONT_TITLE = load_font(22)
FONT_CAP = load_font(16)
FONT_SMALL = load_font(13)


# ---------------------------------------------------------------------------
# Automatic outline-only hand measurement (Point 9a: identical on H3 & Built)
# ---------------------------------------------------------------------------
def segment_hand_and_skin(arr):
    """
    Separate warm clay skin and hand+cuff foreground from background using
    purely colour/luminance cues (no typed coordinates!).
    Works identically on H3's light neutral studio background and Built's dark
    poker-room background.
    """
    r = arr[:, :, 0].astype(np.float32)
    g = arr[:, :, 1].astype(np.float32)
    b = arr[:, :, 2].astype(np.float32)
    h, w = r.shape

    # Estimate background colour from the top corners (outside the hand)
    border = np.concatenate([
        arr[:24, :24].reshape(-1, 3),
        arr[:24, -24:].reshape(-1, 3),
        arr[h // 4 : h // 2, :20].reshape(-1, 3),
        arr[h // 4 : h // 2, -20:].reshape(-1, 3),
    ], axis=0).astype(np.float32)
    bg_med = np.median(border, axis=0)
    bg_lum = float(np.mean(bg_med))

    # Warm peach/clay skin mask (R > G > B, warm chroma)
    rg = r - g
    rb = r - b
    if bg_lum > 150.0:
        # Light studio backdrop (H3): hand+cuff is darker or more saturated than studio grey.
        # Keep shadowed skin creases inside `skin` by subtracting only the blue denim cuff!
        d_bg = np.linalg.norm(arr.astype(np.float32) - bg_med[None, None, :], axis=2)
        fg = d_bg > 22.0
        denim_h3 = fg & ((b - r) > 2.0)
        # Fill denim cuff region (below the top of denim) so brass button & orange stitching count as cuff, not skin
        skin = fg & ~denim_h3
        ys_d = np.where(denim_h3)[0]
        if len(ys_d) > 0:
            # Find main denim cuff start (5th percentile of denim y)
            y_denim_top = int(np.percentile(ys_d, 3))
            # Below y_denim_top + 15px, any non-skin stitching/button is cuff
            skin[y_denim_top + 15 :, :] = False
    else:
        # Built render against poker room: clay skin (from deep shadow to bright specular highlight)
        # has warm orange chroma G - B > 16 and R - B > 52, whereas the pinstripe jacket has G - B <= 5.
        skin = (r > 70.0) & (rg > 18.0) & (rb > 52.0) & ((g - b) > 16.0) & (r > b * 1.25)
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

    # Keep largest connected component of skin WITHOUT closing across finger gaps!
    skin = ndimage.binary_fill_holes(skin)
    lbl, n = ndimage.label(skin)
    if n > 0:
        counts = np.bincount(lbl.ravel())[1:]
        skin = lbl == (int(np.argmax(counts)) + 1)

    fg = ndimage.binary_closing(fg, iterations=2)
    fg = ndimage.binary_fill_holes(fg)
    lbl_f, n_f = ndimage.label(fg)
    if n_f > 0:
        # Keep the component overlapping skin
        skin_lbl = int(np.median(lbl_f[skin]))
        if skin_lbl > 0:
            fg = lbl_f == skin_lbl

    return skin, fg


def row_runs(mask_row, min_len=4):
    """Return list of (x_start, x_end) foreground runs in a 1D boolean row."""
    padded = np.concatenate([[False], mask_row, [False]])
    diff = np.diff(padded.astype(np.int8))
    starts = np.where(diff == 1)[0]
    ends = np.where(diff == -1)[0] - 1
    return [(int(s), int(e)) for s, e in zip(starts, ends) if (e - s + 1) >= min_len]


def measure_open_palm(img_rgb, mm_per_px, name=""):
    """
    Automatic outline-only measurement (M142 point 9a).
    No typed landmark coordinates: every landmark (4 finger tips, 3 interdigital webs,
    cuff top, thumb crotch C, thumb tip T, palm widths, finger widths & spacings,
    thumb thickness) is derived purely from the segmented outline of `img_rgb`.
    """
    arr = np.asarray(img_rgb)
    h, w = arr.shape[:2]
    skin, fg = segment_hand_and_skin(arr)

    ys, xs = np.where(skin)
    y_top = int(ys.min())
    y_bot = int(ys.max())
    skin_h = y_bot - y_top
    x_min_s, x_max_s = int(xs.min()), int(xs.max())

    # 1. Cuff line: bottom edge of the skin mask across the central wrist band
    #    (where skin meets the denim cuff). Use median of lowest skin y in central 45% of palm.
    cx_rough = int(np.median(xs[ys > y_top + int(0.55 * skin_h)]))
    band_half = max(12, int(0.16 * (x_max_s - x_min_s)))
    cuff_ys = []
    for x in range(max(0, cx_rough - band_half), min(w, cx_rough + band_half + 1)):
        col = np.where(skin[:, x])[0]
        if len(col) > 0:
            cuff_ys.append(int(col.max()))
    y_cuff = float(np.median(cuff_ys))

    # 2. Find the 4 fingers automatically: scan rows downward from y_top to find the
    #    band where 4 separate runs exist (pinky, ring, middle, index from left to right).
    four_rows = []
    min_run = max(5, int(round(8.0 / mm_per_px)))  # >= 8 mm wide run
    for y in range(y_top, y_top + int(0.65 * skin_h)):
        runs = row_runs(skin[y], min_len=min_run)
        if len(runs) == 4:
            four_rows.append((y, runs))

    if len(four_rows) < 5:
        raise RuntimeError(f"[{name}] Could not find 4 separated fingers in outline (found {len(four_rows)} rows).")

    # Reference x-intervals for the 4 fingers at the middle of the 4-finger band
    mid_y_4, ref_runs = four_rows[len(four_rows) // 2]
    # Order left-to-right: 0=little(pinky), 1=ring, 2=middle, 3=fore(index)
    # (for right hand palm-facing-viewer, thumb is on the right!).
    # Verify thumb is on the right side (lower half extends further right than top half):
    lower_xs = xs[ys > y_top + int(0.50 * skin_h)]
    thumb_on_right = (int(lower_xs.max()) - ref_runs[3][1]) > (ref_runs[0][0] - int(lower_xs.min()))
    if not thumb_on_right:
        raise RuntimeError(f"[{name}] Expected right hand (thumb on right) for open palm measurement.")

    # 3. Interdigital webs: for each gap g in {0 (L-R), 1 (R-M), 2 (M-F)}, find the lowest
    #    background pixel (maximum y) between adjacent fingers while scanning down from mid_y_4.
    web_pts = []
    for g in range(3):
        x_lo = ref_runs[g][1]
        x_hi = ref_runs[g + 1][0]
        # Track the gap center downward until skin bridges across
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
            # Pick the background run closest to previous gap_x
            bg_abs = bg_xs + x0
            # Split into contiguous background runs
            splits = np.where(np.diff(bg_abs) > 1)[0] + 1
            groups = np.split(bg_abs, splits)
            best_g = min(groups, key=lambda arr_g: abs(float(arr_g.mean()) - gap_x))
            if abs(float(best_g.mean()) - gap_x) > search_half * 0.9:
                break
            gap_x = float(best_g.mean())
            last_gap_y = y
            last_gap_x = gap_x
        web_pts.append((last_gap_x, float(last_gap_y)))

    # Web lines per finger (Point 9a: mean of webs on its two sides; one web for fore and little)
    # Finger order: little (0), ring (1), middle (2), fore (3)
    finger_web_y = [
        web_pts[0][1],                         # little: L-R web
        0.5 * (web_pts[0][1] + web_pts[1][1]), # ring: mean(L-R, R-M)
        0.5 * (web_pts[1][1] + web_pts[2][1]), # middle: mean(R-M, M-F)
        web_pts[2][1],                         # fore: M-F web
    ]

    # 4. Finger tips (topmost skin y inside each finger's horizontal lane)
    #    Use web x-coordinates as exact lane boundaries so neighbouring tips never collide!
    lane_bounds = [
        (max(0, ref_runs[0][0] - int(round(15.0 / mm_per_px))), int(round(web_pts[0][0]))),
        (int(round(web_pts[0][0])), int(round(web_pts[1][0]))),
        (int(round(web_pts[1][0])), int(round(web_pts[2][0]))),
        (int(round(web_pts[2][0])), min(w - 1, ref_runs[3][1] + int(round(15.0 / mm_per_px)))),
    ]
    finger_tips = []
    for fi, (lx0, lx1) in enumerate(lane_bounds):
        sub = skin[: int(round(finger_web_y[fi])), lx0 : lx1 + 1]
        sy, sx = np.where(sub)
        ty = int(sy.min())
        # Tip x = mean x of top 3 rows of that finger
        top_xs = sx[sy <= ty + 2] + lx0
        tx = float(np.mean(top_xs))
        finger_tips.append((tx, float(ty)))

    # 5. Finger visible lengths, halfway widths, and centers at halfway row
    #    Order in dict: little, ring, middle, fore (also output fore, middle, ring, little!)
    finger_names = ["little", "ring", "middle", "fore"]
    fingers_out = {}
    halfway_centers = []
    for fi, fn in enumerate(finger_names):
        tx, ty = finger_tips[fi]
        wy = finger_web_y[fi]
        vis_len_px = wy - ty
        mid_y = int(round(0.5 * (ty + wy)))
        # Measure width from unclipped full-row runs at mid_y so slightly fanned fingers
        # are never truncated by the vertical web x-coordinate.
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
            "width_mm": round(width_px * mm_per_px, 2),
            "width_over_vis_len": round(width_px / max(1e-6, vis_len_px), 4),
        }

    # Finger center-to-center spacing (L->R, R->M, M->F) at halfway rows
    spacings_mm = [
        round((halfway_centers[1] - halfway_centers[0]) * mm_per_px, 2),  # little-ring
        round((halfway_centers[2] - halfway_centers[1]) * mm_per_px, 2),  # ring-middle
        round((halfway_centers[3] - halfway_centers[2]) * mm_per_px, 2),  # middle-fore
    ]

    # 6. Palm length (middle finger's web line to cuff), fingertip-to-cuff,
    #    finger row edge-to-edge (0.15 * palm_len above middle web),
    #    palm under webs (0.10 * palm_len below middle web).
    mid_web_y = finger_web_y[2]
    palm_len_px = y_cuff - mid_web_y
    tip_to_cuff_px = y_cuff - finger_tips[2][1]

    y_row_fingers = int(round(mid_web_y - 0.15 * palm_len_px))
    f_xs = np.where(skin[y_row_fingers])[0]
    row_x0, row_x1 = int(f_xs.min()), int(f_xs.max())
    finger_row_mm = (row_x1 - row_x0 + 1) * mm_per_px

    y_palm_under_webs = int(round(mid_web_y + 0.10 * palm_len_px))
    pu_runs = row_runs(skin[y_palm_under_webs], min_len=min_run)
    # Palm span across all palm/metacarpal runs on that row (excluding any detached thumb run
    # to the right of the forefinger lane, while keeping the pinky base if the pinky-ring web
    # dips 1-2 px below 0.10 * palm_len).
    palm_pu_runs = [r for r in pu_runs if r[0] <= ref_runs[3][1]]
    if not palm_pu_runs:
        palm_pu_runs = [max(pu_runs, key=lambda ab: ab[1] - ab[0])]
    pu_x0, pu_x1 = palm_pu_runs[0][0], palm_pu_runs[-1][1]
    palm_under_webs_mm = (pu_x1 - pu_x0 + 1) * mm_per_px

    # 7. Thumb tip T, thumb crotch C, palm width W at C's row, thumb thickness halfway C->T.
    #    First find thumb tip T: rightmost skin extremity in [mid_web_y, y_cuff - 0.15 * palm_len_px].
    y_t_top = int(round(mid_web_y))
    y_t_bot = int(round(y_cuff - 0.15 * palm_len_px))
    thumb_band = skin[y_t_top:y_t_bot, :]
    ty_b, tx_b = np.where(thumb_band)
    max_tx = int(tx_b.max())
    near_right = tx_b >= (max_tx - max(2, int(round(2.0 / mm_per_px))))
    T_x = float(np.mean(tx_b[near_right]))
    T_y = float(np.mean(ty_b[near_right]) + y_t_top)

    #    Next find thumb crotch C strictly between mid_web_y and T_y (+18% palm_len margin):
    #    If there are rows with a 2-run split (palm + thumb), the lowest such row is C.
    #    Otherwise, C is the innermost point (minimum right_x) on the right contour between
    #    y_palm_under_webs and T_y (never scanning down into the wrist taper below T_y!).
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

    # Palm width W at C's row: left edge of skin at C_y to C_x!
    y_c_int = int(round(C_y))
    row_c_xs = np.where(skin[y_c_int])[0]
    W_x0 = int(row_c_xs.min())
    W_x1 = int(round(C_x))
    W_px = float(W_x1 - W_x0 + 1)
    W_mm = W_px * mm_per_px

    # Thumb crotch-to-tip CT
    CT_px = math.hypot(T_x - C_x, T_y - C_y)
    CT_mm = CT_px * mm_per_px

    # Thumb thickness across its axis halfway between C and T (Point 9a):
    # Axis u = unit(T - C), normal n = (-u_y, u_x).
    # Cast rays from M = 0.5*(C + T) along +n and -n (starting from the nearest skin pixel if M is on edge)
    # and measure the continuous skin chord across the thumb!
    ux = (T_x - C_x) / max(1e-6, CT_px)
    uy = (T_y - C_y) / max(1e-6, CT_px)
    nx, ny = -uy, ux  # perpendicular to C->T
    mx, my = 0.5 * (C_x + T_x), 0.5 * (C_y + T_y)

    # Sample along the normal line passing through M in 0.25-px steps
    max_s = int(round(55.0 / mm_per_px))
    s_vals = np.linspace(-max_s, max_s, int(2 * max_s * 4) + 1)
    xs_n = np.round(mx + s_vals * nx).astype(int)
    ys_n = np.round(my + s_vals * ny).astype(int)
    valid = (xs_n >= 0) & (xs_n < w) & (ys_n >= 0) & (ys_n < h)
    in_skin = np.zeros_like(valid, dtype=bool)
    in_skin[valid] = skin[ys_n[valid], xs_n[valid]]

    # Find contiguous skin segments along the normal line; pick the segment that is on the
    # thumb side (closest to s=0 and bounded on both sides, i.e., not extending deep into palm).
    runs_n = row_runs(in_skin, min_len=8)
    # Find run containing or closest to center index (s=0)
    center_i = len(s_vals) // 2
    best_rn = min(runs_n, key=lambda ab: 0 if ab[0] <= center_i <= ab[1] else min(abs(ab[0] - center_i), abs(ab[1] - center_i)))
    s0, s1 = float(s_vals[best_rn[0]]), float(s_vals[best_rn[1]])
    thumb_thick_px = s1 - s0
    thumb_thick_mm = thumb_thick_px * mm_per_px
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
        "bbox_skin": [x_min_s, y_top, x_max_s, y_bot],
    }


def draw_ruler_overlay(img_rgb, m):
    """Draw every automatic Point 9a ruler line on a copy of img_rgb."""
    im = img_rgb.copy()
    dr = ImageDraw.Draw(im)

    # Cuff line (cyan)
    cy = int(round(m["cuff_y"]))
    x0, _, x1, _ = m["bbox_skin"]
    dr.line([(x0, cy), (x1, cy)], fill=(60, 220, 255), width=2)

    # Finger row (lime) & palm under webs (yellow) & palm at C (orange)
    dr.line(m["finger_row_line"], fill=(80, 255, 110), width=2)
    dr.line(m["palm_under_webs_line"], fill=(255, 235, 70), width=2)
    dr.line(m["palm_at_C_line"], fill=(255, 150, 40), width=2)

    # Each finger's visible length (white vertical) + halfway width (magenta horizontal) + web dot
    for fn in ("little", "ring", "middle", "fore"):
        f = m["fingers"][fn]
        tx, ty = f["tip"]
        wy = f["web_y"]
        dr.line([(tx, ty), (tx, wy)], fill=(255, 255, 255), width=2)
        dr.line([(f["mid_x0"], f["mid_y"]), (f["mid_x1"], f["mid_y"])], fill=(255, 70, 220), width=2)
        dr.ellipse((tx - 3, ty - 3, tx + 3, ty + 3), fill=(255, 255, 255))

    for wx, wy in m["webs"]:
        dr.ellipse((wx - 4, wy - 4, wx + 4, wy + 4), fill=(60, 220, 255))

    # Middle tip-to-cuff vertical guide (dashed-style light cyan)
    mtx, mty = m["fingers"]["middle"]["tip"]
    dr.line([(mtx + 3, mty), (mtx + 3, cy)], fill=(120, 240, 255), width=1)

    # Thumb C->T (red) & halfway thickness (bright cyan)
    cx, cy_c = m["C"]
    tx, ty_t = m["T"]
    dr.line([(cx, cy_c), (tx, ty_t)], fill=(255, 65, 65), width=2)
    dr.line(m["thumb_thickness_line"], fill=(80, 255, 255), width=2)
    dr.ellipse((cx - 4, cy_c - 4, cx + 4, cy_c + 4), fill=(255, 65, 65))
    dr.ellipse((tx - 4, ty_t - 4, tx + 4, ty_t + 4), fill=(255, 65, 65))

    return im


def rescale_and_frame_at_common_scale(img_rgb, m, src_mm_per_px, dst_mm_per_px, out_w, out_h):
    """
    Resample img_rgb so 1 px == dst_mm_per_px (Point 9b: exact same mm/px on H3 and Built!),
    aligned vertically by cuff_y and horizontally by palm center.
    """
    scale = src_mm_per_px / dst_mm_per_px
    nw = max(1, int(round(img_rgb.width * scale)))
    nh = max(1, int(round(img_rgb.height * scale)))
    scaled = img_rgb.resize((nw, nh), Image.LANCZOS)

    # Anchor: middle finger tip horizontally centered, cuff at 73% of tile height
    palm_cx = 0.5 * (m["palm_under_webs_line"][0] + m["palm_under_webs_line"][2]) * scale
    cuff_y = m["cuff_y"] * scale

    bg = tuple(int(v) for v in np.median(np.asarray(scaled)[:12, :12].reshape(-1, 3), axis=0))
    canvas = Image.new("RGB", (out_w, out_h), bg)
    dx = int(round(out_w * 0.46 - palm_cx))
    dy = int(round(out_h * 0.72 - cuff_y))
    canvas.paste(scaled, (dx, dy))
    return canvas


def crop_square_around(img, box):
    return img.crop(box)


def fit_tile(img, tw, th, bg=(18, 18, 22)):
    """Letterbox/fit img into (tw, th) without cropping any part of it."""
    s = min(tw / img.width, th / img.height)
    nw, nh = max(1, int(round(img.width * s))), max(1, int(round(img.height * s)))
    res = img.resize((nw, nh), Image.LANCZOS)
    out = Image.new("RGB", (tw, th), bg)
    out.paste(res, ((tw - nw) // 2, (th - nh) // 2))
    return out


def make_captioned_tile(img, caption, cap_h=34, bg=(16, 18, 22)):
    """Place caption strictly OUTSIDE the image (above it) — Point 9d!"""
    out = Image.new("RGB", (img.width, img.height + cap_h), bg)
    dr = ImageDraw.Draw(out)
    dr.text((10, 8), caption, fill=(235, 238, 242), font=FONT_CAP)
    out.paste(img, (0, cap_h))
    return out


def pct_diff(built_v, h3_v):
    return round(((built_v - h3_v) / max(1e-6, h3_v)) * 100.0, 2)


def main():
    # 1. Copy all raw renders into pipeline/look/bench/hands_pass5/raw/ (Point 9c)
    for fn in sorted(os.listdir(RENDER_DIR)):
        if fn.endswith(".png") or fn == "summary.json":
            shutil.copy2(os.path.join(RENDER_DIR, fn), os.path.join(RAW_DIR, fn))

    # 2. Load H3 open-palm crop & Built open-palm film render
    h3_full = Image.open(H3_PATH).convert("RGB")
    h5_full = Image.open(H5_PATH).convert("RGB")
    h3_open = h3_full.crop(H3_OPEN_CROP)
    built_open = Image.open(os.path.join(RENDER_DIR, "pose_open_film.png")).convert("RGB")

    # 3. Run identical automatic outline measurement on BOTH H3 and Built (Point 9a)
    m_h3 = measure_open_palm(h3_open, H3_MM_PER_PX, name="H3")
    m_built = measure_open_palm(built_open, BUILT_MM_PER_PX, name="Built")

    # 4. Build comparison table & check +/-10% gate (Point 10)
    rows = [
        ("middle_visible_mm", m_h3["fingers"]["middle"]["visible_len_mm"], m_built["fingers"]["middle"]["visible_len_mm"]),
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
    ]

    comparison = {}
    all_pass = True
    print("\n=== PASS 5 OUTLINE RULER GATE (H3 vs Built, +/-10% gate) ===")
    print(f"{'Metric':26s} {'H3':>8s} {'Built':>8s} {'Diff%':>8s} {'Gate':>6s}")
    for key, hv, bv in rows:
        dp = pct_diff(bv, hv)
        ok = abs(dp) <= 10.0
        if not ok:
            all_pass = False
        comparison[key] = {"h3": hv, "built": bv, "diff_pct": dp, "pass_10pct": ok}
        print(f"{key:26s} {hv:8.3f} {bv:8.3f} {dp:+7.2f}% {'PASS' if ok else 'FAIL':>6s}")
    print(f"=== OVERALL +/-10% GATE: {'PASS' if all_pass else 'FAIL'} ===\n")

    metrics_out = {
        "common_mm_per_px": COMMON_MM_PER_PX,
        "gate_pass_all_10pct": all_pass,
        "h3": m_h3,
        "built_film": m_built,
        "comparison": comparison,
        "hands_own_draw_share": {
            "film": SUMMARY["film"]["_handsOwnDrawShare"],
            "rough": SUMMARY["rough"]["_handsOwnDrawShare"],
        },
    }
    with open(os.path.join(HERE, "metrics.json"), "w") as f:
        json.dump(metrics_out, f, indent=2)

    # 5. Sheet 1: Ruler vs H3 at ONE identical mm/px scale (clean beside overlay!)
    h3_overlay = draw_ruler_overlay(h3_open, m_h3)
    built_overlay = draw_ruler_overlay(built_open, m_built)

    TW, TH = 460, 620
    t_h3_clean = make_captioned_tile(
        rescale_and_frame_at_common_scale(h3_open, m_h3, H3_MM_PER_PX, COMMON_MM_PER_PX, TW, TH),
        f"H3 Open Palm — Clean ({COMMON_MM_PER_PX:.2f} mm/px)",
    )
    t_h3_ruler = make_captioned_tile(
        rescale_and_frame_at_common_scale(h3_overlay, m_h3, H3_MM_PER_PX, COMMON_MM_PER_PX, TW, TH),
        f"H3 Open Palm — Auto Outline Ruler ({COMMON_MM_PER_PX:.2f} mm/px)",
    )
    t_b_clean = make_captioned_tile(
        rescale_and_frame_at_common_scale(built_open, m_built, BUILT_MM_PER_PX, COMMON_MM_PER_PX, TW, TH),
        f"Built Pass 5 (Film) — Clean ({COMMON_MM_PER_PX:.2f} mm/px)",
    )
    t_b_ruler = make_captioned_tile(
        rescale_and_frame_at_common_scale(built_overlay, m_built, BUILT_MM_PER_PX, COMMON_MM_PER_PX, TW, TH),
        f"Built (Film) — Outline Ruler ({COMMON_MM_PER_PX:.2f} mm/px)",
    )

    pad = 14
    header_h = 46
    footer_h = 155
    sw = 4 * TW + 5 * pad
    sh = header_h + t_h3_clean.height + footer_h + 2 * pad
    sheet1 = Image.new("RGB", (sw, sh), (14, 16, 20))
    dr1 = ImageDraw.Draw(sheet1)
    status_txt = "PASS (ALL <= 10%)" if all_pass else "FAIL (OUT OF 10% GATE)"
    dr1.text(
        (pad, 12),
        f"Hands Pass 5 — Outline-Only Scale & Proportion Ruler (One Scale: {COMMON_MM_PER_PX:.2f} mm/px) | Gate: {status_txt}",
        fill=(240, 244, 248),
        font=FONT_TITLE,
    )
    for i, tile in enumerate([t_h3_clean, t_h3_ruler, t_b_clean, t_b_ruler]):
        sheet1.paste(tile, (pad + i * (TW + pad), header_h))

    # Footer metrics strip (strictly outside pictures!)
    fy = header_h + t_h3_clean.height + 10
    col_items = [rows[:7], rows[7:13], rows[13:]]
    col_w = (sw - 2 * pad) // 3
    for ci, grp in enumerate(col_items):
        cx = pad + ci * col_w
        for ri, (k, hv, bv) in enumerate(grp):
            dp = comparison[k]["diff_pct"]
            ok = comparison[k]["pass_10pct"]
            col = (120, 235, 140) if ok else (255, 110, 110)
            dr1.text((cx, fy + ri * 20), f"{k:23s} H3={hv:6.2f}  Built={bv:6.2f}  ({dp:+5.1f}%)", fill=col, font=FONT_SMALL)

    sheet1.save(os.path.join(HERE, "hands_pass5_ruler_vs_H3.jpg"), quality=94)

    # 6. Sheet 2: Poses (Open, Pinch Front, Pinch Side, Fist, Rest) + 3x Held Card & Chip vs H3/H5
    def load_crop(fname, box=None):
        im = Image.open(os.path.join(RENDER_DIR, fname)).convert("RGB")
        return im.crop(box) if box else im

    # Central square-ish crops of our 1280x720 renders so hands fill tiles cleanly
    C_HAND = (300, 10, 980, 710)
    C_REST = (260, 40, 1020, 700)
    C_HELD = (300, 10, 980, 710)

    h3_pinch_crop = h3_full.crop((740, 120, 1180, 1440))
    h3_cards_crop = h3_full.crop((1380, 120, 1880, 1440))
    h5_rest_crop = h5_full.crop((1400, 420, 2650, 1480))

    PW, PH = 380, 400
    row1 = [
        make_captioned_tile(fit_tile(h3_open, PW, PH), "Ref: H3 Open Palm"),
        make_captioned_tile(fit_tile(load_crop("pose_open_film.png", C_HAND), PW, PH), f"Built Open (Film) — {SUMMARY['film']['pose_open']['stats']['perSample']['calls']} calls"),
        make_captioned_tile(fit_tile(load_crop("pose_pinch_front_film.png", C_HAND), PW, PH), f"Built Pinch Front (Film) — {SUMMARY['film']['pose_pinch_front']['stats']['perSample']['calls']} calls"),
        make_captioned_tile(fit_tile(load_crop("pose_pinch_side_film.png", C_HAND), PW, PH), f"Built Pinch Side (Film) — {SUMMARY['film']['pose_pinch_side']['stats']['perSample']['calls']} calls"),
        make_captioned_tile(fit_tile(load_crop("pose_fist_film.png", C_HAND), PW, PH), f"Built Fist (Film) — {SUMMARY['film']['pose_fist']['stats']['perSample']['calls']} calls"),
    ]
    row2 = [
        make_captioned_tile(fit_tile(h3_pinch_crop, PW, PH), "Ref: H3 Pinch (Front)"),
        make_captioned_tile(fit_tile(load_crop("pose_open_rough.png", C_HAND), PW, PH), f"Built Open (Rough) — {SUMMARY['rough']['pose_open']['stats']['perSample']['calls']} calls"),
        make_captioned_tile(fit_tile(load_crop("pose_pinch_front_rough.png", C_HAND), PW, PH), f"Built Pinch Front (Rough) — {SUMMARY['rough']['pose_pinch_front']['stats']['perSample']['calls']} calls"),
        make_captioned_tile(fit_tile(load_crop("pose_pinch_side_rough.png", C_HAND), PW, PH), f"Built Pinch Side (Rough) — {SUMMARY['rough']['pose_pinch_side']['stats']['perSample']['calls']} calls"),
        make_captioned_tile(fit_tile(load_crop("pose_fist_rough.png", C_HAND), PW, PH), f"Built Fist (Rough) — {SUMMARY['rough']['pose_fist']['stats']['perSample']['calls']} calls"),
    ]
    row3 = [
        make_captioned_tile(fit_tile(h5_rest_crop, PW, PH), "Ref: H5 Rest"),
        make_captioned_tile(fit_tile(load_crop("pose_rest_film.png", C_REST), PW, PH), "Built Rest (Film)"),
        make_captioned_tile(fit_tile(load_crop("pose_rest_rough.png", C_REST), PW, PH), "Built Rest (Rough)"),
        make_captioned_tile(fit_tile(h3_cards_crop, PW, PH), "Ref: H3 Holding Cards"),
        make_captioned_tile(fit_tile(load_crop("held_card_film.png", C_HELD), PW, PH), "Built Held Card 3x (Film)"),
    ]
    # Add Held Chip 3x (Film) as 6th column or dedicated paired row — let's make 6 columns on Row 3? No, keep 5 columns + clean 2-tile row or 6-col!
    # Even cleaner: put Held Card 3x & Held Chip 3x side-by-side next to H3 Holding Cards on Row 3, and H5 Rest + Built Rest Film + Built Rest Rough on Row 3 (6 tiles of width 315) OR 4 rows?
    # Let's do a dedicated crisp Row 3 (H5 Rest: Ref | Film | Rough) and Row 4 (Held Props 3x Film: H3 Cards | Held Card 3x | Held Chip 3x) at wider 640px tiles so held card & chip are HUGE and super easy to inspect!
    HW, HH = 638, 420
    row3_rest = [
        make_captioned_tile(fit_tile(h5_rest_crop, HW, HH), "Ref: H5 Rest"),
        make_captioned_tile(fit_tile(load_crop("pose_rest_film.png", C_REST), HW, HH), f"Built Rest (Film) — {SUMMARY['film']['pose_rest']['stats']['perSample']['calls']} calls"),
        make_captioned_tile(fit_tile(load_crop("pose_rest_rough.png", C_REST), HW, HH), f"Built Rest (Rough) — {SUMMARY['rough']['pose_rest']['stats']['perSample']['calls']} calls"),
    ]
    row4_held = [
        make_captioned_tile(fit_tile(h3_cards_crop, HW, HH), "Ref: H3 Hand with Cards"),
        make_captioned_tile(fit_tile(load_crop("held_card_film.png", C_HELD), HW, HH), "Built Held Card 3x (Film) — 63.5x88.9 mm"),
        make_captioned_tile(fit_tile(load_crop("held_chip_film.png", C_HELD), HW, HH), "Built Held Chip 3x (Film) — 39x3.3 mm"),
    ]

    s2w = 5 * PW + 6 * pad
    th_row12 = row1[0].height
    th_row34 = row3_rest[0].height
    s2h = header_h + 2 * th_row12 + 2 * th_row34 + 5 * pad
    sheet2 = Image.new("RGB", (s2w, s2h), (14, 16, 20))
    dr2 = ImageDraw.Draw(sheet2)
    dr2.text((pad, 12), "Hands Pass 5 — Poses (Open, Pinch Front & Side, Fist, Rest) & 3x Held Card / Chip (Film & Rough)", fill=(240, 244, 248), font=FONT_TITLE)

    y_cur = header_h
    for r_tiles in (row1, row2):
        for i, t in enumerate(r_tiles):
            sheet2.paste(t, (pad + i * (PW + pad), y_cur))
        y_cur += th_row12 + pad
    for r_tiles in (row3_rest, row4_held):
        for i, t in enumerate(r_tiles):
            sheet2.paste(t, (pad + i * (HW + pad), y_cur))
        y_cur += th_row34 + pad

    sheet2.save(os.path.join(HERE, "hands_pass5_poses_vs_H3_H5.jpg"), quality=94)

    # 7. Sheet 3: Seat & Watch (Film & Rough), captions strictly outside pictures
    SW_T, SH_T = 720, 405
    s3_tiles = [
        make_captioned_tile(fit_tile(load_crop("seat_rest_film.png"), SW_T, SH_T), f"Seat Rest (Film) — {SUMMARY['film']['seat_rest']['stats']['perSample']['calls']} calls (hands: {SUMMARY['film']['_handsOwnDrawShare']['handsOwnCalls']}, {SUMMARY['film']['_handsOwnDrawShare']['sharePct']}%)"),
        make_captioned_tile(fit_tile(load_crop("seat_rest_rough.png"), SW_T, SH_T), f"Seat Rest (Rough) — {SUMMARY['rough']['seat_rest']['stats']['perSample']['calls']} calls (hands: {SUMMARY['rough']['_handsOwnDrawShare']['handsOwnCalls']}, {SUMMARY['rough']['_handsOwnDrawShare']['sharePct']}%)"),
        make_captioned_tile(fit_tile(load_crop("watch_face_film.png"), SW_T, SH_T), f"Left Wrist Watch (Film) — {SUMMARY['film']['watch_face']['stats']['perSample']['calls']} calls"),
        make_captioned_tile(fit_tile(load_crop("watch_face_rough.png"), SW_T, SH_T), f"Left Wrist Watch (Rough) — {SUMMARY['rough']['watch_face']['stats']['perSample']['calls']} calls"),
    ]
    s3w = 2 * SW_T + 3 * pad
    s3h = header_h + 2 * s3_tiles[0].height + 3 * pad
    sheet3 = Image.new("RGB", (s3w, s3h), (14, 16, 20))
    dr3 = ImageDraw.Draw(sheet3)
    dr3.text((pad, 12), "Hands Pass 5 — Seat Rest & Watch at Left Cuff Edge (Film & Rough)", fill=(240, 244, 248), font=FONT_TITLE)
    sheet3.paste(s3_tiles[0], (pad, header_h))
    sheet3.paste(s3_tiles[1], (2 * pad + SW_T, header_h))
    sheet3.paste(s3_tiles[2], (pad, header_h + s3_tiles[0].height + pad))
    sheet3.paste(s3_tiles[3], (2 * pad + SW_T, header_h + s3_tiles[0].height + pad))
    sheet3.save(os.path.join(HERE, "hands_pass5_seat_and_watch.jpg"), quality=94)

    print(f"[sheet] Wrote sheets & metrics.json -> {HERE}")


if __name__ == "__main__":
    main()
