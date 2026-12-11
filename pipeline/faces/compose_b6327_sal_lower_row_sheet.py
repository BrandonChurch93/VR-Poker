#!/usr/bin/env python3
"""B6327 blind comparison sheet composer (Copy | A | B, 6 rows, shuffled by lot).
Refuses any file under references/approved/ (requires a copy in /dev/shm or /tmp).
Rows: film close (primary), film close (swapped), rough close (normal), rough close (same_twice),
film seat (normal), rough seat (normal). Plain stills only; zero weight/lot info on the sheet.
"""
import hashlib, json, os, random, sys
from PIL import Image, ImageDraw, ImageFont

if len(sys.argv) != 5:
    sys.exit("Usage: compose_b6327_sal_lower_row_sheet.py <print.json> <f1_copy.png> <out_sheet.png> <out_key.json>")

PRINT_JSON, F1_COPY, OUT_PNG, OUT_KEY = sys.argv[1:5]
if "/references/approved/" in os.path.realpath(F1_COPY) + "/":
    sys.exit("STOPPED: approved file path given directly; pass a copy in /dev/shm or /tmp")

data = json.load(open(PRINT_JSON))
CROP = {"close": ((340, 380, 740, 600), 1), "seat": ((490, 485, 590, 540), 4)}
CW, CH = 400, 220

def get_cell(page_key, view, weight):
    for c in data["pages"][page_key]["cells"]:
        if c["view"] == view and abs(float(c["weight"]) - float(weight)) < 1e-6:
            im = Image.open(c["plain"]).convert("RGB")
            (x0, y0, x1, y1), z = CROP[view]
            im = im.crop((x0, y0, x1, y1))
            if z != 1:
                im = im.resize((im.width * z, im.height * z), Image.NEAREST)
            assert im.size == (CW, CH), f"unexpected size {im.size}"
            return im
    raise KeyError(f"missing cell {page_key} {view} {weight}")

# Copy of R4 F1 laughing mouth (crop 1630,470,1900,600 -> 270x130, scaled to 400x193 Lanczos, centered on 400x220)
ap_raw = Image.open(F1_COPY).convert("RGB").crop((1630, 470, 1900, 600))
ap_scaled = ap_raw.resize((CW, round(130 * CW / 270)), Image.LANCZOS)
ap_tile = Image.new("RGB", (CW, CH), (24, 24, 24))
ap_tile.paste(ap_scaled, (0, (CH - ap_scaled.height) // 2))

rng = random.Random(6327)
flip_primary = rng.choice([False, True])
specs = [
    ("film_tip", "close", "primary", "w075" if flip_primary else "w05", "w05" if flip_primary else "w075"),
    ("film_tip", "close", "swapped", "w05" if flip_primary else "w075", "w075" if flip_primary else "w05"),
    ("rough_tip", "close", "normal", *rng.choice([("w05", "w075"), ("w075", "w05")])),
    ("rough_tip", "close", "same_twice", "w05", "w05"),
    ("film_tip", "seat", "normal", *rng.choice([("w05", "w075"), ("w075", "w05")])),
    ("rough_tip", "seat", "normal", *rng.choice([("w05", "w075"), ("w075", "w05")])),
]
rng.shuffle(specs)

GAP, LAB, TOP = 16, 26, 92
W = GAP + 3 * (CW + GAP)
H = TOP + len(specs) * (LAB + CH + GAP) + 8
sheet = Image.new("RGB", (W, H), (22, 22, 22))
draw = ImageDraw.Draw(sheet)
try:
    font_h = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 18)
    font_s = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 14)
except Exception:
    font_h = font_s = ImageFont.load_default()

draw.text((GAP, 10), "Sal laugh lower teeth - blind comparison (Copy | A | B)", fill=(245, 245, 245), font=font_h)
draw.text((GAP, 38), "Q1: For each row, which side (A, B, or same) matches the approved Copy's lower-teeth band height and look better?", fill=(220, 220, 220), font=font_s)
draw.text((GAP, 60), "Q2: Note any missing, too-tall, broken, or distracting lower-teeth band on A or B.", fill=(220, 220, 220), font=font_s)

w_val = {"w05": 0.5, "w075": 0.75}
key_rows = []
y = TOP
for idx, (pk, view, kind, sideA, sideB) in enumerate(specs, start=1):
    imA = get_cell(pk, view, w_val[sideA])
    imB = get_cell(pk, view, w_val[sideB])
    for col_i, (lbl, tile) in enumerate([(f"Row {idx} - Copy", ap_tile), (f"Row {idx} - A", imA), (f"Row {idx} - B", imB)]):
        x = GAP + col_i * (CW + GAP)
        draw.text((x, y + 4), lbl, fill=(210, 210, 210), font=font_s)
        sheet.paste(tile, (x, y + LAB))
    key_rows.append({"row": idx, "tier": pk.replace("_tip", ""), "view": view, "kind": kind, "A": sideA, "B": sideB})
    y += LAB + CH + GAP

sheet.save(OUT_PNG)
raw = open(OUT_PNG, "rb").read()
h = hashlib.sha256(raw).hexdigest()
scaling = f"{W} x {H} px (3 columns of {CW}x{CH} px, {len(specs)} rows; close 1:1 no downscale, seat 4x nearest)"
key = {"width": W, "height": H, "bytes": len(raw), "sha256": h, "scaling": scaling, "rows": key_rows}
open(OUT_KEY, "w").write(json.dumps(key, indent=2) + "\n")
print(f"WROTE {OUT_PNG}: {len(raw)} bytes, {W}x{H}, sha256={h}")
