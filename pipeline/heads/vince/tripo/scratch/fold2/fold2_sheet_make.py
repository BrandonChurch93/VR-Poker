#!/usr/bin/env python3
"""fold2_sheet_make.py <lot.json> <seal.txt> <out.png> <key.json>: the blind sheet of fold2_sheet_words.txt, laid by the lot drawn
before any still. Refuses if the lot's sha256 is not the one the seal's text holds. 8 rows; cells cut 640 x 400 at drawn size from the
1280 x 720 stills of /dev/shm/fold2_sheet/{tip,trial} (the laugh C6.21 at ticks 18, 60, 70; close and seat); no draw. Over each row its
number, the pose and the camera; no letter over a side, no name of a file or a film. The key is written outside the tree and is not
pushed; this tool prints the sheet's bytes, sha256 and px and no word of the key."""
import sys, os, json, hashlib
import numpy as np
from PIL import Image, ImageDraw
LOT, SEAL, OUT, KEY = sys.argv[1:5]
lb = open(LOT, "rb").read(); lh = hashlib.sha256(lb).hexdigest()
assert lh in open(SEAL).read(), "the lot is not the seal's"
lot = json.loads(lb); rows = lot["rows"]; assert len(rows) == 8
CW, CH = 640, 400; WHO = {"tip": "/dev/shm/fold2_sheet/tip", "trial": "/dev/shm/fold2_sheet/trial"}; MID = {"close": (512, 508), "seat": (640, 366)}
def cut(path, cx, cy):
    im = Image.open(path).convert("RGB"); x0, y0 = cx - CW // 2, cy - CH // 2
    assert im.size == (1280, 720) and 0 <= x0 and 0 <= y0 and x0 + CW <= im.width and y0 + CH <= im.height, (path, im.size, x0, y0)
    return im.crop((x0, y0, x0 + CW, y0 + CH)), [x0, y0, x0 + CW, y0 + CH], list(im.size)
GAP, LEFT, TOP, LAB = 12, 12, 12, 18
W = LEFT + 2 * CW + GAP + GAP; H = TOP + len(rows) * (LAB + CH + GAP)
sheet = Image.new("RGB", (W, H), (128, 128, 128)); d = ImageDraw.Draw(sheet)
key = {"sheet": os.path.basename(OUT), "lot": {"file": LOT, "sha256": lh, "bytes": len(lb), "drawnAt": lot["drawnAt"], "lotDraws": lot["lotDraws"]}, "cellPx": [CW, CH], "rows": []}; shown = {}
for n, r in enumerate(rows, 1):
    view, tk = r["kind"].split(", tick "); y = TOP + (n - 1) * (LAB + CH + GAP)
    d.text((LEFT, y + 3), "%d    the laugh, line C6.21, tick %s after its start, %s camera" % (n, tk, "the close" if view == "close" else "the seat's"), fill=(255, 255, 255))
    cx, cy = MID[view]
    rec = {"row": n, "kind": r["kind"], "left": r["L"], "right": r["R"], "null": bool(r.get("null")), "sidesChanged": bool(r.get("sidesChanged"))}
    cells = []
    for i, col in enumerate(["L", "R"]):
        p = "%s/vince_film_%s_laugh_t%s.png" % (WHO[r[col]], view, tk); im, box, size = cut(p, cx, cy); cells.append(im)
        sheet.paste(im, (LEFT + i * (CW + GAP), y + LAB))
        rec[("left" if col == "L" else "right") + "Still"] = {"file": p, "sha256": hashlib.sha256(open(p, "rb").read()).hexdigest(), "px": size, "cut": box}
    a, b = (np.asarray(c).astype(int) for c in cells); df = np.abs(a - b).max(2); ys, xs = np.nonzero(df)
    rec["theTwoCellsPxForPx"] = bool(df.max() == 0); assert rec["theTwoCellsPxForPx"] == rec["null"], rec
    rec["pxThatDifferInTheCells"] = int((df > 0).sum()); rec["greatestDifferenceInLevels"] = int(df.max())
    if len(xs): rec["theyLieInTheCellAt"] = {"x": [int(xs.min()), int(xs.max())], "y": [int(ys.min()), int(ys.max())]}
    shown[n] = (r, [c.tobytes() for c in cells]); key["rows"].append(rec)
for n, (r, cells) in shown.items():
    if r.get("sidesChanged"):
        m = [k for k, (q, c) in shown.items() if q["kind"] == r["kind"] and not q.get("sidesChanged") and not q.get("null")]
        assert len(m) == 1 and shown[m[0]][1][0] == cells[1] and shown[m[0]][1][1] == cells[0], (n, m)
        key["rows"][n - 1]["showsRowAgain"] = m[0]; key["rows"][n - 1]["pxForPxWithSidesChanged"] = True
sheet.save(OUT, optimize=True); b = open(OUT, "rb").read()
key.update({"bytes": len(b), "sha256": hashlib.sha256(b).hexdigest(), "px": [W, H]}); json.dump(key, open(KEY, "w"), indent=1)
print(json.dumps({"sheet": os.path.basename(OUT), "bytes": len(b), "sha256": key["sha256"], "px": [W, H], "rows": len(rows), "theLotIsTheSeals": True}))
