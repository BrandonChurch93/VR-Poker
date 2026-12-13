#!/usr/bin/env python3
"""B7665 drawn-size sheet:
Top row: over_base (as-is, 2720x1530) beside over_way4 (Way 4 0.055/0.090, 2720x1530),
         each with 4x cuts of over_R [1080,300,1380,560] and over_L [2360,330,2600,450] underneath.
Bottom row: v1_base (as-is, 1280x720) beside v1_way4 (Way 4 0.055/0.090, 1280x720),
            each with 4x cuts of Donnie R and Donnie L hands underneath.
"""
from PIL import Image, ImageDraw, ImageFont

OUT = "/dev/shm/work_bfa3d3fa/scratch/world_light_b7623/b7665_way4_sheet.jpg"

over_base = Image.open("/dev/shm/b7623_out/over_base.png").convert("RGB")
over_new  = Image.open("/dev/shm/b7665_out/over_way4.png").convert("RGB")
v1_base   = Image.open("/dev/shm/b7623_out/v1_base.png").convert("RGB")
v1_new    = Image.open("/dev/shm/b7665_out/v1_way4.png").convert("RGB")

try:
    font_lg = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 40)
    font_md = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 30)
except Exception:
    font_lg = ImageFont.load_default()
    font_md = ImageFont.load_default()

PAD = 32
GAP = 32
HDR = 70
SUB = 48

# Over crops at 4x (NEAREST to preserve exact drawn pixels)
# over_R: [1080, 300, 1380, 560] -> 300x260 -> 4x = 1200x1040
# over_L: [2360, 330, 2600, 450] -> 240x120 -> 4x = 960x480 (pad vertical context to 240x200 [2360,290,2600,490] -> 960x800, draw box!)
def crop4x(im, box, highlight=None):
    x0, y0, x1, y1 = box
    c = im.crop((x0, y0, x1, y1)).resize(((x1 - x0) * 4, (y1 - y0) * 4), Image.NEAREST)
    if highlight:
        d = ImageDraw.Draw(c)
        hx0, hy0, hx1, hy1 = highlight
        d.rectangle([(hx0 - x0) * 4, (hy0 - y0) * 4, (hx1 - x0) * 4 - 1, (hy1 - y0) * 4 - 1], outline=(255, 230, 80), width=4)
    return c

over_R_box = (1080, 300, 1380, 560)
over_L_ctx = (2360, 290, 2600, 490)
over_L_box = (2360, 330, 2600, 450)

# v1 crops at 4x: R [820,425,930,505] (110x80 -> 440x320), L [900,465,1010,545] (110x80 -> 440x320)
v1_R_ctx = (820, 425, 930, 505)
v1_L_ctx = (900, 465, 1010, 545)

W = PAD + 2720 + GAP + 2720 + PAD  # 5536
over_crops_h = 1040 + SUB
v1_row_y = PAD + HDR + 1530 + 24 + SUB + 1040 + 64
H = v1_row_y + HDR + 720 + 24 + SUB + 320 + PAD

canvas = Image.new("RGB", (W, H), (18, 18, 22))
draw = ImageDraw.Draw(canvas)

# Top row: over_base (left) and over_way4 (right) at drawn size 2720x1530
col_x = [PAD, PAD + 2720 + GAP]
over_items = [
    ("OVER AS-IS (07307998, tick 38936, 2720x1530)  L/R=(2.88, 4.00, 5.88)", over_base,
     "over_R 4x [1080,300,1380,560]", "over_L 4x [2360,330,2600,450] (yellow box)"),
    ("OVER WAY 4 (bsUp=bsNearFelt, cap 0.055/0.090, 2720x1530)  L/R=(1.22, 1.76, 2.44)", over_new,
     "over_R 4x: RGB (168.9,95.5,63.9) R p10/50/90=168/169/170 (spread 2)",
     "over_L 4x: RGB (182.3,117.0,88.5) R p10/50/90=160/173/219 (spread 59)"),
]

for i, (title, im, r_lbl, l_lbl) in enumerate(over_items):
    x = col_x[i]
    draw.text((x, PAD + 10), title, fill=(240, 240, 245), font=font_lg)
    canvas.paste(im, (x, PAD + HDR))
    cy = PAD + HDR + 1530 + 24
    draw.text((x, cy), r_lbl, fill=(210, 220, 235), font=font_md)
    draw.text((x + 1200 + 32, cy), l_lbl, fill=(210, 220, 235), font=font_md)
    canvas.paste(crop4x(im, over_R_box), (x, cy + SUB))
    canvas.paste(crop4x(im, over_L_ctx, highlight=over_L_box), (x + 1200 + 32, cy + SUB))

# Bottom row: v1_base (left) and v1_way4 (right) at drawn size 1280x720
v1_items = [
    ("SEAT room.v1 AS-IS (07307998, tick 4416, 1280x720)", v1_base,
     "Donnie R 4x: YOUR box (145.65, 100.54, 75.26)", "Donnie L 4x: YOUR box (202.81, 125.36, 95.10)"),
    ("SEAT room.v1 WAY 4 (bsUp=bsNearFelt, cap 0.055/0.090, 1280x720) — Outcome C", v1_new,
     "Donnie R 4x: (148.31, 102.04, 76.41) [IN +-10]", "Donnie L 4x: (170.82, 104.43, 74.87) [OUT +-10]"),
]

for i, (title, im, r_lbl, l_lbl) in enumerate(v1_items):
    x = col_x[i]
    draw.text((x, v1_row_y + 10), title, fill=(240, 240, 245), font=font_lg)
    canvas.paste(im, (x, v1_row_y + HDR))
    cy = v1_row_y + HDR + 720 + 24
    draw.text((x, cy), r_lbl, fill=(210, 220, 235), font=font_md)
    draw.text((x + 860, cy), l_lbl, fill=(210, 220, 235), font=font_md)
    canvas.paste(crop4x(im, v1_R_ctx), (x, cy + SUB))
    canvas.paste(crop4x(im, v1_L_ctx), (x + 860, cy + SUB))

canvas.save(OUT, "JPEG", quality=88, optimize=True)
print(f"SAVED {OUT} size={canvas.size}")
