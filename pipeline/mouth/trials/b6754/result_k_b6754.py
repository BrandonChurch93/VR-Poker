#!/usr/bin/env python3
# result_k_b6754.py <K's draw dir> <b6374's print.json> <read B's pushed print.json> <RESULT file to write> <the clock as read, e.g. "9:50 PM">
# By file, no page, no draw: writes the result paper of read K (B6754 (1)) FROM the run's own print (print.json) and
# the stills' bytes. The stills' sha256 are summed again here; the px's bytes of every still are read again here by a
# reader of png of this file's own (not the drawer's) and set against the print's; the px of the whole of still 4 that
# are not the plain's are counted again here. Every number of the paper is taken from those files; none is typed.
# It names no cause, moves no bar and calls nothing MET. Pushed before it is run (B6724 (2)).
import hashlib, json, struct, sys, zlib
from pathlib import Path

draw, oldpath, bpath, out, clock = Path(sys.argv[1]), Path(sys.argv[2]), Path(sys.argv[3]), Path(sys.argv[4]), sys.argv[5]
P = json.loads((draw / "print.json").read_text())
OLD = {c["key"]: c["plainSha256"] for c in json.loads(oldpath.read_text())["cells"]}
BP = json.loads(bpath.read_text())
CAMS = ["c2_seat_r20", "c3_seat_l20"]
QN = ["ul", "ur", "ll", "lr"]
bad, L = [], []
w = L.append

def decode(path, rows=None):
    """8 bits, RGB or RGBA, not interlaced; rows: how many rows from the top to unfilter (None: all)."""
    b = Path(path).read_bytes(); p = 8; idat = []; wd = ht = bd = ct = il = 0
    while p < len(b):
        n, t = struct.unpack(">I4s", b[p:p + 8]); d = b[p + 8:p + 8 + n]
        if t == b"IHDR": wd, ht, bd, ct, _, _, il = struct.unpack(">IIBBBBB", d)
        elif t == b"IDAT": idat.append(d)
        elif t == b"IEND": break
        p += 12 + n
    if bd != 8 or ct not in (2, 6) or il != 0: raise SystemExit(f"{path}: not a png this reader reads")
    bpp = 4 if ct == 6 else 3; raw = zlib.decompress(b"".join(idat)); stride = wd * bpp; want = ht if rows is None else min(ht, rows)
    img = []; prev = bytearray(stride)
    for y in range(want):
        o = y * (stride + 1); ft = raw[o]; line = bytearray(raw[o + 1:o + 1 + stride])
        if ft == 1:
            for x in range(bpp, stride): line[x] = (line[x] + line[x - bpp]) & 255
        elif ft == 2:
            for x in range(stride): line[x] = (line[x] + prev[x]) & 255
        elif ft == 3:
            for x in range(stride): line[x] = (line[x] + (((line[x - bpp] if x >= bpp else 0) + prev[x]) >> 1)) & 255
        elif ft == 4:
            for x in range(stride):
                a = line[x - bpp] if x >= bpp else 0; bb = prev[x]; c = prev[x - bpp] if x >= bpp else 0
                pp = a + bb - c; pa = abs(pp - a); pb = abs(pp - bb); pc = abs(pp - c)
                line[x] = (line[x] + (a if pa <= pb and pa <= pc else bb if pb <= pc else c)) & 255
        elif ft != 0: raise SystemExit(f"{path}: a filter {ft}")
        img.append(line); prev = line
    return {"w": wd, "h": ht, "bpp": bpp, "rows": img}

def px(im, x, y): o = x * im["bpp"]; return list(im["rows"][y][o:o + 3])

def whole(im, plain, q):
    """read B's own rule at one cell: moved from the plain, and the most met colour of the 49 inner px, met at 25 or more."""
    b = q["box"]; tally = {}
    for y in range(b["t"] + 1, b["b"] - 1):
        for x in range(b["l"] + 1, b["r"] - 1):
            k = tuple(px(im, x, y)); tally[k] = tally.get(k, 0) + 1
    top = max(tally.items(), key=lambda kv: kv[1]); me = px(im, q["x"], q["y"]); moved = me != px(plain, q["x"], q["y"])
    return {"px": me, "moved": moved, "whole": moved and tuple(me) == top[0] and top[1] >= 25, "inner": sum(tally.values())}

def word(z): return "the WHOLE colour" if z["whole"] else ("moved, NOT whole" if z["moved"] else "NOT moved")

if P.get("error"): bad.append("the print holds an error: " + P["error"][:400])
cams = P.get("cams", {})
if list(cams.keys()) != CAMS: bad.append(f"the cameras of the print: {list(cams.keys())}")
stills = [(k, n, s) for k in CAMS for n, s in cams.get(k, {}).get("stills", {}).items()]
w("# Read K (B6754 (1)): which draw, which triangle, which sample at cells 1 to 4. The result. Text only")
w("")
w(f"Written at {clock} MT, Dec 11 (the clock, read as this file was written), by result_k_b6754.py from the run's own")
w("print.json and the stills' bytes: no number here is typed. MEASURED means read on the page in this one run, in this")
w("shell (software drawing), rough tier, Vince's rough head, frame 46 of night.first, line C6.21, seed 1987, 1080 x 1080,")
w("no scale, no filter, 70 degrees. \"The lay\" means by sum from the file, not on the page. It names no cause. No bar is")
w("moved; nothing here is called MET.")
w("")
bc = [(c, k) for k, v in BP.get("cams", {}).items() for c in v.get("cells", [])]
if len(bc) == 6:
    far = max(max(abs(c["theFarthestSampleBetweenM"][0] - c["laysSkinFiveM"][0]), abs(c["theFarthestSampleBetweenM"][1] - c["laysSkinFiveM"][0])) for c, _ in bc) * 1000
    w(f"The pane's depth: the pane is built 4 mm before the lay's skin at the px's middle. Read B set such a pane against")
    w(f"the page's own depth store: at each of the six px the farthest sample of the store lay between two levels both")
    w(f"within {far:.2f} mm of the lay's skin at the px's middle (read B's pushed print, (b1) {BP.get('forecast', {}).get('b1')} of 6). So \"4 mm before the skin\"")
    w("here rests on read B's reading, and on no more. (RESULT_B_b6724.md's sentence that nothing sets the pane's depth")
    w("against a thing of known depth is the reader's fixed text and is not right for read B; B6754.)")
else: bad.append(f"read B's print holds {len(bc)} cells, not six")
w("")
w("## The run")
w("")
ff, inst = P.get("firstFrame", {}), P.get("instant", {})
w(f"- One process, {P.get('seconds')} s by the drawer (the stop 400 s). Frame 0 timed first: {ff.get('seconds', float('nan')):.2f} s.")
w(f"- The instant: frame {inst.get('f')}, tick {inst.get('tick')}, jawOpen {inst.get('jaw')}, action \"{inst.get('action')}\", line {inst.get('lineId')}.")
w(f"- Stills: {len(stills)} (20 were to be drawn). In the order drawn: {', '.join(P.get('order', []))}.")
w(f"- The head's own onAfterRender back after the still: {sum(1 for _, _, s in stills if s.get('theHookIsBack') is True)} of {len(stills)}. "
  f"The head's own geometry back after the still: {sum(1 for _, _, s in stills if s.get('theGeometryIsBack') is True)} of {len(stills)}.")
w(f"- The head given by route: sha256 {P['asked']['headGiven']['sha256'][:16]}, {P['asked']['headGiven']['bytes']} bytes.")
w(f"- The head's geometry before: {json.dumps(P.get('before'))}.")
w(f"- At the end: {json.dumps(P.get('atTheEnd'))}.")
if len(stills) != 20: bad.append(f"the print holds {len(stills)} stills, not 20")
w("")
w("## The gate, the control (k1) and the plain once more (B6754 (2)(b))")
w("")
sums, ims, plains = {}, {}, {}
for k, n, s in stills:
    p = Path(s["file"])
    if not p.exists(): bad.append(f"{k} {n}: the still is not there"); continue
    sums[(k, n)] = hashlib.sha256(p.read_bytes()).hexdigest()
    if sums[(k, n)] != s["sha256"]: bad.append(f"{k} {n}: the still's bytes are not the print's")
k1n = againn = 0
for k in CAMS:
    c = cams.get(k, {}); s1, s2, s10 = sums.get((k, "s1_plain")), sums.get((k, "s2_copy")), sums.get((k, "s10_plain_again"))
    if s1 is None: bad.append(f"{k}: no plain still"); continue
    if s1 != OLD.get(k): bad.append(f"{k}: the plain still is not b6374's")
    w(f"- {k}: still 1 sha256 {s1[:16]}; b6374's {str(OLD.get(k))[:16]}: {'the same' if s1 == OLD.get(k) else 'NOT THE SAME'}.")
    g = (c.get("k1") or {}).get("geo") or {}
    if s2 is None: w(f"- {k}: still 2 was not drawn.")
    else:
        k1n += s2 == s1
        if (s2 == s1) != (c.get("k1") or {}).get("sha256IsThePlains"): bad.append(f"{k}: (k1) here is not the print's")
        w(f"- {k}: (k1) still 2, the head drawn from the second geometry (index count {g.get('indexCount')}, the head's own {g.get('theHeadsOwnIndexCount')}; "
          f"number for number the head's own: {g.get('theCopyIsTheHeadsOwnNumberForNumber')}; attributes the head's own: {g.get('attributesAreTheHeadsOwn')}; shapes the head's own: {g.get('shapesAreTheHeadsOwn')}): "
          f"sha256 {s2[:16]}: {'the plain still`s bytes'.replace('`', chr(39)) if s2 == s1 else 'NOT THE PLAIN STILL' + chr(39) + 'S BYTES; stills 3 to 5 of this camera are not read as results'}"
          f" (px of the still not the plain's, by the drawer: {(c.get('k1') or {}).get('pxOfTheStillNotThePlains')}).")
    if s10 is None: w(f"- {k}: still 10 (the plain once more) was not drawn.")
    else:
        againn += s10 == s1
        w(f"- {k}: still 10, the plain once more after still 9: sha256 {s10[:16]}: {'still 1' + chr(39) + 's bytes' if s10 == s1 else 'NOT STILL 1' + chr(39) + 'S BYTES (px that differ, by the drawer: ' + str((c.get('plainAgain') or {}).get('pxNotTheFirstPlains')) + ')'}.")
w("")
w("## The four cells. MEASURED on the page; every px's bytes read again here from the stills")
w("")
w("(k2) none of the head's triangles drawn, the pane 4 mm before the lay's skin; (k3) the head less the named triangle,")
w("no pane; (k4) the head less the named triangle, with the pane; (k5) the head as it is, a pane over one quarter of the px.")
w("The px holds the WHOLE colour when its bytes are not the plain's and are the most met colour of the pane's 49 inner px,")
w("met at 25 or more (read B's rule).")
w("")
w("| cell | px | triangle | plain px (still 1) | px without the triangle (still 4) | still 4 less still 1 | (k3) the px is not the plain's | (k2) | (k4) | (k5) quarters that leave the px the plain's |")
w("|---|---|---|---|---|---|---|---|---|---|")
tot = {"k2": 0, "k3": 0, "k4": 0, "k5": 0, "ctl": 0, "ctlall": 0, "cells": 0}; k3px = {}; detail = []
for k in CAMS:
    c = cams.get(k, {}); cells = c.get("cells", [])
    if not cells: continue
    need = max(q["y"] for q in cells) + 8
    def im(name, full=False):
        f = (c.get("stills", {}).get(name) or {}).get("file")
        return decode(f, None if full else need) if f and Path(f).exists() else None
    plain, s3, s4, s5 = im("s1_plain", True), im("s3_none_pane"), im("s4_less", True), im("s5_less_pane")
    qs = {qn: im(f"s{6 + i}_quarter_{qn}") for i, qn in enumerate(QN)}
    if plain and s4:
        diff = [(x, y) for y in range(plain["h"]) if plain["rows"][y] != s4["rows"][y] for x in range(plain["w"]) if px(plain, x, y) != px(s4, x, y)]
        k3px[k] = len(diff)
        if len(diff) != (c.get("k3") or {}).get("pxOfTheStillNotThePlains"): bad.append(f"{k}: px of still 4 not the plain's: here {len(diff)}, the print's {(c.get('k3') or {}).get('pxOfTheStillNotThePlains')}")
        detail.append(f"- {k}: the head less triangle(s) {json.dumps((c.get('k3') or {}).get('less'))} (index count {((c.get('k3') or {}).get('geo') or {}).get('indexCount')}, the head's own {((c.get('k3') or {}).get('geo') or {}).get('theHeadsOwnIndexCount')}): "
                      f"px of the whole still not the plain's: {len(diff)}" + (": " + "; ".join(f"({x}, {y}) plain {px(plain, x, y)}, without {px(s4, x, y)}" for x, y in diff[:24]) if diff else "") + ".")
    for q in cells:
        tot["cells"] += 1; x, y = q["x"], q["y"]; cellw = [str(q["n"]), f"{k[:2]} ({x}, {y})", str(q.get("triangle"))]
        a = px(plain, x, y) if plain else None
        if a != q.get("plainPx"): bad.append(f"cell {q['n']}: the plain px here {a}, the print's {q.get('plainPx')}")
        cellw.append(str(a))
        if s4 and q.get("k3"):
            b4 = px(s4, x, y)
            if b4 != q["k3"]["withoutTheTrianglePx"]: bad.append(f"cell {q['n']}: still 4's px here {b4}, the print's {q['k3']['withoutTheTrianglePx']}")
            tot["k3"] += b4 != a; cellw += [str(b4), str([v - u for u, v in zip(a, b4)]), "yes" if b4 != a else "NO: the plain's bytes"]
        else: cellw += ["not drawn", "-", "-"]
        for name, st, key in (("k2", s3, "k2"), ("k4", s5, "k4")):
            if st and q.get(key):
                z = whole(st, plain, q)
                if z["whole"] != q[key]["whole"] or z["px"] != q[key]["cellPx"] or z["inner"] != 49: bad.append(f"cell {q['n']}: ({name}) here {z}, the print's {q[key].get('cellPx')} {q[key].get('whole')}")
                tot[name] += z["whole"]; cellw.append(f"{word(z)} {z['px']}")
            else: cellw.append("not drawn")
        if all(qs.values()) and q.get("nine") and q.get("k5"):
            un = [qn for qn in QN if px(qs[qn], x, y) == a]
            if un != q["k5"]["quartersThatLeaveThePxThePlains"]: bad.append(f"cell {q['n']}: (k5) here {un}, the print's {q['k5']['quartersThatLeaveThePxThePlains']}")
            tot["k5"] += len(un) == 1; cellw.append(f"{len(un)} of 4: {', '.join(un) if un else 'none'}")
            grid, ctl, ctlall = [], 0, 0
            for p9 in q["nine"]:
                mv = [px(qs[qn], p9["x"], p9["y"]) != px(plain, p9["x"], p9["y"]) for qn in QN]
                if mv != [p9["quarters"][qn]["moved"] for qn in QN]: bad.append(f"cell {q['n']}: the px ({p9['x']}, {p9['y']}) in the quarter stills here {mv} is not the print's")
                if p9["wholeInReadB"] and not (p9["dx"] == 0 and p9["dy"] == 0): ctl += 1; ctlall += all(mv)
                grid.append(("W" if p9["wholeInReadB"] else "-") + "".join("1" if m else "0" for m in mv))
            tot["ctl"] += ctl; tot["ctlall"] += ctlall
            detail.append(f"- cell {q['n']} {k[:2]} ({x}, {y}): bytes by quarter at the cell's px: " + ", ".join(f"{qn} {px(qs[qn], x, y)}" for qn in QN) + f" (plain {a}). "
                          f"The nine px, row by row from the upper left (W: held the whole colour in read B's 4 mm still; then moved 1 or not 0 in ul, ur, ll, lr): "
                          f"{' '.join(grid[0:3])} / {' '.join(grid[3:6])} / {' '.join(grid[6:9])}. Control px (W, not the cell's own) {ctl} of 8; with all four quarters moved {ctlall}.")
        else: cellw.append("not drawn")
        w("| " + " | ".join(cellw) + " |")
w("")
w("## Still 4 over the whole still, and stills 6 to 9 px by px")
w("")
for d in detail: w(d)
w("")
w("## The forecast (NEXT_b6750.md as pushed, 040ef8af5), counted by the drawer and again here")
w("")
F = P.get("forecast", {}); n = tot["cells"]
for key, mine in (("k1", k1n), ("k2", tot["k2"]), ("k3", tot["k3"]), ("k4", tot["k4"]), ("k5", tot["k5"]), ("plainAgain", againn), ("k5ControlPx", tot["ctl"]), ("k5ControlPxWithAllFourMoved", tot["ctlall"])):
    if F.get(key) != mine: bad.append(f"the forecast's count ({key}): here {mine}, the print's {F.get(key)}")
if F.get("k3PxOfTheWholeStill") != k3px: bad.append(f"px of still 4 not the plain's: here {k3px}, the print's {F.get('k3PxOfTheWholeStill')}")
h = lambda ok: "held" if ok else "did NOT hold"
w(f"- (k1) the control gives the plain's bytes: {k1n} of {len(CAMS)}; forecast 2 of 2: {h(k1n == 2)}.")
w(f"- (k2) with none of the head's triangles drawn the px holds the whole colour: {tot['k2']} of {n}; forecast 4 of 4: {h(tot['k2'] == 4)}.")
w(f"- (k3) with the named triangle left out the px's bytes are not the plain's: {tot['k3']} of {n}; forecast 4 of 4: {h(tot['k3'] == 4)}. "
  f"Px of the whole still not the plain's: {k3px.get(CAMS[0])} at c2, {k3px.get(CAMS[1])} at c3; forecast 1 and 3: {h(k3px.get(CAMS[0]) == 1 and k3px.get(CAMS[1]) == 3)}.")
w(f"- (k4) with the named triangle left out the px holds the whole colour 4 mm before the skin: {tot['k4']} of {n}; forecast 4 of 4: {h(tot['k4'] == 4)}.")
w(f"- (k5) exactly one quarter leaves the px the plain's bytes: {tot['k5']} of {n}; forecast 3 or more: {h(tot['k5'] >= 3)}. "
  f"Control px with all four quarters moved: {tot['ctlall']} of {tot['ctl']}; forecast all: {h(tot['ctl'] > 0 and tot['ctlall'] == tot['ctl'])}.")
w(f"- (B6754 (2)(b), a guess added in WORDS_K_b6754.md) the plain once more is still 1's bytes: {againn} of {len(CAMS)}; forecast 2 of 2: {h(againn == 2)}.")
w("")
w("Limits: one run, one instant, two cameras, this shell's software drawing. The quarter panes' edges are built from the")
w("page's own projection; where the page's samples lie in a px is read nowhere. A px may move by one sample alone.")
w("Still 4 says what the px's bytes are without the named triangle; it does not say whether an eye tells the px at drawn")
w("size (B1489).")
w("")
w("## The stills' sha256 (summed again here; each is the print's unless said)")
w("")
for k, nme, s in stills:
    if (k, nme) in sums: w(f"- {Path(s['file']).name} {sums[(k, nme)]}")
w("")
if bad:
    w("## WHAT DID NOT AGREE"); w("")
    for b in bad: w(f"- {b}")
    w("")
out.write_text("\n".join(L) + "\n")
print(f"result_k_b6754.py | read K: {len(L)} lines written to {out}; stills {len(stills)}; what did not agree: {len(bad)} {bad[:8]}")
sys.exit(1 if bad else 0)
