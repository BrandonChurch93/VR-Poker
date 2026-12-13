# Measures over_cap_asis, over_cap_soft1, over_cap_soft2 and builds the B7656 3-panel Working Look JPG (< 1 MB).
# Starts no page, no browser, no Vite.
import json, os
from PIL import Image, ImageDraw, ImageFont

def s2l(v):
    c = v / 255.0
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4

STILLS = [
    ("over_cap_asis", "/dev/shm/b7656_out/over_cap_asis.png"),
    ("over_cap_soft1", "/dev/shm/b7656_out/over_cap_soft1.png"),
    ("over_cap_soft2", "/dev/shm/b7656_out/over_cap_soft2.png"),
]
BOXES = {
    "R": (1080, 300, 1380, 560),
    "L": (2360, 330, 2600, 450),
}

ims = {name: Image.open(path).convert("RGB") for name, path in STILLS}
stats = {}
for name, im in ims.items():
    st = {}
    for bname, box in BOXES.items():
        px = list(im.crop(box).getdata())
        n = len(px)
        rgb = [sum(p[i] for p in px) / n for i in range(3)]
        lin_px = [sum(s2l(p[i]) for p in px) / n for i in range(3)]
        lin_mean = [s2l(rgb[i]) for i in range(3)]
        rs = sorted(p[0] for p in px)
        gs = sorted(p[1] for p in px)
        bs = sorted(p[2] for p in px)
        non_skin = sum(1 for p in px if not (p[0] > p[1] + 20 and p[0] > p[2] + 25))
        black_px = sum(1 for p in px if p[0] < 5 and p[1] < 5 and p[2] < 5)
        st[bname] = {
            "n": n,
            "rgb": [round(x, 2) for x in rgb],
            "lin_px": [round(x, 5) for x in lin_px],
            "lin_mean": [round(x, 5) for x in lin_mean],
            "R_p10_p50_p90": [rs[n // 10], rs[n // 2], rs[(9 * n) // 10]],
            "R_spread": rs[(9 * n) // 10] - rs[n // 10],
            "G_p10_p50_p90": [gs[n // 10], gs[n // 2], gs[(9 * n) // 10]],
            "B_p10_p50_p90": [bs[n // 10], bs[n // 2], bs[(9 * n) // 10]],
            "non_skin_px": non_skin,
            "black_px": black_px,
        }
    st["L_over_R_lin_px"] = [round(st["L"]["lin_px"][i] / st["R"]["lin_px"][i], 3) for i in range(3)]
    st["L_over_R_lin_mean"] = [round(st["L"]["lin_mean"][i] / st["R"]["lin_mean"][i], 3) for i in range(3)]
    stats[name] = st

print(json.dumps(stats, indent=2))

CROP = (850, 180, 2720, 1180)
cw, ch = CROP[2] - CROP[0], CROP[3] - CROP[1]
GAP = 16
HEADER = 80
W = cw * 3 + GAP * 2
H = ch + HEADER

sheet = Image.new("RGB", (W, H), (18, 18, 22))
draw = ImageDraw.Draw(sheet)
try:
    font_big = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 28)
    font_sm = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 20)
except Exception:
    font_big = ImageFont.load_default()
    font_sm = ImageFont.load_default()

labels = [
    ("over_cap_asis", "over_cap_asis (capStart 0.04, capKnee 0.068 — ceil 0.108)"),
    ("over_cap_soft1", "over_cap_soft1 (capStart 0.12, capKnee 0.22 — ceil 0.340)"),
    ("over_cap_soft2", "over_cap_soft2 (capStart 0.18, capKnee 0.36 — ceil 0.540)"),
]
for idx, (key, title) in enumerate(labels):
    x0 = idx * (cw + GAP)
    sheet.paste(ims[key].crop(CROP), (x0, HEADER))
    s = stats[key]
    draw.text((x0 + 20, 10), title, fill=(245, 245, 245), font=font_big)
    sub = (
        f"R {tuple(s['R']['rgb'])} (p10/50/90={s['R']['R_p10_p50_p90']}) | "
        f"L {tuple(s['L']['rgb'])} (p10/50/90={s['L']['R_p10_p50_p90']}) | L/R {tuple(s['L_over_R_lin_px'])}"
    )
    draw.text((x0 + 20, 46), sub, fill=(205, 210, 220), font=font_sm)

out_path = "scratch/world_light_b7623/b7656_donnie_cap_sweep.jpg"
for q in (84, 80, 76, 72):
    sheet.save(out_path, "JPEG", quality=q, optimize=True)
    sz = os.path.getsize(out_path)
    if sz < 1024 * 1024:
        print(f"WROTE {out_path} quality={q} size={sz} bytes ({sz/1024:.1f} KB) dims={sheet.size}")
        break
assert os.path.getsize(out_path) < 1024 * 1024
