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
    "Vince pushes his ante: his right hand (at the left of each tile) takes a banded wad of bills off the top of his pile and sends it toward the pot. The eye stands on the pot's side and looks",
    "down on the wad's face; ONE eye and ONE aim in every cell (the two cells of a row can be laid over each other). Each ROW is one tier of the game on the same night and the same ticks.",
    "Tiles are 67 ms apart, as the game drew them, 480 by 540 px, cut 1 to 1, not scaled. Answer by cell (1L, 1R, 2L, ...) and by tile. Count in px where you can.",
    "1. On EACH tile of each cell: where does the wad lie against the fingertips? Which fingers' tips are on it or over it, at which place of the wad (which end, the band, a corner, how many px",
    "   in from its edge), and is each tip on the wad's face, over its edge, beside it, or drawn inside it?",
    "2. From tile to tile in each cell: does that place change? Give the px from one fingertip you name to one corner of the wad you name on each tile where both are seen.",
    "3. On each tile where the wad is clear of the hand: how many px from the nearest fingertip to the wad's nearest edge?",
    "4. In each ROW: do the two cells differ? In what, on which tiles, by how many px? If you see no difference between them, say so.",
    "5. Anything else by place: the wad against the glass, how high the pile reads on each tile, a thing drawn inside another thing, a thing that moves that should stand.",
]
gapx, pad, top, bar, gapy = 60, 20, 78, 56, 30
head = 84 + 41 * len(qs) + 24
W = pad * 2 + cw * 2 + gapx
H = head + len(rows) * (top + th + bar + gapy) + 10
sheet = Image.new("RGB", (W, H), (17, 17, 17)); g = ImageDraw.Draw(sheet)
g.text((pad, 14), f"Vince's ante from the pot's side, the wad's face to the eye. {len(rows)} rows of two cells (L, R), by lot.", font=bold(40), fill=(238, 238, 238))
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
            g.text((x0 + k * tw + 10, y + top + th + 8), f"tile {k + 1}   +{(t - offs[0]) * MS:.0f} ms" , font=font(30), fill=(238, 238, 238))
            if k: g.line((x0 + k * tw, y + top, x0 + k * tw, y + top + th + bar - 10), fill=(60, 60, 60), width=1)
    y += top + th + bar + gapy
sheet.save(out, quality=93, subsampling=0)
kinds = {"P": sys.argv[5], "Q": sys.argv[6]}
with open(keyf, "w") as f:
    for i, r in enumerate(rows):
        f.write(f"row {i + 1}: tier {r['tier']}: L = {kinds[r['left']]}; R = {kinds[r['right']]}{'  (THE ROW SHOWN TWICE)' if r['null'] else ''}\n")
print(out, sheet.size)
