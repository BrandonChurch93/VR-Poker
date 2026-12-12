"""join1_eye.py -- ONE READ BY FILE from the seat's eye at REST (join1_eye_words.txt, pushed before this tool existed; the lead's
B6782): what stands nearest the eye before the sum's 19 points and on the px (639, 369) of the seat's picture, by part, on the
standing film head's list and on the made file's (the seven left, /dev/shm/join1/pair/). join1_rest.py's reading of the files and
its rays, copied, at one pose: REST, the kept seat rest's own weights in its own world. The control (21 rays that step, 19 points,
their box as the sum's print) stops the tool if it falls. No make, no draw. It writes nothing but its print. Ends itself at 60 s."""
import sys, os, glob, json, math, hashlib, shutil, time, resource, signal
sys.dont_write_bytecode = True
free = shutil.disk_usage("/").free // (1024 * 1024); t00 = time.time()
def stop60(sig, frm):
    print("STOPPED BY THE TOOL'S OWN ALARM AT 60 s (%.1f s). What is printed above is all that was read." % (time.time() - t00)); sys.stdout.flush(); os._exit(9)
signal.signal(signal.SIGALRM, stop60); signal.alarm(60)
print("join1_eye.py | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB" % (free, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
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
def lists(Pw, Tx):
    V = Pw[Tx[:, 0]]; A1 = Pw[Tx[:, 1]] - V; A2 = Pw[Tx[:, 2]] - V; Nx = np.cross(A1, A2); return V, A1, A2, (np.linalg.norm(Nx, axis=1) > 1e-14) & ((Nx * (V - L)).sum(1) > 0)
def near(d, cand, lst):
    V, A1, A2, okb = lst; e1 = A1[cand]; e2 = A2[cand]; pv = np.cross(d, e2); det = (e1 * pv).sum(1); good = np.abs(det) > 1e-18; inv = np.where(good, 1.0 / np.where(good, det, 1.0), 0.0)
    tv = L - V[cand]; qv = np.cross(tv, e1); aa = (tv * pv).sum(1) * inv; bb = (qv @ d) * inv; t_ = (e2 * qv).sum(1) * inv
    return good & (aa >= -1e-9) & (bb >= -1e-9) & (aa + bb <= 1 + 1e-9) & (t_ > 0) & okb[cand], t_
def rayset(Pw, Mw=None):
    SA = lists(Pw, T0); SA2 = lists(Pw, T0b); SB = lists(Pw, T2); V0, E1, E2 = SA[0], SA[1], SA[2]; live = np.linalg.norm(np.cross(E1, E2), axis=1) > 1e-14
    f = Pw.mean(0) - L; f /= np.linalg.norm(f); ax = np.array([0, 0, 1.0]) if abs(f[1]) > 0.9 else np.array([0, 1.0, 0]); r = np.cross(f, ax); r /= np.linalg.norm(r); u = np.cross(r, f)
    vv = Pw - L; z = vv @ f; assert (z > 0).all(); UL = np.stack([vv @ r / z, vv @ u / z], 1); tri = UL[T0]; mn = tri.min(1); mx = tri.max(1)
    out = dict(rays=0, none=0, other=0, jonly=0, casts={}, steps=[], oth=Mw is not None); tA = []; tA2 = []; tB = []; nJ = []
    Nb = np.cross(SB[1], SB[2]); liveB = np.linalg.norm(Nb, axis=1) > 1e-14; backB = (Nb * (SB[0] - L)).sum(1) > 0; SBany = (SB[0], SB[1], SB[2], liveB); OW = {}
    if Mw is not None:
        for nm_, (Pm, Tm, Mloc) in OTH.items():
            Xw = world(world(Pm, Mloc), Mw); Vo = Xw[Tm[:, 0]]; Ao1 = Xw[Tm[:, 1]] - Vo; Ao2 = Xw[Tm[:, 2]] - Vo; OW[nm_] = (Vo, Ao1, Ao2, np.linalg.norm(np.cross(Ao1, Ao2), axis=1) > 1e-14)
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
            ta_ = tA[-1]; tb_ = tB[-1]
            if ta_ < tb_:
                kA = int(cand[int(np.argmin(np.where(hit, t_, np.inf)))]); kB = int(cand[int(np.argmin(np.where(hb, tb, np.inf)))]) if hb.any() else -1
                ha, tt = near(d, cand, SBany); bt = ha & (tt > ta_ + 1e-6) & (tt < tb_ - 1e-6)
                st = dict(kA=kA, kB=kB, ta=ta_, tb=tb_, head=[(int(c_), float(x_), not bool(backB[c_])) for c_, x_ in zip(cand[bt], tt[bt])], oth={}, pts=[L + d * float(x_) for x_ in tt[bt]])
                for nm_, lo in OW.items():
                    ho_, to_ = near(d, np.arange(len(lo[0])), lo); bo_ = ho_ & (to_ > ta_ + 1e-6) & (to_ < tb_ - 1e-6); st["oth"][nm_] = [float(x_) for x_ in to_[bo_]]; st["pts"] += [L + d * float(x_) for x_ in to_[bo_]]
                out["steps"].append(st)
    out["tA"] = np.array(tA); out["tA2"] = np.array(tA2); out["tB"] = np.array(tB); out["nJ"] = np.array(nJ, bool); return out
def cmp(tA, tX):
    fa = np.isfinite(tA); fx = np.isfinite(tX); both = fa & fx; fur = both & (tX > tA); nb = both & (tX < tA); nea = nb | (~fa & fx); lost = fa & ~fx
    return fur, nea, lost, np.sort((tX[fur] - tA[fur]) * 1000), np.sort((tA[nb] - tX[nb]) * 1000)
mid = lambda a: float(a[len(a) // 2]) if len(a) else 0.0; gre = lambda a: float(a[-1]) if len(a) else 0.0
cs = lambda dct: "; ".join("%d on %d" % (c_, dct[c_]) for c_ in sorted(dct)) if dct else "none"
# ---------------------------------------------------------------- (2) the control: REST as the sum's print has it
dr = json.load(open(rest)); Mr = np.array(dr["world"], float).reshape(4, 4).T; Pw = world(P0 + moved(dict(dr["shapes"])), Mr); o = rayset(Pw, Mr)
fur, nea, lost, dfu, dne = cmp(o["tA"], o["tB"]); S_ = o["steps"]
P19 = [s_["pts"][i_] for s_ in S_ for i_ in range(len(s_["head"]))]; TR = [s_["head"][i_][0] for s_ in S_ for i_ in range(len(s_["head"]))]
q_ = px(np.array(P19))[0] if P19 else np.zeros((1, 2)); box = "x %.1f to %.1f, y %.1f to %.1f" % (q_[:, 0].min(), q_[:, 0].max(), q_[:, 1].min(), q_[:, 1].max())
okc = int(fur.sum()) == 21 and int(nea.sum()) == 0 and len(P19) == 19 and box == "x 639.2 to 639.7, y 369.1 to 369.3"
print("######## (2) THE CONTROL at REST (%s): rays %d | further back on the made file %d rays (the sum's print: 21), nearer %d | points of \"head\" between the two back faces %d (the sum's print: 19), on the triangles %s | their box in the seat's picture: %s px (the sum's print: x 639.2 to 639.7, y 369.1 to 369.3) | THE CONTROL: %s"
      % (rest, o["rays"], int(fur.sum()), int(nea.sum()), len(P19), ", ".join("%d (%s)" % (k_, triname(k_)) for k_ in sorted(set(TR))), box, "HOLDS" if okc else "DOES NOT HOLD"))
if not okc: print("THE CONTROL DOES NOT HOLD. The tool stops here. | %.1f s" % (time.time() - t00)); sys.exit(10)
# ---------------------------------------------------------------- (3) from the seat's eye
def eyecross(d, Xw, Tx):
    V = Xw[Tx[:, 0]]; A1 = Xw[Tx[:, 1]] - V; A2 = Xw[Tx[:, 2]] - V; Nx = np.cross(A1, A2); ar = np.linalg.norm(Nx, axis=1) > 1e-14
    pv = np.cross(d, A2); det = (A1 * pv).sum(1); good = (np.abs(det) > 1e-18) & ar; iv = np.where(good, 1.0 / np.where(good, det, 1.0), 0.0)
    tv = eye - V; qv = np.cross(tv, A1); aa = (tv * pv).sum(1) * iv; bb = (qv @ d) * iv; t_ = (A2 * qv).sum(1) * iv
    return good & (aa >= -1e-9) & (bb >= -1e-9) & (aa + bb <= 1 + 1e-9) & (t_ > 0), t_, (Nx @ d) < 0
cnt = lambda lst: "; ".join("%s on %d" % (k_, lst.count(k_)) for k_ in sorted(set(lst))) if lst else "none"
print("######## (3a) FROM THE SEAT'S EYE TO EACH OF THE 19 POINTS: faces of \"head\" toward the eye that stand nearer the eye than the point by more than 0.001 mm")
for ln_, Tx in (("the standing list", T0), ("the made list", T2)):
    ks = []; mm = []; own = 0; nn = []
    for p_, kt in zip(P19, TR):
        dist = float(np.linalg.norm(p_ - eye)); d = (p_ - eye) / dist; hit, t_, front = eyecross(d, Pw, Tx); nr = hit & front & (t_ < dist - 1e-6); own += int(bool(front[kt])); nn.append(int(nr.sum()))
        if nr.any(): k0 = int(np.argmin(np.where(nr, t_, np.inf))); ks.append(k0); mm.append((dist - float(t_[k0])) * 1000)
    ms = np.sort(mm)
    print("   %s: points with such a face: %d of %d | such faces a point: the least %d, the most %d | the nearest to the eye, by triangle with its points: %s | by part (its three rows): %s | how far before the point it stands, mm: the least %.2f, the middle %.2f, the greatest %.2f | the point's own face is toward the eye: %d of %d"
          % (ln_, len(ks), len(P19), min(nn), max(nn), cnt(ks), cnt([triname(k_) for k_ in ks]), ms[0] if len(ms) else 0.0, mid(ms), gre(ms), own, len(P19)))
print("######## (3b) THROUGH THE PX (639, 369) OF THE SEAT'S PICTURE, five places: the face toward the eye that stands nearest")
f_, r_, u_, tn_ = SEAT
for x_, y_ in ((639.5, 369.5), (639.25, 369.25), (639.75, 369.25), (639.25, 369.75), (639.75, 369.75)):
    d = f_ + (2 * x_ / WP - 1) * tn_ * WP / HP * r_ + (1 - 2 * y_ / HP) * tn_ * u_; d = d / np.linalg.norm(d); say = []
    for ln_, Tx in (("standing", T0), ("made", T2)):
        hit, t_, front = eyecross(d, Pw, Tx); nr = hit & front
        if nr.any(): k0 = int(np.argmin(np.where(nr, t_, np.inf))); say.append("%s: triangle %d, %s, %.2f mm from the eye" % (ln_, k0, triname(k0), float(t_[k0]) * 1000))
        else: say.append("%s: no face of \"head\" toward the eye" % ln_)
    for nm_, (Pm, Tm, Mloc) in OTH.items():
        hit, t_, front = eyecross(d, world(world(Pm, Mloc), Mr), Tm); nr = hit & front; say.append("%s at the file's place: %s" % (nm_, ("%.2f mm from the eye" % (float(t_[nr].min()) * 1000)) if nr.any() else "not crossed"))
    print("   x %.2f, y %.2f: %s" % (x_, y_, " | ".join(say)))
from PIL import Image
for nm_, p_ in (("the standing still", "/dev/shm/fold2c/draw_rest_base/vince_film_seat_rest.png"), ("the made file's still", "/dev/shm/join1/M_rest/vince_film_seat_rest.png")):
    if os.path.isfile(p_): print("######## (3c) %s %s (blob %s): the px (639, 369) r, g, b: %s" % (nm_, p_, gb(p_), ", ".join(str(c_) for c_ in Image.open(p_).convert("RGB").getpixel((639, 369)))))
    else: print("######## (3c) %s %s: NOT THERE, not read" % (nm_, p_))
signal.alarm(0)
print("######## ended in %.1f s (the alarm stood at 60 s) | the tool's peak of memory (ru_maxrss): %d MB | root free %d MB, /dev/shm %d MB | nothing was written but this print"
      % (time.time() - t00, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024, shutil.disk_usage("/").free // (1024 * 1024), shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
