# sheet8.py <tier> <seat|side> x0,y0,x1,y1 OUT.jpg [REF.png rx0,ry0,rx1,ry1 "ref label"]
# 8 poses in columns; row 1 = before (body 2d7c51a2 rough / 38760b9f film served over the page's request),
# row 2 = after (the tree's own body). Labels on grey strips outside the pictures. JPEG q90.
import sys, json, os
from PIL import Image, ImageDraw, ImageFont
tier, mode, crop, out = sys.argv[1], sys.argv[2], [int(v) for v in sys.argv[3].split(',')], sys.argv[4]
ref = sys.argv[5:8] if len(sys.argv) >= 8 else None
P8 = "rest,laugh,lineE1_10_frame17,widestSpeech,you,sal,you+widestSpeech,sal+widestSpeech".split(',')
def path(w, p):
    d = f"/tmp/gen/neck/cc/{tier}.{w}.{mode}"
    for n in (f"donnie-head.{tier}.trial-body.{p}.png", f"donnie-head.{tier}.{p}.png"):
        if os.path.exists(f"{d}/{n}"): return f"{d}/{n}"
    raise SystemExit(f"missing {d} {p}")
cw, chh = crop[2]-crop[0], crop[3]-crop[1]
try: font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 15)
except Exception: font = ImageFont.load_default()
strip, left, gap = 24, 70, 4
refw = 0
if ref:
    r = Image.open(ref[0]).convert("RGB").crop([int(v) for v in ref[1].split(',')])
    rh = 2*chh + strip + gap; r = r.resize((int(r.width*rh/r.height), rh), Image.LANCZOS); refw = r.width + gap
W = left + refw + 8*(cw+gap); H = strip + 2*(chh+strip+gap)
sheet = Image.new("RGB", (W, H), (128,128,128)); d = ImageDraw.Draw(sheet)
d.text((6, 4), f"Donnie, {tier}, {mode}, 26.3 deg upright (3x); derived, not approved", fill=(255,255,255), font=font)
if ref:
    sheet.paste(r, (left, strip+strip)); d.text((left+2, strip+4), ref[2], fill=(255,255,255), font=font)
for ri, w in enumerate(("before", "after")):
    y = strip + ri*(chh+strip+gap)
    d.text((6, y+strip+chh//2), w, fill=(255,255,255), font=font)
    for ci, p in enumerate(P8):
        x = left + refw + ci*(cw+gap)
        im = Image.open(path(w, p)).convert("RGB").crop(crop)
        sheet.paste(im, (x, y+strip)); d.text((x+2, y+4), p, fill=(255,255,255), font=font)
sheet.save(out, quality=90); print(out, sheet.size, os.path.getsize(out))
