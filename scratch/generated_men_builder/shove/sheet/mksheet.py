# The by-lot sheet of the shove's ride (the lead's B5065 (4)): rows of two cells, each cell one strip of five tiles;
# one row a tier, in each the two kinds by lot, and one row shown twice (one kind in both cells). No word of which
# is which on the sheet; the key goes to a file of its own.
# usage: mksheet.py <out.jpg> <key.txt> <dir of P> <dir of Q> <what P is> <what Q is>
import json, secrets, sys
from PIL import Image, ImageDraw, ImageFont
out, keyf, dP, dQ = sys.argv[1:5]
TIERS = ["rough", "film"]
name = lambda d, tag, t: f"{d}/vince_row-ante_{t}_strip3_sh{tag}"
def strip(tag, t):
    d = dP if tag == "P" else dQ
    meta = json.load(open(name(d, tag, t) + ".json"))
    im = Image.open(name(d, tag, t) + ".png").convert("RGB")
    return im.crop((0, 0, im.width, meta["tile"]["height"])), meta
while True:
    rows = [{"tier": t, "left": "P" if secrets.randbelow(2) else "Q", "null": False} for t in TIERS]
    for r in rows: r["right"] = "Q" if r["left"] == "P" else "P"
    if len({r["left"] for r in rows}) > 1: break  # B4714 (5): one kind in the same cell in every row: the lot is drawn again
k = "P" if secrets.randbelow(2) else "Q"
rows.append({"tier": TIERS[secrets.randbelow(len(TIERS))], "left": k, "right": k, "null": True})
for i in range(len(rows) - 1, 0, -1):
    j = secrets.randbelow(i + 1); rows[i], rows[j] = rows[j], rows[i]
font = lambda n: ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", n)
bold = lambda n: ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", n)
MS = 1000 / 60
cells = []
for r in rows:
    L, mL = strip(r["left"], r["tier"]); R, mR = strip(r["right"], r["tier"])
    assert mL["offs"] == mR["offs"] and [round(x, 6) for x in mL["aim"]] == [round(x, 6) for x in mR["aim"]] and mL["since"] == mR["since"] and mL["seed"] == mR["seed"] and mL["tier"] == mR["tier"] == r["tier"], (mL, mR)
    cells.append((L, R, mL))
offs = cells[0][2]["offs"]; n = len(offs); tw = cells[0][0].width // n; cw = tw * n; th = cells[0][0].height
qs = [
    "Vince pushes his ante: his right hand takes a banded wad of bills off the top of his pile and shoves it toward the pot (to the right). From the seat's eye, ONE aim in every cell",
    "(the two cells of a row can be laid over each other). Each ROW is one tier of the game on the same night and the same ticks. Tiles are 67 ms apart, as the game drew them, 480 by 540 px,",
    "not scaled. On tiles 1 to 4 the wad is in his hand; tile 4 is the tick he lets it go; on tile 5 it goes alone. Answer by cell (1L, 1R, 2L, ...). Count in px where you can.",
    "1. In each cell, tiles 1 to 4: does the wad stay under the same fingers at the same place of them, or is it seen to slip in the fingers? Between which tiles, which way, by how many px?",
    "2. In each cell: does the hand jump between two tiles next to each other? Between which? How many px does the hand go in each of the four steps (take a knuckle or the cuff's edge)?",
    "3. In each ROW: do the two cells differ? In what, on which tiles, by how many px? If you see no difference between them, say so.",
    "4. Anything else by cell: a finger in the bills or the felt, the wad off the pile's top or in the air away from the fingers, a thing that moves that should stand.",
]
gapx, pad, top, bar, gapy = 60, 20, 78, 56, 30
head = 84 + 41 * len(qs) + 24
W = pad * 2 + cw * 2 + gapx
H = head + len(rows) * (top + th + bar + gapy) + 10
sheet = Image.new("RGB", (W, H), (17, 17, 17)); g = ImageDraw.Draw(sheet)
g.text((pad, 14), f"Vince's ante, the wad's last steps in his hand. {len(rows)} rows of two cells (L, R), by lot.", font=bold(40), fill=(238, 238, 238))
y = 76
for q in qs:
    g.text((pad, y), q, font=font(31), fill=(225, 225, 225)); y += 41
y = head
for i, (L, R, m) in enumerate(cells):
    for c, (im, x0) in enumerate(((L, pad), (R, pad + cw + gapx))):
        g.text((x0 + 4, y + 4), f"{i + 1}{'LR'[c]}", font=bold(60), fill=(255, 255, 255))
        g.text((x0 + 150, y + 26), f"tier: {m['tier']}", font=font(34), fill=(225, 225, 225))
        sheet.paste(im, (x0, y + top))
        for k, t in enumerate(offs):
            g.text((x0 + k * tw + 10, y + top + th + 8), f"tile {k + 1}   +{(t - offs[0]) * MS:.0f} ms" + ("   (lets go)" if k == 3 else ""), font=font(30), fill=(238, 238, 238))
            if k: g.line((x0 + k * tw, y + top, x0 + k * tw, y + top + th + bar - 10), fill=(60, 60, 60), width=1)
    y += top + th + bar + gapy
sheet.save(out, quality=93, subsampling=0)
kinds = {"P": sys.argv[5], "Q": sys.argv[6]}
with open(keyf, "w") as f:
    for i, r in enumerate(rows):
        f.write(f"row {i + 1}: tier {r['tier']}: L = {kinds[r['left']]}; R = {kinds[r['right']]}{'  (THE ROW SHOWN TWICE)' if r['null'] else ''}\n")
print(out, sheet.size)
