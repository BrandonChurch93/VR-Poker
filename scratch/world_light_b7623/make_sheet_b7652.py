# Measures over_changed, over_nocap, over_nocap_noshadow and builds the B7652 3-panel Working Look JPG (< 1 MB).
# Starts no page, no browser, no Vite.
import json, os
from PIL import Image, ImageDraw, ImageFont

def s2l(v):
    c = v / 255.0
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4

STILLS = [
    ("over_changed", "/dev/shm/b7623_out/over_changed.png"),
    ("over_nocap", "/dev/shm/b7648_out/over_nocap.png"),
    ("over_nocap_noshadow", "/dev/shm/b7648_out/over_nocap_noshadow.png"),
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
            "R_min_max": [rs[0], rs[-1]],
            "G_min_max": [gs[0], gs[-1]],
            "B_min_max": [bs[0], bs[-1]],
            "non_skin_px": non_skin,
            "black_px": black_px,
        }
    st["L_over_R_lin_px"] = [round(st["L"]["lin_px"][i] / st["R"]["lin_px"][i], 3) for i in range(3)]
    st["L_over_R_lin_mean"] = [round(st["L"]["lin_mean"][i] / st["R"]["lin_mean"][i], 3) for i in range(3)]
    stats[name] = st

# Pairwise diff counts
def diff_count(a, b):
    pa, pb = a.tobytes(), b.tobytes()
    n = len(pa) // 3
    d = 0
    maxd = 0
    for i in range(0, len(pa), 3):
        dr = abs(pa[i] - pb[i])
        dg = abs(pa[i+1] - pb[i+1])
        db = abs(pa[i+2] - pb[i+2])
        m = max(dr, dg, db)
        if m:
            d += 1
            if m > maxd:
                maxd = m
    return d, maxd

d_ch_nc, m_ch_nc = diff_count(ims["over_changed"], ims["over_nocap"])
d_nc_ns, m_nc_ns = diff_count(ims["over_nocap"], ims["over_nocap_noshadow"])
stats["diff_changed_vs_nocap"] = {"px": d_ch_nc, "max_abs": m_ch_nc}
stats["diff_nocap_vs_nocap_noshadow"] = {"px": d_nc_ns, "max_abs": m_nc_ns}

print(json.dumps(stats, indent=2))

# Build 3-panel Working Look JPG at 1:1 drawn size [850, 180, 2720, 1180]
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
    ("over_changed", "over_changed (l.1641-1653, cap ON, lamp shadow ON)"),
    ("over_nocap", "over_nocap (l.1641-1653 + capStart/capKnee=0, shadow ON)"),
    ("over_nocap_noshadow", "over_nocap_noshadow (+ lamp.castShadow=false)"),
]
for idx, (key, title) in enumerate(labels):
    x0 = idx * (cw + GAP)
    sheet.paste(ims[key].crop(CROP), (x0, HEADER))
    s = stats[key]
    draw.text((x0 + 20, 10), title, fill=(245, 245, 245), font=font_big)
    sub = (
        f"R {tuple(s['R']['rgb'])} (p10/50/90={s['R']['R_p10_p50_p90']}) | "
        f"L {tuple(s['L']['rgb'])} | L/R lin_px {tuple(s['L_over_R_lin_px'])}"
    )
    draw.text((x0 + 20, 46), sub, fill=(205, 210, 220), font=font_sm)

out_path = "scratch/world_light_b7623/b7652_donnie_over_trio.jpg"
for q in (84, 80, 76, 72):
    sheet.save(out_path, "JPEG", quality=q, optimize=True)
    sz = os.path.getsize(out_path)
    if sz < 1024 * 1024:
        print(f"WROTE {out_path} quality={q} size={sz} bytes ({sz/1024:.1f} KB) dims={sheet.size}")
        break
assert os.path.getsize(out_path) < 1024 * 1024
