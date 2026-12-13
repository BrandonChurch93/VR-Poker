# B7764 5: the stills on ONE sheet (pushed before it is run). Rows: film, rough. Columns: THE PAGE AS IT STANDS at rest (kept),
# THE REPAINT at rest (drawn now), THE PAGE at the laugh (kept), THE REPAINT at the laugh (drawn now). Each cell: his whole head
# from the seat (rows 345 to 724, cols 847 to 1146 of the still), twice its drawn size, nearest px, NOTHING drawn over it.
# Under each name: the blotch's box, level and red, each over the copy's same place (from b7764_after.reads.json).
# TWO files: FULL adds the copy's cell (my git-ignored copy outside references/approved, cut by the four marks of my look and
# sized to the cells; git-ignored, rides the mail) and PUSH has NO px of the copy (B7649 4).
# usage: python3 -B b7764.sheet.py <after.json> <out.json> FULL=<jpg> PUSH=<jpg> COPY=<png> CELL.<row>.<col>=<name>|<still>|<key> ...
import sys, json, hashlib
from PIL import Image, ImageDraw, ImageFont
T = json.load(open(sys.argv[1])); arg = dict(a.split("=", 1) for a in sys.argv[3:])
r0, r1, c0, c1, Z, G, LAB = 345, 725, 847, 1147, 2, 12, 64
cw, ch = (c1 - c0) * Z, (r1 - r0) * Z
try: F = ImageFont.truetype("DejaVuSans.ttf", 19); FB = ImageFont.truetype("DejaVuSans-Bold.ttf", 20)
except Exception: F = FB = ImageFont.load_default()
cells = sorted((tuple(int(x) for x in k.split(".")[1:3]), v.split("|")) for k, v in arg.items() if k.startswith("CELL."))
NR = 1 + max(rc[0] for rc, _ in cells); NC = 1 + max(rc[1] for rc, _ in cells); out = {"cells": []}
def sheet(with_copy):
    W = G + (NC + (1 if with_copy else 0)) * (cw + G); H = G + NR * (ch + LAB + G)
    im = Image.new("RGB", (W, H), (24, 24, 24)); d = ImageDraw.Draw(im)
    for (r, c), (name, still, key) in cells:
        s = Image.open(still).convert("RGB").crop((c0, r0, c1, r1)).resize((cw, ch), Image.NEAREST)
        x, y = G + c * (cw + G), G + r * (ch + LAB + G); im.paste(s, (x, y)); d.text((x, y + ch + 6), name, font=FB, fill=(240, 240, 240))
        v = T["stills"][key]["each over the copy's same place"]
        d.text((x, y + ch + 32), "blotch's box over the copy's: level %.3f, red %.3f" % (v[0], v[1]), font=F, fill=(200, 200, 200))
        if not with_copy: out["cells"].append({"row": r, "col": c, "name": name, "still": still, "sha": hashlib.sha256(open(still, "rb").read()).hexdigest()[:8], "level, red over the copy's": v})
    if with_copy:
        ma, mc = T["the same place on the copy"]["marks on A (eye row, mouth corner row, moustache end col, ear front col)"], T["the same place on the copy"]["marks on the copy"]
        sy, sx = (mc[1] - mc[0]) / (ma[1] - ma[0]), (mc[3] - mc[2]) / (ma[3] - ma[2])
        box = (mc[2] + (c0 - ma[2]) * sx, mc[0] + (r0 - ma[0]) * sy, mc[2] + (c1 - ma[2]) * sx, mc[0] + (r1 - ma[0]) * sy)
        p = Image.open(arg["COPY"]).convert("RGB").crop(tuple(int(round(b)) for b in box)).resize((cw, ch), Image.LANCZOS)
        x, y = G + NC * (cw + G), G; im.paste(p, (x, y)); d.text((x, y + ch + 6), "THE APPROVED PICTURE (my copy), same place", font=FB, fill=(240, 240, 240))
        d.text((x, y + ch + 32), "cut by four marks of my look: coarse", font=F, fill=(200, 200, 200)); out["the copy's cut: cols, rows"] = [int(round(b)) for b in box]
    return im
for k, wc in (("PUSH", False), ("FULL", True)):
    im = sheet(wc); im.save(arg[k], quality=90); out[k] = {"file": arg[k], "size": im.size, "sha": hashlib.sha256(open(arg[k], "rb").read()).hexdigest()[:8]}
json.dump(out, open(sys.argv[2], "w"), indent=1); print(json.dumps({k: out[k] for k in ("PUSH", "FULL")}))
