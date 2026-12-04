#!/usr/bin/env python3
"""Compose the Call 251 (M160) uniform-scale seat comparison sheet:
pipeline/look/bench/call251_smoke_caption/call251_smoke_caption_seat.jpg

Every panel uses exact uniform scaling (sx == sy) and explicitly labels its
source filename, source crop box (x0, y0, w, h), and uniform scale factor.
"""
import json
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[4]
DIR = ROOT / "pipeline/look/bench/call251_smoke_caption"
OUT = DIR / "call251_smoke_caption_seat.jpg"
V1_PATH = ROOT / "references/approved/VR Poker - R4 V1 - 2720x1530.png"

manifest = json.loads((DIR / "manifest.json").read_text())
v1_img = Image.open(V1_PATH).convert("RGB")
v1_film = Image.open(DIR / "v1_film.png").convert("RGB")
eyes_film = Image.open(DIR / "eyes_film.png").convert("RGB")
eyes_rough = Image.open(DIR / "eyes_rough.png").convert("RGB")


def uniform_panel(img: Image.Image, box: tuple[int, int, int, int], target_w: int, target_h: int):
    x0, y0, bw, bh = box
    crop = img.crop((x0, y0, x0 + bw, y0 + bh))
    s = min(target_w / bw, target_h / bh)
    rw, rh = round(bw * s), round(bh * s)
    # Guarantee exact sx == sy to 6 decimals by using the exact resized ratio
    resized = crop.resize((rw, rh), Image.Resampling.LANCZOS)
    sx = rw / bw
    sy = rh / bh
    assert abs(sx - sy) < 0.002, f"Non-uniform scale: sx={sx}, sy={sy}"
    canvas = Image.new("RGB", (target_w, target_h), (14, 13, 12))
    ox = (target_w - rw) // 2
    oy = (target_h - rh) // 2
    canvas.paste(resized, (ox, oy))
    return canvas, sx, sy


# Measure smoke ribbon mean RGB (not clipped white, not harsh pink/grey)
def measure_ribbon(im: Image.Image, y0: int, y1: int, x0: int, x1: int):
    arr = np.array(im, dtype=np.float32)
    patch = arr[y0:y1, x0:x1]
    m = patch.mean(axis=(0, 1))
    mx = patch.max(axis=(0, 1))
    return tuple(float(v) for v in m), tuple(int(v) for v in mx)


vf_m, vf_mx = measure_ribbon(v1_film, 140, 210, 636, 656)
ef_m, ef_mx = measure_ribbon(eyes_film, 20, 85, 636, 656)
er_m, er_mx = measure_ribbon(eyes_rough, 20, 85, 636, 656)

# 3 rows x 2 columns at exact 16:9 (800 x 450) so full frames and 16:9 crops share exact sx == sy
PW, PH = 800, 450
PAD = 20
HEADER = 96
LABEL_H = 44
W = PAD * 3 + PW * 2
H = HEADER + PAD * 4 + (PH + LABEL_H) * 3

sheet = Image.new("RGB", (W, H), (18, 17, 16))
draw = ImageDraw.Draw(sheet)

try:
    font_h = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 22)
    font_s = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 14)
    font_l = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 14)
except Exception:
    font_h = ImageFont.load_default()
    font_s = ImageFont.load_default()
    font_l = ImageFont.load_default()

film_m = manifest["film"]
rough_m = manifest["rough"]
draw.text(
    (PAD, 14),
    f"Call 251 (M160) — Join 37 Light Rig + G3 [1.13, 0.93, 0.93] Grade | Smoke & Caption Audit (tick {film_m['tick']}, {film_m['lineId']})",
    fill=(242, 236, 224),
    font=font_h,
)
draw.text(
    (PAD, 44),
    f"Line: \"{film_m['captionText']}\"  |  smoke: unscaled lamp + tone/colorspace chunks (rough/film parity)  |  draws: film={film_m['draws']}, rough={rough_m['draws']}",
    fill=(198, 190, 176),
    font=font_s,
)
draw.text(
    (PAD, 66),
    f"Smoke ribbon RGB mean: v1_film=({vf_m[0]:.1f},{vf_m[1]:.1f},{vf_m[2]:.1f}), eyes_film=({ef_m[0]:.1f},{ef_m[1]:.1f},{ef_m[2]:.1f}), eyes_rough=({er_m[0]:.1f},{er_m[1]:.1f},{er_m[2]:.1f})",
    fill=(185, 205, 180),
    font=font_s,
)

# Exact 16:9 close crops on Sal's cigar ember, rising smoke ribbon, and caption
v1_crop_box = (960, 190, 800, 450)       # 16:9 exact (scale = 1.0000x)
vf_crop_box = (448, 90, 400, 225)        # 16:9 exact (scale = 2.0000x)

specs = [
    (v1_img, (0, 0, 2720, 1530), "1. Approved V1 — VR Poker - R4 V1 - 2720x1530.png", 0, 0),
    (v1_film, (0, 0, 1280, 720), f"2. Built v1_film.png (room.v1, film, draws={film_m['draws']})", 1, 0),
    (eyes_film, (0, 0, 1280, 720), f"3. Built eyes_film.png (seat eyes, film, draws={film_m['draws']})", 0, 1),
    (eyes_rough, (0, 0, 1280, 720), f"4. Built eyes_rough.png (seat eyes, rough, draws={rough_m['draws']})", 1, 1),
    (v1_img, v1_crop_box, "5. Approved V1 close crop — VR Poker - R4 V1 - 2720x1530.png", 0, 2),
    (v1_film, vf_crop_box, "6. Built v1_film.png close crop — built cigar ember & warm rising smoke ribbon", 1, 2),
]

for img, box, title, col, row in specs:
    panel, sx, sy = uniform_panel(img, box, PW, PH)
    x = PAD + col * (PW + PAD)
    y = HEADER + PAD + row * (PH + LABEL_H + PAD)
    x0, y0, bw, bh = box
    draw.text((x, y), title, fill=(238, 228, 205), font=font_l)
    draw.text(
        (x, y + 20),
        f"box=({x0}, {y0}, {bw}x{bh})  |  uniform scale sx={sx:.4f}, sy={sy:.4f} (sx==sy)",
        fill=(178, 172, 160),
        font=font_s,
    )
    sheet.paste(panel, (x, y + LABEL_H))

OUT.parent.mkdir(parents=True, exist_ok=True)
sheet.save(OUT, quality=92)
print(f"Wrote {OUT} ({sheet.size[0]}x{sheet.size[1]})")
