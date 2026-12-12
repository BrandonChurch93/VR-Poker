# B6647 (3): the strip: per night, five cells across (ages -8, -4, 0, 4, 8), the standing rough row (d13ae142, B6568) above, the first trial's (072b96df, the lean
# paced) in the middle, the second trial's (a2d474ec, the share alone, B6659) below; each cell a plain cut of the seat's still (x 400..860, y 240..680 of 1280 x 960), the mm of the page's read in a band over it.
# Then, for B6647 (4), a crude count in the +8 cell: pixels of the cut that are skin-toned (R > G > B, R - B > 30) and lighter than 200.
import json, sys
from PIL import Image, ImageDraw, ImageFont
OD = {"standing d13ae142": "/dev/shm/b6568/o", "trial 1 072b96df": "/dev/shm/b6647/o1", "trial 2 a2d474ec": "/dev/shm/b6647/o2"}; night = int(sys.argv[1]); box = (400, 240, 860, 680); cw, ch, band = 460, 440, 44
try: font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 15)
except Exception: font = ImageFont.load_default()
ages = [-8, -4, 0, 4, 8]; rows = list(OD)
W = cw * 5 + 6 * 4; H = len(rows) * (ch + band) + 30
im = Image.new("RGB", (W, H), (24, 24, 24)); d = ImageDraw.Draw(im)
d.text((6, 6), f"B6647 (3) trial picture, night {night}, rough, the seat's eye: five drawn whole steps about the keys' first tick; rows: standing d13ae142; trial 1 072b96df (the lean paced, B6647); trial 2 a2d474ec (the share alone, B6659); mm as the page read them", fill=(235, 235, 235), font=font)
for r, t in enumerate(rows):
    cells = {c["age"]: c for c in json.load(open(f"{OD[t]}/cells.rough.n{night}.json"))["cells"]}
    for i, a in enumerate(ages):
        x = i * (cw + 6); y = 30 + r * (ch + band); c = cells.get(a)
        d.text((x + 6, y + 4), f"{t}  age {a:+d}  hold's step {c['step']:.1f} mm" if c else f"{t} age {a:+d}: not read", fill=(255, 225, 140), font=font)
        d.text((x + 6, y + 23), f"chest alone {c['chest']:.1f} mm   hold at px {c['px'][0]:.0f},{c['px'][1]:.0f} of 1280 x 960" if c else "", fill=(190, 190, 190), font=font)
        cut = Image.open(f"{OD[t]}/S.rough.n{night}.age{a}.png").convert("RGB").crop(box); im.paste(cut, (x, y + band))
        px = cut.load(); n = sum(1 for yy in range(cut.size[1]) for xx in range(cut.size[0]) if (lambda p: p[0] > p[1] > p[2] and p[0] - p[2] > 30 and sum(p) / 3 > 200)(px[xx, yy]))
        print(f"P night {night}, {t}, age {a:+d}: hold's step {c['step']:.1f} mm, chest alone {c['chest']:.1f} mm, hold px {c['px'][0]:.1f},{c['px'][1]:.1f}; skin-toned pixels lighter than 200 in the cut: {n}")
out = f"/dev/shm/b6647/p/print.b6647-3.strip.standing-trial.n{night}.png"; im.save(out, optimize=True); print(out, im.size)
