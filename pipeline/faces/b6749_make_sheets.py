#!/usr/bin/env python3
"""B6749 (6): Build blind-ready 1x (drawn size) and 4x (eye-band) comparison sheets by lot (before vs guard)."""
import hashlib
import random
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

REPO = Path("/dev/shm/b6327_repo")
B6565 = Path("/dev/shm/b6565_exact_judge_draw")
S6749 = REPO / "pipeline/faces/b6749_stills"
OUT_1X = REPO / "pipeline/faces/b6749_sheet_1x.png"
OUT_4X = REPO / "pipeline/faces/b6749_sheet_4x.png"
KEY_MD = REPO / "pipeline/faces/b6749_sheet_key.md"

# Same 9 rows as 59ff41d48 (3 men at rest x 2 tiers, Vince at cards x 2 tiers, 1 null row same picture twice)
PAIRS = [
    ("Sal rest film",    S6749 / "sal_film_rest_before.png",                      S6749 / "sal_film_rest_guard.png",       (76, 124, 316, 180)),
    ("Sal rest rough",   S6749 / "sal_rough_rest_before.png",                     S6749 / "sal_rough_rest_guard.png",      (76, 123, 316, 179)),
    ("Vince rest film",  B6565 / "vince_film_rest.png",                           S6749 / "vince_film_guard.png",          (94, 134, 334, 190)),
    ("Vince rest rough", B6565 / "vince_rough_rest.png",                          S6749 / "vince_rough_guard.png",         (96, 134, 336, 190)),
    ("Donnie rest film", REPO / "pipeline/faces/b6713_stills/donnie_film_nf0.png",  S6749 / "donnie_film_nf0_guard.png",   (118, 152, 358, 208)),
    ("Donnie rest rough",REPO / "pipeline/faces/b6713_stills/donnie_rough_nf0.png", S6749 / "donnie_rough_nf0_guard.png",  (118, 154, 358, 210)),
    ("Vince cards film", S6749 / "vince_film_cards_before.png",                   S6749 / "vince_film_cards_guard.png",    (96, 136, 336, 192)),
    ("Vince cards rough",S6749 / "vince_rough_cards_before.png",                  S6749 / "vince_rough_cards_guard.png",   (96, 136, 336, 192)),
    ("Same picture twice (null)", S6749 / "vince_film_guard.png",                 S6749 / "vince_film_guard.png",          (94, 134, 334, 190)),
]

def sha12(p: Path) -> str:
    return hashlib.sha256(p.read_bytes()).hexdigest()[:12]

def load_font(size: int):
    for fp in [
        "/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    ]:
        if Path(fp).exists():
            return ImageFont.truetype(fp, size)
    return ImageFont.load_default()

SEED = 6749
rng = random.Random(SEED)
order = list(PAIRS)
rng.shuffle(order)

rows = []
for idx, (desc, p_before, p_guard, box) in enumerate(order, 1):
    flip = rng.choice([False, True])
    if desc.startswith("Same picture"):
        left_tag, right_tag = "same", "same"
        p_a, p_b = p_before, p_guard
    elif not flip:
        left_tag, right_tag = "before", "guard"
        p_a, p_b = p_before, p_guard
    else:
        left_tag, right_tag = "guard", "before"
        p_a, p_b = p_guard, p_before
    rows.append((f"R{idx}", desc, p_a, p_b, left_tag, right_tag, box))

font_hdr = load_font(22)
font_lbl = load_font(18)

# --- 1x Sheet (drawn size) ---
COL_W = 480
GAP = 24
LEFT_GUTTER = 68
TOP_HDR = 84
ROW_PAD = 18
row_heights = [max(Image.open(r[2]).height, Image.open(r[3]).height) + ROW_PAD for r in rows]
W1 = LEFT_GUTTER + COL_W * 2 + GAP + 24
H1 = TOP_HDR + sum(row_heights) + 20

img1 = Image.new("RGB", (W1, H1), (22, 24, 28))
d1 = ImageDraw.Draw(img1)
d1.text((LEFT_GUTTER, 14), "B6749 (6) Comparison Sheet — Drawn Size (1x) — Coded by Lot", fill=(235, 238, 242), font=font_hdr)
d1.text((LEFT_GUTTER + COL_W // 2 - 8, 52), "A", fill=(210, 215, 220), font=font_lbl)
d1.text((LEFT_GUTTER + COL_W + GAP + COL_W // 2 - 8, 52), "B", fill=(210, 215, 220), font=font_lbl)

y = TOP_HDR
for (code, desc, p_a, p_b, _, _, _), rh in zip(rows, row_heights):
    ia = Image.open(p_a).convert("RGB")
    ib = Image.open(p_b).convert("RGB")
    xa = LEFT_GUTTER + (COL_W - ia.width) // 2
    xb = LEFT_GUTTER + COL_W + GAP + (COL_W - ib.width) // 2
    img1.paste(ia, (xa, y))
    img1.paste(ib, (xb, y))
    d1.text((16, y + ia.height // 2 - 10), code, fill=(235, 238, 242), font=font_lbl)
    y += rh
img1.save(OUT_1X)

# --- 4x Sheet (eye band at 4x nearest-neighbor) ---
CROP_W, CROP_H = 240, 56
Z = 4
PANEL_W, PANEL_H = CROP_W * Z, CROP_H * Z
W4 = LEFT_GUTTER + PANEL_W * 2 + GAP + 24
H4 = TOP_HDR + len(rows) * (PANEL_H + ROW_PAD) + 20

img4 = Image.new("RGB", (W4, H4), (22, 24, 28))
d4 = ImageDraw.Draw(img4)
d4.text((LEFT_GUTTER, 14), "B6749 (6) Comparison Sheet — Eye Band at 4x (Nearest-Neighbor) — Coded by Lot", fill=(235, 238, 242), font=font_hdr)
d4.text((LEFT_GUTTER + PANEL_W // 2 - 8, 52), "A", fill=(210, 215, 220), font=font_lbl)
d4.text((LEFT_GUTTER + PANEL_W + GAP + PANEL_W // 2 - 8, 52), "B", fill=(210, 215, 220), font=font_lbl)

y = TOP_HDR
for code, desc, p_a, p_b, _, _, box in rows:
    ca = Image.open(p_a).convert("RGB").crop(box).resize((PANEL_W, PANEL_H), Image.NEAREST)
    cb = Image.open(p_b).convert("RGB").crop(box).resize((PANEL_W, PANEL_H), Image.NEAREST)
    img4.paste(ca, (LEFT_GUTTER, y))
    img4.paste(cb, (LEFT_GUTTER + PANEL_W + GAP, y))
    d4.text((16, y + PANEL_H // 2 - 10), code, fill=(235, 238, 242), font=font_lbl)
    y += PANEL_H + ROW_PAD
img4.save(OUT_4X)

# --- Sealed Key ---
s1x = hashlib.sha256(OUT_1X.read_bytes()).hexdigest()
s4x = hashlib.sha256(OUT_4X.read_bytes()).hexdigest()
lines = [
    "# B6749 (6) Comparison Sheet Sealed Key — Before vs Guard (Held; No Blind Read Run)",
    "",
    f"- Lot seed: `{SEED}` (`random.Random({SEED})`)",
    f"- `pipeline/faces/b6749_sheet_1x.png` sha256: `{s1x}` (`{W1}x{H1}`)",
    f"- `pipeline/faces/b6749_sheet_4x.png` sha256: `{s4x}` (`{W4}x{H4}`)",
    "- Line for every commit: `tests/faces.shapes-left-out`",
    "",
    "| Row | Subject | Side A (sha256) | Side B (sha256) | Eye-band crop `(x0,y0,x1,y1)` |",
    "|---|---|---|---|---|",
]
for code, desc, p_a, p_b, ta, tb, box in rows:
    lines.append(f"| {code} | {desc} | `{ta}` (`{p_a.name}`, `{sha12(p_a)}`) | `{tb}` (`{p_b.name}`, `{sha12(p_b)}`) | `{box}` |")
KEY_MD.write_text("\n".join(lines) + "\n")
print(f"Wrote {OUT_1X} ({W1}x{H1}, {s1x[:12]})")
print(f"Wrote {OUT_4X} ({W4}x{H4}, {s4x[:12]})")
print(f"Wrote {KEY_MD}")
