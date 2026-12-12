# teeth_sum.py -- the read of the lead's B7112 (1); teeth_words.txt (pushed before this file was written). How far the two tiers'
# upper teeth (the files' kind teeth_upper) stand apart on the PLACED pair: (a) their boxes, (b) their surfaces and the best move,
# (c) the row's lines against each tier's upper teeth. The lines of kinds_sum.py that read the stick, the rays and the places
# stand here as they are. No draw, no make, no file written; it prints. No line is cut.
# The film file is 9,989,532 B (spare 10,468 B); the two files are opened for reading only.
# use: bash /dev/shm/fold2_sheet/fold2_capped.sh /dev/shm/join1/teeth_sum.py        (cwd = the clone)
import sys, os, math, time, shutil, signal, hashlib
sys.dont_write_bytecode = True
BOUND = 30; free = shutil.disk_usage("/").free // (1024 * 1024); t00 = time.time()
def stopb(sig, frm):
    print("STOPPED BY THE TOOL'S OWN ALARM AT ITS BOUND OF %d s (%.1f s). What is printed above is all that was read." % (BOUND, time.time() - t00)); sys.stdout.flush(); os._exit(9)
signal.signal(signal.SIGALRM, stopb); signal.alarm(BOUND)
print("teeth_sum.py | the bound %d s | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB" % (BOUND, free, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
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
    TT = T[(part[T] == pn["teeth_upper"]).all(1)]; TV = np.unique(TT)
    HD[t_] = dict(P0=np.asarray(h["P"], float), TT=TT, TV=TV, names=list(h["names"]), DA=[np.asarray(g["acc"](tg["POSITION"])).astype(float) for tg in h["targets"]])
    print("   the %s file: %s | %d B | sha256 %s | the upper teeth (teeth_upper = %s): %d triangles, %d points" % (TIER[t_], PATHS[t_], os.path.getsize(PATHS[t_]), sha(PATHS[t_]), pn["teeth_upper"], len(TT), len(TV)))
def posed(t_, face):
    hd = HD[t_]; D = np.zeros((len(hd["P0"]), 3))
    for k_, v in face.items():
        if v and k_ in hd["names"]: D += float(v) * hd["DA"][hd["names"].index(k_)]
    return (hd["P0"] + D).astype(np.float32).astype(float)
FACE = lambda k: dict((n_, w * k / 10) for n_, w in OWN.items())
mm3 = lambda v: "(%.3f, %.3f, %.3f)" % (v[0] * 1000, v[1] * 1000, v[2] * 1000); held = lambda ok: "HELD" if ok else "FELL"
# ---- (a) the boxes
print("######## (a) THE BOXES of the upper teeth's points, mm, the file's own frame (x, y, z)")
BOX = {}; REST = dict((t_, posed(t_, {})) for t_ in "RF"); MOVE = {}
for nm_, face in (("rest", {}), ("own10", FACE(10))):
    for t_ in "RF":
        Q = posed(t_, face)[HD[t_]["TV"]]; lo = Q.min(0); hi = Q.max(0); BOX[(nm_, t_)] = (lo, hi)
        print("   %s, %s: least %s | greatest %s | middle %s | size %s" % (nm_, TIER[t_], mm3(lo), mm3(hi), mm3((lo + hi) / 2), mm3(hi - lo)))
    (rl, rh), (fl, fh) = BOX[(nm_, "R")], BOX[(nm_, "F")]
    print("   %s, rough minus film: least %s | greatest %s | middle %s | size %s" % (nm_, mm3(rl - fl), mm3(rh - fh), mm3((rl + rh) / 2 - (fl + fh) / 2), mm3((rh - rl) - (fh - fl))))
for t_ in "RF":
    MOVE[t_] = max(float(np.linalg.norm(posed(t_, FACE(k))[HD[t_]["TV"]] - REST[t_][HD[t_]["TV"]], axis=1).max()) for k in range(11))
    print("   the largest move of a point of the %s's upper teeth over the 11 tenths against rest: %.4f mm" % (TIER[t_], MOVE[t_] * 1000))
# ---- (b) the surfaces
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
def onto(pts, tris):      # tris: (A, B, C); gives the nearest places and the distances
    out = [nearest_on(p, tris[0], tris[1], tris[2]) for p in pts]
    return np.array([o[0] for o in out]), np.array([o[1] for o in out])
four = lambda d: "mean %.3f, median %.3f, the 95th of 100 %.3f, the greatest %.3f mm" % (d.mean() * 1000, np.median(d) * 1000, np.percentile(d, 95) * 1000, d.max() * 1000)
TRI = dict((t_, tuple(REST[t_][HD[t_]["TT"][:, c_]] for c_ in range(3))) for t_ in "RF"); PTS = dict((t_, REST[t_][HD[t_]["TV"]]) for t_ in "RF")
print("######## (b) THE SURFACES at rest: from each point of one tier's upper teeth to the nearest place on the other tier's upper teeth")
qRF, dRF = onto(PTS["R"], TRI["F"]); qFR, dFR = onto(PTS["F"], TRI["R"]); before = float(dRF.mean())
print("   as the files hold them: from the rough's %d points to the film's surface: %s | the mean of the lines to the nearest places %s mm" % (len(PTS["R"]), four(dRF), mm3((qRF - PTS["R"]).mean(0))))
print("   as the files hold them: from the film's %d points to the rough's surface: %s | the mean of the lines to the nearest places %s mm" % (len(PTS["F"]), four(dFR), mm3((qFR - PTS["F"]).mean(0))))
Tm = np.zeros(3)
for r_ in range(10):
    q, d_ = onto(PTS["R"] + Tm, TRI["F"]); Tm = Tm + (q - (PTS["R"] + Tm)).mean(0)
q2, d2 = onto(PTS["R"] + Tm, TRI["F"]); q3, d3 = onto(PTS["F"], tuple(a_ + Tm for a_ in TRI["R"])); after = float(d2.mean())
print("   THE BEST MOVE of the rough's upper teeth onto the film's (a move only, 10 rounds): %s mm, %.3f mm long | the last round's own step would be %.4f mm" % (mm3(Tm), np.linalg.norm(Tm) * 1000, np.linalg.norm((q2 - (PTS["R"] + Tm)).mean(0)) * 1000))
print("   after the best move: from the rough's points to the film's surface: %s" % four(d2))
print("   after the best move: from the film's points to the rough's surface: %s" % four(d3))
print("   %.1f s" % (time.time() - t00)); sys.stdout.flush()
# ---- (c) the lines
L = {}
for k in range(11):
    face = FACE(k); TP = {}
    for t_ in "RF":
        P = posed(t_, face); TT = HD[t_]["TT"]; a_, b_, c_ = P[TT[:, 0]], P[TT[:, 1]], P[TT[:, 2]]
        TP[t_] = (pre(P, TT), np.concatenate([a_, b_, c_, (a_ + b_) / 2, (b_ + c_) / 2, (c_ + a_) / 2, (a_ + b_ + c_) / 3]))
    for x_ in "RF":
        st = stick(PK[x_], face)
        for ring in RINGS:
            recs = []
            for o in places_of(st, st["innerRadius"] if ring == "file" else RING):
                d = unit(EYE - o); rec = {}
                for t_ in "RF":
                    (A, e1, e2), S = TP[t_]; hit, t = rays(o, d, A, e1, e2); m = hit & (t > 1e-6)
                    if m.any(): rec[t_] = ("met", float(t[m].min()))
                    else:
                        w = S - o[None]; al = w @ d; perp = w - al[:, None] * d[None]; dist = np.where(al > 0, np.linalg.norm(perp, axis=1), np.inf); i = int(np.argmin(dist)); rec[t_] = ("not", float(dist[i]), perp[i])
                recs.append(rec)
            L[(x_, ring, k)] = recs
three = lambda a: "mean %.3f, least %.3f, greatest %.3f mm" % (np.mean(a) * 1000, np.min(a) * 1000, np.max(a) * 1000) if len(a) else "none"
print("######## (c) THE LINES: the row's lines against each tier's upper teeth as the face poses them; 143 lines a set (11 poses, 13 places)")
HITS = {}
for x_ in "RF":
    for ring in RINGS:
        recs = [r for k in range(11) for r in L[(x_, ring, k)]]; mR = [r for r in recs if r["R"][0] == "met"]; mF = [r for r in recs if r["F"][0] == "met"]; HITS[(x_, ring)] = (len(mR), len(mF))
        both = [r for r in recs if r["R"][0] == "met" and r["F"][0] == "met"]; onlyF = [r for r in recs if r["R"][0] == "not" and r["F"][0] == "met"]; onlyR = [r for r in recs if r["R"][0] == "met" and r["F"][0] == "not"]; none = [r for r in recs if r["R"][0] == "not" and r["F"][0] == "not"]
        print("   the %s's toothpick, at %s: lines %d | meet the rough's upper teeth %d, the film's %d | both %d, the film's alone %d, the rough's alone %d, neither %d" % (TIER[x_], RINGSAID[ring], len(recs), len(mR), len(mF), len(both), len(onlyF), len(onlyR), len(none)))
        print("      both: the first meeting's distance from the place, film minus rough: %s" % three([r["F"][1] - r["R"][1] for r in both]))
        print("      the film's alone: how far the rough's upper teeth lie from the line: %s | which way from the line, mean %s mm" % (three([r["R"][1] for r in onlyF]), mm3(np.mean([r["R"][2] for r in onlyF], axis=0)) if onlyF else "none"))
        print("      the rough's alone: how far the film's upper teeth lie from the line: %s | which way from the line, mean %s mm" % (three([r["F"][1] for r in onlyR]), mm3(np.mean([r["F"][2] for r in onlyR], axis=0)) if onlyR else "none"))
        print("      neither: how far the rough's lie from the line: %s | the film's: %s | which way, mean: the rough's %s mm, the film's %s mm" % (three([r["R"][1] for r in none]), three([r["F"][1] for r in none]), mm3(np.mean([r["R"][2] for r in none], axis=0)) if none else "none", mm3(np.mean([r["F"][2] for r in none], axis=0)) if none else "none"))
for x_ in "RF":
    print("   by pose, the %s's toothpick at 1.05 mm, lines of 13 that meet the upper teeth, own00 to own10: the rough's %s | the film's %s" % (TIER[x_], ",".join(str(sum(1 for r in L[(x_, "1.05", k)] if r["R"][0] == "met")) for k in range(11)), ",".join(str(sum(1 for r in L[(x_, "1.05", k)] if r["F"][0] == "met")) for k in range(11))))
got = (HITS[("R", "file")][0], HITS[("R", "1.05")][0], HITS[("F", "file")][1], HITS[("F", "1.05")][1])
print("T1 (the control, a tier's own toothpick and its own upper teeth, as kinds_sum.print.txt: rough 32 and 34, film 80 and 83): rough %d and %d, film %d and %d : %s" % (got[0], got[1], got[2], got[3], held(got == (32, 34, 80, 83))))
print("T2 (the upper teeth do not move with the laugh: under 0.01 mm on both tiers): rough %.4f mm, film %.4f mm : %s" % (MOVE["R"] * 1000, MOVE["F"] * 1000, held(MOVE["R"] < 0.00001 and MOVE["F"] < 0.00001)))
dy = float(BOX[("rest", "R")][0][1] - BOX[("rest", "F")][0][1])
print("T3 (the film's box's least y lies 1.0 mm or more under the rough's at rest): the rough's least y minus the film's %.3f mm : %s" % (dy * 1000, held(dy >= 0.001)))
print("T4 (after the best move the mean from the rough's points falls under half of the mean before): before %.3f mm, after %.3f mm, the share %.2f : %s" % (before * 1000, after * 1000, after / before if before else float("nan"), held(after < 0.5 * before)))
print("T5 (the bound %d s; 3 to 12 s expected): %.1f s : %s | root free at the end: %d MB" % (BOUND, time.time() - t00, held(time.time() - t00 < 30), shutil.disk_usage("/").free // (1024 * 1024)))
