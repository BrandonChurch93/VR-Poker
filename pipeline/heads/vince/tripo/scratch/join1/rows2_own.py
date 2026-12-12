"""rows2_own.py -- ONE SUM BY FILE (rows2_own_words.txt, pushed before this tool existed; the lead's B6896 (2)): rows 596 and 665 of
tests/faces.head.vince.test.ts read as their text has them, on the standing film and rough files, ON THE FACES' OWN RISE, for a stick whose
outer end is moved in along its middle line by d (0.00 to 8.22 mm by 0.01 mm); the inner end, the lay and both radii stay.
THE POSE BY ITS SOURCE: the faces' own laugh: the hold and the pulse of LAUGH_MIX_BY_MAN.Vince summed a shape (the test's lines 288 to 294),
times k/10. The numbers stand below, copied by hand out of lines 851 to 890 of /tmp/vh/game/src/faces/live.ts (blob 7e97ad2a..., read at
2:12:14 AM under B6896 (1)); this tool does not open live.ts. The stick: row540_rest.py's own lay (OWN_POSE.Vince as read at 0743e0b4);
the seat's eye: row540_rest.py's own.
THE CONTROLS C2 and C3 against the kept log at d = 0 are read FIRST for each file; a row whose control falls on either file prints NOT SUMMED
and no word of holding or falling. No make, no draw, no page run, no test run. It writes nothing but its print. Ends itself at 120 s."""
import sys, os, math, hashlib, shutil, time, resource, signal, re
sys.dont_write_bytecode = True
free = shutil.disk_usage("/").free // (1024 * 1024); t00 = time.time()
def stop120(sig, frm):
    print("STOPPED BY THE TOOL'S OWN ALARM AT 120 s (%.1f s). What is printed above is all that was read." % (time.time() - t00)); sys.stdout.flush(); os._exit(9)
signal.signal(signal.SIGALRM, stop120); signal.alarm(120)
print("rows2_own.py | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB" % (free, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
if free < 1640: print("NOT RUN: root's free disk reads under 1,640 MB."); sys.exit(3)
import numpy as np
sys.path.insert(0, "/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo")
import mouth_read as M
FILES = [("film", "public/assets/men/vince-head.film.glb"), ("rough", "public/assets/men/vince-head.rough.glb")]
LOG = "/tmp/vh/rest0/rest0.85a2bb58.log"
OFF = np.array([-0.007636, -0.000299, -0.004902]); TURN = 9.5 * math.pi / 180
EYE = np.array([-0.033391, -0.098559, 1.145566])
HOLD = {"mouthSmileLeft": 1.00, "mouthSmileRight": 1.00, "mouthStretchLeft": 0.45, "mouthStretchRight": 0.45, "eyeBlinkLeft": 0.0, "eyeBlinkRight": 0.0, "eyeSquintLeft": 0.37, "eyeSquintRight": 0.37,
        "cheekSquintLeft": 0.32, "cheekSquintRight": 0.32, "browOuterUpLeft": 0.0, "browOuterUpRight": 0.0, "browInnerUp": 0.90, "browDownLeft": 0.0, "browDownRight": 0.0, "noseSneerLeft": 0.11, "noseSneerRight": 0.11}
PULSE = {"jawOpen": 0.36, "mouthLowerDownLeft": 0.20, "mouthLowerDownRight": 0.20, "mouthUpperUpLeft": 0.14, "mouthUpperUpRight": 0.14, "eyeBlinkLeft": 0.0, "eyeBlinkRight": 0.0,
         "eyeSquintLeft": 0.20, "eyeSquintRight": 0.20, "cheekSquintLeft": 0.18, "cheekSquintRight": 0.18}
OWN = {}
for part_ in (HOLD, PULSE):
    for nm_, w_ in part_.items(): OWN[nm_] = OWN.get(nm_, 0) + w_
DS = np.arange(0, 823) * 1e-5; RANGES = (("4.11 to 8.22 mm", 411, 822), ("6.20 to 8.22 mm", 620, 822)); SHOW = (0, 411, 620, 822)
gb = lambda p: (lambda x: hashlib.sha1(b"blob %d\0" % len(x) + x).hexdigest())(open(p, "rb").read())
print("######## (0) THE FILES: %s | the kept log %s blob %s" % (" | ".join("%s %s blob %s" % (t_, p_, gb(p_)) for t_, p_ in FILES), LOG, gb(LOG)))
print("   THE FACES' OWN LAUGH as this tool carries it (hold + pulse, %d names, of them %d not 0): %s" % (len(OWN), sum(1 for v_ in OWN.values() if v_), ", ".join("%s %.2f" % (n_, v_) for n_, v_ in OWN.items() if v_)))
# ---------------------------------------------------------------- the kept log's lines (the first of each)
L596 = {}; L665 = {}
p596 = re.compile(r"faces: Vince's (film|rough) head, the faces' own laugh's rise by tenths .*?how many of those places show from the seat or the front: (.*)$")
p665 = re.compile(r"faces: Vince's (film|rough) head, the toothpick \(.*?places of its inner end open to the seat's eye: (.*)$")
side = re.compile(r"(upper|lower) (\d+)(?: at ([0-9., ]+) mm from its inner end)? of which (\d+) show")
for ln in open(LOG):
    ln = ln.rstrip("\n")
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
print("   the kept log's lines read: row 596: %d of 2 (tenths %s) | row 665: %d of 2 (tenths %s)" % (len(L596), ", ".join(str(len(v_)) for v_ in L596.values()), len(L665), ", ".join(str(len(v_)) for v_ in L665.values())))
if not (len(L596) == 2 and len(L665) == 2 and all(len(v_) == 11 for v_ in L596.values()) and all(len(v_) == 11 for v_ in L665.values())):
    print("STOP: the log's lines are not read as wanted."); sys.exit(4)
def rays(o, d, P, tris):
    """the test's rayMeets and throughARow: which triangles the line from o along d passes through, and how far along (in lengths of d)"""
    A = P[tris[:, 0]]; e1 = P[tris[:, 1]] - A; e2 = P[tris[:, 2]] - A; h = np.cross(d[None], e2); det = (e1 * h).sum(1)
    with np.errstate(divide="ignore", invalid="ignore"):
        s = o[None] - A; u = (s * h).sum(1) / det; q = np.cross(s, e1); v = (q @ d) / det; t = (e2 * q).sum(1) / det
        hit = (np.abs(det) >= 1e-18) & (u >= 0) & (u <= 1) & (v >= 0) & (u + v <= 1)
    return hit, t
unit = lambda x: x / np.linalg.norm(x)
def over(holds, tag):
    out = []
    for name, a, b in RANGES:
        h = holds[a:b + 1]
        if h.all(): out.append("over %s: HOLDS at every d" % name)
        else:
            first = a + int(np.argmin(h)); out.append("over %s: FALLS; first at d = %.2f mm%s; d of the range at which it holds: %d of %d" % (name, DS[first] * 1000, " (the range's start)" if first == a else "", int(h.sum()), len(h)))
    return "%s: at d = 0.00 mm it %s | %s" % (tag, "holds" if holds[0] else "falls", " | ".join(out))
C2 = {}; C3 = {}; KEEP = {}
for tier, path in FILES:
    g = M.load(path); h = g["head"]; j = g["json"]; P0 = np.asarray(h["P"], float); T0 = np.asarray(h["T"]).astype(np.int64).reshape(-1, 3); part = np.asarray(h["part"]).astype(int); N = len(P0)
    names = list(h["names"]); DA = [np.asarray(g["acc"](tg["POSITION"])).astype(float) for tg in h["targets"]]; ex = h["node"].get("extras", {}); pn = ex["partNumbers"]; sk = pn["skin"]
    skinT = T0[(part[T0] == sk).all(1)]; upperTeeth = T0[(part[T0] == pn["teeth_upper"]).all(1)]; lowerTeeth = T0[(part[T0] == pn["teeth_lower"]).all(1)]
    tp = g["toothpick"]; S0 = np.asarray(tp["P"], float); nd = tp["node"]; rest_at = np.array(nd.get("translation", [0, 0, 0]), float)
    ride = (nd.get("extras") or {}).get("rideM")
    if ride is None: ride = (j["meshes"][nd["mesh"]].get("extras") or {}).get("rideM")
    if ride is None: ride = {}
    lost = [n_ for n_, v_ in OWN.items() if v_ and n_ not in names]
    print("######## %s, %s: rows %d, triangles %d | skin triangles %d | upper teeth %d, lower teeth %d triangles | the stick: rows %d, its ride of %d shapes | names of the laugh that the file does not carry: %s"
          % (tier, path, N, len(T0), len(skinT), len(upperTeeth), len(lowerTeeth), len(S0), len(ride), ", ".join(lost) or "none"))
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
        return dict(inner=inner, outer=outer, dir=d, length=hi - lo, radius=radius, innerRadius=innerRadius)
    c2 = True; c3 = True; cross = []; opens = {}; said596 = []; said665 = []; why2 = []; why3 = []
    for k in range(11):
        key = "%.1f" % (k / 10); face = {n_: float(w_) * k / 10 for n_, w_ in OWN.items()}; st = stick(face); P = posed(face); e = st["outer"] - st["inner"]; Lmm = st["length"] * 1000
        def showsAt(a_):
            o = st["inner"] + a_ * e
            for towards in (unit(EYE - o), np.array([0.0, 0.0, 1.0])):
                hit, t = rays(o, towards, P, skinT)
                if not (hit & (t > 1e-6)).any(): return True
            return False
        got = {}
        for nm_, tris in (("upper", upperTeeth), ("lower", lowerTeeth)):
            hit, t = rays(st["inner"], e, P, tris); al = np.sort(t[hit & (t > 0) & (t < 1)]); got[nm_] = [(float(a_) * Lmm, showsAt(float(a_))) for a_ in al]
        cross.append((key, got, Lmm)); lgk = L596[tier][key]
        for nm_ in ("upper", "lower"):
            mine = got[nm_]; lc, lmm, lsh = lgk[nm_]
            same = len(mine) == lc and sum(1 for x_ in mine if x_[1]) == lsh and all(abs(mine[i_][0] - lmm[i_]) <= 0.06 for i_ in range(min(len(mine), len(lmm))))
            if not same: why2.append("%s %s" % (key, nm_))
            c2 = c2 and same
        said596.append("%s: upper %d%s of which %d show, lower %d%s of which %d show" % (key, len(got["upper"]), (" at " + ", ".join("%.1f" % x_[0] for x_ in got["upper"]) + " mm") if got["upper"] else "", sum(1 for x_ in got["upper"] if x_[1]),
                                                                                         len(got["lower"]), (" at " + ", ".join("%.1f" % x_[0] for x_ in got["lower"]) + " mm") if got["lower"] else "", sum(1 for x_ in got["lower"] if x_[1])))
        d = st["dir"]; size = math.hypot(d[2], d[0]); u = np.array([-d[2] / size, 0.0, d[0] / size]); v = np.cross(d, u); places = [st["inner"]]
        for a_ in range(12): places.append(st["inner"] + math.cos(a_ * math.pi / 6) * st["innerRadius"] * u + math.sin(a_ * math.pi / 6) * st["innerRadius"] * v)
        cnt = 0
        for o in places:
            hit, t = rays(o, unit(EYE - o), P, T0)
            if not (hit & (t > 1e-6)).any(): cnt += 1
        opens[key] = cnt; lo_ = L665[tier][key]; apart = float(np.abs(st["inner"] * 1000 - lo_[1]).max()); same = cnt == lo_[0] and apart <= 0.01
        if not same: why3.append(key)
        c3 = c3 and same
        said665.append("%s: %d of 13 (the log %d; the end (%.2f, %.2f, %.2f) mm, %.3f mm at the most from the log's on an axis)" % (key, cnt, lo_[0], st["inner"][0] * 1000, st["inner"][1] * 1000, st["inner"][2] * 1000, apart))
    C2[tier] = c2; C3[tier] = c3; holds = np.zeros(len(DS), bool); shown_at = {}
    for i, d_ in enumerate(DS):
        tot = 0
        for key, got, Lmm in cross:
            for nm_ in ("upper", "lower"): tot += sum(1 for x_ in got[nm_] if x_[1] and x_[0] < Lmm - d_ * 1000)
        holds[i] = tot == 0
        if i in SHOW: shown_at[i] = tot
    far_ = max([x_[0] for key, got, Lmm in cross for nm_ in ("upper", "lower") for x_ in got[nm_]] or [float("nan")])
    print("   ROW 596 (the faces' own rise; the stick %.2f mm long at rise 1.0): CONTROL C2 at d = 0, the 11 tenths against the log's line (counts, each distance within 0.06 mm, counts that show): %s" % (Lmm, "HOLDS" if c2 else "DOES NOT HOLD (at %s)" % ", ".join(why2)))
    print("      this tool at d = 0: " + "; ".join(said596))
    print("   ROW 665 (the faces' own rise; the inner end's radius %.2f mm; d does not enter the row): CONTROL C3, the 11 tenths against the log's line (the count of open places, the end's place within 0.01 mm an axis): %s" % (st["innerRadius"] * 1000, "HOLDS" if c3 else "DOES NOT HOLD (at %s)" % ", ".join(why3)))
    print("      this tool: " + "; ".join(said665))
    KEEP[tier] = (holds, shown_at, far_, dict(opens))
ok2 = all(C2.values()); ok3 = all(C3.values())
print("######## THE ROWS, said after both files' controls were read: C2 film %s, rough %s | C3 film %s, rough %s" % tuple("HOLDS" if x_ else "DOES NOT HOLD" for x_ in (C2["film"], C2["rough"], C3["film"], C3["rough"])))
for tier, path in FILES:
    holds, shown_at, far_, opens = KEEP[tier]
    if ok2:
        print("   ROW 596, %s: crossings that show, summed over the 11 tenths: %s | the crossing furthest from the inner end lies %.1f mm from it" % (tier, " | ".join("d %.2f mm: %d" % (DS[i] * 1000, shown_at[i]) for i in SHOW), far_))
        print("      " + over(holds, "the row (no crossing that shows)"))
    else: print("   ROW 596, %s: NOT SUMMED (the control C2 fell)" % tier)
    if ok3:
        print("   ROW 665, %s: open places of the 13 at the 11 tenths: %s" % (tier, ", ".join("%s: %d" % (k_, v_) for k_, v_ in opens.items())))
        print("      " + over(np.full(len(DS), all(v_ == 0 for v_ in opens.values())), "the row (no place of the inner end open to the seat; d does not enter)"))
    else: print("   ROW 665, %s: NOT SUMMED (the control C3 fell)" % tier)
# ---------------------------------------------------------------- the forecast
fall_all = lambda holds: not holds[411:823].any()
if ok2:
    fs = KEEP["film"][1]; rs = KEEP["rough"][1]; q2 = "HELD" if (fall_all(KEEP["film"][0]) and fall_all(KEEP["rough"][0]) and fs[0] == 4 and fs[822] == 4 and rs[0] == 2 and rs[822] == 2) else "FELL"
else: q2 = "NOT COUNTED (row 596 NOT SUMMED)"
if ok3:
    fo = KEEP["film"][3]; ro = KEEP["rough"][3]; wantf = [0, 0, 0, 0, 0, 3, 6, 9, 13, 13, 13]; wantr = [0, 0, 0, 5, 9, 13, 13, 13, 13, 13, 13]
    q3 = "HELD" if ([fo["%.1f" % (k_ / 10)] for k_ in range(11)] == wantf and [ro["%.1f" % (k_ / 10)] for k_ in range(11)] == wantr) else "FELL"
else: q3 = "NOT COUNTED (row 665 NOT SUMMED)"
el = time.time() - t00; pk = resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024; fr = shutil.disk_usage("/").free // (1024 * 1024)
print("######## THE FORECAST (rows2_own_words.txt, not reworded): Q1 C2 and C3 hold on film and rough: %s | Q2 row 596 falls at every d of both ranges, the crossings that show film 2 and 2, rough 2, the same count at d = 8.22 mm as at d = 0: %s | Q3 row 665 falls at every d of both ranges with the counts written (film 0 to rise 0.4, then 3, 6, 9, 13, 13, 13; rough 0 to rise 0.2, then 5, 9, then 13): %s | Q4 under 60 s, peak under 800 MB, 0 MB of root (%.1f s, %d MB, root %d MB against %d at the start): %s"
      % ("HELD" if (ok2 and ok3) else "FELL", q2, q3, el, pk, fr, free, "HELD" if el < 60 and pk < 800 and abs(fr - free) <= 1 else "FELL"))
signal.alarm(0)
print("######## ended in %.1f s (the alarm stood at 120 s) | the tool's peak of memory (ru_maxrss): %d MB | root free %d MB, /dev/shm %d MB | nothing was written but this print"
      % (time.time() - t00, pk, fr, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
