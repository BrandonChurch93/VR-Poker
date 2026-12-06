#!/usr/bin/env python3
# Lays the proof's stills out: film above, rough below; the front at 6 times and the seat at 3 times; rest, smile and
# the laugh's peak; beside a COPY of the man's approved laughing face. Reads stills drawn by proof.mjs.
#   python3 pipeline/mouth/proof_sheet.py --man sal --stills /tmp/mouth-proof/sal --sheet /tmp/ref/F1.png \
#       --sheet-crop 1680,470,1920,600 --out /tmp/mouth-proof/sal_sheet.jpg --title "..."
import argparse
from PIL import Image, ImageDraw, ImageFont

ap = argparse.ArgumentParser()
ap.add_argument("--man", required=True); ap.add_argument("--stills", required=True); ap.add_argument("--sheet", required=True)
ap.add_argument("--sheet-crop", required=True); ap.add_argument("--out", required=True); ap.add_argument("--title", default="")
ap.add_argument("--front", default="540,640,420,300"); ap.add_argument("--seat", default="540,640,210,150")
ap.add_argument("--seat6", default="540,620,480,400"); ap.add_argument("--seat1", default="540,620,160,134")
ap.add_argument("--views", default="front,seat"); ap.add_argument("--faces", default="rest,smile,laugh")
a = ap.parse_args()
assert "references/approved" not in a.sheet, "work on a copy"
font = lambda s: ImageFont.truetype("/usr/share/fonts/truetype/lato/Lato-Medium.ttf", s)
CW, CH = 420, 350
views = a.views.split(","); faces = a.faces.split(",")
crops = {"front": a.front, "seat": a.seat, "left34": a.front, "right34": a.front, "seat6": a.seat6, "seat1": a.seat1}
cols = len(views) * len(faces)
W = cols * CW + 20 + 2 * CW; H = 60 + 2 * (CH + 26) + 10
img = Image.new("RGB", (W, H), (24, 24, 26)); d = ImageDraw.Draw(img)
d.text((10, 8), a.title, fill=(235, 235, 235), font=font(20))
names = {"seat6": "seat, 6 times", "seat1": "seat, its own size", "front": "front, 6 times", "seat": "seat, 3 times", "left34": "his left three-quarter, 6 times", "right34": "his right three-quarter, 6 times"}
for ti, tier in enumerate(("film", "rough")):
    y = 60 + ti * (CH + 26)
    k = 0
    for view in views:
        cx, cy, w, h = [int(x) for x in crops[view].split(",")]
        for face in faces:
            try:
                im = Image.open(f"{a.stills}/{a.man}_{tier}_{view}_{face}.png").convert("RGB")
                c = im.crop((cx - w // 2, cy - h // 2, cx + w // 2, cy + h // 2)).resize((CW, CH), Image.LANCZOS)
                img.paste(c, (k * CW, y + 22))
            except FileNotFoundError:
                d.text((k * CW + 10, y + 40), "not drawn", fill=(255, 120, 120), font=font(16))
            d.text((k * CW + 6, y + 2), f"{tier} | {names[view]} | {face}", fill=(210, 210, 210), font=font(15))
            k += 1
x0 = cols * CW + 20
sc = [int(x) for x in a.sheet_crop.split(",")]
ref = Image.open(a.sheet).convert("RGB").crop(sc)
s = min(2 * CW / ref.width, (2 * CH + 26) / ref.height)
ref = ref.resize((int(ref.width * s), int(ref.height * s)), Image.LANCZOS)
img.paste(ref, (x0, 60 + 22))
d.text((x0 + 6, 62), "approved sheet (a copy): the laughing face", fill=(210, 210, 210), font=font(15))
img.save(a.out, quality=90)
print(a.out, img.size)
