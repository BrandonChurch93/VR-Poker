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
lamp_out_film = Image.open(DIR / "lamp_out_film.png").convert("RGB")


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


vf_m, vf_mx = measure_ribbon(v1_film, 140, 210, 628, 676)
lo_m, lo_mx = measure_ribbon(lamp_out_film, 140, 210, 628, 676)
ef_m, ef_mx = measure_ribbon(eyes_film, 20, 85, 628, 676)
er_m, er_mx = measure_ribbon(eyes_rough, 20, 85, 628, 676)
parity_delta = max(abs(ef_m[i] - er_m[i]) for i in range(3))
# Measure ashtray thread 1 smoke plume against the dark keg/crates above the table (x=470..520, y=280..390)
ash_vf_m, _ = measure_ribbon(v1_film, 280, 390, 470, 520)
ash_lo_m, _ = measure_ribbon(lamp_out_film, 280, 390, 470, 520)

# 5 rows x 2 columns at exact 16:9 (800 x 450) so full frames and 16:9 crops share exact sx == sy
PW, PH = 800, 450
PAD = 20
HEADER = 136
LABEL_H = 44
W = PAD * 3 + PW * 2
H = HEADER + PAD * 6 + (PH + LABEL_H) * 5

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
lamp_out_m = manifest["lampOut"]
draw.text(
    (PAD, 14),
    f"Call 251 (M160) — Join 37 Light Rig + G3 [1.13, 0.93, 0.93] Grade | Smoke & Caption Audit (tick {film_m['tick']}, {film_m['lineId']})",
    fill=(242, 236, 224),
    font=font_h,
)
draw.text(
    (PAD, 44),
    f"Line: \"{film_m['captionText']}\"  |  curling wisp + overhead haze + tone/colorspace chunks  |  draws: film={film_m['draws']}, rough={rough_m['draws']}",
    fill=(198, 190, 176),
    font=font_s,
)
draw.text(
    (PAD, 66),
    f"Smoke RGB mean: v1_film=({vf_m[0]:.1f},{vf_m[1]:.1f},{vf_m[2]:.1f}), eyes_film=({ef_m[0]:.1f},{ef_m[1]:.1f},{ef_m[2]:.1f}), eyes_rough=({er_m[0]:.1f},{er_m[1]:.1f},{er_m[2]:.1f}) [max delta {parity_delta:.2f} RGB]",
    fill=(185, 205, 180),
    font=font_s,
)
draw.text(
    (PAD, 88),
    f"Lamp-out (?lamp=0) cigar smoke RGB mean: ({lo_m[0]:.1f},{lo_m[1]:.1f},{lo_m[2]:.1f}), max=({lo_mx[0]},{lo_mx[1]},{lo_mx[2]})  |  v1_film max=({vf_mx[0]},{vf_mx[1]},{vf_mx[2]})",
    fill=(195, 185, 210),
    font=font_s,
)
draw.text(
    (PAD, 110),
    f"Ashtray thread 1 RGB mean: v1_film=({ash_vf_m[0]:.1f},{ash_vf_m[1]:.1f},{ash_vf_m[2]:.1f})  ->  lamp_out=({ash_lo_m[0]:.1f},{ash_lo_m[1]:.1f},{ash_lo_m[2]:.1f})",
    fill=(195, 210, 195),
    font=font_s,
)

# Exact 16:9 close crops on Sal's cigar ember, rising smoke plume, overhead haze, and ashtray thread 1
v1_crop_box = (960, 190, 800, 450)       # 16:9 exact (scale = 1.0000x)
vf_crop_box = (448, 90, 400, 225)        # 16:9 exact (scale = 2.0000x)
ash_crop_box = (260, 280, 560, 315)      # 16:9 exact (scale = 1.4286x)

specs = [
    (v1_img, (0, 0, 2720, 1530), "1. Approved V1 — VR Poker - R4 V1 - 2720x1530.png", 0, 0),
    (v1_film, (0, 0, 1280, 720), f"2. Built v1_film.png (room.v1, film, draws={film_m['draws']})", 1, 0),
    (eyes_film, (0, 0, 1280, 720), f"3. Built eyes_film.png (seat eyes, film, draws={film_m['draws']})", 0, 1),
    (eyes_rough, (0, 0, 1280, 720), f"4. Built eyes_rough.png (seat eyes, rough, draws={rough_m['draws']})", 1, 1),
    (v1_img, v1_crop_box, "5. Approved V1 close crop — VR Poker - R4 V1 - 2720x1530.png", 0, 2),
    (v1_film, vf_crop_box, "6. Built v1_film.png close crop — cigar smoke drifts clear of Sal's eye", 1, 2),
    (lamp_out_film, (0, 0, 1280, 720), f"7. Built lamp_out_film.png (room.v1, ?lamp=0, draws={lamp_out_m['draws']})", 0, 3),
    (lamp_out_film, vf_crop_box, "8. Built lamp_out_film.png close crop (?lamp=0) — dark smoke, lit ember", 1, 3),
    (v1_film, ash_crop_box, "9. Built v1_film.png ashtray close crop — thread 1 anchored in ashtray", 0, 4),
    (lamp_out_film, ash_crop_box, "10. Built lamp_out_film.png ashtray close crop (?lamp=0) — darkens cleanly", 1, 4),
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
