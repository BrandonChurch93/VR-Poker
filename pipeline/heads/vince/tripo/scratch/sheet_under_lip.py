#!/usr/bin/env python3
"""sheet_under_lip.py <out.png> <key.json>: the blind sheet of under_lip_normals_sheet.plan.txt (lead's B5881 (3)). Kinds: rest, the
laugh's peak, the spoken tick (C6.07, tick 14) x close, seat x film, rough. Three cells a row, 480 x 300 px cut at drawn size from
1280 x 720 stills in hand (no draw, no scaling): a copy of the approved face (read from /dev/shm/f2/f2.png, deleted after) at the
left, then the placed pair and the make, the side by lot. A kind whose two cells are px for px one picture is left out and named.
One row shows an earlier row with its sides changed; one null row shows one picture twice. Rows' order by lot. All lots by
os.urandom. The key is written outside the tree and goes to the lead alone. Nothing on the sheet but the rows' numbers."""
import sys, os, json, hashlib
from PIL import Image, ImageDraw
OUT, KEY = sys.argv[1], sys.argv[2]
CW, CH = 480, 300
WHO = {"placed": {"film": "/tmp/vh/lower4/drawB", "rough": "/tmp/vh/normals/draw1_rough_placed"}, "make": {"film": "/tmp/vh/normals/draw3_film_made", "rough": "/tmp/vh/normals/draw2_rough_made"}}
F2 = {"rest": (600, 585), "laugh": (1810, 565), "speak_t14": (600, 585)}
CUT = {"close_rest": (580, 477), "close_laugh": (512, 508), "close_speak_t14": (582, 498), "seat_rest": (640, 366), "seat_laugh": (640, 366), "seat_speak_t14": (640, 366)}
KINDS = {"%s, %s, %s" % (v, f, t): (t, "%s_%s" % (v, f)) for t in ("film", "rough") for v in ("close", "seat") for f in ("rest", "laugh", "speak_t14")}
def rnd(n):
    while True:
        b = os.urandom(1)[0]
        if b < 256 - 256 % n: return b % n
def shuffle(a):
    a = list(a)
    for i in range(len(a) - 1, 0, -1):
        j = rnd(i + 1); a[i], a[j] = a[j], a[i]
    return a
def path(who, kind): t, f = KINDS[kind]; return "%s/vince_%s_%s.png" % (WHO[who][t], t, f)
def cut(p, cx, cy, size=(1280, 720)):
    im = Image.open(p).convert("RGB"); x0, y0 = cx - CW // 2, cy - CH // 2
    assert im.size == size and 0 <= x0 and 0 <= y0 and x0 + CW <= im.width and y0 + CH <= im.height, (p, im.size, x0, y0)
    return im.crop((x0, y0, x0 + CW, y0 + CH)), [x0, y0, x0 + CW, y0 + CH], list(im.size)
cellOf = lambda who, kind: cut(path(who, kind), *CUT[KINDS[kind][1]])
leftOut = [k for k in KINDS if cellOf("placed", k)[0].tobytes() == cellOf("make", k)[0].tobytes()]; kinds = [k for k in KINDS if k not in leftOut]
two = ("make", "placed"); draws = 0
while True:
    draws += 1; pairs = []
    for k in kinds:
        a = rnd(2); pairs.append({"kind": k, "M": two[a], "R": two[1 - a]})
    again = pairs[rnd(len(pairs))]
    extra = [{"kind": again["kind"], "M": again["R"], "R": again["M"], "sidesChanged": True}]
    nk = kinds[rnd(len(kinds))]; nf = two[rnd(2)]
    extra.append({"kind": nk, "M": nf, "R": nf, "null": True})
    rows = shuffle(pairs + extra)
    # the changed row comes after the row it shows again
    ia = [i for i, r in enumerate(rows) if r is again][0]; ic = [i for i, r in enumerate(rows) if r.get("sidesChanged")][0]
    if len({r["M"] for r in pairs}) == 2 and ia < ic: break
GAP, LEFT, TOP = 12, 44, 12
W = LEFT + 3 * CW + 2 * GAP + GAP; H = TOP + len(rows) * (CH + GAP)
sheet = Image.new("RGB", (W, H), (128, 128, 128)); d = ImageDraw.Draw(sheet); f2 = Image.open("/dev/shm/f2/f2.png").convert("RGB"); assert f2.size == (2400, 1792)
key = {"sheet": os.path.basename(OUT), "lotDraws": draws, "cellPx": [CW, CH], "columns": ["the approved copy (R4 F2)", "middle", "right"], "leftOutNotAPair": leftOut, "pairs": len(kinds), "rows": []}; shown = {}
for n, r in enumerate(rows, 1):
    y = TOP + (n - 1) * (CH + GAP); d.text((14, y + CH // 2 - 5), str(n), fill=(255, 255, 255))
    t, f = KINDS[r["kind"]]; fx, fy = F2[f.split("_", 1)[1]]; x0, y0 = fx - CW // 2, fy - CH // 2
    sheet.paste(f2.crop((x0, y0, x0 + CW, y0 + CH)), (LEFT, y))
    rec = {"row": n, "kind": r["kind"], "middle": r["M"], "right": r["R"], "null": bool(r.get("null")), "sidesChanged": bool(r.get("sidesChanged")), "approvedCut": [x0, y0, x0 + CW, y0 + CH]}
    cells = []
    for i, col in enumerate(["M", "R"]):
        p = path(r[col], r["kind"]); im, box, size = cellOf(r[col], r["kind"]); cells.append(im.tobytes())
        sheet.paste(im, (LEFT + (i + 1) * (CW + GAP), y))
        rec[("middle" if col == "M" else "right") + "Still"] = {"file": p, "sha256": hashlib.sha256(open(p, "rb").read()).hexdigest(), "px": size, "cut": box}
    rec["theTwoCellsPxForPx"] = cells[0] == cells[1]; assert rec["theTwoCellsPxForPx"] == rec["null"], rec
    rec["pxThatDifferInTheCells"] = sum(1 for i in range(0, len(cells[0]), 3) if cells[0][i:i + 3] != cells[1][i:i + 3])
    shown[n] = (r, cells); key["rows"].append(rec)
for n, (r, cells) in shown.items():
    if r.get("sidesChanged"):
        m = [k for k, (q, c) in shown.items() if q["kind"] == r["kind"] and not q.get("sidesChanged") and not q.get("null")]
        assert len(m) == 1 and m[0] < n and shown[m[0]][1][0] == cells[1] and shown[m[0]][1][1] == cells[0], (n, m)
        key["rows"][n - 1]["showsRowAgain"] = m[0]; key["rows"][n - 1]["pxForPxWithSidesChanged"] = True
sheet.save(OUT, optimize=True); b = open(OUT, "rb").read()
key.update({"bytes": len(b), "sha256": hashlib.sha256(b).hexdigest(), "px": [W, H]}); json.dump(key, open(KEY, "w"), indent=1)
print(json.dumps({"bytes": len(b), "sha256": key["sha256"], "px": [W, H], "rows": len(rows), "pairs": len(kinds), "leftOutNotAPair": leftOut, "lotDraws": draws, "leastPxThatDifferInAPair": min(r["pxThatDifferInTheCells"] for r in key["rows"] if not r["null"])}))
