"""join1_make.py <rough|film> -- THE TRIAL "join 1" of join1_words.txt (pushed before this tool existed; the lead's B6663 (5)): WAY 1 on one
tier. (b) writes ONE trial file into /dev/shm/join1/pair/, named by its sha256: the standing file byte for byte but for the index entries
of the joining triangles, each written as a triangle of no area. (c) sums, at the seat, what stood nearest the eye before and what stands
nearest on the trial file, in six cells named by their source. The standing head files are READ, never written. No draw, no test, no pin,
no bar. The rule of the joining triangles, the parked place, the worlds L and T and the ray are lining_weld.py's (a0b0270f), copied.
The eyeballs, the stick, the body and the room are NOT in any sum. No line is cut."""
import sys, os, json, math, hashlib, shutil, resource, time
sys.dont_write_bytecode = True
free = shutil.disk_usage("/").free // (1024 * 1024); t00 = time.time()
print("join1_make.py %s | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB" % (" ".join(sys.argv[1:]), free, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
if free < 1640: print("NOT RUN: root's free disk reads under 1,640 MB."); sys.exit(3)
import numpy as np
sys.path.insert(0, "/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo")
import mouth_read as M
tier = sys.argv[1]; assert tier in ("rough", "film"); glb = "public/assets/men/vince-head.%s.glb" % tier; OUT = "/dev/shm/join1/pair"
t92 = "/dev/shm/lip11/mb/tick92.pose.json"; tj = "pipeline/heads/vince/tripo/tripo.json"; rest = "/tmp/vh/joinrest/L_C_%s/restb.%s.json" % (tier, tier); laugh = "/tmp/vh/pw/laugh.%s.json" % tier
gbb = lambda x: hashlib.sha1(b"blob %d\0" % len(x) + x).hexdigest(); gb = lambda p: gbb(open(p, "rb").read())
def read(path):
    g = M.load(path); h = g["head"]; j = g["json"]; at = j["meshes"][h["node"]["mesh"]]["primitives"][0]["attributes"]
    return g, h, j, np.asarray(h["P"], float), np.asarray(h["T"]).astype(np.int64).reshape(-1, 3), np.asarray(h["part"]).astype(int), np.asarray(g["acc"](at["TEXCOORD_0"])).astype(float), np.stack([np.asarray(g["acc"](tg["POSITION"])).astype(float) for tg in h["targets"]])
g, h, j, P0, T0, part, UV, DA = read(glb); N = len(P0); names = list(h["names"]); ex = h["node"]["extras"]; num = ex["partNumbers"]; pname = {v: k for k, v in num.items()}; sk = num["skin"]; mi = num["mouth_interior"]
rawf = open(glb, "rb").read()
print("the files: the standing head %s blob %s, sha256 %s, %d B, rows %d, triangles %d | tripo.json blob %s | the first mouth's %s blob %s | the kept seat rest %s blob %s | the page's laugh still %s blob %s"
      % (glb, gbb(rawf), hashlib.sha256(rawf).hexdigest(), len(rawf), N, len(T0), gb(tj), t92, gb(t92), rest, gb(rest), laugh, gb(laugh)))
uq, cn = np.unique(UV, axis=0, return_counts=True); top = uq[int(np.argmax(cn))]; parked = (np.abs(UV - top) < 1e-9).all(1); hid = (part == sk) & parked
JM = hid[T0].any(1) & (part[T0] == mi).any(1); JI = np.nonzero(JM)[0]; WANT = {"film": 87, "rough": 64}[tier]
print("the parked picture place %.4f, %.4f holds %d rows (skin %d) | THE JOINING TRIANGLES by the rule: %d (the words: %d): %s" % (top[0], top[1], int(parked.sum()), int(hid.sum()), len(JI), WANT, "YES" if len(JI) == WANT else "NO"))
if len(JI) != WANT: print("STOP: the count of the joining triangles is not the words'. No file written."); sys.exit(4)
# ---------------------------------------------------------------- (b) the trial file
prim = j["meshes"][h["node"]["mesh"]]["primitives"][0]; ia = j["accessors"][prim["indices"]]; bv = j["bufferViews"][ia["bufferView"]]
plain = ("sparse" not in ia) and not bv.get("extensions") and not bv.get("byteStride") and not prim.get("extensions") and ia["componentType"] in (5123, 5125) and ia["count"] == 3 * len(T0)
wd = 2 if ia["componentType"] == 5123 else 4; nj = int.from_bytes(rawf[12:16], "little"); off = 20 + nj + 8 + bv.get("byteOffset", 0) + ia.get("byteOffset", 0)
idx = np.frombuffer(rawf, "<u2" if wd == 2 else "<u4", ia["count"], off).astype(np.int64).reshape(-1, 3) if plain else None
same = plain and bool((idx == T0).all()); distinct = bool(((T0[JI, 0] != T0[JI, 1]) & (T0[JI, 1] != T0[JI, 2]) & (T0[JI, 0] != T0[JI, 2])).all())
print("######## (b) THE INDEX: one plain list of whole numbers: %s | %d B a number, %d numbers at byte %d of the file | read from the bytes it is the loader's list of triangles in its order: %s | every joining triangle names three different rows: %s"
      % ("YES" if plain else "NO", wd, ia["count"], off, "YES" if same else "NO", "YES" if distinct else "NO"))
if not (plain and same and distinct): print("STOP: a control of the index fell. No file written."); sys.exit(5)
refs = np.bincount(T0.ravel(), minlength=N); Tn = T0.copy(); dropped = []
for k in JI:
    c = T0[k]; oth = [int(refs[c[i]]) - 1 for i in range(3)]; d = max(range(3), key=lambda i: (oth[i], i)); kept = [i for i in range(3) if i != d]
    Tn[k, d] = c[kept[0]]; dropped.append(int(c[d]))
b = bytearray(rawf); b[off:off + ia["count"] * wd] = Tn.astype("<u2" if wd == 2 else "<u4").tobytes()
A = np.frombuffer(rawf, np.uint8); B = np.frombuffer(bytes(b), np.uint8); df = np.nonzero(A != B)[0]
inside = bool(len(df) and df.min() >= off and df.max() < off + ia["count"] * wd); nent = int((Tn != T0).sum())
sha = hashlib.sha256(bytes(b)).hexdigest(); os.makedirs(OUT, exist_ok=True); path = "%s/%s.vince-head.%s.glb" % (OUT, sha, tier)
print("   the list rewritten: index entries that differ %d (one a joining triangle: %s) | bytes of the file that differ %d, all inside the index's own bytes (%d to %d): %s | length %d B (the standing %d B; bytes added %d)"
      % (nent, "YES" if nent == len(JI) and bool(((Tn != T0).sum(1)[JI] == 1).all()) else "NO", len(df), off, off + ia["count"] * wd - 1, "YES" if inside else "NO", len(b), len(rawf), len(b) - len(rawf)))
if not inside or len(b) != len(rawf) or nent != len(JI): print("STOP: a control of the writing fell. No file written."); sys.exit(6)
open(path, "wb").write(bytes(b))
g2, h2, j2, P2, T2, part2, UV2, DA2 = read(path)
ok = [bool(P2.shape == P0.shape and (P2 == P0).all()), bool((part2 == part).all()), bool((UV2 == UV).all()), bool(DA2.shape == DA.shape and (DA2 == DA).all()), list(h2["names"]) == names, bool((T2 == Tn).all()), json.dumps(j2, sort_keys=True) == json.dumps(j, sort_keys=True)]
print("   THE TRIAL FILE WRITTEN: %s | %d B | blob %s | sha256 %s%s" % (path, os.path.getsize(path), gb(path), sha, " | the limit 10,000,000 B, spare %d B (the standing file's spare 10,468 B)" % (10000000 - os.path.getsize(path)) if tier == "film" else ""))
print("   read again by the loader: the same points %s, parts %s, picture places %s, every shape's moves %s, shapes' names %s, the triangles as rewritten %s, the file's words %s"
      % tuple("YES" if v else "NO" for v in ok))
if not all(ok): os.remove(path); print("STOP: the trial file read again is not as written. The file is deleted."); sys.exit(7)
JM2 = hid[T2].any(1) & (part2[T2] == mi).any(1); three = (T2[:, 0] != T2[:, 1]) & (T2[:, 1] != T2[:, 2]) & (T2[:, 0] != T2[:, 2])
on0 = N - len(np.unique(T0)); on1 = N - len(np.unique(T2)); u0 = np.zeros(N, bool); u0[T0.ravel()] = True; u1 = np.zeros(N, bool); u1[T2.ravel()] = True; lost = u0 & ~u1
print("   on the trial file: triangles that hold a hidden skin row and a row of mouth_interior: %d, of them with three different rows (an area can be over 0): %d | triangles of the list with a row named twice: %d (the standing file: %d) | rows on no triangle: %d (the standing file: %d); the rows that left: %d (hidden skin %d, mouth_interior %d, other %d)"
      % (int(JM2.sum()), int((JM2 & three).sum()), int((~three).sum()), int((~((T0[:, 0] != T0[:, 1]) & (T0[:, 1] != T0[:, 2]) & (T0[:, 0] != T0[:, 2]))).sum()), on1, on0, int(lost.sum()), int((lost & hid).sum()), int((lost & (part == mi)).sum()), int((lost & ~hid & (part != mi)).sum())))
# ---------------------------------------------------------------- (c) the sums at the seat
C = json.load(open(tj)); d92 = json.load(open(t92)); dr = json.load(open(rest)); dlg = json.load(open(laugh))
def find(o, k_):
    if isinstance(o, dict):
        if k_ in o: return o[k_]
        for v in o.values():
            r_ = find(v, k_)
            if r_ is not None: return r_
    return None
OSp = find(C, "openingShape")["poses"]
def moved(w):
    D = np.zeros((N, 3))
    for k_, v in w.items():
        if v and k_ in names: D += v * DA[names.index(k_)]
    return D
WP, HP = 1280, 720; eye = np.array([0, 1.25, 0.898]); fw = np.array([-0.859, 1.23, 0]) - eye; fw /= np.linalg.norm(fw); rr = np.cross(fw, [0, 1, 0]); rr /= np.linalg.norm(rr); uu_ = np.cross(rr, fw); tt_ = math.tan(math.radians(70) / 2)
def px(Pw):
    v = Pw - eye; Z = v @ fw; return np.stack([(v @ rr / Z / (tt_ * WP / HP) + 1) / 2 * WP, (1 - v @ uu_ / Z / tt_) / 2 * HP], -1), Z
Mr = np.array(dr["world"], float).reshape(4, 4).T; Ml = np.array(dlg["world"], float).reshape(4, 4).T
zr = Mr[:3, 2]; to = eye - Mr[:3, 3]; ang = math.atan2(to[0], to[2]) - math.atan2(zr[0], zr[2]); c_, s_ = math.cos(ang), math.sin(ang)
Mt = Mr.copy(); Mt[:3, :3] = np.array([[c_, 0, s_], [0, 1, 0], [-s_, 0, c_]]) @ Mr[:3, :3]
world = lambda Q, Mw: Q @ Mw[:3, :3].T + Mw[:3, 3]
CELLS = [("(1) tripo.json's openingShape.poses.laugh in the world L (the page's laugh still's)", dict(OSp["laugh"]), Ml), ("(2) tripo.json's openingShape.poses.laugh in the world T (the kept rest's, turned %.2f degrees to the eye)" % math.degrees(ang), dict(OSp["laugh"]), Mt),
         ("(3) the first mouth's tick92.pose.json in the world L", dict(d92["shapes"]), Ml), ("(4) the first mouth's tick92.pose.json in the world T", dict(d92["shapes"]), Mt),
         ("(5) the page's laugh still's own weights in its own world", dict(dlg["shapes"]), Ml), ("(6) REST: the kept seat rest's own weights in its own world", dict(dr["shapes"]), Mr)]
seen = ~parked
def kind(Tx, k):
    c = Tx[k]; p = part[c]
    if (p == sk).all(): return "skin in the pictures" if seen[c].any() else "hidden skin"
    return pname.get(int(p[0]), "?") if (p == p[0]).all() else "a triangle of more than one part"
def arrays(Pw, Tx, cand):
    v0 = Pw[Tx[cand, 0]]; e1 = Pw[Tx[cand, 1]] - v0; e2 = Pw[Tx[cand, 2]] - v0; tv = eye - v0; qv = np.cross(tv, e1); return e1, e2, tv, qv, (e2 * qv).sum(1)
def cast(dirn, ar):
    e1, e2, tv, qv, tq = ar; pv = np.cross(dirn, e2); det = (e1 * pv).sum(1); good = np.abs(det) > 1e-18; inv = np.where(good, 1.0 / np.where(good, det, 1.0), 0.0)
    a_ = (tv * pv).sum(1) * inv; b_ = (qv @ dirn) * inv; t_ = tq * inv; return good & (a_ >= 0) & (b_ >= 0) & (a_ + b_ <= 1) & (t_ > 0), t_
behind = np.asarray(ex.get("skinBehindTheLips", []), int); summary = []
for cn_, w, Mw in CELLS:
    Pw = world(P0 + moved(w), Mw); q, Z = px(Pw); assert (Z > 0).all()
    S = set()
    for k in JI:
        a, b_, c = q[T0[k]]; x0, x1 = min(a[0], b_[0], c[0]), max(a[0], b_[0], c[0]); y0, y1 = min(a[1], b_[1], c[1]), max(a[1], b_[1], c[1])
        gx = np.arange(math.ceil(x0 * 4 - 0.5), math.floor(x1 * 4 - 0.5) + 1); gy = np.arange(math.ceil(y0 * 4 - 0.5), math.floor(y1 * 4 - 0.5) + 1)
        if not len(gx) or not len(gy): continue
        X, Y = np.meshgrid((gx + 0.5) / 4, (gy + 0.5) / 4); den = (b_[1] - c[1]) * (a[0] - c[0]) + (c[0] - b_[0]) * (a[1] - c[1])
        if abs(den) < 1e-12: continue
        l1 = ((b_[1] - c[1]) * (X - c[0]) + (c[0] - b_[0]) * (Y - c[1])) / den; l2 = ((c[1] - a[1]) * (X - c[0]) + (a[0] - c[0]) * (Y - c[1])) / den; ins = (l1 >= 0) & (l2 >= 0) & (l1 + l2 <= 1)
        GX, GY = np.meshgrid(gx, gy); S.update(zip(GX[ins].tolist(), GY[ins].tolist()))
    S = sorted(S); print("######## (c) CELL %s (%s) | the joining triangles' own drawing at the seat: %d samples = %.2f px2 (16 a px), in %d whole px" % (cn_, tier, len(S), len(S) / 16, len(set((x // 4, y // 4) for x, y in S))))
    if cn_.startswith("(5)") or cn_.startswith("(6)"):
        qb = q[behind]; print("   THE MOUTH'S BOX at the seat in this cell (the seat px of the %d rows of extras.skinBehindTheLips, widened by 2 px, whole px): x %d..%d, y %d..%d" % (len(behind), math.floor(qb[:, 0].min()) - 2, math.ceil(qb[:, 0].max()) + 2, math.floor(qb[:, 1].min()) - 2, math.ceil(qb[:, 1].max()) + 2))
    if not S: summary.append((cn_, 0.0, 0.0)); print("   no sample: nothing to sum in this cell."); continue
    sx = np.array([(x + 0.5) / 4 for x, y in S]); sy = np.array([(y + 0.5) / 4 for x, y in S])
    tb0 = q[T0]; cand = np.nonzero((tb0[:, :, 0].max(1) >= sx.min() - 0.5) & (tb0[:, :, 0].min(1) <= sx.max() + 0.5) & (tb0[:, :, 1].max(1) >= sy.min() - 0.5) & (tb0[:, :, 1].min(1) <= sy.max() + 0.5))[0]
    ar0 = arrays(Pw, T0, cand); ar1 = arrays(world(P2 + moved(w), Mw), T2, cand); isJ = JM[cand]
    near = []; word = []; now_n = {}; now_w = {}; step = []; none_n = []; none_w = []; trialJ = 0; whoJ = {}
    for i in range(len(S)):
        dirn = fw + ((2 * sx[i] / WP - 1) * tt_ * WP / HP) * rr + ((1 - 2 * sy[i] / HP) * tt_) * uu_; dirn /= np.linalg.norm(dirn)
        hit, t_ = cast(dirn, ar0)
        if not hit.any(): continue
        th = np.where(hit, t_, np.inf); kmin = int(np.argmin(th)); tJ = np.where(hit & isJ, t_, np.inf).min(); isnear = bool(isJ[kmin]); isword = bool(np.isfinite(tJ) and th[kmin] >= tJ - 0.0005)
        if not (isnear or isword): continue
        hit1, t1 = cast(dirn, ar1); th1 = np.where(hit1, t1, np.inf); k1 = int(np.argmin(th1)) if hit1.any() else -1
        if k1 >= 0 and JM[cand[k1]]: trialJ += 1
        kn = kind(T2, cand[k1]) if k1 >= 0 else "NOTHING OF THE HEAD"
        if isnear:
            near.append(S[i]); now_n[kn] = now_n.get(kn, 0) + 1; whoJ[int(cand[kmin])] = whoJ.get(int(cand[kmin]), 0) + 1
            if k1 >= 0: step.append((th1[k1] - th[kmin]) * 1000)
            else: none_n.append(S[i])
        if isword:
            word.append(S[i]); now_w[kn] = now_w.get(kn, 0) + 1
            if k1 < 0: none_w.append(S[i])
    wpx = lambda L: len(set((x // 4, y // 4) for x, y in L)); bx = lambda L: ("x %.2f to %.2f, y %.2f to %.2f" % (min((x + 0.5) / 4 for x, y in L), max((x + 0.5) / 4 for x, y in L), min((y + 0.5) / 4 for x, y in L), max((y + 0.5) / 4 for x, y in L))) if L else "none"
    fmt = lambda dct: "; ".join("%s %.2f" % (k_, v / 16) for k_, v in sorted(dct.items(), key=lambda q_: -q_[1])) if dct else "none"
    print("   ON THE STANDING FILE: a joining triangle NEAREST the eye: %d samples = %.2f px2, in %d whole px, at the seat %s | FIRST BY THE WORD (none more than 0.5 mm nearer): %d samples = %.2f px2, in %d whole px | triangles of the head tried a ray: %d of %d"
          % (len(near), len(near) / 16, wpx(near), bx(near), len(word), len(word) / 16, wpx(word), len(cand), len(T0)))
    print("      the joining triangles NEAREST, each with its rows and its px2: %s" % ("; ".join("%d %s %.2f" % (k_, T0[k_].tolist(), v / 16) for k_, v in sorted(whoJ.items(), key=lambda q_: -q_[1])) if whoJ else "none"))
    print("   ON THE TRIAL FILE at those samples: a joining triangle nearest the eye: %d samples | where one stood NEAREST before, nearest now, px2 by part: %s | of them NOTHING OF THE HEAD: %d samples = %.2f px2, in %d whole px | how far behind the standing nearest the new nearest stands: middle %.2f mm, greatest %.2f mm"
          % (trialJ, fmt(now_n), len(none_n), len(none_n) / 16, wpx(none_n), float(np.median(step)) if step else 0.0, max(step) if step else 0.0))
    print("      where one stood FIRST BY THE WORD before, nearest now, px2 by part: %s | of them NOTHING OF THE HEAD: %d samples = %.2f px2, in %d whole px" % (fmt(now_w), len(none_w), len(none_w) / 16, wpx(none_w)))
    summary.append((cn_, len(near) / 16, len(word) / 16))
print("######## THE CELLS IN ONE LINE (%s), px2 at the seat where a joining triangle stood NEAREST | FIRST BY THE WORD: %s" % (tier, "; ".join("%s %.2f | %.2f" % (cn_[:3], a_, b_) for cn_, a_, b_ in summary)))
print("ended | %.1f s | the greatest memory held %d MB | root free %d MB, /dev/shm %d MB" % (time.time() - t00, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024, shutil.disk_usage("/").free // (1024 * 1024), shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
