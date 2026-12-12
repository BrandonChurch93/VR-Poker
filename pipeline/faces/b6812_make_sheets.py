#!/usr/bin/env python3
"""B6812 (3): Blind comparison sheets for Donnie (rest + f1216, both tiers + null),
with a copy of Donnie's approved face (from /tmp/b6812_copy/F3_copy.png) at the left of each row.
Sides and row order by lot (seed 6812). Sealed key kept out of repo in /tmp/b6812_sheet_key.md."""

import hashlib
import random
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

SEED = 6812
rng = random.Random(SEED)

REPO = Path("/dev/shm/b6327_repo")
COPY_PATH = Path("/tmp/b6812_copy/F3_copy.png")
B6713 = Path("/dev/shm/b6713_six_stills")
B6749 = REPO / "pipeline/faces/b6749_stills"
B6812 = Path("/tmp/b6812_donnie_f1216")

OUT_1X = REPO / "pipeline/faces/b6812_sheet_1x.png"
OUT_4X = REPO / "pipeline/faces/b6812_sheet_4x.png"
KEY_MD = Path("/tmp/b6812_sheet_key.md")

def sha12(p: Path) -> str:
    return hashlib.sha256(p.read_bytes()).hexdigest()[:12]

# Copy crops on F3_copy.png (rest eye centers VL=(520,361), VR=(674,360), mid=(597,360.5), IPD=154)
COPY_BOX_1X = (359, 180, 835, 537)   # 476x357
COPY_BOX_4X = (477, 332, 717, 388)   # 240x56

# 5 pairs: (desc, before_path, guard_path, box_4x, is_null)
raw_pairs = [
    ("Donnie rest film",   B6713 / "donnie_film_nf0.png",      B6749 / "donnie_film_nf0_guard.png",  (118, 152, 358, 208), False),
    ("Donnie rest rough",  B6713 / "donnie_rough_nf0.png",     B6749 / "donnie_rough_nf0_guard.png", (118, 156, 358, 212), False),
    ("Donnie f1216 film",  B6812 / "donnie_film_f1216_before.png",  B6812 / "donnie_film_f1216_guard.png",  (109, 139, 349, 195), False),
    ("Donnie f1216 rough", B6812 / "donnie_rough_f1216_before.png", B6812 / "donnie_rough_f1216_guard.png", (109, 139, 349, 195), False),
    ("Same picture twice (null)", B6749 / "donnie_film_nf0_guard.png", B6749 / "donnie_film_nf0_guard.png", (118, 152, 358, 208), True),
]

order = list(range(len(raw_pairs)))
rng.shuffle(order)

rows = []
for idx, i in enumerate(order, 1):
    desc, p_bef, p_grd, box4, is_null = raw_pairs[i]
    flip = rng.choice([False, True])
    if is_null:
        p_a, p_b, ta, tb = p_bef, p_grd, "same", "same"
    elif flip:
        p_a, p_b, ta, tb = p_grd, p_bef, "guard", "before"
    else:
        p_a, p_b, ta, tb = p_bef, p_grd, "before", "guard"
    rows.append((f"R{idx}", desc, p_a, p_b, ta, tb, box4))

try:
    font_hdr = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 20)
    font_lbl = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 18)
except Exception:
    font_hdr = font_lbl = ImageFont.load_default()

copy_img = Image.open(COPY_PATH).convert("RGB")
copy_1x = copy_img.crop(COPY_BOX_1X)
copy_4x = copy_img.crop(COPY_BOX_4X).resize((240 * 4, 56 * 4), Image.NEAREST)

# --- Sheet 1: Drawn size (1x, 476x357 per panel, 3 columns: Copy | A | B) ---
LEFT_GUTTER = 72
GAP = 18
ROW_PAD = 16
TOP_HDR = 84
PW1, PH1 = 476, 357
W1 = LEFT_GUTTER + PW1 * 3 + GAP * 2 + 24
H1 = TOP_HDR + len(rows) * (PH1 + ROW_PAD) + 20
img1 = Image.new("RGB", (W1, H1), (24, 24, 26))
d1 = ImageDraw.Draw(img1)
d1.text((LEFT_GUTTER, 14), "Drawn size (1x) — Which side (A or B) stands nearer the Copy at the eyes, or neither?", fill=(235, 238, 242), font=font_hdr)
d1.text((LEFT_GUTTER + PW1 // 2 - 26, 50), "Copy", fill=(210, 215, 220), font=font_lbl)
d1.text((LEFT_GUTTER + PW1 + GAP + PW1 // 2 - 8, 50), "A", fill=(210, 215, 220), font=font_lbl)
d1.text((LEFT_GUTTER + (PW1 + GAP) * 2 + PW1 // 2 - 8, 50), "B", fill=(210, 215, 220), font=font_lbl)

y = TOP_HDR
for code, _, p_a, p_b, _, _, _ in rows:
    im_a = Image.open(p_a).convert("RGB")
    im_b = Image.open(p_b).convert("RGB")
    img1.paste(copy_1x, (LEFT_GUTTER, y))
    img1.paste(im_a, (LEFT_GUTTER + PW1 + GAP, y))
    img1.paste(im_b, (LEFT_GUTTER + (PW1 + GAP) * 2, y))
    d1.text((16, y + PH1 // 2 - 10), code, fill=(235, 238, 242), font=font_lbl)
    y += PH1 + ROW_PAD
img1.save(OUT_1X)

# --- Sheet 2: Eye band at 4x (NEAREST, 960x224 per panel, 3 columns: Copy | A | B) ---
PW4, PH4 = 240 * 4, 56 * 4
W4 = LEFT_GUTTER + PW4 * 3 + GAP * 2 + 24
H4 = TOP_HDR + len(rows) * (PH4 + ROW_PAD) + 20
img4 = Image.new("RGB", (W4, H4), (24, 24, 26))
d4 = ImageDraw.Draw(img4)
d4.text((LEFT_GUTTER, 14), "Eye band at 4x (nearest) — Which side (A or B) stands nearer the Copy at the eyes, or neither?", fill=(235, 238, 242), font=font_hdr)
d4.text((LEFT_GUTTER + PW4 // 2 - 26, 50), "Copy", fill=(210, 215, 220), font=font_lbl)
d4.text((LEFT_GUTTER + PW4 + GAP + PW4 // 2 - 8, 50), "A", fill=(210, 215, 220), font=font_lbl)
d4.text((LEFT_GUTTER + (PW4 + GAP) * 2 + PW4 // 2 - 8, 50), "B", fill=(210, 215, 220), font=font_lbl)

y = TOP_HDR
for code, _, p_a, p_b, _, _, box4 in rows:
    ca = Image.open(p_a).convert("RGB").crop(box4).resize((PW4, PH4), Image.NEAREST)
    cb = Image.open(p_b).convert("RGB").crop(box4).resize((PW4, PH4), Image.NEAREST)
    img4.paste(copy_4x, (LEFT_GUTTER, y))
    img4.paste(ca, (LEFT_GUTTER + PW4 + GAP, y))
    img4.paste(cb, (LEFT_GUTTER + (PW4 + GAP) * 2, y))
    d4.text((16, y + PH4 // 2 - 10), code, fill=(235, 238, 242), font=font_lbl)
    y += PH4 + ROW_PAD
img4.save(OUT_4X)

s1x = hashlib.sha256(OUT_1X.read_bytes()).hexdigest()
s4x = hashlib.sha256(OUT_4X.read_bytes()).hexdigest()
lines = [
    "# B6812 (3) Donnie Comparison Sheet Sealed Key (HELD OUT OF REPO)",
    "",
    f"- Lot seed: `{SEED}`",
    f"- `pipeline/faces/b6812_sheet_1x.png` sha256: `{s1x}` (`{W1}x{H1}`)",
    f"- `pipeline/faces/b6812_sheet_4x.png` sha256: `{s4x}` (`{W4}x{H4}`)",
    f"- Copy source (via `/tmp/b6812_copy/F3_copy.png`): sha256 `{hashlib.sha256(COPY_PATH.read_bytes()).hexdigest()}`",
    "",
    "| Row | Subject | Side A (sha256) | Side B (sha256) | Eye-band crop |",
    "|---|---|---|---|---|",
]
for code, desc, p_a, p_b, ta, tb, box4 in rows:
    lines.append(f"| {code} | {desc} | `{ta}` (`{p_a.name}`, `{sha12(p_a)}`) | `{tb}` (`{p_b.name}`, `{sha12(p_b)}`) | `{box4}` |")
KEY_MD.write_text("\n".join(lines) + "\n")
print(f"Wrote {OUT_1X} ({W1}x{H1}, {s1x[:12]})")
print(f"Wrote {OUT_4X} ({W4}x{H4}, {s4x[:12]})")
print(f"Wrote sealed key to {KEY_MD} (outside repo)")
