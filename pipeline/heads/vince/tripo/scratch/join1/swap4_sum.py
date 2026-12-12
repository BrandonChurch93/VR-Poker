# swap4_sum.py -- the read of the lead's B7080 (2); swap4_words.txt (pushed before this file was written). My sums of row 665 of
# tests/faces.head.vince.test.ts, the row's eye, the row's angles, at the file's ring and at 1.05 mm, on four pairings of a head
# with a toothpick: RR and FF (each tier's head with its own toothpick, the control), RF (the rough head with the film's toothpick)
# and FR (the film head with the rough's), on the placed files and on the made files. A toothpick is all its own file holds of it:
# its points, its rest place, its rideM. The sums are film2_sum.py's lines; the triangles' corner and two edges are laid out once
# for a posed head (pre) and used for all its lines to the eye. No draw, no make, no file written; it prints. No line is cut.
# The film file is 9,989,532 B (spare 10,468 B); the four files are opened for reading only.
# use: bash /dev/shm/fold2_sheet/fold2_capped.sh /dev/shm/join1/swap4_sum.py        (cwd = the clone)
import sys, os, math, time, shutil, signal, hashlib
sys.dont_write_bytecode = True
BOUND = 30; free = shutil.disk_usage("/").free // (1024 * 1024); t00 = time.time()
def stopb(sig, frm):
    print("STOPPED BY THE TOOL'S OWN ALARM AT ITS BOUND OF %d s (%.1f s). What is printed above is all that was read." % (BOUND, time.time() - t00)); sys.stdout.flush(); os._exit(9)
signal.signal(signal.SIGALRM, stopb); signal.alarm(BOUND)
print("swap4_sum.py | the bound %d s | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB" % (BOUND, free, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
if free < 1640: print("NOT RUN: root's free disk reads under 1,640 MB."); sys.exit(3)
import numpy as np
sys.path.insert(0, "/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo")
import mouth_read as M
OFF = np.array([-0.007636, -0.000299, -0.004902]); TURN = 9.5 * math.pi / 180
EYE = np.array([-0.033391, -0.098559, 1.145566])   # names.ts l.153, the row's eye
OWN = {"mouthSmileLeft": 1.00, "mouthSmileRight": 1.00, "mouthStretchLeft": 0.45, "mouthStretchRight": 0.45, "eyeSquintLeft": 0.57, "eyeSquintRight": 0.57, "cheekSquintLeft": 0.50, "cheekSquintRight": 0.50,
       "browInnerUp": 0.90, "noseSneerLeft": 0.11, "noseSneerRight": 0.11, "jawOpen": 0.36, "mouthLowerDownLeft": 0.20, "mouthLowerDownRight": 0.20, "mouthUpperUpLeft": 0.14, "mouthUpperUpRight": 0.14}
RING = 0.00105
sha = lambda p: hashlib.sha256(open(p, "rb").read()).hexdigest()
unit = lambda x: x / np.linalg.norm(x)
SIDES = (("placed", {"R": "public/assets/men/vince-head.rough.glb", "F": "public/assets/men/vince-head.film.glb"}), ("made", {"R": "/dev/shm/join1/most/vince-head.rough.most.glb", "F": "/dev/shm/join1/most/vince-head.film.most.glb"}))
TIER = {"R": "rough", "F": "film"}; RINGS = ("file", "1.05"); RINGSAID = {"file": "the file's ring", "1.05": "1.05 mm"}
def pre(P, tris):
    A = P[tris[:, 0]]; return A, P[tris[:, 1]] - A, P[tris[:, 2]] - A
def rays(o, d, A, e1, e2):
    h = np.cross(d[None], e2); det = (e1 * h).sum(1)
    with np.errstate(divide="ignore", invalid="ignore"):
        s = o[None] - A; u = (s * h).sum(1) / det; q = np.cross(s, e1); v = (q @ d) / det; t = (e2 * q).sum(1) / det
        hit = (np.abs(det) >= 1e-18) & (u >= 0) & (u <= 1) & (v >= 0) & (u + v <= 1)
    return hit, t
def pick_of(g):
    j = g["json"]; tp = g["toothpick"]; nd = tp["node"]; ride = (nd.get("extras") or {}).get("rideM")
    if ride is None: ride = (j["meshes"][nd["mesh"]].get("extras") or {}).get("rideM")
    if ride is None: ride = {}
    return dict(S0=np.asarray(tp["P"], float), rest=np.array(nd.get("translation", [0, 0, 0]), float), ride=ride)
def stick(pk, face):
    S0 = pk["S0"]; at = pk["rest"].copy()
    for nm_, mv in pk["ride"].items():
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
def count(st, r, A, e1, e2):
    d = st["dir"]; size = math.hypot(d[2], d[0]); u = np.array([-d[2] / size, 0.0, d[0] / size]); v = np.cross(d, u); places = [st["inner"]]
    for a_ in range(12): places.append(st["inner"] + math.cos(a_ * math.pi / 6) * r * u + math.sin(a_ * math.pi / 6) * r * v)
    fl = []
    for o in places:
        hit, t = rays(o, unit(EYE - o), A, e1, e2); fl.append(0 if (hit & (t > 1e-6)).any() else 1)
    return fl
FLAGS = {}; NOUGHT = []
for side, paths in SIDES:
    G = dict((t_, M.load(paths[t_])) for t_ in "RF"); PK = dict((t_, pick_of(G[t_])) for t_ in "RF")
    print("######## %s" % side)
    for t_ in "RF":
        pk = PK[t_]; lack = [n_ for n_ in OWN if n_ not in pk["ride"]]; NOUGHT += [(side, t_, n_) for n_ in lack]; other = PK["F" if t_ == "R" else "R"]["ride"]
        print("   the %s file: %s | %d B | sha256 %s | the head %d points, %d triangles | its toothpick: %d points, rest place (%.3f, %.3f, %.3f) mm, rideM names %d | of the laugh's %d names its rideM lacks: %s (their ride is nought) | names it has that the other tier's has not: %s" % (TIER[t_], paths[t_], os.path.getsize(paths[t_]), sha(paths[t_]), len(G[t_]["head"]["P"]), len(np.asarray(G[t_]["head"]["T"]).reshape(-1, 3)), len(pk["S0"]), pk["rest"][0] * 1000, pk["rest"][1] * 1000, pk["rest"][2] * 1000, len(pk["ride"]), len(OWN), ", ".join(lack) if lack else "none", ", ".join(n_ for n_ in pk["ride"] if n_ not in other) or "none"))
    same_n = len(PK["R"]["S0"]) == len(PK["F"]["S0"])
    print("   the two toothpicks' points: %s | their rest places %.3f mm apart" % (("the largest difference of a point, as the files hold them in order, %.4f mm" % (float(np.abs(PK["R"]["S0"] - PK["F"]["S0"]).max()) * 1000)) if same_n else "not the same number of points", float(np.linalg.norm(PK["R"]["rest"] - PK["F"]["rest"])) * 1000))
    for ht in "RF":
        g = G[ht]; h = g["head"]; P0 = np.asarray(h["P"], float); T0 = np.asarray(h["T"]).astype(np.int64).reshape(-1, 3); N = len(P0)
        names = list(h["names"]); DA = [np.asarray(g["acc"](tg["POSITION"])).astype(float) for tg in h["targets"]]
        for k in range(11):
            face = dict((n_, w * k / 10) for n_, w in OWN.items()); D = np.zeros((N, 3))
            for k_, v in face.items():
                if v and k_ in names: D += float(v) * DA[names.index(k_)]
            P = (P0 + D).astype(np.float32).astype(float); A, e1, e2 = pre(P, T0); said = []
            for st_t in "RF":
                st = stick(PK[st_t], face)
                for ring in RINGS: FLAGS[(side, ht + st_t, k, ring)] = count(st, st["innerRadius"] if ring == "file" else RING, A, e1, e2)
                said.append("%s%s (the %s's toothpick, %.3f mm long, ring %.3f mm, the end at (%.2f, %.2f, %.2f) mm): at the file's ring %s = %2d, at 1.05 mm %s = %2d" % (ht, st_t, TIER[st_t], st["length"] * 1000, st["innerRadius"] * 1000, st["inner"][0] * 1000, st["inner"][1] * 1000, st["inner"][2] * 1000, "".join(str(x) for x in FLAGS[(side, ht + st_t, k, "file")]), sum(FLAGS[(side, ht + st_t, k, "file")]), "".join(str(x) for x in FLAGS[(side, ht + st_t, k, "1.05")]), sum(FLAGS[(side, ht + st_t, k, "1.05")])))
            print("   %s, the %s head, own%02d | %s | %.1f s" % (side, TIER[ht], k, " | ".join(said), time.time() - t00)); sys.stdout.flush()
        del DA
print("######## each flag: OPEN (1) or hid (0); the first is the end's middle, then the 12 at the row's angles 0, 30, ... 330 degrees | the eye: the row's (%s) m | a pairing's first letter is the head's tier, its second the toothpick's (R rough, F film)" % ", ".join("%.6f" % x for x in EYE))
held = lambda ok: "HELD" if ok else "FELL"; cnt = lambda side, pr, k, ring: sum(FLAGS[(side, pr, k, ring)]); row = lambda side, pr, ring: ",".join(str(cnt(side, pr, k, ring)) for k in range(11))
print("######## the counts, own00 to own10")
for side in ("placed", "made"):
    for ring in RINGS:
        print("   %s at %s: RR %s | FF %s | RF %s | FR %s" % (side, RINGSAID[ring], row(side, "RR", ring), row(side, "FF", ring), row(side, "RF", ring), row(side, "FR", ring)))
KNOWN = {("placed", "RR", "file"): [0, 0, 0, 5, 9, 13, 13, 13, 13, 13, 13], ("placed", "RR", "1.05"): [0, 0, 0, 3, 10, 13, 13, 13, 13, 13, 13], ("made", "RR", "file"): [10] + [13] * 10, ("made", "RR", "1.05"): [13] * 11,          # eye2_sum.print.txt
         ("placed", "FF", "file"): [0, 0, 0, 0, 0, 3, 6, 9, 13, 13, 13], ("placed", "FF", "1.05"): [0, 0, 0, 0, 0, 0, 5, 12, 13, 13, 13], ("made", "FF", "file"): [6] + [13] * 10, ("made", "FF", "1.05"): [6] + [13] * 10}   # film2_sum.print.txt
ok1 = sum(1 for (side, pr, ring), want in KNOWN.items() for k in range(11) if cnt(side, pr, k, ring) == want[k])
print("S1 (the control: RR and FF as the pushed prints, 88 of 88): %d of 88 : %s" % (ok1, held(ok1 == 88)))
part = []; flat = []
for pr in ("RF", "FR"):
    for side in ("placed", "made"):
        for ring in RINGS:
            for k in range(11):
                c = cnt(side, pr, k, ring); T = cnt(side, pr[1] + pr[1], k, ring); H = cnt(side, pr[0] + pr[0], k, ring)
                (part if T != H else flat).append((pr, side, ring, k, c, T, H))
word = lambda c, T, H: "FOLLOWS THE TOOTHPICK" if abs(c - T) < abs(c - H) else ("FOLLOWS THE HEAD" if abs(c - H) < abs(c - T) else "BETWEEN")
print("######## the parting cells (T, the count of the toothpick's own tier, differs from H, the count of the head's own tier): %d" % len(part))
for pr, side, ring, k, c, T, H in part: print("   %s %s own%02d at %s: c %2d | T %2d | H %2d : %s" % (pr, side, k, RINGSAID[ring], c, T, H, word(c, T, H)))
nT = sum(1 for x in part if word(x[4], x[5], x[6]) == "FOLLOWS THE TOOTHPICK"); nH = sum(1 for x in part if word(x[4], x[5], x[6]) == "FOLLOWS THE HEAD"); nB = len(part) - nT - nH
for pr in ("RF", "FR"):
    pp = [x for x in part if x[0] == pr]; print("   %s (the %s head with the %s's toothpick): parting cells %d | follow the toothpick %d | follow the head %d | between %d" % (pr, TIER[pr[0]], TIER[pr[1]], len(pp), sum(1 for x in pp if word(x[4], x[5], x[6]) == "FOLLOWS THE TOOTHPICK"), sum(1 for x in pp if word(x[4], x[5], x[6]) == "FOLLOWS THE HEAD"), sum(1 for x in pp if word(x[4], x[5], x[6]) == "BETWEEN")))
print("S2 (of the parting cells, 24 forecast, 18 or more follow the toothpick; my one number 22): parting cells %d | follow the toothpick %d | follow the head %d | between %d : %s" % (len(part), nT, nH, nB, held(nT >= 18)))
eqT = sum(1 for x in part if x[4] == x[5]); eqH = sum(1 for x in part if x[4] == x[6])
print("S3 (of the parting cells, c equals T exactly in 10 or more): c equals T in %d | c equals H in %d : %s" % (eqT, eqH, held(eqT >= 10)))
eqF = sum(1 for x in flat if x[4] == x[5]); offs = ["%s %s own%02d at %s: c %d against %d" % (x[0], x[1], x[3], RINGSAID[x[2]], x[4], x[5]) for x in flat if x[4] != x[5]]
print("S4 (the cells that are not parting cells, 64 forecast: c equals that count in 58 or more): cells %d | c equals it in %d%s : %s" % (len(flat), eqF, (" | the others: " + "; ".join(offs)) if offs else "", held(eqF >= 58)))
print("S5 (no name of the laugh's 16 is missing from any of the four rideM; rides taken as nought 0): %d%s : %s" % (len(NOUGHT), (" (" + "; ".join("%s %s: %s" % (a_, TIER[b_], c_) for a_, b_, c_ in NOUGHT) + ")") if NOUGHT else "", held(len(NOUGHT) == 0)))
print("S6 (the bound %d s; 7 to 13 s expected): %.1f s : %s | root free at the end: %d MB" % (BOUND, time.time() - t00, held(time.time() - t00 < 30), shutil.disk_usage("/").free // (1024 * 1024)))
