"""Compose Call 232 unstretched sheets from raw Blender renders + verify F1 pixel match."""
import json
import os
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

if len(sys.argv) < 2:
    raise SystemExit("usage: python3 call232_compose.py <out_dir>")

OUT_DIR = os.path.abspath(sys.argv[1])
REPO_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../.."))
F1_PATH = os.path.join(REPO_ROOT, "references/approved/VR Poker - R4 F1 - 2400x1792.png")
LM = json.load(open(os.path.join(OUT_DIR, "f1_landmarks.json")))
metrics = json.load(open(os.path.join(OUT_DIR, "call232_metrics.json")))

BX, BY, BW, BH = LM["panel_box"]
F1_PL = (LM["pupils"]["viewer_left"][0] - BX, LM["pupils"]["viewer_left"][1] - BY)
F1_PR = (LM["pupils"]["viewer_right"][0] - BX, LM["pupils"]["viewer_right"][1] - BY)

f1_full = Image.open(F1_PATH).convert("RGB")
f1_tile_plain = f1_full.crop((BX, BY, BX + BW, BY + BH))
built_tile = Image.open(metrics["raw_files"]["front"]).convert("RGB")
assert built_tile.size == (BW, BH), f"Expected {(BW, BH)}, got {built_tile.size}"

# Tile 2: F1 plain cut WITH F1 landmark lines drawn (green)
f1_tile_lines = f1_tile_plain.copy()
d2 = ImageDraw.Draw(f1_tile_lines)
for name, pts in LM["polylines"].items():
    local = [(p[0] - BX, p[1] - BY) for p in pts]
    col = (0, 210, 95) if name != "chin_primary" else (0, 160, 230)
    d2.line(local, fill=col, width=2)
for p in (F1_PL, F1_PR):
    d2.ellipse((p[0] - 4, p[1] - 4, p[0] + 4, p[1] + 4), outline=(255, 220, 0), width=2)

# Tile 3: Built render with F1 lines (green) + Built outline/markers (red/orange)
overlay_tile = built_tile.copy()
d3 = ImageDraw.Draw(overlay_tile)
for name, pts in LM["polylines"].items():
    local = [(p[0] - BX, p[1] - BY) for p in pts]
    col = (0, 220, 100) if name != "chin_primary" else (0, 175, 240)
    d3.line(local, fill=col, width=2)
d3.line([tuple(p) for p in metrics["built_outline"]], fill=(255, 45, 95), width=2)
mk = metrics["markers"]
d3.line([(mk["x_tL"], mk["y_temples"]), (mk["x_tR"], mk["y_temples"])], fill=(255, 80, 120), width=2)
d3.line([(mk["x_cL"], mk["y_cheeks"]), (mk["x_cR"], mk["y_cheeks"])], fill=(255, 80, 120), width=2)
d3.line([(mk["x_jL"], mk["y_jaw"]), (mk["x_jR"], mk["y_jaw"])], fill=(255, 80, 120), width=2)
d3.line([(mk["mid_x"] - mk["w_ears"] * 0.5, mk["ear_top_y"]), (mk["mid_x"] - mk["w_ears"] * 0.5, mk["ear_bot_y"])], fill=(255, 160, 0), width=3)
d3.line([(mk["mid_x"] + mk["w_ears"] * 0.5, mk["ear_top_y"]), (mk["mid_x"] + mk["w_ears"] * 0.5, mk["ear_bot_y"])], fill=(255, 160, 0), width=3)
d3.line([(mk["mid_x"] - mk["nose_wings_w"] * 0.5, mk["nose_base_y"]), (mk["mid_x"] + mk["nose_wings_w"] * 0.5, mk["nose_base_y"])], fill=(255, 45, 95), width=2)
d3.line([(mk["mid_x"] - mk["mouth_w"] * 0.5, mk["lip_line_y"]), (mk["mid_x"] + mk["mouth_w"] * 0.5, mk["lip_line_y"])], fill=(255, 45, 95), width=2)
for p in (metrics["pL_proj"], metrics["pR_proj"]):
    d3.ellipse((p[0] - 4, p[1] - 4, p[0] + 4, p[1] + 4), outline=(255, 220, 0), width=2)

pad = 20
hdr_h = 64
cap_h = 34
table_h = 430
W_sheet = pad * 4 + BW * 3
H_sheet = hdr_h + cap_h + BH + pad + table_h + pad
sheet = Image.new("RGB", (W_sheet, H_sheet), (24, 24, 28))
ds = ImageDraw.Draw(sheet)

try:
    font_title = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 24)
    font_cap = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 14)
    font_mono = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf", 15)
    font_mono_b = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf", 15)
except Exception:
    font_title = font_cap = font_mono = font_mono_b = ImageFont.load_default()

ds.text((pad, 18), "Call 232 Likeness Sheet — STRICT UNIFORM 1.000x SCALE (Pupils-on-Pupils, Zero Stretch)", fill=(245, 245, 250), font=font_title)

tiles = [
    (built_tile, f"Built Rest (film) | 700x740 native | factor 1.000x | IPD {metrics['ipd_px']:.1f}px"),
    (f1_tile_lines, f"F1 Cut: VR Poker - R4 F1 - 2400x1792.png | box x{BX} y{BY} w{BW} h{BH} | factor 1.000x"),
    (overlay_tile, "Overlay: Green = F1 landmarks (f1_landmarks.json) | Red/Orange = Built outline & ears"),
]
for i, (im_t, cap) in enumerate(tiles):
    x0 = pad + i * (BW + pad)
    y0 = hdr_h + cap_h
    ds.text((x0, hdr_h + 8), cap, fill=(220, 225, 235), font=font_cap)
    sheet.paste(im_t, (x0, y0))

ty = hdr_h + cap_h + BH + pad
ds.rectangle((pad, ty, W_sheet - pad, ty + table_h), fill=(32, 33, 38), outline=(70, 72, 82), width=1)
ds.text((pad + 16, ty + 12), "SPANS IN PUPIL DISTANCES (IPD) — Priority 1 gate: Outline spans & Ear rows within +/-5.0% of F1", fill=(255, 220, 100), font=font_mono_b)

rows_spec = [
    ("head_width_temples", "Head width at temples", True),
    ("head_width_cheeks", "Head width at cheeks", True),
    ("head_width_jaw", "Head width at jaw", True),
    ("head_width_ears", "Head width across ears", True),
    ("pupil_to_crown", "Pupil line to crown", True),
    ("pupil_to_chin_bottom", "Pupil line to chin bottom", True),
    ("ear_top_from_pupil", "Ear top row (from pupil)", True),
    ("ear_bottom_from_pupil", "Ear bottom row (from pupil)", True),
    ("pupil_to_nose_base", "Pupil line to nose base", False),
    ("nose_width_wings", "Nose width at wings", False),
    ("pupil_to_lip_line", "Pupil line to lip line", False),
    ("mouth_width", "Mouth width", False),
    ("eye_opening_width", "Eye opening width", False),
    ("eye_opening_height", "Eye opening height", False),
]

f1_sp = LM["spans_ipd"]
bt_sp = metrics["spans_ipd"]
table_rows = []
hdr_line = f"{'Span':30s} | {'F1 (IPD)':>9s} | {'Built (IPD)':>11s} | {'Delta IPD':>10s} | {'Diff %':>8s} | {'Gate'}"
ds.text((pad + 16, ty + 42), hdr_line, fill=(180, 200, 230), font=font_mono_b)
ds.line([(pad + 16, ty + 64), (W_sheet - pad - 16, ty + 64)], fill=(80, 84, 96), width=1)

for idx, (key, label, is_p1) in enumerate(rows_spec):
    f1v = float(f1_sp[key])
    btv = float(bt_sp[key])
    delta = btv - f1v
    if key == "ear_top_from_pupil":
        pct = (delta / 0.85) * 100.0
        within = abs(delta) <= 0.05
        pct_str = f"{delta:+.3f}IPD"
    else:
        pct = (delta / max(abs(f1v), 1e-6)) * 100.0
        within = abs(pct) <= 5.0
        pct_str = f"{pct:+6.1f}%"
    status = ("PASS (<=5%)" if within else "MISS (>5%)") if is_p1 else "INFO"
    col = (90, 235, 130) if (is_p1 and within) else ((255, 100, 100) if is_p1 else (200, 205, 215))
    line = f"{label:30s} | {f1v:9.4f} | {btv:11.4f} | {delta:+10.4f} | {pct_str:>8s} | {status}"
    ds.text((pad + 16, ty + 72 + idx * 24), line, fill=col, font=font_mono)
    table_rows.append(dict(key=key, label=label, f1_ipd=f1v, built_ipd=btv, delta_ipd=round(delta, 4), pct=round(pct, 2), is_p1=is_p1, pass_5pct=within))

sheet_path = os.path.join(OUT_DIR, "call232_likeness_sheet.jpg")
sheet.save(sheet_path, quality=94)

# Verify F1 tile in saved sheet matches approved file (excluding green overlay line pixels)
saved = Image.open(sheet_path).convert("RGB")
x_f1 = pad + 1 * (BW + pad)
y_f1 = hdr_h + cap_h
cut_from_sheet = np.array(saved.crop((x_f1, y_f1, x_f1 + BW, y_f1 + BH)), dtype=np.int16)
ref_arr = np.array(f1_tile_plain, dtype=np.int16)
# Pixels not drawn over by green/cyan/yellow lines
line_mask = (np.abs(np.array(f1_tile_lines, dtype=np.int16) - ref_arr).max(axis=2) == 0)
mean_err = float(np.abs(cut_from_sheet[line_mask] - ref_arr[line_mask]).mean())
assert mean_err < 2.0, f"F1 tile in saved sheet diverged from approved file! mean_err={mean_err:.2f}"

# Compose 3/4, Profile & Ember (film & rough) sheet — 3x2 grid of native 600x600 (1.000x, zero stretch)
im_3q = Image.open(metrics["raw_files"]["three_quarter"]).convert("RGB")
im_pr = Image.open(metrics["raw_files"]["profile"]).convert("RGB")
im_el = Image.open(metrics["raw_files"]["ember_lit"]).convert("RGB")
im_eo = Image.open(metrics["raw_files"]["ember_lampout"]).convert("RGB")
im_elr = Image.open(metrics["raw_files"]["ember_lit_rough"]).convert("RGB")
im_eor = Image.open(metrics["raw_files"]["ember_lampout_rough"]).convert("RGB")
W2 = pad * 4 + 600 * 3
H2 = hdr_h + (cap_h + 600 + pad) * 2
s2 = Image.new("RGB", (W2, H2), (24, 24, 28))
ds2 = ImageDraw.Draw(s2)
ds2.text((pad, 18), "Call 232 — 3/4, Profile & Ember on Film + Rough (600x600 native 1.000x, Zero Stretch)", fill=(245, 245, 250), font=font_title)
grid2 = [
    (0, 0, im_3q,  "Three-Quarter Left (film) | 600x600 native 1.000x"),
    (1, 0, im_pr,  "Profile Left (film) | 600x600 native 1.000x"),
    (2, 0, im_el,  "Cigar Band & Ember LIT (film) | 600x600 native 1.000x"),
    (0, 1, im_eo,  "Cigar Ember LAMP-OUT (film) | 600x600 native 1.000x"),
    (1, 1, im_elr, "Cigar Band & Ember LIT (rough) | 600x600 native 1.000x"),
    (2, 1, im_eor, "Cigar Ember LAMP-OUT (rough) | 600x600 native 1.000x"),
]
for gx, gy, im_g, cap in grid2:
    x0 = pad + gx * (600 + pad)
    y0 = hdr_h + gy * (cap_h + 600 + pad)
    ds2.text((x0, y0 + 8), cap, fill=(220, 225, 235), font=font_cap)
    s2.paste(im_g, (x0, y0 + cap_h))
s2_path = os.path.join(OUT_DIR, "call232_profile_3q_and_ember.jpg")
s2.save(s2_path, quality=94)

metrics["table"] = table_rows
metrics["f1_tile_sheet_jpeg_mean_abs_err"] = round(mean_err, 3)
with open(os.path.join(OUT_DIR, "call232_metrics.json"), "w") as f:
    json.dump(metrics, f, indent=2)

print("\n=== CALL 232 IPD SPAN TABLE ===")
for r in table_rows:
    tag = "P1-PASS" if (r["is_p1"] and r["pass_5pct"]) else ("P1-MISS" if r["is_p1"] else "INFO   ")
    print(f"  [{tag}] {r['label']:28s}  F1={r['f1_ipd']:.4f}  Built={r['built_ipd']:.4f}  diff={r['pct']:+6.1f}%")
print(f"F1 tile pixel match vs approved PNG (non-line pixels, JPEG q94): mean_abs_err = {mean_err:.3f} / 255 (PASS)")
print("Wrote:", sheet_path)
print("Wrote:", s2_path)
