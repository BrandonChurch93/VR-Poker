# kinds_sum.py -- the read of the lead's B7103 (1); kinds_words.txt (pushed before this file was written). My sums of row 665 of
# tests/faces.head.vince.test.ts on the PLACED pair, the row's eye, the row's angles, at the file's ring and at 1.05 mm, each tier's
# head with its own toothpick, and with ONE kind of part C alone taken from the other tier. The kinds are the files' own names
# (extras.partNumbers), "mixed" and "no name", as kinds_words.txt wrote the rule before the run. The lines of part5_sum.py that read
# the stick, the rays and the places stand here as they are. No draw, no make, no file written; it prints. No line is cut.
# The film file is 9,989,532 B (spare 10,468 B); the two files are opened for reading only.
# use: bash /dev/shm/fold2_sheet/fold2_capped.sh /dev/shm/join1/kinds_sum.py        (cwd = the clone)
import sys, os, math, time, shutil, signal, hashlib
sys.dont_write_bytecode = True
BOUND = 30; free = shutil.disk_usage("/").free // (1024 * 1024); t00 = time.time()
def stopb(sig, frm):
    print("STOPPED BY THE TOOL'S OWN ALARM AT ITS BOUND OF %d s (%.1f s). What is printed above is all that was read." % (BOUND, time.time() - t00)); sys.stdout.flush(); os._exit(9)
signal.signal(signal.SIGALRM, stopb); signal.alarm(BOUND)
print("kinds_sum.py | the bound %d s | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB" % (BOUND, free, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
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
PATHS = {"R": "public/assets/men/vince-head.rough.glb", "F": "public/assets/men/vince-head.film.glb"}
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
G = dict((t_, M.load(PATHS[t_])) for t_ in "RF"); PK = dict((t_, pick_of(G[t_])) for t_ in "RF"); HD = {}
PN = dict((t_, dict(G[t_]["head"]["node"]["extras"]["partNumbers"])) for t_ in "RF")
for t_ in "RF": print("   the %s file's own names (extras.partNumbers): %s" % (TIER[t_], ", ".join("%s = %s" % (k_, PN[t_][k_]) for k_ in sorted(PN[t_]))))
KNAMES = sorted(set(k_ for t_ in "RF" for k_ in PN[t_] if k_ != "skin"))
GROUPS = ["U", "L", "X", "B"] + KNAMES + ["mixed", "no name"]; NG = len(GROUPS); CK = list(range(4, NG))
def split(g, pn):
    h = g["head"]; nd = h["node"]; part = np.asarray(h["part"]); T = np.asarray(h["T"]).astype(np.int64).reshape(-1, 3); n = len(part)
    behind = np.zeros(n, bool); behind[np.asarray(nd["extras"].get("skinBehindTheLips") or [], dtype=np.int64)] = True
    jaw = np.asarray(g["acc"](h["targets"][list(h["names"]).index("jawOpen")]["POSITION"])).astype(float); step = np.linalg.norm(jaw, axis=1); most = float(step.max())
    pt = part[T]; skin = (pt == pn["skin"]).all(1); one = (pt[:, 0] == pt[:, 1]) & (pt[:, 1] == pt[:, 2]); beh = behind[T].any(1); low = (step[T] >= 0.5 * most).all(1); up = (step[T] < 0.5 * most).all(1)
    grp = np.full(len(T), NG - 2); grp[one & ~skin] = NG - 1
    for k_ in KNAMES:
        if k_ in pn: grp[one & (pt[:, 0] == pn[k_])] = 4 + KNAMES.index(k_)
    grp[skin & beh] = 3; grp[skin & ~beh & up] = 0; grp[skin & ~beh & low] = 1; grp[skin & ~beh & ~up & ~low] = 2
    order = np.argsort(grp, kind="stable"); cuts = [int((grp < i).sum()) for i in range(NG + 1)]
    return T[order], cuts, most
def met(o, d, A, e1, e2, cuts):
    hit, t = rays(o, d, A, e1, e2); m = hit & (t > 1e-6)
    return [bool(m[cuts[i]:cuts[i + 1]].any()) for i in range(NG)]
def places_of(st, r):
    d = st["dir"]; size = math.hypot(d[2], d[0]); u = np.array([-d[2] / size, 0.0, d[0] / size]); v = np.cross(d, u); places = [st["inner"]]
    for a_ in range(12): places.append(st["inner"] + math.cos(a_ * math.pi / 6) * r * u + math.sin(a_ * math.pi / 6) * r * v)
    return places
MET = {}; NTRI = {}
for t_ in "RF":
    g = G[t_]; h = g["head"]; T, cuts, most = split(g, PN[t_]); names = list(h["names"]); NTRI[t_] = [cuts[i + 1] - cuts[i] for i in range(NG)]
    HD[t_] = dict(P0=np.asarray(h["P"], float), T=T, cuts=cuts, names=names, DA=[np.asarray(g["acc"](tg["POSITION"])).astype(float) for tg in h["targets"]])
    print("   the %s file: %s | %d B | sha256 %s | the head %d points, %d triangles | triangles by part and kind: %s | all of C's kinds together %d | its toothpick's rest place (%.3f, %.3f, %.3f) mm" % (TIER[t_], PATHS[t_], os.path.getsize(PATHS[t_]), sha(PATHS[t_]), len(HD[t_]["P0"]), len(T), ", ".join("%s %d" % (GROUPS[i], NTRI[t_][i]) for i in range(NG)), sum(NTRI[t_][i] for i in CK), PK[t_]["rest"][0] * 1000, PK[t_]["rest"][1] * 1000, PK[t_]["rest"][2] * 1000))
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
            MET[(x_, k, ring)] = [dict((t_, met(o, unit(EYE - o), PRE[t_][0], PRE[t_][1], PRE[t_][2], HD[t_]["cuts"])) for t_ in "RF") for o in places_of(st, st["innerRadius"] if ring == "file" else RING)]
    print("   placed own%02d read | %.1f s" % (k, time.time() - t00)); sys.stdout.flush()
OTHER = {"R": "F", "F": "R"}
def flags(x_, k, ring, q):      # q: None own | a kind's place 4..NG-1: that kind alone from the other tier | "C": all of C's kinds | "whole"
    out = []
    for m in MET[(x_, k, ring)]:
        own = m[x_]; oth = m[OTHER[x_]]
        if q == "whole": hid = any(oth)
        elif q == "C": hid = any((oth[i] if i >= 4 else own[i]) for i in range(NG))
        else: hid = any((oth[i] if i == q else own[i]) for i in range(NG))
        out.append(0 if hid else 1)
    return out
cnt = lambda x_, k, ring, q: sum(flags(x_, k, ring, q)); row = lambda x_, ring, q: ",".join(str(cnt(x_, k, ring, q)) for k in range(11)); held = lambda ok: "HELD" if ok else "FELL"
print("######## the counts of OPEN of 13, own00 to own10, the placed pair; each tier's head with its own toothpick; \"K alone\" is that head with its triangles of kind K taken out and the other tier's put in")
for x_ in "RF":
    for ring in RINGS:
        print("   the %s head and toothpick, at %s: own %s | %s | all of C %s | whole %s" % (TIER[x_], RINGSAID[ring], row(x_, ring, None), " | ".join("%s alone %s" % (GROUPS[i], row(x_, ring, i)) for i in CK), row(x_, ring, "C"), row(x_, ring, "whole")))
print("######## which parts and kinds the hid lines meet, the head as it is (a line may meet more than one); lines over the 11 poses and 13 places")
HIDMEET = {}
for x_ in "RF":
    for ring in RINGS:
        ms = [m[x_] for k in range(11) for m in MET[(x_, k, ring)]]; hid = [m for m in ms if any(m)]; HIDMEET[(x_, ring)] = [sum(1 for m in hid if m[i]) for i in range(NG)]
        print("   the %s head and toothpick, at %s: lines %d, hid %d | hid lines that meet %s | hid by one alone: %s" % (TIER[x_], RINGSAID[ring], len(ms), len(hid), ", ".join("%s %d" % (GROUPS[i], HIDMEET[(x_, ring)][i]) for i in range(NG)), ", ".join("%s %d" % (GROUPS[i], sum(1 for m in hid if m[i] and sum(m) == 1)) for i in range(NG))))
OWNK = {("R", "file"): [0, 0, 0, 5, 9, 13, 13, 13, 13, 13, 13], ("R", "1.05"): [0, 0, 0, 3, 10, 13, 13, 13, 13, 13, 13], ("F", "file"): [0, 0, 0, 0, 0, 3, 6, 9, 13, 13, 13], ("F", "1.05"): [0, 0, 0, 0, 0, 0, 5, 12, 13, 13, 13]}          # part5_sum.print.txt, own
CALONE = {("R", "file"): [0, 0, 3, 0, 4, 8, 10, 13, 13, 13, 13], ("R", "1.05"): [0, 0, 0, 0, 3, 8, 13, 13, 13, 13, 13], ("F", "file"): [0, 0, 0, 1, 5, 9, 13, 13, 13, 13, 13], ("F", "1.05"): [0, 0, 0, 0, 5, 11, 13, 13, 13, 13, 13]}       # part5_sum.print.txt, C alone
WHOLE = {("R", "file"): [0, 0, 2, 0, 4, 8, 10, 13, 13, 13, 13], ("R", "1.05"): [0, 0, 0, 0, 3, 8, 13, 13, 13, 13, 13], ("F", "file"): [0, 0, 0, 1, 5, 9, 13, 13, 13, 13, 13], ("F", "1.05"): [0, 0, 0, 0, 5, 11, 13, 13, 13, 13, 13]}        # part5_sum.print.txt, whole
ok = [sum(1 for (x_, ring), want in tab.items() for k in range(11) if cnt(x_, k, ring, q) == want[k]) for tab, q in ((OWNK, None), (CALONE, "C"), (WHOLE, "whole"))]
print("K1 (the controls on the 44 placed cells, as part5_sum.print.txt): own %d of 44 | all of C's kinds together %d of 44 | whole %d of 44 : %s" % (ok[0], ok[1], ok[2], held(ok == [44, 44, 44])))
csum = dict((t_, sum(NTRI[t_][i] for i in CK)) for t_ in "RF")
print("K2 (the kinds add up to part5's C: rough 5,851, film 23,205; \"no name\" 0 on both): rough %d, film %d; no name rough %d, film %d : %s" % (csum["R"], csum["F"], NTRI["R"][NG - 1], NTRI["F"][NG - 1], held(csum["R"] == 5851 and csum["F"] == 23205 and NTRI["R"][NG - 1] == 0 and NTRI["F"][NG - 1] == 0)))
CELLS = [(x_, k, ring) for x_ in "RF" for ring in RINGS for k in range(11)]
Mk = dict((i, sum(abs(cnt(x_, k, r_, i) - cnt(x_, k, r_, None)) for x_, k, r_ in CELLS)) for i in CK); moved = dict((i, sum(1 for x_, k, r_ in CELLS if cnt(x_, k, r_, i) != cnt(x_, k, r_, None))) for i in CK)
MC = sum(abs(cnt(x_, k, r_, "C") - cnt(x_, k, r_, None)) for x_, k, r_ in CELLS)
print("the measure over the %d placed cells: %s | all of C's kinds together %d" % (len(CELLS), " | ".join("M(%s) %d, cells moved %d" % (GROUPS[i], Mk[i], moved[i]) for i in CK), MC))
for x_ in "RF":
    cs = [c for c in CELLS if c[0] == x_]
    print("   on the %s head and toothpick alone: %s" % (TIER[x_], " | ".join("M(%s) %d" % (GROUPS[i], sum(abs(cnt(a_, k, r_, i) - cnt(a_, k, r_, None)) for a_, k, r_ in cs)) for i in CK)))
big = max(Mk.values()); who = [GROUPS[i] for i in CK if Mk[i] == big]
print("K3 (the largest M among C's kinds is a kind of teeth; my one pick teeth_upper): the largest is M(%s) = %d : %s | as my one pick: %s" % (" and ".join(who), big, held(big > 0 and all(w.startswith("teeth") for w in who)), "YES" if who == ["teeth_upper"] else "NO"))
hb = [i for i in CK if ("hair" in GROUPS[i].lower() or "brow" in GROUPS[i].lower())]
if hb: print("K4 (the kinds of hair and of the brows read M 0 and no hid line meets them): %s : %s" % (" | ".join("%s M %d, hid lines that meet it %d" % (GROUPS[i], Mk[i], sum(HIDMEET[key][i] for key in HIDMEET)) for i in hb), held(all(Mk[i] == 0 and sum(HIDMEET[key][i] for key in HIDMEET) == 0 for i in hb))))
else: print("K4 (the kinds of hair and of the brows): the files name no such kind; the line reads nothing")
print("K5 (the bound %d s; 4 to 10 s expected): %.1f s : %s | root free at the end: %d MB" % (BOUND, time.time() - t00, held(time.time() - t00 < 30), shutil.disk_usage("/").free // (1024 * 1024)))
