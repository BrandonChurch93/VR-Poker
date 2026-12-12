"""join1_three.py -- ONE SUM BY FILE (join1_three_words.txt, pushed before this tool existed; the lead's B6851 (6)): the seat's three px
that differ between the standing list and the made list (612,374 at tick 60; 605,368 at tick 18; 603,369 at tick 70), each at its middle
and at the 16 places, on both lists: the triangle nearest the eye, and the top light's ray to that point. Its lines down to the poses are
join1_box.py's own (lines 6 to 105 and 108 to 114, copied; line 12 names this file). Controls first, else it stops. No make, no draw.
It writes nothing but its print. Ends itself at 120 s."""
import sys, os, glob, json, math, hashlib, shutil, time, resource, signal
sys.dont_write_bytecode = True
free = shutil.disk_usage("/").free // (1024 * 1024); t00 = time.time()
def stop60(sig, frm):
    print("STOPPED BY THE TOOL'S OWN ALARM AT 120 s (%.1f s). What is printed above is all that was read." % (time.time() - t00)); sys.stdout.flush(); os._exit(9)
signal.signal(signal.SIGALRM, stop60); signal.alarm(120)
print("join1_three.py (its first lines are join1_box.py's) | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB" % (free, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
if free < 1640: print("NOT RUN: root's free disk reads under 1,640 MB."); sys.exit(3)
import numpy as np
sys.path.insert(0, "/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo")
import mouth_read as M
glb = "public/assets/men/vince-head.film.glb"; laugh = "/tmp/vh/pw/laugh.film.json"; O = "/dev/shm/join1"; OUT = O + "/pair"; third = O + "/join1_ray3.print.txt"
t92 = "/dev/shm/lip11/mb/tick92.pose.json"; tj = "pipeline/heads/vince/tripo/tripo.json"; rest = "/tmp/vh/joinrest/L_C_film/restb.film.json"
FOUR = [37998, 37999, 38004, 38006]; INF = float("inf")
gbb = lambda x: hashlib.sha1(b"blob %d\0" % len(x) + x).hexdigest(); gb = lambda p: gbb(open(p, "rb").read())
# ---------------------------------------------------------------- (0) the files
g = M.load(glb); h = g["head"]; j = g["json"]; at = j["meshes"][h["node"]["mesh"]]["primitives"][0]["attributes"]
P0 = np.asarray(h["P"], float); T0 = np.asarray(h["T"]).astype(np.int64).reshape(-1, 3); part = np.asarray(h["part"]).astype(int); UV = np.asarray(g["acc"](at["TEXCOORD_0"])).astype(float)
DA = np.stack([np.asarray(g["acc"](tg["POSITION"])).astype(float) for tg in h["targets"]]); N = len(P0); names = list(h["names"]); num = h["node"]["extras"]["partNumbers"]; sk = num["skin"]; mi = num["mouth_interior"]
ga = M.load(glb)["head"]; P0b = np.asarray(ga["P"], float); T0b = np.asarray(ga["T"]).astype(np.int64).reshape(-1, 3)
inv = dict((v_, k_) for k_, v_ in num.items()); OTH = {}; OTHSAY = []
def quat(q):
    x, y, z, w = q; return np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])
for nm_ in ("eyeball_L", "eyeball_R", "toothpick"):
    try:
        dm = g[nm_]; nd = dm["node"]; Mloc = np.eye(4); Mloc[:3, :3] = quat(nd["rotation"]) if "rotation" in nd else np.eye(3); Mloc[:3, 3] = nd.get("translation", [0, 0, 0])
        if "scale" in nd or "matrix" in nd or "skin" in nd: raise ValueError("its node has a scale, a matrix or a skin")
        OTH[nm_] = (np.asarray(dm["P"], float), np.asarray(dm["T"]).astype(np.int64).reshape(-1, 3), Mloc); OTHSAY.append("%s rows %d triangles %d" % (nm_, len(dm["P"]), len(OTH[nm_][1])))
    except Exception as ex_: OTHSAY.append("%s NOT READ (%s: %s)" % (nm_, type(ex_).__name__, ex_))
kids = [j["nodes"][c_].get("name") for c_ in h["node"].get("children", [])]
found = sorted(glob.glob(OUT + "/*.vince-head.film.seven.glb"))
print("######## (0) THE FILES: the standing head %s blob %s, rows %d, triangles %d | the third sum's print %s blob %s | files in %s whose name ends .vince-head.film.seven.glb: %d" % (glb, gb(glb), N, len(T0), third, gb(third), OUT, len(found)))
if len(found) != 1: print("STOP: the made file is not found as one file."); sys.exit(4)
path = found[0]; raw2 = open(path, "rb").read(); sha2 = hashlib.sha256(raw2).hexdigest(); nameok = os.path.basename(path).split(".")[0] == sha2
gm = M.load(path)["head"]; P2 = np.asarray(gm["P"], float); T2 = np.asarray(gm["T"]).astype(np.int64).reshape(-1, 3)
three = (T2[:, 0] != T2[:, 1]) & (T2[:, 1] != T2[:, 2]) & (T2[:, 0] != T2[:, 2]); dead2 = ~three
shapeok = T2.shape == T0.shape and T0b.shape == T0.shape and P2.shape == P0.shape and P0b.shape == P0.shape
liveSame = shapeok and bool((T2[three] == T0[three]).all()); samePts = shapeok and bool((P2 == P0).all()) and bool((P0b == P0).all()); sameA2 = shapeok and bool((T0b == T0).all())
print("   the made file %s | %d B | blob %s | the sha256 of its bytes is its name: %s | its points are the standing file's: %s | triangles with a row named twice: %d (the make's print: 80) | every other triangle is the standing list's own triangle of that number: %s | the standing head read a second time gives the same list and points: %s"
      % (path, len(raw2), gbb(raw2), "YES" if nameok else "NO", "YES" if samePts else "NO", int(dead2.sum()), "YES" if liveSame else "NO", "YES" if sameA2 else "NO"))
if not (nameok and liveSame and samePts and sameA2 and int(dead2.sum()) == 80): print("STOP: a control of the files fell. Nothing is read."); sys.exit(5)
del raw2
uq, cn = np.unique(UV, axis=0, return_counts=True); top = uq[int(np.argmax(cn))]; parked = (np.abs(UV - top) < 1e-9).all(1); hid = (part == sk) & parked
JM = hid[T0].any(1) & (part[T0] == mi).any(1); JI = np.nonzero(JM)[0]
print("   THE JOINING TRIANGLES by the rule of join1_make.py: %d (the words: 87): %s | of them with a row named twice on the made file: %d | triangles with a row named twice that are no joining triangle: %d" % (len(JI), "YES" if len(JI) == 87 else "NO", int(dead2[JI].sum()), int((dead2 & ~JM).sum())))
if len(JI) != 87: print("STOP: the count of the joining triangles is not the words'."); sys.exit(6)
print("   THE OTHER MESHES of the file, read at the file's own place under the node \"head\" (its children by the file: %s): %s" % (", ".join(str(k_) for k_ in kids), " | ".join(OTHSAY)))
rowname = lambda r_: "hidden skin" if hid[r_] else str(inv.get(int(part[r_]), int(part[r_]))); triname = lambda k_: "+".join(sorted(set(rowname(r_) for r_ in T0[k_])))
# ---------------------------------------------------------------- (1) the rays
def moved(w):
    D = np.zeros((N, 3))
    for k_, v in w.items():
        if v and k_ in names: D += v * DA[names.index(k_)]
    return D
world = lambda Q, Mw: Q @ Mw[:3, :3].T + Mw[:3, 3]
WP, HP = 1280, 720; eye = np.array([0, 1.25, 0.898])
def cam(target, fov):
    fw_ = np.array(target, float) - eye; fw_ /= np.linalg.norm(fw_); rr_ = np.cross(fw_, [0, 1, 0]); rr_ /= np.linalg.norm(rr_); return fw_, rr_, np.cross(rr_, fw_), math.tan(math.radians(fov) / 2)
SEAT = cam([-0.859, 1.23, 0], 70); CLOSE = cam([-0.827, 1.26, 0], 13.3)
def px(Q, c=SEAT):
    f_, r_, u_, t_ = c; v = Q - eye; Z = v @ f_; return np.stack([(v @ r_ / Z / (t_ * WP / HP) + 1) / 2 * WP, (1 - v @ u_ / Z / t_) / 2 * HP], -1), Z
L = np.array([0 + -1 * 0.76, 2.6 - (2.6 - (1.53 + 0.08)) + 0.9, 0 + 0 * 0.76]); bary = [(a_ / 10.0, b_ / 10.0) for a_ in range(11) for b_ in range(11 - a_)]
def eyecross(d, Xw, Tx):
    V = Xw[Tx[:, 0]]; A1 = Xw[Tx[:, 1]] - V; A2 = Xw[Tx[:, 2]] - V; Nx = np.cross(A1, A2); ar = np.linalg.norm(Nx, axis=1) > 1e-14
    pv = np.cross(d, A2); det = (A1 * pv).sum(1); good = (np.abs(det) > 1e-18) & ar; iv = np.where(good, 1.0 / np.where(good, det, 1.0), 0.0)
    tv = eye - V; qv = np.cross(tv, A1); aa = (tv * pv).sum(1) * iv; bb = (qv @ d) * iv; t_ = (A2 * qv).sum(1) * iv
    return good & (aa >= -1e-9) & (bb >= -1e-9) & (aa + bb <= 1 + 1e-9) & (t_ > 0), t_, (Nx @ d) < 0
cnt = lambda lst: "; ".join("%s on %d" % (k_, lst.count(k_)) for k_ in sorted(set(lst))) if lst else "none"
dlg = json.load(open(laugh)); Ml = np.array(dlg["world"], float).reshape(4, 4).T; Pw5 = world(P0 + moved(dict(dlg["shapes"])), Ml)
LINES = [json.loads(ln) for ln in open(O + "/S_film/weights.jsonl")]; ROWS = [1689, 1767, 1776, 1870]
def tickdata(t):
    c = [d_ for d_ in LINES if d_["cell"].endswith("close_laugh_t%d.png" % t)][0]; s = [d_ for d_ in LINES if d_["cell"].endswith("seat_laugh_t%d.png" % t)][0]
    keys = sorted(set(c["shapes"]) | set(s["shapes"])); wdf = max(abs(float(c["shapes"].get(k_, 0)) - float(s["shapes"].get(k_, 0))) for k_ in keys)
    tgt = np.array([c["foldRead"]["fourPx"][str(r_)] for r_ in ROWS] + [s["foldRead"]["fourPx"][str(r_)] for r_ in ROWS], float)
    return dict(s["shapes"]), tgt, wdf, (c["foldRead"].get("camFov"), s["foldRead"].get("camFov"), c.get("tick"))
def rod(w3):
    th = float(np.linalg.norm(w3))
    if th < 1e-15: return np.eye(3)
    k = w3 / th; K = np.array([[0, -k[2], k[1]], [k[2], 0, -k[0]], [-k[1], k[0], 0]]); return np.eye(3) + math.sin(th) * K + (1 - math.cos(th)) * (K @ K)
def fit(t, start):
    w, tgt, wdf, info = tickdata(t); Q = world(P0 + moved(w), Ml); c0 = Q[ROWS].mean(0)
    place = lambda p, X: (X - c0) @ rod(p[:3]).T + c0 + p[3:]
    def res(p):
        X = place(p, Q[ROWS]); return np.concatenate([px(X, CLOSE)[0], px(X, SEAT)[0]]).ravel() - tgt.ravel()
    p = np.array(start, float); lam = 1e-3; r0 = res(p)
    for it in range(200):
        J = np.stack([(res(p + dp) - r0) / 1e-7 for dp in np.eye(6) * 1e-7], 1); A_ = J.T @ J; step = np.linalg.solve(A_ + lam * np.diag(np.diag(A_) + 1e-12), -J.T @ r0); r1 = res(p + step)
        if (r1 @ r1) < (r0 @ r0): p = p + step; done = abs((r0 @ r0) - (r1 @ r1)) < 1e-16; r0 = r1; lam = max(lam / 10, 1e-12)
        else: lam *= 10; done = lam > 1e8
        if done: break
    rr2 = r0.reshape(8, 2); left = float(np.hypot(rr2[:, 0], rr2[:, 1]).max())
    return place(p, Q), left, wdf, info, it + 1
# ---------------------------------------------------------------- (2) the poses, each by its source
left7 = JM & ~dead2; POSE = {}; okf = True
print("######## (2) THE POSES: tick 60 by %s (blob %s), its shapes in its own world; ticks 18 and 70 by the fourth draw's weights (%s, blob %s) and the head's place fitted to the drawer's own px of the four skin points (close and seat)" % (laugh, gb(laugh), O + "/S_film/weights.jsonl", gb(O + "/S_film/weights.jsonl")))
for t in (60, 18, 70):
    Pf, left, wdf, info, its = fit(t, [0, 0, 0, 0, 0, 0]); okt = left <= 0.05 and wdf <= 1e-4; okf = okf and okt; POSE[t] = Pw5 if t == 60 else Pf
    print("   tick %d (the page's tick %s): the fit from the file's world, %d steps: THE LEFTOVER %.3f px (no more than 0.05: %s) | the close and the seat line carry the same weights (greatest difference %.5f): %s | fitted rows at most %.4f mm from the file's world with the pose file's shapes | used below: %s"
          % (t, info[2], its, left, "YES" if left <= 0.05 else "NO", wdf, "YES" if wdf <= 1e-4 else "NO", float(np.linalg.norm(Pf - Pw5, axis=1).max()) * 1000, "the pose file's own world and shapes" if t == 60 else "the fitted place and the draw's weights"))
if not okf: print("A CONTROL DOES NOT HOLD. The tool stops here. | %.1f s" % (time.time() - t00)); sys.exit(10)
def prep(Xw, Tx):
    V = Xw[Tx[:, 0]]; A1 = Xw[Tx[:, 1]] - V; A2 = Xw[Tx[:, 2]] - V; Nx = np.cross(A1, A2); return V, A1, A2, Nx, np.linalg.norm(Nx, axis=1) > 1e-14
def cross(o_, d, pr):
    V, A1, A2, Nx, ar = pr; pv = np.cross(d, A2); det = (A1 * pv).sum(1); good = (np.abs(det) > 1e-18) & ar; iv = np.where(good, 1.0 / np.where(good, det, 1.0), 0.0)
    tv = o_ - V; qv = np.cross(tv, A1); aa = (tv * pv).sum(1) * iv; bb = (qv @ d) * iv; t_ = (A2 * qv).sum(1) * iv
    return good & (aa >= -1e-9) & (bb >= -1e-9) & (aa + bb <= 1 + 1e-9) & (t_ > 0), t_, (Nx @ d) > 0
tag = lambda k_: "%d (%s%s)" % (k_, triname(k_), (", joining" + (", of the seven left" if left7[k_] else ", one the make changes")) if JM[k_] else "")
# ---------------------------------------------------------------- (3) the seat's three px, the middle and 16 places
PXS = [("seat", 60, 612, 374), ("seat", 18, 605, 368), ("seat", 70, 603, 369)]
skinlike = lambda k_: set(rowname(r__) for r__ in T0[k_]) <= set(["skin", "hidden skin"])
def one(x_, y_, c, PR):
    f_, r_, u_, tn_ = c; d = f_ + (2 * x_ / WP - 1) * tn_ * WP / HP * r_ + (1 - 2 * y_ / HP) * tn_ * u_; d = d / np.linalg.norm(d); out = []
    for pr in PR:
        hit, t_, away = cross(eye, d, pr); nr = hit & ~away
        if not nr.any(): out.append(None); continue
        k = int(np.argmin(np.where(nr, t_, np.inf))); S = eye + d * float(t_[k]); tol = bool(pr[3][k] @ (L - S) > 0); dl = S - L; dist = float(np.linalg.norm(dl)); dl = dl / dist
        h2, t2, away2 = cross(L, dl, pr); bef = h2 & (t2 < dist - 1e-6); backs = bef & away2; nb = int(backs.sum()); kb = int(np.argmin(np.where(backs, t2, np.inf))) if nb else -1
        jc = [(int(c_), bool(away2[c_]), (dist - float(t2[c_])) * 1000) for c_ in np.nonzero(bef & JM)[0]]
        out.append(dict(k=k, tol=tol, nb=nb, kb=kb, kbgap=((dist - float(t2[kb])) * 1000) if nb else 0.0, jc=jc, dark=(not tol) or nb > 0))
    return out
def sayside(r):
    if r is None: return "no face toward the eye"
    return "nearest the eye %s, its face toward the light %s, backs before it %d, the nearest to the light %s, joining met before it: %s" % (
        tag(r["k"]), "YES" if r["tol"] else "NO", r["nb"], ("%s %.2f mm before the point" % (tag(r["kb"]), r["kbgap"])) if r["nb"] else "none",
        "; ".join("%s, %s the light, %.2f mm before the point" % (tag(c_), "away from" if a_ else "toward", g_) for c_, a_, g_ in r["jc"]) or "none")
def differs(a, b):
    if a is None or b is None: return [] if a is b else ["a face on one list alone"]
    w = []
    if a["k"] != b["k"]: w.append("the nearest triangle")
    if bool(a["jc"]) != bool(b["jc"]): w.append("a joining triangle before the point")
    if a["dark"] != b["dark"]: w.append("shaded or lit")
    if a["kb"] != b["kb"]: w.append("the nearest back")
    return w
RES = {}
print("######## (3) THE SEAT'S THREE PX, each at its middle and at 16 places: (i) the triangle nearest the eye, (ii) the top light's ray to that point from (%.2f, %.2f, %.2f); the head's mesh alone" % tuple(L))
for view, t, X0, Y0 in PXS:
    c = SEAT; Xw = POSE[t]; PR = (prep(Xw, T0), prep(Xw, T2))
    print("   ---- %s still, tick %d, px %d,%d" % (view, t, X0, Y0))
    mid = one(X0 + 0.5, Y0 + 0.5, c, PR); dm_ = differs(mid[0], mid[1])
    print("      THE MIDDLE x %.3f, y %.3f | STANDING: %s | MADE: %s | differs between the lists in: %s" % (X0 + 0.5, Y0 + 0.5, sayside(mid[0]), sayside(mid[1]), ", ".join(dm_) or "NOTHING THIS SUM READS"))
    rows = []
    for iy in range(4):
        for ix in range(4):
            x_ = X0 + 0.125 + 0.25 * ix; y_ = Y0 + 0.125 + 0.25 * iy; r = one(x_, y_, c, PR); dd = differs(r[0], r[1]); rows.append((r, dd))
            print("      x %.3f, y %.3f | STANDING: %s | MADE: %s | differs in: %s" % (x_, y_, sayside(r[0]), sayside(r[1]), ", ".join(dd) or "nothing"))
    have = [r for r, dd in rows if r[0] is not None and r[1] is not None]; nS = [r[0]["k"] for r, dd in rows if r[0] is not None]; nM = [r[1]["k"] for r, dd in rows if r[1] is not None]
    same = sum(1 for r in have if r[0]["k"] == r[1]["k"]); skS = sum(1 for k_ in nS if skinlike(k_)); skM = sum(1 for k_ in nM if skinlike(k_)); joS = sum(1 for k_ in nS if JM[k_]); joM = sum(1 for k_ in nM if JM[k_])
    jS = sum(1 for r in have if r[0]["jc"]); jM = sum(1 for r in have if r[1]["jc"]); gs = sorted(g_ for r in have for c_, a_, g_ in r[0]["jc"]); dkS = sum(1 for r in have if r[0]["dark"]); dkM = sum(1 for r in have if r[1]["dark"])
    shd = sum(1 for r in have if r[0]["dark"] != r[1]["dark"]); anyd = sum(1 for r, dd in rows if dd); n37954 = nS.count(37954)
    print("      IN ONE LINE, px %d,%d, tick %d, the 16 places: (i) NEAREST THE EYE: one triangle on both lists at %d of 16 | STANDING: skin or hidden skin at %d, a joining triangle at %d (37954 at %d): %s | MADE: skin or hidden skin at %d, a joining triangle at %d: %s"
          % (X0, Y0, t, same, skS, joS, n37954, cnt([tag(k_) for k_ in nS]), skM, joM, cnt([tag(k_) for k_ in nM])))
    print("         (ii) THE LIGHT'S RAY meets a joining triangle before the point: STANDING %d of 16 (how far before, mm: %s), MADE %d of 16 | shaded by this sum (the face away from the light or a back before it): STANDING %d, MADE %d of 16 | places shaded on one list and lit on the other: %d | places where anything this sum reads differs between the lists: %d of 16"
          % (jS, ("the least %.2f, the greatest %.2f" % (gs[0], gs[-1])) if gs else "none", jM, dkS, dkM, shd, anyd))
    midsame = mid[0] is not None and mid[1] is not None and mid[0]["k"] == mid[1]["k"]; midskin = midsame and skinlike(mid[0]["k"])
    print("         THE MIDDLE: one triangle on both lists: %s (%s) | the light's ray meets a joining triangle before the point: STANDING %s, MADE %s | shaded by this sum: STANDING %s, MADE %s"
          % ("YES" if midsame else "NO", ("skin or hidden skin" if midskin else "not skin") if midsame else "see its row", "NO FACE" if mid[0] is None else ("YES" if mid[0]["jc"] else "NO"), "NO FACE" if mid[1] is None else ("YES" if mid[1]["jc"] else "NO"),
             "NO FACE" if mid[0] is None else ("YES" if mid[0]["dark"] else "NO"), "NO FACE" if mid[1] is None else ("YES" if mid[1]["dark"] else "NO")))
    RES[t] = dict(same=same, skS=skS, skM=skM, joS=joS, joM=joM, jS=jS, jM=jM, dkS=dkS, dkM=dkM, n37954=n37954, midsame=midsame, midskin=midskin, n=len(have),
                  midj=(bool(mid[0]["jc"]) if mid[0] is not None else None, bool(mid[1]["jc"]) if mid[1] is not None else None))
a = RES[60]; b = RES[18]; c3 = RES[70]
T2ok = a["n"] == 16 and a["same"] == 16 and a["skS"] == 16 and a["jS"] == 6 and a["jM"] == 0 and a["midskin"] and a["midj"] == (False, False)
T3i = b["n"] == 16 and b["n37954"] == 1 and b["skS"] == 15 and b["skM"] == 16 and b["midskin"]; T3ii = 2 <= b["jS"] <= 12 and b["jM"] == 0
T4i = c3["n"] == 16 and c3["same"] == 16 and c3["skS"] == 16 and c3["midskin"]; T4ii = 1 <= c3["jS"] <= 12 and c3["jM"] == 0
T5ok = all(RES[t_]["dkS"] >= 12 and RES[t_]["dkM"] >= 12 for t_ in (60, 18, 70))
print("######## THE FORECAST (join1_three_words.txt, not reworded): T2 px 612,374 (16 places as before; the middle one skin triangle, no joining triangle on the ray on either list): %s | T3 (i) px 605,368 (37954 at 1 and skin at 15 on the standing list, skin at 16 on the made, the middle one skin triangle): %s | T3 (ii) (the ray: standing 2 to 12, made 0): %s | T4 (i) px 603,369 (one triangle on both lists at 16 and at the middle, skin): %s | T4 (ii) (the ray: standing 1 to 12, made 0): %s | T5 (12 or more of 16 shaded on both lists at each px): %s"
      % ("HELD" if T2ok else "FELL", "HELD" if T3i else "FELL", "HELD" if T3ii else "FELL", "HELD" if T4i else "FELL", "HELD" if T4ii else "FELL", "HELD" if T5ok else "FELL"))
signal.alarm(0)
print("######## ended in %.1f s (the alarm stood at 120 s) | the tool's peak of memory (ru_maxrss): %d MB | root free %d MB, /dev/shm %d MB | nothing was written but this print"
      % (time.time() - t00, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024, shutil.disk_usage("/").free // (1024 * 1024), shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
