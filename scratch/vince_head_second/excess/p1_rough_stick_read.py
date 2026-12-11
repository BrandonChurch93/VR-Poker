# p1_rough_stick_read.py -- the read (1) of p1_rough_stick_words.txt (pushed before this tool): row P1 on the ROUGH from the seat, counted
# in the kept still's pose WITH THE TOOTHPICK LAID. p1_film_stick_read.py with the rough's paths and tier word; the lines changed are in
# p1_rough_stick_note0.txt by diff. By files and one kept still alone: no make, no draw, no test, no bar; no file written. Under
# ulimit -v 3000000, python3 -B. One process. No line is cut but the pose record's word "what" (its first 200 characters, said in that line).
# The rough tier's places a px are the drawer's hardware's: UNKNOWN; A and B are 4-place patterns as line9_msaa_read.py took them; the 64
# are the middles of an 8 x 8 grid a px, this tool's own. Depth is tested among the head's, the two balls' and the stick's triangles:
# the body and the room are NOT laid. The rough still's row holds no px of points: that check prints 0 points and nan.
import sys, os, io, json, contextlib, subprocess, resource, time
import numpy as np
from PIL import Image
sys.dont_write_bytecode = True
os.chdir("/home/user/workspace/VR-Poker"); t0 = time.time()
GLB = "public/assets/men/vince-head.rough.glb"; SD = "/tmp/vh/foldnormal/draw/placed_rough"; STILL = SD + "/vince_rough_seat_laugh.png"; WJ = SD + "/weights.jsonl"
POSE = "/tmp/vh/pw/laugh.rough.json"; CAM = "0,1.25,0.898,-0.859,1.23,0,70"; E = "/tmp/vh/excess/"; NAMES = "/tmp/vh/game/src/faces/names.ts"
PAT = {"A": [(-0.125, -0.375), (0.375, -0.125), (-0.375, 0.125), (0.125, 0.375)]}; PAT["B"] = [(dx, -dy) for dx, dy in PAT["A"]]; PAT["middle"] = [(0.0, 0.0)]; PAT["the 64"] = [((i + 0.5) / 8 - 0.5, (k + 0.5) / 8 - 0.5) for k in range(8) for i in range(8)]
def blob(p): return subprocess.check_output(["git", "hash-object", "--no-filters", p]).decode().strip()
def carry(path, argv):
    ns = {"__name__": "carried"}; old = sys.argv; sys.argv = argv
    with contextlib.redirect_stdout(io.StringIO()) as o: exec(compile(open(path).read(), path, "exec"), ns)
    sys.argv = old; return ns, o.getvalue()
print("p1_rough_stick_read.py | the placed rough %s blob %s | the still %s blob %s | its weights.jsonl blob %s | the pose record %s blob %s" % (GLB, blob(GLB), STILL, blob(STILL), blob(WJ), POSE, blob(POSE)))
print("   shade_sum.py blob %s | jaw050_rows_faces.py blob %s | the drawer's config /tmp/vh/game/config/showcase.json blob %s" % (blob("/tmp/vh/seam/shade_sum.py"), blob(E + "jaw050_rows_faces.py"), blob("/tmp/vh/game/config/showcase.json")))
print("   pattern A (x right, y down, from the px's middle): %s | pattern B: %s | which the drawer's hardware used: UNKNOWN" % (PAT["A"], PAT["B"]))
print("   the 64: the middles of an 8 x 8 grid a px | the game tree's config/showcase.json tiers (samples a px): %s | which tree drew this still and which places its hardware took: UNKNOWN" % ", ".join("%s %s" % (k, v.get("samples")) for k, v in json.load(open("/tmp/vh/game/config/showcase.json"))["tiers"].items() if isinstance(v, dict)))
rows = [json.loads(l) for l in open(WJ)]; cl = [r for r in rows if r.get("lineId") == "C6.21"]; seat = [r for r in cl if r["cell"].endswith("seat_laugh.png")]
print("== the still's weights: rows of C6.21 in the weights.jsonl %d; the seat laugh's row: tick %s since %s; its shapes the same as the first C6.21 row's (the one jaw050_rows_faces.py takes): %s" % (len(cl), seat[0]["tick"], seat[0]["lineSince"], seat[0]["shapes"] == cl[0]["shapes"]))
A, oa = carry(E + "jaw050_rows_faces.py", ["x", "rough", E + "line10_rim_more.py", E + "line10_rim_sum.py", E + "line10_rims.py", WJ, NAMES])
print("== jaw050_rows_faces.py carried with the still's own weights.jsonl; its own lines, whole:")
for l in oa.splitlines(): print("   | " + l)
P0, T0, part, num, fold, ra, rb, poseA, page, shows = (A[k] for k in "P0 T part num fold ra rb pose page shows".split()); T0 = np.asarray(T0)
def stands(Q):  # own_peak_fold_eased.py's stands, on posed points
    xa, xb, ya, yb = Q[ra, 0], Q[rb, 0], Q[ra, 1], Q[rb, 1]; out = {}
    for i in np.nonzero(fold & (np.abs(Q[:, 0]) < 0.036))[0]:
        x = Q[i, 0]; ok = (x >= np.minimum(xa, xb) - 5e-5) & (x <= np.maximum(xa, xb) + 5e-5)
        if not ok.any(): continue
        u = np.where(np.abs(xb - xa) < 1e-12, 0, np.clip((x - xa) / np.where(np.abs(xb - xa) < 1e-12, 1, xb - xa), 0, 1)); out[int(i)] = Q[i, 1] - (ya + u * (yb - ya))[ok].max()
    return out
SRC = open("/tmp/vh/seam/shade_sum.py").read(); PRE = SRC[SRC.index("import sys, io, json"):SRC.index("x0b = int(max(np.floor(X.min())")]
ns = {}; old = sys.argv; sys.argv = ["x", GLB, POSE, "t", "0,0,1279,719", "cam=" + CAM]
with contextlib.redirect_stdout(io.StringIO()): exec(PRE, ns)
sys.argv = old; S = ns["S"]; X = np.asarray(ns["X"], float) / S; Y = np.asarray(ns["Y"], float) / S; Z = np.asarray(ns["Z"], float); T = np.asarray(ns["T"]); h = ns["h"]; Pp = np.asarray(ns["P"], float); d = ns["d"]; mmpx = float(ns["mmpx"])
same_p = len(h["P"]) == len(P0) and bool(np.allclose(np.asarray(h["P"], float), np.asarray(P0, float), atol=1e-7)); same_t = bool(np.array_equal(np.asarray(h["T"]), T0)); first = bool(np.array_equal(T[:len(T0)], T0))
print("== the two loads laid together: points %d and %d, one for one the same: %s | triangles %d and %d, the same: %s | shade_sum.py's list begins with the head's triangles: %s (then %d of the balls)" % (len(P0), len(h["P"]), same_p, len(T0), len(h["T"]), same_t, first, len(T) - len(T0)))
print("   the pose record: what (its first 200 characters): %s | tier %s | its shapes the same as the still's weights line within 0.0001: %s | camera %s, 1280 x 720 | 1 px is %.3f of the world's mm at the lips by shade_sum.py's own number (%.3f px a mm)" % (str(d.get("what"))[:200], d.get("tier"), all(abs(d["shapes"].get(k, 0) - seat[0]["shapes"].get(k, 0)) <= 1e-4 for k in set(d["shapes"]) | set(seat[0]["shapes"])), CAM, mmpx, 1 / mmpx))
if not (same_p and same_t and first): print("STOPPED: the two loads are not one for one; nothing counted."); sys.exit(2)
jg = ns["j"]; tn = [n_ for n_ in jg["nodes"] if n_.get("name") == "toothpick"][0]; tpr = jg["meshes"][tn["mesh"]]["primitives"][0]; Ps = ns["g"]["acc"](tpr["attributes"]["POSITION"]).astype(float); Ts = ns["g"]["acc"](tpr["indices"]).reshape(-1, 3).astype(int)
Mt = np.array(d["toothpick"]["world"], float).reshape(4, 4).T; Pws = Ps @ Mt[:3, :3].T + Mt[:3, 3]; vs = Pws - np.asarray(ns["eye"], float); Zs = vs @ ns["f"]; Xs = ((vs @ ns["r"]) / Zs / (ns["t"] * ns["W"] / ns["H"]) + 1) / 2 * ns["W"] / S; Ys = (1 - (vs @ ns["u"]) / Zs / ns["t"]) / 2 * ns["H"] / S
nTB = len(T); nPB = len(X); X = np.r_[X, Xs]; Y = np.r_[Y, Ys]; Z = np.r_[Z, Zs]; T = np.vstack([T, Ts + nPB])
fp = (seat[0].get("foldRead") or {}).get("fourPx") or {}; dif = max([max(abs(X[int(k)] - v[0]), abs(Y[int(k)] - v[1])) for k, v in fp.items()] or [float("nan")]); loc = d["toothpick"]["local"][12:15]; tm = seat[0]["toothpickMm"]
print("== the still's own row against this projection: its px of %d points (%s) against mine: the greatest difference %.3f px | its toothpickMm %s against the pose record's local place %s mm: the greatest difference %.3f mm" % (len(fp), ", ".join(sorted(fp)), dif, tm, [round(v * 1000, 2) for v in loc], max(abs(a - b * 1000) for a, b in zip(tm, loc))))
print("== the stick laid: node toothpick of the placed rough, %d points, %d triangles, by the pose record's toothpick.world; in the still its box is x %.2f..%.2f, y %.2f..%.2f px; %.4f to %.4f m before the camera | the list now: %d triangles (head %d, balls %d, stick %d)" % (len(Ps), len(Ts), Xs.min(), Xs.max(), Ys.min(), Ys.max(), Zs.min(), Zs.max(), len(T), len(T0), nTB - len(T0), len(Ts)))
Qa = poseA(page); fi = np.nonzero(fold)[0]; gap = np.linalg.norm(Pp[fi] - Qa[fi], axis=1).max() * 1000
stA = stands(Qa); stP = stands(Pp); ovA = sorted(i for i, s in stA.items() if s > 0.0005); ovP = sorted(i for i, s in stP.items() if s > 0.0005)
print("== Q3. fold points within 36 mm of the middle that have a rim edge over them: %d | over 0.5 mm over the rim at the weights line's pose (4 decimals): %d, the highest %.2f mm | at the pose record's pose: %d, the highest %.2f mm | the same points: %s | the two poses apart on the fold's points by at most %.4f mm" % (len(stP), len(ovA), max(stA.values()) * 1000, len(ovP), max(stP.values()) * 1000, ovA == ovP, gap))
for i in ovP: print("   point %d: %.2f mm over the rim; in the still at px %.2f, %.2f (x right, y down, px's corner 0,0)" % (i, stP[i] * 1000, X[i], Y[i]))
over = np.zeros(len(P0), bool); over[ovP] = True; skin = part == num["skin"]; foldT = skin[T0].all(1) & fold[T0].any(1); holdsT = foldT & over[T0].any(1); hi = np.nonzero(holdsT)[0]
print("== fold triangles (every corner skin, a corner of the fold): %d; of them holding a point over the rim: %d: %s" % (int(foldT.sum()), len(hi), ", ".join("%d %s" % (t, T0[t].tolist()) for t in hi)))
if not len(hi): print("NO such triangle at this pose: nothing to count."); sys.exit(0)
def area(t): a, b, c = T0[t]; return abs((X[b] - X[a]) * (Y[c] - Y[a]) - (X[c] - X[a]) * (Y[b] - Y[a])) / 2
print("   their area in the still with nothing before them: %.2f px in all (%s)" % (sum(area(t) for t in hi), ", ".join("%.2f" % area(t) for t in hi)))
xs = X[T0[hi]]; ys = Y[T0[hi]]; bx0 = max(int(np.floor(xs.min())) - 8, 0); bx1 = min(int(np.ceil(xs.max())) + 8, 1279); by0 = max(int(np.floor(ys.min())) - 8, 0); by1 = min(int(np.ceil(ys.max())) + 8, 719)
gy, gx = np.mgrid[by0:by1 + 1, bx0:bx1 + 1]; tx = X[T]; ty = Y[T]
cand = np.nonzero((tx.max(1) >= bx0) & (tx.min(1) <= bx1 + 1) & (ty.max(1) >= by0) & (ty.min(1) <= by1 + 1) & (Z[T].min(1) > 0))[0]; isH = np.zeros(len(T), bool); isH[:len(T0)] = holdsT
print("   the box read: x %d..%d, y %d..%d; triangles that reach it %d of %d" % (bx0, bx1, by0, by1, len(cand), len(T)))
inv_num = {v: k for k, v in num.items()}
def kind(ti):
    if ti < 0: return "nothing of the head's file"
    if ti >= nTB: return "the toothpick"
    if ti >= len(T0): return "a ball"
    c = T0[ti]
    if isH[ti]: return "a fold triangle holding a point over the rim"
    if foldT[ti]: return "another fold triangle"
    if shows[c].all(): return "the lower lip's showing skin"
    ks = sorted(set(inv_num[int(p)] for p in part[c])); return "other: " + "+".join(ks)
def raster(ox, oy):
    px = gx + 0.5 + ox; py = gy + 0.5 + oy; depth = np.full(px.shape, 1e9); tid = np.full(px.shape, -1, np.int64); cov = np.zeros(px.shape, bool)
    with np.errstate(all="ignore"):
        for ti in cand:
            a, b, c = T[ti]; den = (Y[b] - Y[c]) * (X[a] - X[c]) + (X[c] - X[b]) * (Y[a] - Y[c])
            if abs(den) < 1e-12: continue
            la = ((Y[b] - Y[c]) * (px - X[c]) + (X[c] - X[b]) * (py - Y[c])) / den; lb = ((Y[c] - Y[a]) * (px - X[c]) + (X[a] - X[c]) * (py - Y[c])) / den; lc = 1 - la - lb
            ins = (la >= 0) & (lb >= 0) & (lc >= 0)
            if not ins.any(): continue
            if isH[ti]: cov |= ins
            z = 1.0 / (la / Z[a] + lb / Z[b] + lc / Z[c]); ok = ins & (z < depth); depth[ok] = z[ok]; tid[ok] = ti
    return tid, cov
IMG = np.asarray(Image.open(STILL).convert("RGB")).astype(int); assert IMG.shape == (720, 1280, 3), IMG.shape
CNT = {}
for pn in ("middle", "A", "B", "the 64"):
    near = np.zeros(gx.shape, int); covn = np.zeros(gx.shape, int); hid = {}
    for ox, oy in PAT[pn]:
        tid, cov = raster(ox, oy); isn = (tid >= 0) & isH[np.clip(tid, 0, None)]; near += isn; covn += cov
        for t in tid[cov & ~isn].tolist(): hid[kind(t)] = hid.get(kind(t), 0) + 1
    CNT[pn] = near; n = len(PAT[pn])
    print("== pattern %s (%d place%s a px): places whose NEAREST surface is such a triangle: %d, in %d px (%s) | places such a triangle covers with no depth tested: %d, in %d px | covered but something nearer: %d places: %s" % (pn, n, "" if n == 1 else "s", int(near.sum()), int((near > 0).sum()), ", ".join("%d px with %d" % (int((near == k).sum()), k) for k in range(1, n + 1) if (near == k).any()), int(covn.sum()), int((covn > 0).sum()), int(covn.sum() - near.sum()), "; ".join("%s %d" % kv for kv in sorted(hid.items())) or "none"))
any_ = (CNT["A"] > 0) | (CNT["B"] > 0) | (CNT["middle"] > 0); yy, xx = np.nonzero(any_)
c64 = CNT["the 64"]; print("== the 64 summed: places %d = %.2f px of area | px that hold at least one place: %d | px with 32 places or more: %d | px with all 64: %d | the greatest in one px: %d of 64" % (int(c64.sum()), c64.sum() / 64.0, int((c64 > 0).sum()), int((c64 >= 32).sum()), int((c64 == 64).sum()), int(c64.max())))
print("== the px that hold at least one such place under A, B or the middle: %d. Each: x, y | places under A, under B, the middle | the still's colour there | left | right | over | under" % len(yy))
def col(x, y): return "(%d,%d,%d)" % tuple(IMG[y, x]) if 0 <= x < 1280 and 0 <= y < 720 else "(off)"
for r, c in zip(yy, xx):
    x = bx0 + c; y = by0 + r
    print("   px %d,%d | A %d, B %d, middle %d | %s | %s | %s | %s | %s" % (x, y, CNT["A"][r, c], CNT["B"][r, c], CNT["middle"][r, c], col(x, y), col(x - 1, y), col(x + 1, y), col(x, y - 1), col(x, y + 1)))
print("V1, V2 against the forecast (V1: covered with no depth tested 6, 22, 27 as p1_seat_still.print; V2: nearest with the stick: middle 0 or 1, A 3 to 6, B 3 to 7, the 64 60 to 160 places in 6 to 16 px): nearest now: middle %d, A %d in %d px, B %d in %d px, the 64 %d in %d px | without the stick (p1_seat_still.print): middle 1, A 6 in 5 px, B 7 in 5 px, no 64-place count" % (int(CNT["middle"].sum()), int(CNT["A"].sum()), int((CNT["A"] > 0).sum()), int(CNT["B"].sum()), int((CNT["B"] > 0).sum()), int(CNT["the 64"].sum()), int((CNT["the 64"] > 0).sum())))
print("NOT READ: the stick's visible flag in the page and its turn about its own line in the still (the record's of Dec 9 is laid; its place is checked above). The body and the room (not laid). The drawer's own places a px. No word on how the still reads to the eye. No bar; P1 stays as it reads; no toothpick row is read here.")
print("ended; %.1f s; peak memory %d MB" % (time.time() - t0, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024))
