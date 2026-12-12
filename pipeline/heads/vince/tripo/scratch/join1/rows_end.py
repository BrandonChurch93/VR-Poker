"""rows_end.py [again] -- THE INNER END'S READS (rows_cut12_words_amend1.txt, pushed before this tool existed; the lead's B6955 (1)): at the two
pairs (s 4.00, g -0.75) and (s 4.50, g -1.50), the outer end cut 12 mm held at every read: an inner end lengthened, an inner end drawn deeper
in (the stick slid along its own line), a smaller radius of the inner end's ring, each alone and in pairs with each other and with reads of
rows_cut12.py. Everything up to the controls at s = 0, g = 0 is rows_cut12.py's own text, line for line, save the reads' list and vary().
It is called no cure; no row is called MET by a sum. NOT STARTED before the lead's word (the amendment says why).
No make, no draw, no page run, no test run, no head file changed. It writes nothing but its print. Ends itself at its bound of 135 s; with the word "again" 200 s."""
import sys, os, json, math, hashlib, shutil, time, resource, signal, re
sys.dont_write_bytecode = True
AGAIN = len(sys.argv) > 1 and sys.argv[1] == "again"; BOUND = 200 if AGAIN else 135; FORE = 100
free = shutil.disk_usage("/").free // (1024 * 1024); t00 = time.time()
def stopb(sig, frm):
    print("STOPPED BY THE TOOL'S OWN ALARM AT ITS BOUND OF %d s (%.1f s). What is printed above is all that was read." % (BOUND, time.time() - t00)); sys.stdout.flush(); os._exit(9)
signal.signal(signal.SIGALRM, stopb); signal.alarm(BOUND)
print("rows_end.py%s | the bound %d s | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB" % (" again" if AGAIN else "", BOUND, free, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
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
PAIRS2 = [(4.0, -0.75), (4.5, -1.5)]; N4 = ("rest", "scowl", "sideEye", "smile"); PAIRP = "/dev/shm/join1/rows_pair3.print.txt"; MOREP = "/dev/shm/join1/rows_more.print.txt"
P719 = {"film": {}, "rough": {}}; PP = {"film": {}, "rough": {}}; n7 = 0; n5 = 0; RVALL = {}; CTLS = {}; REC0 = {}; VAR = [None]; KP = [0]
EX = np.array([1.0, 0.0, 0.0]); EY = np.array([0.0, 1.0, 0.0]); EZ = np.array([0.0, 0.0, 1.0]); L3 = np.array([3.0, 0.75, 0.0]); V3 = lambda x_, y_, z_: np.array([float(x_), float(y_), float(z_)])
UF3 = V3(0, 3, -3)
VARS = [("1 outer end cut 12 mm alone", {}), ("2 lengthened by 2", dict(longer=2.0)), ("3 lengthened by 4", dict(longer=4.0)), ("4 lengthened by 6", dict(longer=6.0)),
        ("5 drawn in by 2", dict(slide=2.0)), ("6 drawn in by 4", dict(slide=4.0)), ("7 ring 1.20", dict(ring=1.20)), ("8 ring 0.60", dict(ring=0.60)),
        ("9 lengthened by 4 & ring 0.60", dict(longer=4.0, ring=0.60)), ("10 lengthened by 6 & ring 0.60", dict(longer=6.0, ring=0.60)), ("11 drawn in by 4 & ring 0.60", dict(slide=4.0, ring=0.60)),
        ("12 lengthened by 4 & tilt -4", dict(longer=4.0, tilt=-4)), ("13 lengthened by 4 & lay up +3, front -3", dict(longer=4.0, lay=UF3)),
        ("14 ring 0.60 & lay up +3, front -3", dict(ring=0.60, lay=UF3)), ("15 lengthened by 4 & ring 0.60 & lay up +3, front -3", dict(longer=4.0, ring=0.60, lay=UF3)),
        ("16 lengthened by 4 & lay left +3, up +0.75", dict(longer=4.0, lay=L3)), ("17 lengthened by 4 & radius 2.50", dict(longer=4.0, rad=2.50)),
        ("18 drawn in by 4 & tilt -4", dict(slide=4.0, tilt=-4)), ("19 lengthened by 2 & lay up +1", dict(longer=2.0, lay=V3(0, 1, 0))),
        ("20 ring 0.60 & tilt -4 & lay up +1", dict(ring=0.60, tilt=-4, lay=V3(0, 1, 0)))]
LABS = [l_ for l_, v_ in VARS]; GROUPS = (("LENGTHENED ALONE", LABS[1:4]), ("DRAWN IN ALONE", LABS[4:6]), ("THE SMALLER RING ALONE", LABS[6:8]), ("PAIRS AMONG THE THREE", LABS[8:11]), ("PAIRS WITH THE OTHERS ON THE LIST", LABS[11:20]))
pface = re.compile(r"(rest|scowl|sideEye|smile) up ([0-9.]+) lo ([0-9.]+) past ([-+][0-9.]+) at ([0-9.]+)")
for ln in open(PAIRP):
    m_ = re.match(r"   s (4\.00|4\.50), every g \(read once\) \| 719 ", ln)
    if m_:
        n7 += 1; tier_ = "film" if n7 <= 2 else "rough"
        for f_ in pface.finditer(ln.split(" | 540 ")[0]): P719[tier_][(float(m_.group(1)), f_.group(1))] = float(f_.group(4))
    m_ = re.match(r"   s (4\.00 g -0\.75|4\.50 g -1\.50) \| 585 (?:red|holds): ([-+][0-9.]+) at ([0-9.]+) \| P2 (?:red|holds): ([-+][0-9.]+) at ([0-9.]+) ", ln)
    if m_: n5 += 1; PP["film" if n5 <= 2 else "rough"][float(m_.group(1)[:4])] = tuple(float(m_.group(i_)) for i_ in (2, 3, 4, 5))
M12 = [[float(x_) for x_ in re.findall(r"outside ([0-9.]+)", ln)] for ln in open(MOREP) if ln.startswith("   outer end cut 12 mm ")]
print("   the pushed prints: %s blob %s, lines of row 719 read %d of 4, its reads film %d of 8, rough %d of 8 | lines of the two pairs read %d of 4, film %d of 2, rough %d of 2 | %s blob %s, lines of the outer end cut 12 mm read %d of 4, lengths %s | reads a pair: %d"
      % (PAIRP, gb(PAIRP), n7, len(P719["film"]), len(P719["rough"]), n5, len(PP["film"]), len(PP["rough"]), MOREP, gb(MOREP), len(M12), ",".join(str(len(m_)) for m_ in M12), len(VARS)))
if not (n7 == 4 and len(P719["film"]) == 8 and len(P719["rough"]) == 8 and n5 == 4 and len(PP["film"]) == 2 and len(PP["rough"]) == 2 and len(VARS) == 20 and len(M12) == 4 and all(len(m_) == 4 for m_ in M12)): print("STOP: the prints' lines are not read as wanted."); sys.exit(4)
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
    """the triangles whose first corner lies within 45 mm an axis of the stick's places at s = 0, g = 0: every triangle the row's sieve (30 mm) can take at any read (a place of the stick moves under 15 mm at any read: lay 4.5, ride 0.75, turn 4 degrees at 60 mm from K, 1 mm more of lay), and no result changed"""
    A = P[tris[:, 0]]; return tris[((A >= along.min(0) - 0.045) & (A <= along.max(0) + 0.045)).all(1)]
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
REC = {}; OKS = {}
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
    def vary(st0):
        """what this read changes (VAR[0]): the lay, then the tilt about the stick's own place K, then the slide along its own line, then the inner end's lengthening, then the outer end's cut of 12 mm (held at every read), then the stick's radius, then the inner ring's radius"""
        v = VAR[0]
        if v is None: return st0
        st = dict(st0)
        if "lay" in v:
            sh = v["lay"] * 1e-3; st["inner"] = st["inner"] + sh; st["outer"] = st["outer"] + sh; st["along"] = st["along"] + sh
        if "tilt" in v:
            d = st["dir"]; piv = st["along"][KP[0]]; ax = unit(np.cross(d, EY)); th = math.radians(v["tilt"]); co = math.cos(th); si = math.sin(th)
            rot = lambda X: piv[None] + (X - piv[None]) * co + np.cross(ax[None], X - piv[None]) * si + ax[None] * ((X - piv[None]) @ ax)[:, None] * (1 - co)
            st["along"] = rot(st["along"]); st["inner"] = rot(st["inner"][None])[0]; st["outer"] = rot(st["outer"][None])[0]; st["dir"] = unit(d * co + np.cross(ax, d) * si + ax * float(d @ ax) * (1 - co))
        d = st["dir"]
        if "slide" in v:
            sh = -v["slide"] * 1e-3 * d; st["inner"] = st["inner"] + sh; st["outer"] = st["outer"] + sh; st["along"] = st["along"] + sh
        if "longer" in v:
            k = int(round(v["longer"] / 0.5)); st["along"] = np.concatenate([st["along"][0][None] - (np.arange(k, 0, -1) * 0.0005)[:, None] * d[None], st["along"]], axis=0)
            st["inner"] = st["inner"] - v["longer"] * 1e-3 * d; st["length"] = st["length"] + v["longer"] * 1e-3
        st["along"] = st["along"][:len(st["along"]) - 24]; st["outer"] = st["outer"] - 12.0 * 1e-3 * d; st["length"] = st["length"] - 12.0 * 1e-3
        if "rad" in v: st["innerRadius"] = st["innerRadius"] * v["rad"] * 1e-3 / st["radius"]; st["radius"] = v["rad"] * 1e-3
        if "ring" in v: st["innerRadius"] = v["ring"] * 1e-3
        return st
    def moved(c, s, g, unL, unR):
        """the pose's stick at the pair: moved by s mm along the lay's unit and by the pose's jawOpen times g mm along the ride's unit"""
        sh = np.zeros(3)
        if s and unL is not None: sh = sh + s * 1e-3 * unL
        if g and c["jaw"] and unR is not None: sh = sh + c["jaw"] * g * 1e-3 * unR
        if not sh.any(): return vary(c["st"])
        st = dict(c["st"]); st["inner"] = st["inner"] + sh; st["outer"] = st["outer"] + sh; st["along"] = st["along"] + sh; return vary(st)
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
    C719 = {n_: pose(FACES[n_], True) for n_ in N4}; CJ = pose(LJ050, False); CO = pose(OWN, True); CT = [pose({n_: float(w_) * k / 10 for n_, w_ in OWN.items()}, False) for k in range(11)]
    print("######## %s, %s: rows %d, triangles %d | the stick %.2f mm long, radius %.2f mm | jawOpen in row 719's four faces: %s | in row 585's shapes %.2f, in the faces' own laugh %.2f"
          % (tier, path, N, len(T0), CJ["st"]["length"] * 1000, CJ["st"]["radius"] * 1000, ", ".join("%s %.2f" % (n_, C719[n_]["jaw"]) for n_ in N4), CJ["jaw"], CO["jaw"]))
    if any(C719[n_]["jaw"] for n_ in N4): print("STOP: a face of row 719 carries jawOpen; this tool reads those faces once an s only."); sys.exit(5)
    def at_s(s, unL):
        q = {n_: r719(moved(C719[n_], s, 0.0, unL, None), C719[n_]) for n_ in N4}
        return dict(q=q, cells={n_: cell(moved(C719[n_], s, 0.0, unL, None), C719[n_], n_, q[n_]["ua"], q[n_]["la"]) for n_ in ("rest", "scowl", "sideEye")})
    def at_pair(s, g, unL, unR):
        r = {"585": r585(moved(CJ, s, g, unL, unR), CJ)}; tot = 0; opens = []; gots = []
        for k in range(11):
            got, cnt = rise(moved(CT[k], s, g, unL, unR), CT[k]); gots.append(got); opens.append(cnt); tot += sum(1 for nm_ in ("upper", "lower") for x_ in got[nm_] if x_[1])
        so = moved(CO, s, g, unL, unR); um, ua, lm, la = lips(so, CO); r["596"] = tot; r["665"] = opens; r["gots"] = gots; r["laugh"] = cell(so, CO, "laugh", ua, la); r["p2"] = r585(so, CO)
        return r
    # ---- s = 0, g = 0: the controls and the two units
    S0r = at_s(0.0, None); P0r = at_pair(0.0, 0.0, None, None); ctl = {}
    lg = L585[tier]; ctl["585"] = abs(P0r["585"]["clear"] - lg[0]) <= 0.01 and abs(P0r["585"]["at"] * 0.5 - lg[1]) < 0.01; c2 = True; c3 = True
    for k in range(11):
        key = "%.1f" % (k / 10)
        for nm_ in ("upper", "lower"):
            mine = P0r["gots"][k][nm_]; lc, lmm, lsh = L596[tier][key][nm_]; c2 = c2 and len(mine) == lc and sum(1 for x_ in mine if x_[1]) == lsh and all(abs(mine[i_][0] - lmm[i_]) <= 0.06 for i_ in range(min(len(mine), len(lmm))))
        lo_ = L665[tier][key]; c3 = c3 and P0r["665"][k] == lo_[0] and float(np.abs(CT[k]["st"]["inner"] * 1000 - lo_[1]).max()) <= 0.01
    ctl["596"] = c2; ctl["665"] = c3; c5 = True
    for n_, cl in (("laugh", P0r["laugh"]), ("scowl", S0r["cells"]["scowl"]), ("sideEye", S0r["cells"]["sideEye"])):
        lw, lt, lo2, ls = L540[(tier, n_)]; c5 = c5 and abs(cl["width"] - lw) <= 0.05 and abs(cl["thick"] - lt) <= 0.001 and abs(cl["outside"] - lo2) <= 0.002 and abs(cl["slope"] - ls) <= 0.15
    ctl["540"] = c5; c7 = abs(S0r["q"]["rest"]["clear"] - T5[tier]) <= 0.01
    for n_ in ("scowl", "sideEye", "smile"):
        q7 = S0r["q"][n_]; lg7 = L719[(tier, n_)]; c7 = c7 and abs(q7["um"] - lg7[0]) <= 0.01 and abs(q7["ua"] * 0.5 - lg7[1]) < 0.01 and abs(q7["lm"] - lg7[2]) <= 0.01 and abs(q7["la"] * 0.5 - lg7[3]) < 0.01 and abs(q7["clear"] - lg7[4]) <= 0.01
    ctl["719"] = c7; ctl["p2"] = abs(P0r["p2"]["clear"] - T6[tier][0]) <= 0.01 and abs(P0r["p2"]["at"] * 0.5 - T6[tier][1]) < 0.01
    unL = unit(np.sum([unit(C719[n_]["st"]["along"][S0r["q"][n_]["pa"]] - S0r["q"][n_]["q"]) for n_ in N4], axis=0)); unR = unit(CJ["st"]["along"][P0r["585"]["at"]] - P0r["585"]["q"])
    print("   THE LAY'S UNIT (sum A's, found again): (%.3f, %.3f, %.3f) | THE RIDE'S UNIT (sum B's, row 585's own, found again): (%.3f, %.3f, %.3f) (x his left, y up, z front)" % (unL[0], unL[1], unL[2], unR[0], unR[1], unR[2]))
    print("   THE CONTROLS at s = 0, g = 0: " + " | ".join("row %s %s" % (k_ if k_ != "p2" else "P2 (scratch)", "HOLDS" if v_ else "DOES NOT HOLD") for k_, v_ in ctl.items()))
    yn = lambda b_: "holds" if b_ else "red"; io = lambda b_: "in" if b_ else "OUT"
    def say(lab, a, r):
        cells = dict(laugh=r["laugh"]); cells.update(a["cells"])
        return "   %-40s | 719 %s: %s | 585 %s: %+.3f at %.1f | P2 %s: %+.3f at %.1f | 596 %s: %d show | 665 %s: open %s | 540 %s" % (
            lab, yn(all(q_["holds"] for q_ in a["q"].values())), "; ".join("%s up %.2f lo %.2f past %+.3f at %.1f" % (n_, q_["um"], q_["lm"], q_["clear"], q_["pa"] * 0.5) for n_, q_ in a["q"].items()),
            yn(r["585"]["holds"]), r["585"]["clear"], r["585"]["at"] * 0.5, yn(r["p2"]["holds"]), r["p2"]["clear"], r["p2"]["at"] * 0.5, yn(r["596"] == 0), r["596"], yn(not any(r["665"])), ",".join(str(o_) for o_ in r["665"]),
            "; ".join("%s thick %.4f %s, outside %.4f %s, slope %.1f %s" % (n_, c_["thick"], io(c_["ins"][0]), c_["outside"], io(c_["ins"][1]), c_["slope"], io(c_["ins"][2])) for n_, c_ in cells.items()))
    print("   s 0, g 0, " + say("as the file stands", S0r, P0r).strip()); xr = 0.0; xrpl = True; x719 = 0.0; x12 = 0.0
    for s, g_ in PAIRS2:
        VAR[0] = None; b0 = at_s(s, unL); KP[0] = max(b0["q"]["rest"]["ua"], b0["q"]["rest"]["la"]); sr0 = moved(C719["rest"], s, 0.0, unL, None)
        print("   ---- THE PAIR (s %.2f, g %+.2f): the stick's place K is its place %d, %.1f mm along from the inner end (the place nearest a lip in FACES.rest at the pair as it stands) | the stick's own line there: (%.3f, %.3f, %.3f) | its radius %.2f mm, its inner end's ring %.2f mm"
              % (s, g_, KP[0], KP[0] * 0.5, sr0["dir"][0], sr0["dir"][1], sr0["dir"][2], sr0["radius"] * 1000, sr0["innerRadius"] * 1000))
        for lab, v in VARS:
            VAR[0] = v; a = at_s(s, unL); r = at_pair(s, g_, unL, unR); VAR[0] = None
            cells = dict(laugh=r["laugh"]); cells.update(a["cells"])
            if lab == LABS[0]:
                pr = PP[tier][s]; xr = max(xr, abs(r["585"]["clear"] - pr[0]), abs(r["p2"]["clear"] - pr[2])); xrpl = xrpl and abs(r["585"]["at"] * 0.5 - pr[1]) < 0.01 and abs(r["p2"]["at"] * 0.5 - pr[3]) < 0.01
                for n_ in N4: x719 = max(x719, abs(a["q"][n_]["clear"] - P719[tier][(s, n_)]))
                m12 = M12[(0 if tier == "film" else 2) + PAIRS2.index((s, g_))]; x12 = max([x12] + [abs(cells[n_]["outside"] - m12[j_]) for j_, n_ in enumerate(("laugh", "rest", "scowl", "sideEye"))])
            RVALL[(tier, s, lab)] = dict(f719=all(q_["holds"] for q_ in a["q"].values()), f585=r["585"]["holds"], fp2=r["p2"]["holds"], f596=(r["596"] == 0), f665=(not any(r["665"])), cells=cells, o665=list(r["665"]),
                                         out540=sum(1 for c_ in cells.values() for i_ in range(3) if not c_["ins"][i_]), c585=r["585"]["clear"], cp2=r["p2"]["clear"], m719=min(q_["clear"] for q_ in a["q"].values()), n596=r["596"])
            print(say(lab, a, r)); sys.stdout.flush()
    okr = xr <= 0.006 and xrpl; okl = x719 <= 0.006; ok12 = x12 <= 0.0002
    print("   THE CONTROLS against the pushed prints, at read 1 of the two pairs: rows 585 and P2 differ from the lowered-ride sum's by %.4f mm at the most (bar 0.006), the places %s: %s | row 719's four faces differ by %.4f mm at the most (bar 0.006): %s | the four cells' lengths outside the lips differ from rows_more.print.txt's at the outer end cut 12 mm by %.5f at the most (bar 0.0002): %s"
          % (xr, "the same" if xrpl else "NOT the same", "HOLDS" if okr else "DOES NOT HOLD", x719, "HOLDS" if okl else "DOES NOT HOLD", x12, "HOLDS" if ok12 else "DOES NOT HOLD"))
    CTLS[tier] = all(ctl.values()) and okr and okl and ok12; REC0[tier] = (S0r, P0r)
# ---------------------------------------------------------------- what the reads say
el = time.time() - t00; pk = resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024; fr = shutil.disk_usage("/").free // (1024 * 1024); hf = lambda b_: "HELD" if b_ else "FELL"
allctl = len(CTLS) == 2 and all(CTLS.values()); TT = ("film", "rough"); hr = lambda b_: "h" if b_ else "r"
both = lambda key, s, lab: RVALL[("film", s, lab)][key] and RVALL[("rough", s, lab)][key]
allsix = lambda s, lab: all(both(k_, s, lab) for k_ in ("f719", "f585", "f596", "f665", "fp2")) and RVALL[("film", s, lab)]["out540"] == 0 and RVALL[("rough", s, lab)]["out540"] == 0
pnm = lambda s, g_: "(s %.2f, g %+.2f)" % (s, g_); lst = lambda xs: ", ".join(xs) if xs else "NO read"
fo = lambda L_: next(("%.1f" % (i_ / 10.0) for i_, o_ in enumerate(L_) if o_), "none")
if not allctl:
    print("######## A CONTROL FELL: NOTHING IS SUMMED; the forecast is not read.")
else:
    print("######## WHAT THE READS SAY (the outer end cut 12 mm at every read; h holds, r red; film/rough; row 665: the first tenth of the rise with a place open, and how many of 13 are open at 1.0; row 540: how many of the twelve parts of its four cells lie outside their give):")
    for s, g_ in PAIRS2:
        for lab in LABS:
            F = RVALL[("film", s, lab)]; R = RVALL[("rough", s, lab)]
            print("   %s %-40s | 719 %s/%s (least %+.3f / %+.3f) | 585 %s/%s (%+.3f / %+.3f) | 596 %s/%s (%d / %d show) | 665 %s/%s (open from %s / %s; at 1.0: %d / %d) | P2 %s/%s (%+.3f / %+.3f) | 540 parts outside %d / %d%s"
                  % (pnm(s, g_), lab, hr(F["f719"]), hr(R["f719"]), F["m719"], R["m719"], hr(F["f585"]), hr(R["f585"]), F["c585"], R["c585"], hr(F["f596"]), hr(R["f596"]), F["n596"], R["n596"], hr(F["f665"]), hr(R["f665"]),
                     fo(F["o665"]), fo(R["o665"]), F["o665"][10], R["o665"][10], hr(F["fp2"]), hr(R["fp2"]), F["cp2"], R["cp2"], F["out540"], R["out540"], " | ALL SIX HOLD ON BOTH FILES" if allsix(s, lab) else ""))
    for gname, labs in GROUPS:
        keys = [(s, g_, lab) for s, g_ in PAIRS2 for lab in labs]; nm = lambda k_: "%s %s" % (pnm(k_[0], k_[1]), k_[2])
        print("   %s (%d reads): row 665 holds on both files at: %s | film's row 596 holds at: %s | rough's P2 holds at: %s | row 540's twelve parts all inside on film at: %s; on rough at: %s | rows 719 and 585 both hold on both files at: %s | rows 585 and P2 both hold on both files at: %s"
              % (gname, len(keys), lst([nm(k_) for k_ in keys if both("f665", k_[0], k_[2])]), lst([nm(k_) for k_ in keys if RVALL[("film", k_[0], k_[2])]["f596"]]), lst([nm(k_) for k_ in keys if RVALL[("rough", k_[0], k_[2])]["fp2"]]),
                 lst([nm(k_) for k_ in keys if RVALL[("film", k_[0], k_[2])]["out540"] == 0]), lst([nm(k_) for k_ in keys if RVALL[("rough", k_[0], k_[2])]["out540"] == 0]),
                 lst([nm(k_) for k_ in keys if both("f719", k_[0], k_[2]) and both("f585", k_[0], k_[2])]), lst([nm(k_) for k_ in keys if both("f585", k_[0], k_[2]) and both("fp2", k_[0], k_[2])])))
    # ---- the read that hides the inner end longest on each file (B6955 (3))
    for t_ in TT:
        tot, s_, lab_ = min(((sum(RVALL[(t_, s, lab)]["o665"]), s, lab) for s in [p_[0] for p_ in PAIRS2] for lab in LABS), key=lambda x_: x_[0]); X = RVALL[(t_, s_, lab_)]; g2 = dict(PAIRS2)[s_]
        print("   THE READ THAT HIDES THE INNER END LONGEST ON %s (the fewest places open summed over the 11 tenths: %d of 143; the first such read): %s %s, open %s | red there on %s: %s | holding there: %s | row 540's parts outside their give: %s"
              % (t_, tot, pnm(s_, g2), lab_, ",".join(str(o_) for o_ in X["o665"]), t_, ", ".join(n_ for n_, k_ in (("719", "f719"), ("585", "f585"), ("596", "f596"), ("665", "f665"), ("P2", "fp2")) if not X[k_]) or "none",
                 ", ".join(n_ for n_, k_ in (("719", "f719"), ("585", "f585"), ("596", "f596"), ("665", "f665"), ("P2", "fp2")) if X[k_]) or "none",
                 ", ".join("%s's %s" % (n_, ("thickness", "length", "slope")[i_]) for n_, c_ in X["cells"].items() for i_ in range(3) if not c_["ins"][i_]) or "none"))
    # ---- the forecast
    S2 = [p_[0] for p_ in PAIRS2]; RV = lambda t_, s, i_: RVALL[(t_, s, LABS[i_])]; same = lambda A_, B_: all(A_[k_] == B_[k_] for k_ in ("f719", "f585", "fp2", "f596", "out540", "n596")) and all(abs(A_[k_] - B_[k_]) < 0.0005 for k_ in ("c585", "cp2", "m719"))
    y2 = all(not RV(t_, s, i_)["f665"] for t_ in TT for s in S2 for i_ in (6, 7))
    y3 = all(not RV("film", s, i_)["f596"] and not RV("rough", s, i_)["f665"] for s in S2 for i_ in (1, 2, 3))
    y4 = all(same(RV(t_, s, i_), RV(t_, s, 0)) for t_ in TT for s in S2 for i_ in (6, 7))
    y5 = not any(allsix(s, lab) for s in S2 for lab in LABS)
    print("######## THE FORECAST (rows_cut12_words_amend1.txt, not reworded): Y1 the controls hold: %s | Y2 the smaller ring alone: row 665 red on both files at both pairs: %s | Y3 lengthened alone: film's row 596 red at all 6 reads and rough's row 665 red at all 6: %s | Y4 the ring's radius changes nothing printed of rows 719, 585, 596, P2 and 540 (reads 7 and 8 against read 1): %s | Y5 no read of the 40 has rows 719, 585, 596, 665, P2 and all twelve parts of row 540's cells holding together on both files: %s | Y6 under %d s, peak under 800 MB, 0 MB of root (%.1f s, %d MB, root %d MB against %d at the start): %s"
          % (hf(allctl), hf(y2), hf(y3), hf(y4), hf(y5), FORE, el, pk, fr, free, hf(el < FORE and pk < 800 and abs(fr - free) <= 1)))
signal.alarm(0)
print("######## ended in %.1f s (the bound stood at %d s) | the tool's peak of memory (ru_maxrss): %d MB | root free %d MB, /dev/shm %d MB | nothing was written but this print"
      % (time.time() - t00, BOUND, pk, fr, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
