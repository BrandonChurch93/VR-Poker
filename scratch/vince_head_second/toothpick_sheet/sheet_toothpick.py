#!/usr/bin/env python3
"""sheet_toothpick.py <out.png> <key.json>: the blind sheet of the toothpick rest place trial (lead's B5540 (1)), as
toothpick_sheet.plan.txt says it. Twelve pairs (film and rough x the page's rest, the page's laugh C6.21 tick 60, the spoken
frame C6.07 tick 14 x close and the seat): the make beside the placed pair; one null row (one cell twice, px for px); one row
that shows another row's two cells with their sides changed; a copy of F2's cell at the left of every row. Every cell is cut
at drawn size from a 1280 x 720 still, no scaling. Rows' order, which stands at A, the null row's kind and file, and which
row is shown again with its sides changed: by lot (os.urandom); the lot is drawn again if one file stands at A in every pair.
The key is written outside the tree and goes to the lead alone. Nothing on the sheet names a cell's file; no word on it asks
anything. The copy of F2 is read from /dev/shm/f2/f2.png and deleted after."""
import sys, os, json, hashlib
from PIL import Image, ImageDraw

OUT, KEY = sys.argv[1], sys.argv[2]
CW, CH = 640, 400
D = "/tmp/vh/sheetT"
WHO = {"placed pair": "placed", "the make": "make"}
FACE = {"the page's rest": "rest", "the page's laugh": "laugh", "the spoken frame": "speak_t14"}
CUT = {("rest", "close"): (598, 470), ("laugh", "close"): (545, 470), ("speak_t14", "close"): (598, 470)}
F2AT = {"rest": (600, 585), "laugh": (1810, 565), "speak_t14": (600, 585)}
KINDS = {}
for tier in ("film", "rough"):
    for fname, f in FACE.items():
        for eye in ("close", "seat"):
            cx, cy = CUT.get((f, eye), (644, 366))
            KINDS["%s, %s, %s" % (fname, "close" if eye == "close" else "the seat", tier)] = (f, eye, tier, cx, cy, F2AT[f])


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
    f, eye, tier = KINDS[kind][:3]
    return "%s/%s_%s/vince_%s_%s_%s.png" % (D, WHO[who], tier, tier, eye, f)


def cut(path, cx, cy):
    im = Image.open(path).convert("RGB")
    x0, y0 = cx - CW // 2, cy - CH // 2
    assert im.size == (1280, 720) and 0 <= x0 and 0 <= y0 and x0 + CW <= im.width and y0 + CH <= im.height, (path, im.size, x0, y0)
    return im.crop((x0, y0, x0 + CW, y0 + CH)), [x0, y0, x0 + CW, y0 + CH], list(im.size)


draws = 0
while True:
    draws += 1
    rows = [{"kind": k, "A": shuffle(["placed pair", "the make"])[0]} for k in KINDS]
    for r in rows:
        r["B"] = "the make" if r["A"] == "placed pair" else "placed pair"
    again = rows[rnd(len(rows))]
    extra = [{"kind": again["kind"], "A": again["B"], "B": again["A"], "sidesChanged": True}]
    nk = list(KINDS)[rnd(len(KINDS))]; nf = ["placed pair", "the make"][rnd(2)]
    extra.append({"kind": nk, "A": nf, "B": nf, "null": True})
    pairs = rows
    rows = shuffle(rows + extra)
    if len({r["A"] for r in pairs}) == 2:
        break

GAP, LEFT, TOP = 12, 44, 30
W = LEFT + 3 * CW + 2 * GAP + GAP; H = TOP + len(rows) * (CH + GAP)
sheet = Image.new("RGB", (W, H), (128, 128, 128)); d = ImageDraw.Draw(sheet)
for i, t in enumerate(["F2", "A", "B"]):
    d.text((LEFT + i * (CW + GAP) + CW // 2 - 6, 8), t, fill=(255, 255, 255))
f2 = Image.open("/dev/shm/f2/f2.png").convert("RGB")
key = {"sheet": os.path.basename(OUT), "lotDraws": draws, "cellPx": [CW, CH], "rows": []}
shown = {}
for n, r in enumerate(rows, 1):
    y = TOP + (n - 1) * (CH + GAP)
    d.text((14, y + CH // 2 - 5), str(n), fill=(255, 255, 255))
    f, eye, tier, cx, cy, f2at = KINDS[r["kind"]]
    rec = {"row": n, "kind": r["kind"], "A": r["A"], "B": r["B"], "null": bool(r.get("null")), "sidesChanged": bool(r.get("sidesChanged"))}
    x0, y0 = f2at[0] - CW // 2, f2at[1] - CH // 2
    sheet.paste(f2.crop((x0, y0, x0 + CW, y0 + CH)), (LEFT, y)); rec["F2cut"] = [x0, y0, x0 + CW, y0 + CH]
    cells = []
    for i, col in enumerate(["A", "B"]):
        p = still(r[col], r["kind"])
        im, box, size = cut(p, cx, cy); cells.append(im.tobytes())
        sheet.paste(im, (LEFT + (i + 1) * (CW + GAP), y))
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
