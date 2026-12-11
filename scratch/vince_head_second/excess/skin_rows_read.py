# skin_rows_read.py <rough|film> -- the read of skin_rows_words.txt (pushed before this tool), on the lead's B6074 (7). By files and the kept
# still alone: no make, no picture drawn, no test, no bar. One tier a run. Run in the clone at agent/head-vince under ulimit -v 3000000, python3 -B.
import sys, os, io, json, contextlib, subprocess, resource, time, collections
import numpy as np
from PIL import Image
sys.dont_write_bytecode = True
tier = sys.argv[1]; assert tier in ("rough", "film"); os.chdir("/home/user/workspace/VR-Poker"); t0 = time.time()
glb = "public/assets/men/vince-head.%s.glb" % tier; pose = "/tmp/vh/joinrest/V_asis_%s/restb.%s.json" % (tier, tier); still = "/tmp/vh/joinrest/V_asis_%s/vince_%s_seat_rest.png" % (tier, tier)
CAM = "0,1.25,0.898,-0.859,1.23,0,70"; LINE = 365; COLS = list(range(637, 648)); SKIN = [LINE - 14, LINE - 13, LINE - 12]; PEAK = list(range(LINE - 8, LINE - 1)); BX0, BY0, BX1, BY1 = 630, 345, 654, 370
SRC = open("/tmp/vh/seam/shade_sum.py").read(); PRE = SRC[SRC.index("import sys, io, json"):SRC.index("x0b = int(max(np.floor(X.min())")]
blob = subprocess.check_output(["git", "hash-object", "--no-filters", glb]).decode().strip(); sblob = subprocess.check_output(["git", "hash-object", "--no-filters", still]).decode().strip()
ns = {}; old = sys.argv; sys.argv = ["x", glb, pose, "t", "0,0,1279,719", "cam=" + CAM]
with contextlib.redirect_stdout(io.StringIO()): exec(PRE, ns)
sys.argv = old
S = ns["S"]; X = np.asarray(ns["X"], float); Y = np.asarray(ns["Y"], float); Z = np.asarray(ns["Z"], float); T = np.asarray(ns["T"]); kind = np.asarray(ns["kind"]); n = ns["nHead"]; h = ns["h"]; T0 = np.asarray(h["T"]); nT0 = len(T0)
UV = ns["UV"]; img = ns["img"]; Hh, Ww = ns["Hh"], ns["Ww"]; C = np.asarray(ns["C"], float)[:, :3]; P = np.asarray(ns["P"], float); behind = np.asarray(ns["behind"]); eye = ns["eye"]; Pw = np.asarray(ns["Pw"], float); NAMES = ns["NAMES"]; j = ns["j"]
print("skin_rows_read.py %s | %s blob %s, %d B | pose %s | still %s blob %s | camera %s, 1280 x 720 | points of the head %d, triangles %d | COLOR_0 as the raster holds it: greatest %.3f | 1 px is %.2f of the file's thousandths at the lips | colour picture %d x %d" % (tier, glb, blob, os.path.getsize(glb), pose, still, sblob, CAM, n, nT0, C.max(), ns["mmpx"], Ww, Hh))
# the raster: shade_sum.py's recipe, only on triangles that touch the box
ya0, xa0 = BY0 * S, BX0 * S; ht, wd = (BY1 + 1 - BY0) * S, (BX1 + 1 - BX0) * S; Xr = X - xa0; Yr = Y - ya0
depth = np.full((ht, wd), 1e9); tid = np.full((ht, wd), -1, np.int32); tx = Xr[T]; ty = Yr[T]
cand = np.nonzero((tx.max(1) >= 0) & (tx.min(1) <= wd) & (ty.max(1) >= 0) & (ty.min(1) <= ht) & (Z[T] > 0).all(1))[0]
for ti in cand:
    a, bb, c = T[ti]
    xa = max(int(np.floor(tx[ti].min())), 0); xb = min(int(np.ceil(tx[ti].max())), wd - 1); ya = max(int(np.floor(ty[ti].min())), 0); yb = min(int(np.ceil(ty[ti].max())), ht - 1)
    if xa > xb or ya > yb: continue
    den = (Yr[bb] - Yr[c]) * (Xr[a] - Xr[c]) + (Xr[c] - Xr[bb]) * (Yr[a] - Yr[c])
    if abs(den) < 1e-12: continue
    px, py = np.meshgrid(np.arange(xa, xb + 1) + 0.5, np.arange(ya, yb + 1) + 0.5)
    la = ((Yr[bb] - Yr[c]) * (px - Xr[c]) + (Xr[c] - Xr[bb]) * (py - Yr[c])) / den; lb = ((Yr[c] - Yr[a]) * (px - Xr[c]) + (Xr[a] - Xr[c]) * (py - Yr[c])) / den; lc = 1 - la - lb
    z = 1.0 / (la / Z[a] + lb / Z[bb] + lc / Z[c]); sub = depth[ya:yb + 1, xa:xb + 1]; ok = (la >= 0) & (lb >= 0) & (lc >= 0) & (z < sub)
    sub[ok] = z[ok]; tid[ya:yb + 1, xa:xb + 1][ok] = ti
print("   the raster: %d triangles touch the box x %d..%d, y %d..%d; cells of the box with no triangle %d of %d" % (len(cand), BX0, BX1, BY0, BY1, int((tid < 0).sum()), tid.size))
def lin(c): c = c / 255.0; return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
def enc(c): return np.where(c <= 0.0031308, c * 12.92, 1.055 * np.clip(c, 0, None) ** (1 / 2.4) - 0.055) * 255.0
def q(c): c = np.asarray(c, float); return 100.0 * (c[0] - c[1]) / max(c[0] + c[1] + c[2], 1e-9)
lips = P[behind].mean(0)
def px_read(x, y):
    sl = (slice((y - BY0) * S, (y - BY0 + 1) * S), slice((x - BX0) * S, (x - BX0 + 1) * S)); t = tid[sl]; R, Cc = np.nonzero(t >= 0)
    kinds = collections.Counter(kind[t[R, Cc]].tolist()); kinds[0] = int((t < 0).sum())
    hd = t[R, Cc] < nT0; R, Cc = R[hd], Cc[hd]
    if not len(R): return kinds, None
    ti = t[R, Cc]; a_, b_, c_ = T[ti].T; pxs = sl[1].start + Cc + 0.5; pys = sl[0].start + R + 0.5
    den = (Yr[b_] - Yr[c_]) * (Xr[a_] - Xr[c_]) + (Xr[c_] - Xr[b_]) * (Yr[a_] - Yr[c_])
    la = ((Yr[b_] - Yr[c_]) * (pxs - Xr[c_]) + (Xr[c_] - Xr[b_]) * (pys - Yr[c_])) / den; lb = ((Yr[c_] - Yr[a_]) * (pxs - Xr[c_]) + (Xr[a_] - Xr[c_]) * (pys - Yr[c_])) / den
    wq = np.stack([la / Z[a_], lb / Z[b_], (1 - la - lb) / Z[c_]], 1); wq /= wq.sum(1)[:, None]
    uv = wq[:, 0:1] * UV[a_] + wq[:, 1:2] * UV[b_] + wq[:, 2:3] * UV[c_]
    texel = img[np.clip((uv[:, 1] * Hh).astype(int), 0, Hh - 1), np.clip((uv[:, 0] * Ww).astype(int), 0, Ww - 1)]
    c0 = wq[:, 0:1] * C[a_] + wq[:, 1:2] * C[b_] + wq[:, 2:3] * C[c_]
    unlit = enc((lin(texel) * c0).mean(0)); texonly = enc(lin(texel).mean(0))
    place = ((wq[:, 0:1] * P[a_] + wq[:, 1:2] * P[b_] + wq[:, 2:3] * P[c_]).mean(0) - lips) * 1000
    nl = np.cross(P[b_] - P[a_], P[c_] - P[a_]); nw = np.cross(Pw[b_] - Pw[a_], Pw[c_] - Pw[a_]); mid = (Pw[a_] + Pw[b_] + Pw[c_]) / 3
    sg = np.sign((nw * (eye - mid)).sum(1)); sg[sg == 0] = 1; nl = nl * sg[:, None]; nl /= np.maximum(np.linalg.norm(nl, axis=1), 1e-12)[:, None]
    return kinds, dict(unlit=unlit, texonly=texonly, c0=c0.mean(0), place=place, normal=nl.mean(0), cells=len(R))
im = np.asarray(Image.open(still).convert("RGB")).astype(float); assert im.shape[:2] == (720, 1280), im.shape
print("   CONTROL (c): the two eyeballs against the mean of the points behind the lips, in the head file's own axes, thousandths (x, y, z):")
for nd in j["nodes"]:
    if str(nd.get("name", "")).startswith("eyeball_"): print("      %s: %s (the node's own place in the file, less the lips' mean at this pose)" % (nd["name"], ", ".join("%+.1f" % v for v in ((np.array(nd.get("translation", [0, 0, 0]), float) - lips) * 1000))))
print("   CONTROL (b): the raster's own line by column (the first row from the top of y %d..%d where 32 or more of the px's 64 cells show skin behind the lips, kinds 3, 4, 12), beside the reader's %d:" % (BY0, BY1, LINE))
out = []
for x in COLS:
    row = None
    for y in range(BY0, BY1 + 1):
        k, _ = px_read(x, y)
        if k.get(3, 0) + k.get(4, 0) + k.get(12, 0) >= 32: row = y; break
    out.append("%d:%s" % (x, row))
print("      " + " ".join(out))
print("   kinds: " + "; ".join("%d %s" % (i, nm) for i, nm in enumerate(NAMES)))
rows = {}
for name, ys in (("SKIN ROWS (12 to 14 over the line)", SKIN), ("PEAK ROWS (2 to 8 over the line)", PEAK)):
    print("######## %s: y %d..%d, by column; each line the mean over the rows' px" % (name, ys[0], ys[-1]))
    for x in COLS:
        K = collections.Counter(); rec = []
        for y in ys:
            k, r = px_read(x, y); K.update(k); rows[(x, y)] = r
            if r: rec.append(r)
        K = {k: v for k, v in K.items() if v}
        if not rec: print("   x %d: no cell of the head; kinds %s" % (x, dict(sorted(K.items())))); continue
        pl = np.mean([r["place"] for r in rec], 0); nm_ = np.mean([r["normal"] for r in rec], 0); un = np.mean([r["unlit"] for r in rec], 0); tx_ = np.mean([r["texonly"] for r in rec], 0); c0 = np.mean([r["c0"] for r in rec], 0); st = im[ys[0]:ys[-1] + 1, x].mean(0)
        print("   x %d: cells by kind %s | place x %+.1f, y %+.1f, z %+.1f | normal toward the camera x %+.2f, y %+.2f, z %+.2f | texel %d, %d, %d; COLOR_0 %.3f, %.3f, %.3f; UNLIT %d, %d, %d, q %.1f, R/G %.3f | STILL %d, %d, %d, q %.1f, R/G %.3f" % (x, dict(sorted(K.items())), pl[0], pl[1], pl[2], nm_[0], nm_[1], nm_[2], *np.round(tx_), *c0, *np.round(un), q(un), un[0] / max(un[1], 1e-9), *np.round(st), q(st), st[0] / max(st[1], 1e-9)))
print("######## BY COLUMN: the reader's number on the still, and the same rows on the unlit colour (texel times COLOR_0, no light, no grade)")
print("   q of a px is taken on the px's own colour and then averaged (skin: mean of y %d..%d; peak: the greatest of y %d..%d), as the reader does." % (SKIN[0], SKIN[-1], PEAK[0], PEAK[-1]))
tab = []
for x in COLS:
    sq = np.mean([q(im[y, x]) for y in SKIN]); pq = [q(im[y, x]) for y in PEAK]; pk = int(np.argmax(pq)); py = PEAK[pk]
    us = [q(rows[(x, y)]["unlit"]) for y in SKIN if rows[(x, y)]]; up = {y: q(rows[(x, y)]["unlit"]) for y in PEAK if rows[(x, y)]}
    if not us or py not in up: print("   x %d: still skin q %.1f, peak q %.1f at y %d | unlit: no cell of the head in a row needed" % (x, sq, pq[pk], py)); continue
    usm = float(np.mean(us)); d_st = pq[pk] - sq; d_un = up[py] - usm; d_un_own = max(up.values()) - usm
    tab.append((d_st, d_un, d_un_own, sq, usm))
    print("   x %d: STILL skin q %.1f, peak q %.1f (at y %d), peak less skin %+.1f | UNLIT skin q %.1f, q at that row %.1f, peak less skin at the same rows %+.1f (the unlit's own greatest of the rows less its skin %+.1f) | LEFT (still's less unlit's at the same rows) %+.1f" % (x, sq, pq[pk], py, d_st, usm, up[py], d_un, d_un_own, d_st - d_un))
if tab:
    A = np.array(tab); md = np.median(A, 0)
    print("   THE MIDDLE OF THE %d COLUMNS: still's peak less skin %+.2f | unlit's at the same rows %+.2f (unlit's own greatest %+.2f) | left %+.2f | still's skin q %.2f, unlit's skin q %.2f" % (len(A), md[0], md[1], md[2], float(np.median(A[:, 0] - A[:, 1])), md[3], md[4]))
print("ended; %.1f s; peak memory %d MB" % (time.time() - t0, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024))
