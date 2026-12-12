"""rows_why.py -- ONE READ BY FILE AND BY SUM (rows_why_words.txt, pushed before this tool existed; the lead's B6902 (2)): for row 719 and then
row 585 of tests/faces.head.vince.test.ts, what enters the row and what holds it red with the stick as it stands (d = 0), on the standing
film and rough files. Nothing is changed and summed again: no lay, radius or shape is tried.
POSES BY THEIR SOURCE: row 719: no shape, and FACES.rest, scowl, sideEye, smile of pipeline/heads/vince/presets.json; row 585: the row's own
shapes (the test's lines 46 to 60, LAUGH_AT_JAW_050, copied here), parts of them as named in each line, and the faces' own laugh (hold +
pulse of LAUGH_MIX_BY_MAN.Vince, copied by hand out of lines 851 to 890 of /tmp/vh/game/src/faces/live.ts as read under B6896 (1); this tool
does not open live.ts). The stick: row540_rest.py's own lay (OWN_POSE.Vince as read at 0743e0b4).
CONTROLS C1, C4 (the kept log), C5, C6 (my table of Dec 10, its numbers typed here from the words file). No make, no draw, no page run,
no test run. It writes nothing but its print. Ends itself at 60 s."""
import sys, os, json, math, hashlib, shutil, time, resource, signal, re
sys.dont_write_bytecode = True
free = shutil.disk_usage("/").free // (1024 * 1024); t00 = time.time()
def stop60(sig, frm):
    print("STOPPED BY THE TOOL'S OWN ALARM AT 60 s (%.1f s). What is printed above is all that was read." % (time.time() - t00)); sys.stdout.flush(); os._exit(9)
signal.signal(signal.SIGALRM, stop60); signal.alarm(60)
print("rows_why.py | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB" % (free, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
if free < 1640: print("NOT RUN: root's free disk reads under 1,640 MB."); sys.exit(3)
import numpy as np
sys.path.insert(0, "/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo")
import mouth_read as M
FILES = [("film", "public/assets/men/vince-head.film.glb"), ("rough", "public/assets/men/vince-head.rough.glb")]
LOG = "/tmp/vh/rest0/rest0.85a2bb58.log"; PRE = "pipeline/heads/vince/presets.json"
OFF = np.array([-0.007636, -0.000299, -0.004902]); TURN = 9.5 * math.pi / 180
LJ050 = {"jawOpen": 0.5, "mouthSmileLeft": 1.0, "mouthSmileRight": 1.0, "mouthLowerDownLeft": 0.5, "mouthLowerDownRight": 0.5, "mouthUpperUpLeft": 0.16, "mouthUpperUpRight": 0.16,
         "cheekSquintLeft": 0.5, "cheekSquintRight": 0.5, "noseSneerLeft": 0.11, "noseSneerRight": 0.11, "eyeSquintLeft": 0.57, "eyeSquintRight": 0.57}
OWN = {"mouthSmileLeft": 1.00, "mouthSmileRight": 1.00, "mouthStretchLeft": 0.45, "mouthStretchRight": 0.45, "eyeSquintLeft": 0.57, "eyeSquintRight": 0.57, "cheekSquintLeft": 0.50, "cheekSquintRight": 0.50,
       "browInnerUp": 0.90, "noseSneerLeft": 0.11, "noseSneerRight": 0.11, "jawOpen": 0.36, "mouthLowerDownLeft": 0.20, "mouthLowerDownRight": 0.20, "mouthUpperUpLeft": 0.14, "mouthUpperUpRight": 0.14}
T5 = {"film": -0.69, "rough": -0.71}; T6 = {"film": (-2.56, 11.0), "rough": (-2.92, 9.0)}        # my table of Dec 10 (not_met_table.print.txt), lines 2 and P2
gb = lambda p: (lambda x: hashlib.sha1(b"blob %d\0" % len(x) + x).hexdigest())(open(p, "rb").read())
pre = json.load(open(PRE)); FACES = dict(pre["faces"]); FACES.update(pre.get("more", {}))
print("######## (0) THE FILES: %s | presets %s blob %s | the kept log %s blob %s" % (" | ".join("%s %s blob %s" % (t_, p_, gb(p_)) for t_, p_ in FILES), PRE, gb(PRE), LOG, gb(LOG)))
L585 = {}; L719 = {}
p585 = re.compile(r"faces: Vince's (film|rough) head, the laugh with jawOpen 0\.50: .*? stands (-?[0-9.]+) mm clear of the lower jaw's skin at ([0-9.]+) mm along")
p719 = re.compile(r"faces: Vince's (film|rough) head, (rest|scowl|sideEye|smile): the toothpick .*?its middle line comes within ([0-9.]+) mm of the upper lip's showing skin \(at ([0-9.]+) mm along\) and ([0-9.]+) mm of the lower lip's \(at ([0-9.]+) mm\); radius ([0-9.]+) mm; past the lips it stays (-?[0-9.]+) mm clear of all skin")
for ln in open(LOG):
    ln = ln.rstrip("\n")
    m_ = p585.search(ln)
    if m_ and m_.group(1) not in L585: L585[m_.group(1)] = (float(m_.group(2)), float(m_.group(3)))
    m_ = p719.search(ln)
    if m_ and (m_.group(1), m_.group(2)) not in L719: L719[(m_.group(1), m_.group(2))] = tuple(float(m_.group(i_)) for i_ in (3, 4, 5, 6, 8))
print("   the kept log's lines read: row 585: %d of 2 | row 719: %d of 8; its rest cell was read with no shape" % (len(L585), len(L719)))
if not (len(L585) == 2 and len(L719) == 8): print("STOP: the log's lines are not read as wanted."); sys.exit(4)
def tri_q(p, A, B, C):
    """the distance from p to each triangle and the nearest point of each"""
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
    """for each place of the list: the nearest it comes to the triangles (the row's own first sieve: the first corner within 30 mm on each axis), which triangle, and that triangle's nearest point"""
    A = P[tris[:, 0]]; B = P[tris[:, 1]]; C = P[tris[:, 2]]; out = np.full(len(along), np.inf); which = np.full(len(along), -1); pts = np.zeros((len(along), 3))
    for k, p in enumerate(along):
        ok = np.nonzero((np.abs(A - p) <= 0.03).all(1))[0]
        if len(ok):
            d, Q = tri_q(p, A[ok], B[ok], C[ok]); i = int(np.argmin(d)); out[k] = float(d[i]); which[k] = int(ok[i]); pts[k] = Q[i]
    return out, which, pts
mm3 = lambda v: "(%.2f, %.2f, %.2f)" % (v[0] * 1000, v[1] * 1000, v[2] * 1000)
OK = {"C1": True, "C4": True, "C5": True, "C6": True}; W = {"w2": True, "w3": True, "w5a": True, "w5b": True, "w6": True}; WIN = {}; n719 = 0
for tier, path in FILES:
    g = M.load(path); h = g["head"]; j = g["json"]; P0 = np.asarray(h["P"], float); T0 = np.asarray(h["T"]).astype(np.int64).reshape(-1, 3); part = np.asarray(h["part"]).astype(int); N = len(P0)
    names = list(h["names"]); DA = [np.asarray(g["acc"](tg["POSITION"])).astype(float) for tg in h["targets"]]; ex = h["node"].get("extras", {}); pn = ex["partNumbers"]; sk = pn["skin"]
    behind = np.zeros(N, bool); behind[np.asarray(ex.get("skinBehindTheLips", []), int)] = True
    step = np.linalg.norm(DA[names.index("jawOpen")], axis=1); most = float(step.max())
    skinT = T0[(part[T0] == sk).all(1)]; low = (step[skinT] >= 0.5 * most).all(1); up_ = (step[skinT] < 0.5 * most).all(1); shows = (~behind[skinT]).all(1)
    lowerJaw = skinT[low]; lowerShowing = skinT[low & shows]; upperShowing = skinT[up_ & shows]
    tp = g["toothpick"]; S0 = np.asarray(tp["P"], float); nd = tp["node"]; rest_at = np.array(nd.get("translation", [0, 0, 0]), float)
    ride = (nd.get("extras") or {}).get("rideM")
    if ride is None: ride = (j["meshes"][nd["mesh"]].get("extras") or {}).get("rideM")
    if ride is None: ride = {}
    def kind(tri):
        s_ = step[tri]; jaw = "of the lower jaw's kind" if (s_ >= 0.5 * most).all() else ("of the upper kind" if (s_ < 0.5 * most).all() else "of neither kind (its corners on both sides of half the jaw's step)")
        nb = int(behind[tri].sum()); return jaw, ("showing" if nb == 0 else "behind the lips (%d of its 3 corners)" % nb)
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
        innerIsLow = abs(inner[0]) <= abs(outer[0]); sfrom = (t - lo) if innerIsLow else (hi - t)
        if not innerIsLow: inner, outer = outer, inner; d = -d
        far = hi - lo; ts = np.arange(0, int(math.floor(far / 0.0005 + 1e-9)) + 1) * 0.0005; along = inner[None] + ts[:, None] * d[None]
        rs = {}
        for s_, o_ in zip(np.round(sfrom, 4), off_): rs[float(s_)] = max(rs.get(float(s_), 0.0), float(o_))
        ring_s = np.array(sorted(rs)); ring_r = np.array([rs[s_] for s_ in sorted(rs)]); own = np.interp(ts, ring_s, ring_r)
        return dict(at=at, inner=inner, outer=outer, dir=d, length=far, radius=radius, along=along, ts=ts, own=own, ring_s=ring_s, ring_r=ring_r)
    st0 = stick({})
    print("######## %s, %s: rows %d, triangles %d | skin triangles %d (the lower jaw's kind %d, of them showing %d; the upper kind showing %d) | the stick: rows %d, %.2f mm long, greatest radius %.2f mm, its ride of %d shapes"
          % (tier, path, N, len(T0), len(skinT), len(lowerJaw), len(lowerShowing), len(upperShowing), len(S0), st0["length"] * 1000, st0["radius"] * 1000, len(ride)))
    print("   THE STICK'S OWN RADIUS, ring by ring of its own rows (mm from the inner end: radius mm; rings 0.1 mm apart or nearer are one): %s" % "; ".join("%.1f: %.2f" % (s_ * 1000, r_ * 1000) for s_, r_ in zip(st0["ring_s"], st0["ring_r"])))
    rd = ", ".join("%s %s" % (nm_, mm3(np.array(ride[nm_][:3], float))) for nm_ in ("jawOpen", "mouthLowerDownLeft", "mouthSmileLeft", "mouthUpperUpLeft") if nm_ in ride)
    print("   THE RIDE as the file carries it, mm a whole weight, for four of the row's shapes: %s" % (rd or "none of the four is in the ride"))
    # ------------------------------------------------------------ row 719
    print("   ---- ROW 719 (what enters: the stick's lay and its greatest radius; the face's shapes; the two lips' showing skin; ALL skin from 4.0 mm past the further of the lips' two places to the outer end)")
    WIN[tier] = []
    for label, face, logname in (("rest, no shape (the log's rest cell)", {}, "rest"), ("rest, FACES.rest", FACES["rest"], None), ("scowl", FACES["scowl"], "scowl"), ("sideEye", FACES["sideEye"], "sideEye"), ("smile", FACES["smile"], "smile")):
        st = stick(face); P = posed(face); rad = st["radius"]; n = len(st["along"]); dU, iU, qU = pernear(st["along"], P, upperShowing); dL, iL, qL = pernear(st["along"], P, lowerShowing); dS, iS, qS = pernear(st["along"], P, skinT)
        um = float(dU.min()); ua = int(np.argmin(dU)); lm = float(dL.min()); la = int(np.argmin(dL)); frm = max(ua, la) + 8; pa = frm + int(np.argmin(dS[frm:])); pm = float(dS[pa]); clear = (pm - rad) * 1000
        tri = skinT[iS[pa]]; jaw, shw = kind(tri); line = st["along"][pa] - qS[pa]; nrm = line / np.linalg.norm(line)
        short = np.nonzero(dS[frm:] < rad)[0]; last = int(short.max()) if len(short) else -1; own_cl = (dS[frm:] - st["own"][frm:]) * 1000; oa = frm + int(np.argmin(own_cl))
        ctl = ""
        if logname:
            lg = L719[(tier, logname)]; ok = abs(um * 1000 - lg[0]) <= 0.01 and abs(ua * 0.5 - lg[1]) < 0.01 and abs(lm * 1000 - lg[2]) <= 0.01 and abs(la * 0.5 - lg[3]) < 0.01 and abs(clear - lg[4]) <= 0.01
            OK["C4"] = OK["C4"] and ok; ctl = " | CONTROL C4 (the log %.2f at %.1f, %.2f at %.1f, %.2f): %s" % (lg[0], lg[1], lg[2], lg[3], lg[4], "HOLDS" if ok else "DOES NOT HOLD")
        elif label.startswith("rest, FACES"):
            ok = abs(clear - T5[tier]) <= 0.01; OK["C5"] = OK["C5"] and ok; ctl = " | CONTROL C5 (my table %.2f): %s" % (T5[tier], "HOLDS" if ok else "DOES NOT HOLD")
        n719 += 1; W["w2"] = W["w2"] and pa == frm and jaw == "of the lower jaw's kind"; W["w3"] = W["w3"] and (last < 0 or last * 0.5 <= 3.0)
        print("   %s: (a) upper lip %.2f mm at %.1f, lower lip %.2f mm at %.1f; the first place read past the lips %.1f mm along; past the lips %.2f mm clear, the nearest at %.1f mm along (%s)%s"
              % (label, um * 1000, ua * 0.5, lm * 1000, la * 0.5, frm * 0.5, clear, pa * 0.5, "the first place read" if pa == frm else "%.1f mm past the first place read" % ((pa - frm) * 0.5), ctl))
        print("      (b) the nearest skin there: triangle of rows %d, %d, %d, %s, %s; its nearest point %s mm, %.2f mm from the middle line; from that point to the line, a unit: %s (x his left, y up, z front); the place on the line %s mm"
              % (tri[0], tri[1], tri[2], jaw, shw, mm3(qS[pa]), pm * 1000, "(%.2f, %.2f, %.2f)" % tuple(nrm), mm3(st["along"][pa])))
        print("      (c) places from the first read to the outer end: %d, of them short of the radius: %d, the last of them %s | (d) the stick's own radius at the nearest place %.2f mm (the row reads %.2f); with the stick's own radius at each place the clearance past the lips reads %.2f mm, the nearest at %.1f mm along (own radius there %.2f mm)"
              % (n - frm, len(short), ("%.1f mm past the first place read (%.1f mm along)" % (last * 0.5, (frm + last) * 0.5)) if last >= 0 else "none", st["own"][pa] * 1000, rad * 1000, float(own_cl.min()), oa * 0.5, st["own"][oa] * 1000))
        lo_r = max(um, lm) * 1000; hi_r = pm * 1000
        print("      (e) a radius that would serve all three parts of this face: from %.2f mm (the further lip) to %.2f mm (the nearest skin past the lips): %s" % (lo_r, hi_r, "there is one" if lo_r <= hi_r else "THERE IS NONE"))
        if not label.startswith("rest, no shape"): WIN[tier].append((label, lo_r, hi_r))
    a_ = max(WIN[tier], key=lambda x_: x_[1]); b_ = min(WIN[tier], key=lambda x_: x_[2])
    print("   ROW 719, %s, ONE RADIUS FOR THE ROW'S FOUR FACES (FACES.rest, scowl, sideEye, smile): at least %.2f mm (%s, its further lip), at most %.2f mm (%s, the skin past the lips): %s" % (tier, a_[1], a_[0], b_[2], b_[0], "there is one" if a_[1] <= b_[2] else "THERE IS NONE"))
    # ------------------------------------------------------------ row 585
    print("   ---- ROW 585 (what enters: the row's own shapes with jawOpen 0.50; the stick's lay WITH ITS RIDE and its greatest radius; the skin of the lower jaw's kind; EVERY place of the middle line from the inner end to the outer)")
    def read585(face, ride_face):
        st = stick(ride_face); P = posed(face); d, ix, q = pernear(st["along"], P, lowerJaw); at = int(np.argmin(d)); return st, P, d, ix, q, at, (float(d[at]) - st["radius"]) * 1000
    st, P, d, ix, q, at, clear = read585(LJ050, LJ050); lg = L585[tier]; ok = abs(clear - lg[0]) <= 0.01 and abs(at * 0.5 - lg[1]) < 0.01; OK["C1"] = OK["C1"] and ok
    tri = lowerJaw[ix[at]]; jaw, shw = kind(tri); line = st["along"][at] - q[at]; nrm = line / np.linalg.norm(line); deep = np.nonzero((d - st["radius"]) * 1000 < -0.3)[0]; own_cl = (d - st["own"]) * 1000; oa = int(np.argmin(own_cl))
    W["w5a"] = W["w5a"] and shw == "showing"; W["w6"] = W["w6"] and st["own"][at] * 1000 < 2.995
    print("   (f) at the row's shapes: %.2f mm clear at %.1f mm along (the middle line %.2f mm from the skin; the bar wants it 2.70 to 3.50 mm off) | CONTROL C1 (the log %.2f at %.1f): %s" % (clear, at * 0.5, float(d[at]) * 1000, lg[0], lg[1], "HOLDS" if ok else "DOES NOT HOLD"))
    print("      the nearest skin: triangle of rows %d, %d, %d, %s; its nearest point %s mm; from that point to the line, a unit: %s; the place on the line %s mm"
          % (tri[0], tri[1], tri[2], shw, mm3(q[at]), "(%.2f, %.2f, %.2f)" % tuple(nrm), mm3(st["along"][at])))
    print("      places of the middle line that read over 0.3 mm in (by the greatest radius): %d of %d, from %s | the stick's own radius at the reading %.2f mm (the row reads %.2f); with the stick's own radius at each place the least clearance reads %.2f mm at %.1f mm along (own radius there %.2f mm): %s the bar's -0.30 to +0.50 mm"
          % (len(deep), len(d), ("%.1f to %.1f mm along" % (deep.min() * 0.5, deep.max() * 0.5)) if len(deep) else "none", st["own"][at] * 1000, st["radius"] * 1000, float(own_cl.min()), oa * 0.5, st["own"][oa] * 1000, "INSIDE" if -0.3 <= float(own_cl.min()) <= 0.5 else "OUTSIDE"))
    part_of = lambda f_: {k_: v_ * f_ for k_, v_ in LJ050.items()}
    G = [("no shape", {}, {}), ("FACES.rest (presets.json)", FACES["rest"], FACES["rest"]), ("the row's shapes times 0.2 (jawOpen 0.10)", part_of(0.2), part_of(0.2)), ("times 0.4 (jawOpen 0.20)", part_of(0.4), part_of(0.4)), ("times 0.6 (jawOpen 0.30)", part_of(0.6), part_of(0.6)),
         ("times 0.8 (jawOpen 0.40)", part_of(0.8), part_of(0.8)), ("jawOpen 0.50 alone", {"jawOpen": 0.5}, {"jawOpen": 0.5}), ("the row's shapes, the stick left at its rest lay (the ride left out)", LJ050, {}),
         ("the row's shapes without jawOpen", {k_: v_ for k_, v_ in LJ050.items() if k_ != "jawOpen"}, {k_: v_ for k_, v_ in LJ050.items() if k_ != "jawOpen"}), ("the faces' own laugh (hold + pulse, jawOpen 0.36)", OWN, OWN)]
    said = []
    for lab, face, rf in G:
        s2, P2, d2, ix2, q2, at2, cl2 = read585(face, rf); jw2, sh2 = kind(lowerJaw[ix2[at2]]); said.append("%s: %.2f mm clear at %.1f mm along (%s)" % (lab, cl2, at2 * 0.5, sh2))
        if lab == "no shape": W["w5b"] = W["w5b"] and abs(cl2 - (-2.91 if tier == "film" else -2.99)) <= 0.01; s0, P0n, at0 = s2, P2, at2
        if lab.startswith("the faces' own laugh"):
            ok6 = abs(cl2 - T6[tier][0]) <= 0.01 and abs(at2 * 0.5 - T6[tier][1]) < 0.01; OK["C6"] = OK["C6"] and ok6; said[-1] += " | CONTROL C6 (my table %.2f at %.1f): %s" % (T6[tier][0], T6[tier][1], "HOLDS" if ok6 else "DOES NOT HOLD")
    print("   (g) the same measure at other poses, each by its source:"); 
    for s_ in said: print("      " + s_)
    mv_stick = st["along"][at] - s0["along"][at]; mv_skin = (P[tri] - P0n[tri]).mean(0)
    print("   (h) from no shape to the row's shapes, at the reading's place (%.1f mm along): the stick's middle line moves %s mm (%.2f mm; along the unit of (f): %.2f mm) | the nearest triangle's three corners move, taken together, %s mm (%.2f mm; along that unit: %.2f mm) | the line gains on the skin along that unit: %.2f mm"
          % (at * 0.5, mm3(mv_stick), float(np.linalg.norm(mv_stick)) * 1000, float(mv_stick @ nrm) * 1000, mm3(mv_skin), float(np.linalg.norm(mv_skin)) * 1000, float(mv_skin @ nrm) * 1000, float((mv_stick - mv_skin) @ nrm) * 1000))
wf = WIN["film"]; wr = WIN["rough"]; f_lo = max(x_[1] for x_ in wf); f_hi = min(x_[2] for x_ in wf); r_lo = max(x_[1] for x_ in wr); r_hi = min(x_[2] for x_ in wr)
w4 = abs(f_lo - 1.28) <= 0.01 and abs(f_hi - 1.70) <= 0.01 and r_lo > r_hi and abs(r_lo - 2.34) <= 0.01 and abs(r_hi - 2.24) <= 0.01
el = time.time() - t00; pk = resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024; fr = shutil.disk_usage("/").free // (1024 * 1024); hf = lambda b_: "HELD" if b_ else "FELL"
print("######## THE FORECAST (rows_why_words.txt, not reworded): W1 the controls: C1 %s, C4 %s, C5 %s, C6 %s: %s | W2 row 719, all %d reads: the nearest skin past the lips at the first place read and of the lower jaw's kind: %s | W3 row 719, all reads: the stretch short of the radius ends within 3.0 mm past the first place read: %s | W4 row 719: on film one radius from 1.28 to 1.70 mm, on rough none (2.34 against 2.24 mm) (read: film %.2f to %.2f, rough %.2f to %.2f): %s | W5 row 585: the nearest skin showing on both files: %s; with no shape film -2.91 and rough -2.99 mm within 0.01: %s | W6 row 585: the stick's own radius at the reading under 3.00 mm on both files: %s | W7 under 30 s, peak under 800 MB, 0 MB of root (%.1f s, %d MB, root %d MB against %d at the start): %s"
      % tuple(["HOLDS" if OK[c_] else "DOES NOT HOLD" for c_ in ("C1", "C4", "C5", "C6")] + [hf(all(OK.values())), n719, hf(W["w2"]), hf(W["w3"]), f_lo, f_hi, r_lo, r_hi, hf(w4), hf(W["w5a"]), hf(W["w5b"]), hf(W["w6"]), el, pk, fr, free, hf(el < 30 and pk < 800 and abs(fr - free) <= 1)]))
signal.alarm(0)
print("######## ended in %.1f s (the alarm stood at 60 s) | the tool's peak of memory (ru_maxrss): %d MB | root free %d MB, /dev/shm %d MB | nothing was written but this print"
      % (time.time() - t00, pk, fr, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
