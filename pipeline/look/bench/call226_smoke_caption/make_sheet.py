#!/usr/bin/env python3
"""Compose the Call 226 pt 4 verification sheet:
pipeline/look/bench/call226_smoke_caption/call226_smoke_caption_seat.jpg
"""
import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[4]
OUT = ROOT / "pipeline/look/bench/call226_smoke_caption/call226_smoke_caption_seat.jpg"
WORK = ROOT / "out/work/call226_smoke_caption"

film_m = json.loads((WORK / "film/manifest.json").read_text())
rough_m = json.loads((WORK / "rough/manifest.json").read_text())

film_v1 = Image.open(WORK / "film/room_v1_film.png").convert("RGB")
rough_v1 = Image.open(WORK / "rough/room_v1_rough.png").convert("RGB")
film_eyes = Image.open(WORK / "film/seat_film.png").convert("RGB")

# Exact 16:9 close crop of Sal's face, glowing ember, smoke thread, and caption in film room.v1
w, h = film_v1.size
crop_w = int(w * 0.46)
crop_h = int(h * 0.46)
cx, cy = int(w * 0.48), int(h * 0.38)
x0 = max(0, min(w - crop_w, cx - crop_w // 2))
y0 = max(0, min(h - crop_h, cy - crop_h // 2))
film_crop = film_v1.crop((x0, y0, x0 + crop_w, y0 + crop_h)).resize((960, 540), Image.Resampling.LANCZOS)

# Layout: 2x2 grid of 960x540 panels + header & labels
PW, PH = 960, 540
PAD = 24
HEADER = 76
LABEL_H = 34
W = PAD * 3 + PW * 2
H = HEADER + PAD * 3 + (PH + LABEL_H) * 2

sheet = Image.new("RGB", (W, H), (18, 17, 16))
draw = ImageDraw.Draw(sheet)

try:
    font_h = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 24)
    font_s = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 17)
except Exception:
    font_h = ImageFont.load_default()
    font_s = ImageFont.load_default()

draw.text(
    (PAD, 16),
    f"Call 226 pt 4 — Built Cigar-Tip Smoke Start & Built Head Caption Box (tick {film_m['tick']}, {film_m['lineId']})",
    fill=(242, 236, 224),
    font=font_h,
)
draw.text(
    (PAD, 48),
    f"Line: \"{film_m['captionText']}\"  |  smoke thread 0 -> live built cigarTip (thread 1 ashtray kept)  |  headBox -> built Sal head",
    fill=(195, 188, 174),
    font=font_s,
)

panels = [
    (film_v1.resize((PW, PH), Image.Resampling.LANCZOS), f"1. film — room.v1 seat view (draws={film_m['draws']:.1f})", 0, 0),
    (rough_v1.resize((PW, PH), Image.Resampling.LANCZOS), f"2. rough — room.v1 seat view (draws={rough_m['draws']})", 1, 0),
    (film_crop, "3. film — close crop on Sal's built cigar ember, rising smoke ribbon & clear caption", 0, 1),
    (film_eyes.resize((PW, PH), Image.Resampling.LANCZOS), "4. film — live seat eyes view (still('eyes'))", 1, 1),
]

for img, label, col, row in panels:
    x = PAD + col * (PW + PAD)
    y = HEADER + PAD + row * (PH + LABEL_H + PAD)
    draw.text((x, y), label, fill=(235, 225, 200), font=font_s)
    sheet.paste(img, (x, y + LABEL_H))

OUT.parent.mkdir(parents=True, exist_ok=True)
sheet.save(OUT, quality=92)
print(f"Wrote {OUT} ({sheet.size[0]}x{sheet.size[1]})")
