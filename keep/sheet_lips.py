#!/usr/bin/env python3
"""sheet_lips.py <out.png> <key.json>: the blind sheet of the trial "rest lips close" (lead's B5104 (3), B5110 (5), B5123 (2)).
Six kinds of row (rest seat, rest close, laugh's peak seat, laugh's peak close, widest speech shape seat and close), film,
pair n against the trial, and one null row that shows one cell twice; a copy of F2's cell at the left of the rest and laugh
rows. Every cell is cut from its still at drawn size (no scaling anywhere). Rows' order, which of the two stands at A in each
row, and the null row's kind and file are drawn by lot (os.urandom); the lot is drawn again if one file stands at A in every
row. The key is written outside the tree and goes to the lead alone. Nothing on the sheet names a cell's file."""
import sys, os, json, hashlib
from PIL import Image, ImageDraw

OUT, KEY = sys.argv[1], sys.argv[2]
S = "/tmp/vh/sheetL"
CW, CH = 640, 400
KINDS = {  # kind: (still name, cut's middle x, y in the still, F2 cell's middle in F2 or None)
    "rest, the seat":                 ("vince_film_seat1_rest.png", 1372, 790, (600, 585)),
    "rest, close":                    ("vince_film_cam_rest.png", 668, 372, (600, 585)),
    "laugh's peak, the seat":         ("vince_film_seat1_laugh_t60.png", 1350, 790, (1810, 565)),
    "laugh's peak, close":            ("vince_film_cam_laugh_t60.png", 610, 385, (1810, 565)),
    "widest speech shape, the seat":  ("vince_film_seat1_aa.png", 1372, 790, None),
    "widest speech shape, close":     ("vince_film_cam_aa.png", 668, 410, None),
}
FILES = {"pair n": "n", "trial": "t"}


def rnd(n):
    while True:
        b = os.urandom(1)[0]
        if b < 256 - 256 % n:
            return b % n


def shuffle(a):
    a = list(a)
    for i in range(len(a) - 1, 0, -1):
        j = rnd(i + 1); a[i], a[j] = a[j], a[i]
    return a


def cut(path, cx, cy):
    im = Image.open(path).convert("RGB")
    x0, y0 = cx - CW // 2, cy - CH // 2
    assert 0 <= x0 and 0 <= y0 and x0 + CW <= im.width and y0 + CH <= im.height, (path, im.size)
    return im.crop((x0, y0, x0 + CW, y0 + CH)), [x0, y0, x0 + CW, y0 + CH], list(im.size)


draws = 0
while True:
    draws += 1
    rows = [{"kind": k, "A": shuffle(["pair n", "trial"])[0]} for k in KINDS]
    for r in rows:
        r["B"] = "trial" if r["A"] == "pair n" else "pair n"
    nk = list(KINDS)[rnd(len(KINDS))]; nf = ["pair n", "trial"][rnd(2)]
    rows.append({"kind": nk, "A": nf, "B": nf, "null": True})
    rows = shuffle(rows)
    a = {r["A"] for r in rows if not r.get("null")}
    if len(a) == 2:
        break

GAP, LEFT, TOP = 12, 44, 30
W = LEFT + 3 * CW + 2 * GAP + GAP; H = TOP + len(rows) * (CH + GAP)
sheet = Image.new("RGB", (W, H), (128, 128, 128)); d = ImageDraw.Draw(sheet)
for i, t in enumerate(["F2", "A", "B"]):
    d.text((LEFT + i * (CW + GAP) + CW // 2 - 6, 8), t, fill=(255, 255, 255))
f2 = Image.open("/dev/shm/f2/f2.png").convert("RGB")
key = {"sheet": os.path.basename(OUT), "lotDraws": draws, "cellPx": [CW, CH], "rows": []}
for n, r in enumerate(rows, 1):
    y = TOP + (n - 1) * (CH + GAP)
    d.text((14, y + CH // 2 - 5), str(n), fill=(255, 255, 255))
    name, cx, cy, f2at = KINDS[r["kind"]]
    rec = {"row": n, "kind": r["kind"], "A": r["A"], "B": r["B"], "null": bool(r.get("null"))}
    if f2at:
        x0, y0 = f2at[0] - CW // 2, f2at[1] - CH // 2
        sheet.paste(f2.crop((x0, y0, x0 + CW, y0 + CH)), (LEFT, y)); rec["F2cut"] = [x0, y0, x0 + CW, y0 + CH]
    else:
        rec["F2cut"] = None
    for i, col in enumerate(["A", "B"]):
        p = f"{S}/{FILES[r[col]]}/{name}"
        im, box, size = cut(p, cx, cy)
        sheet.paste(im, (LEFT + (i + 1) * (CW + GAP), y))
        rec[col + "still"] = {"file": p, "sha256": hashlib.sha256(open(p, "rb").read()).hexdigest(), "px": size, "cut": box}
    key["rows"].append(rec)
sheet.save(OUT, optimize=True)
b = open(OUT, "rb").read()
key.update({"bytes": len(b), "sha256": hashlib.sha256(b).hexdigest(), "px": [W, H]})
json.dump(key, open(KEY, "w"), indent=1)
print(json.dumps({"bytes": len(b), "sha256": key["sha256"], "px": [W, H], "rows": len(rows), "lotDraws": draws}))
