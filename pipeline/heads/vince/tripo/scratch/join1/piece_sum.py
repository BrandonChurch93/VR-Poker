# piece_sum.py -- the read of the lead's B7134 (1); piece_words.txt (pushed before this file was written). On the PLACED pair:
# (a) which of the rough's pieces of the upper teeth answers the film's piece 12 (the piece where_sum.print.txt names so);
# (b) move or shape; (c) the row's counts with that one piece alone taken from the other tier. The lines of where_sum.py that
# read the stick, the rays, the places, the nearest place on a triangle and the pieces stand here as they are (its lines 8 to 80).
# One read beyond the pushed rule, for the paper of B7134 (2) and with no forecast: which shapes step the answerer's points.
# No draw, no make, no file written; it prints. No line is cut.
# The film file is 9,989,532 B (spare 10,468 B); the two files are opened for reading only.
# use: bash /dev/shm/fold2_sheet/fold2_capped.sh /dev/shm/join1/piece_sum.py        (cwd = the clone)
import sys, os, math, time, shutil, signal, hashlib
sys.dont_write_bytecode = True
BOUND = 30; free = shutil.disk_usage("/").free // (1024 * 1024); t00 = time.time()
def stopb(sig, frm):
    print("STOPPED BY THE TOOL'S OWN ALARM AT ITS BOUND OF %d s (%.1f s). What is printed above is all that was read." % (BOUND, time.time() - t00)); sys.stdout.flush(); os._exit(9)
signal.signal(signal.SIGALRM, stopb); signal.alarm(BOUND)
print("piece_sum.py | the bound %d s | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB" % (BOUND, free, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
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
    isU = (part[T] == pn["teeth_upper"]).all(1); TT = T[isU]; TO = T[~isU]; lab, sizes = pieces(TT)
    HD[t_] = dict(P0=np.asarray(h["P"], float), TT=TT, TO=TO, lab=lab, sizes=sizes, names=list(h["names"]), DA=[np.asarray(g["acc"](tg["POSITION"])).astype(float) for tg in h["targets"]])
    print("   the %s file: %s | %d B | sha256 %s | the head %d triangles, of them upper teeth %d in %d pieces by shared points; the pieces' triangles, the largest first: %s" % (TIER[t_], PATHS[t_], os.path.getsize(PATHS[t_]), sha(PATHS[t_]), len(T), len(TT), len(sizes), ",".join(str(s_) for s_ in sizes)))
def posed(t_, face):
    hd = HD[t_]; D = np.zeros((len(hd["P0"]), 3))
    for k_, v in face.items():
        if v and k_ in hd["names"]: D += float(v) * hd["DA"][hd["names"].index(k_)]
    return (hd["P0"] + D).astype(np.float32).astype(float)
FACE = lambda k: dict((n_, w * k / 10) for n_, w in OWN.items())
mm3 = lambda v: "(%.3f, %.3f, %.3f)" % (v[0] * 1000, v[1] * 1000, v[2] * 1000); held = lambda ok: "HELD" if ok else "FELL"
REST = dict((t_, posed(t_, {})) for t_ in "RF")
def piece(t_, p):
    tri = HD[t_]["TT"][HD[t_]["lab"] == p]; idx = np.unique(tri); return tri, idx, REST[t_][idx]
def onto(pts, tris):
    out = [nearest_on(p, tris[0], tris[1], tris[2]) for p in pts]; return np.array([o[0] for o in out]), np.array([o[1] for o in out])
tris_of = lambda t_, tri: tuple(REST[t_][tri[:, c_]] for c_ in range(3))
two = lambda d: "mean %.3f, median %.3f, greatest %.3f mm" % (d.mean() * 1000, np.median(d) * 1000, d.max() * 1000)
FP = 12; triF, idxF, ptsF = piece("F", FP); loF, hiF = ptsF.min(0), ptsF.max(0); midF = (loF + hiF) / 2
print("######## (a) WHICH OF THE ROUGH'S PIECES ANSWERS THE FILM'S PIECE %d, at rest" % FP)
print("   the film's piece %d: %d triangles, %d points | box least %s, greatest %s | middle %s | size %s mm" % (FP, len(triF), len(ptsF), mm3(loF), mm3(hiF), mm3(midF), mm3(hiF - loF)))
TAB = []
for p_ in range(len(HD["R"]["sizes"])):
    tri, idx, pts = piece("R", p_); lo, hi = pts.min(0), pts.max(0); q, d = onto(ptsF, tris_of("R", tri)); TAB.append((p_, float(np.linalg.norm((lo + hi) / 2 - midF)), float(d.mean()), float(d.max())))
    print("   the rough's piece %d: %d triangles, %d points | box least %s, greatest %s | size %s mm | its box's middle from the film's piece's %.3f mm | from the film's piece's %d points to its surface: %s" % (p_, len(tri), len(pts), mm3(lo), mm3(hi), mm3(hi - lo), TAB[-1][1] * 1000, len(ptsF), two(d)))
ANS = min(TAB, key=lambda r: r[2])[0]; NEAR = min(TAB, key=lambda r: r[1])[0]
print("   THE ANSWERER (the least mean distance): the rough's piece %d | the nearest box middle: the rough's piece %d" % (ANS, NEAR))
triA, idxA, ptsA = piece("R", ANS); loA, hiA = ptsA.min(0), ptsA.max(0)
print("   %.1f s" % (time.time() - t00)); sys.stdout.flush()
print("######## (b) MOVE OR SHAPE: the rough's piece %d against the film's piece %d, at rest" % (ANS, FP))
print("   the boxes: the rough's piece size %s mm, the film's %s mm | rough minus film: least %s, greatest %s, middle %s, size %s mm" % (mm3(hiA - loA), mm3(hiF - loF), mm3(loA - loF), mm3(hiA - hiF), mm3((loA + hiA) / 2 - midF), mm3((hiA - loA) - (hiF - loF))))
TF_ = tris_of("F", triF); TA_ = tris_of("R", triA); low = ptsF[:, 1] <= loF[1] + 0.008
qFA, dFA = onto(ptsF, TA_); qAF, dAF = onto(ptsA, TF_)
print("   as the files hold them: from the film's piece's %d points to the rough's piece: %s | the mean of the lines %s mm" % (len(ptsF), two(dFA), mm3((qFA - ptsF).mean(0))))
print("   as the files hold them: from the rough's piece's %d points to the film's piece: %s | the mean of the lines %s mm" % (len(ptsA), two(dAF), mm3((qAF - ptsA).mean(0))))
print("   as the files hold them: from the film's piece's %d points in its lowest 8 mm to the rough's piece: %s | the mean of the lines %s mm" % (int(low.sum()), two(dFA[low]), mm3((qFA - ptsF)[low].mean(0))))
Tm = np.zeros(3)
for r_ in range(10):
    q, d_ = onto(ptsA + Tm, TF_); Tm = Tm + (q - (ptsA + Tm)).mean(0)
q2, d2 = onto(ptsA + Tm, TF_); q3, d3 = onto(ptsF, tuple(a_ + Tm for a_ in TA_)); before = float(dFA.mean()); after = float(d3.mean())
print("   THE BEST MOVE of the rough's piece onto the film's (a move only, no turn, 10 rounds): %s mm, %.3f mm long | the last round's own step would be %.4f mm" % (mm3(Tm), np.linalg.norm(Tm) * 1000, np.linalg.norm((q2 - (ptsA + Tm)).mean(0)) * 1000))
print("   after the best move: from the film's piece's points to the rough's piece: %s" % two(d3))
print("   after the best move: from the rough's piece's points to the film's piece: %s" % two(d2))
print("   after the best move: from the film's piece's points in its lowest 8 mm to the rough's piece: %s" % two(d3[low]))
print("   BY THE RULE (a move if the mean from the film's piece's points falls under half): before %.3f mm, after %.3f mm, the share %.2f : %s" % (before * 1000, after * 1000, after / before if before else float("nan"), "A MOVE" if after < 0.5 * before else "SHAPE (not a move alone)"))
stp = []
for n_, da in zip(HD["R"]["names"], HD["R"]["DA"]):
    s_ = np.linalg.norm(da[idxA], axis=1); m_ = int((s_ > 1e-6).sum())
    if m_: stp.append("%s %d points, the largest %.4f mm" % (n_, m_, s_.max() * 1000))
print("   beyond the rule, no forecast: of the rough's %d shapes, those that step a point of its piece %d (%d points): %s" % (len(HD["R"]["names"]), ANS, len(idxA), "; ".join(stp) if stp else "none"))
print("   %.1f s" % (time.time() - t00)); sys.stdout.flush()
print("######## (c) THE COUNTS of OPEN of 13, own00 to own10, each tier's head with its own toothpick")
OWNP = {"R": ANS, "F": FP}; OTH = {"R": "F", "F": "R"}; KINDS = ("own", "i", "ii", "iii", "iv"); CNT = {}
for k in range(11):
    face = FACE(k); P = dict((t_, posed(t_, face)) for t_ in "RF"); PO = dict((t_, pre(P[t_], HD[t_]["TO"])) for t_ in "RF"); PU = dict((t_, pre(P[t_], HD[t_]["TT"])) for t_ in "RF")
    for x_ in "RF":
        y_ = OTH[x_]; st = stick(PK[x_], face); mine = HD[x_]["lab"] == OWNP[x_]; theirs = HD[y_]["lab"] == OWNP[y_]
        for ring in RINGS:
            c = dict((q_, 0) for q_ in KINDS)
            for o in places_of(st, st["innerRadius"] if ring == "file" else RING):
                d = unit(EYE - o); h, t = rays(o, d, *PO[x_]); hO = bool((h & (t > 1e-6)).any()); h, t = rays(o, d, *PU[x_]); mU = h & (t > 1e-6); h, t = rays(o, d, *PU[y_]); mV = h & (t > 1e-6)
                uAll = bool(mU.any()); uRest = bool(mU[~mine].any()); vAll = bool(mV.any()); vOne = bool(mV[theirs].any())
                for q_, hid in (("own", hO or uAll), ("i", hO or vAll), ("ii", hO or uRest or vOne), ("iii", hO or uRest), ("iv", hO or uAll or vOne)):
                    if not hid: c[q_] += 1
            for q_ in KINDS: CNT[(x_, ring, q_, k)] = c[q_]
row = lambda x_, ring, q_: [CNT[(x_, ring, q_, k)] for k in range(11)]; rs = lambda r: "%s (sum %d)" % (",".join(str(v) for v in r), sum(r))
SAID = {"own": "as it is", "i": "(i) all its upper teeth from the other tier", "ii": "(ii) THE ONE PIECE from the other tier", "iii": "(iii) the one piece out, nothing in", "iv": "(iv) nothing out, the other tier's one piece in beside"}
for x_ in "RF":
    for ring in RINGS:
        print("   the %s head and toothpick, at %s (its piece %d, the other tier's piece %d):" % (TIER[x_], RINGSAID[ring], OWNP[x_], OWNP[OTH[x_]]))
        for q_ in KINDS: print("      %s: %s" % (SAID[q_], rs(row(x_, ring, q_))))
OWNK = {("R", "file"): [0, 0, 0, 5, 9, 13, 13, 13, 13, 13, 13], ("R", "1.05"): [0, 0, 0, 3, 10, 13, 13, 13, 13, 13, 13], ("F", "file"): [0, 0, 0, 0, 0, 3, 6, 9, 13, 13, 13], ("F", "1.05"): [0, 0, 0, 0, 0, 0, 5, 12, 13, 13, 13]}          # kinds_sum.print.txt, own
UALONE = {("R", "file"): [0, 0, 3, 0, 4, 8, 10, 13, 13, 13, 13], ("R", "1.05"): [0, 0, 0, 0, 3, 8, 13, 13, 13, 13, 13], ("F", "file"): [0, 0, 0, 1, 5, 9, 13, 13, 13, 13, 13], ("F", "1.05"): [0, 0, 0, 0, 5, 11, 13, 13, 13, 13, 13]}       # kinds_sum.print.txt, teeth_upper alone
ok = [sum(1 for key, want in tab.items() for k in range(11) if CNT[(key[0], key[1], q_, k)] == want[k]) for tab, q_ in ((OWNK, "own"), (UALONE, "i"))]
print("N1 (control): the film's piece %d: %d triangles, box least %s (86 and (9.194, -110.937, 36.505)) | own %d of 44 cells | (i) %d of 44 cells : %s" % (FP, len(triF), mm3(loF), ok[0], ok[1], held(len(triF) == 86 and mm3(loF) == "(9.194, -110.937, 36.505)" and ok == [44, 44])))
print("N2 (the answerer is also the rough piece with the nearest box middle): the answerer %d, the nearest middle %d : %s" % (ANS, NEAR, held(ANS == NEAR)))
print("N3 (SHAPE: after the best move the mean does NOT fall under half of the mean before): before %.3f mm, after %.3f mm, the share %.2f : %s" % (before * 1000, after * 1000, after / before if before else float("nan"), held(not (after < 0.5 * before))))
s1 = sum(row("R", "file", "ii")); s2 = sum(row("R", "1.05", "ii"))
print("N4 (the rough head, (ii) the one piece alone: OPEN summed 73 to 81 at the file's ring and 72 to 80 at 1.05 mm): %d and %d : %s" % (s1, s2, held(73 <= s1 <= 81 and 72 <= s2 <= 80)))
print("N5 (the bound %d s; 3 to 12 s expected): %.1f s : %s | root free at the end: %d MB" % (BOUND, time.time() - t00, held(time.time() - t00 < 30), shutil.disk_usage("/").free // (1024 * 1024)))
