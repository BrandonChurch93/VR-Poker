#!/usr/bin/env python3
"""Step (A) The Table (M158 / Call 249, Try 1).

Reads references/approved/F1 (rest panel) and references/approved/P1 (side & back)
to produce:
  1. pipeline/blender/look/sal_table.json — committed table of named points,
     row-by-row silhouettes (walked outward from inside the head), scale & origin
     for each picture, and explicit F1 vs P1 disagreements.
  2. pipeline/look/bench/call249_try1/sheet_A_table_points.png — one sheet with
     every named point drawn on plain uniform-scale cuts of F1 rest, P1 side,
     and P1 back.
"""
import json
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFont

REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
REF_F1 = os.path.join(REPO, "references", "approved", "VR Poker - R4 F1 - 2400x1792.png")
REF_P1 = os.path.join(REPO, "references", "approved", "VR Poker - R4 P1 - 2400x1792.png")
OUT_JSON = os.path.join(REPO, "pipeline", "blender", "look", "sal_table.json")
OUT_DIR = os.path.join(REPO, "pipeline", "look", "bench", "call249_try1")
OUT_SHEET = os.path.join(OUT_DIR, "sheet_A_table_points.png")

# Plain uniform-scale cut boxes (sx == sy)
F1_BOX = (250, 60, 950, 800)        # 700x740 at 1.000x
P1_SIDE_BOX = (1090, 150, 1460, 510)  # 370x360 at 1.000x (2.000x on sheet -> 740x720)
P1_BACK_BOX = (1765, 150, 2135, 510)  # 370x360 at 1.000x (2.000x on sheet -> 740x720)


def is_bg_pixel(arr, bg, tol=16.0):
    d = np.linalg.norm(arr - bg[None, None, :], axis=-1)
    r, g, b = arr[..., 0], arr[..., 1], arr[..., 2]
    chroma = np.maximum(np.maximum(r, g), b) - np.minimum(np.minimum(r, g), b)
    return (d < tol) & (chroma < 12.0)


def walk_f1_edges(f1_tile, cx=344):
    """Walk outward from interior column cx=344 on every row until skin/hair/ear ends.
    Exterior-connected background flood-fill ensures bright eye sclera (e.g. y=277)
    never falsely stops the walk.
    """
    from scipy.ndimage import label, median_filter
    bg = np.median(f1_tile[10:30, 10:30].reshape(-1, 3), axis=0)
    bg_raw = is_bg_pixel(f1_tile, bg, tol=16.0)
    lbl, _ = label(bg_raw)
    border_ids = set(np.unique(lbl[0, :])) | set(np.unique(lbl[:, 0])) | set(np.unique(lbl[:, -1]))
    border_ids.discard(0)
    bg_m = np.isin(lbl, list(border_ids))
    r, g, b = f1_tile[..., 0], f1_tile[..., 1], f1_tile[..., 2]
    lum = 0.299 * r + 0.587 * g + 0.114 * b
    is_cream = ((r - g) <= 24) & ((g - b) >= 12) & (lum > 100)
    is_suit = (b >= g - 2) & ((r - b) < 22)

    raw_rows, raw_x0, raw_x1 = [], [], []
    for y in range(25, 665):
        if y < 505:
            if bg_m[y, cx]:
                continue
            x0 = cx
            while x0 > 5:
                if bg_m[y, x0 - 1] and bg_m[y, x0 - 2]:
                    break
                x0 -= 1
            x1 = cx
            while x1 < f1_tile.shape[1] - 5:
                if bg_m[y, x1 + 1] and bg_m[y, x1 + 2]:
                    break
                x1 += 1
        else:
            if bg_m[y, cx] or is_suit[y, cx]:
                continue
            x0 = cx
            while x0 > 60:
                if bg_m[y, x0] or is_suit[y, x0] or (x0 < 270 and is_cream[y, x0]):
                    break
                x0 -= 1
            while x0 < cx and (bg_m[y, x0] or is_suit[y, x0] or is_cream[y, x0] or lum[y, x0] < 72):
                x0 += 1
            x1 = cx
            while x1 < 640:
                if bg_m[y, x1] or is_suit[y, x1] or (x1 > 430 and is_cream[y, x1]):
                    break
                x1 += 1
            while x1 > cx and (bg_m[y, x1] or is_suit[y, x1] or is_cream[y, x1] or lum[y, x1] < 72):
                x1 -= 1
        raw_rows.append(y)
        raw_x0.append(x0)
        raw_x1.append(x1)
    # 5-row median on lower-collar zone (>=585) rejects 1-row collar/shadow bounces
    x0_arr = np.array(raw_x0, dtype=np.int32)
    x1_arr = np.array(raw_x1, dtype=np.int32)
    x0_med = median_filter(x0_arr, size=5, mode="nearest")
    x1_med = median_filter(x1_arr, size=5, mode="nearest")
    edges = {}
    for i, y in enumerate(raw_rows):
        a = int(x0_med[i]) if y >= 585 else int(x0_arr[i])
        b = int(x1_med[i]) if y >= 585 else int(x1_arr[i])
        edges[y] = [a, b]
    return edges


def walk_p1_side_edges(p1_arr):
    """Walk outward from interior column on P1 side view (global P1 coords)."""
    bg = np.median(p1_arr[20:60, 20:60].reshape(-1, 3), axis=0)
    bg_m = is_bg_pixel(p1_arr, bg, tol=16.0)
    r, g, b = p1_arr[..., 0], p1_arr[..., 1], p1_arr[..., 2]
    lum = 0.299 * r + 0.587 * g + 0.114 * b
    is_cream = ((r - g) <= 22) & ((g - b) >= 10) & (lum > 120)
    is_suit = (b >= g - 2) & ((r - b) < 22)

    edges = {}
    for y in range(165, 495):
        c = 1260 if y < 385 else (1315 if y < 440 else 1350)
        stop_l = bg_m[y] if y < 385 else (bg_m[y] | is_cream[y] | is_suit[y])
        stop_r = bg_m[y]
        if stop_l[c] or stop_r[c]:
            continue
        x0 = c
        while x0 > 1090:
            if stop_l[x0 - 1] and stop_l[x0 - 2]:
                break
            x0 -= 1
        x1 = c
        while x1 < 1455:
            if stop_r[x1 + 1] and stop_r[x1 + 2]:
                break
            x1 += 1
        edges[y] = [int(x0), int(x1)]
    return edges


def walk_p1_back_edges(p1_arr, cx=1949):
    """Walk outward from interior column cx=1949 on P1 back view (global P1 coords)."""
    bg = np.median(p1_arr[20:60, 20:60].reshape(-1, 3), axis=0)
    bg_m = is_bg_pixel(p1_arr, bg, tol=16.0)
    r, g, b = p1_arr[..., 0], p1_arr[..., 1], p1_arr[..., 2]
    lum = 0.299 * r + 0.587 * g + 0.114 * b
    is_cream = ((r - g) <= 22) & ((g - b) >= 10) & (lum > 120)
    is_suit = (b >= g - 2) & ((r - b) < 22)

    edges = {}
    for y in range(165, 398):
        stop = bg_m[y] if y < 382 else (bg_m[y] | is_cream[y] | is_suit[y])
        if stop[cx]:
            continue
        x0 = cx
        while x0 > 1790:
            if stop[x0 - 1] and stop[x0 - 2]:
                break
            x0 -= 1
        x1 = cx
        while x1 < 2110:
            if stop[x1 + 1] and stop[x1 + 2]:
                break
            x1 += 1
        edges[y] = [int(x0), int(x1)]
    return edges


def build_table():
    f1_img = Image.open(REF_F1).convert("RGB")
    p1_img = Image.open(REF_P1).convert("RGB")
    f1_tile = np.array(f1_img.crop(F1_BOX), dtype=np.float32)
    p1_arr = np.array(p1_img, dtype=np.float32)

    f1_edges = walk_f1_edges(f1_tile)
    p1s_edges = walk_p1_side_edges(p1_arr)
    p1b_edges = walk_p1_back_edges(p1_arr)

    # Measured key points on F1 rest panel (local tile coords: 0..700, 0..740)
    f1_crown_y = min(f1_edges.keys())
    f1_crown_x = int(round(0.5 * (f1_edges[f1_crown_y][0] + f1_edges[f1_crown_y][1])))

    # Measured key points on P1 side (global coords)
    p1s_crown_y = min(p1s_edges.keys())
    p1s_crown_x = int(round(0.5 * (p1s_edges[p1s_crown_y][0] + p1s_edges[p1s_crown_y][1])))
    p1s_back_y = min(range(295, 325), key=lambda y: p1s_edges[y][0])
    p1s_back_x = p1s_edges[p1s_back_y][0]  # 1130
    p1s_brow_y = max(range(268, 288), key=lambda y: p1s_edges[y][1])
    p1s_brow_x = p1s_edges[p1s_brow_y][1]  # 1391..1392
    p1s_root_y = min(range(p1s_brow_y + 3, p1s_brow_y + 18), key=lambda y: p1s_edges[y][1])
    p1s_root_x = p1s_edges[p1s_root_y][1]
    p1s_tip_y = max(range(325, 352), key=lambda y: p1s_edges[y][1])
    p1s_tip_x = p1s_edges[p1s_tip_y][1]
    p1s_base_y = min(range(p1s_tip_y + 12, p1s_tip_y + 26), key=lambda y: p1s_edges[y][1])
    p1s_base_x = p1s_edges[p1s_base_y][1]
    p1s_lip_y = max(range(p1s_base_y, p1s_base_y + 16), key=lambda y: p1s_edges[y][1])
    p1s_lip_x = p1s_edges[p1s_lip_y][1]
    p1s_chin_y = max(range(435, 458), key=lambda y: p1s_edges[y][1])
    p1s_chin_x = p1s_edges[p1s_chin_y][1]
    p1s_back_to_brow = p1s_brow_x - p1s_back_x

    # Measured key points on P1 back (global coords)
    p1b_crown_y = min(p1b_edges.keys())
    p1b_mid_x = 1949

    # World coordinate system (meters, Blender right-handed: +X = viewer-right / Sal-left,
    # -Y = forward toward front camera, +Z = up).
    # Origin: midpoint between eye centers at (0, 0, 0).
    # Scale: fixed by F1 IPD = 188.17 px -> world IPD = 0.0720 m => mpp_f1 = 0.0720 / 188.17 = 0.000382633 m/px.
    # For P1 (1 px on P1 == 2.000 px on F1): mpp_p1 = 2.0 * mpp_f1 = 0.000765265 m/px.
    world_ipd = 0.0720
    f1_ipd = 188.17
    mpp_f1 = world_ipd / f1_ipd
    mpp_p1 = 2.0 * mpp_f1

    table = {
        "meta": {
            "description": "Sal head named landmark table (Step A, M158 / Call 249 Try 1)",
            "world_origin": "Midpoint of left and right eye centers = (0.0, 0.0, 0.0) m; +X viewer-right (Sal-left), -Y forward toward front camera, +Z up",
            "world_ipd_m": world_ipd,
            "f1_mpp": round(mpp_f1, 8),
            "p1_mpp": round(mpp_p1, 8),
            "f1_to_p1_px_ratio": 2.0,
            "p1_to_profile_raw_scale": round(301.0 / p1s_back_to_brow, 5),
            "p1_back_to_brow_px": p1s_back_to_brow,
        },
        "f1_front": {
            "source_file": "references/approved/VR Poker - R4 F1 - 2400x1792.png",
            "cut_box": list(F1_BOX),
            "scale_factor": 1.0,
            "origin": {"x": 344.0, "row": 286.5, "meaning": "head horizontal midline & mean pupil row in 700x740 rest tile"},
            "scale_px_per_m": round(1.0 / mpp_f1, 2),
            "occluded_rows": {
                "cigar_viewer_right": [445, 528],
                "collar_viewer_left": [597, 620],
                "note": "Viewer-right rows 445..528 are covered by Sal's cigar; viewer-left rows 597..620 are covered by his upturned shirt collar.",
            },
            "points": {
                "crown": [f1_crown_x, f1_crown_y],
                "forehead_fullest": [344, 150],
                "brow_center": [344, 240],
                "brow_left_arch": [222, 215],
                "brow_right_arch": [468, 213],
                "eye_centre_left": [253.3, 287.7],
                "eye_centre_right": [441.5, 285.3],
                "lid_upper_left": [253, 267],
                "lid_lower_left": [253, 307],
                "lid_upper_right": [442, 265],
                "lid_lower_right": [442, 305],
                "nose_root": [344, 278],
                "nose_tip": [344, 368],
                "nose_base": [344, 400],
                "nose_wing_left": [284, 376],
                "nose_wing_right": [416, 376],
                "cheek_pad_left_fullest": [196, 372],
                "cheek_pad_right_fullest": [498, 370],
                "mouth_line_center": [340, 466],
                "mouth_corner_left": [250, 480],
                "mouth_corner_right": [425, 452],
                "chin_center": [344, 578],
                "second_chin_fullest": [344, 622],
                "second_chin_lowest": [344, 648],
                "ear_left_box": {"x0": 94, "x1": 124, "y0": 290, "y1": 450, "standoff_px": 30},
                "ear_right_box": {"x0": 567, "x1": 592, "y0": 290, "y1": 450, "standoff_px": 25},
                "hair_left_outline": [[154, 168], [134, 185], [122, 215], [116, 255], [118, 290], [126, 355]],
                "hair_right_outline": [[530, 168], [550, 185], [566, 215], [572, 255], [570, 290], [564, 355]],
            },
            "jowls_outer_edge_by_rows": {
                str(y): f1_edges[y] for y in [440, 460, 480, 500, 520, 540, 560, 580, 600, 620]
            },
            "silhouette_by_row": {str(y): f1_edges[y] for y in sorted(f1_edges.keys())},
        },
        "p1_side": {
            "source_file": "references/approved/VR Poker - R4 P1 - 2400x1792.png",
            "cut_box": list(P1_SIDE_BOX),
            "scale_factor": 1.0,
            "origin": {"depth_x": p1s_back_x, "row": p1s_crown_y, "meaning": "back of skull x1130 and crown row 176 in global P1 coords"},
            "scale_px_per_m": round(1.0 / mpp_p1, 2),
            "occluded_rows": {
                "cigar_front": [383, 412],
                "note": "Rows 383..412 on front edge (x1) are covered by Sal's cigar in the open laugh; mouth-to-chin is open laugh pose.",
            },
            "points": {
                "crown": [p1s_crown_x, p1s_crown_y],
                "back_of_skull": [p1s_back_x, p1s_back_y],
                "nape_roll_top": [1142, 360],
                "nape_roll_fullest": [1138, 380],
                "nape_roll_collar": [1136, 391],
                "forehead_fullest": [1365, 232],
                "brow": [p1s_brow_x, p1s_brow_y],
                "eye_centre": [1364, 297],
                "lid_upper": [1364, 289],
                "lid_lower": [1364, 305],
                "nose_root": [p1s_root_x, p1s_root_y],
                "nose_tip": [p1s_tip_x, p1s_tip_y],
                "nose_base": [p1s_base_x, p1s_base_y],
                "nose_wing": [1386, 344],
                "cheek_pad_fullest": [1355, 345],
                "lip_under_nose": [p1s_lip_x, p1s_lip_y],
                "mouth_corner": [1356, 382],
                "chin_laugh": [p1s_chin_x, p1s_chin_y],
                "second_chin_fullest": [1378, 466],
                "second_chin_lowest": [1348, 490],
                "ear_box": {"x0": 1196, "x1": 1252, "y0": 284, "y1": 372, "standoff_px": 14},
                "hair_outline": [
                    [1146, 262], [1172, 234], [1215, 224], [1260, 229], [1278, 248],
                    [1282, 272], [1272, 305], [1260, 326], [1246, 325], [1240, 298],
                    [1220, 284], [1198, 294], [1195, 336], [1182, 355], [1150, 356],
                    [1137, 352], [1130, 308],
                ],
            },
            "silhouette_by_row": {str(y): p1s_edges[y] for y in sorted(p1s_edges.keys())},
        },
        "p1_back": {
            "source_file": "references/approved/VR Poker - R4 P1 - 2400x1792.png",
            "cut_box": list(P1_BACK_BOX),
            "scale_factor": 1.0,
            "origin": {"x": p1b_mid_x, "row": p1b_crown_y, "meaning": "head horizontal midline x1949 and crown row 178 in global P1 coords"},
            "scale_px_per_m": round(1.0 / mpp_p1, 2),
            "occluded_rows": {
                "cigar_tip_viewer_left": [398, 428],
                "note": "Cigar tip peeks out on viewer-left below row 398 (below collar line).",
            },
            "points": {
                "crown": [p1b_mid_x, p1b_crown_y],
                "nape_roll_center": [p1b_mid_x, 376],
                "nape_collar_line": [p1b_mid_x, 389],
                "ear_left_box": {"x0": 1823, "x1": 1848, "y0": 294, "y1": 380, "standoff_px": 22},
                "ear_right_box": {"x0": 2050, "x1": 2076, "y0": 294, "y1": 380, "standoff_px": 22},
                "hair_upper_line": [
                    [1846, 250], [1856, 238], [1876, 246], [1908, 262], [1949, 268],
                    [1990, 262], [2022, 246], [2042, 238], [2052, 250],
                ],
                "hair_lower_line": [
                    [1858, 358], [1885, 357], [1918, 355], [1949, 355],
                    [1980, 355], [2013, 357], [2040, 358],
                ],
            },
            "silhouette_by_row": {str(y): p1b_edges[y] for y in sorted(p1b_edges.keys())},
        },
        "disagreements_f1_vs_p1": [
            {
                "topic": "Mouth, chin, and second-chin vertical height (Rest vs Open Laugh)",
                "f1": "Rest pose with mouth closed around cigar: mouth line y=466, chin center y=578, second chin lowest y=648 (crown-to-second-chin = 606 px = 303 px at P1 scale).",
                "p1": "Open-mouth laugh: mouth open y=375..412, chin y=445, second chin lowest y=490 (crown-to-second-chin = 314 px = 628 px at F1 scale, ~22 px lower due to jaw drop).",
                "decision": "Follow F1 rest for rest-pose vertical heights (mouth, chin, second chin) and frontal silhouette widths; follow P1 side for the clay mass profile character (small round chin standing forward of lip under nose, sitting on a full second chin rolling back into the collar).",
            },
            {
                "topic": "Ear top height relative to crown and eyes",
                "f1": "Ear box y=290..450 (top 248 px below crown = 124 px at P1 scale, right at pupil level y=287; height 160 px = 80 px at P1 scale).",
                "p1": "P1 side ear box y=284..372 (top 108 px below crown, 13 px above pupil y=297; height 88 px). P1 back ear box y=294..380 (top 116 px below crown; height 86 px).",
                "decision": "Follow P1 side & back for ear box bounds (within 6 px on side, 8 px on back) with the upper helix curving slightly inward toward the temple so the frontal outer silhouette remains within 8 px of F1 on rows 290..450.",
            },
            {
                "topic": "Mid-face vertical ratio (crown-to-eye vs crown-to-nose-base)",
                "f1": "Crown-to-eye = 244.5 px, crown-to-nose-base = 358 px (ratio 1.464).",
                "p1": "Crown-to-eye = 121 px, crown-to-nose-base = 184 px (ratio 1.521, ~5 px longer nose-base drop at P1 scale due to F1's closer 120mm lens vs P1 orthographic turnaround).",
                "decision": "Follow F1 pupils-on-pupils framing and nose height for front (120mm lens) and P1 profile edge from crown to nose base for side; bridge the 5 px lens-perspective difference smoothly so both front and side gates pass with margin.",
            },
        ],
    }

    os.makedirs(OUT_DIR, exist_ok=True)
    with open(OUT_JSON, "w") as f:
        json.dump(table, f, indent=2)
    print(f"Wrote {OUT_JSON}")

    # Draw ONE annotated sheet with all three views side by side
    # Panel 1: F1 (700x740 at 1.000x)
    # Panel 2: P1 side (370x360 scaled uniformly 2.000x -> 740x720)
    # Panel 3: P1 back (370x360 scaled uniformly 2.000x -> 740x720)
    pad = 24
    header_h = 84
    footer_h = 64
    p1_w, p1_h = 740, 720
    W = pad + 700 + pad + p1_w + pad + p1_w + pad
    H = header_h + 740 + footer_h
    sheet = Image.new("RGB", (W, H), (28, 30, 34))
    draw = ImageDraw.Draw(sheet)

    try:
        font_lg = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 22)
        font_md = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 14)
        font_sm = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 12)
    except Exception:
        font_lg = font_md = font_sm = ImageFont.load_default()

    draw.text((pad, 14), "Step (A) The Table — Named Landmarks & Walked Silhouettes (M158 / Call 249 Try 1)", fill=(240, 240, 245), font=font_lg)
    draw.text((pad, 46), "Every reference panel is a plain uniform-scale cut (sx==sy) of references/approved/. Cyan = walked silhouette, Yellow = named points, Green = ear boxes, Orange = hair outline.", fill=(190, 200, 215), font=font_sm)

    # Paste panels
    x_f1 = pad
    x_p1s = pad + 700 + pad
    x_p1b = x_p1s + p1_w + pad
    y0_img = header_h

    f1_crop = f1_img.crop(F1_BOX)
    p1s_crop = p1_img.crop(P1_SIDE_BOX).resize((p1_w, p1_h), Image.BICUBIC)
    p1b_crop = p1_img.crop(P1_BACK_BOX).resize((p1_w, p1_h), Image.BICUBIC)

    sheet.paste(f1_crop, (x_f1, y0_img))
    sheet.paste(p1s_crop, (x_p1s, y0_img))
    sheet.paste(p1b_crop, (x_p1b, y0_img))

    # Labels under each panel
    draw.text((x_f1, y0_img + 746), "F1 Rest: R4 F1 (2400x1792) | box (250,60,950,800) | 1.000x | origin (344, 286.5)", fill=(220, 225, 235), font=font_sm)
    draw.text((x_p1s, y0_img + 728), f"P1 Side: R4 P1 (2400x1792) | box {P1_SIDE_BOX} | 2.000x | origin ({p1s_back_x},{p1s_crown_y}) | B2B={p1s_back_to_brow}px", fill=(220, 225, 235), font=font_sm)
    draw.text((x_p1b, y0_img + 728), f"P1 Back: R4 P1 (2400x1792) | box {P1_BACK_BOX} | 2.000x | origin ({p1b_mid_x},{p1b_crown_y})", fill=(220, 225, 235), font=font_sm)

    def draw_pt(px, py, label, color=(255, 235, 60), dx=6, dy=-12):
        r = 4
        draw.ellipse((px - r, py - r, px + r, py + r), fill=color, outline=(0, 0, 0))
        tx, ty = px + dx, py + dy
        for ox, oy in [(-1, 0), (1, 0), (0, -1), (0, 1), (1, 1)]:
            draw.text((tx + ox, ty + oy), label, fill=(0, 0, 0), font=font_sm)
        draw.text((tx, ty), label, fill=color, font=font_sm)

    # 1. Annotate F1 front
    for y_s, (ex0, ex1) in f1_edges.items():
        if y_s <= 620:
            draw.point((x_f1 + ex0, y0_img + y_s), fill=(0, 255, 255))
            if not (445 <= y_s <= 525):
                draw.point((x_f1 + ex1, y0_img + y_s), fill=(0, 255, 255))
    f1_pts = table["f1_front"]["points"]
    for name in ["crown", "forehead_fullest", "brow_center", "brow_left_arch", "brow_right_arch",
                 "eye_centre_left", "eye_centre_right", "lid_upper_left", "lid_lower_left",
                 "nose_root", "nose_tip", "nose_base", "nose_wing_left", "nose_wing_right",
                 "cheek_pad_left_fullest", "cheek_pad_right_fullest", "mouth_line_center",
                 "mouth_corner_left", "mouth_corner_right", "chin_center", "second_chin_fullest", "second_chin_lowest"]:
        pt = f1_pts[name]
        draw_pt(x_f1 + pt[0], y0_img + pt[1], name.replace("_left", "_L").replace("_right", "_R").replace("_fullest", ""))
    for ek in ["ear_left_box", "ear_right_box"]:
        eb = f1_pts[ek]
        draw.rectangle([x_f1 + eb["x0"], y0_img + eb["y0"], x_f1 + eb["x1"], y0_img + eb["y1"]], outline=(0, 255, 100), width=2)
    for hk in ["hair_left_outline", "hair_right_outline"]:
        poly = [(x_f1 + p[0], y0_img + p[1]) for p in f1_pts[hk]]
        draw.line(poly, fill=(255, 140, 0), width=2)

    # 2. Annotate P1 side (scaled 2x from P1_SIDE_BOX)
    def p1s_xy(gx, gy):
        return x_p1s + (gx - P1_SIDE_BOX[0]) * 2, y0_img + (gy - P1_SIDE_BOX[1]) * 2

    for y_s, (ex0, ex1) in p1s_edges.items():
        if y_s <= 391:
            draw.ellipse((*p1s_xy(ex0, y_s), p1s_xy(ex0, y_s)[0] + 1, p1s_xy(ex0, y_s)[1] + 1), fill=(0, 255, 255))
        if not (383 <= y_s <= 412):
            draw.ellipse((*p1s_xy(ex1, y_s), p1s_xy(ex1, y_s)[0] + 1, p1s_xy(ex1, y_s)[1] + 1), fill=(0, 255, 255))
    p1s_pts = table["p1_side"]["points"]
    for name in ["crown", "back_of_skull", "nape_roll_top", "nape_roll_fullest", "nape_roll_collar",
                 "forehead_fullest", "brow", "eye_centre", "nose_root", "nose_tip", "nose_base",
                 "nose_wing", "cheek_pad_fullest", "lip_under_nose", "mouth_corner",
                 "chin_laugh", "second_chin_fullest", "second_chin_lowest"]:
        gx, gy = p1s_pts[name]
        px, py = p1s_xy(gx, gy)
        dx = -95 if gx < 1200 else 8
        draw_pt(px, py, f"{name}({gx},{gy})", dx=dx, dy=-8)
    eb = p1s_pts["ear_box"]
    draw.rectangle([*p1s_xy(eb["x0"], eb["y0"]), *p1s_xy(eb["x1"], eb["y1"])], outline=(0, 255, 100), width=2)
    poly_s = [p1s_xy(p[0], p[1]) for p in p1s_pts["hair_outline"]]
    draw.line(poly_s + [poly_s[0]], fill=(255, 140, 0), width=2)

    # 3. Annotate P1 back (scaled 2x from P1_BACK_BOX)
    def p1b_xy(gx, gy):
        return x_p1b + (gx - P1_BACK_BOX[0]) * 2, y0_img + (gy - P1_BACK_BOX[1]) * 2

    for y_s, (ex0, ex1) in p1b_edges.items():
        if y_s <= 390:
            draw.ellipse((*p1b_xy(ex0, y_s), p1b_xy(ex0, y_s)[0] + 1, p1b_xy(ex0, y_s)[1] + 1), fill=(0, 255, 255))
            draw.ellipse((*p1b_xy(ex1, y_s), p1b_xy(ex1, y_s)[0] + 1, p1b_xy(ex1, y_s)[1] + 1), fill=(0, 255, 255))
    p1b_pts = table["p1_back"]["points"]
    for name in ["crown", "nape_roll_center", "nape_collar_line"]:
        gx, gy = p1b_pts[name]
        px, py = p1b_xy(gx, gy)
        draw_pt(px, py, f"{name}({gx},{gy})")
    for ek in ["ear_left_box", "ear_right_box"]:
        eb = p1b_pts[ek]
        draw.rectangle([*p1b_xy(eb["x0"], eb["y0"]), *p1b_xy(eb["x1"], eb["y1"])], outline=(0, 255, 100), width=2)
    for hk in ["hair_upper_line", "hair_lower_line"]:
        poly = [p1b_xy(p[0], p[1]) for p in p1b_pts[hk]]
        draw.line(poly, fill=(255, 140, 0), width=2)

    sheet.save(OUT_SHEET)
    print(f"Wrote {OUT_SHEET} ({W}x{H})")


if __name__ == "__main__":
    build_table()
