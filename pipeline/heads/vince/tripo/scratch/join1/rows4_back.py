"""rows4_back.py -- ONE SUM BY FILE (rows4_back_words.txt, pushed before this tool existed; the lead's B6882): rows 585, 596, 665 and 719 of
tests/faces.head.vince.test.ts read as their text has them, on the standing film and rough files, for a stick whose outer end is moved in
along its middle line by d (0.00 to 8.22 mm by 0.01 mm); the inner end, the lay, the greatest radius and the inner end's radius stay.
POSES BY THEIR SOURCE: row 585: the row's own shapes (the test's lines 46 to 60, LAUGH_AT_JAW_050, copied here); rows 596 and 665: the shapes
of the page's tick 60 of the laugh (/tmp/vh/pw/laugh.film.json) times k/10, NOT the faces' own laugh mix (not read; the words say why);
row 719: no shape, and FACES.rest, scowl, sideEye, smile of pipeline/heads/vince/presets.json. The stick: row540_rest.py's own lay
(OWN_POSE.Vince as read at 0743e0b4); the seat's eye: row540_rest.py's own (seatEyeInHead of the log's export).
CONTROLS against the kept log at d = 0 come first for each row. No make, no draw, no page run, no test run. It writes nothing but its print.
Ends itself at 120 s."""
import sys, os, json, math, hashlib, shutil, time, resource, signal, re
sys.dont_write_bytecode = True
free = shutil.disk_usage("/").free // (1024 * 1024); t00 = time.time()
def stop120(sig, frm):
    print("STOPPED BY THE TOOL'S OWN ALARM AT 120 s (%.1f s). What is printed above is all that was read." % (time.time() - t00)); sys.stdout.flush(); os._exit(9)
signal.signal(signal.SIGALRM, stop120); signal.alarm(120)
print("rows4_back.py | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB" % (free, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
if free < 1640: print("NOT RUN: root's free disk reads under 1,640 MB."); sys.exit(3)
import numpy as np
sys.path.insert(0, "/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo")
import mouth_read as M
FILES = [("film", "public/assets/men/vince-head.film.glb"), ("rough", "public/assets/men/vince-head.rough.glb")]
LAUGH = "/tmp/vh/pw/laugh.film.json"; LOG = "/tmp/vh/rest0/rest0.85a2bb58.log"; PRE = "pipeline/heads/vince/presets.json"
OFF = np.array([-0.007636, -0.000299, -0.004902]); TURN = 9.5 * math.pi / 180
EYE = np.array([-0.033391, -0.098559, 1.145566])
LJ050 = {"jawOpen": 0.5, "mouthSmileLeft": 1.0, "mouthSmileRight": 1.0, "mouthLowerDownLeft": 0.5, "mouthLowerDownRight": 0.5, "mouthUpperUpLeft": 0.16, "mouthUpperUpRight": 0.16,
         "cheekSquintLeft": 0.5, "cheekSquintRight": 0.5, "noseSneerLeft": 0.11, "noseSneerRight": 0.11, "eyeSquintLeft": 0.57, "eyeSquintRight": 0.57}
DS = np.arange(0, 823) * 1e-5; RANGES = (("4.11 to 8.22 mm", 411, 822), ("6.20 to 8.22 mm", 620, 822)); SHOW = (0, 411, 620, 822)
gb = lambda p: (lambda x: hashlib.sha1(b"blob %d\0" % len(x) + x).hexdigest())(open(p, "rb").read())
pre = json.load(open(PRE)); FACES = dict(pre["faces"]); FACES.update(pre.get("more", {})); lj = json.load(open(LAUGH)); T60 = dict(lj["shapes"])
print("######## (0) THE FILES: %s | presets %s blob %s | the laugh's pose %s blob %s (jawOpen %.2f) | the kept log %s blob %s"
      % (" | ".join("%s %s blob %s" % (t_, p_, gb(p_)) for t_, p_ in FILES), PRE, gb(PRE), LAUGH, gb(LAUGH), float(T60.get("jawOpen", 0)), LOG, gb(LOG)))
# ---------------------------------------------------------------- the kept log's lines (the first of each)
L585 = {}; L596 = {}; L665 = {}; L719 = {}
p585 = re.compile(r"faces: Vince's (film|rough) head, the laugh with jawOpen 0\.50: .*? stands (-?[0-9.]+) mm clear of the lower jaw's skin at ([0-9.]+) mm along")
p596 = re.compile(r"faces: Vince's (film|rough) head, the faces' own laugh's rise by tenths .*?how many of those places show from the seat or the front: (.*)$")
p665 = re.compile(r"faces: Vince's (film|rough) head, the toothpick \(.*?places of its inner end open to the seat's eye: (.*)$")
p719 = re.compile(r"faces: Vince's (film|rough) head, (rest|scowl|sideEye|smile): the toothpick .*?its middle line comes within ([0-9.]+) mm of the upper lip's showing skin \(at ([0-9.]+) mm along\) and ([0-9.]+) mm of the lower lip's \(at ([0-9.]+) mm\); radius ([0-9.]+) mm; past the lips it stays (-?[0-9.]+) mm clear of all skin")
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
print("   the kept log's lines read: row 585: %d of 2 | row 596: %d of 2 (tenths %s) | row 665: %d of 2 (tenths %s) | row 719: %d of 8; its rest cell was read with no shape (zz_rest0.diff.txt)"
      % (len(L585), len(L596), ", ".join(str(len(v_)) for v_ in L596.values()), len(L665), ", ".join(str(len(v_)) for v_ in L665.values()), len(L719)))
if not (len(L585) == 2 and len(L596) == 2 and len(L665) == 2 and len(L719) == 8 and all(len(v_) == 11 for v_ in L596.values()) and all(len(v_) == 11 for v_ in L665.values())):
    print("STOP: the log's lines are not read as wanted."); sys.exit(4)
def tri_dist(p, A, B, C):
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
    d = np.linalg.norm(p - Q, axis=1); return np.where(np.isfinite(d), d, np.inf)
def pernear(along, P, tris):
    """the nearest each place of the list comes to the triangles (the row's own first sieve: the first corner within 30 mm on each axis)"""
    A = P[tris[:, 0]]; B = P[tris[:, 1]]; C = P[tris[:, 2]]; out = np.full(len(along), np.inf)
    for k, p in enumerate(along):
        ok = (np.abs(A - p) <= 0.03).all(1)
        if ok.any(): out[k] = float(tri_dist(p, A[ok], B[ok], C[ok]).min())
    return out
def rays(o, d, P, tris):
    """the test's rayMeets and throughARow: which triangles the line from o along d passes through, and how far along (in lengths of d)"""
    A = P[tris[:, 0]]; e1 = P[tris[:, 1]] - A; e2 = P[tris[:, 2]] - A; h = np.cross(d[None], e2); det = (e1 * h).sum(1)
    with np.errstate(divide="ignore", invalid="ignore"):
        s = o[None] - A; u = (s * h).sum(1) / det; q = np.cross(s, e1); v = (q @ d) / det; t = (e2 * q).sum(1) / det
        hit = (np.abs(det) >= 1e-18) & (u >= 0) & (u <= 1) & (v >= 0) & (u + v <= 1)
    return hit, t
unit = lambda x: x / np.linalg.norm(x)
def over(holds, tag):
    """holds: one True/False a d of DS. Says for each range whether it holds over the whole of it and where it first falls."""
    out = []
    for name, a, b in RANGES:
        h = holds[a:b + 1]
        if h.all(): out.append("over %s: HOLDS at every d" % name)
        else:
            first = a + int(np.argmin(h)); out.append("over %s: FALLS; first at d = %.2f mm%s; d of the range at which it holds: %d of %d" % (name, DS[first] * 1000, " (the range's start)" if first == a else "", int(h.sum()), len(h)))
    return "%s: at d = 0.00 mm it %s | %s" % (tag, "holds" if holds[0] else "falls", " | ".join(out))
OK = {"C1": True, "C2": True, "C3": True, "C4": True}; R = {}
for tier, path in FILES:
    g = M.load(path); h = g["head"]; j = g["json"]; P0 = np.asarray(h["P"], float); T0 = np.asarray(h["T"]).astype(np.int64).reshape(-1, 3); part = np.asarray(h["part"]).astype(int); N = len(P0)
    names = list(h["names"]); DA = [np.asarray(g["acc"](tg["POSITION"])).astype(float) for tg in h["targets"]]; ex = h["node"].get("extras", {}); pn = ex["partNumbers"]; sk = pn["skin"]
    behind = np.zeros(N, bool); behind[np.asarray(ex.get("skinBehindTheLips", []), int)] = True
    step = np.linalg.norm(DA[names.index("jawOpen")], axis=1); most = float(step.max())
    skinT = T0[(part[T0] == sk).all(1)]; low = (step[skinT] >= 0.5 * most).all(1); up_ = (step[skinT] < 0.5 * most).all(1); shows = (~behind[skinT]).all(1)
    lowerJaw = skinT[low]; lowerShowing = skinT[low & shows]; upperShowing = skinT[up_ & shows]
    upperTeeth = T0[(part[T0] == pn["teeth_upper"]).all(1)]; lowerTeeth = T0[(part[T0] == pn["teeth_lower"]).all(1)]
    tp = g["toothpick"]; S0 = np.asarray(tp["P"], float); nd = tp["node"]; rest_at = np.array(nd.get("translation", [0, 0, 0]), float)
    ride = (nd.get("extras") or {}).get("rideM")
    if ride is None: ride = (j["meshes"][nd["mesh"]].get("extras") or {}).get("rideM")
    if ride is None: ride = {}
    print("######## %s, %s: rows %d, triangles %d | skin triangles %d (the lower jaw's %d, the lower lip's showing %d, the upper lip's showing %d) | upper teeth %d, lower teeth %d triangles | the stick: rows %d, its ride of %d shapes"
          % (tier, path, N, len(T0), len(skinT), len(lowerJaw), len(lowerShowing), len(upperShowing), len(upperTeeth), len(lowerTeeth), len(S0), len(ride)))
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
        return dict(inner=inner, outer=outer, dir=d, length=far, radius=radius, innerRadius=innerRadius, along=along, ts=ts)
    kept = lambda st, d_: int((st["ts"] <= st["length"] - d_ + 1e-12).sum())          # how many of the places every 0.5 mm are left on a stick drawn back by d_
    # ------------------------------------------------------------ row 585
    st = stick(LJ050); dist = pernear(st["along"], posed(LJ050), lowerJaw); holds = np.zeros(len(DS), bool); said = []
    for i, d_ in enumerate(DS):
        n = kept(st, d_); m = float(dist[:n].min()); at = int(np.argmin(dist[:n])); clear = (m - st["radius"]) * 1000; holds[i] = -0.3 <= clear <= 0.5
        if i in SHOW: said.append("d %.2f mm: %.2f mm clear at %.1f mm along (%d places left)" % (d_ * 1000, clear, at * 0.5, n))
        if i == 0: c0 = (clear, at * 0.5)
    lg = L585[tier]; ok = abs(c0[0] - lg[0]) <= 0.01 and abs(c0[1] - lg[1]) < 0.01; OK["C1"] = OK["C1"] and ok
    print("   ROW 585 (the laugh with jawOpen 0.50, the row's own shapes; the stick %.2f mm long, radius %.2f mm): CONTROL C1 at d = 0: %.2f mm clear at %.1f mm along; the log %.2f at %.1f: %s" % (st["length"] * 1000, st["radius"] * 1000, c0[0], c0[1], lg[0], lg[1], "HOLDS" if ok else "DOES NOT HOLD"))
    print("      " + " | ".join(said)); print("      " + over(holds, "the row (clear from -0.30 to +0.50 mm)")); R[(tier, 585)] = (holds, c0, said)
    # ------------------------------------------------------------ rows 596 and 665, the rise on tick 60's shapes
    skinA = skinT; c2 = True; c3 = True; cross = []; opens = {}; said596 = []; said665 = []
    for k in range(11):
        key = "%.1f" % (k / 10); face = {n_: float(w_) * k / 10 for n_, w_ in T60.items()}; st = stick(face); P = posed(face); e = st["outer"] - st["inner"]; Lmm = st["length"] * 1000
        def showsAt(a_):
            o = st["inner"] + a_ * e
            for towards in (unit(EYE - o), np.array([0.0, 0.0, 1.0])):
                hit, t = rays(o, towards, P, skinA)
                if not (hit & (t > 1e-6)).any(): return True
            return False
        got = {}
        for nm_, tris in (("upper", upperTeeth), ("lower", lowerTeeth)):
            hit, t = rays(st["inner"], e, P, tris); al = np.sort(t[hit & (t > 0) & (t < 1)]); got[nm_] = [(float(a_) * Lmm, showsAt(float(a_))) for a_ in al]
        cross.append((key, got, Lmm)); lgk = L596[tier][key]
        for nm_ in ("upper", "lower"):
            mine = got[nm_]; lc, lmm, lsh = lgk[nm_]
            same = len(mine) == lc and sum(1 for x_ in mine if x_[1]) == lsh and all(abs(mine[i_][0] - lmm[i_]) <= 0.06 for i_ in range(min(len(mine), len(lmm))))
            c2 = c2 and same
        said596.append("%s: upper %d%s of which %d show, lower %d%s of which %d show" % (key, len(got["upper"]), (" at " + ", ".join("%.1f" % x_[0] for x_ in got["upper"]) + " mm") if got["upper"] else "", sum(1 for x_ in got["upper"] if x_[1]),
                                                                                         len(got["lower"]), (" at " + ", ".join("%.1f" % x_[0] for x_ in got["lower"]) + " mm") if got["lower"] else "", sum(1 for x_ in got["lower"] if x_[1])))
        d = st["dir"]; size = math.hypot(d[2], d[0]); u = np.array([-d[2] / size, 0.0, d[0] / size]); v = np.cross(d, u); places = [st["inner"]]
        for a_ in range(12): places.append(st["inner"] + math.cos(a_ * math.pi / 6) * st["innerRadius"] * u + math.sin(a_ * math.pi / 6) * st["innerRadius"] * v)
        cnt = 0
        for o in places:
            hit, t = rays(o, unit(EYE - o), P, T0)
            if not (hit & (t > 1e-6)).any(): cnt += 1
        opens[key] = cnt; lo_ = L665[tier][key]; apart = float(np.abs(st["inner"] * 1000 - lo_[1]).max()); c3 = c3 and cnt == lo_[0] and apart <= 0.01
        said665.append("%s: %d of 13 (the log %d; the end (%.2f, %.2f, %.2f) mm, %.3f mm at the most from the log's on an axis)" % (key, cnt, lo_[0], st["inner"][0] * 1000, st["inner"][1] * 1000, st["inner"][2] * 1000, apart))
    OK["C2"] = OK["C2"] and c2; OK["C3"] = OK["C3"] and c3; holds = np.zeros(len(DS), bool); shown_at = {}
    for i, d_ in enumerate(DS):
        tot = 0
        for key, got, Lmm in cross:
            for nm_ in ("upper", "lower"): tot += sum(1 for x_ in got[nm_] if x_[1] and x_[0] < Lmm - d_ * 1000)
        holds[i] = tot == 0
        if i in SHOW: shown_at[i] = tot
    far_ = max([x_[0] for key, got, Lmm in cross for nm_ in ("upper", "lower") for x_ in got[nm_]] or [float("nan")])
    print("   ROW 596 (the rise on tick 60's shapes times k/10): CONTROL C2 at d = 0, the 11 tenths against the log's line (counts, each distance within 0.06 mm, counts that show): %s" % ("HOLDS" if c2 else "DOES NOT HOLD: THE ROW IS NOT SUMMED BY THIS RISE"))
    print("      this tool at d = 0: " + "; ".join(said596))
    print("      crossings that show, summed over the 11 tenths: " + " | ".join("d %.2f mm: %d" % (DS[i] * 1000, shown_at[i]) for i in SHOW) + " | the crossing furthest from the inner end lies %.1f mm from it" % far_)
    print("      " + over(holds, "the row (no crossing that shows)")); R[(tier, 596)] = (holds, c2, shown_at)
    h665 = np.full(len(DS), all(v_ == 0 for v_ in opens.values()))
    print("   ROW 665 (the rise on tick 60's shapes times k/10; the inner end's radius %.2f mm; d does not enter the row): CONTROL C3, the 11 tenths against the log's line (the count of open places, the end's place within 0.01 mm an axis): %s" % (st["innerRadius"] * 1000, "HOLDS" if c3 else "DOES NOT HOLD: THE ROW IS NOT SUMMED BY THIS RISE"))
    print("      this tool: " + "; ".join(said665)); print("      " + over(h665, "the row (no place of the inner end open to the seat)")); R[(tier, 665)] = (h665, c3, dict(opens))
    # ------------------------------------------------------------ row 719
    hall = {"no shape": np.ones(len(DS), bool), "FACES.rest": np.ones(len(DS), bool)}; R[(tier, 719)] = {}
    for label, face, logname in (("rest, no shape (the log's rest cell)", {}, "rest"), ("rest, FACES.rest (presets.json)", FACES["rest"], None), ("scowl (presets.json)", FACES["scowl"], "scowl"), ("sideEye (presets.json)", FACES["sideEye"], "sideEye"), ("smile (presets.json)", FACES["smile"], "smile")):
        st = stick(face); P = posed(face); dU = pernear(st["along"], P, upperShowing); dL = pernear(st["along"], P, lowerShowing); dS = pernear(st["along"], P, skinT); rad = st["radius"]
        hu = np.zeros(len(DS), bool); hl = np.zeros(len(DS), bool); hf = np.zeros(len(DS), bool); said = []; first = None; clears = np.zeros(len(DS))
        for i, d_ in enumerate(DS):
            n = kept(st, d_); um = float(dU[:n].min()); ua = int(np.argmin(dU[:n])); lm = float(dL[:n].min()); la = int(np.argmin(dL[:n])); frm = max(ua, la) + 8
            pm = float(dS[frm:n].min()) if frm < n else float("inf"); pa = (frm + int(np.argmin(dS[frm:n]))) if frm < n else -1
            hu[i] = um <= rad; hl[i] = lm <= rad; hf[i] = pm - rad >= 0; clears[i] = (pm - rad) * 1000
            if i == 0: first = (um * 1000, ua * 0.5, lm * 1000, la * 0.5, (pm - rad) * 1000)
            if i in SHOW: said.append("d %.2f mm: upper lip %.2f mm at %.1f, lower lip %.2f mm at %.1f, past the lips %.2f mm clear (nearest at %.1f mm along)" % (d_ * 1000, um * 1000, ua * 0.5, lm * 1000, la * 0.5, (pm - rad) * 1000, pa * 0.5))
        ctl = ""
        if logname:
            lg = L719[(tier, logname)]; ok = abs(first[0] - lg[0]) <= 0.01 and abs(first[1] - lg[1]) < 0.01 and abs(first[2] - lg[2]) <= 0.01 and abs(first[3] - lg[3]) < 0.01 and abs(first[4] - lg[4]) <= 0.01
            OK["C4"] = OK["C4"] and ok; ctl = " | CONTROL C4 at d = 0 against the log (%.2f at %.1f, %.2f at %.1f, %.2f): %s" % (lg[0], lg[1], lg[2], lg[3], lg[4], "HOLDS" if ok else "DOES NOT HOLD")
        allh = hu & hl & hf
        print("   ROW 719, %s (radius %.2f mm)%s" % (label, rad * 1000, ctl)); print("      " + " | ".join(said))
        print("      the upper lip within the radius at every d of 0.00 to 8.22 mm: %s | the lower lip: %s | past the lips clear at every d: %s (at d of 0.00 to 8.22 mm it reads %.2f to %.2f mm)"
              % ("YES" if hu.all() else "NO", "YES" if hl.all() else "NO", "YES" if hf.all() else "NO", float(clears.min()), float(clears.max())))
        print("      " + over(allh, "this face (all three parts)")); R[(tier, 719)][label] = (first, float(clears[0]), float(clears[822]), bool(hu[0] and hl[0]), allh)
        if label.startswith("rest, no shape"): hall["no shape"] &= allh
        elif label.startswith("rest, FACES.rest"): hall["FACES.rest"] &= allh
        else: hall["no shape"] &= allh; hall["FACES.rest"] &= allh
    for kk_ in ("no shape", "FACES.rest"): print("   ROW 719, the four faces with rest at %s: %s" % (kk_, over(hall[kk_], "the row")))
    R[(tier, 719)]["rows"] = hall
# ---------------------------------------------------------------- the forecast
fall_all = lambda holds: not holds[411:823].any()
r2 = all(fall_all(R[(t_, 585)][0]) for t_ in ("film", "rough")) and abs(R[("film", 585)][1][0] + 1.94) <= 0.01 and R[("film", 585)][1][1] == 11.5 and abs(R[("rough", 585)][1][0] + 2.46) <= 0.01 and R[("rough", 585)][1][1] == 10.0 \
     and all(R[(t_, 585)][2][0].split(": ")[1].split(" (")[0] == R[(t_, 585)][2][3].split(": ")[1].split(" (")[0] for t_ in ("film", "rough"))
r3 = all(fall_all(R[(t_, 596)][0]) for t_ in ("film", "rough")) and all(R[(t_, 596)][2][0] == R[(t_, 596)][2][822] for t_ in ("film", "rough")) and R[("film", 596)][2][0] == 4 and R[("rough", 596)][2][0] == 2
fo = R[("film", 665)][2]; ro = R[("rough", 665)][2]
r4 = all(fall_all(R[(t_, 665)][0]) for t_ in ("film", "rough")) and all(fo["%.1f" % (k_ / 10)] == 0 for k_ in range(5)) and fo["0.5"] > 0 and all(ro["%.1f" % (k_ / 10)] == 0 for k_ in range(3)) and ro["0.3"] > 0
r5 = True
for t_ in ("film", "rough"):
    d7 = R[(t_, 719)]
    for label, val in d7.items():
        if label == "rows": continue
        first, c0, c8, lips0, allh = val; r5 = r5 and c0 < 0 and abs(c0 - c8) < 0.005 and fall_all(allh)
        if label.startswith("rest, FACES.rest"): r5 = r5 and lips0
    r5 = r5 and fall_all(d7["rows"]["no shape"]) and fall_all(d7["rows"]["FACES.rest"])
el = time.time() - t00; pk = resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024; fr = shutil.disk_usage("/").free // (1024 * 1024)
print("######## THE FORECAST (rows4_back_words.txt, not reworded): R1 the controls hold: C1 %s, C2 %s, C3 %s, C4 %s: %s | R2 row 585 falls at every d of both ranges with its numbers of d = 0 (film -1.94 mm at 11.5, rough -2.46 mm at 10.0): %s | R3 row 596 falls at every d of both ranges with its counts of d = 0 (film 2 and 2, rough 2): %s | R4 row 665 falls at every d of both ranges (film open from rise 0.5, rough from 0.3): %s | R5 row 719 falls at every d of both ranges on both files by its part past the lips in every face, that part the same at d = 8.22 mm as at d = 0, and at FACES.rest both lips within the radius: %s | R6 under 60 s, peak under 800 MB, 0 MB of root (%.1f s, %d MB, root %d MB against %d at the start): %s"
      % tuple(["HOLDS" if OK[c_] else "DOES NOT HOLD" for c_ in ("C1", "C2", "C3", "C4")] + ["HELD" if all(OK.values()) else "FELL", "HELD" if r2 else "FELL", "HELD" if r3 else "FELL", "HELD" if r4 else "FELL", "HELD" if r5 else "FELL", el, pk, fr, free, "HELD" if el < 60 and pk < 800 and abs(fr - free) <= 1 else "FELL"]))
signal.alarm(0)
print("######## ended in %.1f s (the alarm stood at 120 s) | the tool's peak of memory (ru_maxrss): %d MB | root free %d MB, /dev/shm %d MB | nothing was written but this print"
      % (time.time() - t00, pk, fr, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
