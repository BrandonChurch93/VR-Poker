#!/usr/bin/env python3
"""sheet_lower4.py <out.png> <key.json>: the blind sheet of lower_four_sheet_1.plan.txt. 7 pairs (film; close: rest, smile, laugh,
speech; seat: rest, smile, laugh), the made beside the placed, side by lot; one row that shows another row's two cells with their
sides changed; one null row. Cells cut 640 x 400 at drawn size from 1280 x 720 stills in hand; no draw. All lots by os.urandom.
The key is written outside the tree and stays with the builder. Nothing on the sheet but the rows' numbers."""
import sys, os, json, hashlib
from PIL import Image, ImageDraw
OUT, KEY = sys.argv[1], sys.argv[2]
CW, CH = 640, 400
WHO = {"placed": "/tmp/vh/restteeth/drawA", "made": "/tmp/vh/lower4/drawB"}
KINDS = {"close, rest": ("close_rest", 580, 477), "close, smile": ("close_smile", 510, 462), "close, laugh": ("close_laugh", 512, 508),
         "close, speech": ("close_speak_t14", 582, 498), "seat, rest": ("seat_rest", 640, 366), "seat, smile": ("seat_smile", 640, 366),
         "seat, laugh": ("seat_laugh", 640, 366)}
def rnd(n):
    while True:
        b = os.urandom(1)[0]
        if b < 256 - 256 % n: return b % n
def shuffle(a):
    a = list(a)
    for i in range(len(a) - 1, 0, -1):
        j = rnd(i + 1); a[i], a[j] = a[j], a[i]
    return a
def cut(path, cx, cy):
    im = Image.open(path).convert("RGB"); x0, y0 = cx - CW // 2, cy - CH // 2
    assert im.size == (1280, 720) and 0 <= x0 and 0 <= y0 and x0 + CW <= im.width and y0 + CH <= im.height, (path, im.size, x0, y0)
    return im.crop((x0, y0, x0 + CW, y0 + CH)), [x0, y0, x0 + CW, y0 + CH], list(im.size)
two = ("made", "placed"); draws = 0
while True:
    draws += 1; pairs = []
    for k in KINDS:
        a = rnd(2); pairs.append({"kind": k, "L": two[a], "R": two[1 - a]})
    again = pairs[rnd(len(pairs))]
    extra = [{"kind": again["kind"], "L": again["R"], "R": again["L"], "sidesChanged": True}]
    nk = list(KINDS)[rnd(len(KINDS))]; nf = list(WHO)[rnd(len(WHO))]
    extra.append({"kind": nk, "L": nf, "R": nf, "null": True})
    rows = shuffle(pairs + extra)
    if len({r["L"] for r in pairs}) == 2: break
GAP, LEFT, TOP = 12, 44, 12
W = LEFT + 2 * CW + GAP + GAP; H = TOP + len(rows) * (CH + GAP)
sheet = Image.new("RGB", (W, H), (128, 128, 128)); d = ImageDraw.Draw(sheet)
key = {"sheet": os.path.basename(OUT), "lotDraws": draws, "cellPx": [CW, CH], "rows": []}; shown = {}
for n, r in enumerate(rows, 1):
    y = TOP + (n - 1) * (CH + GAP); d.text((14, y + CH // 2 - 5), str(n), fill=(255, 255, 255))
    f, cx, cy = KINDS[r["kind"]]
    rec = {"row": n, "kind": r["kind"], "left": r["L"], "right": r["R"], "null": bool(r.get("null")), "sidesChanged": bool(r.get("sidesChanged"))}
    cells = []
    for i, col in enumerate(["L", "R"]):
        p = "%s/vince_film_%s.png" % (WHO[r[col]], f); im, box, size = cut(p, cx, cy); cells.append(im.tobytes())
        sheet.paste(im, (LEFT + i * (CW + GAP), y))
        rec[("left" if col == "L" else "right") + "Still"] = {"file": p, "sha256": hashlib.sha256(open(p, "rb").read()).hexdigest(), "px": size, "cut": box}
    rec["theTwoCellsPxForPx"] = cells[0] == cells[1]; assert rec["theTwoCellsPxForPx"] == rec["null"], rec
    rec["pxThatDifferInTheCells"] = sum(1 for i in range(0, len(cells[0]), 3) if cells[0][i:i + 3] != cells[1][i:i + 3])
    shown[n] = (r, cells); key["rows"].append(rec)
for n, (r, cells) in shown.items():
    if r.get("sidesChanged"):
        m = [k for k, (q, c) in shown.items() if q["kind"] == r["kind"] and not q.get("sidesChanged") and not q.get("null")]
        assert len(m) == 1 and shown[m[0]][1][0] == cells[1] and shown[m[0]][1][1] == cells[0], (n, m)
        key["rows"][n - 1]["showsRowAgain"] = m[0]; key["rows"][n - 1]["pxForPxWithSidesChanged"] = True
sheet.save(OUT, optimize=True); b = open(OUT, "rb").read()
key.update({"bytes": len(b), "sha256": hashlib.sha256(b).hexdigest(), "px": [W, H]}); json.dump(key, open(KEY, "w"), indent=1)
print(json.dumps({"bytes": len(b), "sha256": key["sha256"], "px": [W, H], "rows": len(rows), "lotDraws": draws}))
