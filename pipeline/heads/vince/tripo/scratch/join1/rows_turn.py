"""rows_turn.py <lay|ride> [again] -- TWO SUMS BY FILE (rows_turn_words.txt, pushed before this tool existed; the lead's B6911 (1)), one a start.
"lay":  the whole stick moved by s along ONE unit a file (s = 0.0 to 2.0 mm by 0.1); at each step rows 719, 585, 596, 665 and row 540's four cells.
"ride": the stick's ride for jawOpen lifted by g along ONE unit a file (g = 0.0 to 6.0 mm a whole weight by 0.5); at each step rows 585, 596, 665,
        row 540's laugh cell and P2. A ride is a move of the stick by the pose's jawOpen times the ride, so the lift moves it by jawOpen times g.
The units are found by the tool at step 0 and printed. The standing film and rough files; the rows as tests/faces.head.vince.test.ts has them.
POSES BY THEIR SOURCE: FACES.rest, scowl, sideEye, smile of pipeline/heads/vince/presets.json; row 585's own shapes (the test's lines 46 to 60,
copied here); the faces' own laugh (hold + pulse of LAUGH_MIX_BY_MAN.Vince, copied by hand out of lines 851 to 890 of
/tmp/vh/game/src/faces/live.ts as read under B6896 (1); this tool does not open live.ts). The stick's lay and the seat's eye: row540_rest.py's own.
CONTROLS at step 0 first; a row whose control falls prints NOT SUMMED at every step. No make, no draw, no page run, no test run. It writes
nothing but its print. Ends itself at its bound: lay 90 s, ride 30 s; with the word "again" 1.5 times that (B6911 (4)).
UNLIKE row540_rest.py, row 540's cells are read here on the head's rows cut to 32 bit as the other rows read them (row540_rest.py read them uncut)."""
import sys, os, json, math, hashlib, shutil, time, resource, signal, re
sys.dont_write_bytecode = True
MODE = sys.argv[1] if len(sys.argv) > 1 else ""
if MODE not in ("lay", "ride"): print("say lay or ride"); sys.exit(2)
AGAIN = len(sys.argv) > 2 and sys.argv[2] == "again"; BOUND = int({"lay": 90, "ride": 30}[MODE] * (1.5 if AGAIN else 1)); FORE = {"lay": 60, "ride": 20}[MODE]
free = shutil.disk_usage("/").free // (1024 * 1024); t00 = time.time()
def stopb(sig, frm):
    print("STOPPED BY THE TOOL'S OWN ALARM AT ITS BOUND OF %d s (%.1f s). What is printed above is all that was read." % (BOUND, time.time() - t00)); sys.stdout.flush(); os._exit(9)
signal.signal(signal.SIGALRM, stopb); signal.alarm(BOUND)
print("rows_turn.py %s%s | the bound %d s | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB" % (MODE, " again" if AGAIN else "", BOUND, free, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
if free < 1640: print("NOT RUN: root's free disk reads under 1,640 MB."); sys.exit(3)
import numpy as np
sys.path.insert(0, "/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo")
import mouth_read as M
FILES = [("film", "public/assets/men/vince-head.film.glb"), ("rough", "public/assets/men/vince-head.rough.glb")]
LOG = "/tmp/vh/rest0/rest0.85a2bb58.log"; PRE = "pipeline/heads/vince/presets.json"
OFF = np.array([-0.007636, -0.000299, -0.004902]); TURN = 9.5 * math.pi / 180
EYE = np.array([-0.033391, -0.098559, 1.145566]); EUP = np.array([-0.003477, 0.999942, 0.010196])
LJ050 = {"jawOpen": 0.5, "mouthSmileLeft": 1.0, "mouthSmileRight": 1.0, "mouthLowerDownLeft": 0.5, "mouthLowerDownRight": 0.5, "mouthUpperUpLeft": 0.16, "mouthUpperUpRight": 0.16,
         "cheekSquintLeft": 0.5, "cheekSquintRight": 0.5, "noseSneerLeft": 0.11, "noseSneerRight": 0.11, "eyeSquintLeft": 0.57, "eyeSquintRight": 0.57}
OWN = {"mouthSmileLeft": 1.00, "mouthSmileRight": 1.00, "mouthStretchLeft": 0.45, "mouthStretchRight": 0.45, "eyeSquintLeft": 0.57, "eyeSquintRight": 0.57, "cheekSquintLeft": 0.50, "cheekSquintRight": 0.50,
       "browInnerUp": 0.90, "noseSneerLeft": 0.11, "noseSneerRight": 0.11, "jawOpen": 0.36, "mouthLowerDownLeft": 0.20, "mouthLowerDownRight": 0.20, "mouthUpperUpLeft": 0.14, "mouthUpperUpRight": 0.14}
F2 = {"laugh": (10 / 185, 56.4 / 185, 30.2), "rest": (10.2 / 159, 66 / 159, 32.0), "scowl": (9 / 135, 63.2 / 135, 34.7), "sideEye": (9.9 / 162.5, 70 / 162.5, 31.0)}; GIVE = (0.015, 0.06, 5.0)
T5 = {"film": -0.69, "rough": -0.71}; T6 = {"film": (-2.56, 11.0), "rough": (-2.92, 9.0)}        # my table of Dec 10, lines 2 and P2
STEPS = [round(i * 0.1, 1) for i in range(21)] if MODE == "lay" else [round(i * 0.5, 1) for i in range(13)]; SW = "s" if MODE == "lay" else "g"
gb = lambda p: (lambda x: hashlib.sha1(b"blob %d\0" % len(x) + x).hexdigest())(open(p, "rb").read())
pre = json.load(open(PRE)); FACES = dict(pre["faces"]); FACES.update(pre.get("more", {}))
print("######## (0) THE FILES: %s | presets %s blob %s | the kept log %s blob %s" % (" | ".join("%s %s blob %s" % (t_, p_, gb(p_)) for t_, p_ in FILES), PRE, gb(PRE), LOG, gb(LOG)))
# ---------------------------------------------------------------- the kept log's lines (the first of each)
L585 = {}; L596 = {}; L665 = {}; L719 = {}; L540 = {}
p585 = re.compile(r"faces: Vince's (film|rough) head, the laugh with jawOpen 0\.50: .*? stands (-?[0-9.]+) mm clear of the lower jaw's skin at ([0-9.]+) mm along")
p596 = re.compile(r"faces: Vince's (film|rough) head, the faces' own laugh's rise by tenths .*?how many of those places show from the seat or the front: (.*)$")
p665 = re.compile(r"faces: Vince's (film|rough) head, the toothpick \(.*?places of its inner end open to the seat's eye: (.*)$")
p719 = re.compile(r"faces: Vince's (film|rough) head, (rest|scowl|sideEye|smile): the toothpick .*?its middle line comes within ([0-9.]+) mm of the upper lip's showing skin \(at ([0-9.]+) mm along\) and ([0-9.]+) mm of the lower lip's \(at ([0-9.]+) mm\); radius ([0-9.]+) mm; past the lips it stays (-?[0-9.]+) mm clear of all skin")
p540 = re.compile(r"faces: Vince's (film|rough) head, (\w+): the seat's eye .*?the mouth ([0-9.]+) mm wide as the seat sees it; the toothpick's thickness ([0-9.]+) of it \(F2 [0-9.]+\), its length outside the lips ([0-9.]+) \(F2 [0-9.]+\), its slope ([0-9.]+) degrees")
side = re.compile(r"(upper|lower) (\d+)(?: at ([0-9., ]+) mm from its inner end)? of which (\d+) show")
for ln in open(LOG):
    ln = ln.rstrip("\n")
    m_ = p585.search(ln)
    if m_ and m_.group(1) not in L585: L585[m_.group(1)] = (float(m_.group(2)), float(m_.group(3)))
    m_ = p596.search(ln)
    if m_ and m_.group(1) not in L596:
        d_ = {}
        for part_ in m_.group(2).split("; "):
            key = part_.split(":")[0].strip(); got = {}
            for s_ in side.finditer(part_): got[s_.group(1)] = (int(s_.group(2)), [float(x_) for x_ in s_.group(3).split(",")] if s_.group(3) else [], int(s_.group(4)))
            d_[key] = got
        L596[m_.group(1)] = d_
    m_ = p665.search(ln)
    if m_ and m_.group(1) not in L665:
        d_ = {}
        for q_ in re.finditer(r"(\d\.\d): (\d+) of 13 \(the end at \((-?[0-9.]+), (-?[0-9.]+), (-?[0-9.]+)\) mm\)", m_.group(2)): d_[q_.group(1)] = (int(q_.group(2)), np.array([float(q_.group(3)), float(q_.group(4)), float(q_.group(5))]))
        L665[m_.group(1)] = d_
    m_ = p719.search(ln)
    if m_ and (m_.group(1), m_.group(2)) not in L719: L719[(m_.group(1), m_.group(2))] = tuple(float(m_.group(i_)) for i_ in (3, 4, 5, 6, 8))
    m_ = p540.search(ln)
    if m_ and (m_.group(1), m_.group(2)) not in L540: L540[(m_.group(1), m_.group(2))] = tuple(float(m_.group(i_)) for i_ in (3, 4, 5, 6))
print("   the kept log's lines read: row 585: %d of 2 | row 596: %d of 2 | row 665: %d of 2 | row 719: %d of 8 | row 540's cells: %d of 8 (%s)" % (len(L585), len(L596), len(L665), len(L719), len(L540), ", ".join("%s %s" % k_ for k_ in sorted(L540))))
if not (len(L585) == 2 and len(L596) == 2 and len(L665) == 2 and len(L719) == 8 and len(L540) == 8 and all(len(v_) == 11 for v_ in L596.values()) and all(len(v_) == 11 for v_ in L665.values())):
    print("STOP: the log's lines are not read as wanted."); sys.exit(4)
def tri_q(p, A, B, C):
    ab = B - A; ac = C - A; ap = p - A; d1 = (ab * ap).sum(1); d2 = (ac * ap).sum(1); bp = p - B; d3 = (ab * bp).sum(1); d4 = (ac * bp).sum(1); cp = p - C; d5 = (ab * cp).sum(1); d6 = (ac * cp).sum(1)
    vc = d1 * d4 - d3 * d2; vb = d5 * d2 - d1 * d6; va = d3 * d6 - d5 * d4; Q = np.zeros_like(A); done = np.zeros(len(A), bool)
    def put(m, val):
        mm = m & ~done; Q[mm] = val[mm]; done[mm] = True
    with np.errstate(divide="ignore", invalid="ignore"):
        put((d1 <= 0) & (d2 <= 0), A); put((d3 >= 0) & (d4 <= d3), B)
        put((vc <= 0) & (d1 >= 0) & (d3 <= 0), A + (d1 / (d1 - d3))[:, None] * ab); put((d6 >= 0) & (d5 <= d6), C)
        put((vb <= 0) & (d2 >= 0) & (d6 <= 0), A + (d2 / (d2 - d6))[:, None] * ac)
        put((va <= 0) & ((d4 - d3) >= 0) & ((d5 - d6) >= 0), B + ((d4 - d3) / ((d4 - d3) + (d5 - d6)))[:, None] * (C - B))
        den = va + vb + vc; put(~done, A + ab * (vb / den)[:, None] + ac * (vc / den)[:, None])
    d = np.linalg.norm(p - Q, axis=1); return np.where(np.isfinite(d), d, np.inf), Q
def pernear(along, P, tris):
    """for each place: the nearest it comes to the triangles (the row's own first sieve: the first corner within 30 mm on each axis) and the nearest point"""
    A = P[tris[:, 0]]; B = P[tris[:, 1]]; C = P[tris[:, 2]]; out = np.full(len(along), np.inf); pts = np.zeros((len(along), 3))
    for k, p in enumerate(along):
        ok = np.nonzero((np.abs(A - p) <= 0.03).all(1))[0]
        if len(ok):
            d, Q = tri_q(p, A[ok], B[ok], C[ok]); i = int(np.argmin(d)); out[k] = float(d[i]); pts[k] = Q[i]
    return out, pts
def cut(P, tris, along):
    """the triangles whose first corner lies within 33.5 mm an axis of the stick's places at step 0: every triangle the row's sieve can take at any step (the stick moves 3.0 mm at the most), and no result changed"""
    A = P[tris[:, 0]]; return tris[((A >= along.min(0) - 0.0335) & (A <= along.max(0) + 0.0335)).all(1)]
def rays(o, d, P, tris):
    A = P[tris[:, 0]]; e1 = P[tris[:, 1]] - A; e2 = P[tris[:, 2]] - A; h = np.cross(d[None], e2); det = (e1 * h).sum(1)
    with np.errstate(divide="ignore", invalid="ignore"):
        s = o[None] - A; u = (s * h).sum(1) / det; q = np.cross(s, e1); v = (q @ d) / det; t = (e2 * q).sum(1) / det
        hit = (np.abs(det) >= 1e-18) & (u >= 0) & (u <= 1) & (v >= 0) & (u + v <= 1)
    return hit, t
unit = lambda x: x / np.linalg.norm(x)
def picture(aim):
    fw = aim - EYE; fw = fw / np.linalg.norm(fw); ac = np.cross(fw, EUP); ac = ac / np.linalg.norm(ac); up = np.cross(ac, fw); depth = float((aim - EYE) @ fw)
    seen = lambda p: np.array([((p - EYE) @ ac) * depth / ((p - EYE) @ fw), ((p - EYE) @ up) * depth / ((p - EYE) @ fw)]); share = lambda p: depth / float((p - EYE) @ fw)
    return seen, share
REC = {}; CTL = {}; UNIT = {}
for tier, path in FILES:
    g = M.load(path); h = g["head"]; j = g["json"]; P0 = np.asarray(h["P"], float); T0 = np.asarray(h["T"]).astype(np.int64).reshape(-1, 3); part = np.asarray(h["part"]).astype(int); N = len(P0)
    names = list(h["names"]); DA = [np.asarray(g["acc"](tg["POSITION"])).astype(float) for tg in h["targets"]]; ex = h["node"].get("extras", {}); pn = ex["partNumbers"]; sk = pn["skin"]
    behind = np.zeros(N, bool); behind[np.asarray(ex.get("skinBehindTheLips", []), int)] = True
    step = np.linalg.norm(DA[names.index("jawOpen")], axis=1); most = float(step.max())
    skinT = T0[(part[T0] == sk).all(1)]; low = (step[skinT] >= 0.5 * most).all(1); up_ = (step[skinT] < 0.5 * most).all(1); shows = (~behind[skinT]).all(1)
    lowerJaw = skinT[low]; lowerShowing = skinT[low & shows]; upperShowing = skinT[up_ & shows]; onrim = np.zeros(N, bool); rr = skinT[behind[skinT].any(1)].ravel(); onrim[rr[~behind[rr]]] = True; rim = np.nonzero(onrim)[0]
    upperTeeth = T0[(part[T0] == pn["teeth_upper"]).all(1)]; lowerTeeth = T0[(part[T0] == pn["teeth_lower"]).all(1)]
    tp = g["toothpick"]; S0 = np.asarray(tp["P"], float); nd = tp["node"]; rest_at = np.array(nd.get("translation", [0, 0, 0]), float)
    ride = (nd.get("extras") or {}).get("rideM")
    if ride is None: ride = (j["meshes"][nd["mesh"]].get("extras") or {}).get("rideM")
    if ride is None: ride = {}
    def posed(face):
        D = np.zeros((N, 3))
        for k_, v in face.items():
            if v and k_ in names: D += float(v) * DA[names.index(k_)]
        return (P0 + D).astype(np.float32).astype(float)
    def stick(face):
        at = rest_at.copy()
        for nm_, mv in ride.items():
            w = float(face.get(nm_, 0) or 0)
            if w: at += w * np.array(mv[:3], float)
        c = math.cos(TURN); s = math.sin(TURN); Q = S0.copy(); Q[:, 0] = c * S0[:, 0] - s * S0[:, 1]; Q[:, 1] = s * S0[:, 0] + c * S0[:, 1]; at = at + OFF; Q = Q + at
        mid = Q.mean(0); V = Q - mid; d = np.array([0.6, -0.3, 0.7])
        for it in range(20):
            nx = ((V @ d)[:, None] * V).sum(0); d = nx / np.linalg.norm(nx)
        t = V @ d; lo = float(t.min()); hi = float(t.max()); off_ = np.linalg.norm(V - t[:, None] * d, axis=1); radius = float(off_.max()); inner = mid + lo * d; outer = mid + hi * d
        innerIsLow = abs(inner[0]) <= abs(outer[0]); near_end = ((t - lo) if innerIsLow else (hi - t)) <= 0.0005; innerRadius = float(off_[near_end].max())
        if not innerIsLow: inner, outer = outer, inner; d = -d
        far = hi - lo; ts = np.arange(0, int(math.floor(far / 0.0005 + 1e-9)) + 1) * 0.0005; along = inner[None] + ts[:, None] * d[None]
        return dict(inner=inner, outer=outer, dir=d, length=far, radius=radius, innerRadius=innerRadius, along=along)
    def pose(face, cuts):
        P = posed(face); st = stick(face); c = dict(P=P, st=st, jaw=float(face.get("jawOpen", 0) or 0))
        if cuts: c["U"] = cut(P, upperShowing, st["along"]); c["L"] = cut(P, lowerShowing, st["along"]); c["S"] = cut(P, skinT, st["along"])
        return c
    def moved(c, x, un):
        """the pose's stick at step x: lay: moved by x mm along the unit; ride: by the pose's jawOpen times x mm along the unit"""
        if un is None or x == 0: return c["st"]
        sh = (x if MODE == "lay" else c["jaw"] * x) * 1e-3 * un; st = dict(c["st"]); st["inner"] = st["inner"] + sh; st["outer"] = st["outer"] + sh; st["along"] = st["along"] + sh; return st
    def lips(st, c):
        dU, qU = pernear(st["along"], c["P"], c["U"]); dL, qL = pernear(st["along"], c["P"], c["L"]); return float(dU.min()), int(np.argmin(dU)), float(dL.min()), int(np.argmin(dL))
    def r719(st, c):
        um, ua, lm, la = lips(st, c); frm = max(ua, la) + 8; dS, qS = pernear(st["along"][frm:], c["P"], c["S"]); k = int(np.argmin(dS)); pm = float(dS[k]); rad = st["radius"]
        return dict(um=um * 1000, ua=ua, lm=lm * 1000, la=la, clear=(pm - rad) * 1000, pa=frm + k, q=qS[k], holds=(um <= rad and lm <= rad and pm - rad >= 0))
    def r585(st, c):
        d, q = pernear(st["along"], c["P"], lowerJaw); at = int(np.argmin(d)); clear = (float(d[at]) - st["radius"]) * 1000; return dict(clear=clear, at=at, q=q[at], holds=(-0.3 <= clear <= 0.5))
    def rise(st, c):
        P = c["P"]; e = st["outer"] - st["inner"]; Lmm = st["length"] * 1000; got = {}
        def showsAt(a_):
            o = st["inner"] + a_ * e
            for towards in (unit(EYE - o), np.array([0.0, 0.0, 1.0])):
                hit, t = rays(o, towards, P, skinT)
                if not (hit & (t > 1e-6)).any(): return True
            return False
        for nm_, tris in (("upper", upperTeeth), ("lower", lowerTeeth)):
            hit, t = rays(st["inner"], e, P, tris); al = np.sort(t[hit & (t > 0) & (t < 1)]); got[nm_] = [(float(a_) * Lmm, showsAt(float(a_))) for a_ in al]
        d = st["dir"]; size = math.hypot(d[2], d[0]); u = np.array([-d[2] / size, 0.0, d[0] / size]); v = np.cross(d, u); places = [st["inner"]]
        for a_ in range(12): places.append(st["inner"] + math.cos(a_ * math.pi / 6) * st["innerRadius"] * u + math.sin(a_ * math.pi / 6) * st["innerRadius"] * v)
        cnt = 0
        for o in places:
            hit, t = rays(o, unit(EYE - o), P, T0)
            if not (hit & (t > 1e-6)).any(): cnt += 1
        return got, cnt
    def cell(st, c, name, ua, la):
        P = c["P"]; Lr = int(rim[np.argmax(P[rim, 0])]); Rr = int(rim[np.argmin(P[rim, 0])]); seen, share = picture((P[Lr] + P[Rr]) / 2); width = float(np.linalg.norm(seen(P[Lr]) - seen(P[Rr])))
        fi = la if name == "laugh" else max(ua, la); frm = st["along"][fi]; a = seen(frm); b = seen(st["outer"]); half = (frm + st["outer"]) / 2
        thick = 2 * st["radius"] * share(half) / width; outside = float(np.linalg.norm(b - a)) / width; slope = math.degrees(math.atan2(-(b[1] - a[1]), b[0] - a[0])); f = F2[name]
        return dict(width=width * 1000, thick=thick, outside=outside, slope=slope, ins=(abs(thick - f[0]) <= GIVE[0], abs(outside - f[1]) <= GIVE[1], abs(slope - f[2]) <= GIVE[2]))
    C719 = {n_: pose(FACES[n_], True) for n_ in ("rest", "scowl", "sideEye", "smile")} if MODE == "lay" else {}
    CJ = pose(LJ050, False); CO = pose(OWN, True); CT = [pose({n_: float(w_) * k / 10 for n_, w_ in OWN.items()}, False) for k in range(11)]
    print("######## %s, %s: rows %d, triangles %d | skin triangles %d | the stick %.2f mm long, radius %.2f mm | the ride's jawOpen as the file carries it: %s mm a whole weight"
          % (tier, path, N, len(T0), len(skinT), CJ["st"]["length"] * 1000, CJ["st"]["radius"] * 1000, ("(%.2f, %.2f, %.2f)" % tuple(1000 * float(x_) for x_ in ride["jawOpen"][:3])) if "jawOpen" in ride else "NONE"))
    un = None; REC[tier] = []; ctl = {}
    for x in STEPS:
        r = {"x": x}
        if MODE == "lay":
            r["719"] = {n_: r719(moved(C719[n_], x, un), C719[n_]) for n_ in C719}
        r["585"] = r585(moved(CJ, x, un), CJ)
        tot = 0; opens = []; gots = []
        for k in range(11):
            got, cnt = rise(moved(CT[k], x, un), CT[k]); gots.append(got); opens.append(cnt); tot += sum(1 for nm_ in ("upper", "lower") for x_ in got[nm_] if x_[1])
        r["596"] = tot; r["665"] = opens; so = moved(CO, x, un); um, ua, lm, la = lips(so, CO); r["cells"] = {"laugh": cell(so, CO, "laugh", ua, la)}
        if MODE == "lay":
            for n_ in ("rest", "scowl", "sideEye"): q7 = r["719"][n_]; r["cells"][n_] = cell(moved(C719[n_], x, un), C719[n_], n_, q7["ua"], q7["la"])
        else: r["p2"] = r585(so, CO)
        REC[tier].append(r)
        if x == 0:
            # ---- the controls and the unit, at step 0
            lg = L585[tier]; ctl["585"] = abs(r["585"]["clear"] - lg[0]) <= 0.01 and abs(r["585"]["at"] * 0.5 - lg[1]) < 0.01; c2 = True; c3 = True
            for k in range(11):
                key = "%.1f" % (k / 10)
                for nm_ in ("upper", "lower"):
                    mine = gots[k][nm_]; lc, lmm, lsh = L596[tier][key][nm_]; c2 = c2 and len(mine) == lc and sum(1 for x_ in mine if x_[1]) == lsh and all(abs(mine[i_][0] - lmm[i_]) <= 0.06 for i_ in range(min(len(mine), len(lmm))))
                lo_ = L665[tier][key]; c3 = c3 and opens[k] == lo_[0] and float(np.abs(CT[k]["st"]["inner"] * 1000 - lo_[1]).max()) <= 0.01
            ctl["596"] = c2; ctl["665"] = c3; c5 = True
            for n_, cl in r["cells"].items():
                if n_ == "rest": continue
                lw, lt, lo2, ls = L540[(tier, n_)]; c5 = c5 and abs(cl["width"] - lw) <= 0.05 and abs(cl["thick"] - lt) <= 0.001 and abs(cl["outside"] - lo2) <= 0.002 and abs(cl["slope"] - ls) <= 0.15
            ctl["540"] = c5
            if MODE == "lay":
                c7 = abs(r["719"]["rest"]["clear"] - T5[tier]) <= 0.01
                for n_ in ("scowl", "sideEye", "smile"):
                    q7 = r["719"][n_]; lg7 = L719[(tier, n_)]; c7 = c7 and abs(q7["um"] - lg7[0]) <= 0.01 and abs(q7["ua"] * 0.5 - lg7[1]) < 0.01 and abs(q7["lm"] - lg7[2]) <= 0.01 and abs(q7["la"] * 0.5 - lg7[3]) < 0.01 and abs(q7["clear"] - lg7[4]) <= 0.01
                ctl["719"] = c7; us = [unit(C719[n_]["st"]["along"][r["719"][n_]["pa"]] - r["719"][n_]["q"]) for n_ in C719]; un = unit(np.sum(us, axis=0))
                print("   THE UNIT of the lay's move (the four faces' units from the nearest skin past the lips to the middle line, summed and made a unit): (%.3f, %.3f, %.3f) (x his left, y up, z front) | the four: %s" % (un[0], un[1], un[2], "; ".join("%s (%.2f, %.2f, %.2f)" % ((n_,) + tuple(u_)) for n_, u_ in zip(C719, us))))
            else:
                ctl["p2"] = abs(r["p2"]["clear"] - T6[tier][0]) <= 0.01 and abs(r["p2"]["at"] * 0.5 - T6[tier][1]) < 0.01; un = unit(CJ["st"]["along"][r["585"]["at"]] - r["585"]["q"])
                print("   THE UNIT of the ride's lift (row 585's own at g = 0, from the nearest skin of the lower jaw's kind to the middle line): (%.3f, %.3f, %.3f) (x his left, y up, z front)" % (un[0], un[1], un[2]))
            print("   THE CONTROLS at step 0: " + " | ".join("row %s %s" % (k_, "HOLDS" if v_ else "DOES NOT HOLD: NOT SUMMED") for k_, v_ in ctl.items()))
            cl = r["cells"]["laugh"]; lw, lt, lo2, ls = L540[(tier, "laugh")]
            print("      (row 540's laugh cell at step 0: the mouth %.2f mm wide, thickness %.4f, length outside the lips %.4f, slope %.2f degrees; the log %.2f, %.3f, %.3f, %.1f)" % (cl["width"], cl["thick"], cl["outside"], cl["slope"], lw, lt, lo2, ls))
        # ---- the step's line
        yn = lambda b_: "holds" if b_ else "red"; io = lambda b_: "in" if b_ else "OUT"; bits = []
        if MODE == "lay":
            bits.append("719 " + ("NOT SUMMED" if not ctl["719"] else "%s: %s" % (yn(all(q_["holds"] for q_ in r["719"].values())), "; ".join("%s up %.2f lo %.2f past %+.2f at %.1f" % (n_, q_["um"], q_["lm"], q_["clear"], q_["pa"] * 0.5) for n_, q_ in r["719"].items()))))
        bits.append("585 " + ("NOT SUMMED" if not ctl["585"] else "%s: %+.2f at %.1f" % (yn(r["585"]["holds"]), r["585"]["clear"], r["585"]["at"] * 0.5)))
        if MODE == "ride": bits.append("P2 " + ("NOT SUMMED" if not ctl["p2"] else "%s: %+.2f at %.1f" % (yn(r["p2"]["holds"]), r["p2"]["clear"], r["p2"]["at"] * 0.5)))
        bits.append("596 " + ("NOT SUMMED" if not ctl["596"] else "%s: %d show" % (yn(tot == 0), tot)))
        bits.append("665 " + ("NOT SUMMED" if not ctl["665"] else "%s: open %s" % (yn(not any(opens)), ",".join(str(o_) for o_ in opens))))
        bits.append("540 " + ("NOT SUMMED" if not ctl["540"] else "; ".join("%s thick %.4f %s, outside %.4f %s, slope %.1f %s" % (n_, cl_["thick"], io(cl_["ins"][0]), cl_["outside"], io(cl_["ins"][1]), cl_["slope"], io(cl_["ins"][2])) for n_, cl_ in r["cells"].items())))
        print("   %s %.1f | %s" % (SW, x, " | ".join(bits))); sys.stdout.flush()
    CTL[tier] = ctl; UNIT[tier] = un
# ---------------------------------------------------------------- what the steps say, row by row
print("######## WHAT THE STEPS SAY (%s in mm%s; a row whose control fell is NOT SUMMED):" % (SW, "" if MODE == "lay" else " a whole weight of jawOpen"))
HOLD = {}
def steps_of(tier, key, fn):
    if not CTL[tier][key]: return None
    return [r["x"] for r in REC[tier] if fn(r)]
sayl = lambda v_: "NOT SUMMED" if v_ is None else (("at %s" % ", ".join("%.1f" % x_ for x_ in v_)) if v_ else "at NO step")
for tier, path in FILES:
    if MODE == "lay": HOLD[(tier, "719")] = steps_of(tier, "719", lambda r: all(q_["holds"] for q_ in r["719"].values()))
    else: HOLD[(tier, "p2")] = steps_of(tier, "p2", lambda r: r["p2"]["holds"])
    HOLD[(tier, "585")] = steps_of(tier, "585", lambda r: r["585"]["holds"]); HOLD[(tier, "596")] = steps_of(tier, "596", lambda r: r["596"] == 0); HOLD[(tier, "665")] = steps_of(tier, "665", lambda r: not any(r["665"]))
    print("   %s: %s" % (tier, " | ".join("row %s holds %s" % (k_ if k_ != "p2" else "P2 (scratch)", sayl(HOLD[(tier, k_)])) for k_ in (("719",) if MODE == "lay" else ()) + ("585",) + (("p2",) if MODE == "ride" else ()) + ("596", "665"))))
    if CTL[tier]["540"]:
        r0 = REC[tier][0]; out = []; back = []; names3 = ("thickness", "length outside the lips", "slope")
        for n_ in r0["cells"]:
            for i_ in range(3):
                was = r0["cells"][n_]["ins"][i_]; other = [r["x"] for r in REC[tier] if r["cells"][n_]["ins"][i_] != was]
                if other: (out if was else back).append("%s's %s (%s at step 0) reads %s at %s" % (n_, names3[i_], "inside" if was else "OUTSIDE", "OUTSIDE" if was else "inside", ", ".join("%.1f" % x_ for x_ in other)))
        n_out0 = sum(1 for n_ in r0["cells"] for i_ in range(3) if not r0["cells"][n_]["ins"][i_]); HOLD[(tier, "540out")] = out; HOLD[(tier, "540stay")] = [r["x"] for r in REC[tier] if not r["cells"]["laugh"]["ins"][1]]
        print("      row 540, %s: parts outside their give at step 0: %d of %d | a part inside at step 0 that goes outside: %s | a part outside at step 0 that comes inside: %s" % (tier, n_out0, 3 * len(r0["cells"]), "; ".join(out) or "none", "; ".join(back) or "none"))
    else: HOLD[(tier, "540out")] = None; print("      row 540, %s: NOT SUMMED" % tier)
both = lambda key: None if (HOLD[("film", key)] is None or HOLD[("rough", key)] is None) else [x_ for x_ in HOLD[("film", key)] if x_ in HOLD[("rough", key)]]
for key in (("719",) if MODE == "lay" else ()) + ("585",) + (("p2",) if MODE == "ride" else ()) + ("596", "665"): print("   ONE STEP FOR BOTH FILES, row %s: holds %s" % (key if key != "p2" else "P2 (scratch)", sayl(both(key))))
# ---------------------------------------------------------------- the forecast
el = time.time() - t00; pk = resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024; fr = shutil.disk_usage("/").free // (1024 * 1024); hf = lambda b_: "HELD" if b_ else "FELL"
allctl = all(all(CTL[t_].values()) for t_ in CTL); never = lambda key: all(HOLD[(t_, key)] == [] for t_ in ("film", "rough")); no540 = all(HOLD[(t_, "540out")] == [] for t_ in ("film", "rough"))
def from_first(v_, firsts, last):
    if not v_ or v_[0] not in firsts: return False
    want = [x_ for x_ in STEPS if x_ >= v_[0] - 1e-9 and x_ <= last + 1e-9]; return v_ == want
if MODE == "lay":
    f20 = REC["film"][-1]["585"]["clear"]
    print("######## THE FORECAST OF SUM A (rows_turn_words.txt, not reworded): A1 the controls hold: %s | A2 row 719 holds on film from a first step of 1.3, 1.4 or 1.5 mm and at every step after, on rough from 0.7, 0.8 or 0.9 mm and at every step after: %s | A3 row 585 red at every step on both files, and on film at s = 2.0 mm between -0.64 and -0.04 mm clear (read %+.2f): %s | A4 rows 596 and 665 red at every step on both files: %s | A5 row 540: no part inside at s = 0 outside at any step: %s | A6 under %d s, peak under 800 MB, 0 MB of root (%.1f s, %d MB, root %d MB against %d at the start): %s"
          % (hf(allctl), hf(from_first(HOLD[("film", "719")], (1.3, 1.4, 1.5), 2.0) and from_first(HOLD[("rough", "719")], (0.7, 0.8, 0.9), 2.0)), f20, hf(never("585") and -0.64 <= f20 <= -0.04), hf(never("596") and never("665")), hf(no540), FORE, el, pk, fr, free, hf(el < FORE and pk < 800 and abs(fr - free) <= 1)))
else:
    stay = all(CTL[t_]["540"] and len(HOLD[(t_, "540stay")]) == len(STEPS) for t_ in ("film", "rough"))
    print("######## THE FORECAST OF SUM B (rows_turn_words.txt, not reworded): B1 the controls hold: %s | B2 row 585 holds on film at g = 3.5, 4.0 and 4.5 and at no other step, on rough at 4.5, 5.0 and 5.5 and at no other step: %s | B3 P2 red at every step on both files: %s | B4 rows 596 and 665 red at every step on both files: %s | B5 row 540's laugh cell: no part inside at g = 0 outside at any step, and its length outside the lips outside at every step: %s | B6 under %d s, peak under 800 MB, 0 MB of root (%.1f s, %d MB, root %d MB against %d at the start): %s"
          % (hf(allctl), hf(HOLD[("film", "585")] == [3.5, 4.0, 4.5] and HOLD[("rough", "585")] == [4.5, 5.0, 5.5]), hf(never("p2")), hf(never("596") and never("665")), hf(no540 and stay), FORE, el, pk, fr, free, hf(el < FORE and pk < 800 and abs(fr - free) <= 1)))
signal.alarm(0)
print("######## ended in %.1f s (the bound stood at %d s) | the tool's peak of memory (ru_maxrss): %d MB | root free %d MB, /dev/shm %d MB | nothing was written but this print"
      % (time.time() - t00, BOUND, pk, fr, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
