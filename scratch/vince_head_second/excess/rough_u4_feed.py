#!/usr/bin/env python3
"""rough_u4_feed.py  (no arguments)
A READ BY COUNT, no make, no draw, no head file written; it rules nothing. For the FOURTH make's rough file (/tmp/vh/linepaint4/pair/
vince-head.rough.glb, 133 points painted) at each of the six steps of the ladder (C, P20, P10, P00, B25, B00): which painted points feed the
lower-lip px of the columns of row U4 that ROSE against the placed pair's held still (U4 reads green with the placed file and red with the made file
at steps P10 and P00: line_paint_4.steps5.print.txt). It is film_u4_feed.py's read, on rough.
HOW: the columns, the line's row and each column's bottom are lips_rest_outline.py's own lines for the two stills of the step, read from
/tmp/vh/linepaint4/steps_u4_columns.txt (the lines chosen from that reader's print for the steps' print). A column of the 28 (x 624..651) ROSE if its
"LOWER LIP px" with the made file is greater than with the placed file. The made head is laid in the page's own pose of the step
(/tmp/vh/joinrest/L_<step>_rough/restb.rough.json; the steps' draws print "the weights laid are the held step's own: YES") and rastered from the seat
by shade_sum.py's own lines.
 CHECK  the drawer's named points: the greatest distance in px between this raster's place and the draw's own print (foldRead of the seat's row in
        /tmp/vh/linepaint4/J_<step>_rough/weights.jsonl). Over 1.0 px: the step is NOT READ.
 PX     in each column that rose: the px under the line's row, y row + 1 .. row + b, b the made still's "its bottom" of that column.
 FEED   a painted point FEEDS a px if it is a corner of a triangle of the head's draw that the raster shows in at least one cell of that px.
 F      the painted points that feed a px of PX at the step: by rule (rules 1 to 7, or rule 8's ring, by the third make's record), by side
        (line_paint2.py's own divide()), the line's own; how many of F feed the line's row as well; what is left of the 133 without F.
The raster is not the page: a px may show a painted corner's triangle and not read darker. Nothing is summed for any row: this read says nothing of
how U4, U1, R1 or R2 would read without F. Run from the clone under ulimit -v 3000000 with python3 -B. No line is cut."""
import sys, os, io, json, contextlib, resource, numpy as np
sys.dont_write_bytecode = True
SRCP = "/tmp/vh/seam/shade_sum.py"; SRC = open(SRCP).read(); PRE = SRC[SRC.index("import sys, io, json"):SRC.index("for nm, SET in ((")]
CAM = "0,1.25,0.898,-0.859,1.23,0,70"; LP = "/tmp/vh/linepaint4"; GLB = LP + "/pair/vince-head.rough.glb"; REC = json.load(open(LP + "/line_paint4.record.json"))["rough"]
R3 = json.load(open("/tmp/vh/linepaint3/line_paint3.record.json"))["rough"]; R17 = set(R3["rules1to7"]); RING = set(R3["ring"]); STEPS = ("C", "P20", "P10", "P00", "B25", "B00")


def raster(glb, pw, cam):
    ns = {}; old = sys.argv; sys.argv = ["x", glb, pw, "t", "0,0,1279,719", "cam=" + cam]
    with contextlib.redirect_stdout(io.StringIO()): exec(PRE, ns)
    sys.argv = old; return ns


def cells(ns, r0, r1, c0, c1):
    T0 = ns["T0"]; a = r0 - ns["y0b"]; b = c0 - ns["x0b"]; assert a >= 0 and b >= 0
    tid = ns["tid"][a:a + (r1 - r0), b:b + (c1 - c0)]; ok = (tid >= 0) & (tid < len(T0)); iy, ix = np.nonzero(ok); return iy + r0, ix + c0, T0[tid[iy, ix]]


def divide(ns):
    """line_paint2.py's own divide(), its lines."""
    skin = ns["part"] == ns["num"]["skin"]; P0 = ns["h"]["P"]; own = ns["line"] & skin
    xa, xb = float(P0[own, 0].min()), float(P0[own, 0].max()); nb = int(np.ceil((xb - xa) / 0.003)); ed = np.linspace(xa, xb, nb + 1); cen = (ed[:-1] + ed[1:]) / 2; bi = np.clip(np.searchsorted(ed, P0[own, 0], side="right") - 1, 0, nb - 1); mids = np.full(nb, np.nan)
    for k in range(nb):
        y = P0[own, 1][bi == k]
        if len(y) >= 2: mids[k] = (y.max() + y.min()) / 2
    okb = ~np.isnan(mids); inx = skin & (P0[:, 0] >= xa) & (P0[:, 0] <= xb); upper = inx & (P0[:, 1] > np.interp(P0[:, 0], cen[okb], mids[okb])); lower = inx & ~upper
    return skin, own, upper, lower


def feed(ns, pm, x, ya, yb):
    S = ns["S"]
    if yb < ya: return set(), 0, 0
    ry, cx, tr = cells(ns, ya * S, (yb + 1) * S, x * S, x * S + S)
    if not len(tr): return set(), 0, 0
    hit = pm[tr].any(1); return set(int(v) for v in np.unique(tr[hit]) if pm[v]), int(hit.sum()), int(len(tr))


def reader_lines():
    """steps_u4_columns.txt: for each step and each of placed, made: the line's row, LOWER LIP px and its bottom by column."""
    out = {}; key = None
    for l in open(LP + "/steps_u4_columns.txt"):
        if l.startswith("== step "): key = (l.split()[2].rstrip(","), l.split()[4].rstrip(":")); out[key] = {}
        elif "the line's row is y" in l: out[key]["row"] = int(l.split("the line's row is y")[1].split(";")[0])
        elif l.startswith("      x "): out[key]["x"] = [int(v) for v in l.split()[1:]]
        elif l.startswith("  LOWER LIP px"): out[key]["low"] = [int(v) for v in l.split()[3:]]
        elif l.startswith("  its bottom"): out[key]["bot"] = [int(v) for v in l.split()[2:]]
    return out


if __name__ == "__main__":
    RL = reader_lines(); paint = np.array(sorted(REC["painted"]), int); P = set(paint.tolist()); FS = {}; LS = {}
    print("rough_u4_feed.py: the raster's lines from %s; the file %s; painted %d (rules 1 to 7: %d, the ring: %d)" % (SRCP, GLB, len(paint), len(P & R17), len(P & RING)))
    rule = lambda v: "rules 1 to 7" if v in R17 else "the ring" if v in RING else "neither"
    RN = ("rules 1 to 7", "the ring", "neither"); SN = ("UPPER", "LOWER", "neither")
    def by(vs, f, names): return ", ".join("%s %d" % (nm, sum(1 for v in vs if f(v) == nm)) for nm in names)
    for N in STEPS:
        a, b = RL[(N, "placed")], RL[(N, "made")]; assert a["x"] == b["x"] and a["x"][0] == 624; X = a["x"][:28]; row = b["row"]
        rose = [x for i, x in enumerate(X) if b["low"][i] > a["low"][i]]; fell = [x for i, x in enumerate(X) if b["low"][i] < a["low"][i]]
        med = lambda v: float(np.median(v[:28]))
        print("===== step %s: the line's row placed y %d, made y %d; the lower lip's px over the 28 columns: middle %.1f -> %.1f, greatest %d -> %d; columns that rose %d, that fell %d, the same %d" % (
            N, a["row"], row, med(a["low"]), med(b["low"]), max(a["low"][:28]), max(b["low"][:28]), len(rose), len(fell), 28 - len(rose) - len(fell)))
        print("   rose (x: placed -> made): %s" % " ".join("%d:%d->%d" % (x, a["low"][X.index(x)], b["low"][X.index(x)]) for x in rose))
        print("   fell (x: placed -> made): %s" % " ".join("%d:%d->%d" % (x, a["low"][X.index(x)], b["low"][X.index(x)]) for x in fell))
        ns = raster(GLB, "/tmp/vh/joinrest/L_%s_rough/restb.rough.json" % N, CAM); S = ns["S"]; n = ns["nHead"]; Xp = (ns["X"][:n] + ns["x0b"]) / S; Yp = (ns["Y"][:n] + ns["y0b"]) / S
        r = [json.loads(l) for l in open("%s/J_%s_rough/weights.jsonl" % (LP, N))]; r = [v for v in r if v["cell"].endswith("vince_rough_seat_rest.png")][0]; px = {int(k): v for k, v in r["foldRead"].get("fourPx", {}).items()}
        far = max(float(np.hypot(Xp[k] - v[0], Yp[k] - v[1])) for k, v in px.items()) if px else float("nan")
        print("   CHECK: the drawer's %d named points, this raster against the draw's own print: the greatest distance %.2f px (%s)" % (len(px), far, "read" if far <= 1.0 else "over 1.0 px: NOT READ"))
        if not far <= 1.0: del ns; continue
        pm = np.zeros(n, bool); pm[paint] = True; pid = ns["pid"]; P0 = ns["h"]["P"]; skin, own, upper, lower = divide(ns); side = lambda v: "UPPER" if upper[v] else "LOWER" if lower[v] else "neither"
        print("   the painted points' own places in this pose: x %.1f .. %.1f px, y %.1f .. %.1f px" % (Xp[paint].min(), Xp[paint].max(), Yp[paint].min(), Yp[paint].max()))
        F = set()
        for x in rose:
            bb = b["bot"][X.index(x)]; q, h, t = feed(ns, pm, x, row + 1, row + bb); q0, h0, t0 = feed(ns, pm, x, row, row); F |= q
            print("   x %d: y %d..%d (%d px): cells %d of %d; painted corners %d (%s; %s) | the line's row y %d: cells %d of %d; painted corners %d, of them also under the row %d" % (
                x, row + 1, row + bb, bb, h, t, len(q), by(q, side, SN), by(q, rule, RN), row, h0, t0, len(q0), len(q & q0)))
        L28 = set(); L11 = set()
        for x in range(624, 652):
            q0, _, _ = feed(ns, pm, x, row, row); L28 |= q0
            if 637 <= x <= 647: L11 |= q0
        fa = np.array(sorted(F), int); left = P - F; FS[N] = F; LS[N] = (L28, L11)
        print("   F at step %s: %d points on %d places. By rule: %s. By side: %s. The line's own: %d." % (N, len(F), len(set(int(pid[v]) for v in F)), by(F, rule, RN), by(F, side, SN), int(ns["line"][fa].sum()) if len(fa) else 0))
        if len(fa): print("   F stands, at rest in the file, x %.1f .. %.1f mm of the middle; in this pose x %.1f .. %.1f px, y %.1f .. %.1f px" % (P0[fa, 0].min() * 1000, P0[fa, 0].max() * 1000, Xp[fa].min(), Xp[fa].max(), Yp[fa].min(), Yp[fa].max()))
        print("   the line's row y %d: painted points that feed it in the 28 columns: %d; in the 11 middle: %d. Of F: feed the line's row as well in the 28 columns: %d; in the 11 middle: %d; feed no px of it: %d" % (row, len(L28), len(L11), len(F & L28), len(F & L11), len(F - L28)))
        print("   LEFT without F: %d of %d. By rule: %s. By side: %s. Of them feed the line's row in the 28 columns: %d of %d; in the 11 middle: %d of %d" % (len(left), len(P), by(left, rule, RN), by(left, side, SN), len(left & L28), len(L28), len(left & L11), len(L11)))
        print("   F by number: %s" % " ".join(str(v) for v in sorted(F)))
        if N == STEPS[-1]: keep = (pid, upper, lower, ns["line"].copy())
        del ns
    if "P10" in FS and "P00" in FS:
        A, B = FS["P10"], FS["P00"]; U = A | B
        print("===== steps P10 and P00 together (the two steps at which U4 is green with the placed file and red with the made file): F at P10 %d, at P00 %d, in both %d, either %d (rules 1 to 7: %d, the ring: %d); LEFT of the 133 without either: %d" % (len(A), len(B), len(A & B), len(U), len(U & R17), len(U & RING), len(P - U)))
        for N in ("P10", "P00"):
            L28, L11 = LS[N]; print("   at step %s, LEFT without either: feed the line's row in the 28 columns: %d of %d; in the 11 middle: %d of %d" % (N, len((P - U) & L28), len(L28), len((P - U) & L11), len(L11)))
        allF = set().union(*FS.values()); print("   F at any of the %d steps read: %d points; F at every step read: %d" % (len(FS), len(allF), len(set.intersection(*FS.values()))))
    print("peak memory of this run: %d MB" % (resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024))
