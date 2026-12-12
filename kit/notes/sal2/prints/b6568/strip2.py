# B6568 (3a): the strip: per night, five cells across (ages -8, -4, 0, 4, 8), rough above and film below; each cell a plain cut of the seat's still
# (x 400..860, y 240..680 of 1280 x 960, at its own size), the mm of the page's read written in a band over it.
import json, sys
from PIL import Image, ImageDraw, ImageFont
O = "/dev/shm/b6568/o"; OD = {"rough": "/dev/shm/b6568/o", "film": "/dev/shm/b6568/o4"}; night = int(sys.argv[1]); box = (400, 240, 860, 680); cw, ch, band = 460, 440, 44
try: font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 15)
except Exception: font = ImageFont.load_default()
ages = [-8, -4, 0, 4, 8]; import os
tiers = ["rough", "film"]; have = {t: os.path.exists(f"{OD[t]}/cells.{t}.n{night}.json") for t in tiers}
W = cw * 5 + 6 * 4; H = sum((ch + band) if have[t] else 40 for t in tiers) + 30
im = Image.new("RGB", (W, H), (24, 24, 24)); d = ImageDraw.Draw(im)
d.text((6, 6), f"B6568 (3a) trial picture, d13ae142, night {night}, the seat's eye: five drawn whole steps about the keys' first tick; rough above (every tick drawn), film below (ten ticks drawn); mm as the page read them", fill=(235, 235, 235), font=font)
for r, t in enumerate(tiers):
    if not have[t]:
        d.text((6, 30 + r * (ch + band) + 8), f"{t}: NOT DRAWN (B6568 mail of Dec 11: the film page was not finished; no picture stands here)", fill=(255, 140, 140), font=font); continue
    cells = {c["age"]: c for c in json.load(open(f"{OD[t]}/cells.{t}.n{night}.json"))["cells"]}
    for i, a in enumerate(ages):
        x = i * (cw + 6); y = 30 + r * (ch + band)
        c = cells.get(a)
        d.text((x + 6, y + 4), f"{t}  age {a:+d}   hold's step {c['step']:.1f} mm   chest alone {c['chest']:.1f} mm" if c else f"{t} age {a:+d}: not read", fill=(255, 225, 140), font=font)
        d.text((x + 6, y + 23), f"hold at px {c['px'][0]:.0f},{c['px'][1]:.0f} of 1280 x 960" if c else "", fill=(190, 190, 190), font=font)
        im.paste(Image.open(f"{OD[t]}/S.{t}.n{night}.age{a}.png").convert("RGB").crop(box), (x, y + band))
out = f"/dev/shm/b6568/p/print.b6568-3a.strip.rough-film.n{night}.png"; im.save(out, optimize=True); print(out, im.size, tiers)
