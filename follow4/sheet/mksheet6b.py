# The by-lot sheet of the hand after the let go (the lead's B5227 (4)): rows of two cells, each cell one strip of
# eight tiles by drawn step, rough; in two rows the two kinds by lot, and one row shown twice (one kind in both
# cells). No word of which is which on the sheet; the key goes to a file of its own.
# usage: mksheet3.py <out.jpg> <key.txt> <dir of P> <dir of Q> <what P is> <what Q is>
import json, secrets, sys
from PIL import Image, ImageDraw, ImageFont
out, keyf, dP, dQ = sys.argv[1:5]
name = lambda d, tag: f"{d}/vince_row-ante_rough_strip3_go{tag}"
def strip(tag):
    d = dP if tag == "P" else dQ
    meta = json.load(open(name(d, tag) + ".json"))
    im = Image.open(name(d, tag) + ".png").convert("RGB")
    return im.crop((0, 0, im.width, meta["tile"]["height"])), meta
while True:
    rows = [{"left": "P" if secrets.randbelow(2) else "Q", "null": False} for _ in range(2)]
    for r in rows: r["right"] = "Q" if r["left"] == "P" else "P"
    if len({r["left"] for r in rows}) > 1: break  # B4714 (5): one kind in the same cell in every row: the lot is drawn again
k = "P" if secrets.randbelow(2) else "Q"
rows.append({"left": k, "right": k, "null": True})
for i in range(len(rows) - 1, 0, -1):
    j = secrets.randbelow(i + 1); rows[i], rows[j] = rows[j], rows[i]
font = lambda n: ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", n)
bold = lambda n: ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", n)
MS = 1000 / 60
cells = []
for r in rows:
    L, mL = strip(r["left"]); R, mR = strip(r["right"])
    assert mL["offs"] == mR["offs"] and [round(x, 6) for x in mL["aim"]] == [round(x, 6) for x in mR["aim"]] and mL["since"] == mR["since"] and mL["seed"] == mR["seed"] and mL["tier"] == mR["tier"] == "rough", (mL, mR)
    cells.append((L, R, mL))
offs = cells[0][2]["offs"]; n = len(offs); tw = cells[0][0].width // n; cw = tw * n; th = cells[0][0].height
qs = [
    "Vince pushes his ante: his right hand (at the top of each tile) sends a banded wad of bills toward the pot, toward the eye. The eye stands on the pot's side; ONE eye and ONE aim in every cell (the cells can be",
    f"laid over each other). Every cell is the same night, the same ticks, the same tier (rough). Tiles are 67 ms apart, one for each step the game draws the man on, {tw} by {th} px, cut 1 to 1, not scaled.",
    "The wad meant is the one that leaves his hand; the wad low in the tiles is the other man's and is not asked about. Answer by cell (1L, 1R, 2L, ...) and by tile. Count in px.",
    "1. In EACH cell, from each tile to the next: how many px does the HAND move? Name the point of the hand you measure (a knuckle, a fingertip, the wrist's edge) and give its x, y on each tile.",
    "2. In EACH cell, from each tile to the next: how many px does the WAD move? Name the point of the wad you measure (a corner, the band's middle) and give its x, y on each tile.",
    "3. In EACH cell, on each tile: the wad's turn. Give the angle of its long edge against the tile's lower edge, in degrees, and say which way it turns from the tile before.",
    "4. In each ROW: do the two cells differ? In what, on which tiles, by how many px? If you see no difference between them, say so.",
    "5. Anything else by place: a thing drawn inside another thing, a thing that moves where the rest stands, a thing that stands where the rest moves.",
]
gapx, pad, top, bar, gapy = 64, 20, 78, 56, 30
head = 84 + 41 * len(qs) + 24
W = pad * 2 + cw * 2 + gapx
H = head + len(rows) * (top + th + bar + gapy) + 10
sheet = Image.new("RGB", (W, H), (17, 17, 17)); g = ImageDraw.Draw(sheet)
g.text((pad, 14), f"Vince's ante from the pot's side, step by step. {len(rows)} rows of two cells (L, R), by lot.", font=bold(40), fill=(238, 238, 238))
y = 76
for q in qs:
    g.text((pad, y), q, font=font(31), fill=(225, 225, 225)); y += 41
y = head
for i, (L, R, m) in enumerate(cells):
    for c, (im, x0) in enumerate(((L, pad), (R, pad + cw + gapx))):
        g.text((x0 + 4, y + 4), f"{i + 1}{'LR'[c]}", font=bold(60), fill=(255, 255, 255))
        sheet.paste(im, (x0, y + top))
        for k, t in enumerate(offs):
            g.text((x0 + k * tw + 10, y + top + th + 8), f"tile {k + 1}   +{(t - offs[0]) * MS:.0f} ms", font=font(30), fill=(238, 238, 238))
            if k: g.line((x0 + k * tw, y + top, x0 + k * tw, y + top + th + bar - 10), fill=(60, 60, 60), width=1)
    y += top + th + bar + gapy
sheet.save(out, quality=92, subsampling=0)
kinds = {"P": sys.argv[5], "Q": sys.argv[6]}
with open(keyf, "w") as f:
    for i, r in enumerate(rows):
        f.write(f"row {i + 1}: L = {kinds[r['left']]}; R = {kinds[r['right']]}{'  (THE ROW SHOWN TWICE)' if r['null'] else ''}\n")
print(out, sheet.size)
