#!/usr/bin/env python3
"""Build M102 point 7 shuffled letter-only comparison sheets + separate keys and tables."""
import json
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

def font(size):
    for f in ("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",):
        if Path(f).exists():
            return ImageFont.truetype(f, size)
    return ImageFont.load_default()

def luma(rgb):
    return 0.2126 * rgb[..., 0] + 0.7152 * rgb[..., 1] + 0.0722 * rgb[..., 2]

def seat_crop_metrics(im, gap_cx, gap_cy):
    """Measure brow gap (12x12 px ~ 9x9 mm at 3566x2006) and brow-region dots (96x36 px) on a 360x360 head crop."""
    rgb = np.asarray(im.convert("RGB")).astype(float)
    l = luma(rgb)
    gx0, gy0 = gap_cx - 6, gap_cy - 6
    gap = float(l[gy0:gy0+12, gx0:gx0+12].mean())
    rx0, ry0 = max(0, gap_cx - 48), max(0, gap_cy - 18)
    grey = Image.fromarray(np.clip(l, 0, 255).astype(np.uint8))
    med = np.asarray(grey.filter(ImageFilter.MedianFilter(3))).astype(float)
    dots = int((np.abs(l[ry0:ry0+36, rx0:rx0+96] - med[ry0:ry0+36, rx0:rx0+96]) > 4).sum())
    return round(gap, 2), dots

out_dir = Path("pipeline/look/bench/m102")
work_dir = Path("out/work/m102")
out_dir.mkdir(parents=True, exist_ok=True)

# 1. Sheet 1: Seat-still Sal heads at 1:1 native 3566x2006 size beside V1 head cut to same 360x360 size.
# Shuffled order for A, B, C, D (no height/tree labels on sheet!):
order_heads = [("A", "up025"), ("B", "up000"), ("C", "up050"), ("D", "up0125")]
SAL_BOX = (1603, 520, 1963, 880)   # 360x360 in 3566x2006
V1_BOX  = (1188, 395, 1548, 755)   # 360x360 in 2720x1530

v1_crop = Image.open("out/work/refs/V1.png").convert("RGB").crop(V1_BOX)
v1_gap, v1_dots = seat_crop_metrics(v1_crop, 1368 - 1188, 504 - 395)

GAP, TOP = 16, 48
W, H = 360, 360
cols = 5  # A, B, C, D, V1
sheet = Image.new("RGB", (cols * W + (cols + 1) * GAP, 2 * (H + TOP) + GAP), (20, 20, 20))
d = ImageDraw.Draw(sheet)

seat_metrics = {"V1": {"seat_gap": v1_gap, "seat_dots": v1_dots}}
for r, tier in enumerate(("rough", "film")):
    for c, (letter, name) in enumerate(order_heads):
        im = Image.open(work_dir / f"seat-{tier}/{name}.on.v1.png").convert("RGB").crop(SAL_BOX)
        sgap, sdots = seat_crop_metrics(im, 1780 - 1603, 646 - 520)
        seat_metrics[f"{letter}_{tier}"] = {"name": name, "tier": tier, "seat_gap": sgap, "seat_dots": sdots}
        x = GAP + c * (W + GAP)
        y = r * (H + TOP)
        d.text((x, y + 10), f"{letter}  ({tier})", fill=(240, 240, 240), font=font(24))
        sheet.paste(im, (x, y + TOP))
    # V1 in column 4
    x = GAP + 4 * (W + GAP)
    y = r * (H + TOP)
    d.text((x, y + 10), "V1 (ref copy)", fill=(255, 220, 120), font=font(24))
    sheet.paste(v1_crop, (x, y + TOP))

sheet.save(out_dir / "sheet-seat-heads.png")
k = 1568 / sheet.width
small = sheet.resize((1568, round(sheet.height * k)), Image.LANCZOS)
jpg = Image.new("RGB", (1568, small.height + 36), (20, 20, 20))
jpg.paste(small, (0, 36))
ImageDraw.Draw(jpg).text((8, 8), f"SCALED COPY ({k:.3f}x of 1:1 PNG {sheet.width}x{sheet.height}). Exact player's-eye 1:1 size is in the PNG.", fill=(255, 220, 120), font=font(16))
jpg.save(out_dir / "sheet-seat-heads.jpg", quality=90)

(out_dir / "sheet-seat-heads.key.txt").write_text(
    "Key to sheet-seat-heads.png and .jpg (kept apart from the pictures)\n"
    "All tiles are 360x360 px native 1:1 crops (no scaling in PNG).\n"
    "A = upM 0.25 m (agent/world wide light moved to 0.25 m, nearM 0.33, farM 0.80)\n"
    "B = upM 0.00 m (bulb height, nearM 0.08, farM 0.55)\n"
    "C = upM 0.50 m (agent/world current height, nearM 0.58, farM 1.05)\n"
    "D = upM 0.125 m (halfway between 0.25 m and bulb, nearM 0.205, farM 0.675)\n"
    "V1 = copy of V1.png (from out/work/refs/V1.png) cut to 360x360 around Sal's head.\n"
    "Rows: rough above, film below.\n"
)

# 2. Sheet 2: Full Look 93 seat stills (3566x2006) for 0.125 m and 0.25 m (shuffled: A=0.125, B=0.25)
order_full = [("A", "up0125"), ("B", "up025")]
fw, fh = 3566, 2006
FTOP = 100
full = Image.new("RGB", (2 * fw + 3 * GAP, 2 * (fh + FTOP) + GAP), (20, 20, 20))
fd = ImageDraw.Draw(full)
for r, tier in enumerate(("rough", "film")):
    for c, (letter, name) in enumerate(order_full):
        im = Image.open(work_dir / f"seat-{tier}/{name}.on.v1.png").convert("RGB")
        x = GAP + c * (fw + GAP)
        y = r * (fh + FTOP)
        fd.text((x, y + 18), f"{letter}  {tier}  3566x2006 (25 px/deg, not cut, not scaled)", fill=(240, 240, 240), font=font(48))
        full.paste(im, (x, y + FTOP))
full.save(work_dir / "sheet-seat-full.png")
kf = 1568 / full.width
fsmall = full.resize((1568, round(full.height * kf)), Image.LANCZOS)
fjpg = Image.new("RGB", (1568, fsmall.height + 36), (20, 20, 20))
fjpg.paste(fsmall, (0, 36))
ImageDraw.Draw(fjpg).text((8, 8), f"SCALED COPY ({kf:.3f}x of 1:1 PNG {full.width}x{full.height}). A left, B right; rough above, film below.", fill=(255, 220, 120), font=font(16))
fjpg.save(out_dir / "sheet-seat-full.jpg", quality=88)
(out_dir / "sheet-seat-full.key.txt").write_text(
    "Key to sheet-seat-full.png (in out/work/m102/) and sheet-seat-full.jpg (kept apart from the pictures)\n"
    "A = upM 0.125 m (agent/world wide light at 0.125 m, nearM 0.205, farM 0.675)\n"
    "B = upM 0.25 m (agent/world wide light at 0.25 m, nearM 0.33, farM 0.80)\n"
    "Rows: rough above, film below. Each tile is 3566x2006 (Look 93, 25 px/deg).\n"
)

# 3. Sheet 3: Vince and Donnie (plus Sal) at 0.125 m, 0.25 m, 0 m, 0.375 m, 0.5 m (film, shuffled A..E)
order_places = [("A", "up0375"), ("B", "up0125"), ("C", "up050"), ("D", "up000"), ("E", "up025")]
TW = 300
psheet = Image.new("RGB", (5 * TW + 6 * GAP, 3 * (TW + 40) + GAP), (20, 20, 20))
pd = ImageDraw.Draw(psheet)
for r, man in enumerate(("sal", "vince", "donnie")):
    for c, (letter, name) in enumerate(order_places):
        im = Image.open(work_dir / f"close-film/{name}.on.{man}.png").convert("RGB").resize((TW, TW), Image.LANCZOS)
        x = GAP + c * (TW + GAP)
        y = r * (TW + 40)
        pd.text((x, y + 8), f"{letter}  ({man}, film)", fill=(240, 240, 240), font=font(20))
        psheet.paste(im, (x, y + 40))
psheet.save(out_dir / "sheet-places-film.png")
kp = 1568 / psheet.width if psheet.width > 1568 else 1.0
psmall = psheet.resize((round(psheet.width * kp), round(psheet.height * kp)), Image.LANCZOS) if kp < 1 else psheet
psmall.save(out_dir / "sheet-places-film.jpg", quality=90)
(out_dir / "sheet-places-film.key.txt").write_text(
    "Key to sheet-places-film.png and .jpg (kept apart from the pictures)\n"
    "Close stills (1280x1280 scaled to 300x300 tiles) on film tier across Sal, Vince, Donnie.\n"
    "A = upM 0.375 m\n"
    "B = upM 0.125 m\n"
    "C = upM 0.50 m (branch)\n"
    "D = upM 0.00 m (bulb)\n"
    "E = upM 0.25 m\n"
)

(out_dir / "seat_metrics.json").write_text(json.dumps(seat_metrics, indent=2) + "\n")
print("Seat metrics:", json.dumps(seat_metrics, indent=2))
print("Sheets saved:", [p.name for p in sorted(out_dir.glob("sheet-*"))])
