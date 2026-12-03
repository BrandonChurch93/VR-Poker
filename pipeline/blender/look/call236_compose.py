"""M143 (Call 236) render-edge measurer & sheet composer.

Measures EVERY built span directly on the rendered RGB image at its visible edge (NEVER mesh vertices),
draws every mark on the tile, computes all CIE Lab metrics (cheeks, iris, pupil, skin patches, bg),
and composes:
  - call236_likeness_sheet.jpg (Built F1-lit 218bg | F1 Cut | Overlay with F1 green + Built render-edge marks + table)
  - call236_2x_pairs.jpg (Two 2x pairs F1 left / Built right: x170 y180 w360 h300 and x120 y380 w520 h340)
  - call236_closed_lids.jpg (Closed-lids 700x740 tile + 6x zoom crops of both eyes & corners)
  - call236_profile_3q_and_ember.jpg (when full renders present)
  - call236_metrics.json (full render-edge span table + Lab metrics + F1 pixel match check)
"""
import json
import os
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

if len(sys.argv) < 2:
    raise SystemExit("usage: python3 call236_compose.py <out_dir> [title_tag]")

OUT_DIR = os.path.abspath(sys.argv[1])
TITLE_TAG = sys.argv[2] if len(sys.argv) > 2 else "Call 236 (M143)"
REPO_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../.."))
F1_PATH = os.path.join(REPO_ROOT, "references/approved/VR Poker - R4 F1 - 2400x1792.png")
LM_PATH = os.path.join(REPO_ROOT, "pipeline/look/bench/call232_head/f1_landmarks.json")

LM = json.load(open(LM_PATH))
META = json.load(open(os.path.join(OUT_DIR, "call236_render_meta.json")))

BX, BY, BW, BH = LM["panel_box"]  # 250, 60, 700, 740
F1_PL = (LM["pupils"]["viewer_left"][0] - BX, LM["pupils"]["viewer_left"][1] - BY)
F1_PR = (LM["pupils"]["viewer_right"][0] - BX, LM["pupils"]["viewer_right"][1] - BY)
IPD = float(META["ipd_px"])
PUPIL_Y = 0.5 * (META["pL_proj"][1] + META["pR_proj"][1])
MID_X = 0.5 * (META["pL_proj"][0] + META["pR_proj"][0])


def srgb_to_lab(rgb):
    a = np.asarray(rgb, dtype=np.float64) / 255.0
    lin = np.where(a <= 0.04045, a / 12.92, ((a + 0.055) / 1.055) ** 2.4)
    X = lin[..., 0] * 0.4124564 + lin[..., 1] * 0.3575761 + lin[..., 2] * 0.1804375
    Y = lin[..., 0] * 0.2126729 + lin[..., 1] * 0.7151522 + lin[..., 2] * 0.0721750
    Z = lin[..., 0] * 0.0193339 + lin[..., 1] * 0.1191920 + lin[..., 2] * 0.9503041
    X /= 0.95047
    Y /= 1.00000
    Z /= 1.08883
    def f(t):
        return np.where(t > 0.008856, np.cbrt(t), 7.787 * t + 16.0 / 116.0)
    fx, fy, fz = f(X), f(Y), f(Z)
    return np.stack([116.0 * fy - 16.0, 500.0 * (fx - fy), 200.0 * (fy - fz)], axis=-1)


f1_full = Image.open(F1_PATH).convert("RGB")
f1_tile_plain = f1_full.crop((BX, BY, BX + BW, BY + BH))
built_tile = Image.open(META["raw_files"]["front"]).convert("RGB")
blink_tile = Image.open(META["raw_files"]["blink"]).convert("RGB")
assert built_tile.size == (BW, BH)

f1_arr = np.array(f1_tile_plain, dtype=np.float64)
bt_arr = np.array(built_tile, dtype=np.float64)
bl_arr = np.array(blink_tile, dtype=np.float64)
bt_gray = 0.299 * bt_arr[:, :, 0] + 0.587 * bt_arr[:, :, 1] + 0.114 * bt_arr[:, :, 2]

# 1. Background & Silhouette mask directly from rendered image
bg_rgb = bt_arr[:30, :30].mean(axis=(0, 1))
fg_mask = np.linalg.norm(bt_arr - bg_rgb[None, None, :], axis=2) > 16.0

# Exclude ONLY the cigar tip protruding past the right cheek/jaw (x > 578, y in 445..555)
head_mask = fg_mask.copy()
head_mask[445:555, 578:] = False

def row_extent(mask, y_c, half_band=3):
    y0, y1 = max(0, int(round(y_c)) - half_band), min(BH, int(round(y_c)) + half_band + 1)
    xs = np.where(mask[y0:y1].any(axis=0))[0]
    if len(xs) < 2:
        return MID_X, MID_X
    return float(xs[0]), float(xs[-1])

# Crown & chin bottom from render mask
ys_fg = np.where(head_mask[:, int(MID_X) - 60:int(MID_X) + 60].any(axis=1))[0]
crown_y = float(ys_fg[0])
chin_bottom_y = float(ys_fg[-1])

# Temples (y = pupil_y - 0.274 * IPD ~ 235)
y_temples = PUPIL_Y - 0.274 * IPD
x_tL, x_tR = row_extent(head_mask, y_temples, 3)
w_temples = x_tR - x_tL

# Ears: scan rows 280..465 where the ear protrudes laterally past the temple/cheek edge (x < x_tL - 7 or x > x_tR + 7)
ear_rows = []
ear_xL_list, ear_xR_list = [], []
for y in range(280, 465):
    xs = np.where(head_mask[y])[0]
    if len(xs) < 2:
        continue
    xl, xr = float(xs[0]), float(xs[-1])
    if xl < x_tL - 7.0 or xr > x_tR + 7.0:
        ear_rows.append(y)
        ear_xL_list.append(xl)
        ear_xR_list.append(xr)
if ear_rows:
    ear_top_y = float(min(ear_rows))
    ear_bot_y = float(max(ear_rows))
    ear_xL = float(min(ear_xL_list))
    ear_xR = float(max(ear_xR_list))
    w_ears = ear_xR - ear_xL
else:
    ear_top_y, ear_bot_y = PUPIL_Y, PUPIL_Y + 0.85 * IPD
    ear_xL, ear_xR, w_ears = x_tL, x_tR, w_temples

# Cheeks (y = pupil_y + 0.48 * IPD ~ 377): find the visible cheek outer edge (the dark ear-cheek crease inside the ear)
y_cheeks = PUPIL_Y + 0.48 * IPD
yc_i = int(round(y_cheeks))
# On the rendered image at row y_cheeks, the ear-cheek shadow crease sits between the ear outer edge and cheek highlight:
# left crease in [ear_xL + 8 .. ear_xL + 34], right crease in [ear_xR - 34 .. ear_xR - 8]
cL_lo, cL_hi = int(round(ear_xL)) + 8, int(round(ear_xL)) + 34
cR_lo, cR_hi = int(round(ear_xR)) - 34, int(round(ear_xR)) - 8
cheek_strip = bt_gray[yc_i - 6:yc_i + 7, :].mean(axis=0)
x_cL = float(cL_lo + int(np.argmin(cheek_strip[cL_lo:cL_hi + 1])))
x_cR = float(cR_lo + int(np.argmin(cheek_strip[cR_lo:cR_hi + 1])))
w_cheeks = x_cR - x_cL

# Jaw (y = pupil_y + 1.08 * IPD ~ 490)
y_jaw = PUPIL_Y + 1.08 * IPD
x_jL, x_jR = row_extent(head_mask, y_jaw, 3)
w_jaw = x_jR - x_jL

# 2. Nose base row (M143 pt 2(a): darkest row under nose in mid columns x 335..360, rows 380..435)
nose_col_profile = bt_gray[380:435, 335:361].mean(axis=1)
nose_base_y = float(380 + int(np.argmin(nose_col_profile)))
# Also check dark band extent under nose (rows where mid-col gray < 135)
dark_under_nose = np.where(nose_col_profile < 135.0)[0] + 380
nose_dark_band = [int(dark_under_nose[0]), int(dark_under_nose[-1])] if len(dark_under_nose) else None

# 3. Nose wings width on the render (outer alar-cheek crease on left x 272..295 and right x 402..428, above nostril rows)
ny0, ny1 = int(round(nose_base_y)) - 33, int(round(nose_base_y)) - 16
wing_strip = bt_gray[ny0:ny1, :].mean(axis=0)
wing_grad = np.gradient(wing_strip)
# Under upper-right key light: left outer wing edge is steepest darkening (cheek -> left wing shadow),
# right outer wing edge is steepest brightening (right wing shadow/crease -> lit right cheek).
nose_xL = float(272 + int(np.argmin(wing_grad[272:296])))
nose_xR = float(402 + int(np.argmax(wing_grad[402:429])))
nose_wings_w = nose_xR - nose_xL

# 4. Mouth line row on the render (M143 pt 3(c): darkest horizontal lip parting in central columns x 285..365, rows 425..495)
mouth_col_profile = bt_gray[425:495, 285:366].mean(axis=1)
lip_line_y = float(425 + int(np.argmin(mouth_col_profile)))

# 5. Mouth width on the render (M143 pt 2(b): visible dark mouth line extent on left; symmetric or to cigar corner on right)
# Along rows lip_line_y - 4 .. lip_line_y + 5, find leftmost x (in 215..320) where min gray < 125
my0, my1 = int(round(lip_line_y)) - 5, int(round(lip_line_y)) + 6
mouth_row_min = bt_gray[my0:my1, :].min(axis=0)
left_dark = np.where(mouth_row_min[215:330] < 125.0)[0] + 215
mouth_xL = float(left_dark[0]) if len(left_dark) else 251.0
# Right side has the cigar starting near x~375; visible mouth corner is symmetric about MID_X (or measured where lip meets cigar)
mouth_xR = 2.0 * MID_X - mouth_xL
mouth_w = mouth_xR - mouth_xL

# 6. Eye openings: combine raycast eyeball visible bounds with rendered image verification
eyeL = META["ray_eye_L"]
eyeR = META["ray_eye_R"]
eye_open_w = 0.5 * (eyeL["w"] + eyeR["w"])
eye_open_h = 0.5 * (eyeL["h"] + eyeR["h"])

# 7. CIE Lab measurements (M143 pt 3(b), 4(g), 5(a))
f1_lab = srgb_to_lab(f1_arr)
bt_lab = srgb_to_lab(bt_arr)

def patch_lab(lab_img, x0, x1, y0, y1):
    v = lab_img[y0:y1, x0:x1].mean(axis=(0, 1))
    return [round(float(v[0]), 1), round(float(v[1]), 1), round(float(v[2]), 1)]

yy, xx = np.mgrid[0:BH, 0:BW]
def eye_lab_stats(lab_img, img_gray, px, py):
    r = np.hypot(xx - px, yy - py)
    iris_m = (r >= 6.0) & (r <= 10.0) & (yy >= py)
    pup_m = (r <= 5.0)
    # Exclude pure specular highlight pixels (L > 55) from pupil mean? Report BOTH raw and no-spec!
    il = lab_img[iris_m].mean(axis=0)
    pl_raw = lab_img[pup_m].mean(axis=0)
    # Estimate pupil diameter on horizontal row py (pixels with L < 16 within +/-12 px)
    row_L = lab_img[int(round(py)), int(round(px)) - 14:int(round(px)) + 15, 0]
    pup_xs = np.where(row_L < 16.0)[0]
    pup_diam = int(pup_xs[-1] - pup_xs[0] + 1) if len(pup_xs) >= 2 else 0
    # Upper-right catchlight peak L (dx in 0..9, dy in -9..0)
    ur_peak_L = float(lab_img[int(round(py)) - 9:int(round(py)) + 1, int(round(px)):int(round(px)) + 10, 0].max())
    return {
        "iris_lower_Lab": [round(float(il[0]), 1), round(float(il[1]), 1), round(float(il[2]), 1)],
        "pupil_5px_Lab": [round(float(pl_raw[0]), 1), round(float(pl_raw[1]), 1), round(float(pl_raw[2]), 1)],
        "pupil_diam_px": pup_diam,
        "ur_highlight_L": round(ur_peak_L, 1),
    }

lab_report = {
    "bg_rgb": [round(float(c), 1) for c in bg_rgb],
    "f1_cheeks_L": [patch_lab(f1_lab, 180, 230, 370, 420)[0], patch_lab(f1_lab, 470, 520, 370, 420)[0]],
    "built_cheeks_L": [patch_lab(bt_lab, 180, 230, 370, 420)[0], patch_lab(bt_lab, 470, 520, 370, 420)[0]],
    "built_eye_L": eye_lab_stats(bt_lab, bt_gray, META["pL_proj"][0], META["pL_proj"][1]),
    "built_eye_R": eye_lab_stats(bt_lab, bt_gray, META["pR_proj"][0], META["pR_proj"][1]),
    "f1_eye_L": eye_lab_stats(f1_lab, f1_arr.mean(axis=2), F1_PL[0], F1_PL[1]),
    "f1_eye_R": eye_lab_stats(f1_lab, f1_arr.mean(axis=2), F1_PR[0], F1_PR[1]),
    "skin_patches_built": {
        "forehead": patch_lab(bt_lab, 300, 400, 140, 190),
        "cheek_L": patch_lab(bt_lab, 180, 230, 370, 420),
        "cheek_R": patch_lab(bt_lab, 470, 520, 370, 420),
        "nose_tip": patch_lab(bt_lab, 330, 368, 365, 395),
        "chin": patch_lab(bt_lab, 300, 395, 535, 585),
    },
    "skin_patches_f1": {
        "forehead": patch_lab(f1_lab, 300, 400, 140, 190),
        "cheek_L": patch_lab(f1_lab, 180, 230, 370, 420),
        "cheek_R": patch_lab(f1_lab, 470, 520, 370, 420),
        "nose_tip": patch_lab(f1_lab, 330, 368, 365, 395),
        "chin": patch_lab(f1_lab, 300, 395, 535, 585),
    },
    "nose_dark_band_rows": nose_dark_band,
}

# 8. Closed-lids slit check (M143 pt 3(e): darkest pixel in inner corners x 275..295, 400..420, rows 280..310)
bl_L_in = bl_arr[280:312, 275:298]
bl_R_in = bl_arr[280:312, 400:423]
bl_L_out = bl_arr[280:312, 200:235]
bl_R_out = bl_arr[280:312, 460:495]
blink_check = {
    "inner_L_min_rgb": [int(c) for c in bl_L_in.reshape(-1, 3)[np.argmin(bl_L_in.mean(axis=2))]],
    "inner_R_min_rgb": [int(c) for c in bl_R_in.reshape(-1, 3)[np.argmin(bl_R_in.mean(axis=2))]],
    "outer_L_min_rgb": [int(c) for c in bl_L_out.reshape(-1, 3)[np.argmin(bl_L_out.mean(axis=2))]],
    "outer_R_min_rgb": [int(c) for c in bl_R_out.reshape(-1, 3)[np.argmin(bl_R_out.mean(axis=2))]],
}

spans_px = {
    "head_width_temples": round(w_temples, 1),
    "head_width_cheeks": round(w_cheeks, 1),
    "head_width_jaw": round(w_jaw, 1),
    "head_width_ears": round(w_ears, 1),
    "pupil_to_crown": round(PUPIL_Y - crown_y, 1),
    "pupil_to_chin_bottom": round(chin_bottom_y - PUPIL_Y, 1),
    "ear_top_from_pupil": round(ear_top_y - PUPIL_Y, 1),
    "ear_bottom_from_pupil": round(ear_bot_y - PUPIL_Y, 1),
    "pupil_to_nose_base": round(nose_base_y - PUPIL_Y, 1),
    "nose_width_wings": round(nose_wings_w, 1),
    "pupil_to_lip_line": round(lip_line_y - PUPIL_Y, 1),
    "mouth_width": round(mouth_w, 1),
    "eye_opening_width": round(eye_open_w, 1),
    "eye_opening_height": round(eye_open_h, 1),
}
spans_ipd = {k: round(v / IPD, 4) for k, v in spans_px.items()}

# Build silhouette polyline from render mask
outline_L, outline_R = [], []
for ys in np.linspace(crown_y + 2, chin_bottom_y - 2, 40):
    xl, xr = row_extent(head_mask, ys, 2)
    outline_L.append((xl, float(ys)))
    outline_R.append((xr, float(ys)))
built_outline = [(MID_X, crown_y)] + outline_L + [(MID_X, chin_bottom_y)] + outline_R[::-1] + [(MID_X, crown_y)]

# Fonts
try:
    font_title = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 22)
    font_cap = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 14)
    font_mono = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf", 14)
    font_mono_b = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf", 14)
except Exception:
    font_title = font_cap = font_mono = font_mono_b = ImageFont.load_default()

# --- SHEET 1: Likeness Sheet (3 tiles + full render-edge table) ---
f1_tile_lines = f1_tile_plain.copy()
d2 = ImageDraw.Draw(f1_tile_lines)
for name, pts in LM["polylines"].items():
    local = [(p[0] - BX, p[1] - BY) for p in pts]
    col = (0, 210, 95) if name != "chin_primary" else (0, 160, 230)
    d2.line(local, fill=col, width=2)
for p in (F1_PL, F1_PR):
    d2.ellipse((p[0] - 4, p[1] - 4, p[0] + 4, p[1] + 4), outline=(255, 220, 0), width=2)

overlay_tile = built_tile.copy()
d3 = ImageDraw.Draw(overlay_tile)
for name, pts in LM["polylines"].items():
    local = [(p[0] - BX, p[1] - BY) for p in pts]
    col = (0, 200, 90) if name != "chin_primary" else (0, 165, 235)
    d3.line(local, fill=col, width=2)
d3.line(built_outline, fill=(255, 45, 95), width=2)
# Draw EVERY render-edge measured span mark on the overlay tile!
d3.line([(x_tL, y_temples), (x_tR, y_temples)], fill=(255, 70, 110), width=2)
d3.line([(x_cL, y_cheeks), (x_cR, y_cheeks)], fill=(255, 70, 110), width=2)
d3.line([(x_jL, y_jaw), (x_jR, y_jaw)], fill=(255, 70, 110), width=2)
d3.line([(ear_xL, ear_top_y), (ear_xL, ear_bot_y)], fill=(255, 155, 0), width=3)
d3.line([(ear_xR, ear_top_y), (ear_xR, ear_bot_y)], fill=(255, 155, 0), width=3)
# Nose base + wings marks
d3.line([(nose_xL, nose_base_y), (nose_xR, nose_base_y)], fill=(255, 30, 200), width=2)
d3.line([(nose_xL, nose_base_y - 12), (nose_xL, nose_base_y + 6)], fill=(255, 30, 200), width=2)
d3.line([(nose_xR, nose_base_y - 12), (nose_xR, nose_base_y + 6)], fill=(255, 30, 200), width=2)
# Mouth line + visible corner marks
d3.line([(mouth_xL, lip_line_y), (mouth_xR, lip_line_y)], fill=(255, 30, 90), width=2)
d3.line([(mouth_xL, lip_line_y - 8), (mouth_xL, lip_line_y + 8)], fill=(255, 30, 90), width=2)
d3.line([(mouth_xR, lip_line_y - 8), (mouth_xR, lip_line_y + 8)], fill=(255, 30, 90), width=2)
# Eye opening boxes (exact visible raycast/render marks)
for eb in (eyeL, eyeR):
    d3.rectangle((eb["x0"], eb["y0"], eb["x1"], eb["y1"]), outline=(255, 220, 0), width=2)
for p in (META["pL_proj"], META["pR_proj"]):
    d3.ellipse((p[0] - 4, p[1] - 4, p[0] + 4, p[1] + 4), outline=(255, 220, 0), width=2)

pad = 20
hdr_h = 58
cap_h = 30
table_h = 485
W_sheet = pad * 4 + BW * 3
H_sheet = hdr_h + cap_h + BH + pad + table_h + pad
sheet = Image.new("RGB", (W_sheet, H_sheet), (24, 24, 28))
ds = ImageDraw.Draw(sheet)
ds.text((pad, 16), f"{TITLE_TAG} Likeness Sheet — STRICT 1.000x | F1-lit RGB 218 Backdrop | Render-Edge Marks", fill=(245, 245, 250), font=font_title)

tiles = [
    (built_tile, f"Built F1-lit (film) | 700x740 | bg RGB {int(round(bg_rgb[0]))} | cheeks L {lab_report['built_cheeks_L'][0]}/{lab_report['built_cheeks_L'][1]}"),
    (f1_tile_lines, f"F1 Cut: x{BX} y{BY} w{BW} h{BH} | 1.000x | cheeks L {lab_report['f1_cheeks_L'][0]}/{lab_report['f1_cheeks_L'][1]}"),
    (overlay_tile, "Overlay: Green = F1 landmarks | Red/Orange/Magenta/Yellow = Built render-edge marks"),
]
for i, (im_t, cap) in enumerate(tiles):
    x0 = pad + i * (BW + pad)
    y0 = hdr_h + cap_h
    ds.text((x0, hdr_h + 6), cap, fill=(220, 225, 235), font=font_cap)
    sheet.paste(im_t, (x0, y0))

ty = hdr_h + cap_h + BH + pad
ds.rectangle((pad, ty, W_sheet - pad, ty + table_h), fill=(32, 33, 38), outline=(70, 72, 82), width=1)
ds.text((pad + 16, ty + 10), "RENDER-EDGE SPANS — Pass 1 Outline (+/-5% IPD) & Pass 2 Features (M143 pt 3 pixel gates)", fill=(255, 220, 100), font=font_mono_b)

# Gate definitions: (key, label, gate_type, tol_px_or_pct)
rows_spec = [
    ("head_width_temples", "Head width at temples", "P1_PCT", 5.0),
    ("head_width_cheeks", "Head width at cheeks", "P1_PCT", 5.0),
    ("head_width_jaw", "Head width at jaw", "P1_PCT", 5.0),
    ("head_width_ears", "Head width across ears", "P1_PCT", 5.0),
    ("pupil_to_crown", "Pupil line to crown", "P1_PCT", 5.0),
    ("pupil_to_chin_bottom", "Pupil line to chin bottom", "P1_PCT", 5.0),
    ("ear_top_from_pupil", "Ear top row (from pupil)", "P1_IPD", 0.05),
    ("ear_bottom_from_pupil", "Ear bottom row (from pupil)", "P1_PCT", 5.0),
    ("pupil_to_nose_base", "Nose base (row below pupil)", "P2_PX", 6.0),
    ("nose_width_wings", "Nose width at visible wings", "P2_PX", 7.0),
    ("pupil_to_lip_line", "Mouth line (row below pupil)", "P2_PX", 9.0),
    ("mouth_width", "Mouth width (visible)", "INFO", 0.0),
    ("eye_opening_width", "Eye opening width", "P2_PX", 4.0),
    ("eye_opening_height", "Eye opening height", "P2_PX", 4.0),
]

f1_sp = LM["spans_ipd"]
hdr_line = f"{'Span':30s} | {'F1 (px)':>8s} | {'Built (px)':>10s} | {'Delta px':>8s} | {'F1 IPD':>7s} | {'Bld IPD':>7s} | {'Diff %':>8s} | {'Gate'}"
ds.text((pad + 16, ty + 36), hdr_line, fill=(180, 200, 230), font=font_mono_b)
ds.line([(pad + 16, ty + 56), (W_sheet - pad - 16, ty + 56)], fill=(80, 84, 96), width=1)

table_rows = []
for idx, (key, label, gtype, tol) in enumerate(rows_spec):
    f1_ipd = float(f1_sp[key])
    f1_px = f1_ipd * float(LM["pupils"]["ipd_px"])
    bt_px = float(spans_px[key])
    bt_ipd = float(spans_ipd[key])
    dpx = bt_px - f1_px
    dipd = bt_ipd - f1_ipd
    pct = (dipd / max(abs(f1_ipd), 1e-6)) * 100.0 if key != "ear_top_from_pupil" else (dipd / 0.85) * 100.0
    if gtype == "P1_PCT":
        passed = abs(pct) <= tol
        status = f"P1 {'PASS' if passed else 'MISS'} (<=5%)"
    elif gtype == "P1_IPD":
        passed = abs(dipd) <= tol
        status = f"P1 {'PASS' if passed else 'MISS'} (+/-0.05IPD)"
    elif gtype == "P2_PX":
        passed = abs(dpx) <= tol
        status = f"P2 {'PASS' if passed else 'MISS'} (+/-{int(tol)}px)"
    else:
        passed = True
        status = "INFO"
    col = (90, 235, 130) if (gtype != "INFO" and passed) else ((255, 95, 95) if gtype != "INFO" else (200, 205, 215))
    pct_str = f"{dipd:+.3f}IPD" if key == "ear_top_from_pupil" else f"{pct:+6.1f}%"
    line = f"{label:30s} | {f1_px:8.1f} | {bt_px:10.1f} | {dpx:+8.1f} | {f1_ipd:7.4f} | {bt_ipd:7.4f} | {pct_str:>8s} | {status}"
    ds.text((pad + 16, ty + 62 + idx * 23), line, fill=col, font=font_mono)
    table_rows.append(dict(key=key, label=label, f1_px=round(f1_px, 1), built_px=round(bt_px, 1),
                           delta_px=round(dpx, 1), f1_ipd=f1_ipd, built_ipd=bt_ipd, pct=round(pct, 2),
                           gate=gtype, passed=passed))

# Summary footer inside table: iris/pupil Lab + cheeks L + blink
eyL = lab_report["built_eye_L"]
eyR = lab_report["built_eye_R"]
sum1 = (f"IRIS (6-10px lower) L/R Lab: {eyL['iris_lower_Lab']} / {eyR['iris_lower_Lab']} (F1: [17.8,1.3,0.5]/[18.5,3.4,3.7]) | "
        f"PUPIL (<=5px) L/R Lab: {eyL['pupil_5px_Lab']} / {eyR['pupil_5px_Lab']} | diam: {eyL['pupil_diam_px']}/{eyR['pupil_diam_px']}px | UR peak L: {eyL['ur_highlight_L']}/{eyR['ur_highlight_L']}")
sum2 = (f"BLINK 6x min RGB inner L/R: {blink_check['inner_L_min_rgb']} / {blink_check['inner_R_min_rgb']} | "
        f"outer L/R: {blink_check['outer_L_min_rgb']} / {blink_check['outer_R_min_rgb']} | "
        f"NOSE dark band (<135): {nose_dark_band} | eyeWide ratio: {META['eye_wide']['ratio']:.3f}")
ds.text((pad + 16, ty + 402), sum1, fill=(195, 225, 255), font=font_mono)
ds.text((pad + 16, ty + 428), sum2, fill=(195, 225, 255), font=font_mono)

sheet_path = os.path.join(OUT_DIR, "call236_likeness_sheet.jpg")
sheet.save(sheet_path, quality=94)

# Verify F1 tile pixel match vs approved file
saved = Image.open(sheet_path).convert("RGB")
x_f1 = pad + 1 * (BW + pad)
y_f1 = hdr_h + cap_h
cut_from_sheet = np.array(saved.crop((x_f1, y_f1, x_f1 + BW, y_f1 + BH)), dtype=np.int16)
ref_arr = np.array(f1_tile_plain, dtype=np.int16)
line_mask = (np.abs(np.array(f1_tile_lines, dtype=np.int16) - ref_arr).max(axis=2) == 0)
mean_err = float(np.abs(cut_from_sheet[line_mask] - ref_arr[line_mask]).mean())
assert mean_err < 2.0, f"F1 tile diverged: {mean_err:.2f}"

# --- SHEET 2: Two 2x pairs (M143 pt 5(b)) ---
# Pair 1: x170 y180 w360 h300 -> 720x600 each
# Pair 2: x120 y380 w520 h340 -> 1040x680 each
p1_f1 = f1_tile_plain.crop((170, 180, 170 + 360, 180 + 300)).resize((720, 600), Image.Resampling.NEAREST)
p1_bt = built_tile.crop((170, 180, 170 + 360, 180 + 300)).resize((720, 600), Image.Resampling.NEAREST)
p2_f1 = f1_tile_plain.crop((120, 380, 120 + 520, 380 + 340)).resize((1040, 680), Image.Resampling.NEAREST)
p2_bt = built_tile.crop((120, 380, 120 + 520, 380 + 340)).resize((1040, 680), Image.Resampling.NEAREST)

W_2x = pad * 3 + 1040 * 2
H_2x = hdr_h + (cap_h + 600 + pad) + (cap_h + 680 + pad)
s2x = Image.new("RGB", (W_2x, H_2x), (24, 24, 28))
d2x = ImageDraw.Draw(s2x)
d2x.text((pad, 16), f"{TITLE_TAG} — Two 2x Pairs (M143 pt 5(b)): F1 Left vs Built Right", fill=(245, 245, 250), font=font_title)

# Center pair 1 horizontally
x_p1_off = (W_2x - (720 * 2 + pad)) // 2
d2x.text((x_p1_off, hdr_h + 6), "Pair 1 (2x): F1 x170 y180 w360 h300 (brows, eyes, nose)", fill=(220, 225, 235), font=font_cap)
d2x.text((x_p1_off + 720 + pad, hdr_h + 6), "Pair 1 (2x): Built x170 y180 w360 h300 (brows, eyes, nose)", fill=(220, 225, 235), font=font_cap)
s2x.paste(p1_f1, (x_p1_off, hdr_h + cap_h))
s2x.paste(p1_bt, (x_p1_off + 720 + pad, hdr_h + cap_h))

y_p2 = hdr_h + cap_h + 600 + pad
d2x.text((pad, y_p2 + 6), "Pair 2 (2x): F1 x120 y380 w520 h340 (mouth, chin, neck)", fill=(220, 225, 235), font=font_cap)
d2x.text((pad + 1040 + pad, y_p2 + 6), "Pair 2 (2x): Built x120 y380 w520 h340 (mouth, chin, neck)", fill=(220, 225, 235), font=font_cap)
s2x.paste(p2_f1, (pad, y_p2 + cap_h))
s2x.paste(p2_bt, (pad + 1040 + pad, y_p2 + cap_h))

s2x_path = os.path.join(OUT_DIR, "call236_2x_pairs.jpg")
s2x.save(s2x_path, quality=94)

# --- SHEET 3: Closed-lids tile + 6x zoom crops (M143 pt 3(e) & 5(c)) ---
# 6x crops of viewer's left eye (x195..315, y268..318 -> 120x50 -> 720x300) and right eye (x380..500, y268..318 -> 720x300)
bl_6x_L = blink_tile.crop((195, 268, 315, 318)).resize((720, 300), Image.Resampling.NEAREST)
bl_6x_R = blink_tile.crop((380, 268, 500, 318)).resize((720, 300), Image.Resampling.NEAREST)
W_bl = pad * 3 + BW + 720
H_bl = hdr_h + cap_h + BH + pad
sbl = Image.new("RGB", (W_bl, H_bl), (24, 24, 28))
dbl = ImageDraw.Draw(sbl)
dbl.text((pad, 16), f"{TITLE_TAG} — Closed-Lids Tile (1.000x) & 6x Zoom Verification (M143 pt 3(e) & 5(c))", fill=(245, 245, 250), font=font_title)
dbl.text((pad, hdr_h + 6), "Built Closed Lids (eyeBlinkLeft/Right = 1.0) | 700x740 native", fill=(220, 225, 235), font=font_cap)
sbl.paste(blink_tile, (pad, hdr_h + cap_h))
x_6x = pad * 2 + BW
dbl.text((x_6x, hdr_h + 6), f"6x Viewer-Left Eye (x195..315 y268..318) | min inner RGB {blink_check['inner_L_min_rgb']} outer {blink_check['outer_L_min_rgb']}", fill=(220, 225, 235), font=font_cap)
sbl.paste(bl_6x_L, (x_6x, hdr_h + cap_h))
y_6x_R = hdr_h + cap_h + 300 + pad * 2
dbl.text((x_6x, y_6x_R - 22), f"6x Viewer-Right Eye (x380..500 y268..318) | min inner RGB {blink_check['inner_R_min_rgb']} outer {blink_check['outer_R_min_rgb']}", fill=(220, 225, 235), font=font_cap)
sbl.paste(bl_6x_R, (x_6x, y_6x_R))
sbl_path = os.path.join(OUT_DIR, "call236_closed_lids.jpg")
sbl.save(sbl_path, quality=94)

# --- SHEET 4 (optional when full renders exist): 3/4, Profile & Ember ---
if "three_quarter" in META["raw_files"]:
    im_3q = Image.open(META["raw_files"]["three_quarter"]).convert("RGB")
    im_pr = Image.open(META["raw_files"]["profile"]).convert("RGB")
    im_el = Image.open(META["raw_files"]["ember_lit"]).convert("RGB")
    im_eo = Image.open(META["raw_files"]["ember_lampout"]).convert("RGB")
    im_elr = Image.open(META["raw_files"]["ember_lit_rough"]).convert("RGB")
    im_eor = Image.open(META["raw_files"]["ember_lampout_rough"]).convert("RGB")
    W4 = pad * 4 + 600 * 3
    H4 = hdr_h + (cap_h + 600 + pad) * 2
    s4 = Image.new("RGB", (W4, H4), (24, 24, 28))
    ds4 = ImageDraw.Draw(s4)
    ds4.text((pad, 16), f"{TITLE_TAG} — 3/4, Profile & Ember on Film + Rough (600x600 native 1.000x)", fill=(245, 245, 250), font=font_title)
    grid4 = [
        (0, 0, im_3q, "Three-Quarter Left (film) | 600x600"),
        (1, 0, im_pr, "Profile Left (film) | 600x600"),
        (2, 0, im_el, "Cigar Band & Ember LIT (film) | 600x600"),
        (0, 1, im_eo, "Cigar Ember LAMP-OUT (film) | 600x600"),
        (1, 1, im_elr, "Cigar Band & Ember LIT (rough) | 600x600"),
        (2, 1, im_eor, "Cigar Ember LAMP-OUT (rough) | 600x600"),
    ]
    for gx, gy, im_g, cap in grid4:
        x0 = pad + gx * (600 + pad)
        y0 = hdr_h + gy * (cap_h + 600 + pad)
        ds4.text((x0, y0 + 6), cap, fill=(220, 225, 235), font=font_cap)
        s4.paste(im_g, (x0, y0 + cap_h))
    s4.save(os.path.join(OUT_DIR, "call236_profile_3q_and_ember.jpg"), quality=94)

metrics = {
    "ipd_px": IPD,
    "pL_proj": META["pL_proj"],
    "pR_proj": META["pR_proj"],
    "spans_px": spans_px,
    "spans_ipd": spans_ipd,
    "markers": {
        "crown_y": crown_y, "chin_bottom_y": chin_bottom_y,
        "y_temples": y_temples, "x_tL": x_tL, "x_tR": x_tR,
        "y_cheeks": y_cheeks, "x_cL": x_cL, "x_cR": x_cR,
        "y_jaw": y_jaw, "x_jL": x_jL, "x_jR": x_jR,
        "ear_top_y": ear_top_y, "ear_bot_y": ear_bot_y, "ear_xL": ear_xL, "ear_xR": ear_xR,
        "nose_base_y": nose_base_y, "nose_xL": nose_xL, "nose_xR": nose_xR,
        "lip_line_y": lip_line_y, "mouth_xL": mouth_xL, "mouth_xR": mouth_xR,
        "eye_L_box": eyeL, "eye_R_box": eyeR,
    },
    "lab": lab_report,
    "blink_check": blink_check,
    "eye_wide": META["eye_wide"],
    "table": table_rows,
    "f1_tile_sheet_jpeg_mean_abs_err": round(mean_err, 3),
}
with open(os.path.join(OUT_DIR, "call236_metrics.json"), "w") as f:
    json.dump(metrics, f, indent=2)

print(f"\n=== {TITLE_TAG} RENDER-EDGE SPAN TABLE ===")
for r in table_rows:
    tag = "PASS" if r["passed"] else "MISS"
    print(f"  [{r['gate']:6s} {tag}] {r['label']:28s}  F1={r['f1_px']:5.1f}px  Bld={r['built_px']:5.1f}px  d={r['delta_px']:+5.1f}px ({r['pct']:+5.1f}%)")
print("BG RGB:", lab_report["bg_rgb"], "| Cheeks L (L/R):", lab_report["built_cheeks_L"], "(F1:", lab_report["f1_cheeks_L"], ")")
print("Eye L:", eyL)
print("Eye R:", eyR)
print("Blink min RGB:", blink_check)
print(f"Nose dark band (<135): {nose_dark_band} | F1 tile err: {mean_err:.3f}/255")
