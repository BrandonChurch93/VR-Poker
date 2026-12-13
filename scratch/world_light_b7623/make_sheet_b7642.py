# Makes the B7642 Working Look JPG (no browser, no Vite):
# over_base (left) and over_changed (right), cropped to Donnie's two hands at 1:1 drawn size.
from PIL import Image, ImageDraw, ImageFont
import os

ob = Image.open("/dev/shm/b7623_out/over_base.png").convert("RGB")
oc = Image.open("/dev/shm/b7623_out/over_changed.png").convert("RGB")

# Crop tightly around Donnie's two hands (diff bbox: R [877,234,1734,1156], L [1866,214,2719,740])
# at exact 1:1 drawn pixels.
CROP = (850, 180, 2720, 1180)  # 1870 x 1000
cw, ch = CROP[2] - CROP[0], CROP[3] - CROP[1]
GAP = 16
HEADER = 76
W = cw * 2 + GAP
H = ch + HEADER

sheet = Image.new("RGB", (W, H), (18, 18, 22))
sheet.paste(ob.crop(CROP), (0, HEADER))
sheet.paste(oc.crop(CROP), (cw + GAP, HEADER))

draw = ImageDraw.Draw(sheet)
try:
    font_big = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 28)
    font_sm = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 20)
except Exception:
    font_big = ImageFont.load_default()
    font_sm = ImageFont.load_default()

draw.text((20, 10), "over_base (as-is, 07307998 lights.ts) — tick 38,936, rough 1:1 crop [850,180,2720,1180]", fill=(245, 245, 245), font=font_big)
draw.text((20, 44), "R (148.89, 81.47, 53.80) | L (239.14, 154.33, 124.82) | L/R lin (2.884, 3.997, 5.882) | Non-07307998 Sal/Vince heads; Donnie hands only", fill=(205, 210, 220), font=font_sm)

rx = cw + GAP + 20
draw.text((rx, 10), "over_changed (l.1641-1653 served by route) — tick 38,936, rough 1:1 crop [850,180,2720,1180]", fill=(245, 245, 245), font=font_big)
draw.text((rx, 44), "R (151.44, 83.26, 55.09) | L (189.84, 124.19, 94.32) | L/R lin (1.700, 2.577, 3.544) | 0 px diff outside Donnie's two hands", fill=(205, 210, 220), font=font_sm)

out_path = "scratch/world_light_b7623/b7642_donnie_over_pair.jpg"
sheet.save(out_path, "JPEG", quality=85, optimize=True)
sz = os.path.getsize(out_path)
print(f"WROTE {out_path} size={sz} bytes ({sz/1024:.1f} KB) dims={sheet.size}")
assert sz < 1024 * 1024, f"Too large: {sz}"
