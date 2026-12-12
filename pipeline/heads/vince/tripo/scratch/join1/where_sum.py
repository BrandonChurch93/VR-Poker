# where_sum.py -- the read of the lead's B7125 (2); where_words.txt (pushed before this file was written). Where on the upper teeth
# the two tiers' form differs at the row's lines, on the PLACED pair: the lines that meet the film's upper teeth and not the
# rough's; the film's triangle and the met place; by piece and by angle along the arch; how far the rough's upper teeth stand
# from the met places. The lines of teeth_sum.py that read the stick, the rays, the places and the nearest place on a triangle
# stand here as they are. No draw, no make, no file written; it prints. No line is cut.
# The film file is 9,989,532 B (spare 10,468 B); the two files are opened for reading only.
# use: bash /dev/shm/fold2_sheet/fold2_capped.sh /dev/shm/join1/where_sum.py        (cwd = the clone)
import sys, os, math, time, shutil, signal, hashlib
sys.dont_write_bytecode = True
BOUND = 30; free = shutil.disk_usage("/").free // (1024 * 1024); t00 = time.time()
def stopb(sig, frm):
    print("STOPPED BY THE TOOL'S OWN ALARM AT ITS BOUND OF %d s (%.1f s). What is printed above is all that was read." % (BOUND, time.time() - t00)); sys.stdout.flush(); os._exit(9)
signal.signal(signal.SIGALRM, stopb); signal.alarm(BOUND)
print("where_sum.py | the bound %d s | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB" % (BOUND, free, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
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
def nearest_on(p, A, B, C):
    e1 = B - A; e2 = C - A; v = p[None] - A
    d00 = (e1 * e1).sum(1); d01 = (e1 * e2).sum(1); d11 = (e2 * e2).sum(1); d20 = (v * e1).sum(1); d21 = (v * e2).sum(1); den = d00 * d11 - d01 * d01
    with np.errstate(divide="ignore", invalid="ignore"):
        b1 = (d11 * d20 - d01 * d21) / den; b2 = (d00 * d21 - d01 * d20) / den
    inside = (den > 1e-30) & (b1 >= 0) & (b2 >= 0) & (b1 + b2 <= 1)
    best = np.nan_to_num(A + b1[:, None] * e1 + b2[:, None] * e2); dist = np.where(inside, np.linalg.norm(best - p[None], axis=1), np.inf)
    for P_, Q_ in ((A, B), (B, C), (C, A)):
        w = Q_ - P_; l = (w * w).sum(1); t = np.clip(((p[None] - P_) * w).sum(1) / np.where(l > 0, l, 1.0), 0, 1); c = P_ + t[:, None] * w; dd = np.linalg.norm(c - p[None], axis=1)
        m = dd < dist; best[m] = c[m]; dist[m] = dd[m]
    i = int(np.argmin(dist)); return best[i], float(dist[i])
def pieces(TT):       # the triangles joined into pieces by shared points; the piece's number of each triangle, the largest piece 0
    par = {}
    def find(a):
        while par.setdefault(a, a) != a:
            par[a] = par[par[a]]; a = par[a]
        return a
    for a, b, c in TT.tolist():
        ra, rb, rc = find(a), find(b), find(c); par[rb] = ra; par[find(c)] = ra
    roots = [find(a) for a in TT[:, 0].tolist()]; sizes = {}
    for r in roots: sizes[r] = sizes.get(r, 0) + 1
    order = sorted(sizes, key=lambda r: (-sizes[r], r)); num = dict((r, i) for i, r in enumerate(order))
    return np.array([num[r] for r in roots]), [sizes[r] for r in order]
G = dict((t_, M.load(PATHS[t_])) for t_ in "RF"); PK = dict((t_, pick_of(G[t_])) for t_ in "RF"); HD = {}
for t_ in "RF":
    g = G[t_]; h = g["head"]; pn = h["node"]["extras"]["partNumbers"]; part = np.asarray(h["part"]); T = np.asarray(h["T"]).astype(np.int64).reshape(-1, 3)
    TT = T[(part[T] == pn["teeth_upper"]).all(1)]; lab, sizes = pieces(TT)
    HD[t_] = dict(P0=np.asarray(h["P"], float), TT=TT, TV=np.unique(TT), lab=lab, sizes=sizes, names=list(h["names"]), DA=[np.asarray(g["acc"](tg["POSITION"])).astype(float) for tg in h["targets"]])
    print("   the %s file: %s | %d B | sha256 %s | the upper teeth: %d triangles in %d pieces by shared points; the pieces' triangles, the largest first: %s" % (TIER[t_], PATHS[t_], os.path.getsize(PATHS[t_]), sha(PATHS[t_]), len(TT), len(sizes), ",".join(str(s_) for s_ in sizes)))
def posed(t_, face):
    hd = HD[t_]; D = np.zeros((len(hd["P0"]), 3))
    for k_, v in face.items():
        if v and k_ in hd["names"]: D += float(v) * hd["DA"][hd["names"].index(k_)]
    return (hd["P0"] + D).astype(np.float32).astype(float)
FACE = lambda k: dict((n_, w * k / 10) for n_, w in OWN.items())
mm3 = lambda v: "(%.3f, %.3f, %.3f)" % (v[0] * 1000, v[1] * 1000, v[2] * 1000); held = lambda ok: "HELD" if ok else "FELL"
fv = HD["F"]["P0"][HD["F"]["TV"]]; MID = (fv.min(0) + fv.max(0)) / 2
print("   the middle of the film's upper teeth's box at rest: %s mm; the angle of a place is read about it in the x-z plane, 0 degrees to the front (+z), growing toward +x" % mm3(MID))
SETS = [(x_, ring) for x_ in "RF" for ring in RINGS]; REC = []      # (set, k, the film's triangle, the met place, the distance, the line to the rough's nearest place)
for k in range(11):
    face = FACE(k); PR = posed("R", face); PF = posed("F", face); TR = HD["R"]["TT"]; TF = HD["F"]["TT"]
    preR = pre(PR, TR); preF = pre(PF, TF); RA, RB, RC = PR[TR[:, 0]], PR[TR[:, 1]], PR[TR[:, 2]]
    for x_ in "RF":
        st = stick(PK[x_], face)
        for ring in RINGS:
            for o in places_of(st, st["innerRadius"] if ring == "file" else RING):
                d = unit(EYE - o); hitR, tR = rays(o, d, preR[0], preR[1], preR[2]); hitF, tF = rays(o, d, preF[0], preF[1], preF[2]); mR = hitR & (tR > 1e-6); mF = hitF & (tF > 1e-6)
                if mF.any() and not mR.any():
                    i = int(np.argmin(np.where(mF, tF, np.inf))); place = o + float(tF[i]) * d; q, dist = nearest_on(place, RA, RB, RC); REC.append(((x_, ring), k, i, place, dist, q - place))
print("   %.1f s" % (time.time() - t00)); sys.stdout.flush()
def said(recs):
    if not recs: return "none"
    ds = np.array([r[4] for r in recs]); return "the rough's upper teeth stand off mean %.3f, median %.3f, greatest %.3f mm | the line from the met place to the rough's nearest place, mean %s mm" % (ds.mean() * 1000, np.median(ds) * 1000, ds.max() * 1000, mm3(np.mean([r[5] for r in recs], axis=0)))
setsaid = lambda s_: "the %s's toothpick at %s" % (TIER[s_[0]], RINGSAID[s_[1]]); per = lambda recs: ", ".join(str(sum(1 for r in recs if r[0] == s_)) for s_ in SETS)
print("######## (a) THE LINES THE FILM'S UPPER TEETH ALONE MEET, per set of 143, and (c) how far the rough's stand from the met places")
N = {}; MEANS = {}; MEANX = {}; XS = []
for s_ in SETS:
    recs = [r for r in REC if r[0] == s_]; N[s_] = len(recs)
    if recs:
        pl = np.array([r[3] for r in recs]); MEANS[s_] = float(np.mean([r[4] for r in recs])); MEANX[s_] = float(np.mean([r[5][0] for r in recs])); XS += [float(v) for v in pl[:, 0]]
        print("   %s: lines %d | by pose own00 to own10: %s | the met places' box: least %s, greatest %s | %s" % (setsaid(s_), len(recs), ",".join(str(sum(1 for r in recs if r[1] == k)) for k in range(11)), mm3(pl.min(0)), mm3(pl.max(0)), said(recs)))
    else: print("   %s: lines 0" % setsaid(s_))
print("######## (b)(i) BY PIECE of the film's upper teeth (lines per set in the order: the rough's toothpick at the file's ring, at 1.05 mm, the film's toothpick at the file's ring, at 1.05 mm)")
for p_ in sorted(set(int(HD["F"]["lab"][r[2]]) for r in REC)):
    recs = [r for r in REC if int(HD["F"]["lab"][r[2]]) == p_]; tri = HD["F"]["TT"][HD["F"]["lab"] == p_]; pts = HD["F"]["P0"][np.unique(tri)]
    print("   piece %d: %d triangles, its box at rest least %s, greatest %s | lines %s | different triangles met %d | %s" % (p_, len(tri), mm3(pts.min(0)), mm3(pts.max(0)), per(recs), len(set(r[2] for r in recs)), said(recs)))
print("######## (b)(ii) BY ANGLE along the arch, bins of 10 degrees (lines per set in the same order)")
ang = lambda pl: math.degrees(math.atan2(pl[0] - MID[0], pl[2] - MID[2])); binof = lambda pl: int(math.floor(ang(pl) / 10.0)) * 10
for b_ in sorted(set(binof(r[3]) for r in REC)):
    recs = [r for r in REC if binof(r[3]) == b_]; pl = np.array([r[3] for r in recs])
    print("   %d to %d degrees: lines %s | the met places' box: least %s, greatest %s | %s" % (b_, b_ + 10, per(recs), mm3(pl.min(0)), mm3(pl.max(0)), said(recs)))
got = tuple(N[s_] for s_ in SETS)
print("W1 (the control, the lines the film's alone meet as teeth_sum.print.txt: 25 and 21 with the rough's toothpick, 27 and 29 with the film's): %d and %d, %d and %d : %s" % (got[0], got[1], got[2], got[3], held(got == (25, 21, 27, 29))))
print("W2 (every met place's x between +5 and +35 mm): least %.3f mm, greatest %.3f mm : %s" % (min(XS) * 1000, max(XS) * 1000, held(min(XS) > 0.005 and max(XS) < 0.035)))
print("W3 (the mean distance 1.0 mm or more in each of the four sets): %s : %s" % (", ".join("%.3f" % (MEANS[s_] * 1000) for s_ in SETS), held(all(MEANS[s_] >= 0.001 for s_ in SETS))))
print("W4 (the mean x of the line from the met place to the rough's nearest place negative in each of the four sets): %s mm : %s" % (", ".join("%.3f" % (MEANX[s_] * 1000) for s_ in SETS), held(all(MEANX[s_] < 0 for s_ in SETS))))
print("W5 (the bound %d s; 2 to 10 s expected): %.1f s : %s | root free at the end: %d MB" % (BOUND, time.time() - t00, held(time.time() - t00 < 30), shutil.disk_usage("/").free // (1024 * 1024)))
