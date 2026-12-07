#!/usr/bin/env python3
"""Step (b) of the table's draws (B1295 (2)): the stills of two trees set side by side, and the pixels that differ.

  python3 pipeline/look/bench/table_pass40/sheets.py --left DIR --right DIR --left-is TEXT --right-is TEXT
      --heads TEXT --out pipeline/look/bench/table_pass40

DIR is a folder draw.sh wrote (out/work/table_pass40/<name> of a tree). In every sheet the left half is --left's
still and the right half --right's; no sheet carries a word. Which tree is which is in each sheet's record.
  seat_lamp_on.jpg, seat_lamp_out.jpg   the seat view (room.v1): each box of crops.json at 3x, left beside right
  near_left.jpg, near_right.jpg         the two views from over the player's edge of the felt, lamp on, the whole
                                        still, left beside right
  counts.json                           for every still: the pixels that differ at all, by more than 2 of 255
                                        and by more than 8 of 255 in any channel, the largest difference, and
                                        the box the differing pixels lie in; read from the PNG stills
The sheets are JPEG at quality 90 (B909 (6)); no number in a record is read from a sheet's pixels.
"""
import argparse, hashlib, json, os, sys
from PIL import Image, ImageChops

p = argparse.ArgumentParser()
p.add_argument("--left", required=True)
p.add_argument("--right", required=True)
p.add_argument("--left-is", required=True, help="what the left tree is, for the records")
p.add_argument("--right-is", required=True, help="what the right tree is, for the records")
p.add_argument("--heads", required=True, help="the heads' branch commit both trees carry (B1181)")
p.add_argument("--out", required=True)
a = p.parse_args()
here = os.path.dirname(os.path.abspath(__file__))
crops = json.load(open(os.path.join(here, "crops.json")))
GAP = 12
GROUND = (24, 24, 24)

def record_of(d, name):
    r = json.load(open(os.path.join(d, name + ".png.record.json")))
    return r

def sha(path):
    return hashlib.sha256(open(path, "rb").read()).hexdigest()

stills = ["v1_lamp1", "v1_lamp0", "v2_lamp1", "v3_lamp1", "nearl_lamp1", "nearr_lamp1"]
counts = {}
trees = {}
for side, d in (("left", a.left), ("right", a.right)):
    trees[side] = json.load(open(os.path.join(d, "tree.json")))
    for s in stills:
        short = record_of(d, s)["commit"]
        if "+changes" in short or not trees[side]["commit"].startswith(short):
            sys.exit(f"{side}: {s} is of {short}, not of {trees[side]['commit']} with nothing changed")

def differ(x, y):
    d = ImageChops.difference(x.convert("RGB"), y.convert("RGB"))
    r, g, b = d.split()
    most = ImageChops.lighter(ImageChops.lighter(r, g), b)
    hist = most.histogram()
    total = x.size[0] * x.size[1]
    any_ = total - hist[0]
    over2 = sum(hist[3:])
    over8 = sum(hist[9:])
    largest = max(i for i, n in enumerate(hist) if n) if any_ else 0
    box = most.point(lambda v: 255 if v else 0).getbbox()
    return {"pixels": total, "differ": any_, "differByMoreThan2Of255": over2, "differByMoreThan8Of255": over8, "largestOf255": largest, "boxOfTheDifferent": list(box) if box else None}

for s in stills:
    x = Image.open(os.path.join(a.left, s + ".png"))
    y = Image.open(os.path.join(a.right, s + ".png"))
    counts[s] = differ(x, y)
    counts[s]["leftSha256"] = sha(os.path.join(a.left, s + ".png"))
    counts[s]["rightSha256"] = sha(os.path.join(a.right, s + ".png"))
again = os.path.join(a.left, "v1_lamp1_again.png")
if os.path.exists(again):
    counts["v1_lamp1, the left tree drawn twice"] = differ(Image.open(os.path.join(a.left, "v1_lamp1.png")), Image.open(again))

os.makedirs(a.out, exist_ok=True)
written = []

def save(img, name, what):
    path = os.path.join(a.out, name)
    img.save(path, "JPEG", quality=90)
    json.dump({
        "what": what,
        "left": {"tree": trees["left"], "note": a.left_is},
        "right": {"tree": trees["right"], "note": a.right_is},
        "commit": trees["right"]["commit"],
        "tier": "rough", "format": "1280x720", "preset": "hand.before-draw", "frame": 33,
        "heads": a.heads,
        "madeBy": "pipeline/look/bench/table_pass40/draw.sh in each tree, then sheets.py",
        "numbers": "none is read from this JPEG's pixels; counts.json is read from the PNG stills",
    }, open(path + ".record.json", "w"), indent=1)
    written.append(name)

for lamp, word in (("1", "on"), ("0", "out")):
    x = Image.open(os.path.join(a.left, f"v1_lamp{lamp}.png")).convert("RGB")
    y = Image.open(os.path.join(a.right, f"v1_lamp{lamp}.png")).convert("RGB")
    rows = []
    for c in crops["seat"]:
        bx, by, bw, bh = c["box"]
        pair = []
        for im in (x, y):
            pair.append(im.crop((bx, by, bx + bw, by + bh)).resize((bw * 3, bh * 3), Image.LANCZOS))
        rows.append(pair)
    w = max(r[0].size[0] for r in rows) * 2 + GAP * 3
    h = sum(r[0].size[1] for r in rows) + GAP * (len(rows) + 1)
    sheet = Image.new("RGB", (w, h), GROUND)
    yy = GAP
    for l, r in rows:
        sheet.paste(l, (GAP, yy))
        sheet.paste(r, (w // 2 + GAP // 2, yy))
        yy += l.size[1] + GAP
    save(sheet, f"seat_lamp_{word}.jpg", f"the seat view (room.v1), lamp {word}: " + "; ".join(c["what"] for c in crops["seat"]) + ", each at 3x, top to bottom; the left tree's still on the left, the right tree's on the right")

for name, out, what in (("nearl_lamp1", "near_left.jpg", "from 0.42 m over the player's edge of the felt toward his money, the rolls and the ashtray, lamp on"), ("nearr_lamp1", "near_right.jpg", "from 0.42 m over the player's edge of the felt toward the dice, the bottle and the lighter, lamp on")):
    nx = Image.open(os.path.join(a.left, name + ".png")).convert("RGB")
    ny = Image.open(os.path.join(a.right, name + ".png")).convert("RGB")
    sheet = Image.new("RGB", (nx.size[0] * 2 + GAP * 3, nx.size[1] + GAP * 2), GROUND)
    sheet.paste(nx, (GAP, GAP))
    sheet.paste(ny, (nx.size[0] + GAP * 2, GAP))
    save(sheet, out, what + "; the left tree's still on the left, the right tree's on the right")

json.dump({"left": {"tree": trees["left"], "note": a.left_is}, "right": {"tree": trees["right"], "note": a.right_is}, "heads": a.heads, "readFrom": "the PNG stills of draw.sh (out/work, not in the repo); their sha256 beside each count", "stills": counts}, open(os.path.join(a.out, "counts.json"), "w"), indent=1)
print(json.dumps(counts, indent=1))
print("wrote", ", ".join(written), "and counts.json")
