# part5_sum.py -- the read of the lead's B7093 (2); part5_words.txt (pushed before this file was written). My sums of row 665 of
# tests/faces.head.vince.test.ts, the row's eye, the row's angles, at the file's ring and at 1.05 mm, each tier's head with its own
# toothpick, and with ONE part of the head alone taken from the other tier. The five parts (C, B, U, L, X) are the test's own split
# (its l.474-496), written in part5_words.txt before the run. Lines 9 to 54 of swap4_sum.py stand here as they are but its own name.
# No draw, no make, no file written; it prints. No line is cut.
# The film file is 9,989,532 B (spare 10,468 B); the four files are opened for reading only.
# use: bash /dev/shm/fold2_sheet/fold2_capped.sh /dev/shm/join1/part5_sum.py        (cwd = the clone)
import sys, os, math, time, shutil, signal, hashlib
sys.dont_write_bytecode = True
BOUND = 30; free = shutil.disk_usage("/").free // (1024 * 1024); t00 = time.time()
def stopb(sig, frm):
    print("STOPPED BY THE TOOL'S OWN ALARM AT ITS BOUND OF %d s (%.1f s). What is printed above is all that was read." % (BOUND, time.time() - t00)); sys.stdout.flush(); os._exit(9)
signal.signal(signal.SIGALRM, stopb); signal.alarm(BOUND)
print("part5_sum.py | the bound %d s | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB" % (BOUND, free, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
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
PARTS = ("U", "L", "X", "B", "C"); PARTSAID = {"U": "the upper showing skin", "L": "the lower showing skin", "X": "the band between", "B": "the skin behind the lips", "C": "the inside and the rest"}
def split(g):
    h = g["head"]; nd = h["node"]; pn = nd["extras"]["partNumbers"]; part = np.asarray(h["part"]); T = np.asarray(h["T"]).astype(np.int64).reshape(-1, 3); n = len(part)
    behind = np.zeros(n, bool); behind[np.asarray(nd["extras"].get("skinBehindTheLips") or [], dtype=np.int64)] = True
    jaw = np.asarray(g["acc"](h["targets"][list(h["names"]).index("jawOpen")]["POSITION"])).astype(float); step = np.linalg.norm(jaw, axis=1); most = float(step.max())
    skin = (part[T] == pn["skin"]).all(1); beh = behind[T].any(1); low = (step[T] >= 0.5 * most).all(1); up = (step[T] < 0.5 * most).all(1)
    grp = np.full(len(T), 4); grp[skin & beh] = 3; grp[skin & ~beh & up] = 0; grp[skin & ~beh & low] = 1; grp[skin & ~beh & ~up & ~low] = 2
    order = np.argsort(grp, kind="stable"); cuts = [int((grp < i).sum()) for i in range(6)]
    return T[order], cuts, most
def met(o, d, A, e1, e2, cuts):
    hit, t = rays(o, d, A, e1, e2); m = hit & (t > 1e-6)
    return [bool(m[cuts[i]:cuts[i + 1]].any()) for i in range(5)]
def places_of(st, r):
    d = st["dir"]; size = math.hypot(d[2], d[0]); u = np.array([-d[2] / size, 0.0, d[0] / size]); v = np.cross(d, u); places = [st["inner"]]
    for a_ in range(12): places.append(st["inner"] + math.cos(a_ * math.pi / 6) * r * u + math.sin(a_ * math.pi / 6) * r * v)
    return places
MET = {}
for side, paths in SIDES:
    G = dict((t_, M.load(paths[t_])) for t_ in "RF"); PK = dict((t_, pick_of(G[t_])) for t_ in "RF"); HD = {}
    print("######## %s" % side)
    for t_ in "RF":
        g = G[t_]; h = g["head"]; T, cuts, most = split(g); names = list(h["names"])
        HD[t_] = dict(P0=np.asarray(h["P"], float), T=T, cuts=cuts, names=names, DA=[np.asarray(g["acc"](tg["POSITION"])).astype(float) for tg in h["targets"]])
        print("   the %s file: %s | %d B | sha256 %s | the head %d points, %d triangles | jawOpen's largest step %.3f mm | triangles by part: %s | skinBehindTheLips %d points | its toothpick's rest place (%.3f, %.3f, %.3f) mm" % (TIER[t_], paths[t_], os.path.getsize(paths[t_]), sha(paths[t_]), len(HD[t_]["P0"]), len(T), most * 1000, ", ".join("%s %d" % (PARTS[i], cuts[i + 1] - cuts[i]) for i in range(5)), len(h["node"]["extras"].get("skinBehindTheLips") or []), PK[t_]["rest"][0] * 1000, PK[t_]["rest"][1] * 1000, PK[t_]["rest"][2] * 1000))
    for k in range(11):
        face = dict((n_, w * k / 10) for n_, w in OWN.items()); PRE = {}
        for t_ in "RF":
            hd = HD[t_]; D = np.zeros((len(hd["P0"]), 3))
            for k_, v in face.items():
                if v and k_ in hd["names"]: D += float(v) * hd["DA"][hd["names"].index(k_)]
            PRE[t_] = pre((hd["P0"] + D).astype(np.float32).astype(float), hd["T"])
        for x_ in "RF":
            st = stick(PK[x_], face)
            for ring in RINGS:
                MET[(side, x_, k, ring)] = [dict((t_, met(o, unit(EYE - o), PRE[t_][0], PRE[t_][1], PRE[t_][2], HD[t_]["cuts"])) for t_ in "RF") for o in places_of(st, st["innerRadius"] if ring == "file" else RING)]
        print("   %s own%02d read | %.1f s" % (side, k, time.time() - t00)); sys.stdout.flush()
    del HD, G
OTHER = {"R": "F", "F": "R"}
def flags(side, x_, k, ring, q):      # q: None own | a part's place 0..4: that part alone from the other tier | "whole"
    out = []
    for m in MET[(side, x_, k, ring)]:
        own = m[x_]; oth = m[OTHER[x_]]
        hid = any(oth) if q == "whole" else any((oth[i] if i == q else own[i]) for i in range(5))
        out.append(0 if hid else 1)
    return out
cnt = lambda side, x_, k, ring, q: sum(flags(side, x_, k, ring, q)); row = lambda side, x_, ring, q: ",".join(str(cnt(side, x_, k, ring, q)) for k in range(11)); held = lambda ok: "HELD" if ok else "FELL"
print("######## the counts of OPEN of 13, own00 to own10; each tier's head with its own toothpick; \"U alone\" is that head with its part U taken out and the other tier's part U put in")
for side in ("placed", "made"):
    for x_ in "RF":
        for ring in RINGS:
            print("   %s, the %s head and toothpick, at %s: own %s | %s | whole %s" % (side, TIER[x_], RINGSAID[ring], row(side, x_, ring, None), " | ".join("%s alone %s" % (PARTS[i], row(side, x_, ring, i)) for i in range(5)), row(side, x_, ring, "whole")))
print("######## which parts the hid lines meet, the head as it is (a line may meet more than one part); lines over the 11 poses and 13 places")
for side in ("placed", "made"):
    for x_ in "RF":
        for ring in RINGS:
            ms = [m[x_] for k in range(11) for m in MET[(side, x_, k, ring)]]; hid = [m for m in ms if any(m)]
            print("   %s, the %s head and toothpick, at %s: lines %d, hid %d | hid lines that meet %s | hid by one part alone: %s" % (side, TIER[x_], RINGSAID[ring], len(ms), len(hid), ", ".join("%s %d" % (PARTS[i], sum(1 for m in hid if m[i])) for i in range(5)), ", ".join("%s %d" % (PARTS[i], sum(1 for m in hid if m[i] and sum(m) == 1)) for i in range(5))))
KNOWN = {("placed", "R", "file"): [0, 0, 0, 5, 9, 13, 13, 13, 13, 13, 13], ("placed", "R", "1.05"): [0, 0, 0, 3, 10, 13, 13, 13, 13, 13, 13], ("made", "R", "file"): [10] + [13] * 10, ("made", "R", "1.05"): [13] * 11,          # RR, eye2_sum.print.txt
         ("placed", "F", "file"): [0, 0, 0, 0, 0, 3, 6, 9, 13, 13, 13], ("placed", "F", "1.05"): [0, 0, 0, 0, 0, 0, 5, 12, 13, 13, 13], ("made", "F", "file"): [6] + [13] * 10, ("made", "F", "1.05"): [6] + [13] * 10}   # FF, film2_sum.print.txt
WHOLE = {("placed", "R", "file"): [0, 0, 2, 0, 4, 8, 10, 13, 13, 13, 13], ("placed", "R", "1.05"): [0, 0, 0, 0, 3, 8, 13, 13, 13, 13, 13], ("made", "R", "file"): [9] + [13] * 10, ("made", "R", "1.05"): [11] + [13] * 10,     # FR of swap4_sum.print.txt: the rough's toothpick, the film head
         ("placed", "F", "file"): [0, 0, 0, 1, 5, 9, 13, 13, 13, 13, 13], ("placed", "F", "1.05"): [0, 0, 0, 0, 5, 11, 13, 13, 13, 13, 13], ("made", "F", "file"): [5] + [13] * 10, ("made", "F", "1.05"): [4] + [13] * 10}      # RF of swap4_sum.print.txt: the film's toothpick, the rough head
ok_own = sum(1 for (side, x_, ring), want in KNOWN.items() for k in range(11) if cnt(side, x_, k, ring, None) == want[k]); ok_wh = sum(1 for (side, x_, ring), want in WHOLE.items() for k in range(11) if cnt(side, x_, k, ring, "whole") == want[k])
print("Q1 (the controls: own as RR and FF, 88 of 88; whole as swap4_sum.print.txt's FR and RF, 88 of 88): own %d of 88 | whole %d of 88 : %s" % (ok_own, ok_wh, held(ok_own == 88 and ok_wh == 88)))
CELLS = [(side, x_, k, ring) for side in ("placed", "made") for x_ in "RF" for ring in RINGS for k in range(11)]
Mq = [sum(abs(cnt(s_, x_, k, r_, i) - cnt(s_, x_, k, r_, None)) for s_, x_, k, r_ in CELLS) for i in range(5)]; W = sum(abs(cnt(s_, x_, k, r_, "whole") - cnt(s_, x_, k, r_, None)) for s_, x_, k, r_ in CELLS)
moved = [sum(1 for s_, x_, k, r_ in CELLS if cnt(s_, x_, k, r_, i) != cnt(s_, x_, k, r_, None)) for i in range(5)]
print("the measure over the %d cells: %s | W (the whole swap) %d, cells moved %d" % (len(CELLS), " | ".join("M(%s) %d, cells moved %d" % (PARTS[i], Mq[i], moved[i]) for i in range(5)), W, sum(1 for s_, x_, k, r_ in CELLS if cnt(s_, x_, k, r_, "whole") != cnt(s_, x_, k, r_, None))))
for side in ("placed", "made"):
    cs = [c for c in CELLS if c[0] == side]
    print("   on the %s files alone: %s | W %d" % (side, " | ".join("M(%s) %d" % (PARTS[i], sum(abs(cnt(s_, x_, k, r_, i) - cnt(s_, x_, k, r_, None)) for s_, x_, k, r_ in cs)) for i in range(5)), sum(abs(cnt(s_, x_, k, r_, "whole") - cnt(s_, x_, k, r_, None)) for s_, x_, k, r_ in cs)))
print("Q2 (M(C) = 0: the inside and the rest move no count): M(C) %d : %s" % (Mq[4], held(Mq[4] == 0)))
big = max(Mq); who = [PARTS[i] for i in range(5) if Mq[i] == big]
print("Q3 (the largest M is M(L) or M(X); my one pick L): the largest is M(%s) = %d : %s | as my one pick: %s" % (" and ".join(who), big, held(big > 0 and all(w in ("L", "X") for w in who)), "YES" if who == ["L"] else "NO"))
print("Q4 (the bound %d s; 7 to 13 s expected): %.1f s : %s | root free at the end: %d MB" % (BOUND, time.time() - t00, held(time.time() - t00 < 30), shutil.disk_usage("/").free // (1024 * 1024)))
