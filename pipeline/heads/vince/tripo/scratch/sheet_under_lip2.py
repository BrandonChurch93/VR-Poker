#!/usr/bin/env python3
"""sheet_under_lip2.py <out.png> <key.json> <seed file>: the SECOND blind sheet of under_lip_normals_sheet2.plan.txt (lead's B5898 (2)).
The first sheet's tool (sheet_under_lip.py) in everything but the lot: the same stills, the same cuts of 480 x 300 px at drawn
size, the same copy of the approved face (read from /dev/shm/f2/f2.png, deleted after) at the left, the same kinds, the kind whose
two cells are px for px one picture left out by name (the tool stops if the pairs are not 11). THE LOT is by the plan's rule from
the seed alone and is drawn ONCE: the make stands in the middle in P // 2 + (a lot among 2) of the P pairs. The tool stops if the
seed's sha256 is not the one the plan pushed. The key (with the seed) is written outside the tree and goes to the lead alone.
Nothing on the sheet but the rows' numbers."""
import sys, os, json, hashlib
from PIL import Image, ImageDraw
OUT, KEY = sys.argv[1], sys.argv[2]
CW, CH = 480, 300
WHO = {"placed": {"film": "/tmp/vh/lower4/drawB", "rough": "/tmp/vh/normals/draw1_rough_placed"}, "make": {"film": "/tmp/vh/normals/draw3_film_made", "rough": "/tmp/vh/normals/draw2_rough_made"}}
F2 = {"rest": (600, 585), "laugh": (1810, 565), "speak_t14": (600, 585)}
CUT = {"close_rest": (580, 477), "close_laugh": (512, 508), "close_speak_t14": (582, 498), "seat_rest": (640, 366), "seat_laugh": (640, 366), "seat_speak_t14": (640, 366)}
KINDS = {"%s, %s, %s" % (v, f, t): (t, "%s_%s" % (v, f)) for t in ("film", "rough") for v in ("close", "seat") for f in ("rest", "laugh", "speak_t14")}
SEED = open(sys.argv[3]).read(); assert len(SEED) == 32 and hashlib.sha256(SEED.encode()).hexdigest() == "1da83446e2abe622a348defeae18916db9732b5201b110bfd03e326ec05946cd", "the seed is not the one under seal"
def stream():
    i = 0
    while True:
        for b in hashlib.sha256(("%s:%d" % (SEED, i)).encode()).digest(): yield b
        i += 1
BYTES = stream()
def rnd(n):
    while True:
        b = next(BYTES)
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
two = ("make", "placed"); draws = 1; P = len(kinds); assert P == 11, (P, leftOut)
mid = P // 2 + (rnd(2) if P % 2 else 0)
sides = shuffle(["make"] * mid + ["placed"] * (P - mid))
pairs = [{"kind": k, "M": m, "R": "placed" if m == "make" else "make"} for k, m in zip(kinds, sides)]
again = pairs[rnd(P)]
extra = [{"kind": again["kind"], "M": again["R"], "R": again["M"], "sidesChanged": True}]
nk = kinds[rnd(P)]; nf = two[rnd(2)]
extra.append({"kind": nk, "M": nf, "R": nf, "null": True})
rows = shuffle(pairs + extra)
ia = [i for i, r in enumerate(rows) if r is again][0]; ic = [i for i, r in enumerate(rows) if r.get("sidesChanged")][0]
if ic < ia: rows[ia], rows[ic] = rows[ic], rows[ia]
assert sum(r["M"] == "make" for r in pairs) in (P // 2, P // 2 + P % 2)
GAP, LEFT, TOP = 12, 44, 12
W = LEFT + 3 * CW + 2 * GAP + GAP; H = TOP + len(rows) * (CH + GAP)
sheet = Image.new("RGB", (W, H), (128, 128, 128)); d = ImageDraw.Draw(sheet); f2 = Image.open("/dev/shm/f2/f2.png").convert("RGB"); assert f2.size == (2400, 1792)
key = {"sheet": os.path.basename(OUT), "seed": SEED, "makeInTheMiddleOfPairs": sum(r["M"] == "make" for r in pairs), "lotDraws": draws, "cellPx": [CW, CH], "columns": ["the approved copy (R4 F2)", "middle", "right"], "leftOutNotAPair": leftOut, "pairs": len(kinds), "rows": []}; shown = {}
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
