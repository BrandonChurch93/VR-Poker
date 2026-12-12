# still_sum.py -- the read of the lead's B7116 (1); still_words.txt (pushed before this file was written). The rough's moving
# upper teeth on the PLACED pair: (a) by shape, (b) by tenth of the laugh's rise, (c) where, (d) the row's counts on the rough
# head with its own toothpick, as the file holds it and with the upper teeth's points held at rest. The lines of teeth_sum.py
# that read the stick, the rays and the places stand here as they are. No draw, no make, no file written; it prints. No line cut.
# The film file is 9,989,532 B (spare 10,468 B); the two files are opened for reading only.
# use: bash /dev/shm/fold2_sheet/fold2_capped.sh /dev/shm/join1/still_sum.py        (cwd = the clone)
import sys, os, math, time, shutil, signal, hashlib
sys.dont_write_bytecode = True
BOUND = 30; free = shutil.disk_usage("/").free // (1024 * 1024); t00 = time.time()
def stopb(sig, frm):
    print("STOPPED BY THE TOOL'S OWN ALARM AT ITS BOUND OF %d s (%.1f s). What is printed above is all that was read." % (BOUND, time.time() - t00)); sys.stdout.flush(); os._exit(9)
signal.signal(signal.SIGALRM, stopb); signal.alarm(BOUND)
print("still_sum.py | the bound %d s | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB" % (BOUND, free, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
if free < 1640: print("NOT RUN: root's free disk reads under 1,640 MB."); sys.exit(3)
import numpy as np
sys.path.insert(0, "/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo")
import mouth_read as M
OFF = np.array([-0.007636, -0.000299, -0.004902]); TURN = 9.5 * math.pi / 180
EYE = np.array([-0.033391, -0.098559, 1.145566])   # names.ts l.153, the row's eye
OWN = {"mouthSmileLeft": 1.00, "mouthSmileRight": 1.00, "mouthStretchLeft": 0.45, "mouthStretchRight": 0.45, "eyeSquintLeft": 0.57, "eyeSquintRight": 0.57, "cheekSquintLeft": 0.50, "cheekSquintRight": 0.50,
       "browInnerUp": 0.90, "noseSneerLeft": 0.11, "noseSneerRight": 0.11, "jawOpen": 0.36, "mouthLowerDownLeft": 0.20, "mouthLowerDownRight": 0.20, "mouthUpperUpLeft": 0.14, "mouthUpperUpRight": 0.14}
RING = 0.00105
sha = lambda p: hashlib.sha256(open(p, "rb").read()).hexdigest()
unit = lambda x: x / np.linalg.norm(x)
PATHS = {"R": "public/assets/men/vince-head.rough.glb", "F": "public/assets/men/vince-head.film.glb"}
TIER = {"R": "rough", "F": "film"}; RINGS = ("file", "1.05"); RINGSAID = {"file": "the file's ring", "1.05": "1.05 mm"}
def pre(P, tris):
    A = P[tris[:, 0]]; return A, P[tris[:, 1]] - A, P[tris[:, 2]] - A
def rays(o, d, A, e1, e2):
    h = np.cross(d[None], e2); det = (e1 * h).sum(1)
    with np.errstate(divide="ignore", invalid="ignore"):
        s = o[None] - A; u = (s * h).sum(1) / det; q = np.cross(s, e1); v = (q @ d) / det; t = (e2 * q).sum(1) / det
        hit = (np.abs(det) >= 1e-18) & (u >= 0) & (u <= 1) & (v >= 0) & (u + v <= 1)
    return hit, t
def pick_of(g):
    j = g["json"]; tp = g["toothpick"]; nd = tp["node"]; ride = (nd.get("extras") or {}).get("rideM")
    if ride is None: ride = (j["meshes"][nd["mesh"]].get("extras") or {}).get("rideM")
    if ride is None: ride = {}
    return dict(S0=np.asarray(tp["P"], float), rest=np.array(nd.get("translation", [0, 0, 0]), float), ride=ride)
def stick(pk, face):
    S0 = pk["S0"]; at = pk["rest"].copy()
    for nm_, mv in pk["ride"].items():
        w = float(face.get(nm_, 0) or 0)
        if w: at += w * np.array(mv[:3], float)
    c = math.cos(TURN); s = math.sin(TURN); Q = S0.copy(); Q[:, 0] = c * S0[:, 0] - s * S0[:, 1]; Q[:, 1] = s * S0[:, 0] + c * S0[:, 1]; at = at + OFF; Q = Q + at
    mid = Q.mean(0); V = Q - mid; d = np.array([0.6, -0.3, 0.7])
    for it in range(20):
        nx = ((V @ d)[:, None] * V).sum(0); d = nx / np.linalg.norm(nx)
    t = V @ d; lo = float(t.min()); hi = float(t.max()); off_ = np.linalg.norm(V - t[:, None] * d, axis=1); radius = float(off_.max()); inner = mid + lo * d; outer = mid + hi * d
    innerIsLow = abs(inner[0]) <= abs(outer[0]); near_end = ((t - lo) if innerIsLow else (hi - t)) <= 0.0005; innerRadius = float(off_[near_end].max())
    if not innerIsLow: inner, outer = outer, inner; d = -d
    return dict(inner=inner, outer=outer, dir=d, length=hi - lo, radius=radius, innerRadius=innerRadius)
def places_of(st, r):
    d = st["dir"]; size = math.hypot(d[2], d[0]); u = np.array([-d[2] / size, 0.0, d[0] / size]); v = np.cross(d, u); places = [st["inner"]]
    for a_ in range(12): places.append(st["inner"] + math.cos(a_ * math.pi / 6) * r * u + math.sin(a_ * math.pi / 6) * r * v)
    return places
G = dict((t_, M.load(PATHS[t_])) for t_ in "RF"); PK = dict((t_, pick_of(G[t_])) for t_ in "RF"); HD = {}
for t_ in "RF":
    g = G[t_]; h = g["head"]; pn = h["node"]["extras"]["partNumbers"]; part = np.asarray(h["part"]); T = np.asarray(h["T"]).astype(np.int64).reshape(-1, 3)
    TT = T[(part[T] == pn["teeth_upper"]).all(1)]; TV = np.unique(TT); PV = np.nonzero(part == pn["teeth_upper"])[0]
    HD[t_] = dict(P0=np.asarray(h["P"], float), T=T, TT=TT, TV=TV, PV=PV, names=list(h["names"]), DA=[np.asarray(g["acc"](tg["POSITION"])).astype(float) for tg in h["targets"]])
    print("   the %s file: %s | %d B | sha256 %s | the head %d points, %d triangles, %d shapes | the upper teeth's points (the number teeth_upper = %s): %d, of them corners of an all-teeth_upper triangle %d; all-teeth_upper triangles %d" % (TIER[t_], PATHS[t_], os.path.getsize(PATHS[t_]), sha(PATHS[t_]), len(HD[t_]["P0"]), len(T), len(HD[t_]["names"]), pn["teeth_upper"], len(PV), len(np.intersect1d(PV, TV)), len(TT)))
def delta(t_, face):
    hd = HD[t_]; D = np.zeros((len(hd["P0"]), 3))
    for k_, v in face.items():
        if v and k_ in hd["names"]: D += float(v) * hd["DA"][hd["names"].index(k_)]
    return D
FACE = lambda k: dict((n_, w * k / 10) for n_, w in OWN.items())
mm3 = lambda v: "(%.3f, %.3f, %.3f)" % (v[0] * 1000, v[1] * 1000, v[2] * 1000); held = lambda ok: "HELD" if ok else "FELL"
EPS = 0.000001
# ---- (a) by shape
print("######## (a) BY SHAPE: the upper teeth's points whose step is over 0.001 mm; the largest step; the mean of those steps (x, y, z) mm; the laugh's weight of the shape")
STEPPED = {}; INLAUGH = {}
for t_ in "RF":
    hd = HD[t_]; rows = []
    for i_, nm_ in enumerate(hd["names"]):
        d = hd["DA"][i_][hd["PV"]]; s = np.linalg.norm(d, axis=1); m = s > EPS
        if m.any(): rows.append((float(s.max()), nm_, int(m.sum()), d[m].mean(0)))
    rows.sort(key=lambda r: -r[0]); STEPPED[t_] = len(rows); INLAUGH[t_] = sum(1 for r in rows if OWN.get(r[1], 0))
    print("   the %s file: shapes that step a point of the upper teeth: %d of %d (of them weighted by the laugh: %d); the others step none" % (TIER[t_], len(rows), len(hd["names"]), INLAUGH[t_]))
    for big, nm_, n_, mean in rows: print("      %s: points %d, the largest step %.4f mm, the mean of the steps %s mm, the laugh's weight %.2f" % (nm_, n_, big * 1000, mm3(mean), OWN.get(nm_, 0)))
# ---- (b) by tenth
print("######## (b) BY TENTH of the laugh's rise: the upper teeth's points moved against rest")
MOVE = {}; MOVED10 = {}
for t_ in "RF":
    hd = HD[t_]; MOVE[t_] = 0.0
    for k in range(11):
        P = (hd["P0"] + delta(t_, FACE(k))).astype(np.float32).astype(float); R = hd["P0"].astype(np.float32).astype(float); d = (P - R)[hd["PV"]]; s = np.linalg.norm(d, axis=1); m = s > EPS; MOVE[t_] = max(MOVE[t_], float(s.max()))
        if k == 10: MOVED10[t_] = hd["PV"][m]
        print("   %s own%02d: moved over 0.001 mm %d of %d, over 0.1 mm %d, over 1.0 mm %d | the largest %.4f mm | the mean move of the moved %s mm" % (TIER[t_], k, int(m.sum()), len(s), int((s > 0.0001).sum()), int((s > 0.001).sum()), s.max() * 1000, mm3(d[m].mean(0)) if m.any() else "none"))
# ---- (c) where
print("######## (c) WHERE, the rough file at rest, mm")
hd = HD["R"]; allp = hd["P0"][hd["PV"]]; print("   all %d points of the upper teeth: least %s | greatest %s" % (len(allp), mm3(allp.min(0)), mm3(allp.max(0))))
if len(MOVED10["R"]):
    mv = hd["P0"][MOVED10["R"]]; print("   the %d points moved over 0.001 mm at own10: least %s | greatest %s | middle %s" % (len(mv), mm3(mv.min(0)), mm3(mv.max(0)), mm3((mv.min(0) + mv.max(0)) / 2)))
else: print("   no point moved over 0.001 mm at own10")
print("   %.1f s" % (time.time() - t00)); sys.stdout.flush()
# ---- (d) the row's counts, the rough head with its own toothpick
FL = {}; TEETHMET = {}
for k in range(11):
    face = FACE(k); P = (hd["P0"] + delta("R", face)).astype(np.float32).astype(float); H = P.copy(); H[hd["PV"]] = hd["P0"].astype(np.float32).astype(float)[hd["PV"]]
    PRE = {"own": pre(P, hd["T"]), "held": pre(H, hd["T"])}; TPRE = pre(H, hd["TT"]); st = stick(PK["R"], face)
    for ring in RINGS:
        places = places_of(st, st["innerRadius"] if ring == "file" else RING)
        for v_ in ("own", "held"):
            fl = []
            for o in places:
                hit, t = rays(o, unit(EYE - o), PRE[v_][0], PRE[v_][1], PRE[v_][2]); fl.append(0 if (hit & (t > 1e-6)).any() else 1)
            FL[(v_, ring, k)] = fl
        n_ = 0
        for o in places:
            hit, t = rays(o, unit(EYE - o), TPRE[0], TPRE[1], TPRE[2]); n_ += 1 if (hit & (t > 1e-6)).any() else 0
        TEETHMET[(ring, k)] = n_
cnt = lambda v_, ring, k: sum(FL[(v_, ring, k)]); row = lambda v_, ring: ",".join(str(cnt(v_, ring, k)) for k in range(11))
OWNK = {"file": [0, 0, 0, 5, 9, 13, 13, 13, 13, 13, 13], "1.05": [0, 0, 0, 3, 10, 13, 13, 13, 13, 13, 13]}             # kinds_sum.print.txt, the rough head and toothpick, own
FILMT = {"file": [0, 0, 3, 0, 4, 8, 10, 13, 13, 13, 13], "1.05": [0, 0, 0, 0, 3, 8, 13, 13, 13, 13, 13]}            # kinds_sum.print.txt, the rough head and toothpick, teeth_upper alone from the film
print("######## (d) THE ROW'S COUNTS of OPEN of 13, own00 to own10, the rough head with its own toothpick")
for ring in RINGS:
    print("   at %s: own %s | the upper teeth held at rest %s | with the film's upper teeth alone (copied from kinds_sum.print.txt) %s | sums of OPEN: own %d, held %d, the film's teeth %d | flags that differ, held against own: %d of 143" % (RINGSAID[ring], row("own", ring), row("held", ring), ",".join(str(c) for c in FILMT[ring]), sum(cnt("own", ring, k) for k in range(11)), sum(cnt("held", ring, k) for k in range(11)), sum(FILMT[ring]), sum(1 for k in range(11) for a_, b_ in zip(FL[("own", ring, k)], FL[("held", ring, k)]) if a_ != b_)))
    print("      by pose, lines of 13 that meet the held upper teeth: %s" % ",".join(str(TEETHMET[(ring, k)]) for k in range(11)))
Mh = sum(abs(cnt("held", ring, k) - cnt("own", ring, k)) for ring in RINGS for k in range(11)); Mf = sum(abs(FILMT[ring][k] - OWNK[ring][k]) for ring in RINGS for k in range(11))
same = sum(1 for ring in RINGS for k in range(11) if cnt("held", ring, k) == FILMT[ring][k]); left = sum(abs(cnt("held", ring, k) - FILMT[ring][k]) for ring in RINGS for k in range(11))
print("   over the 22 cells: M(held) %d | the same measure for the film's upper teeth alone (from the copied counts) %d | cells where held equals the film's teeth's count %d of 22 | the sum of |held - the film's teeth's count| %d" % (Mh, Mf, same, left))
ok = sum(1 for ring in RINGS for k in range(11) if cnt("own", ring, k) == OWNK[ring][k])
print("S1 (the controls: the rough's own counts 22 of 22; the largest move rough 2.2216 mm within 0.001, film 0.0000 mm): own %d of 22 | rough %.4f mm, film %.4f mm : %s" % (ok, MOVE["R"] * 1000, MOVE["F"] * 1000, held(ok == 22 and abs(MOVE["R"] * 1000 - 2.2216) <= 0.001 and MOVE["F"] * 1000 < 0.00005)))
print("S2 (no shape of the film file steps a point of its upper teeth): shapes that step one %d : %s" % (STEPPED["F"], held(STEPPED["F"] == 0)))
print("S3 (holding the rough's upper teeth at rest moves at least one of the 22 counts): M(held) %d : %s" % (Mh, held(Mh >= 1)))
print("S4 (the bound %d s; 3 to 12 s expected): %.1f s : %s | root free at the end: %d MB" % (BOUND, time.time() - t00, held(time.time() - t00 < 30), shutil.disk_usage("/").free // (1024 * 1024)))
print("for B7116 (2), as still_words.txt wrote it: shapes the laugh weights that step a point of the rough's upper teeth: %d" % INLAUGH["R"])
