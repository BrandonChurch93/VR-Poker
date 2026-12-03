#!/usr/bin/env python3
"""Build M107 sheets:
- Item (c): 1:1 native Look 93 brow+nose crops at upM=0.125m (2048 map), r=1.5 vs r=0 (rough & film)
- Item (d): Vince & Donnie film close stills, main vs agent/world (0.125 m and 0.50 m)
- Item (a): Blind Look 93 seat sheets on M105 candidate head (9295e179) with ONE SHARED KEY (A, B, V1)
"""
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
    rgb = np.asarray(im.convert("RGB")).astype(float)
    l = luma(rgb)
    gx0, gy0 = gap_cx - 6, gap_cy - 6
    gap = float(l[gy0:gy0+12, gx0:gx0+12].mean())
    rx0, ry0 = max(0, gap_cx - 48), max(0, gap_cy - 18)
    grey = Image.fromarray(np.clip(l, 0, 255).astype(np.uint8))
    med = np.asarray(grey.filter(ImageFilter.MedianFilter(3))).astype(float)
    dots = int((np.abs(l[ry0:ry0+36, rx0:rx0+96] - med[ry0:ry0+36, rx0:rx0+96]) > 4).sum())
    return round(gap, 2), dots

out_dir = Path("pipeline/look/bench/m107")
work_dir = Path("out/work/m107")
out_dir.mkdir(parents=True, exist_ok=True)

SAL_BOX = (1603, 520, 1963, 880)   # 360x360 native 1:1 in 3566x2006
V1_BOX  = (1188, 395, 1548, 755)   # 360x360 native 1:1 in 2720x1530
GAP = 16

# ---------------------------------------------------------------------------
# 1. Item (c): r=1.5 vs r=0 at upM=0.125 m (2048 map), Look 93 native 1:1 crop
# ---------------------------------------------------------------------------
# Show 360x360 native 1:1 head crop AND a 2x nearest-neighbor zoom of the 180x140 brow+nose box
BROW_NOSE_IN_SAL = (90, 95, 270, 235)  # 180x140 inside 360x360 (covers brows, eyes, nose, under-nose)
W_C = 360
TOP_C = 52
# 4 columns: r=1.5 (1:1), r=0 (1:1), r=1.5 (2x brow+nose), r=0 (2x brow+nose)
sheet_c = Image.new("RGB", (4 * W_C + 5 * GAP, 2 * (W_C + TOP_C) + GAP + 40), (20, 20, 20))
dc = ImageDraw.Draw(sheet_c)
dc.text(
    (GAP, 10),
    "M107(c): upM = 0.125 m, 2048 map — r = 1.5 vs r = 0 (Look 93 3566x2006 native 1:1 left; 2x nearest brow+nose right)",
    fill=(255, 220, 120),
    font=font(20),
)
c_metrics = {}
for r_idx, tier in enumerate(("rough", "film")):
    y = 40 + r_idx * (W_C + TOP_C)
    for c_idx, (name, label) in enumerate((("up0125_r1p5", "r = 1.5"), ("up0125_r0", "r = 0"))):
        im = Image.open(work_dir / f"a_seat_{tier}_aw/{name}.on.v1.png").convert("RGB").crop(SAL_BOX)
        sgap, sdots = seat_crop_metrics(im, 1780 - 1603, 646 - 520)
        c_metrics[f"{name}_{tier}"] = {"seat_gap": sgap, "seat_dots": sdots}
        # 1:1 native tile
        x1 = GAP + c_idx * (W_C + GAP)
        dc.text((x1, y + 10), f"{label} ({tier}, 1:1 native)", fill=(240, 240, 240), font=font(22))
        sheet_c.paste(im, (x1, y + TOP_C))
        # 2x nearest zoom of brow + nose (180x140 -> 360x280 centered vertically in 360x360)
        z = im.crop(BROW_NOSE_IN_SAL).resize((360, 280), Image.NEAREST)
        x2 = GAP + (2 + c_idx) * (W_C + GAP)
        dc.text((x2, y + 10), f"{label} ({tier}, 2x brow+nose)", fill=(200, 220, 255), font=font(22))
        sheet_c.paste(z, (x2, y + TOP_C + 40))

sheet_c.save(out_dir / "sheet-c-dots-0125.png")
sheet_c.save(out_dir / "sheet-c-dots-0125.jpg", quality=92)

# ---------------------------------------------------------------------------
# 2. Item (d): Vince & Donnie close stills (film), main vs agent/world
# ---------------------------------------------------------------------------
TW_D = 420
TOP_D = 46
d_cols = [
    ("main (7336e1ae, no wide shadow)", work_dir / "d_main_film/main.on.{m}.png"),
    ("agent/world upM = 0.125 m", work_dir / "d_aw_film/up0125.on.{m}.png"),
    ("agent/world upM = 0.50 m (branch)", work_dir / "d_aw_film/up050.on.{m}.png"),
]
sheet_d = Image.new("RGB", (len(d_cols) * TW_D + (len(d_cols) + 1) * GAP, 2 * (TW_D + TOP_D) + GAP + 36), (20, 20, 20))
dd = ImageDraw.Draw(sheet_d)
dd.text(
    (GAP, 8),
    "M107(d): Vince & Donnie (film, 1280x1280 same framing as sheet-places-film) — main vs agent/world",
    fill=(255, 220, 120),
    font=font(20),
)
for r_idx, man in enumerate(("vince", "donnie")):
    y = 36 + r_idx * (TW_D + TOP_D)
    for c_idx, (label, pat) in enumerate(d_cols):
        im = Image.open(str(pat).format(m=man)).convert("RGB").resize((TW_D, TW_D), Image.LANCZOS)
        x = GAP + c_idx * (TW_D + GAP)
        dd.text((x, y + 10), f"{label}  ({man})", fill=(240, 240, 240), font=font(18))
        sheet_d.paste(im, (x, y + TOP_D))

sheet_d.save(out_dir / "sheet-d-vince-donnie.png")
sheet_d.save(out_dir / "sheet-d-vince-donnie.jpg", quality=90)

# ---------------------------------------------------------------------------
# 3. Item (a): Blind Look 93 seat sheets on M105 candidate head (9295e179)
#    ONE SHARED KEY across all sheets:
#      A = agent/world at upM = 0.125 m with wide shadow pass (2048, r = 1.5)
#      B = main as it is (7336e1ae, upM = 0.00 m, no wide shadow pass)
#      V1 = copy of V1.png (out/work/refs/V1.png) cut to the same size
# ---------------------------------------------------------------------------
SHARED_ORDER = [
    ("A", "aw", "up0125_r1p5"),
    ("B", "main", "main"),
]

# 3a. sheet-a-seat-heads.png: 1:1 native Look 93 360x360 crops of A, B, V1 (rough above, film below)
v1_crop = Image.open("out/work/refs/V1.png").convert("RGB").crop(V1_BOX)
v1_gap, v1_dots = seat_crop_metrics(v1_crop, 1368 - 1188, 504 - 395)

W_A = 360
TOP_A = 48
sheet_a_heads = Image.new("RGB", (3 * W_A + 4 * GAP, 2 * (W_A + TOP_A) + GAP), (20, 20, 20))
da = ImageDraw.Draw(sheet_a_heads)
a_metrics = {"V1": {"seat_gap": v1_gap, "seat_dots": v1_dots}}

for r_idx, tier in enumerate(("rough", "film")):
    y = r_idx * (W_A + TOP_A)
    for c_idx, (letter, src, name) in enumerate(SHARED_ORDER):
        im = Image.open(work_dir / f"a_seat_{tier}_{src}/{name}.on.v1.png").convert("RGB").crop(SAL_BOX)
        sgap, sdots = seat_crop_metrics(im, 1780 - 1603, 646 - 520)
        a_metrics[f"{letter}_{tier}"] = {"src": src, "name": name, "seat_gap": sgap, "seat_dots": sdots}
        x = GAP + c_idx * (W_A + GAP)
        da.text((x, y + 10), f"{letter}  ({tier})", fill=(240, 240, 240), font=font(24))
        sheet_a_heads.paste(im, (x, y + TOP_A))
    x = GAP + 2 * (W_A + GAP)
    da.text((x, y + 10), "V1 (ref copy)", fill=(255, 220, 120), font=font(24))
    sheet_a_heads.paste(v1_crop, (x, y + TOP_A))

sheet_a_heads.save(out_dir / "sheet-a-seat-heads.png")
sheet_a_heads.save(out_dir / "sheet-a-seat-heads.jpg", quality=92)

# 3b. sheet-a-seat-full.jpg (1568 px scaled copy; full 1:1 PNG in out/work/m107/)
fw, fh = 3566, 2006
FTOP = 100
full = Image.new("RGB", (2 * fw + 3 * GAP, 2 * (fh + FTOP) + GAP), (20, 20, 20))
fd = ImageDraw.Draw(full)
for r_idx, tier in enumerate(("rough", "film")):
    y = r_idx * (fh + FTOP)
    for c_idx, (letter, src, name) in enumerate(SHARED_ORDER):
        im = Image.open(work_dir / f"a_seat_{tier}_{src}/{name}.on.v1.png").convert("RGB")
        x = GAP + c_idx * (fw + GAP)
        fd.text((x, y + 18), f"{letter}  {tier}  3566x2006 (25 px/deg, not cut, not scaled)", fill=(240, 240, 240), font=font(48))
        full.paste(im, (x, y + FTOP))
full.save(work_dir / "sheet-a-seat-full.png")
kf = 1568 / full.width
fsmall = full.resize((1568, round(full.height * kf)), Image.LANCZOS)
fjpg = Image.new("RGB", (1568, fsmall.height + 36), (20, 20, 20))
fjpg.paste(fsmall, (0, 36))
ImageDraw.Draw(fjpg).text(
    (8, 8),
    f"SCALED COPY ({kf:.3f}x of 1:1 PNG {full.width}x{full.height}). A left, B right; rough above, film below.",
    fill=(255, 220, 120),
    font=font(16),
)
fjpg.save(out_dir / "sheet-a-seat-full.jpg", quality=88)

# 3c. sheet-a-places.png & .jpg: Sal, Vince, Donnie close stills (rough left 2 cols, film right 2 cols)
TW_P = 360
TOP_P = 42
psheet = Image.new("RGB", (4 * TW_P + 5 * GAP, 3 * (TW_P + TOP_P) + GAP), (20, 20, 20))
dp = ImageDraw.Draw(psheet)
place_cols = [
    ("A", "rough", "aw", "up0125_r1p5"),
    ("B", "rough", "main", "main"),
    ("A", "film", "aw", "up0125_r1p5"),
    ("B", "film", "main", "main"),
]
for r_idx, man in enumerate(("sal", "vince", "donnie")):
    y = r_idx * (TW_P + TOP_P)
    for c_idx, (letter, tier, src, name) in enumerate(place_cols):
        im = Image.open(work_dir / f"a_close_{tier}_{src}/{name}.on.{man}.png").convert("RGB").resize((TW_P, TW_P), Image.LANCZOS)
        x = GAP + c_idx * (TW_P + GAP)
        dp.text((x, y + 8), f"{letter}  ({man}, {tier})", fill=(240, 240, 240), font=font(22))
        psheet.paste(im, (x, y + TOP_P))

psheet.save(out_dir / "sheet-a-places.png")
psheet.save(out_dir / "sheet-a-places.jpg", quality=90)

# ONE SHARED KEY for all item (a) sheets
(out_dir / "SHARED-KEY.txt").write_text(
    "ONE SHARED KEY for all M107(a) blind reviewer sheets (kept apart from the pictures):\n"
    "  - sheet-a-seat-heads.png / .jpg (exact 1:1 native 3566x2006 360x360 crops beside V1 copy)\n"
    "  - sheet-a-seat-full.jpg (1568 px scaled copy; full 1:1 PNG at out/work/m107/sheet-a-seat-full.png)\n"
    "  - sheet-a-places.png / .jpg (Sal, Vince, Donnie close stills 1280x1280 scaled to 360x360, rough & film)\n"
    "\n"
    "Head asset on all tiles: Call 194 / M105(b) candidate head from origin/agent/blender-look 9295e179\n"
    "  - film  sha256: 52f2aaa88b32673bdb1c86cfaabcb5d0c9d24e363b40d725353a0ab3db95414d\n"
    "  - rough sha256: 1279bc691191bc4f6aebd0d9c40ad97a3eb5ba6bb40654babd69ab3a1db2cbd9\n"
    "\n"
    "SHARED LETTER KEY (identical on every sheet-a-* file):\n"
    "  A = agent/world at upM = 0.125 m with the wide shadow pass (2048 map, shadow.radius = 1.5, nearM = 0.205, farM = 0.675)\n"
    "  B = main as it is (7336e1ae, wide light at bulb upM = 0.00 m, no wide shadow pass)\n"
    "  V1 = copy of references/approved/VR Poker - R4 V1 - 2720x1530.png (from out/work/refs/V1.png) cut to 360x360 around Sal's head\n"
)

(out_dir / "metrics.json").write_text(json.dumps({"c_seat_0125": c_metrics, "a_seat_m105": a_metrics}, indent=2) + "\n")
print("M107(c) seat metrics:", json.dumps(c_metrics, indent=2))
print("M107(a) seat metrics:", json.dumps(a_metrics, indent=2))
print("Saved files:", [p.name for p in sorted(out_dir.iterdir())])
