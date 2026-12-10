#!/usr/bin/env python3
"""film_u4_feed.py  (no arguments)
A READ BY COUNT (the lead's B5972 (7)), no make, no draw, no head file written; it rules nothing. For the SECOND make's film file
(/tmp/vh/linepaint2/pair/vince-head.film.glb, 197 points painted by its record): which painted points feed the 14 columns of film's U4 that rose
at the bare rest (x 624..632 and x 633, 645, 647, 648, 650; my print film_u4_bare_columns.print.txt), by rule and by side of the line; and how many
painted points a film band would hold without them and without the 34 of line_box_look.py's print ("film Q by number", film's px outside the box).
HOW: the made head is laid in the page's own pose at the bare rest (/tmp/vh/pw/restb.film.json) and rastered from the seat by shade_sum.py's own
lines, as line_paint2.py and line_box_look.py do.
 CHECK  the drawer's named points: the greatest distance in px between this raster's place and the draw's own print (foldRead of the row
        vince_film_seat_rest.png in /tmp/vh/linepaint3/B_film/weights.jsonl). Over 1.0 px: NOT READ, and the tool stops.
 PX     in each of the 14 columns: the px UNDER the line's row, y 366 .. 365 + b, where y 365 is the line's row of the made still and b is the made
        still's "its bottom" of that column by lips_rest_outline.py, given here by hand from the pushed print (624:4 625:3 626:6 627:6 628:7 629:8
        630:8 631:8 632:9 633:2 645:3 647:3 648:3 650:2). The line's row itself is counted apart.
 FEED   a painted point FEEDS a px if it is a corner of a triangle of the head's draw that the raster shows in at least one cell of that px.
 F      the painted points that feed a px of PX in any of the 14 columns. Printed: by column; by rule (the second make's rule paints the places that
        lie on the line's px from the seat, from the close view, or from both, with their copies across a seam: each point's place is told as seat
        alone, close alone or both by the record's onTheLinesPx); by side (line_paint2.py's own divide(): UPPER, LOWER or neither); the line's own;
        where they stand at rest; how many of F feed the line's row y 365 as well (in the 28 columns x 624..651 and in the 11 middle x 637..647).
 LEFT   the painted points without F; without the 34; without both; by rule and by side.
The raster is not the page: a px may show a painted corner's triangle and not read darker. Nothing is summed for any row: this read says nothing of
how U4, R1 or R2 would read without F. Run from the clone under ulimit -v 3000000 with python3 -B. No line is cut."""
import sys, os, io, json, contextlib, resource, numpy as np
sys.dont_write_bytecode = True
SRCP = "/tmp/vh/seam/shade_sum.py"; SRC = open(SRCP).read(); PRE = SRC[SRC.index("import sys, io, json"):SRC.index("for nm, SET in ((")]
CAM = "0,1.25,0.898,-0.859,1.23,0,70"; GLB = "/tmp/vh/linepaint2/pair/vince-head.film.glb"; POSE = "/tmp/vh/pw/restb.film.json"
REC = json.load(open("/tmp/vh/linepaint2/line_paint2.record.json"))["film"]; WJ = "/tmp/vh/linepaint3/B_film/weights.jsonl"; BOXOUT = "/tmp/vh/boxlook/box.out"
BOT = {624: 4, 625: 3, 626: 6, 627: 6, 628: 7, 629: 8, 630: 8, 631: 8, 632: 9, 633: 2, 645: 3, 647: 3, 648: 3, 650: 2}; ROW = 365


def raster(glb, pw, cam):
    ns = {}; old = sys.argv; sys.argv = ["x", glb, pw, "t", "0,0,1279,719", "cam=" + cam]
    with contextlib.redirect_stdout(io.StringIO()): exec(PRE, ns)
    sys.argv = old; return ns


def cells(ns, r0, r1, c0, c1):
    """line_paint2.py's own: the cells of rows r0..r1-1, columns c0..c1-1 that show a triangle of the head's draw: row, column, three corners."""
    T0 = ns["T0"]; a = r0 - ns["y0b"]; b = c0 - ns["x0b"]; assert a >= 0 and b >= 0
    tid = ns["tid"][a:a + (r1 - r0), b:b + (c1 - c0)]; ok = (tid >= 0) & (tid < len(T0)); iy, ix = np.nonzero(ok); return iy + r0, ix + c0, T0[tid[iy, ix]]


def divide(ns):
    """line_paint2.py's own divide(), its lines: UPPER, LOWER or neither by the file at rest against the middle of the rim."""
    skin = ns["part"] == ns["num"]["skin"]; P0 = ns["h"]["P"]; own = ns["line"] & skin
    xa, xb = float(P0[own, 0].min()), float(P0[own, 0].max()); nb = int(np.ceil((xb - xa) / 0.003)); ed = np.linspace(xa, xb, nb + 1); cen = (ed[:-1] + ed[1:]) / 2; bi = np.clip(np.searchsorted(ed, P0[own, 0], side="right") - 1, 0, nb - 1); mids = np.full(nb, np.nan)
    for k in range(nb):
        y = P0[own, 1][bi == k]
        if len(y) >= 2: mids[k] = (y.max() + y.min()) / 2
    okb = ~np.isnan(mids); inx = skin & (P0[:, 0] >= xa) & (P0[:, 0] <= xb); upper = inx & (P0[:, 1] > np.interp(P0[:, 0], cen[okb], mids[okb])); lower = inx & ~upper
    return skin, own, upper, lower


def feed(ns, pm, x, ya, yb):
    """The painted corners of the triangles shown in px column x, rows ya..yb; the cells that show such a triangle, the cells that show the head."""
    S = ns["S"]
    if yb < ya: return set(), 0, 0
    ry, cx, tr = cells(ns, ya * S, (yb + 1) * S, x * S, x * S + S)
    if not len(tr): return set(), 0, 0
    hit = pm[tr].any(1); return set(int(v) for v in np.unique(tr[hit]) if pm[v]), int(hit.sum()), int(len(tr))


if __name__ == "__main__":
    print("film_u4_feed.py: the raster's lines from %s; the file %s; the pose %s; the record's painted %d, onTheLinesPx seat %d, close %d" % (SRCP, GLB, POSE, len(REC["painted"]), len(REC["onTheLinesPx"]["seat"]), len(REC["onTheLinesPx"]["close"])))
    ns = raster(GLB, POSE, CAM); S = ns["S"]; n = ns["nHead"]; Xp = (ns["X"][:n] + ns["x0b"]) / S; Yp = (ns["Y"][:n] + ns["y0b"]) / S
    r = [json.loads(l) for l in open(WJ)]; r = [v for v in r if v["cell"].endswith("vince_film_seat_rest.png")][0]; px = {int(k): v for k, v in r["foldRead"].get("fourPx", {}).items()}
    far = max(float(np.hypot(Xp[k] - v[0], Yp[k] - v[1])) for k, v in px.items()) if px else float("nan")
    print("CHECK: the drawer's %d named points, this raster against the draw's own print: the greatest distance %.2f px (%s); %d cells a px side" % (len(px), far, "read" if far <= 1.0 else "over 1.0 px: NOT READ", S))
    if not far <= 1.0: raise SystemExit(3)
    paint = np.array(sorted(REC["painted"]), int); pm = np.zeros(n, bool); pm[paint] = True; pid = ns["pid"]; P0 = ns["h"]["P"]; skin, own, upper, lower = divide(ns)
    ps = set(int(pid[v]) for v in REC["onTheLinesPx"]["seat"]); pc = set(int(pid[v]) for v in REC["onTheLinesPx"]["close"])
    rule = lambda v: "both" if (int(pid[v]) in ps and int(pid[v]) in pc) else "seat alone" if int(pid[v]) in ps else "close alone" if int(pid[v]) in pc else "neither view"
    side = lambda v: "UPPER" if upper[v] else "LOWER" if lower[v] else "neither"
    def by(vs, f, names): return ", ".join("%s %d" % (nm, sum(1 for v in vs if f(v) == nm)) for nm in names)
    RN = ("seat alone", "close alone", "both", "neither view"); SN = ("UPPER", "LOWER", "neither")
    def say(tag, vs):
        vs = sorted(vs); a = np.array(vs, int)
        print("%s: %d points. By rule: %s. By side: %s. The line's own: %d. On %d places." % (tag, len(vs), by(vs, rule, RN), by(vs, side, SN), int(ns["line"][a].sum()) if len(a) else 0, len(set(int(pid[v]) for v in vs))))
        if len(a): print("   they stand, at rest in the file, x %.1f .. %.1f mm of the middle, y %.1f .. %.1f mm; in this pose from the seat x %.1f .. %.1f px, y %.1f .. %.1f px" % (P0[a, 0].min() * 1000, P0[a, 0].max() * 1000, P0[a, 1].min() * 1000, P0[a, 1].max() * 1000, Xp[a].min(), Xp[a].max(), Yp[a].min(), Yp[a].max()))
    say("ALL PAINTED (the second make's film)", paint.tolist())
    print("the painted points' own places in this pose: x %.1f .. %.1f px, y %.1f .. %.1f px; the line's row of the made still y %d" % (Xp[paint].min(), Xp[paint].max(), Yp[paint].min(), Yp[paint].max(), ROW))
    F = set(); print("BY COLUMN (px under the line's row; cells that show a painted corner's triangle of the cells that show the head; the painted corners by side and by rule):")
    for x in sorted(BOT):
        q, h, t = feed(ns, pm, x, ROW + 1, ROW + BOT[x]); q0, h0, t0 = feed(ns, pm, x, ROW, ROW); F |= q
        print("   x %d: y %d..%d (%d px): cells %d of %d; painted corners %d (%s; %s) | the line's row y %d: cells %d of %d; painted corners %d, of them also under the row %d" % (
            x, ROW + 1, ROW + BOT[x], BOT[x], h, t, len(q), by(q, side, SN), by(q, rule, RN), ROW, h0, t0, len(q0), len(q & q0)))
    say("F, the painted points that feed the px under the line's row in the 14 columns", F)
    print("F by number: %s" % " ".join(str(v) for v in sorted(F)))
    L28 = set(); L11 = set(); Lnot = set()
    for x in range(624, 652):
        q0, _, _ = feed(ns, pm, x, ROW, ROW); L28 |= q0
        if 637 <= x <= 647: L11 |= q0
        if x not in BOT: Lnot |= q0
    U28 = set()
    for x in range(624, 652):
        if x in BOT: continue
        q, _, _ = feed(ns, pm, x, ROW + 1, ROW + 3); U28 |= q
    print("the line's row y %d: painted points that feed it in the 28 columns x 624..651: %d; in the 11 middle x 637..647: %d; in the 14 columns of the 28 that did not rise: %d" % (ROW, len(L28), len(L11), len(Lnot)))
    print("of F: feed the line's row as well, in the 28 columns: %d; in the 11 middle: %d; in the 14 columns that did not rise: %d; F that feed no px of the line's row in the 28 columns: %d" % (len(F & L28), len(F & L11), len(F & Lnot), len(F - L28)))
    print("of F: feed px under the line's row (y %d..%d) in the 14 columns of the 28 that did NOT rise: %d (painted points that feed those px: %d)" % (ROW + 1, ROW + 3, len(F & U28), len(U28)))
    Q = None
    for l in open(BOXOUT):
        if l.startswith("film Q by number:"): Q = set(int(v) for v in l.split(":")[1].split())
    assert Q is not None and Q <= set(paint.tolist()); P = set(paint.tolist())
    say("THE 34 (line_box_look.py's film Q, the px outside the box at the laugh and the smile)", Q)
    print("F and the 34: in both %d; F alone %d; the 34 alone %d; either %d" % (len(F & Q), len(F - Q), len(Q - F), len(F | Q)))
    say("LEFT without F", P - F); say("LEFT without the 34", P - Q); say("LEFT without F and without the 34", P - F - Q)
    left = P - F - Q
    print("LEFT without F and without the 34: of them feed the line's row y %d in the 28 columns: %d of the %d that feed it today; in the 11 middle: %d of %d" % (ROW, len(left & L28), len(L28), len(left & L11), len(L11)))
    print("peak memory of this run: %d MB" % (resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024))
