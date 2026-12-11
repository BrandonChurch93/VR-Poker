#!/usr/bin/env python3
"""sheet_line_paint5.py lot <key.json> <seed file> | lay <out.png> <key.json>: the blind sheet of line_paint_5.sheet.plan.txt (lead's B5993).
lot: draws the lot ONCE by the plan's rule from the seed alone and writes it to the key file (which must not exist); no picture is opened but to
     check that no pair's two cells are px for px one picture. lay: reads the key's lot, lays the ONE PNG (two cells of 480 x 300 px a row cut at
     drawn size from 1280 x 720 stills, the same box in both cells; the rows' numbers and nothing else), checks the null row and the changed row
     px for px, and adds the PNG's bytes, sha256 and px and each cell's file, sha256 and count of px that differ to the key. Rough alone. No
     approved picture is read. The key (with the seed) lies outside the tree and goes to the lead alone. Run under ulimit -v 3000000, python3 -B."""
import sys, os, json, hashlib
from PIL import Image, ImageDraw
sys.dont_write_bytecode = True
CW, CH = 480, 300; SEAL = [l.strip() for l in open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "line_paint_5.sheet.plan.txt")) if l.startswith("sha256 of the seed's text")][0].split()[-1]
WHO = {"placed": {"join": "/tmp/vh/joinrest/L_C_rough", "bare": "/tmp/vh/normals/draw1_rough_placed", "smile": "/tmp/vh/linepaint4/S_rough_placed"},
       "make": {"join": "/tmp/vh/linepaint5/J_C_rough", "bare": "/tmp/vh/linepaint5/B_rough", "smile": "/tmp/vh/linepaint5/S_rough"}}
STATES = [("the join's rest", "join", "rest"), ("the bare rest", "bare", "rest"), ("the laugh's peak", "bare", "laugh"), ("the smile", "smile", "smile"), ("the spoken frame", "bare", "speak_t14")]
CUT = {("close", "the join's rest"): (580, 477), ("close", "the bare rest"): (580, 477), ("close", "the laugh's peak"): (512, 508), ("close", "the smile"): (545, 450), ("close", "the spoken frame"): (582, 498)}
KINDS = {"%s, %s" % (v, s): (v, s, d, f) for v in ("close", "seat") for s, d, f in STATES}; assert len(KINDS) == 10
assert all("references/approved" not in p for w in WHO.values() for p in w.values())
def path(who, kind): v, s, d, f = KINDS[kind]; return "%s/vince_rough_%s_%s.png" % (WHO[who][d], v, f)
def cut(p, cx, cy):
    im = Image.open(p).convert("RGB"); x0, y0 = cx - CW // 2, cy - CH // 2
    assert im.size == (1280, 720) and 0 <= x0 and 0 <= y0 and x0 + CW <= im.width and y0 + CH <= im.height, (p, im.size, x0, y0)
    return im.crop((x0, y0, x0 + CW, y0 + CH)), [x0, y0, x0 + CW, y0 + CH]
def cellOf(who, kind): v, s, d, f = KINDS[kind]; return cut(path(who, kind), *(CUT[(v, s)] if v == "close" else (640, 366)))
if sys.argv[1] == "lot":
    KEY = sys.argv[2]; assert not os.path.exists(KEY), "the key is there already: the lot is drawn once"
    SEED = open(sys.argv[3]).read(); assert len(SEED) == 32 and hashlib.sha256(SEED.encode()).hexdigest() == SEAL, "the seed is not the one under seal"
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
    kinds = list(KINDS); P = len(kinds); same = [k for k in kinds if cellOf("placed", k)[0].tobytes() == cellOf("make", k)[0].tobytes()]; assert not same, ("no pair: px for px one picture", same)
    sides = shuffle(["make"] * (P // 2) + ["placed"] * (P - P // 2))
    pairs = [{"kind": k, "left": m, "right": "placed" if m == "make" else "make"} for k, m in zip(kinds, sides)]
    again = pairs[rnd(P)]; extra = [{"kind": again["kind"], "left": again["right"], "right": again["left"], "sidesChanged": True}]
    nk = kinds[rnd(P)]; nf = ("make", "placed")[rnd(2)]; extra.append({"kind": nk, "left": nf, "right": nf, "null": True})
    rows = shuffle(pairs + extra)
    ia = [i for i, r in enumerate(rows) if r is again][0]; ic = [i for i, r in enumerate(rows) if r.get("sidesChanged")][0]
    if ic < ia: rows[ia], rows[ic] = rows[ic], rows[ia]
    assert sum(r["left"] == "make" for r in pairs) == 5 and len(rows) == 12
    key = {"sheet": "line_paint_5_sheet_1.png", "seed": SEED, "seedSha256": SEAL, "lotDraws": 1, "theMakeLeftInPairs": 5, "pairs": P, "cellPx": [CW, CH], "columns": ["left", "right"], "builds": {"placed": "the placed pair 85a2bb58, rough", "make": "the fifth make (K4), rough"},
           "rows": [{"row": n, "kind": r["kind"], "left": r["left"], "right": r["right"], "null": bool(r.get("null")), "sidesChanged": bool(r.get("sidesChanged"))} for n, r in enumerate(rows, 1)]}
    json.dump(key, open(KEY, "w"), indent=1); print("the lot is drawn once and written to the key: %d rows, %d pairs, the make left in %d of them; the key file %d B (not printed)" % (len(rows), P, key["theMakeLeftInPairs"], os.path.getsize(KEY)))
elif sys.argv[1] == "lay":
    OUT, KEY = sys.argv[2], sys.argv[3]; key = json.load(open(KEY)); assert "bytes" not in key and len(key["rows"]) == 12 and os.path.basename(OUT) == key["sheet"]
    GAP, LEFT, TOP = 12, 44, 12; W = LEFT + 2 * CW + GAP + GAP; H = TOP + len(key["rows"]) * (CH + GAP)
    sheet = Image.new("RGB", (W, H), (128, 128, 128)); d = ImageDraw.Draw(sheet); shown = {}
    for rec in key["rows"]:
        n = rec["row"]; y = TOP + (n - 1) * (CH + GAP); d.text((14, y + CH // 2 - 5), str(n), fill=(255, 255, 255)); cells = []
        for i, col in enumerate(["left", "right"]):
            p = path(rec[col], rec["kind"]); im, box = cellOf(rec[col], rec["kind"]); cells.append(im.tobytes()); sheet.paste(im, (LEFT + i * (CW + GAP), y))
            rec[col + "Still"] = {"file": p, "sha256": hashlib.sha256(open(p, "rb").read()).hexdigest(), "px": [1280, 720], "cut": box}
        rec["theTwoCellsPxForPx"] = cells[0] == cells[1]; assert rec["theTwoCellsPxForPx"] == rec["null"], rec
        rec["pxThatDifferInTheCells"] = sum(1 for i in range(0, len(cells[0]), 3) if cells[0][i:i + 3] != cells[1][i:i + 3]); shown[n] = (rec, cells)
    for n, (rec, cells) in shown.items():
        if rec["sidesChanged"]:
            m = [k for k, (q, c) in shown.items() if q["kind"] == rec["kind"] and not q["sidesChanged"] and not q["null"]]
            assert len(m) == 1 and m[0] < n and shown[m[0]][1][0] == cells[1] and shown[m[0]][1][1] == cells[0], (n, m)
            rec["showsRowAgain"] = m[0]; rec["pxForPxWithSidesChanged"] = True
    sheet.save(OUT, optimize=True); b = open(OUT, "rb").read(); key.update({"bytes": len(b), "sha256": hashlib.sha256(b).hexdigest(), "px": [W, H]}); json.dump(key, open(KEY, "w"), indent=1)
    print(json.dumps({"sheet": OUT, "bytes": len(b), "sha256": key["sha256"], "px": [W, H], "rows": len(key["rows"]), "pairs": key["pairs"], "nullRowPxForPx": True, "changedRowPxForPxWithSidesChanged": True, "leastPxThatDifferInAPair": min(r["pxThatDifferInTheCells"] for r in key["rows"] if not r["null"])}))
else: raise SystemExit("usage")
