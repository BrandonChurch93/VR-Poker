# gt11_row540.py -- row540_rest.py (f038a4c3) line for line, save: the two files are THE MADE PAIR of gt11_make.py (B7378 (4), (5)), the name in the first print, the words before the old forecast line, and the lines added at the end. By file: no draw, no page start, no test run. It writes nothing but its print.
"""row540_rest.py -- ONE SUM BY FILE (row540_rest_words.txt, pushed before this tool existed; the lead's B6878 (1)): row 540 of
tests/faces.head.vince.test.ts read as its text has it, on the standing film and rough files: controls against the kept log's own numbers
(the rest cell with no shape, the scowl, the sideEye), then the rest cell at the shapes of the page's rest still and at FACES.rest, then
the drawing back of the stick's outer end that leaves every cell's length outside within the row's limit. No make, no draw, no page run,
no test run. It writes nothing but its print. Ends itself at 120 s."""
import sys, os, json, math, hashlib, shutil, time, resource, signal, re
sys.dont_write_bytecode = True
free = shutil.disk_usage("/").free // (1024 * 1024); t00 = time.time()
def stop120(sig, frm):
    print("STOPPED BY THE TOOL'S OWN ALARM AT 120 s (%.1f s). What is printed above is all that was read." % (time.time() - t00)); sys.stdout.flush(); os._exit(9)
signal.signal(signal.SIGALRM, stop120); signal.alarm(120)
print("gt11_row540.py (row540_rest.py on THE MADE PAIR) | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB" % (free, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
if free < 1640: print("NOT RUN: root's free disk reads under 1,640 MB."); sys.exit(3)
import numpy as np
sys.path.insert(0, "/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo")
import mouth_read as M
FILES = [("film", "/dev/shm/join1/gt11/vince-head.film.glb"), ("rough", "/dev/shm/join1/gt11/vince-head.rough.glb")]
REST = "/tmp/vh/joinrest/L_C_film/restb.film.json"; LAUGH = "/tmp/vh/pw/laugh.film.json"; LOG = "/tmp/vh/rest0/rest0.85a2bb58.log"; PRE = "pipeline/heads/vince/presets.json"
OFF = np.array([-0.007636, -0.000299, -0.004902]); TURN = 9.5 * math.pi / 180           # OWN_POSE.Vince as read at 0743e0b4 (names.ts blob c630f8ff)
EYE = np.array([-0.033391, -0.098559, 1.145566]); EUP = np.array([-0.003477, 0.999942, 0.010196])   # seatEyeInHead of the log's export, one for all four cells
F2 = {"laugh": 56.4 / 185, "rest": 66 / 159, "scowl": 63.2 / 135, "sideEye": 70 / 162.5}; GIVE = 0.06
gb = lambda p: (lambda x: hashlib.sha1(b"blob %d\0" % len(x) + x).hexdigest())(open(p, "rb").read())
pre = json.load(open(PRE)); FACES = dict(pre["faces"]); FACES.update(pre.get("more", {})); rj = json.load(open(REST)); lj = json.load(open(LAUGH))
print("######## (0) THE FILES: %s | presets %s blob %s | the rest still %s blob %s | the laugh's pose %s blob %s | the kept log %s blob %s"
      % (" | ".join("%s %s blob %s" % (t_, p_, gb(p_)) for t_, p_ in FILES), PRE, gb(PRE), REST, gb(REST), LAUGH, gb(LAUGH), LOG, gb(LOG)))
pat = re.compile(r"faces: Vince's (film|rough) head, (\w+): the seat's eye .*?the mouth ([0-9.]+) mm wide as the seat sees it; the toothpick's thickness ([0-9.]+) of it \(F2 [0-9.]+\), its length outside the lips ([0-9.]+) \(F2 [0-9.]+\), its slope ([0-9.]+) degrees")
LOGC = {}
for ln in open(LOG):
    m_ = pat.search(ln)
    if m_ and (m_.group(1), m_.group(2)) not in LOGC: LOGC[(m_.group(1), m_.group(2))] = tuple(float(m_.group(i_)) for i_ in (3, 4, 5, 6))
print("   the kept log's cells read: %d (8 expected); its rest cell was read with no shape (zz_rest0.diff.txt)" % len(LOGC))
if len(LOGC) != 8: print("STOP: the log's eight cells are not read as eight."); sys.exit(4)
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
def nearest(along, P, tris):
    A = P[tris[:, 0]]; B = P[tris[:, 1]]; C = P[tris[:, 2]]; m = float("inf"); at = -1
    for k, p in enumerate(along):
        ok = (np.abs(A - p) <= 0.03).all(1)
        if not ok.any(): continue
        d = float(tri_dist(p, A[ok], B[ok], C[ok]).min())
        if d < m: m = d; at = k
    return m, at
def picture(aim):
    fw = aim - EYE; depth0 = np.linalg.norm(fw); fw = fw / depth0; ac = np.cross(fw, EUP); ac = ac / np.linalg.norm(ac); up = np.cross(ac, fw); depth = float((aim - EYE) @ fw)
    seen = lambda p: np.array([((p - EYE) @ ac) * depth / ((p - EYE) @ fw), ((p - EYE) @ up) * depth / ((p - EYE) @ fw)]); share = lambda p: depth / float((p - EYE) @ fw)
    return seen, share, math.degrees(math.acos(min(1.0, max(-1.0, -fw[2]))))
RES = {}; okF1 = True; LAY = None
for tier, path in FILES:
    g = M.load(path); h = g["head"]; j = g["json"]; P0 = np.asarray(h["P"], float); T0 = np.asarray(h["T"]).astype(np.int64).reshape(-1, 3); part = np.asarray(h["part"]).astype(int); N = len(P0)
    names = list(h["names"]); DA = [np.asarray(g["acc"](tg["POSITION"])).astype(float) for tg in h["targets"]]; ex = h["node"].get("extras", {}); sk = ex["partNumbers"]["skin"]
    behind = np.zeros(N, bool); behind[np.asarray(ex.get("skinBehindTheLips", []), int)] = True
    step = np.linalg.norm(DA[names.index("jawOpen")], axis=1); most = float(step.max())
    skinT = T0[(part[T0] == sk).all(1)]; low = (step[skinT] >= 0.5 * most).all(1); up_ = (step[skinT] < 0.5 * most).all(1); shows = (~behind[skinT]).all(1)
    lowerShowing = skinT[low & shows]; upperShowing = skinT[up_ & shows]; onrim = np.zeros(N, bool); rr = skinT[behind[skinT].any(1)].ravel(); onrim[rr[~behind[rr]]] = True; rim = np.nonzero(onrim)[0]
    tp = g["toothpick"]; S0 = np.asarray(tp["P"], float); nd = tp["node"]; rest_at = np.array(nd.get("translation", [0, 0, 0]), float)
    ride = (nd.get("extras") or {}).get("rideM"); where = "the node's extras"
    if ride is None: ride = (j["meshes"][nd["mesh"]].get("extras") or {}).get("rideM"); where = "the mesh's extras"
    if ride is None: ride = {}; where = "NOWHERE (no ride is laid)"
    odd = [k_ for k_ in ("rotation", "scale", "matrix") if k_ in nd]
    print("######## %s, %s: rows %d, triangles %d | skin triangles %d, of them the lower lip's showing %d, the upper lip's showing %d | the rim %d rows | the stick: rows %d, node at (%.3f, %.3f, %.3f) mm, its ride found in %s (%d shapes), its mesh carries shapes of its own: %s, its node carries %s"
          % (tier, path, N, len(T0), len(skinT), len(lowerShowing), len(upperShowing), len(rim), len(S0), rest_at[0] * 1000, rest_at[1] * 1000, rest_at[2] * 1000, where, len(ride), "YES (NOT READ BY THIS TOOL)" if "targets" in tp else "NO", ", ".join(odd) or "no turn, scale or matrix"))
    def stick(face):
        at = rest_at.copy()
        for nm_, mv in ride.items():
            w = float(face.get(nm_, 0) or 0)
            if w: at += w * np.array(mv[:3], float)
        c = math.cos(TURN); s = math.sin(TURN); Q = S0.copy(); Q[:, 0] = c * S0[:, 0] - s * S0[:, 1]; Q[:, 1] = s * S0[:, 0] + c * S0[:, 1]; at = at + OFF; Q = Q + at
        mid = Q.mean(0); V = Q - mid; d = np.array([0.6, -0.3, 0.7])
        for it in range(20):
            nx = ((V @ d)[:, None] * V).sum(0); d = nx / np.linalg.norm(nx)
        t = V @ d; lo = float(t.min()); hi = float(t.max()); radius = float(np.linalg.norm(V - t[:, None] * d, axis=1).max()); inner = mid + lo * d; outer = mid + hi * d
        if not (abs(inner[0]) <= abs(outer[0])): inner, outer = outer, inner; d = -d
        far = hi - lo; along = inner[None] + np.arange(0, int(math.floor(far / 0.0005 + 1e-9)) + 1)[:, None] * 0.0005 * d[None]
        return dict(at=at, inner=inner, outer=outer, dir=d, length=far, radius=radius, along=along)
    def cell(name, face, f2name):
        D = np.zeros((N, 3)); miss = []
        for k_, v in face.items():
            if not v: continue
            if k_ in names: D += float(v) * DA[names.index(k_)]
            else: miss.append(k_)
        P = P0 + D; st = stick(face); Lr = int(rim[np.argmax(P[rim, 0])]); Rr = int(rim[np.argmin(P[rim, 0])]); seen, share, off = picture((P[Lr] + P[Rr]) / 2)
        width = float(np.linalg.norm(seen(P[Lr]) - seen(P[Rr]))); um, ua = nearest(st["along"], P, upperShowing); lm, la = nearest(st["along"], P, lowerShowing)
        fi = la if f2name == "laugh" else max(ua, la); frm = st["along"][fi]; a = seen(frm); b = seen(st["outer"]); half = (frm + st["outer"]) / 2
        thick = 2 * st["radius"] * share(half) / width; outside = float(np.linalg.norm(b - a)) / width; slope = math.degrees(math.atan2(-(b[1] - a[1]), b[0] - a[0]))
        ds = np.arange(0, 3001) * 1e-5; outs = np.array([float(np.linalg.norm(seen(st["outer"] - d_ * st["dir"]) - a)) / width for d_ in ds]); f2 = F2[f2name]
        inn = (outs <= f2 + GIVE + 1e-12) & (outs >= f2 - GIVE - 1e-12); least = float(ds[inn][0]) * 1000 if inn.any() else float("nan"); most_ = float(ds[inn][-1]) * 1000 if inn.any() else float("nan")
        return dict(name=name, width=width * 1000, thick=thick, outside=outside, slope=slope, off=off, least=least, most=most_, f2=f2, at=st["at"], length=st["length"] * 1000, radius=st["radius"] * 1000, fromMm=fi * 0.5, upper=(um * 1000, ua * 0.5), lower=(lm * 1000, la * 0.5), miss=miss, L=Lr, R=Rr, capped=bool(inn.any() and inn[-1]))
    CELLS = [("rest, no shape (the log's rest cell)", {}, "rest", "rest"), ("scowl (presets.json)", FACES["scowl"], "scowl", "scowl"), ("sideEye (presets.json)", FACES["sideEye"], "sideEye", "sideEye"),
             ("laugh, the shapes of tick 60 (laugh.film.json; the log's is the faces' own laugh)", dict(lj["shapes"]), "laugh", "laugh"),
             ("rest, THE PAGE'S REST STILL (restb.film.json)", dict(rj["shapes"]), "rest", None), ("rest, FACES.rest (presets.json; the row's own face in the tree)", FACES["rest"], "rest", None)]
    for name, face, f2name, logname in CELLS:
        r = cell(name, face, f2name); RES[(tier, name)] = r; say = ""
        if logname:
            lw, lt, lo_, ls = LOGC[(tier, logname)]; dw = r["width"] - lw; dt = r["thick"] - lt; do = r["outside"] - lo_; dsl = r["slope"] - ls; ok = abs(dw) <= 0.05 and abs(do) <= 0.002 and abs(dt) <= 0.001 and abs(dsl) <= 0.15
            say = " | THE LOG: %.2f mm, %.3f, %.3f, %.1f degrees; this tool less the log: %+.2f mm, %+.4f, %+.4f, %+.2f degrees: %s" % (lw, lt, lo_, ls, dw, dt, do, dsl, ("no control (another laugh)" if logname == "laugh" else ("WITHIN" if ok else "NOT WITHIN")))
            if logname != "laugh" and not ok: okF1 = False
        print("   %s: the mouth %.2f mm wide between rows %d and %d as the seat sees it (%.1f degrees off the front) | thickness %.4f | LENGTH OUTSIDE THE LIPS %.4f (F2 %.3f; the limit %.3f to %.3f: %s) | slope %.2f degrees | the stick %.2f mm long, radius %.2f mm, laid at (%.3f, %.3f, %.3f) mm; read from %.1f mm along (upper lip %.2f mm at %.1f, lower lip %.2f mm at %.1f) | DRAWING BACK that leaves it within the limit: the least %.2f mm, the greatest %.2f mm%s%s%s"
              % (name, r["width"], r["L"], r["R"], r["off"], r["thick"], r["outside"], r["f2"], r["f2"] - GIVE, r["f2"] + GIVE, "INSIDE" if abs(r["outside"] - r["f2"]) <= GIVE else "OUTSIDE by %.3f" % (abs(r["outside"] - r["f2"]) - GIVE), r["slope"], r["length"], r["radius"],
                 r["at"][0] * 1000, r["at"][1] * 1000, r["at"][2] * 1000, r["fromMm"], r["upper"][0], r["upper"][1], r["lower"][0], r["lower"][1], r["least"], r["most"], " (THE SCAN ENDS AT 30.00 mm: the greatest is cut there)" if r["capped"] else "",
                 (" | SHAPES NOT ON THIS FILE: %s" % ", ".join(r["miss"])) if r["miss"] else "", say))
    if tier == "film":
        pl = np.array(rj["toothpick"]["local"], float); mine = RES[(tier, CELLS[4][0])]["at"]; LAY = float(np.linalg.norm(mine - pl[12:15])) * 1000
        print("   THE PAGE'S OWN LAY of the stick at the rest still (restb.film.json, toothpick.local): at (%.3f, %.3f, %.3f) mm, turned %.2f degrees about z | this tool's lay with those shapes: (%.3f, %.3f, %.3f) mm, turned 9.50 | apart %.4f mm"
              % (pl[12] * 1000, pl[13] * 1000, pl[14] * 1000, math.degrees(math.atan2(pl[1], pl[0])), mine[0] * 1000, mine[1] * 1000, mine[2] * 1000, LAY))
# ---------------------------------------------------------------- the window, three ways
def window(restname):
    cells = [(t_, n_) for t_ in ("film", "rough") for n_ in (CN[1], CN[2], CN[3], restname)]; lo = max(cells, key=lambda q_: RES[q_]["least"]); hi = min(cells, key=lambda q_: RES[q_]["most"])
    return RES[lo]["least"], lo, RES[hi]["most"], hi, any(math.isnan(RES[q_]["least"]) for q_ in cells)
CN = ["rest, no shape (the log's rest cell)", "scowl (presets.json)", "sideEye (presets.json)", "laugh, the shapes of tick 60 (laugh.film.json; the log's is the faces' own laugh)", "rest, THE PAGE'S REST STILL (restb.film.json)", "rest, FACES.rest (presets.json; the row's own face in the tree)"]
print("######## THE WINDOW for all eight cells (laugh by tick 60's shapes, scowl, sideEye, and the rest cell as named), mm of drawing back along the stick:")
WIN = {}
for tagw, rn in (("(i) rest with no shape, as the log", CN[0]), ("(ii) rest at THE PAGE'S REST STILL", CN[4]), ("(iii) rest at FACES.rest", CN[5])):
    lo, loc, hi, hic, bad = window(rn); WIN[tagw] = (lo, hi, loc, hic, bad)
    print("   %s: THE LEAST %.2f mm (set by %s %s) | THE GREATEST %.2f mm (set by %s %s) | a length that serves all eight exists: %s%s"
          % (tagw, lo, loc[0], loc[1].split(" (")[0], hi, hic[0], hic[1].split(" (")[0], "YES" if (not bad and lo <= hi) else "NO", " | A CELL HAS NO DRAWING BACK UNDER 30 mm THAT SERVES IT" if bad else ""))
w1 = WIN["(i) rest with no shape, as the log"]; w2 = WIN["(ii) rest at THE PAGE'S REST STILL"]; pf = RES[("film", CN[4])]; pr_ = RES[("rough", CN[4])]
F3 = abs(w1[0] - 7.00) <= 0.05 and abs(w1[1] - 9.28) <= 0.05
F4 = 95.5 <= pf["width"] <= 97.5 and 91.0 <= pr_["width"] <= 93.0 and 0.46 <= pf["outside"] <= 0.51 and 0.50 <= pr_["outside"] <= 0.55 and pr_["outside"] > 0.475
F5 = w2[2][0] == "rough" and w2[2][1] == CN[4] and 4.00 <= w2[0] <= 7.00 and abs(w2[1] - 9.28) <= 0.05 and w2[3] == ("film", CN[1]) and w2[0] <= w2[1]
print("######## ROW540_REST.PY S OWN OLD LINES, written for the placed pair and NOT JUDGED on the made pair (the controls against the log and F3 to F5 are of the placed stick): F1 the six controls within their limits: %s | F2 the tool's lay within 0.01 mm of the page's own (%.4f mm): %s | F3 with no shape the window reads 7.00 to 9.28 mm, each end within 0.05 (%.2f to %.2f): %s | F4 the page's rest still's widths and lengths outside in the ranges written, rough outside the limit: %s | F5 at the page's rest still the low end set by rough rest between 4.00 and 7.00 mm, the high end 9.28 mm by film scowl, a window exists (%.2f to %.2f): %s"
      % ("HELD" if okF1 else "FELL", LAY, "HELD" if LAY <= 0.01 else "FELL", w1[0], w1[1], "HELD" if F3 else "FELL", "HELD" if F4 else "FELL", w2[0], w2[1], "HELD" if F5 else "FELL"))
signal.alarm(0)
print("######## ended in %.1f s (the alarm stood at 120 s) | the tool's peak of memory (ru_maxrss): %d MB | root free %d MB, /dev/shm %d MB | nothing was written but this print"
      % (time.time() - t00, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024, shutil.disk_usage("/").free // (1024 * 1024), shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
print("######## THE MADE PAIR, THE LENGTH OUTSIDE THE LIPS (the share, the mouth's width, their product across the picture; px by my table's 0.465 px a mm on film and 0.470 on rough), and the row's limit of 0.06 about F2's share:")
for t_ in ("film", "rough"):
    for n_ in CN:
        r_ = RES[(t_, n_)]; mm_ = r_["outside"] * r_["width"]
        print("   %s | %s | %.4f of %.2f mm = %.2f mm = %.2f px | F2 %.3f, the limit %.3f to %.3f: %s (from the nearer end of the limit %.4f)" % (t_, n_, r_["outside"], r_["width"], mm_, mm_ * (0.465 if t_ == "film" else 0.470), r_["f2"], r_["f2"] - GIVE, r_["f2"] + GIVE,
              "INSIDE" if abs(r_["outside"] - r_["f2"]) <= GIVE else "OUTSIDE", GIVE - abs(r_["outside"] - r_["f2"])))
