"""near19.py <rough|film> [pose file] -- THE READ of near19_words.txt (pushed before this tool existed; the lead's B6552 (3)): by file and
by sum, on the placed pair: (i) the sparse lists of the shapes that part the five pairs, (ii) every near pair that spreads, (iii) the rows
of the hidden colour. NO MEND, NO MAKE: no file is written, no point, triangle, move or mark is changed; no draw; no bar. The lines from
the imports down to the ray sum are five_gaps.py's own (d7c472d9), taken by sed, its first print's name changed; R, L, T, the cameras and
the pairs' rule are as there. The eyeballs, the stick, the body and the room are NOT in any sum here. Distances are the file's units times
1000, said as mm. No line is cut."""
import sys, os, json, math, hashlib, shutil, resource, time, itertools
sys.dont_write_bytecode = True
free = shutil.disk_usage("/").free // (1024 * 1024); t00 = time.time()
print("near19.py %s | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB" % (" ".join(sys.argv[1:]), free, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
if free < 1640: print("NOT RUN: root's free disk reads under 1,640 MB."); sys.exit(3)
import numpy as np
sys.path.insert(0, "/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo")
import mouth_read as M
tier = sys.argv[1]; assert tier in ("rough", "film"); glb = "public/assets/men/vince-head.%s.glb" % tier; pose = sys.argv[2] if len(sys.argv) > 2 else "/dev/shm/lip11/mb/tick92.pose.json"
rest = "/tmp/vh/joinrest/L_C_%s/restb.%s.json" % (tier, tier); laugh = "/tmp/vh/pw/laugh.%s.json" % tier
gb = lambda p: hashlib.sha1(b"blob %d\0" % os.path.getsize(p) + open(p, "rb").read()).hexdigest()
g = M.load(glb); h = g["head"]; j = g["json"]; P0 = np.asarray(h["P"], float); T0 = np.asarray(h["T"]).astype(np.int64); part = np.asarray(h["part"]); ex = h["node"]["extras"]; num = ex["partNumbers"]; sk = num["skin"]; N = len(P0)
pname = {v: k for k, v in num.items()}; names = list(h["names"])
at = j["meshes"][h["node"]["mesh"]]["primitives"][0]["attributes"]; UV = g["acc"](at["TEXCOORD_0"]).astype(float); NO = g["acc"](at["NORMAL"]).astype(float); CO = g["acc"](at["COLOR_0"])
DA = np.stack([g["acc"](h["targets"][i]["POSITION"]).astype(float) for i in range(len(names))])
d = json.load(open(pose)); w = dict(d["shapes"]); dr = json.load(open(rest)); wr = dict(dr["shapes"]); dlg = json.load(open(laugh))
Pl = np.asarray(M.posed(g, w), float); Pr = np.asarray(M.posed(g, wr), float)
print("the files: the head %s blob %s, %d B | the pose %s blob %s | the kept seat rest %s blob %s | the laugh still (its world alone) %s blob %s"
      % (glb, gb(glb), os.path.getsize(glb), pose, gb(pose), rest, gb(rest), laugh, gb(laugh)))
print("the pose's weights: %s" % json.dumps(w))
CAMS = {"seat": "0,1.25,0.898,-0.859,1.23,0,70", "close": "0,1.25,0.898,-0.827,1.26,0,13.3"}; WP, HP = 1280, 720; eye = np.array([0, 1.25, 0.898])
def px(Pw, cam):
    cv = [float(v) for v in CAMS[cam].split(",")]; e = np.array(cv[:3]); f = np.array(cv[3:6]) - e; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); t = math.tan(math.radians(cv[6]) / 2)
    v = Pw - e; Z = v @ f; return np.stack([(v @ r / Z / (t * WP / HP) + 1) / 2 * WP, (1 - v @ u / Z / t) / 2 * HP], -1)
Mr = np.array(dr["world"], float).reshape(4, 4).T; Ml = np.array(dlg["world"], float).reshape(4, 4).T
zr = Mr[:3, 2]; to = eye - Mr[:3, 3]; ang = math.atan2(to[0], to[2]) - math.atan2(zr[0], zr[2]); c_, s_ = math.cos(ang), math.sin(ang)
Mt = Mr.copy(); Mt[:3, :3] = np.array([[c_, 0, s_], [0, 1, 0], [-s_, 0, c_]]) @ Mr[:3, :3]
zt = Mt[:3, 2]; print("the worlds: R the kept rest's; L the laugh still's; T = R's turned by %.2f degrees about the upright (the head's z axis then %.3f, %.3f, %.3f; the way to the eye %.3f, %.3f, %.3f, unit) | the turns' determinants: R %.4f, L %.4f, T %.4f"
                       % (math.degrees(ang), zt[0], zt[1], zt[2], *(to / np.linalg.norm(to)), np.linalg.det(Mr[:3, :3]), np.linalg.det(Ml[:3, :3]), np.linalg.det(Mt[:3, :3])))
world = lambda P, Mw: P @ Mw[:3, :3].T + Mw[:3, 3]
ST = {"R": world(Pr, Mr), "L": world(Pl, Ml), "T": world(Pl, Mt)}
skin = part == sk; used = np.zeros(N, bool); used[T0.ravel()] = True; ok = skin & used
_, wid = np.unique(P0, axis=0, return_inverse=True); wid = np.asarray(wid).ravel()
groups = {}
for r_ in np.argsort(wid, kind="stable"):
    if ok[r_]: groups.setdefault(int(wid[r_]), []).append(int(r_))
pairs = [(a, b) for v in groups.values() if len(v) > 1 for a, b in itertools.combinations(v, 2)]
A_ = np.array([p[0] for p in pairs]); B_ = np.array([p[1] for p in pairs]); dl = np.linalg.norm(Pl[A_] - Pl[B_], axis=1) * 1000
five = [pairs[i] for i in np.argsort(-dl) if dl[i] > 0.05]
print("######## (%s) THE PARTED PAIRS by pair_part.py's rule at this pose: %d of %d pairs: %s" % (tier, len(five), len(pairs), "; ".join("rows %d and %d, %.3f mm" % (a, b, np.linalg.norm(Pl[a] - Pl[b]) * 1000) for a, b in five)))
behind = np.zeros(N, bool); behind[np.asarray(ex.get("skinBehindTheLips", []), int)] = True
TS = T0[(part[T0] == sk).all(1)]; tpart = np.where((part[T0] == part[T0[:, :1]]).all(1), part[T0[:, 0]], -1); tname = lambda k: pname.get(int(k), "more than one part")
balls = [(str(nd.get("name")), np.array(nd.get("translation", [0, 0, 0]), float)) for nd in j["nodes"] if str(nd.get("name", "")).startswith("eyeball_")]
def ray(Pw, o, dirn):
    v0 = Pw[T0[:, 0]]; e1 = Pw[T0[:, 1]] - v0; e2 = Pw[T0[:, 2]] - v0; pv = np.cross(dirn, e2); det = (e1 * pv).sum(1); good = np.abs(det) > 1e-18; inv = np.where(good, 1.0 / np.where(good, det, 1.0), 0.0)
    tv = o - v0; uu = (tv * pv).sum(1) * inv; qv = np.cross(tv, e1); vv = (qv @ dirn) * inv; tt = (e2 * qv).sum(1) * inv; hit = good & (uu >= 0) & (vv >= 0) & (uu + vv <= 1) & (tt > 0)
    return np.nonzero(hit)[0], tt[hit], det[hit] < 0
raw = open(glb, "rb").read(); nj = int.from_bytes(raw[12:16], "little"); bin_ = raw[20 + nj + 8:]
tacc = [j["accessors"][h["targets"][i]["POSITION"]] for i in range(len(names))]
def splist(a_):
    if "sparse" not in a_: return None
    sp = a_["sparse"]; bi = j["bufferViews"][sp["indices"]["bufferView"]]
    return np.frombuffer(bin_, M.CT[sp["indices"]["componentType"]], sp["count"], bi.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0))
SL = [splist(a_) for a_ in tacc]; isz = sorted({int(np.dtype(M.CT[a_["sparse"]["indices"]["componentType"]]).itemsize) for a_ in tacc if "sparse" in a_}); vsz = sorted({int(np.dtype(M.CT[a_["componentType"]]).itemsize) for a_ in tacc})
entry = max(isz) + 3 * max(vsz) if isz else 0; cnts = [len(s) for s in SL if s is not None]
print("######## (%s) (i) THE SPARSE LISTS: the head's %d shapes: with a sparse list %d (their entries: least %d, greatest %d, sum %d), with a bufferView of their own %d | bytes of an index %s, of one of a move's three numbers %s; one entry = %d B (padding to four bytes and a longer count in the file's words NOT counted)"
      % (tier, len(names), len(cnts), min(cnts) if cnts else 0, max(cnts) if cnts else 0, sum(cnts), sum(1 for a_ in tacc if "bufferView" in a_), isz, vsz, entry))
tot = [0, 0, 0, 0]
for a, b in five:
    lo, hi = min(a, b), max(a, b); unit = np.linalg.norm(DA[:, lo] - DA[:, hi], axis=1) * 1000; s12 = [i for i in range(len(names)) if unit[i] > 0.001]
    inl = lambda r, i: SL[i] is None or bool((SL[i] == r).any()); zero = lambda r, i: not DA[i, r].any()
    w1a = [names[i] for i in s12 if not inl(hi, i) and not zero(lo, i)]; w1d = [names[i] for i in s12 if inl(hi, i) and zero(lo, i) and SL[i] is not None]
    w2a = [names[i] for i in s12 if not inl(lo, i) and not zero(hi, i)]; w2d = [names[i] for i in s12 if inl(lo, i) and zero(hi, i) and SL[i] is not None]
    tot = [tot[0] + len(w1a), tot[1] + len(w1d), tot[2] + len(w2a), tot[3] + len(w2d)]
    print("   rows %d and %d: the shapes that part them %d (%s) | in the list: row %d in %d, row %d in %d | its stored move 0: row %d in %d, row %d in %d | row %d takes row %d's move: entries added %d %s, entries it could leave out %d %s | row %d takes row %d's move: entries added %d %s, entries it could leave out %d %s"
          % (lo, hi, len(s12), ", ".join(names[i] for i in s12), lo, sum(inl(lo, i) for i in s12), hi, sum(inl(hi, i) for i in s12), lo, sum(zero(lo, i) for i in s12), hi, sum(zero(hi, i) for i in s12),
             hi, lo, len(w1a), w1a, len(w1d), w1d, lo, hi, len(w2a), w2a, len(w2d), w2d))
print("   THE SUM over this tier's %d pairs: the higher row takes the lower row's move: %d entries added = %d B, %d could be left out = %d B | the lower row takes the higher row's: %d entries added = %d B, %d could be left out = %d B"
      % (len(five), tot[0], tot[0] * entry, tot[1], tot[1] * entry, tot[2], tot[2] * entry, tot[3], tot[3] * entry))
idx = np.nonzero(ok)[0]; Pk = P0[idx]; got = []
for c0 in range(0, len(idx), 256):
    D = np.sqrt(((Pk[c0:c0 + 256, None, :] - Pk[None, :, :]) ** 2).sum(2)); ii, jj = np.nonzero(D <= 1.0e-5)
    for i_, j_ in zip(ii, jj):
        x, y = int(idx[c0 + i_]), int(idx[j_])
        if x < y and wid[x] != wid[y]: got.append((float(np.linalg.norm(Pl[x] - Pl[y]) * 1000 - D[i_, j_] * 1000), x, y, float(D[i_, j_]) * 1000))
sides = set()
for k0, k1 in ((0, 1), (1, 2), (2, 0)):
    lo_ = np.minimum(T0[:, k0], T0[:, k1]); hi_ = np.maximum(T0[:, k0], T0[:, k1]); sides.update((lo_ * N + hi_).tolist())
spread = sorted((q for q in got if q[0] > 0.05), reverse=True); brows = np.nonzero(behind)[0]
print("######## (%s) (ii) THE NEAR PAIRS THAT SPREAD: near and not equal, no more than 0.010 mm apart at rest: %d pairs; of them over 0.05 mm further apart at the pose: %d; of those the two ends of one triangle side: %d; under y -170 mm: %d; within 10 mm of the skin behind the lips: %d"
      % (tier, len(got), len(spread), sum(1 for q in spread if q[1] * N + q[2] in sides), sum(1 for q in spread if P0[q[1], 1] * 1000 < -170), sum(1 for q in spread if np.linalg.norm(P0[brows] - P0[q[1]], axis=1).min() * 1000 <= 10)))
for more_, a, b, m0 in spread:
    p = P0[a]; near = []
    for nm, k in num.items():
        rows = np.nonzero(part == k)[0]
        if k != sk and len(rows): dd = np.linalg.norm(P0[rows] - p, axis=1) * 1000; near.append((float(dd.min()), nm))
    near.sort(); unit = np.linalg.norm(DA[:, a] - DA[:, b], axis=1) * 1000; sh = sorted(((abs(w.get(nm, 0)) * unit[i], nm) for i, nm in enumerate(names) if w.get(nm, 0)), reverse=True)[:2]
    both = int(((T0 == a).any(1) & (T0 == b).any(1)).sum()); hold = TS[(TS == a).any(1) | (TS == b).any(1)]; pxs = {"seat": [], "close": []}; fr_ = []; rays = []
    for st in ("R", "L", "T"):
        Pw = ST[st]
        for cam in ("seat", "close"):
            q = px(Pw[[a, b]], cam); pxs[cam].append("%.2f" % np.linalg.norm(q[0] - q[1]))
            if cam == "seat" and st == "L": at_l = "%.1f, %.1f" % ((q[0, 0] + q[1, 0]) / 2, (q[0, 1] + q[1, 1]) / 2)
        v0 = Pw[hold[:, 0]]; n = np.cross(Pw[hold[:, 1]] - v0, Pw[hold[:, 2]] - v0); cen = Pw[hold].mean(1); fr_.append("%d" % int((((n * (eye - cen)).sum(1) > 0) & (np.linalg.norm(n, axis=1) / 2 * 1e6 > 0.001)).sum()))
        mid = (Pw[a] + Pw[b]) / 2; t0 = np.linalg.norm(mid - eye); ti, tt, back = ray(Pw, eye, (mid - eye) / t0); mmr = (tt - t0) * 1000; inf = mmr < -0.5; beh = mmr > 0.5
        fs = "none" if not inf.any() else (lambda i: "%s %.1f mm in front (its %s toward the eye)" % (tname(tpart[ti[i]]), -mmr[i], "back" if back[i] else "front"))(int(np.argmin(np.where(inf, tt, 1e9))))
        bs = "none" if not beh.any() else (lambda i: "%s %.1f mm behind (its %s toward the eye)" % (tname(tpart[ti[i]]), mmr[i], "back" if back[i] else "front"))(int(np.argmin(np.where(beh, tt, 1e9))))
        if st != "R": rays.append("at %s the nearest the eye in front: %s; the nearest behind: %s" % (st, fs, bs))
    print("   rows %d and %d | apart at rest %.4f, at R's shapes %.3f, at the pose's %.3f mm | place at rest %.1f, %.1f, %.1f mm | the nearest other part %s %.1f mm; the skin behind the lips %.1f mm | the two ends of one triangle side: %s; triangles that hold both %d; skin triangles that hold either %d | the pose's shapes with the greatest share: %s | px apart at R, L, T: seat %s; close %s; seat px at L (%s) | fronts toward the eye at R, L, T: %s of %d | %s"
          % (a, b, m0, np.linalg.norm(Pr[a] - Pr[b]) * 1000, np.linalg.norm(Pl[a] - Pl[b]) * 1000, p[0] * 1000, p[1] * 1000, p[2] * 1000, near[0][1], near[0][0], np.linalg.norm(P0[brows] - p, axis=1).min() * 1000,
             "yes" if a * N + b in sides else "no", both, len(hold), ", ".join("%s %.3f mm" % (nm, v) for v, nm in sh), ", ".join(pxs["seat"]), ", ".join(pxs["close"]), at_l, ", ".join(fr_), len(hold), "; ".join(rays)))
fc = skin & (CO[:, :3] == np.array([157, 52, 44])).all(1); print("######## (%s) (iii) THE ROWS OF THE COLOUR 157, 52, 44: skin rows %d (that a triangle holds %d); point colours' type %s" % (tier, int(fc.sum()), int((fc & used).sum()), CO.dtype))
if fc.any():
    uq, cn = np.unique(UV[fc], axis=0, return_counts=True); top = uq[int(np.argmax(cn))]; at_top = (np.abs(UV - top) < 1e-9).all(1)
    dball = [np.linalg.norm(P0 - tr, axis=1) * 1000 for _, tr in balls]; byeye = np.zeros(N, bool)
    for dd in dball: byeye |= dd <= 45
    print("   their picture places: %d distinct; the commonest %.4f, %.4f holds %d of them; skin rows at that picture place %d, of them NOT of the colour %d | of the %d: in the skin behind the lips %d; no more than 45 mm from an eyeball node's place %d; neither %d"
          % (len(uq), top[0], top[1], int(cn.max()), int((at_top & skin).sum()), int((at_top & skin & ~fc).sum()), int(fc.sum()), int((fc & behind).sum()), int((fc & byeye & ~behind).sum()), int((fc & ~byeye & ~behind).sum())))
for a, b in five:
    for r in (a, b):
        tr = TS[(TS == r).any(1)]; n = np.cross(P0[tr[:, 1]] - P0[tr[:, 0]], P0[tr[:, 2]] - P0[tr[:, 0]]).sum(0); ang = math.degrees(math.acos(max(-1.0, min(1.0, float(n @ NO[r]) / (np.linalg.norm(n) * np.linalg.norm(NO[r]) + 1e-30)))))
        oth = np.unique(tr[tr != r])
        print("   row %d (pair %d and %d): point colour %s, picture place %.4f, %.4f | its stored normal stands %.1f degrees from the facing of its own %d skin triangles (their summed facing at rest %.3f, %.3f, %.3f, unit) | the other corners of those triangles: %d rows, of the colour 157, 52, 44: %d"
              % (r, a, b, CO[r].tolist(), UV[r, 0], UV[r, 1], ang, len(tr), *(n / (np.linalg.norm(n) + 1e-30)), len(oth), int((CO[oth, :3] == np.array([157, 52, 44])).all(1).sum())))
print("ended | %.1f s | the greatest memory held %d MB | root free %d MB, /dev/shm %d MB" % (time.time() - t00, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024, shutil.disk_usage("/").free // (1024 * 1024), shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
