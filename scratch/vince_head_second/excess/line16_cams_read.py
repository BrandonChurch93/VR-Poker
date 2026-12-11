# line16_cams_read.py <camera> -- the read of line16_cams_words.txt (pushed before this tool): whether point 5830 of the placed film shows
# at three pose records (D2.r04, restj, restb of /tmp/vh/pw) from the camera named on the command line. line16_poses_read.py with the
# camera from the command line, the poses changed and its mixed poses and stills taken out; the lines changed are in line16_cams_note0.txt
# by diff. No make, no draw, no test, no bar; no file written; no still read.
# Under ulimit -v 3000000, python3 -B. One process. No line is cut but each pose record's word "what" (its first 330 characters, said there).
# Depth is tested among the head's and the two balls' triangles alone (shade_sum.py's own set): the toothpick, the body and the room
# are NOT laid. Triangles facing away are NOT dropped. The film tier's 16 places a px are the drawer's hardware's: UNKNOWN; the 64 here
# are an 8 x 8 grid of this tool's.
import sys, os, io, json, contextlib, subprocess, resource, time
import numpy as np
from PIL import Image
sys.dont_write_bytecode = True
os.chdir("/home/user/workspace/VR-Poker"); t0 = time.time()
GLB = "public/assets/men/vince-head.film.glb"; CAM = sys.argv[1]; PT = 5830; MARGIN = 3
POSES = [("(d) the line D2.r04, a record of Dec 9", "/tmp/vh/pw/d2r04.film.json", None), ("(g) restj, the rest's still with the shapes its record holds", "/tmp/vh/pw/restj.film.json", None), ("(h) restb of /tmp/vh/pw, a rest record of Dec 9", "/tmp/vh/pw/restb.film.json", None)]
A4 = [(-0.125, -0.375), (0.375, -0.125), (-0.375, 0.125), (0.125, 0.375)]; B4 = [(dx, -dy) for dx, dy in A4]
G64 = [((i + 0.5) / 8 - 0.5, (k + 0.5) / 8 - 0.5) for k in range(8) for i in range(8)]
OFF = [(0.0, 0.0)] + A4 + B4 + G64; SL = {"the middle": slice(0, 1), "A": slice(1, 5), "B": slice(5, 9), "the 64": slice(9, 73)}
def blob(p): return subprocess.check_output(["git", "hash-object", "--no-filters", p]).decode().strip()
print("line16_cams_read.py | the placed film %s blob %s | shade_sum.py blob %s | no still | point %d | camera %s, 1280 x 720" % (GLB, blob(GLB), blob("/tmp/vh/seam/shade_sum.py"), PT, CAM))
print("   pattern A (x right, y down, from the px's middle): %s | pattern B: %s | the 64: the middles of an 8 x 8 grid a px | the drawer's own 16 places: UNKNOWN" % (A4, B4))
SRC = open("/tmp/vh/seam/shade_sum.py").read(); PRE = SRC[SRC.index("import sys, io, json"):SRC.index("x0b = int(max(np.floor(X.min())")]
for name, POSE, still in POSES:
    ns = {}; old = sys.argv; sys.argv = ["x", GLB, POSE, "t", "0,0,1279,719", "cam=" + CAM]
    with contextlib.redirect_stdout(io.StringIO()): exec(PRE, ns)
    sys.argv = old; S = ns["S"]; X = np.asarray(ns["X"], float) / S; Y = np.asarray(ns["Y"], float) / S; Z = np.asarray(ns["Z"], float); T = np.asarray(ns["T"]); h = ns["h"]; d = ns["d"]; mmpx = float(ns["mmpx"])
    Pw = np.asarray(ns["Pw"], float); eye = np.asarray(ns["eye"], float); kind = np.asarray(ns["kind"]); NAMES = ns["NAMES"]; nH = int(ns["nHead"]); T0 = np.asarray(h["T"]); mat = ns["j"]["materials"][ns["pr"]["material"]]
    print("===== %s: %s blob %s | what (its first 330 characters): %s | tier %s | its points %s | its camera %s | balls given: %s" % (name, POSE, blob(POSE), str(d.get("what"))[:330], d.get("tier"), d.get("points"), d.get("cam"), bool(d.get("balls"))))
    print("   shapes laid: %s" % ", ".join("%s %.4f" % kv for kv in sorted(d["shapes"].items())))
    print("   the head's points %d, triangles %d (shade_sum.py's list: %d, begins with the head's: %s) | the head material's doubleSided in the file: %s | 1 px is %.3f mm at the lips (%.3f px a mm)" % (nH, len(T0), len(T), bool(np.array_equal(T[:len(T0)], T0)), mat.get("doubleSided", "absent"), mmpx, 1 / mmpx))
    if not np.array_equal(T[:len(T0)], T0): print("STOPPED: the list does not begin with the head's triangles."); sys.exit(2)
    tri = np.nonzero((T0 == PT).any(1))[0]; isP = np.zeros(len(T), bool); isP[tri] = True
    print("   point %d in the view: px %.2f, %.2f (x right, y down, px's corner 0,0), %.4f m before the camera | its triangles: %d" % (PT, X[PT], Y[PT], Z[PT], len(tri)))
    if still:
        wj = os.path.dirname(still) + "/weights.jsonl"; rws = [json.loads(l_) for l_ in open(wj)] if os.path.exists(wj) else []; rw = [r_ for r_ in rws if os.path.basename(r_.get("cell", "")) == os.path.basename(still)]; fp = ((rw[0].get("foldRead") or {}).get("fourPx") or {}) if rw else {}
        if fp:
            dif_ = max(max(abs(X[int(k_)] - v_[0]), abs(Y[int(k_)] - v_[1])) for k_, v_ in fp.items()); print("   the still's own row (%s) against this projection: its px of %d points (%s): the greatest difference %.3f px (each: %s)" % (wj, len(fp), ", ".join(sorted(fp)), dif_, "; ".join("%s: mine %.2f, %.2f, the row's %.2f, %.2f" % (k_, X[int(k_)], Y[int(k_)], v_[0], v_[1]) for k_, v_ in sorted(fp.items()))))
            if dif_ > 0.5: print("   over 0.5 px: the head's place laid is NOT the still's; no colour of this still is used"); still = None
        else: print("   the still's own row: %s: no px of points to check the camera and the pose by" % ("%d row(s) of that name in %s, none with foldRead.fourPx" % (len(rw), wj) if rws else "no weights.jsonl beside the still"))
    else: print("   no still at this pose: no check of the camera and the pose")
    def area(t): a, b, c = T0[t]; return abs((X[b] - X[a]) * (Y[c] - Y[a]) - (X[c] - X[a]) * (Y[b] - Y[a])) / 2
    def faces(t): a, b, c = T0[t]; n = np.cross(Pw[b] - Pw[a], Pw[c] - Pw[a]); return bool(n @ (eye - Pw[a]) > 0)
    for t in tri: print("      triangle %d %s: area %.3f px with nothing before it | faces the camera: %s | kind: %s" % (t, T0[t].tolist(), area(t), faces(t), NAMES[int(kind[t])]))
    print("      in all %.3f px; of triangles that face the camera %.3f px" % (sum(area(t) for t in tri), sum(area(t) for t in tri if faces(t))))
    xs = X[T0[tri]]; ys = Y[T0[tri]]; bx0 = max(int(np.floor(xs.min())) - MARGIN, 0); bx1 = min(int(np.ceil(xs.max())) + MARGIN, 1279); by0 = max(int(np.floor(ys.min())) - MARGIN, 0); by1 = min(int(np.ceil(ys.max())) + MARGIN, 719)
    gy, gx = np.mgrid[by0:by1 + 1, bx0:bx1 + 1]; ox = np.array([o[0] for o in OFF])[:, None, None]; oy = np.array([o[1] for o in OFF])[:, None, None]
    px = gx[None] + 0.5 + ox; py = gy[None] + 0.5 + oy; tx = X[T]; ty = Y[T]
    cand = np.nonzero((tx.max(1) >= bx0) & (tx.min(1) <= bx1 + 1) & (ty.max(1) >= by0) & (ty.min(1) <= by1 + 1) & (Z[T].min(1) > 0))[0]
    print("   the box read: x %d..%d, y %d..%d (%d px); triangles that reach it %d of %d; places a px %d" % (bx0, bx1, by0, by1, gx.size, len(cand), len(T), len(OFF)))
    depth = np.full(px.shape, 1e9); tid = np.full(px.shape, -1, np.int64); cov = np.zeros(px.shape, bool); wP = np.zeros(px.shape)
    with np.errstate(all="ignore"):
        for ti in cand:
            a, b, c = T[ti]; den = (Y[b] - Y[c]) * (X[a] - X[c]) + (X[c] - X[b]) * (Y[a] - Y[c])
            if abs(den) < 1e-12: continue
            la = ((Y[b] - Y[c]) * (px - X[c]) + (X[c] - X[b]) * (py - Y[c])) / den; lb = ((Y[c] - Y[a]) * (px - X[c]) + (X[a] - X[c]) * (py - Y[c])) / den; lc = 1 - la - lb
            ins = (la >= 0) & (lb >= 0) & (lc >= 0)
            if not ins.any(): continue
            if isP[ti]: cov |= ins
            z = 1.0 / (la / Z[a] + lb / Z[b] + lc / Z[c]); ok = ins & (z < depth); depth[ok] = z[ok]; tid[ok] = ti
            if isP[ti]: wP[ok] = (la if a == PT else lb if b == PT else lc)[ok]
            else: wP[ok] = 0.0
    near = (tid >= 0) & isP[np.clip(tid, 0, None)]
    for pn, sl in SL.items():
        n_ = near[sl]; c_ = cov[sl]; hid = {}
        for t in tid[sl][c_ & ~n_].tolist(): k = NAMES[int(kind[t])] if t >= 0 else "nothing"; hid[k] = hid.get(k, 0) + 1
        per = n_.sum(0); k_ = n_.shape[0]
        print("   %s (%d place%s a px): places whose NEAREST surface is a triangle of %d: %d, in %d px | places such a triangle covers with no depth tested: %d, in %d px | covered but something nearer: %d places: %s" % (pn, k_, "" if k_ == 1 else "s", PT, int(n_.sum()), int((per > 0).sum()), int(c_.sum()), int((c_.sum(0) > 0).sum()), int((c_ & ~n_).sum()), "; ".join("%s %d" % kv for kv in sorted(hid.items())) or "none"))
    share = (wP[SL["the 64"]] * near[SL["the 64"]]).sum(0) / 64.0; cnt64 = near[SL["the 64"]].sum(0)
    print("   the greatest share of point %d in one px by the 64 (its own weight in its triangles, summed, / 64): %.4f | summed over all px: %.4f px" % (PT, float(share.max()), float(share.sum())))
    anyp = near.sum(0) > 0; yy, xx = np.nonzero(anyp)
    IMG = None
    if still: IMG = np.asarray(Image.open(still).convert("RGB")).astype(int); assert IMG.shape == (720, 1280, 3), IMG.shape
    def col(x, y): return "(%d,%d,%d)" % tuple(IMG[y, x]) if 0 <= x < 1280 and 0 <= y < 720 else "(off)"
    print("   the px that hold at least one such place: %d%s" % (len(yy), "" if not len(yy) else ". Each: x, y | places under the middle, A, B, the 64 | the share of %d by the 64%s" % (PT, " | the kept still's colour there | left | right | over | under" if still else " | no still is read at this pose")))
    for r, c in zip(yy, xx):
        x = bx0 + c; y = by0 + r; s = "   px %d,%d | %d, %d, %d, %d | %.4f" % (x, y, int(near[SL["the middle"]][:, r, c].sum()), int(near[SL["A"]][:, r, c].sum()), int(near[SL["B"]][:, r, c].sum()), int(cnt64[r, c]), share[r, c])
        if still: s += " | %s | %s | %s | %s | %s" % (col(x, y), col(x - 1, y), col(x + 1, y), col(x, y - 1), col(x, y + 1))
        print(s)
    if still: x = int(np.floor(X[PT])); y = int(np.floor(Y[PT])); print("   the kept still at the px that holds the point's own place (%d,%d): %s | left %s | right %s | over %s | under %s (printed whether or not the point is nearest there)" % (x, y, col(x, y), col(x - 1, y), col(x + 1, y), col(x, y - 1), col(x, y + 1)))
print("NOT READ: the rough (line 16's point is of the film). Whether the toothpick, the body or anything of the room stands before these px. The drawer's own 16 places. No word on how any still reads to the eye. No bar; line 16 stays as it reads.")
print("ended; %.1f s; peak memory %d MB" % (time.time() - t0, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024))
