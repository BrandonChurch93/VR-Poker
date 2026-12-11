# line9_formula_read.py -- the read of line9_formula_words.txt (pushed before this tool), on the lead's B6074 (9). By files alone: no make, no
# draw, no test, no picture opened, no bar. Run in the clone at agent/head-vince under ulimit -v 3000000, python3 -B. One process.
import sys, os, io, json, contextlib, subprocess, resource, time
import numpy as np
sys.dont_write_bytecode = True
os.chdir("/home/user/workspace/VR-Poker"); t0 = time.time()
glb = "/tmp/vh/foldswap/pair/vince-head.rough.glb"; WJ = "/tmp/vh/foldswap/draw/make_rough_px/weights.jsonl"
POSE = {"rest": "/tmp/vh/pw/rest.rough.json", "laugh": "/tmp/vh/pw/laugh.rough.json"}
CAMS = {"close": "0,1.25,0.898,-0.827,1.26,0,13.3", "seat": "0,1.25,0.898,-0.859,1.23,0,70"}; PTS = [1689, 1767, 1776, 1870]
O_MOVES = {"close_rest": "dx -0.20, dy -0.35", "close_laugh": "dx -0.05, dy -0.35", "seat_rest": "dx -0.30, dy -0.25", "seat_laugh": "dx -0.15, dy +0.15"}  # copied from addendum O's lines of part 3
SRC = open("/tmp/vh/seam/shade_sum.py").read(); PRE = SRC[SRC.index("import sys, io, json"):SRC.index("x0b = int(max(np.floor(X.min())")]
def blob(p): return subprocess.check_output(["git", "hash-object", "--no-filters", p]).decode().strip()
print("line9_formula_read.py | head %s blob %s, %d B | the page's print %s blob %s | shade_sum.py blob %s" % (glb, blob(glb), os.path.getsize(glb), WJ, blob(WJ), blob("/tmp/vh/seam/shade_sum.py")))
rows = {}
for ln in open(WJ):
    if not ln.strip(): continue
    r = json.loads(ln); nm = os.path.basename(r["cell"]).replace("vince_rough_", "").replace(".png", ""); rows[nm] = r
print("   the page's print holds the stills: %s" % ", ".join(sorted(rows)))
worst = 0.0; allv = []
for mode in ("rest", "laugh"):
    d = json.load(open(POSE[mode])); ps = dict(d["shapes"])
    print("== pose %s: %s blob %s | tick %s, action %s, line %s | weights not 0: %d | skinned %s | points %s" % (mode, POSE[mode], blob(POSE[mode]), d["state"]["tick"], d["state"]["action"], d["state"]["lineId"], len([k for k, v in ps.items() if v]), d.get("skinned"), d.get("points")))
    for view in ("close", "seat"):
        nm = "%s_%s" % (view, mode); r = rows[nm]; ws = {k: v for k, v in r["shapes"].items() if v}; pz = {k: v for k, v in ps.items() if v}
        only_pose = sorted(set(pz) - set(ws)); only_page = sorted(set(ws) - set(pz)); gd = max([abs(pz[k] - ws[k]) for k in set(pz) & set(ws)] or [0.0])
        print("   %s | the page's line: tick %s, action %s, line %s, camera fov %s at %s, mesh points %s, skinned %s | CONTROL: weights not 0 in the pose %d, in the page's line %d; in the pose alone %s; in the page's line alone %s; the greatest difference of a shared weight %.5f" % (nm, r["tick"], r["action"], r["lineId"], r["foldRead"]["camFov"], r["foldRead"]["camAt"], r["foldRead"]["meshPoints"], r["foldRead"]["skinned"], len(pz), len(ws), only_pose, only_page, gd))
        ns = {}; old = sys.argv; sys.argv = ["x", glb, POSE[mode], "t", "0,0,1279,719", "cam=" + CAMS[view]]
        with contextlib.redirect_stdout(io.StringIO()): exec(PRE, ns)
        sys.argv = old; S = ns["S"]; X = np.asarray(ns["X"], float) / S; Y = np.asarray(ns["Y"], float) / S
        for p in PTS:
            fx, fy = float(X[p]), float(Y[p]); qx, qy = r["foldRead"]["fourPx"][str(p)]; dx, dy = fx - qx, fy - qy; worst = max(worst, abs(dx), abs(dy)); allv += [dx, dy]
            print("      point %d: the formula's px %.3f, %.3f | the page's printed px %.2f, %.2f | formula less printed: x %+.3f, y %+.3f" % (p, fx, fy, qx, qy, dx, dy))
        print("      beside it, no test: addendum O's nearest move of the printed px toward the still for %s: %s" % (nm, O_MOVES[nm]))
        del ns
a = np.abs(np.array(allv))
print("OVER THE %d NUMBERS: the greatest absolute difference %.3f px; within 0.02 px: %d; 0.10 px or more: %d (the print holds two decimals: a rounding alone gives up to 0.005)" % (len(a), worst, int((a <= 0.02).sum()), int((a >= 0.10).sum())))
print("NOT READ: the spoken stills (no pose record with the head's place).")
print("ended; %.1f s; peak memory %d MB" % (time.time() - t0, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024))
