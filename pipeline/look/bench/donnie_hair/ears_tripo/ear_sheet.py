"""The sheets of B1184 (3) from the stills of ear_seat.py. Labels only; grey 150 behind every still (the stills are drawn with a clear ground).

  python3 -B ear_sheet.py --st <folder of stills> --name donnie --out <folder> [--turns 'rest=at rest;toPlayer=...;toSal=...']

<name>_ears_sheet.jpg  : for each tier one block: his file | the tier today | the tier with the piece; the head from the seat at rest at 3x, then his left ear
                         and his right ear from the side at 6x.
<name>_ears_turns.jpg  : the tier with the piece from the seat at 3x: at rest, turned to the player, turned to Sal; film above, rough under.
"""
import sys, os
from PIL import Image, ImageDraw, ImageFont
a = sys.argv[1:]; arg = dict(zip(a[0::2], a[1::2])); ST = arg["--st"]; OUT = arg["--out"]; NAME = arg.get("--name", "donnie"); G = (150, 150, 150); PAD = 12; LAB = 44
F = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 30)
def still(tag):
    im = Image.open(os.path.join(ST, tag + ".png")).convert("RGBA"); bg = Image.new("RGBA", im.size, G + (255,)); bg.alpha_composite(im); return bg.convert("RGB")
def row(cells):
    """cells: (label, picture). One row of pictures, each under its label."""
    W = sum(p.width for _, p in cells) + PAD * (len(cells) + 1); H = max(p.height for _, p in cells) + LAB + PAD; S = Image.new("RGB", (W, H), (255, 255, 255)); d = ImageDraw.Draw(S); x = PAD
    for lab, p in cells:
        d.text((x, 6), lab, fill=(0, 0, 0), font=F); S.paste(p, (x, LAB)); x += p.width + PAD
    return S
def stack(rows):
    W = max(r.width for r in rows); S = Image.new("RGB", (W, sum(r.height for r in rows)), (255, 255, 255)); y = 0
    for r in rows: S.paste(r, (0, y)); y += r.height
    return S
# --turns: the stills' view names and their labels, `view=label;view=label` (the game's own turns, the faces' owner's numbers); Donnie's are the default
TURNS = [tuple(x.split("=", 1)) for x in arg.get("--turns", "rest=at rest;toPlayer=turned to the player, +30.09 deg, 0.55 down;toSal=turned to Sal, -29.15 deg, 0.85 down").split(";")]
rows = []
for tier in ("film", "rough"):
    col = (("his file", "his"), ("%s today" % tier, "%s.today" % tier), ("%s with the piece" % tier, "%s.piece" % tier))
    rows.append(row([("%s | head from the seat at rest, 3x" % lab, still(t + ".seat.rest")) for lab, t in col]))
    rows.append(row([("%s | his left ear, 6x" % lab, still(t + ".earL.side")) for lab, t in col] + [("%s | his right ear, 6x" % lab, still(t + ".earR.side")) for lab, t in col]))
S = stack(rows); p = os.path.join(OUT, NAME + "_ears_sheet.jpg"); S.save(p, quality=int(arg.get("--quality", 84))); print(p, S.size, os.path.getsize(p))
rows = [row([("%s with the piece | from the seat, 3x | %s" % (tier, lab), still("%s.piece.seat.%s" % (tier, v))) for v, lab in TURNS]) for tier in ("film", "rough")]
S = stack(rows); p = os.path.join(OUT, NAME + "_ears_turns.jpg"); S.save(p, quality=int(arg.get("--quality", 84))); print(p, S.size, os.path.getsize(p))
