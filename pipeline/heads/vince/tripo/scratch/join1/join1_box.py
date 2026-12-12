"""join1_box.py -- ONE SUM BY FILE (join1_box_words.txt, pushed before this tool existed; the lead's B6844 (c)): (1) px 382,507 of the
close still at tick 70, read as join1_light.py read its four px; (2) in the mouth's box of the seat (x 599..663, y 355..382), 16 places a
px, at ticks 60, 18, 70, the places and px where the nearest face toward the eye is a joining triangle, on the standing list and on the
made list. Its lines up to the poses are join1_light.py's own (lines 6 to 105, copied). Controls first, else it stops. No make, no draw.
It writes nothing but its print. Ends itself at 120 s."""
import sys, os, glob, json, math, hashlib, shutil, time, resource, signal
sys.dont_write_bytecode = True
free = shutil.disk_usage("/").free // (1024 * 1024); t00 = time.time()
def stop60(sig, frm):
    print("STOPPED BY THE TOOL'S OWN ALARM AT 120 s (%.1f s). What is printed above is all that was read." % (time.time() - t00)); sys.stdout.flush(); os._exit(9)
signal.signal(signal.SIGALRM, stop60); signal.alarm(120)
print("join1_box.py (its first lines are join1_light.py's) | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB" % (free, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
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
# ---------------------------------------------------------------- (3) one px of the close still at tick 70
PXS = [("close", 70, 382, 507, "the second px of 13 levels on that still, not read by join1_light.py")]
def prep(Xw, Tx):
    V = Xw[Tx[:, 0]]; A1 = Xw[Tx[:, 1]] - V; A2 = Xw[Tx[:, 2]] - V; Nx = np.cross(A1, A2); return V, A1, A2, Nx, np.linalg.norm(Nx, axis=1) > 1e-14
def cross(o_, d, pr):
    V, A1, A2, Nx, ar = pr; pv = np.cross(d, A2); det = (A1 * pv).sum(1); good = (np.abs(det) > 1e-18) & ar; iv = np.where(good, 1.0 / np.where(good, det, 1.0), 0.0)
    tv = o_ - V; qv = np.cross(tv, A1); aa = (tv * pv).sum(1) * iv; bb = (qv @ d) * iv; t_ = (A2 * qv).sum(1) * iv
    return good & (aa >= -1e-9) & (bb >= -1e-9) & (aa + bb <= 1 + 1e-9) & (t_ > 0), t_, (Nx @ d) > 0
tag = lambda k_: "%d (%s%s)" % (k_, triname(k_), (", joining" + (", of the seven left" if left7[k_] else ", one the make changes")) if JM[k_] else "")
SUMS = []; okL2 = True; okL4 = True; okL5 = True
print("######## (3) ONE PX, 16 places: the skin point (the nearest face toward the eye), and the top light's ray to it from (%.2f, %.2f, %.2f)" % tuple(L))
for view, t, X0, Y0, why in PXS:
    c = SEAT if view == "seat" else CLOSE; f_, r_, u_, tn_ = c; Xw = POSE[t]; PR = (prep(Xw, T0), prep(Xw, T2)); nsk = 0; same = 0; jS = 0; jM = 0; jbad = 0; dark = [0, 0]; gaps = []; nbdiff = 0; lit = [0, 0]
    print("   ---- %s still, tick %d, px %d,%d (%s)" % (view, t, X0, Y0, why))
    for iy in range(4):
        for ix in range(4):
            x_ = X0 + 0.125 + 0.25 * ix; y_ = Y0 + 0.125 + 0.25 * iy; d = f_ + (2 * x_ / WP - 1) * tn_ * WP / HP * r_ + (1 - 2 * y_ / HP) * tn_ * u_; d = d / np.linalg.norm(d); say = []; ks = []; kbs = []
            for li, pr in enumerate(PR):
                hit, t_, away = cross(eye, d, pr); nr = hit & ~away
                if not nr.any(): say.append("no face toward the eye"); ks.append(-1); kbs.append(-2); continue
                k = int(np.argmin(np.where(nr, t_, np.inf))); S = eye + d * float(t_[k]); tol = bool(pr[3][k] @ (L - S) > 0); dl = S - L; dist = float(np.linalg.norm(dl)); dl = dl / dist
                h2, t2, away2 = cross(L, dl, pr); bef = h2 & (t2 < dist - 1e-6); backs = bef & away2; nb = int(backs.sum()); kb = int(np.argmin(np.where(backs, t2, np.inf))) if nb else -1
                jc = [int(c_) for c_ in np.nonzero(bef & JM)[0]]; ks.append(k); kbs.append(kb)
                if li == 0:
                    if set(rowname(r__) for r__ in T0[k]) <= set(["skin", "hidden skin"]): nsk += 1
                    if jc: jS += 1; gaps += [(dist - float(t2[c_])) * 1000 for c_ in jc]
                else:
                    if jc: jM += 1
                    if any(not left7[c_] for c_ in jc): jbad += 1
                if (not tol) or nb: dark[li] += 1
                if tol and not nb: lit[li] += 1
                say.append("skin point on %s, its face toward the light %s, backs before it %d, the nearest to the light %s, joining crossed before it: %s"
                           % (tag(k), "YES" if tol else "NO", nb, ("%s %.2f mm before the skin" % (tag(kb), (dist - float(t2[kb])) * 1000)) if nb else "none", "; ".join("%s, %s the light, %.2f mm before the skin" % (tag(c_), "away from" if away2[c_] else "toward", (dist - float(t2[c_])) * 1000) for c_ in jc) if jc else "none"))
            if ks[0] == ks[1] and ks[0] >= 0: same += 1
            if kbs[0] != kbs[1]: nbdiff += 1
            print("      x %.3f, y %.3f | STANDING: %s | MADE: %s | the nearest back one triangle on both lists: %s" % (x_, y_, say[0], say[1], "YES" if kbs[0] == kbs[1] and kbs[0] >= 0 else ("NONE ON BOTH" if kbs[0] == kbs[1] else "NO")))
    gs = np.sort(gaps)
    print("      IN ONE LINE, px %d,%d: skin or hidden skin nearest the eye on the standing list at %d of 16 places; the same triangle on both lists at %d | a joining triangle crossed before the skin point: STANDING %d of 16 places (how far before the skin, mm: %s), MADE %d of 16 (one not of the seven left: %d) | the nearest back differs between the lists at %d of 16 | the skin point's face away from the light or a back before it: STANDING %d, MADE %d of 16 | the point's face toward the light and no back before it: STANDING %d, MADE %d"
          % (X0, Y0, nsk, same, jS, ("the least %.2f, the greatest %.2f" % (gs[0], gs[-1])) if len(gs) else "none", jM, jbad, nbdiff, dark[0], dark[1], lit[0], lit[1]))
    SUMS.append((jS, jM, jbad)); okL2 = okL2 and nsk == 16 and same == 16; okL4 = okL4 and nbdiff == 0; okL5 = okL5 and dark[0] >= 12 and dark[1] >= 12
print("      C2 by those rows: on the standing list a face that is not skin or hidden skin nearest the eye at %d of 16 places (the rows above name it) | the light's ray meets a joining triangle before the skin point: STANDING %d, MADE %d of 16" % (16 - nsk, jS, jM))
# ---------------------------------------------------------------- (4) the box of the seat
X0b, X1b, Y0b, Y1b = 599, 663, 355, 382; f_, r_, u_, tn_ = SEAT
gx, gy, ox, oy = np.meshgrid(np.arange(X0b, X1b + 1), np.arange(Y0b, Y1b + 1), np.arange(4), np.arange(4), indexing="ij"); gx = gx.ravel(); gy = gy.ravel()
xs_ = gx + 0.125 + 0.25 * ox.ravel(); ys_ = gy + 0.125 + 0.25 * oy.ravel()
DB = f_[None] + ((2 * xs_ / WP - 1) * tn_ * WP / HP)[:, None] * r_[None] + ((1 - 2 * ys_ / HP) * tn_)[:, None] * u_[None]; DB = DB / np.linalg.norm(DB, axis=1)[:, None]
def meetsJ(D, pr):
    V, A1, A2, Nx, ar = pr; out = np.zeros(len(D), bool); tv = eye - V; qv = np.cross(tv, A1); t0_ = (A2 * qv).sum(1)
    for s_ in range(0, len(D), 4096):
        Dc = D[s_:s_ + 4096]; pv = np.cross(Dc[:, None, :], A2[None, :, :]); det = (A1[None] * pv).sum(2); good = (np.abs(det) > 1e-18) & ar[None]; iv = np.where(good, 1.0 / np.where(good, det, 1.0), 0.0)
        aa = (tv[None] * pv).sum(2) * iv; bb = (Dc @ qv.T) * iv; t_ = t0_[None] * iv
        out[s_:s_ + 4096] = (good & (aa >= -1e-9) & (bb >= -1e-9) & (aa + bb <= 1 + 1e-9) & (t_ > 0) & ~((Dc @ Nx.T) > 0)).any(1)
    return out
THREE = {60: (612, 374), 18: (605, 368), 70: (603, 369)}; CUTB = 40; okC3 = True; okC4 = True; okC5 = True
print("######## (4) THE BOX of the seat: x %d..%d, y %d..%d, both ends in: %d px, 16 places a px: %d places | joining triangles: %d on the standing list, of them with an area on the made list (the seven left): %d"
      % (X0b, X1b, Y0b, Y1b, (X1b - X0b + 1) * (Y1b - Y0b + 1), len(DB), int(JM.sum()), int(left7.sum())))
for t in (60, 18, 70):
    Xw = POSE[t]
    for li, (nm_, Tx) in enumerate((("STANDING", T0), ("MADE", T2))):
        prF = prep(Xw, Tx); prJ = prep(Xw, Tx[JI]); cand = np.nonzero(meetsJ(DB, prJ))[0]; per = {}; tri = {}; chg = 0
        for ci in cand:
            hit, t_, away = cross(eye, DB[ci], prF); nr = hit & ~away
            if not nr.any(): continue
            k = int(np.argmin(np.where(nr, t_, np.inf)))
            if JM[k]:
                per[(int(gx[ci]), int(gy[ci]))] = per.get((int(gx[ci]), int(gy[ci])), 0) + 1; tri[k] = tri.get(k, 0) + 1
                if li == 1 and not left7[k]: chg += 1
        npl = sum(per.values()); keys = sorted(per, key=lambda q_: (q_[1], q_[0])); tx, ty = THREE[t]; own = per.get((tx, ty), 0)
        print("   tick %d, %s: places whose ray meets a joining triangle facing the eye at all: %d | PLACES WHERE A JOINING TRIANGLE IS THE NEAREST: %d of %d | PX WITH AT LEAST ONE SUCH PLACE: %d of %d (with 8 or more of 16: %d) | by triangle: %s | the px (x,y: places of 16), in reading order: %s%s | the seat's px that differs at this tick, %d,%d: %d of 16%s"
              % (t, nm_, len(cand), npl, len(DB), len(per), (X1b - X0b + 1) * (Y1b - Y0b + 1), sum(1 for v_ in per.values() if v_ >= 8), "; ".join("%s: %d" % (tag(k_), tri[k_]) for k_ in sorted(tri)) or "none",
                 "; ".join("%d,%d: %d" % (q_[0], q_[1], per[q_]) for q_ in keys[:CUTB]) or "none", (" ... (HERE THE LIST IS CUT: the first %d of %d px)" % (CUTB, len(keys))) if len(keys) > CUTB else "", tx, ty, own,
                 (" | on triangles the make changes: %d" % chg) if li == 1 else ""))
        if li == 0: okC3 = okC3 and npl <= 12 and len(per) <= 6
        else: okC4 = okC4 and chg == 0 and npl <= 6
        okC5 = okC5 and own == 0
print("######## THE FORECAST (join1_box_words.txt, not reworded): C3 the box, standing, each tick: places 0 to 12, px 0 to 6: %s | C4 the box, made: none on a triangle the make changes, 0 to 6 places on the seven left: %s | C5 the seat's three px hold 0 such places on both lists: %s | C2 is read in the rows of (3) above"
      % ("HELD" if okC3 else "FELL", "HELD" if okC4 else "FELL", "HELD" if okC5 else "FELL"))
signal.alarm(0)
print("######## ended in %.1f s (the alarm stood at 120 s) | the tool's peak of memory (ru_maxrss): %d MB | root free %d MB, /dev/shm %d MB | nothing was written but this print"
      % (time.time() - t00, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024, shutil.disk_usage("/").free // (1024 * 1024), shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
