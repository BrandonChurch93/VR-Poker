# film2_sum.py -- the read of the lead's B7074 (3); film2_words.txt (pushed before this file was written). My sums of row 665 of
# tests/faces.head.vince.test.ts on the two FILM files (read only), the row's eye, at the circle's radius as the row takes it from
# the file and at 1.05 mm. Lines 7 to 58 of eye2_sum.py stand here as they are but its own name, the two files' paths, the word
# "film" in the file's line and the one eye. No draw, no make, no file written; it prints. No line of this print is cut.
# The film file is 9,989,532 B (spare 10,468 B); it is opened for reading only.
# use: bash /dev/shm/fold2_sheet/fold2_capped.sh /dev/shm/join1/film2_sum.py        (cwd = the clone)
import sys, os, math, time, shutil, signal, hashlib
sys.dont_write_bytecode = True
BOUND = 60; free = shutil.disk_usage("/").free // (1024 * 1024); t00 = time.time()
def stopb(sig, frm):
    print("STOPPED BY THE TOOL'S OWN ALARM AT ITS BOUND OF %d s (%.1f s). What is printed above is all that was read." % (BOUND, time.time() - t00)); sys.stdout.flush(); os._exit(9)
signal.signal(signal.SIGALRM, stopb); signal.alarm(BOUND)
print("film2_sum.py | the bound %d s | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB" % (BOUND, free, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
if free < 1640: print("NOT RUN: root's free disk reads under 1,640 MB."); sys.exit(3)
import numpy as np
sys.path.insert(0, "/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo")
import mouth_read as M
FILES = [("placed", "public/assets/men/vince-head.film.glb"), ("scratch", "/dev/shm/join1/most/vince-head.film.most.glb")]
OFF = np.array([-0.007636, -0.000299, -0.004902]); TURN = 9.5 * math.pi / 180
EYE = np.array([-0.033391, -0.098559, 1.145566])   # names.ts l.153, the row's eye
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
GOT = {}; FLAGS = {}; RAD = {}; LEN = {}; HEAD = {}
for side, path in FILES:
    g = M.load(path); h = g["head"]; j = g["json"]; P0 = np.asarray(h["P"], float); T0 = np.asarray(h["T"]).astype(np.int64).reshape(-1, 3); N = len(P0)
    names = list(h["names"]); DA = [np.asarray(g["acc"](tg["POSITION"])).astype(float) for tg in h["targets"]]
    tp = g["toothpick"]; S0 = np.asarray(tp["P"], float); nd = tp["node"]; rest_at = np.array(nd.get("translation", [0, 0, 0]), float)
    ride = (nd.get("extras") or {}).get("rideM")
    if ride is None: ride = (j["meshes"][nd["mesh"]].get("extras") or {}).get("rideM")
    if ride is None: ride = {}
    print("######## film %s: %s | %d B | sha256 %s | the head %d points, %d triangles | the stick %d points | rideM names %d" % (side, path, os.path.getsize(path), sha(path), N, len(T0), len(S0), len(ride)))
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
    HEAD[side] = (N, len(T0), sha(path))
    def count(st, P, r):
        d = st["dir"]; size = math.hypot(d[2], d[0]); u = np.array([-d[2] / size, 0.0, d[0] / size]); v = np.cross(d, u); places = [st["inner"]]
        for a_ in range(12): places.append(st["inner"] + math.cos(a_ * math.pi / 6) * r * u + math.sin(a_ * math.pi / 6) * r * v)
        fl = []
        for o in places:
            hit, t = rays(o, unit(EYE - o), P, T0); fl.append(0 if (hit & (t > 1e-6)).any() else 1)
        return fl
    for k in range(11):
        face = dict((n_, w * k / 10) for n_, w in OWN.items()); P = posed(face); st = stick(face); RAD[(side, k)] = st["innerRadius"]; LEN[(side, k)] = st["length"]
        FLAGS[(side, k, "file")] = count(st, P, st["innerRadius"]); FLAGS[(side, k, "1.05")] = count(st, P, RING)
        f = lambda ring: "".join(str(x) for x in FLAGS[(side, k, ring)])
        print("   own%02d | the stick %.3f mm long, the file's ring %.3f mm, the end at (%.2f, %.2f, %.2f) mm | at the file's ring: %s = %2d | at 1.05 mm: %s = %2d | %.1f s" % (k, st["length"] * 1000, st["innerRadius"] * 1000, st["inner"][0] * 1000, st["inner"][1] * 1000, st["inner"][2] * 1000, f("file"), sum(FLAGS[(side, k, "file")]), f("1.05"), sum(FLAGS[(side, k, "1.05")]), time.time() - t00)); sys.stdout.flush()
print("######## each flag: OPEN (1) or hid (0); the first is the end's middle, then the 12 at the row's angles 0, 30, ... 330 degrees | the eye: the row's (%s) m" % ", ".join("%.6f" % x for x in EYE))
held = lambda ok: "HELD" if ok else "FELL"; SIDES = ("placed", "scratch"); CELLS = [(s_, k) for s_ in SIDES for k in range(11)]; THREE = [("placed", 3), ("placed", 4), ("scratch", 0)]
ROUGH = {"file": {"placed": [0, 0, 0, 5, 9, 13, 13, 13, 13, 13, 13], "scratch": [10, 13, 13, 13, 13, 13, 13, 13, 13, 13, 13]}, "1.05": {"placed": [0, 0, 0, 3, 10, 13, 13, 13, 13, 13, 13], "scratch": [13] * 11}}   # eye2_sum.print.txt E1
SHA = {"placed": "29570caa9cfa75581cdbba07cdcfb3a1ad4cd880cbe7569c2d1e96b001deb843", "scratch": "e859af482acbf10aefa91131cc83e5556122f949470139fbadda73bb9f313b54"}   # film2_words.txt
cnt = lambda c, ring: sum(FLAGS[(c[0], c[1], ring)]); row = lambda s_, ring: ",".join(str(cnt((s_, k), ring)) for k in range(11))
ok1 = all(HEAD[s_] == (28273, 50600, SHA[s_]) for s_ in SIDES)
print("F1 (the two files' sha256 as film2_words.txt; the head 28,273 points, 50,600 triangles): %s : %s" % ("; ".join("%s %d points, %d triangles, sha256 as written %s" % (s_, HEAD[s_][0], HEAD[s_][1], "YES" if HEAD[s_][2] == SHA[s_] else "NO") for s_ in SIDES), held(ok1)))
lens = dict((s_, (min(LEN[(s_, k)] for k in range(11)) * 1000, max(LEN[(s_, k)] for k in range(11)) * 1000)) for s_ in SIDES); rr = [RAD[c] * 1000 for c in CELLS]
ok2 = abs(lens["placed"][0] - 67) <= 0.01 and abs(lens["placed"][1] - 67) <= 0.01 and abs(lens["scratch"][0] - 50) <= 0.01 and abs(lens["scratch"][1] - 50) <= 0.01 and all(abs(x - 1.8) <= 0.001 for x in rr)
print("F2 (the stick: placed 67.00 mm, made 50.00 mm, each within 0.01; the file's ring 1.800 mm within 0.001 in all 22 cells): placed %.3f to %.3f mm | made %.3f to %.3f mm | the ring %.4f to %.4f mm : %s" % (lens["placed"][0], lens["placed"][1], lens["scratch"][0], lens["scratch"][1], min(rr), max(rr), held(ok2)))
c19 = [c for c in CELLS if c not in THREE]; same = sum(1 for ring in ("file", "1.05") for c in c19 if cnt(c, ring) == ROUGH[ring][c[0]][c[1]])
print("F3 (the 19 cells that read 0 or 13 on the rough read the same on the film, both rings, 38 of 38): at the file's ring placed %s | made %s; at 1.05 mm placed %s | made %s | the same as the rough's %d of 38 : %s" % (row("placed", "file"), row("scratch", "file"), row("placed", "1.05"), row("scratch", "1.05"), same, held(same == 38)))
got = [(c, ring, cnt(c, ring), ROUGH[ring][c[0]][c[1]]) for c in THREE for ring in ("file", "1.05")]
print("F4 (the three cells, each within 2 of the rough's): %s | within 2: %d of 6 | as the rough's: %d of 6 : %s" % ("; ".join("%s own%02d at %s: the film %d (%s), the rough %d" % (c[0], c[1], "the file's ring" if ring == "file" else "1.05 mm", g_, "".join(str(x) for x in FLAGS[(c[0], c[1], ring)]), r_) for c, ring, g_, r_ in got), sum(1 for x in got if abs(x[2] - x[3]) <= 2), sum(1 for x in got if x[2] == x[3]), held(all(abs(x[2] - x[3]) <= 2 for x in got))))
print("F5 (the bound %d s; 6 to 15 s expected): %.1f s : %s | root free at the end: %d MB" % (BOUND, time.time() - t00, held(time.time() - t00 < 60), shutil.disk_usage("/").free // (1024 * 1024)))
