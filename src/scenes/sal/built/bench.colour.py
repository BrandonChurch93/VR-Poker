"""The cheek's and the hand's boxes on the built Sal, read from stills of bench.shots.mjs (set `skin`).

  python3 src/scenes/sal/built/bench.colour.py <out folder> <label>=<folder> [<label>=<folder> ...]

Each folder is one made by `node src/scenes/sal/built/bench.shots.mjs --only skin --to <folder>`.
For every picture of the set it finds two boxes by the page's own numbers, not by eye:
  cheek  the square under his LEFT eye (the picture's right): its middle is the left eye's pixel moved down by
         0.9 of the distance between the eyes' pixels and outward by 0.25 of it; its half side is 0.3 of that distance.
  hand   the square of the same size round the pixel midway between the right wrist's joint (hand_R) and the
         right hand's hold point (sal_hold_R).
Of each box only the pixels count that the reading picture (ids) gives to the right mesh: the head's skin for the
cheek, the body's skin (sal_body) for the hand. It writes colour.json (every number) and colour.jpg (one labelled
sheet, at most 1568 px wide, the boxes drawn on). Nothing here says how a picture looks.
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

out = sys.argv[1]
sets = [a.split("=", 1) for a in sys.argv[2:]]
os.makedirs(out, exist_ok=True)
font = ImageFont.load_default()


def lab_of(rgb):
    """sRGB 0..255 (n, 3) to CIE L*a*b*, D65."""
    c = rgb.astype(np.float64) / 255.0
    lin = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    m = np.array([[0.4124564, 0.3575761, 0.1804375], [0.2126729, 0.7151522, 0.0721750], [0.0193339, 0.1191920, 0.9503041]])
    xyz = lin @ m.T / np.array([0.95047, 1.0, 1.08883])
    f = np.where(xyz > 216 / 24389, np.cbrt(xyz), (24389 / 27 * xyz + 16) / 116)
    return np.stack([116 * f[:, 1] - 16, 500 * (f[:, 0] - f[:, 1]), 200 * (f[:, 1] - f[:, 2])], axis=1)


def box_mean(pic, ids, legend, centre, half, wanted):
    """The pixels of the square that the reading picture gives to a wanted mesh: count, mean RGB, mean Lab."""
    h, w = pic.shape[:2]
    x0, x1 = max(0, int(round(centre[0] - half))), min(w, int(round(centre[0] + half)) + 1)
    y0, y1 = max(0, int(round(centre[1] - half))), min(h, int(round(centre[1] + half)) + 1)
    cut = pic[y0:y1, x0:x1].reshape(-1, 3)
    idc = ids[y0:y1, x0:x1].reshape(-1, 3).astype(int)
    keep = np.zeros(len(cut), bool)
    names = []
    for row in legend:
        if wanted(row):
            names.append(row["mesh"])
            keep |= (np.abs(idc - np.array(row["rgb"])).max(axis=1) <= 1)
    n = int(keep.sum()) if x1 > x0 and y1 > y0 else 0
    if n == 0:
        return {"box": [x0, y0, x1, y1], "pixels": 0, "of": len(cut), "meshes": names}
    px = cut[keep]
    lab = lab_of(px).mean(axis=0)
    return {"box": [x0, y0, x1, y1], "pixels": n, "of": len(cut), "meshes": names, "at255": round(float((px.max(axis=1) >= 255).mean()), 3), "rgb": [round(float(v), 1) for v in px.mean(axis=0)], "lab": [round(float(v), 2) for v in lab]}


is_head_skin = lambda row: "clay_head" in row["material"] or row["material"].endswith("clay.painted")
is_body_skin = lambda row: row["mesh"] == "sal_body"

result = {"about": __doc__.strip().split("\n")[0], "sets": {}}
panels = []
for label, folder in sets:
    job = json.load(open(os.path.join(folder, "shots.json")))
    rows = {}
    for r in job["sets"]["skin"]:
        pic = np.asarray(Image.open(os.path.join(folder, r["picture"])).convert("RGB"))
        ids = np.asarray(Image.open(os.path.join(folder, r["ids"]["picture"])).convert("RGB"))
        p = r["points"]
        eL, eR = np.array(p["eyeL"]["px"]), np.array(p["eyeR"]["px"])
        d = float(np.hypot(*(eL - eR)))
        out_dir = (eL - eR) / d
        cheek_at = eL + np.array([0, 0.9 * d]) + 0.25 * d * out_dir
        hand_at = (np.array(p["handR"]["px"]) + np.array(p["holdR"]["px"])) / 2
        half = 0.3 * d
        cheek = box_mean(pic, ids, r["ids"]["legend"], cheek_at, half, is_head_skin)
        hand = box_mean(pic, ids, r["ids"]["legend"], hand_at, half, is_body_skin)
        row = {"picture": r["picture"], "asked": r["asked"], "eyesApartPx": round(d, 1), "cheek": cheek, "hand": hand}
        if cheek["pixels"] and hand["pixels"]:
            dl = [round(hand["lab"][i] - cheek["lab"][i], 2) for i in range(3)]
            row["handMinusCheekLab"] = dl
            row["deltaE76"] = round(float(np.linalg.norm(dl)), 2)
        rows[r["name"]] = row
        panels.append((label, r["name"], Image.fromarray(pic), cheek, hand, row))
    result["sets"][label] = {"folder": folder, "files": job["files"], "note": job.get("note", ""), "ready": job.get("ready"), "pictures": rows}
json.dump(result, open(os.path.join(out, "colour.json"), "w"), indent=1)

# the sheet: one row a set, one column a picture; each picture cut to the square that holds both boxes with room round them
names = [n for n in dict.fromkeys(p[1] for p in panels)]
cell, text_h = 500, 64
sheet = Image.new("RGB", (cell * len(names) + 68, (cell + text_h) * len(sets) + 22), (255, 255, 255))
d = ImageDraw.Draw(sheet)
for j, n in enumerate(names):
    d.text((68 + j * cell + 6, 6), f"picture: {n}", fill=(0, 0, 0), font=font)
for i, (label, _f) in enumerate(sets):
    d.text((4, 22 + i * (cell + text_h) + 6), label[:10], fill=(0, 0, 0), font=font)
    d.text((4, 22 + i * (cell + text_h) + 20), label[10:20], fill=(0, 0, 0), font=font)
    for j, n in enumerate(names):
        got = [p for p in panels if p[0] == label and p[1] == n]
        if not got:
            continue
        _l, _n, im, cheek, hand, row = got[0]
        dr = ImageDraw.Draw(im)
        for b, colour in ((cheek["box"], (0, 255, 255)), (hand["box"], (255, 255, 0))):
            if b[2] > b[0] and b[3] > b[1]:
                dr.rectangle([b[0] - 1, b[1] - 1, b[2], b[3]], outline=colour, width=2)
        s = cell / im.width
        im = im.resize((cell, round(im.height * s)), Image.LANCZOS).crop((0, 0, cell, cell))
        x, y = 68 + j * cell, 22 + i * (cell + text_h)
        sheet.paste(im, (x, y))
        line = lambda k, v: f"{k}: {v['pixels']} px, RGB {v.get('rgb')}, Lab {v.get('lab')}, at 255: {v.get('at255')}" if v["pixels"] else f"{k}: not in this picture"
        d.text((x + 4, y + cell + 2), line("cheek (cyan)", cheek), fill=(0, 0, 0), font=font)
        d.text((x + 4, y + cell + 16), line("hand (yellow)", hand), fill=(0, 0, 0), font=font)
        d.text((x + 4, y + cell + 30), f"hand minus cheek L*, a*, b*: {row.get('handMinusCheekLab')}  dE76 {row.get('deltaE76')}", fill=(0, 0, 0), font=font)
        d.text((x + 4, y + cell + 44), f"files: {result['sets'][label]['note'] or result['sets'][label]['files']}"[:82], fill=(0, 0, 0), font=font)
if sheet.width > 1568:
    sheet = sheet.resize((1568, round(sheet.height * 1568 / sheet.width)), Image.LANCZOS)
sheet.save(os.path.join(out, "colour.jpg"), quality=90)
print(json.dumps({k: {n: {"cheek": r["cheek"].get("rgb"), "hand": r["hand"].get("rgb"), "cheekLab": r["cheek"].get("lab"), "handLab": r["hand"].get("lab"), "handMinusCheekLab": r.get("handMinusCheekLab"), "dE76": r.get("deltaE76"), "px": [r["cheek"]["pixels"], r["hand"]["pixels"]], "at255": [r["cheek"].get("at255"), r["hand"].get("at255")]} for n, r in v["pictures"].items()} for k, v in result["sets"].items()}, indent=1))
print(f"bench.colour: {out}/colour.jpg {sheet.size[0]} x {sheet.size[1]}, colour.json")
