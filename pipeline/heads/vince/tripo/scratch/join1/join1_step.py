"""join1_step.py -- ONE READING on the second trial film file of "join 1" (the seven left): how far the nearest back face of "head"
steps on the top light's rays (join1_step_words.txt, pushed before this tool existed; the lead's B6756; a second process, NOT RUN
WITHOUT THE LEAD'S WORD). No make: it reads the standing film head (twice) and the made file in /dev/shm/join1/pair/. The third sum's
rays (join1_ray3.py and join1_seven.py, copied), nine poses each by its source. On each ray the nearest back face to the light is
found on the standing list (A), on the standing list of a second read (A2) and on the made file's list (B). Controls first; the
standing file against itself must give 0 rays and 0.00 mm at all nine poses, else the tool stops and prints no number of the made
file. It ends itself at 60 s by its own alarm. It writes nothing but its print. No draw, no test, no pin, no bar."""
import sys, os, glob, json, math, hashlib, shutil, time, resource, signal
sys.dont_write_bytecode = True
free = shutil.disk_usage("/").free // (1024 * 1024); t00 = time.time()
def stop60(sig, frm):
    print("STOPPED BY THE TOOL'S OWN ALARM AT 60 s (%.1f s). What is printed above is all that was read." % (time.time() - t00)); sys.stdout.flush(); os._exit(9)
signal.signal(signal.SIGALRM, stop60); signal.alarm(60)
print("join1_step.py | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB" % (free, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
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
def lists(Pw, Tx):
    V = Pw[Tx[:, 0]]; A1 = Pw[Tx[:, 1]] - V; A2 = Pw[Tx[:, 2]] - V; Nx = np.cross(A1, A2); return V, A1, A2, (np.linalg.norm(Nx, axis=1) > 1e-14) & ((Nx * (V - L)).sum(1) > 0)
def near(d, cand, lst):
    V, A1, A2, okb = lst; e1 = A1[cand]; e2 = A2[cand]; pv = np.cross(d, e2); det = (e1 * pv).sum(1); good = np.abs(det) > 1e-18; inv = np.where(good, 1.0 / np.where(good, det, 1.0), 0.0)
    tv = L - V[cand]; qv = np.cross(tv, e1); aa = (tv * pv).sum(1) * inv; bb = (qv @ d) * inv; t_ = (e2 * qv).sum(1) * inv
    return good & (aa >= -1e-9) & (bb >= -1e-9) & (aa + bb <= 1 + 1e-9) & (t_ > 0) & okb[cand], t_
def rayset(Pw):
    SA = lists(Pw, T0); SA2 = lists(Pw, T0b); SB = lists(Pw, T2); V0, E1, E2 = SA[0], SA[1], SA[2]; live = np.linalg.norm(np.cross(E1, E2), axis=1) > 1e-14
    f = Pw.mean(0) - L; f /= np.linalg.norm(f); ax = np.array([0, 0, 1.0]) if abs(f[1]) > 0.9 else np.array([0, 1.0, 0]); r = np.cross(f, ax); r /= np.linalg.norm(r); u = np.cross(r, f)
    vv = Pw - L; z = vv @ f; assert (z > 0).all(); UL = np.stack([vv @ r / z, vv @ u / z], 1); tri = UL[T0]; mn = tri.min(1); mx = tri.max(1)
    out = dict(rays=0, none=0, other=0, jonly=0, casts={}); tA = []; tA2 = []; tB = []; nJ = []
    for k in JI:
        if not live[k]: continue
        for a_, b_ in bary:
            s = V0[k] + a_ * E1[k] + b_ * E2[k]; d = s - L; d = d / np.linalg.norm(d); out["rays"] += 1
            zz = (s - L) @ f; p2 = ((s - L) @ r / zz, (s - L) @ u / zz); e = 1e-7
            cand = np.nonzero(live & (mn[:, 0] <= p2[0] + e) & (mx[:, 0] >= p2[0] - e) & (mn[:, 1] <= p2[1] + e) & (mx[:, 1] >= p2[1] - e))[0]
            hit, t_ = near(d, cand, SA); isj = JM[cand]; hj = sorted(cand[hit & isj].tolist()); ho = int((hit & ~isj).sum())
            if ho: out["other"] += 1
            elif hj:
                out["jonly"] += 1
                for c_ in hj: out["casts"][c_] = out["casts"].get(c_, 0) + 1
            else: out["none"] += 1
            if hit.any():
                tn = np.where(hit, t_, np.inf); k0 = int(np.argmin(tn)); tA.append(float(tn[k0])); nJ.append(bool(isj[k0]))
            else: tA.append(INF); nJ.append(False)
            h2, t2 = near(d, cand, SA2); tA2.append(float(np.where(h2, t2, np.inf).min()) if h2.any() else INF)
            hb, tb = near(d, cand, SB); tB.append(float(np.where(hb, tb, np.inf).min()) if hb.any() else INF)
    out["tA"] = np.array(tA); out["tA2"] = np.array(tA2); out["tB"] = np.array(tB); out["nJ"] = np.array(nJ, bool); return out
def cmp(tA, tX):
    fa = np.isfinite(tA); fx = np.isfinite(tX); both = fa & fx; fur = both & (tX > tA); nb = both & (tX < tA); nea = nb | (~fa & fx); lost = fa & ~fx
    return fur, nea, lost, np.sort((tX[fur] - tA[fur]) * 1000), np.sort((tA[nb] - tX[nb]) * 1000)
mid = lambda a: float(a[len(a) // 2]) if len(a) else 0.0; gre = lambda a: float(a[-1]) if len(a) else 0.0
cs = lambda dct: "; ".join("%d on %d" % (c_, dct[c_]) for c_ in sorted(dct)) if dct else "none"
sayS = lambda o: "rays %d | back faces that are joining triangles alone: %d rays | no back face of \"head\": %d rays | a back face that is no joining triangle: %d rays | the joining triangles that cast alone there, with their rays: %s" % (o["rays"], o["jonly"], o["none"], o["other"], cs(o["casts"]))
TL = open(third).read().split("\n"); c0_ = [i for i, s in enumerate(TL) if s.startswith("######## (C)")][0]; c1_ = [i for i, s in enumerate(TL) if s.startswith("######## THE LIST")][0]; SEC = TL[c0_ + 1:c1_]
def rep(key, o):
    ls = [s for s in SEC if s.startswith("   " + key)]; return len(ls) == 1 and ls[0].endswith(": " + sayS(o))
# ---------------------------------------------------------------- (2) the controls, first
dlg = json.load(open(laugh)); Ml = np.array(dlg["world"], float).reshape(4, 4).T; Pw5 = world(P0 + moved(dict(dlg["shapes"])), Ml); o5 = rayset(Pw5)
ok1 = o5["jonly"] == 90 and sorted(o5["casts"]) == FOUR
print("######## (2) CONTROLS FIRST. CONTROL (i), the STANDING list at the page's laugh still's own weights and world (tick 60, %s): %s" % (laugh, sayS(o5)))
print("   90 rays and the triangles 37998, 37999, 38004, 38006: %s" % ("YES" if ok1 else "NO"))
if not ok1: print("THE CONTROL (i) DOES NOT HOLD. The tool stops here; no number of the made file is printed."); sys.exit(10)
LINES = [json.loads(ln) for ln in open(O + "/S_film/weights.jsonl")]; ROWS = [1689, 1767, 1776, 1870]
def tickdata(t):
    c = [d_ for d_ in LINES if d_["cell"].endswith("close_laugh_t%d.png" % t)][0]; s = [d_ for d_ in LINES if d_["cell"].endswith("seat_laugh_t%d.png" % t)][0]
    tgt = np.array([c["foldRead"]["fourPx"][str(r_)] for r_ in ROWS] + [s["foldRead"]["fourPx"][str(r_)] for r_ in ROWS], float)
    return dict(s["shapes"]), tgt, c.get("tick")
def rod(w3):
    th = float(np.linalg.norm(w3))
    if th < 1e-15: return np.eye(3)
    k = w3 / th; K = np.array([[0, -k[2], k[1]], [k[2], 0, -k[0]], [-k[1], k[0], 0]]); return np.eye(3) + math.sin(th) * K + (1 - math.cos(th)) * (K @ K)
def fit(t, start):
    w, tgt, ptick = tickdata(t); Q = world(P0 + moved(w), Ml); c0 = Q[ROWS].mean(0)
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
    return place(p, Q), left, ptick, it + 1
Pf, left60, tick60, it60 = fit(60, [0.02, -0.03, 0.01, 0.002, -0.001, 0.003]); far = float(np.linalg.norm(Pf - Pw5, axis=1).max()) * 1000; of = rayset(Pf)
ok2 = left60 <= 0.05 and sorted(of["casts"]) == FOUR and 85 <= of["jonly"] <= 95
print("   CONTROL (ii), the fit at tick 60 begun away from the file's world (turned 0.02, -0.03, 0.01 radians, moved 2, -1, 3 mm), the page's tick %s, %d steps: THE LEFTOVER %.3f px (no more than 0.05: %s) | fitted rows at most %.4f mm from the file's world | the same four triangles: %s | rays %d beside 90; exactly 90: %s; inside 85 to 95: %s | CONTROL (ii): %s"
      % (tick60, it60, left60, "YES" if left60 <= 0.05 else "NO", far, "YES" if sorted(of["casts"]) == FOUR else "NO", of["jonly"], "YES" if of["jonly"] == 90 else "NO", "YES" if 85 <= of["jonly"] <= 95 else "NO", "HOLDS" if ok2 else "DOES NOT HOLD"))
if not ok2: print("THE CONTROL (ii) AT TICK 60 DOES NOT HOLD. The tool stops here; no number of the made file is printed. | %.1f s" % (time.time() - t00)); sys.exit(11)
POSES = [("tick 60:", "tick 60: the page's laugh still's own world", o5)]; NOTFIT = []
for t in (18, 70):
    Pt, left, ptick, its = fit(t, [0, 0, 0, 0, 0, 0]); head = "tick %d: the fourth draw's weights of the page's tick %s, the world fitted in %d steps, THE LEFTOVER %.3f px" % (t, ptick, its, left)
    if left > 0.5: NOTFIT.append(head)
    else: POSES.append(("tick %d:" % t, head, rayset(Pt)))
C = json.load(open(tj)); d92 = json.load(open(t92)); dr = json.load(open(rest))
def find(o, k_):
    if isinstance(o, dict):
        if k_ in o: return o[k_]
        for v in o.values():
            r_ = find(v, k_)
            if r_ is not None: return r_
    return None
OSp = find(C, "openingShape")["poses"]; Mr = np.array(dr["world"], float).reshape(4, 4).T
zr = Mr[:3, 2]; to = eye - Mr[:3, 3]; ang = math.atan2(to[0], to[2]) - math.atan2(zr[0], zr[2]); cA, sA = math.cos(ang), math.sin(ang)
Mt = Mr.copy(); Mt[:3, :3] = np.array([[cA, 0, sA], [0, 1, 0], [-sA, 0, cA]]) @ Mr[:3, :3]
CELLS = [("(1) tripo.json's openingShape.poses.laugh in the world L (the page's laugh still's)", dict(OSp["laugh"]), Ml), ("(2) tripo.json's openingShape.poses.laugh in the world T (the kept rest's, turned to the eye)", dict(OSp["laugh"]), Mt),
         ("(3) the first mouth's tick92.pose.json in the world L", dict(d92["shapes"]), Ml), ("(4) the first mouth's tick92.pose.json in the world T", dict(d92["shapes"]), Mt),
         ("(5) the page's laugh still's own weights in its own world", dict(dlg["shapes"]), Ml), ("(6) REST: the kept seat rest's own weights in its own world", dict(dr["shapes"]), Mr)]
for cn_, w, Mw in CELLS: POSES.append((cn_[:3], cn_, o5 if cn_.startswith("(5)") else rayset(world(P0 + moved(w), Mw))))
for head in NOTFIT: print("   %s: NOT FITTED (the leftover is over 0.5 px); not summed." % head)
print("   CONTROLS (iii) and (iv), a pose: (iii) the standing numbers repeat the third sum's print; (iv) THE STANDING FILE AGAINST ITSELF (the second read against the first), the nearest back face of \"head\" on each ray")
ok4 = len(POSES) == 9; NOREP = []
for key, name, o in POSES:
    fur, nea, lost, dfu, dne = cmp(o["tA"], o["tA2"]); bo = np.isfinite(o["tA"]) & np.isfinite(o["tA2"]); gmm = float(np.abs(o["tA2"][bo] - o["tA"][bo]).max()) * 1000 if bo.any() else 0.0
    good4 = int(fur.sum()) == 0 and int(nea.sum()) == 0 and int(lost.sum()) == 0 and gmm == 0.0; ok4 = ok4 and good4; r_ = rep(key, o)
    if not r_: NOREP.append(key.rstrip(":"))
    print("   %s: rays %d, with a back face %d | (iii) %s | (iv) further back %d rays, nearer %d rays, with a back face on one read alone %d rays, the greatest distance %.2f mm: %s" % (name, o["rays"], int(np.isfinite(o["tA"]).sum()), "YES" if r_ else "NO", int(fur.sum()), int(nea.sum()), int(lost.sum()), gmm, "HOLDS" if good4 else "DOES NOT HOLD"))
print("   poses summed: %d (the words: nine) | CONTROL (iv), 0 rays and 0.00 mm at all nine poses: %s | poses whose standing numbers do not repeat the third sum's print: %s" % (len(POSES), "HOLDS" if ok4 else "DOES NOT HOLD", ", ".join(NOREP) or "none"))
if not ok4: print("THE CONTROL (iv) DOES NOT HOLD. The tool stops here; no number of the made file is printed. | %.1f s" % (time.time() - t00)); sys.exit(12)
# ---------------------------------------------------------------- (3) the made file against the standing one
print("######## (3) THE MADE FILE AGAINST THE STANDING ONE, the nearest back face of \"head\" to the light on each ray, a pose")
most = (-1, "none"); deep = (-1.0, "none")
for key, name, o in POSES:
    fur, nea, lost, dfu, dne = cmp(o["tA"], o["tB"]); nf = int(fur.sum()); k_ = key.rstrip(":")
    if nf > most[0]: most = (nf, k_)
    if gre(dfu) > deep[0]: deep = (gre(dfu), k_)
    print("   %s: rays %d | FURTHER BACK on the made file: %d rays, the middle %.2f mm, the greatest %.2f mm (of them the standing nearest was a joining triangle: %d) | NEARER on the made file: %d rays, the middle %.2f mm, the greatest %.2f mm | a back face on the standing list and none on the made list: %d rays | on the standing list the nearest back face is a joining triangle on %d rays"
          % (name, o["rays"], nf, mid(dfu), gre(dfu), int((fur & o["nJ"]).sum()), int(nea.sum()), mid(dne), gre(dne), int(lost.sum()), int(o["nJ"].sum())))
print("   the pose with the most rays further back: %s, %d rays | the pose with the greatest step: %s, %.2f mm" % (most[1], most[0], deep[1], deep[0]))
signal.alarm(0)
print("######## (4) ended in %.1f s (the alarm stood at 60 s) | the tool's peak of memory (ru_maxrss): %d MB | root free %d MB, /dev/shm %d MB | nothing was written but this print"
      % (time.time() - t00, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024, shutil.disk_usage("/").free // (1024 * 1024), shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
