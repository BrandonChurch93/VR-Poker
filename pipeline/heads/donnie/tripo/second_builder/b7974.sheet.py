# B7974 3 (c): ONE sheet for the eye, from stills in hand alone, nothing drawn anew. Rule and forecasts in
# B7974_3_0_...md, pushed BEFORE this is run. It starts nothing, makes no head, types no line of record, and is
# handed NO file under references/approved: the side picture comes as a COPY in /dev/shm (made by cp, by hand).
# Two rows (rest, laugh; rough), each: the head as it is in the game today (the twin) at drawn size, its cheek at
# three times (nearest px, no smoothing), scratch M at drawn size, its cheek at three times. At the right the
# copy's cut at its own px. NO box, rim or mark is drawn over any px; the names are written in bands ABOVE cells.
# Two files: WHOLE (with the copy's cut; /dev/shm only, in no commit: B5986 2, B6164 3, B7649 4) and PUSHED (the
# same, the right cell left empty and named so). Where a still is not in hand its cell is left empty and named so.
# Usage: python3 -B b7974.sheet.py OUT.json KEY=VALUE ...   (keys: REST.TWIN, REST.M, LAUGH.TWIN, LAUGH.M, COPY,
# HEAD.REST, CHEEK.REST, HEAD.LAUGH, CHEEK.LAUGH, CUT as x0,x1,y0,y1; WHOLE, PUSHED: the two files' paths)
import os, sys, json, hashlib
import numpy as np, cv2
arg = dict(a.split("=", 1) for a in sys.argv[2:]); G = (40, 40, 40); INK = (235, 235, 235); BAND = 30
box = lambda k: [int(t) for t in arg[k].split(",")]
def sha(p): return hashlib.sha256(open(p, "rb").read()).hexdigest()
def named(img, lines, w=None, h=None):
    # a cell: a band of names ABOVE, then the px untouched (or an empty place of w by h where img is None)
    if img is None: img = np.full((h, w, 3), G, np.uint8)
    wd = img.shape[1]; band = np.full((BAND, wd, 3), G, np.uint8)
    for i, t in enumerate(lines[:2]): cv2.putText(band, t, (3, 11 + 14 * i), cv2.FONT_HERSHEY_SIMPLEX, 0.36, INK, 1, cv2.LINE_AA)
    return np.concatenate([band, img], axis=0)
def beside(cells, gap=6):
    hh = max(c.shape[0] for c in cells); out = []
    for c in cells: out.append(cv2.copyMakeBorder(c, 0, hh - c.shape[0], 0, gap, cv2.BORDER_CONSTANT, value=G))
    return np.concatenate(out, axis=1)
out = {"what": "B7974 3 (c): one sheet for the eye from stills in hand; no box drawn; the names in bands above the cells", "stills": {}, "cells": []}
rows = []
for end, tick in (("REST", 190), ("LAUGH", 3671)):
    hx0, hx1, hy0, hy1 = box("HEAD." + end); cx0, cx1, cy0, cy1 = box("CHEEK." + end); cells = []
    for who, nm in (("TWIN", "the head in the game today"), ("M", "scratch M (trial copy, NOT placed)")):
        p = arg.get(end + "." + who, ""); im = cv2.imread(p) if p and os.path.isfile(p) else None
        if im is None:
            cells.append(named(None, [nm + ", " + end, "NO STILL IN HAND: left empty"], hx1 - hx0, hy1 - hy0)); cells.append(named(None, ["its cheek x3: NO STILL IN HAND"], 3 * (cx1 - cx0), 3 * (cy1 - cy0)))
            out["cells"].append([end, who, "EMPTY: no still in hand"]); continue
        out["stills"][end + "." + who] = [p, int(os.path.getsize(p)), sha(p)[:8], [int(im.shape[1]), int(im.shape[0])]]
        head = im[hy0:hy1, hx0:hx1].copy(); chk = cv2.resize(im[cy0:cy1, cx0:cx1], None, fx=3, fy=3, interpolation=cv2.INTER_NEAREST)
        cells.append(named(head, [nm, f"{end}, rough, tick {tick}, drawn size"])); cells.append(named(chk, [("the head today" if who == "TWIN" else "scratch M") + f": cheek x3, {end}", f"px x {cx0}-{cx1}, y {cy0}-{cy1}, nearest px"]))
        out["cells"].append([end, who, "head x0,x1,y0,y1", [hx0, hx1, hy0, hy1], "cheek x0,x1,y0,y1 (three times, nearest px)", [cx0, cx1, cy0, cy1]])
    rows.append(beside(cells))
wd = max(r.shape[1] for r in rows); left = np.concatenate([cv2.copyMakeBorder(r, 0, 6, 0, wd - r.shape[1], cv2.BORDER_CONSTANT, value=G) for r in rows], axis=0)
x0, x1, y0, y1 = box("CUT"); cp = cv2.imread(arg["COPY"]) if os.path.isfile(arg.get("COPY", "")) else None
nm_c = ["the approved side picture (R4 P3): a COPY's cut", f"its own px, x {x0}-{x1}, y {y0}-{y1}; not in a commit"]
right_whole = named(cp[y0:y1, x0:x1].copy(), nm_c) if cp is not None else named(None, ["the approved side picture: NO COPY IN HAND"], x1 - x0, y1 - y0)
right_push = named(None, ["the approved side picture (R4 P3): LEFT EMPTY here:", "no approved px in a commit; the whole sheet rides the mail"], x1 - x0, y1 - y0)
if cp is not None: out["the copy: path, bytes, sum (first 8), width, height; its cut x0,x1,y0,y1"] = [arg["COPY"], int(os.path.getsize(arg["COPY"])), sha(arg["COPY"])[:8], int(cp.shape[1]), int(cp.shape[0]), [x0, x1, y0, y1]]
for key, right in (("WHOLE", right_whole), ("PUSHED", right_push)):
    hh = max(left.shape[0], right.shape[0]); a = cv2.copyMakeBorder(left, 4, hh - left.shape[0] + 4, 4, 0, cv2.BORDER_CONSTANT, value=G); b = cv2.copyMakeBorder(right, 4, hh - right.shape[0] + 4, 0, 4, cv2.BORDER_CONSTANT, value=G)
    sheet = np.concatenate([a, b], axis=1); os.makedirs(os.path.dirname(arg[key]), exist_ok=True); cv2.imwrite(arg[key], sheet, [cv2.IMWRITE_PNG_COMPRESSION, 9])
    out[key + ": path, width, height, bytes, sha256"] = [arg[key], int(sheet.shape[1]), int(sheet.shape[0]), int(os.path.getsize(arg[key])), sha(arg[key])]; print(key, "|", json.dumps(out[key + ": path, width, height, bytes, sha256"]))
json.dump(out, open(sys.argv[1], "w"), indent=1)
