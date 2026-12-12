# eye2_sum.py -- the read of the lead's B7065 (2); eye2_words.txt (pushed before this file was written). My sums of row 665 of
# tests/faces.head.vince.test.ts on the two rough files, four times in each cell: the circle's radius as the row takes it from the file
# and 1.05 mm, each with the row's eye and with the page's eye (mostm_table.print.txt). Lines 6 to 60 of ring105_sum.py stand here as
# they are but its own name, its four lines WANT, G3, PAGE and the one EYE; the count takes the eye as a word. No draw, no make, no
# file written; it prints. No line of this print is cut.
# use: bash /dev/shm/fold2_sheet/fold2_capped.sh /dev/shm/join1/eye2_sum.py        (cwd = the clone)
import sys, os, math, time, shutil, signal, hashlib
sys.dont_write_bytecode = True
BOUND = 60; free = shutil.disk_usage("/").free // (1024 * 1024); t00 = time.time()
def stopb(sig, frm):
    print("STOPPED BY THE TOOL'S OWN ALARM AT ITS BOUND OF %d s (%.1f s). What is printed above is all that was read." % (BOUND, time.time() - t00)); sys.stdout.flush(); os._exit(9)
signal.signal(signal.SIGALRM, stopb); signal.alarm(BOUND)
print("eye2_sum.py | the bound %d s | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB" % (BOUND, free, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
if free < 1640: print("NOT RUN: root's free disk reads under 1,640 MB."); sys.exit(3)
import numpy as np
sys.path.insert(0, "/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo")
import mouth_read as M
FILES = [("placed", "public/assets/men/vince-head.rough.glb"), ("scratch", "/dev/shm/join1/most/vince-head.rough.most.glb")]
OFF = np.array([-0.007636, -0.000299, -0.004902]); TURN = 9.5 * math.pi / 180
EYES = {"row": np.array([-0.033391, -0.098559, 1.145566]), "page": np.array([-0.042103, -0.068287, 1.124147])}   # names.ts l.153; mostm_table.print.txt
OWN = {"mouthSmileLeft": 1.00, "mouthSmileRight": 1.00, "mouthStretchLeft": 0.45, "mouthStretchRight": 0.45, "eyeSquintLeft": 0.57, "eyeSquintRight": 0.57, "cheekSquintLeft": 0.50, "cheekSquintRight": 0.50,
       "browInnerUp": 0.90, "noseSneerLeft": 0.11, "noseSneerRight": 0.11, "jawOpen": 0.36, "mouthLowerDownLeft": 0.20, "mouthLowerDownRight": 0.20, "mouthUpperUpLeft": 0.14, "mouthUpperUpRight": 0.14}
RING = 0.00105
sha = lambda p: hashlib.sha256(open(p, "rb").read()).hexdigest()
def rays(o, d, P, tris):
    A = P[tris[:, 0]]; e1 = P[tris[:, 1]] - A; e2 = P[tris[:, 2]] - A; h = np.cross(d[None], e2); det = (e1 * h).sum(1)
    with np.errstate(divide="ignore", invalid="ignore"):
        s = o[None] - A; u = (s * h).sum(1) / det; q = np.cross(s, e1); v = (q @ d) / det; t = (e2 * q).sum(1) / det
        hit = (np.abs(det) >= 1e-18) & (u >= 0) & (u <= 1) & (v >= 0) & (u + v <= 1)
    return hit, t
unit = lambda x: x / np.linalg.norm(x)
GOT = {}; FLAGS = {}; RAD = {}
for side, path in FILES:
    g = M.load(path); h = g["head"]; j = g["json"]; P0 = np.asarray(h["P"], float); T0 = np.asarray(h["T"]).astype(np.int64).reshape(-1, 3); N = len(P0)
    names = list(h["names"]); DA = [np.asarray(g["acc"](tg["POSITION"])).astype(float) for tg in h["targets"]]
    tp = g["toothpick"]; S0 = np.asarray(tp["P"], float); nd = tp["node"]; rest_at = np.array(nd.get("translation", [0, 0, 0]), float)
    ride = (nd.get("extras") or {}).get("rideM")
    if ride is None: ride = (j["meshes"][nd["mesh"]].get("extras") or {}).get("rideM")
    if ride is None: ride = {}
    print("######## rough %s: %s | %d B | sha256 %s | the head %d points, %d triangles | the stick %d points | rideM names %d" % (side, path, os.path.getsize(path), sha(path), N, len(T0), len(S0), len(ride)))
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
    def count(st, P, r, eye):
        d = st["dir"]; size = math.hypot(d[2], d[0]); u = np.array([-d[2] / size, 0.0, d[0] / size]); v = np.cross(d, u); places = [st["inner"]]
        for a_ in range(12): places.append(st["inner"] + math.cos(a_ * math.pi / 6) * r * u + math.sin(a_ * math.pi / 6) * r * v)
        fl = []
        for o in places:
            hit, t = rays(o, unit(eye - o), P, T0); fl.append(0 if (hit & (t > 1e-6)).any() else 1)
        return fl
    for k in range(11):
        face = dict((n_, w * k / 10) for n_, w in OWN.items()); P = posed(face); st = stick(face); RAD[(side, k)] = st["innerRadius"]
        for ring in ("file", "1.05"):
            for who in ("row", "page"):
                FLAGS[(side, k, ring, who)] = count(st, P, st["innerRadius"] if ring == "file" else RING, EYES[who])
        f = lambda ring, who: "".join(str(x) for x in FLAGS[(side, k, ring, who)]); n = lambda ring, who: sum(FLAGS[(side, k, ring, who)])
        print("   own%02d | the file's ring %.3f mm | at the file's ring: the row's eye %s = %2d, the page's eye %s = %2d | at 1.05 mm: the row's eye %s = %2d, the page's eye %s = %2d" % (k, st["innerRadius"] * 1000, f("file", "row"), n("file", "row"), f("file", "page"), n("file", "page"), f("1.05", "row"), n("1.05", "row"), f("1.05", "page"), n("1.05", "page")))
print("######## each flag: OPEN (1) or hid (0); the first is the end's middle, then the 12 at the row's angles 0, 30, ... 330 degrees")
print("the eyes in the head's frame: the row's (%s) m, the page's (%s) m, apart %.4f m | the up: row 665 takes of the eye its place alone (the test's l.334, toEye); the page's up (-0.002545, 0.999965, -0.007998) in place of the row's (-0.003477, 0.999942, 0.010196) enters no line of this sum" % (", ".join("%.6f" % x for x in EYES["row"]), ", ".join("%.6f" % x for x in EYES["page"]), float(np.linalg.norm(EYES["row"] - EYES["page"]))))
held = lambda ok: "HELD" if ok else "FELL"; SIDES = ("placed", "scratch"); CELLS = [(s_, k) for s_ in SIDES for k in range(11)]; THREE = [("placed", 3), ("placed", 4), ("scratch", 0)]
cnt = lambda c, ring, who: sum(FLAGS[(c[0], c[1], ring, who)]); row = lambda s_, ring, who: ",".join(str(cnt((s_, k), ring, who)) for k in range(11))
E1 = {"file": {"placed": [0, 0, 0, 5, 9, 13, 13, 13, 13, 13, 13], "scratch": [10, 13, 13, 13, 13, 13, 13, 13, 13, 13, 13]}, "1.05": {"placed": [0, 0, 0, 3, 10, 13, 13, 13, 13, 13, 13], "scratch": [13] * 11}}   # eye2_words.txt E1
ok1 = sum(1 for ring in ("file", "1.05") for c in CELLS if cnt(c, ring, "row") == E1[ring][c[0]][c[1]])
print("E1 (the control, the row's eye): at the file's ring placed %s | scratch %s; at 1.05 mm placed %s | scratch %s | as ring105_sum.print.txt %d of 44 : %s" % (row("placed", "file", "row"), row("scratch", "file", "row"), row("placed", "1.05", "row"), row("scratch", "1.05", "row"), ok1, held(ok1 == 44)))
for line, ring, one in (("E2", "1.05", (3, 10, 13)), ("E3", "file", (5, 9, 10))):
    c19 = [c for c in CELLS if c not in THREE]; same19 = sum(1 for c in c19 if cnt(c, ring, "page") == cnt(c, ring, "row")); got3 = [cnt(c, ring, "page") for c in THREE]
    within = sum(1 for g_, o_ in zip(got3, one) if abs(g_ - o_) <= 1); asone = sum(1 for g_, o_ in zip(got3, one) if g_ == o_); moved = [("%s own%02d %d -> %d" % (c[0], c[1], cnt(c, ring, "row"), cnt(c, ring, "page"))) for c in CELLS if cnt(c, ring, "page") != cnt(c, ring, "row")]
    print("%s (the page's eye at %s): placed %s | scratch %s | the 19 cells the same as with the row's eye %d of 19 | the three cells %s: within 1 of %s %d of 3, as my one numbers %d of 3 | counts that move with the eye: %d%s : %s" % (line, "1.05 mm" if ring == "1.05" else "the file's ring", row("placed", ring, "page"), row("scratch", ring, "page"), same19, ", ".join(str(x) for x in got3), ", ".join(str(x) for x in one), within, asone, len(moved), (" (" + "; ".join(moved) + ")") if moved else "", held(same19 == 19 and within == 3)))
diff = [(c, ring, i) for ring in ("file", "1.05") for c in CELLS for i in range(13) if FLAGS[(c[0], c[1], ring, "row")][i] != FLAGS[(c[0], c[1], ring, "page")][i]]
print("E4 (flags that differ between the two eyes, of %d; 6 or fewer forecast, my one number 2): %d%s : %s" % (2 * len(CELLS) * 13, len(diff), (" (" + "; ".join("%s own%02d at %s, place %d: the row's eye %d, the page's %d" % (c[0], c[1], "the file's ring" if ring == "file" else "1.05 mm", i, FLAGS[(c[0], c[1], ring, "row")][i], FLAGS[(c[0], c[1], ring, "page")][i]) for c, ring, i in diff) + ")") if diff else "", held(len(diff) <= 6)))
print("E5 (the bound %d s; under 20 s expected): %.1f s : %s | root free at the end: %d MB" % (BOUND, time.time() - t00, held(time.time() - t00 < 20), shutil.disk_usage("/").free // (1024 * 1024)))
