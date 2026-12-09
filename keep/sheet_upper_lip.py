#!/usr/bin/env python3
"""sheet_upper_lip.py <out.png> <key.json> [close]: the blind sheet of the second form of means (a), the upper lip's red at
rest (lead's B5369 (6), B5388 (5), B5409 (4)). Kinds of row: rest from seat1 (film, rough), the laugh's peak from the 13.3
degree camera (film, rough) and, with the word close, rest from the 13.3 degree camera (film, rough); the placed pair against
the second form; and one null row that shows one cell twice (both cells the same picture px for px); a copy of F2's cell at
the left of every row. Every cell is cut from its still at drawn size (no scaling anywhere). The rows' order, which of the
two stands at A in each row, and the null row's kind and file are drawn by lot (os.urandom); the lot is drawn again if one
file stands at A in every row. The key is written outside the tree and goes to the lead alone. Nothing on the sheet names a
cell's file, and no word on it asks anything. The copy of F2 is read from /dev/shm/f2/f2.png and deleted after."""
import sys, os, json, hashlib
from PIL import Image, ImageDraw

OUT, KEY = sys.argv[1], sys.argv[2]; CLOSE = len(sys.argv) > 3 and sys.argv[3] == "close"
CW, CH = 640, 400
P = {"placed pair": {"rest": "/tmp/vh/lit/%s/vince_%s_cam_rest.png", "laugh": "/tmp/vh/sr/lit/vince_%s_cam_laugh.png", "close": "/tmp/vh/sheetU/n/vince_%s_cam_rest.png"},
     "second form": {"rest": "/tmp/vh/ulr2/rest/%s/vince_%s_cam_rest.png", "laugh": "/tmp/vh/ulr2/t/lit/vince_%s_cam_laugh.png", "close": "/tmp/vh/sheetU/t/vince_%s_cam_rest.png"}}
KINDS = {}  # kind: (which still, tier, cut's middle x, y in the still, F2 cell's middle in F2)
for tier in ("film", "rough"):
    KINDS["rest, the seat, %s" % tier] = ("rest", tier, 644, 366, (600, 585))
    KINDS["laugh's peak, close, %s" % tier] = ("laugh", tier, 545, 470, (1810, 565))
    if CLOSE: KINDS["rest, close, %s" % tier] = ("close", tier, int(os.environ.get("CLOSE_X", 640)), int(os.environ.get("CLOSE_Y", 400)), (600, 585))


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
    which, tier = KINDS[kind][0], KINDS[kind][1]; p = P[who][which]; return p % ((tier, tier) if p.count("%s") == 2 else tier)


def cut(path, cx, cy):
    im = Image.open(path).convert("RGB")
    x0, y0 = cx - CW // 2, cy - CH // 2
    assert 0 <= x0 and 0 <= y0 and x0 + CW <= im.width and y0 + CH <= im.height, (path, im.size, x0, y0)
    return im.crop((x0, y0, x0 + CW, y0 + CH)), [x0, y0, x0 + CW, y0 + CH], list(im.size)


draws = 0
while True:
    draws += 1
    rows = [{"kind": k, "A": shuffle(["placed pair", "second form"])[0]} for k in KINDS]
    for r in rows:
        r["B"] = "second form" if r["A"] == "placed pair" else "placed pair"
    nk = list(KINDS)[rnd(len(KINDS))]; nf = ["placed pair", "second form"][rnd(2)]
    rows.append({"kind": nk, "A": nf, "B": nf, "null": True})
    rows = shuffle(rows)
    if len({r["A"] for r in rows if not r.get("null")}) == 2:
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
    which, tier, cx, cy, f2at = KINDS[r["kind"]]
    rec = {"row": n, "kind": r["kind"], "A": r["A"], "B": r["B"], "null": bool(r.get("null"))}
    x0, y0 = f2at[0] - CW // 2, f2at[1] - CH // 2
    sheet.paste(f2.crop((x0, y0, x0 + CW, y0 + CH)), (LEFT, y)); rec["F2cut"] = [x0, y0, x0 + CW, y0 + CH]
    cells = []
    for i, col in enumerate(["A", "B"]):
        p = still(r[col], r["kind"])
        im, box, size = cut(p, cx, cy); cells.append(im.tobytes())
        sheet.paste(im, (LEFT + (i + 1) * (CW + GAP), y))
        rec[col + "still"] = {"file": p, "sha256": hashlib.sha256(open(p, "rb").read()).hexdigest(), "px": size, "cut": box}
    rec["theTwoCellsPxForPx"] = cells[0] == cells[1]; assert rec["theTwoCellsPxForPx"] == rec["null"], rec
    key["rows"].append(rec)
sheet.save(OUT, optimize=True)
b = open(OUT, "rb").read()
key.update({"bytes": len(b), "sha256": hashlib.sha256(b).hexdigest(), "px": [W, H]})
json.dump(key, open(KEY, "w"), indent=1)
print(json.dumps({"bytes": len(b), "sha256": key["sha256"], "px": [W, H], "rows": len(rows), "lotDraws": draws}))
