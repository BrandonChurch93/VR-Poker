"""rows_through.py [again] -- WHETHER THE INNER END PASSES THROUGH TEETH, TONGUE OR THE MOUTH'S INSIDE (rows_through_words.txt, pushed before this tool
existed; the lead's B6972 (2)): at the two pairs (s 4.00, g -0.75) and (s 4.50, g -1.50), the outer end cut 12 mm held, at three of rows_end.py's reads
(1 the base, 13 lengthened by 4 & lay up +3, front -3, 15 the same & ring 0.60), at 15 poses each (the 11 tenths of the laugh's rise, row 719's four faces):
for teeth_upper, teeth_lower, tongue, gums and mouth_interior: X the axis's crossings, X4 those within 4 mm of the inner end, E the end's centre's least
distance, B the round's least clear over the inner 16 mm; and R the room past the end. Everything up to the reads' loop is rows_end.py's own text, line for
line, save the reads' list, the lines read from rows_end.print.txt and through(). It is called no cure; no row is called MET by a sum.
No make, no draw, no page run, no test run, no head file changed. It writes nothing but its print. Ends itself at its bound of 110 s; with the word "again" 165 s."""
import sys, os, json, math, hashlib, shutil, time, resource, signal, re
sys.dont_write_bytecode = True
AGAIN = len(sys.argv) > 1 and sys.argv[1] == "again"; BOUND = 165 if AGAIN else 110; FORE = 60
free = shutil.disk_usage("/").free // (1024 * 1024); t00 = time.time()
def stopb(sig, frm):
    print("STOPPED BY THE TOOL'S OWN ALARM AT ITS BOUND OF %d s (%.1f s). What is printed above is all that was read." % (BOUND, time.time() - t00)); sys.stdout.flush(); os._exit(9)
signal.signal(signal.SIGALRM, stopb); signal.alarm(BOUND)
print("rows_through.py%s | the bound %d s | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB" % (" again" if AGAIN else "", BOUND, free, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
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
VARS = [("1 outer end cut 12 mm alone", {}), ("13 lengthened by 4 & lay up +3, front -3", dict(longer=4.0, lay=UF3)), ("15 lengthened by 4 & ring 0.60 & lay up +3, front -3", dict(longer=4.0, ring=0.60, lay=UF3))]
LABS = [l_ for l_, v_ in VARS]; ENDP = "/dev/shm/join1/rows_end.print.txt"; ENDL = {}; tr_ = None; sr_ = None; THALL = {}; NID = [0]
PARTN = ("teeth_upper", "teeth_lower", "tongue", "gums", "mouth_interior"); SHORT = dict(teeth_upper="upper teeth", teeth_lower="lower teeth", tongue="tongue", gums="gums", mouth_interior="mouth's inside")
for ln in open(ENDP):
    if ln.startswith("######## film, "): tr_ = "film"; sr_ = None
    elif ln.startswith("######## rough, "): tr_ = "rough"; sr_ = None
    elif ln.startswith("######## WHAT THE READS SAY"): tr_ = None
    m_ = re.match(r"   ---- THE PAIR \(s (4\.00|4\.50), ", ln)
    if m_: sr_ = float(m_.group(1))
    if tr_ and sr_ and " | 719 " in ln and ln.split(" | 719 ")[0].strip() in LABS: ENDL[(tr_, sr_, ln.split(" | 719 ")[0].strip())] = ln.rstrip("\n")
print("   %s blob %s: lines of the three reads read %d of 12" % (ENDP, hashlib.sha1(b"blob %d\0" % os.path.getsize(ENDP) + open(ENDP, "rb").read()).hexdigest(), len(ENDL)))
if len(ENDL) != 12: print("STOP: rows_end.print.txt's lines are not read as wanted."); sys.exit(4)
fx = lambda xs: (" (" + ", ".join("%.2f" % x_ for x_ in xs) + ")") if xs else ""
fd = lambda v_: "%.2f" % v_ if math.isfinite(v_) else "none"
fb = lambda v_, a_: "%+.2f at %.1f" % (v_, a_) if math.isfinite(v_) else "none"
fR = lambda R_: "none within 60" if R_ is None else "%.2f to %s" % (R_[0], R_[1])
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
if not (n7 == 4 and len(P719["film"]) == 8 and len(P719["rough"]) == 8 and n5 == 4 and len(PP["film"]) == 2 and len(PP["rough"]) == 2 and len(VARS) == 3 and len(M12) == 4 and all(len(m_) == 4 for m_ in M12)): print("STOP: the prints' lines are not read as wanted."); sys.exit(4)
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
    PARTT = [(nm_, T0[(part[T0] == pn[nm_]).all(1)]) for nm_ in PARTN]; pname = {int(v_): k_ for k_, v_ in pn.items()}; NID[0] = 0
    print("   the parts' triangles in %s: %s" % (tier, ", ".join("%s %d" % (nm_, len(tr2_)) for nm_, tr2_ in PARTT)))
    def through(st, c):
        """X the axis's crossings of each part (mm from the inner end), E the end's centre's least distance, B the round's least clear over the inner 16 mm, R the room past the end"""
        P = c["P"]; e = st["outer"] - st["inner"]; Lmm = st["length"] * 1000; n16 = min(len(st["along"]), 33); out = {}
        for nm_, tris in PARTT:
            if len(tris) == 0: out[nm_] = dict(x=[], e=float("inf"), b=float("inf"), ba=0.0); continue
            hit, t = rays(st["inner"], e, P, tris); xs = sorted(float(a_) * Lmm for a_ in t[hit & (t > 0) & (t < 1)])
            dE, qE = pernear(st["inner"][None], P, tris); dB, qB = pernear(st["along"][:n16], P, tris); kb = int(np.argmin(dB))
            out[nm_] = dict(x=xs, e=float(dE[0]) * 1000, b=(float(dB[kb]) - st["radius"]) * 1000, ba=kb * 0.5)
        hit, t = rays(st["inner"], -st["dir"], P, T0); ok = hit & (t > 1e-6) & (t <= 0.060)
        if ok.any():
            i = int(np.argmin(np.where(ok, t, np.inf))); pr = part[T0[i]]; out["R"] = (float(t[i]) * 1000, pname.get(int(pr[0]), str(int(pr[0]))) if (pr == pr[0]).all() else "mixed parts")
        else: out["R"] = None
        return out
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
            VAR[0] = v; a = at_s(s, unL); r = at_pair(s, g_, unL, unR); TH = []
            for pl_, cp_, g2_, uR_ in [("laugh's rise %.1f" % (k_ / 10.0), CT[k_], g_, unR) for k_ in range(11)] + [("FACES.%s" % n_, C719[n_], 0.0, None) for n_ in N4]:
                st_ = moved(cp_, s, g2_, unL, uR_); TH.append((pl_, through(st_, cp_), st_["innerRadius"] * 1000, st_["radius"] * 1000, st_["length"] * 1000))
            VAR[0] = None
            cells = dict(laugh=r["laugh"]); cells.update(a["cells"])
            if lab == LABS[0]:
                pr = PP[tier][s]; xr = max(xr, abs(r["585"]["clear"] - pr[0]), abs(r["p2"]["clear"] - pr[2])); xrpl = xrpl and abs(r["585"]["at"] * 0.5 - pr[1]) < 0.01 and abs(r["p2"]["at"] * 0.5 - pr[3]) < 0.01
                for n_ in N4: x719 = max(x719, abs(a["q"][n_]["clear"] - P719[tier][(s, n_)]))
                m12 = M12[(0 if tier == "film" else 2) + PAIRS2.index((s, g_))]; x12 = max([x12] + [abs(cells[n_]["outside"] - m12[j_]) for j_, n_ in enumerate(("laugh", "rest", "scowl", "sideEye"))])
            RVALL[(tier, s, lab)] = dict(f719=all(q_["holds"] for q_ in a["q"].values()), f585=r["585"]["holds"], fp2=r["p2"]["holds"], f596=(r["596"] == 0), f665=(not any(r["665"])), cells=cells, o665=list(r["665"]),
                                         out540=sum(1 for c_ in cells.values() for i_ in range(3) if not c_["ins"][i_]), c585=r["585"]["clear"], cp2=r["p2"]["clear"], m719=min(q_["clear"] for q_ in a["q"].values()), n596=r["596"])
            print(say(lab, a, r)); sys.stdout.flush()
            idn = say(lab, a, r) == ENDL.get((tier, s, lab)); NID[0] += 1 if idn else 0; THALL[(tier, s, lab)] = TH
            print("      this line is rows_end.print.txt's line for the read, character for character: %s" % ("YES" if idn else "NO"))
            for pl_, th_, ring_, rad_, len_ in TH:
                print("      %-17s | %s | R %s | ring %.2f, radius %.2f, length %.2f" % (pl_, " | ".join("%s: X %d%s, X4 %d, E %s, B %s" % (SHORT[nm_], len(th_[nm_]["x"]), fx(th_[nm_]["x"]), sum(1 for x_ in th_[nm_]["x"] if x_ < 4.0), fd(th_[nm_]["e"]), fb(th_[nm_]["b"], th_[nm_]["ba"])) for nm_ in PARTN), fR(th_["R"]), ring_, rad_, len_))
            sys.stdout.flush()
    okr = xr <= 0.006 and xrpl; okl = x719 <= 0.006; ok12 = x12 <= 0.0002
    print("   THE CONTROLS against the pushed prints, at read 1 of the two pairs: rows 585 and P2 differ from the lowered-ride sum's by %.4f mm at the most (bar 0.006), the places %s: %s | row 719's four faces differ by %.4f mm at the most (bar 0.006): %s | the four cells' lengths outside the lips differ from rows_more.print.txt's at the outer end cut 12 mm by %.5f at the most (bar 0.0002): %s"
          % (xr, "the same" if xrpl else "NOT the same", "HOLDS" if okr else "DOES NOT HOLD", x719, "HOLDS" if okl else "DOES NOT HOLD", x12, "HOLDS" if ok12 else "DOES NOT HOLD"))
    okid = NID[0] == 6
    print("   THE CONTROL against rows_end.print.txt: the three reads' lines at the two pairs the same, character for character: %d of 6: %s" % (NID[0], "HOLDS" if okid else "DOES NOT HOLD"))
    CTLS[tier] = all(ctl.values()) and okr and okl and ok12 and okid; REC0[tier] = (S0r, P0r)
# ---------------------------------------------------------------- what the reads say
el = time.time() - t00; pk = resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024; fr = shutil.disk_usage("/").free // (1024 * 1024); hf = lambda b_: "HELD" if b_ else "FELL"
allctl = len(CTLS) == 2 and all(CTLS.values()); TT = ("film", "rough"); pnm = lambda s, g_: "(s %.2f, g %+.2f)" % (s, g_); S2 = [p_[0] for p_ in PAIRS2]
if not allctl:
    print("######## A CONTROL FELL: NOTHING IS SUMMED; the forecast is not read.")
else:
    print("######## WHAT THE READS SAY (15 poses at each read: the 11 tenths of the laugh's rise and FACES.rest, scowl, sideEye, smile; for each part: at how many poses the axis crosses it and at which; at how many within 4 mm of the inner end; the end's centre's least distance over the poses; the round's least clear over the inner 16 mm, under 0 = that deep in the part's surface; and the least room past the end):")
    for t_ in TT:
        for s, g_ in PAIRS2:
            for lab in LABS:
                TH = THALL[(t_, s, lab)]; bits = []
                for nm_ in PARTN:
                    px = [pl_ for pl_, th_, ring_, rad_, len_ in TH if th_[nm_]["x"]]; p4 = [pl_ for pl_, th_, ring_, rad_, len_ in TH if any(x_ < 4.0 for x_ in th_[nm_]["x"])]
                    ke = min(range(len(TH)), key=lambda i_: TH[i_][1][nm_]["e"]); kb = min(range(len(TH)), key=lambda i_: TH[i_][1][nm_]["b"])
                    bits.append("%s: the axis crosses it at %d of 15 poses%s; within 4 mm of the inner end at %d%s; the end's centre nearest %s (%s); the round's least clear %s (%s)"
                                % (SHORT[nm_], len(px), (" (" + ", ".join(px) + ")") if px else "", len(p4), (" (" + ", ".join(p4) + ")") if p4 else "", fd(TH[ke][1][nm_]["e"]), TH[ke][0], fb(TH[kb][1][nm_]["b"], TH[kb][1][nm_]["ba"]), TH[kb][0]))
                rs = [(th_["R"][0], th_["R"][1], pl_) for pl_, th_, ring_, rad_, len_ in TH if th_["R"] is not None]; rmin = min(rs) if rs else None
                print("   %s %s %s | ring %.2f mm | %s | the room past the end: %s; its part at the 15 poses: %s"
                      % (t_, pnm(s, g_), lab, TH[0][2], " | ".join(bits), ("least %.2f mm to %s (%s)" % rmin) if rmin else "none within 60 mm at any pose", ", ".join("%s %d" % (n_, sum(1 for x_ in rs if x_[1] == n_)) for n_ in sorted(set(x_[1] for x_ in rs))) or "none"))
    # ---- the forecast
    z2 = all(not th_["mouth_interior"]["x"] for t_ in TT for s in S2 for pl_, th_, ring_, rad_, len_ in THALL[(t_, s, LABS[0])])
    z3 = all(any(th_[nm_]["x"] for pl_, th_, ring_, rad_, len_ in THALL[("film", s, LABS[1])] for nm_ in ("tongue", "gums", "mouth_interior")) for s in S2)
    def same_th(A_, B_):
        for nm_ in PARTN:
            a_ = A_[nm_]; b_ = B_[nm_]
            if len(a_["x"]) != len(b_["x"]) or any(abs(p_ - q_) > 0.005 for p_, q_ in zip(a_["x"], b_["x"])): return False
            if fd(a_["e"]) != fd(b_["e"]) or fb(a_["b"], a_["ba"]) != fb(b_["b"], b_["ba"]): return False
        return fR(A_["R"]) == fR(B_["R"])
    z4 = all(same_th(THALL[(t_, s, LABS[1])][i_][1], THALL[(t_, s, LABS[2])][i_][1]) for t_ in TT for s in S2 for i_ in range(15))
    print("######## THE FORECAST (rows_through_words.txt, not reworded): Z1 the controls hold: %s | Z2 at the base, on both files at both pairs, the axis crosses the mouth's inside at none of the 15 poses: %s | Z3 at read 13, on film at both pairs, the axis crosses the tongue, the gums or the mouth's inside at one pose at least of the 15: %s | Z4 reads 13 and 15 print the same X, X4, E, B and R at every pose on both files at both pairs: %s | Z5 under %d s, peak under 800 MB, 0 MB of root (%.1f s, %d MB, root %d MB against %d at the start): %s"
          % (hf(allctl), hf(z2), hf(z3), hf(z4), FORE, el, pk, fr, free, hf(el < FORE and pk < 800 and abs(fr - free) <= 1)))
signal.alarm(0)
print("######## ended in %.1f s (the bound stood at %d s) | the tool's peak of memory (ru_maxrss): %d MB | root free %d MB, /dev/shm %d MB | nothing was written but this print"
      % (time.time() - t00, BOUND, pk, fr, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
