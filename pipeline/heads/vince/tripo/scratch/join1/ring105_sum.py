# ring105_sum.py -- the read of the lead's B7050 (2); ring105_words.txt (pushed before this file was written). My sums of row 665 of
# tests/faces.head.vince.test.ts on the two rough files, once with the circle's radius as the row takes it from the file (the control)
# and once with the radius set to 1.05 mm, all else as the row. The lines for the posed points, the stick and the lines to the eye are
# rows_cut12.py's own (its lines 22, 25-26, 112-118, 136-153, 200-205). No draw, no make, no file written; it prints.
# use: bash /dev/shm/fold2_sheet/fold2_capped.sh /dev/shm/join1/ring105_sum.py        (cwd = the clone)
import sys, os, math, time, shutil, signal, hashlib
sys.dont_write_bytecode = True
BOUND = 60; free = shutil.disk_usage("/").free // (1024 * 1024); t00 = time.time()
def stopb(sig, frm):
    print("STOPPED BY THE TOOL'S OWN ALARM AT ITS BOUND OF %d s (%.1f s). What is printed above is all that was read." % (BOUND, time.time() - t00)); sys.stdout.flush(); os._exit(9)
signal.signal(signal.SIGALRM, stopb); signal.alarm(BOUND)
print("ring105_sum.py | the bound %d s | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB" % (BOUND, free, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
if free < 1640: print("NOT RUN: root's free disk reads under 1,640 MB."); sys.exit(3)
import numpy as np
sys.path.insert(0, "/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo")
import mouth_read as M
FILES = [("placed", "public/assets/men/vince-head.rough.glb"), ("scratch", "/dev/shm/join1/most/vince-head.rough.most.glb")]
OFF = np.array([-0.007636, -0.000299, -0.004902]); TURN = 9.5 * math.pi / 180
EYE = np.array([-0.033391, -0.098559, 1.145566])
OWN = {"mouthSmileLeft": 1.00, "mouthSmileRight": 1.00, "mouthStretchLeft": 0.45, "mouthStretchRight": 0.45, "eyeSquintLeft": 0.57, "eyeSquintRight": 0.57, "cheekSquintLeft": 0.50, "cheekSquintRight": 0.50,
       "browInnerUp": 0.90, "noseSneerLeft": 0.11, "noseSneerRight": 0.11, "jawOpen": 0.36, "mouthLowerDownLeft": 0.20, "mouthLowerDownRight": 0.20, "mouthUpperUpLeft": 0.14, "mouthUpperUpRight": 0.14}
WANT = {"placed": [0, 0, 0, 5, 9, 13, 13, 13, 13, 13, 13], "scratch": [10, 13, 13, 13, 13, 13, 13, 13, 13, 13, 13]}       # ring105_words.txt G1
G3 = {("placed", 3): (0, 5, 3), ("placed", 4): (9, 13, 10), ("scratch", 0): (10, 13, 13)}                                    # ring105_words.txt G3: low, high, my one number
PAGE = {("placed", 3): 3, ("placed", 4): 10, ("scratch", 0): 13}                                                            # mostpx_table.print.txt, X4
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
    def count(st, P, r):
        d = st["dir"]; size = math.hypot(d[2], d[0]); u = np.array([-d[2] / size, 0.0, d[0] / size]); v = np.cross(d, u); places = [st["inner"]]
        for a_ in range(12): places.append(st["inner"] + math.cos(a_ * math.pi / 6) * r * u + math.sin(a_ * math.pi / 6) * r * v)
        fl = []
        for o in places:
            hit, t = rays(o, unit(EYE - o), P, T0); fl.append(0 if (hit & (t > 1e-6)).any() else 1)
        return fl
    for k in range(11):
        face = dict((n_, w * k / 10) for n_, w in OWN.items()); P = posed(face); st = stick(face); RAD[(side, k)] = st["innerRadius"]
        a = count(st, P, st["innerRadius"]); b = count(st, P, RING); GOT[(side, k)] = (sum(a), sum(b)); FLAGS[(side, k)] = (a, b)
        print("   own%02d | the stick %.2f mm long, the file's ring %.3f mm, the end at (%.2f, %.2f, %.2f) mm | OPEN of 13 at the file's ring: %2d | at 1.05 mm: %2d%s" % (k, st["length"] * 1000, st["innerRadius"] * 1000, st["inner"][0] * 1000, st["inner"][1] * 1000, st["inner"][2] * 1000, sum(a), sum(b), "   <- one of the three cells" if (side, k) in G3 else ""))
print("######## the three cells: which of the 13 are OPEN (1) or hid (0); the first is the end's middle, then the 12 at the row's angles 0, 30, ... 330 degrees")
for (side, k), (lo_, hi_, one) in G3.items():
    a, b = FLAGS[(side, k)]
    print("   %s own%02d | the file's ring %.3f mm: %s = %d | 1.05 mm: %s = %d | the page's read %d | my range %d to %d, my one number %d" % (side, k, RAD[(side, k)] * 1000, "".join(str(x) for x in a), sum(a), "".join(str(x) for x in b), sum(b), PAGE[(side, k)], lo_, hi_, one))
held = lambda ok: "HELD" if ok else "FELL"
ctrl = [(s_, k) for s_ in ("placed", "scratch") for k in range(11) if GOT[(s_, k)][0] != WANT[s_][k]]
print("G1 (the control: the file's ring gives my earlier sums, 22 of 22): placed %s | scratch %s | as the earlier sums %d of 22%s | the file's ring %.3f to %.3f mm : %s" % (",".join(str(GOT[("placed", k)][0]) for k in range(11)), ",".join(str(GOT[("scratch", k)][0]) for k in range(11)), 22 - len(ctrl), "" if not ctrl else " | not as before: " + "; ".join("%s own%02d" % c for c in ctrl), min(RAD.values()) * 1000, max(RAD.values()) * 1000, held(not ctrl)))
c19 = [(s_, k) for s_ in ("placed", "scratch") for k in range(11) if (s_, k) not in G3]; same19 = [c for c in c19 if GOT[c][0] in (0, 13) and GOT[c][1] == GOT[c][0]]
print("G2 (at 1.05 mm the 19 cells that read 0 or 13 at the file's ring read the same): at 1.05 mm placed %s | scratch %s | the same %d of %d : %s" % (",".join(str(GOT[("placed", k)][1]) for k in range(11)), ",".join(str(GOT[("scratch", k)][1]) for k in range(11)), len(same19), len(c19), held(len(same19) == 19 and len(c19) == 19)))
inr = [c for c in G3 if G3[c][0] <= GOT[c][1] <= G3[c][1]]; asone = [c for c in G3 if GOT[c][1] == G3[c][2]]; aspage = [c for c in G3 if GOT[c][1] == PAGE[c]]
print("G3 (the three cells at 1.05 mm): %s | inside my range %d of 3 | as my one number %d of 3 | as the page's read %d of 3 : %s" % ("; ".join("%s own%02d %d (the file's ring %d, the page %d)" % (c[0], c[1], GOT[c][1], GOT[c][0], PAGE[c]) for c in G3), len(inr), len(asone), len(aspage), held(len(inr) == 3)))
print("G4 (the bound %d s; under 20 s expected): %.1f s : %s | root free at the end: %d MB" % (BOUND, time.time() - t00, held(time.time() - t00 < 20), shutil.disk_usage("/").free // (1024 * 1024)))
