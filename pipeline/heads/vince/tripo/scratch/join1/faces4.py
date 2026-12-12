# faces4.py -- ONE read-only run granted by the lead's B7185 (3); its rule, forecast and bound are faces4_words.txt, pushed before this
# file was written. It opens the placed rough head file and my own weights file of the rough placed still for reading only, writes
# no file, makes nothing, draws nothing; it prints. No list is cut. The film file, 9,989,532 B (spare 10,468 B), is not opened.
# use: bash /dev/shm/fold2_sheet/fold2_capped.sh /dev/shm/join1/faces4.py        (cwd = the clone)
import sys, os, time, json, shutil, signal, hashlib
sys.dont_write_bytecode = True
BOUND = int(sys.argv[1]) if len(sys.argv) > 1 else 20; free = shutil.disk_usage("/").free // (1024 * 1024); t00 = time.time()
def stopb(sig, frm):
    print("STOPPED BY THE TOOL'S OWN ALARM AT ITS BOUND OF %d s (%.1f s). What is printed above is all that was read." % (BOUND, time.time() - t00)); sys.stdout.flush(); os._exit(9)
signal.signal(signal.SIGALRM, stopb); signal.alarm(BOUND)
print("faces4.py | the bound %d s | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB" % (BOUND, free, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
if free < 1640: print("NOT RUN: root's free disk reads under 1,640 MB."); sys.exit(3)
import numpy as np
sys.path.insert(0, "/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo")
import mouth_read as M
GLB = "public/assets/men/vince-head.rough.glb"; WJ = "/dev/shm/join1/lining_stills/rough_placed/weights.jsonl"
STATED = ((9462, 5), (8765, 5), (8772, 5), (11358, 2))
def closest(p, A, B, C):
    ab = B - A; ac = C - A; ap = p - A; bp = p - B; cp = p - C
    d1 = (ab * ap).sum(1); d2 = (ac * ap).sum(1); d3 = (ab * bp).sum(1); d4 = (ac * bp).sum(1); d5 = (ab * cp).sum(1); d6 = (ac * cp).sum(1)
    vc = d1 * d4 - d3 * d2; vb = d5 * d2 - d1 * d6; va = d3 * d6 - d5 * d4
    with np.errstate(divide="ignore", invalid="ignore"):
        den = va + vb + vc; Q = A + ab * (vb / den)[:, None] + ac * (vc / den)[:, None]
        m = (va <= 0) & (d4 - d3 >= 0) & (d5 - d6 >= 0); w = (d4 - d3) / ((d4 - d3) + (d5 - d6)); Q[m] = (B + (C - B) * w[:, None])[m]
        m = (vb <= 0) & (d2 >= 0) & (d6 <= 0); w = d2 / (d2 - d6); Q[m] = (A + ac * w[:, None])[m]
        m = (d6 >= 0) & (d5 <= d6); Q[m] = C[m]
        m = (vc <= 0) & (d1 >= 0) & (d3 <= 0); w = d1 / (d1 - d3); Q[m] = (A + ab * w[:, None])[m]
        m = (d3 >= 0) & (d4 <= d3); Q[m] = B[m]
        m = (d1 <= 0) & (d2 <= 0); Q[m] = A[m]
    return Q
def nearest(p, A, B, C, N):
    Q = closest(p[None, :], A, B, C); d = np.linalg.norm(Q - p[None, :], axis=1); d[~np.isfinite(d)] = np.inf; i = int(d.argmin()); s = float(((p - Q[i]) * N[i]).sum())
    return float(d[i]) * 1000.0, ("ON" if d[i] < 1e-9 else "BEFORE" if s > 0 else "BEHIND" if s < 0 else "LEVEL"), i
def ray(o, dv, A, B, C, N):
    e1 = B - A; e2 = C - A; h = np.cross(dv[None, :], e2); a = (e1 * h).sum(1); ok = np.abs(a) > 1e-18
    with np.errstate(divide="ignore", invalid="ignore"):
        f = 1.0 / a; s = o[None, :] - A; u = f * (s * h).sum(1); q = np.cross(s, e1); v = f * (q * dv[None, :]).sum(1); t = f * (e2 * q).sum(1)
    hit = ok & (u >= 0) & (v >= 0) & (u + v <= 1) & (t > 1e-9)
    if not hit.any(): return None
    t = np.where(hit, t, np.inf); i = int(t.argmin()); return float(t[i]) * 1000.0, ("from behind (the middle is under it)" if float((dv * N[i]).sum()) > 0 else "from before"), i
raw = open(GLB, "rb").read(); g = M.load(GLB); j = g["json"]; h = g["head"]; nd = h["node"]; pr = j["meshes"][nd["mesh"]]["primitives"][0]
part = np.asarray(h["part"]); T = np.asarray(h["T"]).astype(np.int64).reshape(-1, 3); P0 = np.asarray(h["P"], float); C = g["acc"](pr["attributes"]["COLOR_0"]).astype(int)
name_of = dict((int(v), k) for k, v in nd["extras"]["partNumbers"].items())
print("the file: %s | %d B | sha256 %s | the head: %d points, %d triangles" % (GLB, len(raw), hashlib.sha256(raw).hexdigest(), len(part), len(T)))
wl = open(WJ).readline(); wj = json.loads(wl); shapes = wj["shapes"]
print("the still's pose by its source: %s | action %s, line %s, tick %s | %d shapes named, of them %d the file holds: %s" % (WJ, wj.get("action"), wj.get("lineId"), wj.get("tick"), len(shapes), sum(1 for k in shapes if k in h["names"]), ", ".join("%s %s" % (k, shapes[k]) for k in shapes)))
P1 = M.posed(g, shapes); tp = part[T]; skinT = np.nonzero((tp == 0).all(1))[0]
for q, nm in ((0, "the skin"), (5, "part 5")):
    X = P0[part == q] * 1000.0; print("the box at rest of %s, mm, x, y, z from least to greatest: %.1f..%.1f, %.1f..%.1f, %.1f..%.1f" % ((nm,) + tuple(v for a in range(3) for v in (X[:, a].min(), X[:, a].max()))))
print("THE SKIN (F3): %d triangles whose three points are all of part 0" % len(skinT))
key = {}; wid = np.array([key.setdefault(tuple(np.round(p * 1e6).astype(np.int64)), i) for i, p in enumerate(P0)])
HELD1 = []; BEHIND_REST = []; BEFORE_POSE = []
AX = (("+x", (1, 0, 0)), ("-x", (-1, 0, 0)), ("+y", (0, 1, 0)), ("-y", (0, -1, 0)), ("+z", (0, 0, 1)), ("-z", (0, 0, -1)))
for fno, sp in STATED:
    if not (0 <= fno < len(T)): print("FACE %d: the triangle list has no such row" % fno); HELD1.append(False); continue
    t = T[fno]; ps = [int(part[i]) for i in t]; ok = all(x == sp for x in ps); HELD1.append(ok)
    ar = 0.5 * np.linalg.norm(np.cross(P0[t[1]] - P0[t[0]], P0[t[2]] - P0[t[0]])) * 1e6; mid = P0[t].mean(0) * 1000.0
    print("FACE %d | F1. his STATED part %d against the row's points' parts %s: %s" % (fno, sp, ps, "HELD" if ok else "NOT HELD"))
    print("    F2. points %s | parts %s | COLOR_0 %s | area at rest %.3f mm2 | middle at rest, mm: %.2f, %.2f, %.2f" % ([int(i) for i in t], ", ".join("%d (%s)" % (x, name_of.get(x, "no name")) for x in ps), "; ".join(", ".join(str(int(c)) for c in C[i]) for i in t), ar, mid[0], mid[1], mid[2]))
    for a, b in ((0, 1), (1, 2), (2, 0)):
        m = ((T == t[a]).any(1) & (T == t[b]).any(1)); m[fno] = False; how = "by point numbers"
        if not m.any():
            WT = wid[T]; m = ((WT == wid[t[a]]).any(1) & (WT == wid[t[b]]).any(1)); m[fno] = False; how = "by place (no face shares the two numbers)"
        print("        across the edge %d-%d, %s: %s" % (int(t[a]), int(t[b]), how, "; ".join("face %d of parts %s" % (int(k), [int(x) for x in tp[k]]) for k in np.nonzero(m)[0]) if m.any() else "no face"))
    for tag, P in (("at rest", P0), ("at the still's pose", P1)):
        A = P[T[skinT, 0]]; B = P[T[skinT, 1]]; Cc = P[T[skinT, 2]]; N = np.cross(B - A, Cc - A)
        pts = [("point %d" % int(i), P[i]) for i in t] + [("the middle", P[t].mean(0))]; said = []; sides = []
        for nm, p in pts:
            d, side, i = nearest(p, A, B, Cc, N); said.append("%s %.3f mm %s (skin face %d)" % (nm, d, side, int(skinT[i]))); sides.append(side)
        print("    F3 (a) %s, to the nearest place on the skin: %s" % (tag, "; ".join(said)))
        o = P[t].mean(0); said = []
        for an, dv in AX:
            r = ray(o, np.array(dv, float), A, B, Cc, N); said.append("%s: none" % an if r is None else "%s: %.2f mm %s (skin face %d)" % (an, r[0], r[1], int(skinT[r[2]])))
        print("    F3 (b) %s, from the middle along each axis, the first skin met: %s" % (tag, "; ".join(said)))
        if tag == "at rest": BEHIND_REST.append(sides[3] == "BEHIND")
        elif sp == 5: BEFORE_POSE.append("BEFORE" in sides)
print("THE FORECAST, line by line:")
print("    F1 HELD for all four: %s (%d of 4)" % ("HELD" if all(HELD1) and len(HELD1) == 4 else "NOT HELD", sum(HELD1)))
print("    at rest the middle of each of the four lies BEHIND its nearest skin: %s (%d of %d)" % ("HELD" if all(BEHIND_REST) and len(BEHIND_REST) == 4 else "NOT HELD", sum(BEHIND_REST), len(BEHIND_REST)))
print("    at the still's pose at least one of the three faces of part 5 has a point or its middle BEFORE its nearest skin: %s (%d of %d)" % ("HELD" if any(BEFORE_POSE) else "NOT HELD", sum(BEFORE_POSE), len(BEFORE_POSE)))
print("ended in %.1f s. No file was written; nothing was made or drawn." % (time.time() - t00))
