# B8020 4 (ii): one sheet a tier: the placed head's stills (from the seat and close, at rest and at the laugh) beside cuts of
# COPIES of the approved P3 (side), F3 (rest and laugh faces) and V2 (at the table). The approved files are only read.
# usage: python3 -B b8020_sheet.py STILLS=<dir> APPROVED=<references/approved> OUT=<dir> [TAG=<word on the sheet>]
import sys, os, glob
from PIL import Image, ImageDraw
arg = dict(a.split("=", 1) for a in sys.argv[1:]); S = arg["STILLS"]; A = arg["APPROVED"]; O = arg["OUT"]; TAG = arg.get("TAG", "the placed head"); os.makedirs(O, exist_ok=True)
H = 420
def cut(path, box):
    im = Image.open(path).convert("RGB").crop(box); return im.resize((round(im.width * H / im.height), H), Image.LANCZOS)
ap = lambda k: glob.glob(os.path.join(A, f"VR Poker - R4 {k} - *.png"))[0]
COPY = {"F3 rest": (ap("F3"), (300, 30, 920, 900)), "F3 laugh": (ap("F3"), (1520, 30, 2140, 900)), "P3 side": (ap("P3"), (970, 37, 1350, 526)), "V2 at the table": (ap("V2"), (720, 20, 1100, 500))}
SEAT = (760, 300, 1240, 760); CLOSE = (560, 60, 1280, 860)
for tier, T in (("film", "F"), ("rough", "R")):
    rows = []
    for name, L, face in (("REST, tick 190", "", "F3 rest"), ("LAUGH, tick 3671 (F1.34)", "L", "F3 laugh")):
        cells = []
        for what, R, box in ((f"{TAG}, {tier}, from the seat", f"S{T}{L}", SEAT), (f"{TAG}, {tier}, close", f"C{T}{L}", CLOSE)):
            f = glob.glob(os.path.join(S, f"{R}.{R}.{tier}.*.png")); cells.append((what + "; " + name, cut(f[0], box)) if f else (what + ": NO STILL", Image.new("RGB", (H, H), (60, 0, 0))))
        for k in (face, "P3 side", "V2 at the table"): cells.append((f"approved {k}: a COPY's cut", cut(*COPY[k])))
        rows.append(cells)
    W = max(sum(c[1].width + 8 for c in r) for r in rows) + 8; sheet = Image.new("RGB", (W, len(rows) * (H + 34) + 8), (34, 34, 34)); d = ImageDraw.Draw(sheet)
    for j, r in enumerate(rows):
        x = 8
        for what, im in r: d.text((x, 8 + j * (H + 34)), what, fill=(235, 235, 235)); sheet.paste(im, (x, 26 + j * (H + 34))); x += im.width + 8
    out = os.path.join(O, f"b8020.placed_beside_copies.{tier}.png"); sheet.save(out); print(out, sheet.size)
