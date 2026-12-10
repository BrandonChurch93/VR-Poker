#!/usr/bin/env python3
"""sheet_fold.py <out.png> <key.json>: the blind sheet of the make "rough fold normal", as fold_sheet_2.plan.txt says it (sheet_fold.py of the first sheet with the stills folder changed and nothing else). Six pairs
(rough x rest, laugh C6.21 tick 60, C6.07 tick 14 x close and the seat): the made rough beside the placed; one null row; one
row that shows another row's two cells with their sides changed. Cells cut 640 x 400 at drawn size from 1280 x 720 stills.
All lots by os.urandom. The key is written outside the tree and goes to the lead alone. Nothing on the sheet names a file."""
import sys, os, json, hashlib
from PIL import Image, ImageDraw
OUT, KEY = sys.argv[1], sys.argv[2]
CW, CH = 640, 400
D = "/tmp/vh/foldnormal/draw"
WHO = {"placed": "placed_rough", "the make": "make_rough"}
FACE = {"the page's rest": "rest", "the page's laugh": "laugh", "the spoken frame": "speak_t14"}
CUT = {("rest", "close"): (598, 470), ("laugh", "close"): (545, 470), ("speak_t14", "close"): (598, 470)}
KINDS = {}
for fname, f in FACE.items():
    for eye in ("close", "seat"):
        cx, cy = CUT.get((f, eye), (644, 366))
        KINDS["%s, %s, rough" % (fname, "close" if eye == "close" else "the seat")] = (f, eye, cx, cy)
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
def still(who, kind):
    f, eye = KINDS[kind][:2]
    return "%s/%s/vince_rough_%s_%s.png" % (D, WHO[who], eye, f)
def cut(path, cx, cy):
    im = Image.open(path).convert("RGB")
    x0, y0 = cx - CW // 2, cy - CH // 2
    assert im.size == (1280, 720) and 0 <= x0 and 0 <= y0 and x0 + CW <= im.width and y0 + CH <= im.height, (path, im.size, x0, y0)
    return im.crop((x0, y0, x0 + CW, y0 + CH)), [x0, y0, x0 + CW, y0 + CH], list(im.size)
draws = 0
while True:
    draws += 1
    rows = [{"kind": k, "A": ["placed", "the make"][rnd(2)]} for k in KINDS]
    for r in rows:
        r["B"] = "the make" if r["A"] == "placed" else "placed"
    again = rows[rnd(len(rows))]
    extra = [{"kind": again["kind"], "A": again["B"], "B": again["A"], "sidesChanged": True}]
    nk = list(KINDS)[rnd(len(KINDS))]; nf = ["placed", "the make"][rnd(2)]
    extra.append({"kind": nk, "A": nf, "B": nf, "null": True})
    pairs = rows
    rows = shuffle(rows + extra)
    if len({r["A"] for r in pairs}) == 2:
        break
GAP, LEFT, TOP = 12, 44, 30
W = LEFT + 2 * CW + GAP + GAP; H = TOP + len(rows) * (CH + GAP)
sheet = Image.new("RGB", (W, H), (128, 128, 128)); d = ImageDraw.Draw(sheet)
for i, t in enumerate(["A", "B"]):
    d.text((LEFT + i * (CW + GAP) + CW // 2 - 3, 8), t, fill=(255, 255, 255))
key = {"sheet": os.path.basename(OUT), "lotDraws": draws, "cellPx": [CW, CH], "rows": []}
shown = {}
for n, r in enumerate(rows, 1):
    y = TOP + (n - 1) * (CH + GAP)
    d.text((14, y + CH // 2 - 5), str(n), fill=(255, 255, 255))
    f, eye, cx, cy = KINDS[r["kind"]]
    rec = {"row": n, "kind": r["kind"], "A": r["A"], "B": r["B"], "null": bool(r.get("null")), "sidesChanged": bool(r.get("sidesChanged"))}
    cells = []
    for i, col in enumerate(["A", "B"]):
        p = still(r[col], r["kind"])
        im, box, size = cut(p, cx, cy); cells.append(im.tobytes())
        sheet.paste(im, (LEFT + i * (CW + GAP), y))
        rec[col + "still"] = {"file": p, "sha256": hashlib.sha256(open(p, "rb").read()).hexdigest(), "px": size, "cut": box}
    rec["theTwoCellsPxForPx"] = cells[0] == cells[1]; assert rec["theTwoCellsPxForPx"] == rec["null"], rec
    shown[n] = (r, cells)
    key["rows"].append(rec)
for n, (r, cells) in shown.items():
    if r.get("sidesChanged"):
        m = [k for k, (q, c) in shown.items() if q["kind"] == r["kind"] and not q.get("sidesChanged") and not q.get("null")]
        assert len(m) == 1 and shown[m[0]][1][0] == cells[1] and shown[m[0]][1][1] == cells[0], (n, m)
        key["rows"][n - 1]["showsRowAgain"] = m[0]; key["rows"][n - 1]["pxForPxWithSidesChanged"] = True
sheet.save(OUT, optimize=True)
b = open(OUT, "rb").read()
key.update({"bytes": len(b), "sha256": hashlib.sha256(b).hexdigest(), "px": [W, H]})
json.dump(key, open(KEY, "w"), indent=1)
print(json.dumps({"bytes": len(b), "sha256": key["sha256"], "px": [W, H], "rows": len(rows), "lotDraws": draws}))
