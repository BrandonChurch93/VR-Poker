#!/usr/bin/env python3
"""line_box_look.py  (no arguments)
A READ BY COUNT, no make, no draw, no head file written: why bar (d) of line_paint_3.bars.txt reads NOT MET at the laugh's peak (both tiers) and
at the drawer's smile (film) with the third make's pair (/tmp/vh/linepaint3/pair; film's file is the second make's). For each tier and each still
named, from the seat and from the close view: the made head is laid in the page's own pose (the laugh: /tmp/vh/pw/laugh.<tier>.json, whose shapes
are the draw's own by weights.jsonl; the smile: the draw's own shapes from weights.jsonl under the head's place of the laugh's or the rest's file,
whichever puts the drawer's named points nearer its own printed px), rastered by shade_sum.py's own lines as line_paint2.py does, and counted:
 CHECK   the drawer's named points: the greatest distance in px between this raster's place and the draw's own print (foldRead). If it is over
         1.0 px the still is NOT READ and says so.
 P       the painted points (the record's) whose own place lies outside the mouth box, by side.
 T       the px outside the mouth box in which at least one sub-sample shows a triangle of the head's draw with a painted corner; beside it the
         drawn count of px that differ outside the box (lp_px.py's, given here by hand from the pushed print) -- they need not be equal: a px may
         show a painted corner's triangle and not differ, the raster is not the page's.
 Q       the painted points that are a corner of such a triangle in any still read of the tier: how many, how many of them the line's own, how many
         of rules 1 to 7 and of the ring, where they stand at rest in the file (x mm), and how many painted points are left without them.
The box is line_paint.bars.txt's and is not moved: seat x 606..680, y 350..396; close x 380..815, y 375..655. Nothing is summed for any row: this
read says nothing of how R1, R2 or a U row would read without Q. Run from the clone under ulimit -v 3000000 with python3 -B. No line is cut."""
import sys, os, io, json, contextlib, numpy as np
sys.dont_write_bytecode = True
SRCP = "/tmp/vh/seam/shade_sum.py"; SRC = open(SRCP).read(); PRE = SRC[SRC.index("import sys, io, json"):SRC.index("for nm, SET in ((")]
CAMS = {"seat": "0,1.25,0.898,-0.859,1.23,0,70", "close": "0,1.25,0.898,-0.827,1.26,0,13.3"}; BOX = {"seat": (606, 350, 680, 396), "close": (380, 375, 815, 655)}
LP = "/tmp/vh/linepaint3"; REC = json.load(open(LP + "/line_paint3.record.json")); SCR = "/dev/shm/vh_box"; os.makedirs(SCR, exist_ok=True)
DRAWN = {("rough", "laugh", "seat"): 46, ("rough", "laugh", "close"): 1683, ("film", "laugh", "seat"): 28, ("film", "laugh", "close"): 721, ("film", "smile", "seat"): 9, ("film", "smile", "close"): 281}


def raster(glb, pw, cam):
    ns = {}; old = sys.argv; sys.argv = ["x", glb, pw, "t", "0,0,1279,719", "cam=" + cam]
    with contextlib.redirect_stdout(io.StringIO()): exec(PRE, ns)
    sys.argv = old; return ns


def named(tier, face, view):
    for l in open("%s/B_%s/weights.jsonl" % (LP, tier)):
        r = json.loads(l)
        if r["cell"].endswith("vince_%s_%s_%s.png" % (tier, view, face)): return r
    raise SystemExit("no row for %s %s %s" % (tier, face, view))


def one(tier, face, view, pose, Q):
    glb = "%s/pair/vince-head.%s.glb" % (LP, tier); r = named(tier, face, view); ns = raster(glb, pose, CAMS[view]); S = ns["S"]; n = ns["nHead"]
    Xp = (ns["X"][:n] + ns["x0b"]) / S; Yp = (ns["Y"][:n] + ns["y0b"]) / S; px = {int(k): v for k, v in r["foldRead"].get("fourPx", {}).items()}
    far = max(float(np.hypot(Xp[k] - v[0], Yp[k] - v[1])) for k, v in px.items()) if px else float("nan")
    print("%s %s %s: CHECK: the drawer's %d named points, this raster against the draw's own print: the greatest distance %.2f px (%s)" % (tier, face, view, len(px), far, "read" if far <= 1.0 else "over 1.0 px: NOT READ"))
    if not far <= 1.0: return far
    x0, y0, x1, y1 = BOX[view]; paint = np.array(REC[tier]["painted"], int); pm = np.zeros(n, bool); pm[paint] = True
    L, Rr, A, U = Xp[paint] < x0, Xp[paint] >= x1 + 1, Yp[paint] < y0, Yp[paint] >= y1 + 1
    print("   P: of the %d painted points, their own place outside the box: left of it %d, right of it %d, above %d, under %d; the leftmost stands at x %.1f px (the box begins at %d); the painted points span x %.1f..%.1f, y %.1f..%.1f px" % (
        len(paint), int(L.sum()), int(Rr.sum()), int(A.sum()), int(U.sum()), Xp[paint].min(), x0, Xp[paint].min(), Xp[paint].max(), Yp[paint].min(), Yp[paint].max()))
    T0 = ns["T0"]; tid = ns["tid"]; ok = (tid >= 0) & (tid < len(T0)); hit = np.zeros(tid.shape, bool); hit[ok] = pm[T0[tid[ok]]].any(1)
    ry, cx = np.nonzero(hit); py = (ry + ns["y0b"]) // S; pxx = (cx + ns["x0b"]) // S; pxhit = np.zeros((720, 1280), bool); pxhit[py, pxx] = True; m = np.zeros((720, 1280), bool); m[y0:y1 + 1, x0:x1 + 1] = True; o = pxhit & ~m; ys, xs = np.nonzero(o)
    print("   T: px outside the box that show a triangle with a painted corner: %d (drawn: %d px differ outside the box); left of it %d, right %d, above %d, under %d; they span %s; inside the box such px: %d" % (
        int(o.sum()), DRAWN[(tier, face, view)], int((xs < x0).sum()), int((xs > x1).sum()), int((ys < y0).sum()), int((ys > y1).sum()), ("x %d..%d, y %d..%d" % (xs.min(), xs.max(), ys.min(), ys.max())) if len(xs) else "nothing", int((pxhit & m).sum())))
    oc = ~m[py, pxx]; tr = T0[np.unique(tid[ry[oc], cx[oc]])] if oc.any() else np.zeros((0, 3), int); q = set(int(v) for v in np.unique(tr) if pm[v]); Q |= q
    print("   the painted corners of those triangles: %d points" % len(q))
    return ns["h"]["P"], ns["line"], ns["pid"]


if __name__ == "__main__":
    print("line_box_look.py: the raster's lines from %s; the made pair %s/pair; the record %s/line_paint3.record.json" % (SRCP, LP, LP))
    for tier in ("rough", "film"):
        Q = set(); keep = None; faces = ("laugh",) if tier == "rough" else ("laugh", "smile")
        for face in faces:
            for view in ("seat", "close"):
                if face == "laugh": pose = "/tmp/vh/pw/laugh.%s.json" % tier; out = one(tier, face, view, pose, Q)
                else:
                    best = None
                    for src in ("laugh", "restb"):
                        d = json.load(open("/tmp/vh/pw/%s.%s.json" % (src, tier))); d["shapes"] = named(tier, face, view)["shapes"]; p = "%s/smile_%s_%s.json" % (SCR, src, tier); json.dump(d, open(p, "w"))
                        print("%s %s %s: the draw's own %d shapes under the head's place of %s.%s.json:" % (tier, face, view, len(d["shapes"]), src, tier)); Q2 = set(); out = one(tier, face, view, p, Q2)
                        if not isinstance(out, float): Q |= Q2; best = out; break
                    out = best if best is not None else float("nan")
                if not isinstance(out, float): keep = out
        if keep is None: print("%s: no still read" % tier); continue
        P0, line, pid = keep; paint = np.array(REC[tier]["painted"], int); r17 = set(REC[tier]["rules1to7"]); ring = set(REC[tier]["ring"]); q = np.array(sorted(Q), int)
        print("%s Q: the painted points that are a corner of a triangle shown outside the box in any still read: %d of %d painted; of them the line's own %d; of rules 1 to 7: %d, of the ring: %d; on %d places" % (
            tier, len(q), len(paint), int(line[q].sum()) if len(q) else 0, len(set(q.tolist()) & r17), len(set(q.tolist()) & ring), len(set(pid[q].tolist())) if len(q) else 0))
        if len(q):
            rest = np.array(sorted(set(paint.tolist()) - set(q.tolist())), int)
            print("%s Q: they stand, at rest in the file, x %.1f .. %.1f mm of the middle, y %.1f .. %.1f mm; the painted points without them: %d, standing x %.1f .. %.1f mm (all painted: x %.1f .. %.1f mm); painted points with x at rest under Q's greatest x that are not in Q: %d" % (
                tier, P0[q, 0].min() * 1000, P0[q, 0].max() * 1000, P0[q, 1].min() * 1000, P0[q, 1].max() * 1000, len(rest), P0[rest, 0].min() * 1000, P0[rest, 0].max() * 1000, P0[paint, 0].min() * 1000, P0[paint, 0].max() * 1000, int((P0[rest, 0] <= P0[q, 0].max()).sum())))
            print("%s Q by number: %s" % (tier, " ".join(str(int(v)) for v in q)))
