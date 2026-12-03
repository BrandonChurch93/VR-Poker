#!/usr/bin/env python3
"""Call 232 Seat-Frame Comparison (1.55x on origin/agent/blender-sal 2fa83b3a vs V1).

Strict uniform 1.000x native crops from 2720x1530 V1 and Built room.v1 renders.
Draws cheek-width and ear-width ruler marks on both V1 and Built, verifies V1
crop pixels against references/approved/VR Poker - R4 V1 - 2720x1530.png, and
saves pipeline/look/bench/call232_head/call232_seat_155_vs_v1.jpg + metrics.
"""
import json
import os
import shutil
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = "/home/user/workspace/vr-poker"
V1_PATH = os.path.join(ROOT, "references/approved/VR Poker - R4 V1 - 2720x1530.png")
OUT_DIR = os.path.join(ROOT, "pipeline/look/bench/call232_head")
RAW_BUILT = os.path.join(OUT_DIR, "raw/built_seat_155_v1cam_2720x1530.png")
SRC_BUILT = "/tmp/sal_seat_out/stills/seated.film.v1cam.png"

if os.path.exists(SRC_BUILT):
    shutil.copyfile(SRC_BUILT, RAW_BUILT)

v1_full = Image.open(V1_PATH).convert("RGB")
built_full = Image.open(RAW_BUILT).convert("RGB")
assert v1_full.size == (2720, 1530), v1_full.size
assert built_full.size == (2720, 1530), built_full.size

# Measure Built head silhouette in 2720x1530 (backdrop is plain neutral grey)
arr = np.array(built_full, dtype=np.int16)
bg = arr[40, 40]  # top-left neutral backdrop pixel
diff_bg = np.abs(arr - bg).max(axis=2)
fg = diff_bg > 12

def row_span(mask, y):
    xs = np.where(mask[y])[0]
    if len(xs) == 0:
        return None
    # Focus on head x-band [1150, 1580] to ignore any stray pixels
    xs = xs[(xs >= 1150) & (xs <= 1580)]
    if len(xs) == 0:
        return None
    return int(xs.min()), int(xs.max()), int(xs.max() - xs.min() + 1)

# Find head top and scan rows y=380..640
spans = {}
for y in range(380, 641):
    sp = row_span(fg, y)
    if sp:
        spans[y] = sp

# Find ear widest row (typically y=490..555) and cheek row (below ears, y=555..595)
# On built room.v1, print profile every 10 px for transparency
print("Built 2720x1530 head width by row:")
for y in range(420, 630, 10):
    if y in spans:
        x0, x1, w = spans[y]
        print(f"  y={y:4d}: x=[{x0:4d}..{x1:4d}]  w={w:3d}px")

# Exact ear row = max width in y=[470..545]
ear_rows = [(y, spans[y]) for y in range(470, 546) if y in spans]
best_ear_y, (ex0, ex1, ew) = max(ear_rows, key=lambda kv: kv[1][2])

# Exact cheek row = y=580 (first row below ear lobe on Built, matching V1 cheek/jowl level)
cx0, cx1, cw = spans[580]

# V1 measurements from Call 217 / Call 226 (2720x1530)
v1_cheeks = {"y": 560, "x0": 1266, "x1": 1465, "px": 199}
v1_ears   = {"y": 520, "x0": 1256, "x1": 1471, "px": 215}

built_cheeks = {"y": 580, "x0": cx0, "x1": cx1, "px": cw, "vs_v1_pct": round((cw - v1_cheeks["px"]) / v1_cheeks["px"] * 100.0, 2)}
built_ears   = {"y": best_ear_y, "x0": ex0, "x1": ex1, "px": ew, "vs_v1_pct": round((ew - v1_ears["px"]) / v1_ears["px"] * 100.0, 2)}

print(f"\nV1    cheeks @ y={v1_cheeks['y']}: {v1_cheeks['px']} px  |  ears @ y={v1_ears['y']}: {v1_ears['px']} px")
print(f"Built cheeks @ y={built_cheeks['y']}: {built_cheeks['px']} px ({built_cheeks['vs_v1_pct']:+.2f}%)  |  ears @ y={built_ears['y']}: {built_ears['px']} px ({built_ears['vs_v1_pct']:+.2f}%)")

# Strict uniform 1.000x native crop box covering Sal's head & shoulders: x=960..1760 (800px), y=340..1040 (700px)
BOX = (960, 340, 1760, 1040)
TW, TH = BOX[2] - BOX[0], BOX[3] - BOX[1]
v1_crop = v1_full.crop(BOX)
built_crop = built_full.crop(BOX)

# Load fonts
def get_font(sz, bold=False):
    for p in (
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf",
    ):
        if os.path.exists(p):
            return ImageFont.truetype(p, sz)
    return ImageFont.load_default()

font_title = get_font(22, bold=True)
font_cap = get_font(15, bold=True)
font_lbl = get_font(14, bold=True)
font_mono = get_font(14, bold=False)

def draw_ruler(img, x0, x1, y, color, label, label_above=True):
    im = img.copy()
    d = ImageDraw.Draw(im)
    lx0, lx1, ly = x0 - BOX[0], x1 - BOX[0], y - BOX[1]
    d.line([(lx0, ly), (lx1, ly)], fill=color, width=2)
    d.line([(lx0, ly - 9), (lx0, ly + 9)], fill=color, width=2)
    d.line([(lx1, ly - 9), (lx1, ly + 9)], fill=color, width=2)
    ty = ly - 24 if label_above else ly + 10
    # Dark pill background for legibility
    tw = len(label) * 8 + 10
    tx = max(8, min(TW - tw - 8, (lx0 + lx1) // 2 - tw // 2))
    d.rectangle([tx - 3, ty - 2, tx + tw, ty + 17], fill=(18, 18, 22))
    d.text((tx + 2, ty), label, fill=color, font=font_lbl)
    return im

v1_marked = draw_ruler(v1_crop, v1_ears["x0"], v1_ears["x1"], v1_ears["y"], (255, 190, 50), f"Ears y={v1_ears['y']}: {v1_ears['px']}px", label_above=True)
v1_marked = draw_ruler(v1_marked, v1_cheeks["x0"], v1_cheeks["x1"], v1_cheeks["y"], (80, 235, 130), f"Cheeks y={v1_cheeks['y']}: {v1_cheeks['px']}px", label_above=False)

built_marked = draw_ruler(built_crop, built_ears["x0"], built_ears["x1"], built_ears["y"], (255, 190, 50), f"Ears y={built_ears['y']}: {built_ears['px']}px ({built_ears['vs_v1_pct']:+.1f}%)", label_above=True)
built_marked = draw_ruler(built_marked, built_cheeks["x0"], built_cheeks["x1"], built_cheeks["y"], (80, 235, 130), f"Cheeks y={built_cheeks['y']}: {built_cheeks['px']}px ({built_cheeks['vs_v1_pct']:+.1f}%)", label_above=False)

pad = 20
hdr_h = 62
cap_h = 34
foot_h = 96
W = pad * 3 + TW * 2
H = hdr_h + cap_h + TH + pad + foot_h + pad

sheet = Image.new("RGB", (W, H), (24, 24, 28))
ds = ImageDraw.Draw(sheet)
ds.text((pad, 18), "Call 232 Seat Frame — 1.55x Head on origin/agent/blender-sal (2fa83b3a) vs V1 (1.000x Native, Zero Stretch)", fill=(245, 245, 250), font=font_title)

x_v1 = pad
x_bu = pad * 2 + TW
y_img = hdr_h + cap_h
ds.text((x_v1, hdr_h + 6), f"V1 Cut: VR Poker - R4 V1 - 2720x1530.png | box x{BOX[0]} y{BOX[1]} w{TW} h{TH} | 1.000x", fill=(220, 225, 235), font=font_cap)
ds.text((x_bu, hdr_h + 6), f"Built 1.55x (film): built_seat_155_v1cam_2720x1530.png | box x{BOX[0]} y{BOX[1]} w{TW} h{TH} | 1.000x", fill=(220, 225, 235), font=font_cap)

sheet.paste(v1_marked, (x_v1, y_img))
sheet.paste(built_marked, (x_bu, y_img))

# Footer summary box
fy = y_img + TH + pad
ds.rectangle([pad, fy, W - pad, fy + foot_h], fill=(32, 33, 39), outline=(70, 74, 84))
lines = [
    f"V1 (2720x1530)              Cheeks @ y={v1_cheeks['y']}: {v1_cheeks['px']} px   |   Ears @ y={v1_ears['y']}: {v1_ears['px']} px",
    f"Built Call 232 @ 1.55x      Cheeks @ y={built_cheeks['y']}: {built_cheeks['px']} px ({built_cheeks['vs_v1_pct']:+.2f}% vs V1)   |   Ears @ y={built_ears['y']}: {built_ears['px']} px ({built_ears['vs_v1_pct']:+.2f}% vs V1)",
    f"M134 / Call 226 pt 1 check: Cheeks hold V1 width (within +/-5%) and ears tuck in to V1 width (within +/-5%).",
]
for i, ln in enumerate(lines):
    col = (130, 235, 145) if i == 1 and abs(built_cheeks["vs_v1_pct"]) <= 5.0 and abs(built_ears["vs_v1_pct"]) <= 5.0 else (230, 232, 238)
    ds.text((pad + 16, fy + 14 + i * 26), ln, fill=col, font=font_mono)

out_jpg = os.path.join(OUT_DIR, "call232_seat_155_vs_v1.jpg")
sheet.save(out_jpg, quality=94)

# Verify V1 tile pixels in saved JPEG against approved PNG (excluding ruler pixels)
reloaded = Image.open(out_jpg).convert("RGB")
cut_v1 = np.array(reloaded.crop((x_v1, y_img, x_v1 + TW, y_img + TH)), dtype=np.int16)
ref_v1 = np.array(v1_crop, dtype=np.int16)
unmarked = (np.abs(np.array(v1_marked, dtype=np.int16) - ref_v1).max(axis=2) == 0)
v1_err = float(np.abs(cut_v1[unmarked] - ref_v1[unmarked]).mean())
assert v1_err < 2.0, f"V1 tile diverged: {v1_err}"
print(f"V1 tile pixel match vs approved PNG (non-ruler pixels, JPEG q94): mean_abs_err = {v1_err:.3f} / 255 (PASS)")
print("Wrote:", out_jpg)

# Save seat metrics
seat_metrics = {
    "v1_2720x1530": {"cheeks": v1_cheeks, "ears": v1_ears},
    "built_155_2720x1530": {"cheeks": built_cheeks, "ears": built_ears},
    "v1_tile_jpeg_mean_abs_err": round(v1_err, 3),
    "crop_box": list(BOX),
    "scale_factor": 1.0,
}
with open(os.path.join(OUT_DIR, "call232_seat_metrics.json"), "w") as f:
    json.dump(seat_metrics, f, indent=2)
