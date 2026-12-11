# line_edge_read.py -- a read by files alone (no still opened, no draw, no make, no build): how far the mesh's own sides reach upward from the
# points each make of the line's paint painted, on rough and on film, at the rest's pose (step C), in px of the close still and of the seat still.
# It rules nothing, has no bar and offers none. It says nothing on how far black reaches along a side (that hangs on picture and light, not read here).
# THE RULE, written before any number was read:
#   the head files: the placed pair in the tree (public/assets/men/vince-head.<tier>.glb); every make of the line's paint has the placed file's
#   positions and triangles (STATED by each make's record: positionSame True, trianglesSame True); the tool checks the file's blob against the record's.
#   the painted sets: make 1 /tmp/vh/linepaint/line_paint.record.json; make 2 linepaint2; make 3 linepaint3; make 4 linepaint4 (film: none painted,
#   the placed file); make 5 linepaint5 (rough: its lists dark, light05, out; film: none made). "painted" below is the record's list ("dark" for make 5).
#   the pose: /tmp/vh/joinrest/L_C_<tier>/restb.<tier>.json; the cameras: close 0,1.25,0.898,-0.827,1.26,0,13.3 and seat 0,1.25,0.898,-0.859,1.23,0,70,
#   projected as /tmp/vh/seam/shade_sum.py projects (its own lines up to the raster, run here without the raster); px i covers i to i + 1.
#   a SIDE: two points that share a triangle of the head's mesh, both of the part skin. Counted: sides from a painted point p whose close x lies in
#   488..657 (addendum N's 170 columns) to a point q that is NOT painted. q is BEFORE the lips when it is not in skinBehindTheLips, else BEHIND.
#   UPWARD: q stands higher on the close still than p (y of q less than y of p). The RISE of a side is y of p less y of q.
#   printed for each make and tier: painted points; of them in the columns; their close y least and greatest; sides to unpainted points; of them to
#   points before the lips; of those upward; the rise of those (least, middle, greatest) in close px and the same sides' rise in seat px; their
#   length in the file's thousandths; and the same three for ALL sides of the skin with both ends in the columns and close y in 520..600.
# usage: line_edge_read.py rough|film      (one tier a run, so the first is the size of the second)
import sys, os, io, json, contextlib, subprocess, resource, time
import numpy as np
sys.dont_write_bytecode = True
tier = sys.argv[1]; assert tier in ("rough", "film"); os.chdir("/home/user/workspace/VR-Poker"); t0 = time.time()
glb = "public/assets/men/vince-head.%s.glb" % tier; pose = "/tmp/vh/joinrest/L_C_%s/restb.%s.json" % (tier, tier)
SRC = open("/tmp/vh/seam/shade_sum.py").read(); PRE = SRC[SRC.index("import sys, io, json"):SRC.index("x0b = int(max(np.floor(X.min())")]
CAMS = {"close": "0,1.25,0.898,-0.827,1.26,0,13.3", "seat": "0,1.25,0.898,-0.859,1.23,0,70"}
blob = subprocess.check_output(["git", "hash-object", "--no-filters", glb]).decode().strip()
def project(cam):
    ns = {}; old = sys.argv; sys.argv = ["x", glb, pose, "t", "0,0,1279,719", "cam=" + cam]
    with contextlib.redirect_stdout(io.StringIO()): exec(PRE, ns)
    sys.argv = old; return ns
ns = project(CAMS["close"]); n = ns["nHead"]; Xc = ns["X"][:n] / ns["S"]; Yc = ns["Y"][:n] / ns["S"]; h = ns["h"]; T = np.asarray(h["T"]); part = np.asarray(ns["part"]); behind = np.asarray(ns["behind"]); skin = part == ns["num"]["skin"]; P0 = np.asarray(h["P"], float)
mm_close = ns["mmpx"]; ns2 = project(CAMS["seat"]); Ys = ns2["Y"][:n] / ns2["S"]; mm_seat = ns2["mmpx"]; del ns2
print("line_edge_read.py %s: %s, blob %s, %d bytes; points %d, triangles %d; pose %s; 1 close px is %.3f thousandths at the lips, 1 seat px %.3f (1 seat px = %.2f close px)" % (tier, glb, blob, os.path.getsize(glb), n, len(T), pose, mm_close, mm_seat, mm_seat / mm_close))
Pw = np.asarray(ns["Pw"])[:n]
E = np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); E = np.unique(np.sort(E, 1), axis=0); E = E[skin[E].all(1)]
def three(v): v = np.sort(np.asarray(v, float)); return "none" if not len(v) else "%.2f, %.2f, %.2f" % (v[0], float(np.median(v)), v[-1])
incol = (Xc >= 488) & (Xc < 658)
allE = E[incol[E].all(1) & ((Yc[E] >= 520) & (Yc[E] < 601)).all(1)]; L = np.linalg.norm(Pw[allE[:, 0]] - Pw[allE[:, 1]], axis=1) * 1000
print("   ALL sides of the skin with both ends in the columns x 488..657 and close y 520..600: %d; length in thousandths (least, middle, greatest): %s; height on the close still, px: %s; on the seat still, px: %s" % (len(allE), three(L), three(np.abs(Yc[allE[:, 0]] - Yc[allE[:, 1]])), three(np.abs(Ys[allE[:, 0]] - Ys[allE[:, 1]]))))
RECS = [("make 1", "/tmp/vh/linepaint/line_paint.record.json", "painted"), ("make 2", "/tmp/vh/linepaint2/line_paint2.record.json", "painted"), ("make 3", "/tmp/vh/linepaint3/line_paint3.record.json", "painted"), ("make 4", "/tmp/vh/linepaint4/line_paint4.record.json", "painted"), ("make 5, dark", "/tmp/vh/linepaint5/line_paint5.record.json", "dark"), ("make 5, dark and light05", "/tmp/vh/linepaint5/line_paint5.record.json", "dark+light05")]
for name, rp, key in RECS:
    r = json.load(open(rp)).get(tier) or {}; pl = (r.get("placed") or {}).get("blob"); lists = [r.get(k) for k in key.split("+")]
    if any(not isinstance(l, list) for l in lists): print("   %s %s: the record holds no list %s for this tier (keys %s)" % (name, tier, key, sorted(r))); continue
    pts = np.array(sorted(set(int(v) for l in lists for v in l)), int)
    if not len(pts): print("   %s %s: the list %s is empty (0 points)" % (name, tier, key)); continue
    assert pl == blob, (name, pl, blob); painted = np.zeros(n, bool); painted[pts] = True; pc = painted & incol
    a = np.r_[E[:, 0], E[:, 1]]; b = np.r_[E[:, 1], E[:, 0]]; k = pc[a] & ~painted[b]; a = a[k]; b = b[k]; bef = ~behind[b]; up = bef & (Yc[b] < Yc[a])
    rise_c = Yc[a[up]] - Yc[b[up]]; rise_s = Ys[a[up]] - Ys[b[up]]; Lu = np.linalg.norm(Pw[a[up]] - Pw[b[up]], axis=1) * 1000
    print("   %s %s (%s): painted points %d (of the skin %d, behind the lips %d); in the columns %d, their close y %s..%s | sides from them to unpainted points %d; of them to points before the lips %d, behind %d; of those before the lips, upward %d | the rise of those (least, middle, greatest), close px: %s; seat px: %s; their length in thousandths: %s" % (name, tier, key, len(pts), int(skin[pts].sum()), int(behind[pts].sum()), int(pc.sum()), ("%.1f" % Yc[pc].min()) if pc.any() else "none", ("%.1f" % Yc[pc].max()) if pc.any() else "none", len(a), int(bef.sum()), int((~bef).sum()), int(up.sum()), three(rise_c), three(rise_s), three(Lu)))
print("ended; %.1f s; peak memory %d MB" % (time.time() - t0, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024))
