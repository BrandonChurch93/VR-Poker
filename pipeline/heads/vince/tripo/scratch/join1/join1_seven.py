"""join1_seven.py nostep|step -- THE MAKE of a second trial film file of "join 1", THE SEVEN LEFT, and the readings on it
(join1_seven_words.txt, pushed before this tool existed; the lead's B6752). One process; it ends itself at 60 s by its own alarm.
(1) writes ONE file into /dev/shm/join1/pair/, named by its sha256 and the word "seven": the standing film head byte for byte but for
the index entries of 80 of the 87 joining triangles, each written as a triangle of no area by join1_make.py's rule (copied); the
seven triangles 37994, 37995, 37998, 37999, 38004, 38006, 38007 are left as they stand. (2) by bytes on the made file read again
from the disk: length, index entries that differ, the seven as in the standing file; a miss stops the tool. (3) the third sum's light
reading (join1_ray3.py, copied), controls first on the standing list, then the standing list and the made file's list side by side
in one pass over the same rays, nine poses each by its source. (4) the aim by cell at the seat, NEAREST and FIRST BY THE WORD, the
standing file as a control and the made file. The standing head file is READ, never written. No draw, no test, no pin, no bar."""
import sys, os, json, math, hashlib, shutil, time, resource, signal
sys.dont_write_bytecode = True
free = shutil.disk_usage("/").free // (1024 * 1024); t00 = time.time(); MODE = sys.argv[1] if len(sys.argv) > 1 else ""
def stop60(sig, frm):
    print("STOPPED BY THE TOOL'S OWN ALARM AT 60 s (%.1f s). What is printed above is all that was read." % (time.time() - t00)); sys.stdout.flush(); os._exit(9)
signal.signal(signal.SIGALRM, stop60); signal.alarm(60)
print("join1_seven.py %s | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB" % (MODE, free, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
if MODE not in ("nostep", "step"): print("usage: nostep|step"); sys.exit(2)
if free < 1640: print("NOT RUN: root's free disk reads under 1,640 MB."); sys.exit(3)
import numpy as np
sys.path.insert(0, "/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo")
import mouth_read as M
glb = "public/assets/men/vince-head.film.glb"; laugh = "/tmp/vh/pw/laugh.film.json"; O = "/dev/shm/join1"; OUT = O + "/pair"; third = O + "/join1_ray3.print.txt"
t92 = "/dev/shm/lip11/mb/tick92.pose.json"; tj = "pipeline/heads/vince/tripo/tripo.json"; rest = "/tmp/vh/joinrest/L_C_film/restb.film.json"
SEVEN = [37994, 37995, 37998, 37999, 38004, 38006, 38007]; FOUR = [37998, 37999, 38004, 38006]
gbb = lambda x: hashlib.sha1(b"blob %d\0" % len(x) + x).hexdigest(); gb = lambda p: gbb(open(p, "rb").read())
def read(path):
    g = M.load(path); h = g["head"]; j = g["json"]; at = j["meshes"][h["node"]["mesh"]]["primitives"][0]["attributes"]
    return g, h, j, np.asarray(h["P"], float), np.asarray(h["T"]).astype(np.int64).reshape(-1, 3), np.asarray(h["part"]).astype(int), np.asarray(g["acc"](at["TEXCOORD_0"])).astype(float), np.stack([np.asarray(g["acc"](tg["POSITION"])).astype(float) for tg in h["targets"]])
g, h, j, P0, T0, part, UV, DA = read(glb); N = len(P0); names = list(h["names"]); num = h["node"]["extras"]["partNumbers"]; sk = num["skin"]; mi = num["mouth_interior"]
rawf = open(glb, "rb").read()
print("the files: the standing head %s blob %s, sha256 %s, %d B, rows %d, triangles %d | the third sum's print %s blob %s | the word that rules: %s"
      % (glb, gbb(rawf), hashlib.sha256(rawf).hexdigest(), len(rawf), N, len(T0), third, gb(third), "STEP (by the lead's word)" if MODE == "step" else "NOSTEP (as B6752 has it)"))
uq, cn = np.unique(UV, axis=0, return_counts=True); top = uq[int(np.argmax(cn))]; parked = (np.abs(UV - top) < 1e-9).all(1); hid = (part == sk) & parked
JM = hid[T0].any(1) & (part[T0] == mi).any(1); JI = np.nonzero(JM)[0]; sevenJ = bool(JM[SEVEN].all())
print("THE JOINING TRIANGLES by the rule of join1_make.py: %d (the words: 87): %s | the seven %s are joining triangles: %s" % (len(JI), "YES" if len(JI) == 87 else "NO", ", ".join(str(k) for k in SEVEN), "YES" if sevenJ else "NO"))
if len(JI) != 87 or not sevenJ: print("STOP: the joining triangles are not as the words have them. No file written."); sys.exit(4)
# ---------------------------------------------------------------- (1) the make
prim = j["meshes"][h["node"]["mesh"]]["primitives"][0]; ia = j["accessors"][prim["indices"]]; bv = j["bufferViews"][ia["bufferView"]]
plain = ("sparse" not in ia) and not bv.get("extensions") and not bv.get("byteStride") and not prim.get("extensions") and ia["componentType"] in (5123, 5125) and ia["count"] == 3 * len(T0)
wd = 2 if ia["componentType"] == 5123 else 4; dt = "<u2" if wd == 2 else "<u4"; nj = int.from_bytes(rawf[12:16], "little"); off = 20 + nj + 8 + bv.get("byteOffset", 0) + ia.get("byteOffset", 0); end = off + ia["count"] * wd
idx = np.frombuffer(rawf, dt, ia["count"], off).astype(np.int64).reshape(-1, 3) if plain else None
same = plain and bool((idx == T0).all()); distinct = bool(((T0[JI, 0] != T0[JI, 1]) & (T0[JI, 1] != T0[JI, 2]) & (T0[JI, 0] != T0[JI, 2])).all())
print("######## (1) THE INDEX: one plain list of whole numbers: %s | %d B a number, %d numbers at byte %d of the file | read from the bytes it is the loader's list of triangles in its order: %s | every joining triangle names three different rows: %s"
      % ("YES" if plain else "NO", wd, ia["count"], off, "YES" if same else "NO", "YES" if distinct else "NO"))
if not (plain and same and distinct): print("STOP: a control of the index fell. No file written."); sys.exit(5)
keepm = np.zeros(len(T0), bool); keepm[SEVEN] = True; GONE = [int(k) for k in JI if not keepm[k]]
refs = np.bincount(T0.ravel(), minlength=N); Tn = T0.copy()
for k in GONE:
    c = T0[k]; oth = [int(refs[c[i]]) - 1 for i in range(3)]; d = max(range(3), key=lambda i: (oth[i], i)); kept = [i for i in range(3) if i != d]
    Tn[k, d] = c[kept[0]]
b = bytearray(rawf); b[off:end] = Tn.astype(dt).tobytes()
A = np.frombuffer(rawf, np.uint8); B = np.frombuffer(bytes(b), np.uint8); df = np.nonzero(A != B)[0]
inside = bool(len(df) and df.min() >= off and df.max() < end); nent = int((Tn != T0).sum())
sha = hashlib.sha256(bytes(b)).hexdigest(); os.makedirs(OUT, exist_ok=True); path = "%s/%s.vince-head.film.seven.glb" % (OUT, sha)
print("   the list rewritten: joining triangles written with no area %d, left as they stand %d | index entries that differ %d (one a triangle written: %s) | bytes that differ %d, all inside the index's own bytes (%d to %d): %s | length %d B (the standing %d B; bytes added %d)"
      % (len(GONE), int(keepm[JI].sum()), nent, "YES" if nent == len(GONE) and bool(((Tn != T0).sum(1)[GONE] == 1).all()) else "NO", len(df), off, end - 1, "YES" if inside else "NO", len(b), len(rawf), len(b) - len(rawf)))
if not inside or len(b) != len(rawf) or nent != len(GONE) or len(GONE) != 80: print("STOP: a control of the writing fell. No file written."); sys.exit(6)
open(path, "wb").write(bytes(b))
# ---------------------------------------------------------------- (2) by bytes on the made file, read again from the disk
raw2 = open(path, "rb").read(); okA = len(raw2) == 9989532 and len(raw2) == len(rawf)
print("######## (2) BY BYTES ON THE MADE FILE, read again from the disk: %s | blob %s | sha256 %s" % (path, gbb(raw2), hashlib.sha256(raw2).hexdigest()))
print("   (a) its length: %d B (the forecast 9,989,532 B; the standing %d B; bytes added %d; the limit 10,000,000 B, spare %d B): %s" % (len(raw2), len(rawf), len(raw2) - len(rawf), 10000000 - len(raw2), "AS FORECAST" if okA else "A MISS"))
if not okA: print("STOP at (2)(a): the length misses. Nothing more is read. The file is kept, unread."); sys.exit(7)
i0 = np.frombuffer(rawf, dt, ia["count"], off).astype(np.int64).reshape(-1, 3); i2 = np.frombuffer(raw2, dt, ia["count"], off).astype(np.int64).reshape(-1, 3)
nd = int((i2 != i0).sum()); sevenSame = bool((i2[SEVEN] == i0[SEVEN]).all()); A2 = np.frombuffer(raw2, np.uint8); d2 = np.nonzero(A != A2)[0]; in2 = bool(len(d2) and d2.min() >= off and d2.max() < end)
tw = sorted(set(np.nonzero((i2 != i0).any(1))[0].tolist())); only = bool(set(tw) == set(GONE))
print("   (b) index entries (whole numbers of the index) that differ from the standing film head: %d (the forecast: exactly 80): %s | they lie in %d triangles, each a joining triangle that is not of the seven: %s" % (nd, "AS FORECAST" if nd == 80 else "A MISS", len(tw), "YES" if only else "NO"))
print("   (c) the seven stand as in the standing file (their %d index entries read from both files' bytes): %s | %s" % (3 * len(SEVEN), "YES" if sevenSame else "NO", "; ".join("%d rows %s" % (k, ", ".join(str(int(x)) for x in i2[k])) for k in SEVEN)))
print("   bytes of the file that differ: %d (the forecast 80 to 160), all inside the index's own bytes (%d to %d): %s" % (len(d2), off, end - 1, "YES" if in2 else "NO"))
if nd != 80 or not sevenSame: print("STOP at (2): a miss of (b) or (c). Nothing more is read. The file is kept, unread."); sys.exit(7)
g2, h2, j2, P2, T2, part2, UV2, DA2 = read(path)
ok = [bool(P2.shape == P0.shape and (P2 == P0).all()), bool((part2 == part).all()), bool((UV2 == UV).all()), bool(DA2.shape == DA.shape and (DA2 == DA).all()), list(h2["names"]) == names, bool((T2 == Tn).all()), json.dumps(j2, sort_keys=True) == json.dumps(j, sort_keys=True)]
print("   read again by the loader: the same points %s, parts %s, picture places %s, every shape's moves %s, shapes' names %s, the triangles as rewritten %s, the file's words %s" % tuple("YES" if v else "NO" for v in ok))
if not all(ok): print("STOP: the made file read by the loader is not as written. Nothing more is read. The file is kept."); sys.exit(8)
del DA2, g2, raw2, A2, B
JM2 = hid[T2].any(1) & (part2[T2] == mi).any(1); three = (T2[:, 0] != T2[:, 1]) & (T2[:, 1] != T2[:, 2]) & (T2[:, 0] != T2[:, 2]); dead2 = ~three
three0 = (T0[:, 0] != T0[:, 1]) & (T0[:, 1] != T0[:, 2]) & (T0[:, 0] != T0[:, 2]); liveSame = bool((T2[three] == T0[three]).all()) and bool(three0[three].all())
print("   on the made file: triangles with a row named twice: %d (the standing file: %d; the forecast 80) | triangles that hold a hidden skin row and a row of mouth_interior with three different rows: %d (the forecast 7) | rows on no triangle: %d (the standing file: %d; the forecast 76) | every triangle of the made list that names three different rows is the standing list's own triangle of that number: %s"
      % (int(dead2.sum()), int((~three0).sum()), int((JM2 & three).sum()), N - len(np.unique(T2)), N - len(np.unique(T0)), "YES" if liveSame else "NO"))
if not liveSame or int(dead2.sum()) != 80: print("STOP: the made list is not the standing list less 80 triangles. Nothing more is read. The file is kept."); sys.exit(8)
# ---------------------------------------------------------------- (3) the light
def moved(w):
    D = np.zeros((N, 3))
    for k_, v in w.items():
        if v and k_ in names: D += v * DA[names.index(k_)]
    return D
world = lambda Q, Mw: Q @ Mw[:3, :3].T + Mw[:3, 3]
WP, HP = 1280, 720; eye = np.array([0, 1.25, 0.898])
def cam(target, fov):
    fw_ = np.array(target, float) - eye; fw_ /= np.linalg.norm(fw_); rr_ = np.cross(fw_, [0, 1, 0]); rr_ /= np.linalg.norm(rr_); return fw_, rr_, np.cross(rr_, fw_), math.tan(math.radians(fov) / 2)
SEAT = cam([-0.859, 1.23, 0], 70); CLOSE = cam([-0.827, 1.26, 0], 13.3); fw, rr, uu_, tt_ = SEAT
def px(Q, c=SEAT):
    f_, r_, u_, t_ = c; v = Q - eye; Z = v @ f_; return np.stack([(v @ r_ / Z / (t_ * WP / HP) + 1) / 2 * WP, (1 - v @ u_ / Z / t_) / 2 * HP], -1), Z
L = np.array([0 + -1 * 0.76, 2.6 - (2.6 - (1.53 + 0.08)) + 0.9, 0 + 0 * 0.76]); bary = [(a_ / 10.0, b_ / 10.0) for a_ in range(11) for b_ in range(11 - a_)]
def rayset(Pw):
    V0 = Pw[T0[:, 0]]; E1 = Pw[T0[:, 1]] - V0; E2 = Pw[T0[:, 2]] - V0; Nn = np.cross(E1, E2); live = np.linalg.norm(Nn, axis=1) > 1e-14
    f = Pw.mean(0) - L; f /= np.linalg.norm(f); ax = np.array([0, 0, 1.0]) if abs(f[1]) > 0.9 else np.array([0, 1.0, 0]); r = np.cross(f, ax); r /= np.linalg.norm(r); u = np.cross(r, f)
    vv = Pw - L; z = vv @ f; assert (z > 0).all(); UL = np.stack([vv @ r / z, vv @ u / z], 1); tri = UL[T0]; mn = tri.min(1); mx = tri.max(1); back = (Nn * (V0 - L)).sum(1) > 0
    out = dict(rays=0, none=0, other=0, jonly=0, casts={}, none2=0, other2=0, jonly2=0, casts2={}, nstep=0, steps=[], stepnone=0)
    for k in JI:
        if not live[k]: continue
        for a_, b_ in bary:
            s = V0[k] + a_ * E1[k] + b_ * E2[k]; d = s - L; d = d / np.linalg.norm(d); out["rays"] += 1
            zz = (s - L) @ f; p2 = ((s - L) @ r / zz, (s - L) @ u / zz); e = 1e-7
            cand = np.nonzero(live & (mn[:, 0] <= p2[0] + e) & (mx[:, 0] >= p2[0] - e) & (mn[:, 1] <= p2[1] + e) & (mx[:, 1] >= p2[1] - e))[0]
            e1 = E1[cand]; e2 = E2[cand]; pv = np.cross(d, e2); det = (e1 * pv).sum(1); good = np.abs(det) > 1e-18; inv = np.where(good, 1.0 / np.where(good, det, 1.0), 0.0)
            tv = L - V0[cand]; qv = np.cross(tv, e1); aa = (tv * pv).sum(1) * inv; bb = (qv @ d) * inv; t_ = (e2 * qv).sum(1) * inv
            hit = good & (aa >= -1e-9) & (bb >= -1e-9) & (aa + bb <= 1 + 1e-9) & (t_ > 0) & back[cand]; isj = JM[cand]; hj = sorted(cand[hit & isj].tolist()); ho = int((hit & ~isj).sum())
            if ho: out["other"] += 1
            elif hj:
                out["jonly"] += 1
                for c_ in hj: out["casts"][c_] = out["casts"].get(c_, 0) + 1
            else: out["none"] += 1
            hit2 = hit & ~dead2[cand]; hj2 = sorted(cand[hit2 & isj].tolist()); ho2 = int((hit2 & ~isj).sum())
            if ho2: out["other2"] += 1
            elif hj2:
                out["jonly2"] += 1
                for c_ in hj2: out["casts2"][c_] = out["casts2"].get(c_, 0) + 1
            else: out["none2"] += 1
            if MODE == "step" and hit.any():
                tn = np.where(hit, t_, np.inf); k0 = int(np.argmin(tn))
                if dead2[cand[k0]]:
                    out["nstep"] += 1
                    if hit2.any(): out["steps"].append(float(np.where(hit2, t_, np.inf).min() - tn[k0]) * 1000)
                    else: out["stepnone"] += 1
    return out
cs = lambda dct: "; ".join("%d on %d" % (c_, dct[c_]) for c_ in sorted(dct)) if dct else "none"
sayS = lambda o: "rays %d | back faces that are joining triangles alone: %d rays | no back face of \"head\": %d rays | a back face that is no joining triangle: %d rays | the joining triangles that cast alone there, with their rays: %s" % (o["rays"], o["jonly"], o["none"], o["other"], cs(o["casts"]))
def sayM(o):
    t = "joining triangles alone %d rays; a back face that is no joining triangle %d rays; NO back face of \"head\" %d rays; the joining triangles that cast alone there, with their rays: %s" % (o["jonly2"], o["other2"], o["none2"], cs(o["casts2"]))
    if MODE == "step":
        st = sorted(o["steps"]); t += " | STEP: rays whose NEAREST back face was one of the 80: %d; of them with a back face behind it on the made file: %d, stepping back by a middle %.2f mm and a greatest %.2f mm; with none behind: %d" % (o["nstep"], len(st), st[len(st) // 2] if st else 0.0, st[-1] if st else 0.0, o["stepnone"])
    return t
TL = open(third).read().split("\n"); c0_ = [i for i, s in enumerate(TL) if s.startswith("######## (C)")][0]; c1_ = [i for i, s in enumerate(TL) if s.startswith("######## THE LIST")][0]; SEC = TL[c0_ + 1:c1_]
def rep(key, o):
    ls = [s for s in SEC if s.startswith("   " + key)]; return len(ls) == 1 and ls[0].endswith(": " + sayS(o))
dlg = json.load(open(laugh)); Ml = np.array(dlg["world"], float).reshape(4, 4).T; Pw5 = world(P0 + moved(dict(dlg["shapes"])), Ml); o5 = rayset(Pw5)
ok1 = o5["jonly"] == 90 and sorted(o5["casts"]) == FOUR
print("######## (3) THE LIGHT. CONTROL (i), the STANDING list at the page's laugh still's own weights and world (tick 60, %s): %s" % (laugh, sayS(o5)))
print("   90 rays and the triangles 37998, 37999, 38004, 38006: %s" % ("YES" if ok1 else "NO"))
if not ok1: print("THE CONTROL (i) DOES NOT HOLD. The tool stops here; nothing of the light or the aim is printed."); sys.exit(10)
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
Pf, left60, wd60, info60, it60 = fit(60, [0.02, -0.03, 0.01, 0.002, -0.001, 0.003]); far = float(np.linalg.norm(Pf - Pw5, axis=1).max()) * 1000; of = rayset(Pf)
ok2 = left60 <= 0.05 and sorted(of["casts"]) == FOUR and 85 <= of["jonly"] <= 95
print("   CONTROL (ii), the fit at tick 60 begun away from the file's world (turned 0.02, -0.03, 0.01 radians, moved 2, -1, 3 mm), the page's tick %s, %d steps: THE LEFTOVER %.3f px (no more than 0.05: %s) | fitted rows at most %.4f mm from the file's world | on the fitted world, the STANDING list: %s"
      % (info60[2], it60, left60, "YES" if left60 <= 0.05 else "NO", far, sayS(of)))
print("   the same four triangles: %s | rays %d beside 90; exactly 90: %s; inside 85 to 95: %s | CONTROL (ii): %s" % ("YES" if sorted(of["casts"]) == FOUR else "NO", of["jonly"], "YES" if of["jonly"] == 90 else "NO", "YES" if 85 <= of["jonly"] <= 95 else "NO", "HOLDS" if ok2 else "DOES NOT HOLD"))
if not ok2: print("THE CONTROL (ii) AT TICK 60 DOES NOT HOLD. The tool stops here; nothing of the light or the aim is printed. | %.1f s" % (time.time() - t00)); sys.exit(11)
print("######## (3) THE POSES, each by its source: the STANDING list and THE MADE FILE's list on the same rays")
NOREP = []; NONE2 = []; DIFF = []
def take(key, name, o):
    r_ = rep(key, o); print("   %s: STANDING LIST: %s (the third sum's print: %s) | THE MADE FILE: %s" % (name, sayS(o), "the same" if r_ else "NOT THE SAME", sayM(o)))
    if not r_: NOREP.append(key)
    NONE2.append((key, o["none2"]))
    if o["jonly2"] != o["jonly"] or o["casts2"] != o["casts"]: DIFF.append(key)
take("tick 60:", "tick 60: the page's laugh still's own world (control (i))", o5)
for t in (18, 70):
    Pt, left, wdf, info, its = fit(t, [0, 0, 0, 0, 0, 0])
    head = "tick %d: the fourth draw's weights of the page's tick %s, the world fitted in %d steps, THE LEFTOVER %.3f px" % (t, info[2], its, left)
    if left > 0.5: print("   %s: NOT FITTED (the leftover is over 0.5 px); not summed." % head); NOREP.append("tick %d: NOT FITTED" % t)
    else: take("tick %d:" % t, head, rayset(Pt))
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
CP = []
for cn_, w, Mw in CELLS:
    Pc = world(P0 + moved(w), Mw); CP.append((cn_, Pc)); take(cn_[:3], cn_, o5 if cn_.startswith("(5)") else rayset(Pc))
print("######## (3) IN ALL: poses summed %d | rays with NO back face of \"head\" on the made file, a pose: %s (the forecast: 0 in each) | poses where the made file's rays of joining triangles alone, or their triangles, are not the standing list's: %s | poses whose standing numbers do not repeat the third sum's print: %s"
      % (len(NONE2), "; ".join("%s %d" % (k_.rstrip(":"), n_) for k_, n_ in NONE2), ", ".join(k_.rstrip(":") for k_ in DIFF) or "none", ", ".join(k_.rstrip(":") for k_ in NOREP) or "none"))
# ---------------------------------------------------------------- (4) the aim by cell, at the seat, on the make's samples
print("######## (4) THE AIM BY CELL at the seat (16 samples a px over the drawing of all 87 joining triangles of the standing file). NEAREST: a joining triangle is nearest the eye. FIRST BY THE WORD: none more than 0.5 mm nearer than the nearest joining triangle.")
MAKE = [0, 0, 4, 1, 3, 0]; BAD = []
fmt = lambda dct: "; ".join("%d on %d" % (k_, dct[k_]) for k_ in sorted(dct)) if dct else "none"
for (cn_, Pc), want in zip(CP, MAKE):
    q, Z = px(Pc); S = set()
    for k in JI:
        a, b_, c = q[T0[k]]; x0, x1 = min(a[0], b_[0], c[0]), max(a[0], b_[0], c[0]); y0, y1 = min(a[1], b_[1], c[1]), max(a[1], b_[1], c[1])
        gx = np.arange(math.ceil(x0 * 4 - 0.5), math.floor(x1 * 4 - 0.5) + 1); gy = np.arange(math.ceil(y0 * 4 - 0.5), math.floor(y1 * 4 - 0.5) + 1)
        if not len(gx) or not len(gy): continue
        X, Y = np.meshgrid((gx + 0.5) / 4, (gy + 0.5) / 4); den = (b_[1] - c[1]) * (a[0] - c[0]) + (c[0] - b_[0]) * (a[1] - c[1])
        if abs(den) < 1e-12: continue
        l1 = ((b_[1] - c[1]) * (X - c[0]) + (c[0] - b_[0]) * (Y - c[1])) / den; l2 = ((c[1] - a[1]) * (X - c[0]) + (a[0] - c[0]) * (Y - c[1])) / den; ins = (l1 >= 0) & (l2 >= 0) & (l1 + l2 <= 1)
        GX, GY = np.meshgrid(gx, gy); S.update(zip(GX[ins].tolist(), GY[ins].tolist()))
    S = sorted(S); n0 = 0; w0 = 0; n2 = 0; w2 = 0; both = 0; whoN = {}; whoW = {}; pxW = set(); crossed = 0
    if S:
        sx = np.array([(x + 0.5) / 4 for x, y in S]); sy = np.array([(y + 0.5) / 4 for x, y in S]); tb0 = q[T0]
        cand = np.nonzero((tb0[:, :, 0].max(1) >= sx.min() - 0.5) & (tb0[:, :, 0].min(1) <= sx.max() + 0.5) & (tb0[:, :, 1].max(1) >= sy.min() - 0.5) & (tb0[:, :, 1].min(1) <= sy.max() + 0.5))[0]
        v0 = Pc[T0[cand, 0]]; e1 = Pc[T0[cand, 1]] - v0; e2 = Pc[T0[cand, 2]] - v0; tv = eye - v0; qv = np.cross(tv, e1); tq = (e2 * qv).sum(1); isJ = JM[cand]; dd = dead2[cand]
        for i in range(len(S)):
            dirn = fw + ((2 * sx[i] / WP - 1) * tt_ * WP / HP) * rr + ((1 - 2 * sy[i] / HP) * tt_) * uu_; dirn /= np.linalg.norm(dirn)
            pv = np.cross(dirn, e2); det = (e1 * pv).sum(1); good = np.abs(det) > 1e-18; inv = np.where(good, 1.0 / np.where(good, det, 1.0), 0.0)
            a_ = (tv * pv).sum(1) * inv; b2 = (qv @ dirn) * inv; t_ = tq * inv; hit = good & (a_ >= 0) & (b2 >= 0) & (a_ + b2 <= 1) & (t_ > 0)
            wasW = False
            if hit.any():
                th = np.where(hit, t_, np.inf); km = int(np.argmin(th)); tJ = np.where(hit & isJ, t_, np.inf).min(); n0 += int(isJ[km]); wasW = bool(np.isfinite(tJ) and th[km] >= tJ - 0.0005); w0 += int(wasW)
            hitm = hit & ~dd
            if hitm.any():
                th = np.where(hitm, t_, np.inf); km = int(np.argmin(th)); tJa = np.where(hitm & isJ, t_, np.inf); tJ = tJa.min()
                if np.isfinite(tJ): crossed += 1
                if isJ[km]: n2 += 1; whoN[int(cand[km])] = whoN.get(int(cand[km]), 0) + 1
                if np.isfinite(tJ) and th[km] >= tJ - 0.0005:
                    kj = int(cand[int(np.argmin(tJa))]); w2 += 1; whoW[kj] = whoW.get(kj, 0) + 1; both += int(wasW); pxW.add((S[i][0] // 4, S[i][1] // 4))
    ctl = n0 == 0 and w0 == want
    if not ctl: BAD.append(cn_[:3])
    print("   %s: samples %d = %.2f px2 | STANDING FILE (control): NEAREST %d samples = %.2f px2, FIRST BY THE WORD %d samples = %.2f px2 (the make's print: 0 and %d samples: %s) | THE MADE FILE: samples whose ray crosses one of the seven: %d | NEAREST %d samples = %.2f px2 (triangles, with samples: %s) | FIRST BY THE WORD %d samples = %.2f px2, in %d whole px (triangles, with samples: %s); of them FIRST BY THE WORD on the standing file too: %d"
          % (cn_[:3], len(S), len(S) / 16, n0, n0 / 16, w0, w0 / 16, want, "the same" if ctl else "NOT THE SAME", crossed, n2, n2 / 16, fmt(whoN), w2, w2 / 16, len(pxW), fmt(whoW), both))
print("   cells where the control on the standing file is NOT THE SAME as the make's print: %s" % (", ".join(BAD) or "none"))
signal.alarm(0)
print("######## (5) ended in %.1f s (the alarm stood at 60 s) | the tool's peak of memory (ru_maxrss): %d MB | root free %d MB, /dev/shm %d MB | the made file %s, %d B, is in no commit and is placed nowhere"
      % (time.time() - t00, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024, shutil.disk_usage("/").free // (1024 * 1024), shutil.disk_usage("/dev/shm").free // (1024 * 1024), path, os.path.getsize(path)))
