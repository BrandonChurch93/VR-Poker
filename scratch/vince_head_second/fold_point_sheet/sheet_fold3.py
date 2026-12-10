#!/usr/bin/env python3
"""sheet_fold3.py <out.png> <key.json>: the blind sheet of the make "rough fold point" with way (a) as a third cell kind, as
fold_sheet_3.plan.txt says it. 12 pairs (rough x rest, laugh C6.21 tick 60, C6.07 tick 14 x close and the seat x two pairings:
(i) the added point's make beside the placed, (ii) the added point's make beside way (a)'s make); one null row; one row that
shows another row's two cells with their sides changed. Cells cut 640 x 400 at drawn size from 1280 x 720 stills in hand; no draw.
All lots by os.urandom. The key is written outside the tree and goes to the lead alone. Nothing on the sheet names a file."""
import sys, os, json, hashlib
from PIL import Image, ImageDraw
OUT, KEY = sys.argv[1], sys.argv[2]
CW, CH = 640, 400
WHO = {"placed": "/tmp/vh/foldnormal/draw/placed_rough", "the added point": "/tmp/vh/foldpoint/draw/make_rough",
       "way (a)": "/tmp/vh/foldnormal/draw/make_rough"}
PAIRINGS = {"(i)": ("the added point", "placed"), "(ii)": ("the added point", "way (a)")}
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
    return "%s/vince_rough_%s_%s.png" % (WHO[who], eye, f)
def cut(path, cx, cy):
    im = Image.open(path).convert("RGB")
    x0, y0 = cx - CW // 2, cy - CH // 2
    assert im.size == (1280, 720) and 0 <= x0 and 0 <= y0 and x0 + CW <= im.width and y0 + CH <= im.height, (path, im.size, x0, y0)
    return im.crop((x0, y0, x0 + CW, y0 + CH)), [x0, y0, x0 + CW, y0 + CH], list(im.size)
draws = 0
while True:
    draws += 1
    pairs = []
    for pname, two in PAIRINGS.items():
        for k in KINDS:
            a = rnd(2)
            pairs.append({"kind": k, "pairing": pname, "A": two[a], "B": two[1 - a]})
    again = pairs[rnd(len(pairs))]
    extra = [{"kind": again["kind"], "pairing": again["pairing"], "A": again["B"], "B": again["A"], "sidesChanged": True}]
    nk = list(KINDS)[rnd(len(KINDS))]; nf = list(WHO)[rnd(len(WHO))]
    extra.append({"kind": nk, "pairing": "null", "A": nf, "B": nf, "null": True})
    rows = shuffle(pairs + extra)
    if all(len({r["A"] for r in pairs if r["pairing"] == p}) == 2 for p in PAIRINGS):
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
    rec = {"row": n, "kind": r["kind"], "pairing": r["pairing"], "A": r["A"], "B": r["B"], "null": bool(r.get("null")),
           "sidesChanged": bool(r.get("sidesChanged"))}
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
        m = [k for k, (q, c) in shown.items() if q["kind"] == r["kind"] and q["pairing"] == r["pairing"] and not q.get("sidesChanged")]
        assert len(m) == 1 and shown[m[0]][1][0] == cells[1] and shown[m[0]][1][1] == cells[0], (n, m)
        key["rows"][n - 1]["showsRowAgain"] = m[0]; key["rows"][n - 1]["pxForPxWithSidesChanged"] = True
sheet.save(OUT, optimize=True)
b = open(OUT, "rb").read()
key.update({"bytes": len(b), "sha256": hashlib.sha256(b).hexdigest(), "px": [W, H]})
json.dump(key, open(KEY, "w"), indent=1)
print(json.dumps({"bytes": len(b), "sha256": key["sha256"], "px": [W, H], "rows": len(rows), "lotDraws": draws}))
