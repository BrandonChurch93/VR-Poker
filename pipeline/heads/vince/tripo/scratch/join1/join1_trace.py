"""join1_trace.py -- ONE READ BY FILE: THE TRACE OF PX 612, 374 of the seat's still at tick 60 of the laugh C6.21 (join1_trace_words.txt,
pushed before this tool existed; the lead's B6825 (2)). join1_eye.py's reading of the files and its crossing from the seat's eye, copied
(its lines 6 to 66 and 124 to 129), at one pose named by its source: /tmp/vh/pw/laugh.film.json, its shapes in its own world. Controls
first (the files; the pose file's shapes against the weights the one draw laid; four skin points against the drawer's own px), else it
stops. Then 16 places inside the px, the standing list and the made list. No make, no draw. It writes nothing but its print. Ends at 60 s."""
import sys, os, glob, json, math, hashlib, shutil, time, resource, signal
sys.dont_write_bytecode = True
free = shutil.disk_usage("/").free // (1024 * 1024); t00 = time.time()
def stop60(sig, frm):
    print("STOPPED BY THE TOOL'S OWN ALARM AT 60 s (%.1f s). What is printed above is all that was read." % (time.time() - t00)); sys.stdout.flush(); os._exit(9)
signal.signal(signal.SIGALRM, stop60); signal.alarm(60)
print("join1_trace.py (lines 6 to 66 are join1_eye.py's) | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB" % (free, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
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
def eyecross(d, Xw, Tx):
    V = Xw[Tx[:, 0]]; A1 = Xw[Tx[:, 1]] - V; A2 = Xw[Tx[:, 2]] - V; Nx = np.cross(A1, A2); ar = np.linalg.norm(Nx, axis=1) > 1e-14
    pv = np.cross(d, A2); det = (A1 * pv).sum(1); good = (np.abs(det) > 1e-18) & ar; iv = np.where(good, 1.0 / np.where(good, det, 1.0), 0.0)
    tv = eye - V; qv = np.cross(tv, A1); aa = (tv * pv).sum(1) * iv; bb = (qv @ d) * iv; t_ = (A2 * qv).sum(1) * iv
    return good & (aa >= -1e-9) & (bb >= -1e-9) & (aa + bb <= 1 + 1e-9) & (t_ > 0), t_, (Nx @ d) < 0
cnt = lambda lst: "; ".join("%s on %d" % (k_, lst.count(k_)) for k_ in sorted(set(lst))) if lst else "none"
# ---------------------------------------------------------------- (2) the controls of the pose
dlg = json.load(open(laugh)); Ml = np.array(dlg["world"], float).reshape(4, 4).T; Pw = world(P0 + moved(dict(dlg["shapes"])), Ml)
ONE = "vince_film_seat_laugh_t60.png"; wfile = O + "/M_laugh/weights.jsonl"; wl = [json.loads(x_) for x_ in open(wfile) if ONE in x_]
okb = False; okc = False; sayb = "the line of the still is not found once (%d found)" % len(wl); sayc = sayb
if len(wl) == 1:
    ws = wl[0]["shapes"]; ps = dict((k_, v) for k_, v in dlg["shapes"].items() if v); keys = sorted(set(ws) | set(ps)); worst = max(abs(float(ws.get(k_, 0)) - float(ps.get(k_, 0))) for k_ in keys)
    unk = [k_ for k_ in ps if k_ not in names]; okb = worst <= 1e-4 and not unk
    sayb = "%d shapes on the drawer's line, %d in the pose file, the greatest difference of a weight %.5f; shapes of the pose file the head does not have: %d" % (len(ws), len(ps), worst, len(unk))
    fr = wl[0]["foldRead"]; fp = fr["fourPx"]; ids = sorted(int(k_) for k_ in fp); mine = px(Pw[ids])[0]; dd = [float(np.abs(mine[i_] - np.array(fp[str(ids[i_])], float)).max()) for i_ in range(len(ids))]
    okc = max(dd) <= 0.05 and fr["meshPoints"] == N and not fr["skinned"]
    sayc = "; ".join("%d: this tool %.2f, %.2f, the drawer %.2f, %.2f" % (ids[i_], mine[i_][0], mine[i_][1], fp[str(ids[i_])][0], fp[str(ids[i_])][1]) for i_ in range(len(ids))) + " | the greatest difference %.3f px | the drawer's mesh: %d points, skinned %s" % (max(dd), fr["meshPoints"], fr["skinned"])
print("######## (2) THE CONTROLS OF THE POSE (%s, blob %s; the drawer's line in %s, blob %s)" % (laugh, gb(laugh), wfile, gb(wfile)))
print("   (b) the pose file's shapes are the weights the one draw laid for %s, each to 0.0001: %s | %s" % (ONE, "HOLDS" if okb else "DOES NOT HOLD", sayb))
print("   (c) the four skin points within 0.05 px of the drawer's own px on that still: %s | %s" % ("HOLDS" if okc else "DOES NOT HOLD", sayc))
if not (okb and okc): print("A CONTROL DOES NOT HOLD. The tool stops here. | %.1f s" % (time.time() - t00)); sys.exit(10)
# ---------------------------------------------------------------- (3) the px
left7 = JM & ~dead2; f_, r_, u_, tn_ = SEAT; XS = [612.125, 612.375, 612.625, 612.875]; YS = [374.125, 374.375, 374.625, 374.875]
tag = lambda k_: "%d (%s; %s%s)" % (k_, triname(k_), "one the make changes" if dead2[k_] else "not changed by the make", "; a joining triangle" + ("; one of the seven left" if left7[k_] else "") if JM[k_] else "")
print("######## (3) THROUGH THE PX (612, 374) OF THE SEAT'S STILL, 16 places: the face of \"head\" toward the eye that stands nearest, on the standing list and on the made list; and every joining triangle the ray crosses on the standing list (either facing)")
KA = []; KB = []; within = []; okT3 = True; nskin = 0
for y_ in YS:
    for x_ in XS:
        d = f_ + (2 * x_ / WP - 1) * tn_ * WP / HP * r_ + (1 - 2 * y_ / HP) * tn_ * u_; d = d / np.linalg.norm(d)
        hit, t_, front = eyecross(d, Pw, T0); nr = hit & front; hit2, t2, front2 = eyecross(d, Pw, T2); nr2 = hit2 & front2
        kA = int(np.argmin(np.where(nr, t_, np.inf))) if nr.any() else -1; kB = int(np.argmin(np.where(nr2, t2, np.inf))) if nr2.any() else -1; KA.append(kA); KB.append(kB)
        tA = float(t_[kA]) if kA >= 0 else INF; tB = float(t2[kB]) if kB >= 0 else INF
        if kA >= 0 and set(rowname(r__) for r__ in T0[kA]) <= set(["skin", "hidden skin"]): nskin += 1
        jc = [int(c_) for c_ in np.nonzero(hit & JM)[0]]; js = []; w5 = False
        for c_ in sorted(jc, key=lambda c__: float(t_[c__])):
            beh = (float(t_[c_]) - tA) * 1000; js.append("%s, %s the eye, %.2f mm behind the nearest" % (tag(c_), "toward" if front[c_] else "away from", beh))
            if beh <= 0.5:
                w5 = True
                if not dead2[c_] or left7[c_]: okT3 = False
        within.append(w5)
        print("   x %.3f, y %.3f | STANDING nearest: %s | MADE nearest: %s | the same triangle: %s | joining triangles crossed on the standing list: %s"
              % (x_, y_, ("%s, %.2f mm from the eye" % (tag(kA), tA * 1000)) if kA >= 0 else "none", ("%s, %.2f mm from the eye%s" % (tag(kB), tB * 1000, "" if kA == kB or kA < 0 else ", %.2f mm behind the standing nearest" % ((tB - tA) * 1000))) if kB >= 0 else "none",
                 "YES" if kA == kB else "NO", " | ".join(js) if js else "none"))
print("   IN ONE LINE: the standing nearest by triangle: %s | the made nearest by triangle: %s | places where the two are not one triangle: %d of 16 | places where a joining triangle is crossed within 0.5 mm of the standing nearest (the nearest itself counted): %d of 16"
      % (cnt(KA), cnt(KB), sum(1 for a_, b_ in zip(KA, KB) if a_ != b_), sum(within)))
d = f_ + (2 * 612.5 / WP - 1) * tn_ * WP / HP * r_ + (1 - 2 * 374.5 / HP) * tn_ * u_; d = d / np.linalg.norm(d); say = []
for nm_, (Pm, Tm, Mloc) in OTH.items():
    hit, t_, front = eyecross(d, world(world(Pm, Mloc), Ml), Tm); nr = hit & front; say.append("%s: %s" % (nm_, ("%.2f mm from the eye" % (float(t_[nr].min()) * 1000)) if nr.any() else "not crossed"))
print("   at the px's middle, the other meshes at the file's own place: %s" % " | ".join(say))
from PIL import Image
for nm_, p_ in (("the fourth draw's still", O + "/S_film/" + ONE), ("the made file's still", O + "/M_laugh/" + ONE)):
    print("   %s %s (blob %s): the px (612, 374) r, g, b: %s" % (nm_, p_, gb(p_), ", ".join(str(c_) for c_ in Image.open(p_).convert("RGB").getpixel((612, 374)))))
print("   THE FOUR of the first mouth's builder (9462, 8765, 8772, 11358) are numbers of the rough file's list; the triangles above are numbers of the film file's list (%d triangles). By number none can be one of the four; a rough triangle at the same place of the mouth is NOT READ here." % len(T0))
print("######## THE FORECAST (join1_trace_words.txt, not reworded): T2 the standing nearest is skin or hidden skin by its rows at all 16 places: %s (%d of 16); a joining triangle within 0.5 mm of the nearest at 1 to 8 places: %s (%d) | T3 each such joining triangle is one the make changes and none is of the seven left: %s | T4 the made nearest is the standing nearest at all 16 places: %s"
      % ("HELD" if nskin == 16 else "FELL", nskin, "HELD" if 1 <= sum(within) <= 8 else "FELL", sum(within), ("HELD" if okT3 else "FELL") if sum(within) else "NOTHING TO READ (no such triangle)", "HELD" if KA == KB else "FELL"))
signal.alarm(0)
print("######## ended in %.1f s (the alarm stood at 60 s) | the tool's peak of memory (ru_maxrss): %d MB | root free %d MB, /dev/shm %d MB | nothing was written but this print"
      % (time.time() - t00, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024, shutil.disk_usage("/").free // (1024 * 1024), shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
