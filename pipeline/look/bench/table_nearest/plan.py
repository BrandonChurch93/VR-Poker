# Draws what plan.ts wrote: the table from above as the let-go's call reads it (B1979, 3).
#   python3 pipeline/look/bench/table_nearest/plan.py <plan.json> <out.jpg>
# The player's seat is at the bottom (+z down the page), +x to the right. A drawing of outlines, not a picture
# of the room. JPEG quality 90, no chroma subsampling (B909).
import json, math, sys
from PIL import Image, ImageDraw, ImageFont

d = json.load(open(sys.argv[1]))
box = d["box"]
W = 1400
PAD = 150
S = W / (box["x1"] - box["x0"])
H = int(round((box["z1"] - box["z0"]) * S))
def font(n):
    for p in ("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", "/usr/share/fonts/dejavu/DejaVuSans.ttf"):
        try: return ImageFont.truetype(p, n)
        except OSError: pass
    return ImageFont.load_default()
F, FS = font(30), font(24)
FELT, EDGE, FREE = (24, 70, 48), (10, 30, 20), (150, 215, 170)
MONEY, OTHER, CARD = (255, 170, 60), (200, 200, 200), (240, 240, 240)
NAMED, ANSWER = (255, 70, 70), (90, 220, 255)
img = Image.new("RGB", (2 * W + 3 * 40, H + PAD + 40 + 190), (18, 18, 18))
dr = ImageDraw.Draw(img)
for k, p in enumerate(d["panels"]):
    ox, oy = 40 + k * (W + 40), PAD
    pan = Image.new("RGB", (W, H), EDGE)
    pd = ImageDraw.Draw(pan)
    X = lambda x: (x - box["x0"]) * S
    Z = lambda z: (z - box["z0"]) * S
    R = d["feltRadius"] * S
    pd.ellipse([X(0) - R, Z(0) - R, X(0) + R, Z(0) + R], fill=FELT)
    for q in p["free"]:
        pd.ellipse([X(q[0]) - 3, Z(q[1]) - 3, X(q[0]) + 3, Z(q[1]) + 3], fill=FREE)
    pd.polygon([(X(q[0]), Z(q[1])) for q in d["fanRow"]], outline=(120, 120, 255))
    for g in sorted(p["things"], key=lambda g: g["topMm"]):
        money = g["spot"] == "pile" and g["owner"] not in (None, "", "You")
        col = MONEY if money else (CARD if g["kind"] == "card" else OTHER)
        pts = [(X(q[0]), Z(q[1])) for q in g["outline"]]
        pd.line(pts + [pts[0]], fill=col, width=3 if money else 2)
    pts = [(X(q[0]), Z(q[1])) for q in p["ownOutlineAtAnswer"]]
    pd.line(pts + [pts[0]], fill=ANSWER, width=5)
    n, a = p["named"], p["answer"]
    pd.line([(X(n[0]), Z(n[1])), (X(a[0]), Z(a[1]))], fill=(255, 255, 255), width=2)
    pd.ellipse([X(a[0]) - 9, Z(a[1]) - 9, X(a[0]) + 9, Z(a[1]) + 9], fill=ANSWER)
    c = (X(n[0]), Z(n[1]))
    pd.line([(c[0] - 18, c[1] - 18), (c[0] + 18, c[1] + 18)], fill=NAMED, width=6)
    pd.line([(c[0] - 18, c[1] + 18), (c[0] + 18, c[1] - 18)], fill=NAMED, width=6)
    img.paste(pan, (ox, oy))
    dr.text((ox, 30), f"{p['what']} in the player's hand, named ({n[0]:.2f}, {n[1]:.2f})", font=F, fill=(255, 255, 255))
    dr.text((ox, 78), f"the let-go's answer ({a[0]:.4f}, {a[1]:.4f}), {p['offMm']:.1f} mm from the named place", font=F, fill=(255, 255, 255))
y = PAD + H + 24
key = [(NAMED, "the named place (a cross)"), (ANSWER, "the answer: the thing's outline as it would lie there"), (FREE, "a place of the 5 mm grid the call says is free for the thing's middle"),
       (MONEY, "another man's money (stacks and roll in his pile)"), (CARD, "a playing card"), (OTHER, "any other thing on the table; blue: the player's own row, kept free")]
for i, (col, said) in enumerate(key):
    x = 40 + (i % 2) * (W + 40)
    yy = y + (i // 2) * 52
    dr.rectangle([x, yy + 4, x + 34, yy + 30], fill=col)
    dr.text((x + 50, yy), said, font=FS, fill=(230, 230, 230))
dr.text((40, y + 3 * 52 - 6), f"seed {d['seed']}, from above, the player's seat at the bottom; the dark ring is past the felt's edge; {box['x1'] - box['x0']:.2f} m across each", font=FS, fill=(170, 170, 170))
img.save(sys.argv[2], quality=90, subsampling=0)
print(img.size)
