"""lining_weld2.py <rough|film> -- lining_weld.py (a0b0270f) with one more table (each triangle CLOSE TO SEEN SKIN, its rows); THE READ of lining_weld_words.txt (pushed before this tool existed; the lead's B6595 (4) (a) and (b)): by file
and by sum, on one tier of the placed pair: (a) the triangles that hold a hidden skin row and a row of the lining (where, which material,
in front of seen skin or not at LAUGH and T92 from the one eye point of the seat's and the close camera); (b) the weld on paper of the
pairs at one place whose moves differ. NO MEND, NO MAKE: no file is written, no point, triangle, move or mark is changed; no draw; no bar.
The loader, the lists, the parked place and the poses are seam_open2.py's (fab02d13); the cameras, the worlds R, L, T and the ray are
near19.py's (40ff63f3). The eyeballs, the stick, the body and the room are NOT in any sum. Distances are the file's units times 1000, said
as mm. No line is cut."""
import sys, os, json, math, hashlib, shutil, resource, time
sys.dont_write_bytecode = True
free = shutil.disk_usage("/").free // (1024 * 1024); t00 = time.time()
print("lining_weld2.py %s | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB" % (" ".join(sys.argv[1:]), free, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
if free < 1640: print("NOT RUN: root's free disk reads under 1,640 MB."); sys.exit(3)
import numpy as np
sys.path.insert(0, "/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo")
import mouth_read as M
tier = sys.argv[1]; assert tier in ("rough", "film"); glb = "public/assets/men/vince-head.%s.glb" % tier; t92 = "/dev/shm/lip11/mb/tick92.pose.json"; tj = "pipeline/heads/vince/tripo/tripo.json"
rest = "/tmp/vh/joinrest/L_C_%s/restb.%s.json" % (tier, tier); laugh = "/tmp/vh/pw/laugh.%s.json" % tier
gb = lambda p: hashlib.sha1(b"blob %d\0" % os.path.getsize(p) + open(p, "rb").read()).hexdigest()
g = M.load(glb); h = g["head"]; j = g["json"]; P0 = np.asarray(h["P"], float); T0 = np.asarray(h["T"]).astype(np.int64); part = np.asarray(h["part"]).astype(int); ex = h["node"]["extras"]; num = ex["partNumbers"]; N = len(P0)
pname = {v: k for k, v in num.items()}; names = list(h["names"]); S = len(names); sk = num["skin"]; mi = num["mouth_interior"]
mesh = j["meshes"][h["node"]["mesh"]]; prims = mesh["primitives"]; at = prims[0]["attributes"]; UV = g["acc"](at["TEXCOORD_0"]).astype(float)
print("the files: the head %s blob %s, %d B, rows %d, triangles %d | T92 %s blob %s | %s blob %s | the kept seat rest %s blob %s | the laugh still (its world alone) %s blob %s"
      % (glb, gb(glb), os.path.getsize(glb), N, len(T0), t92, gb(t92), tj, gb(tj), rest, gb(rest), laugh, gb(laugh)))
DA = np.stack([g["acc"](h["targets"][i]["POSITION"]).astype(float) for i in range(S)])           # S x N x 3, a row not in a list has the move 0
inlist = np.zeros((S, N), bool); rawf = open(glb, "rb").read(); nj = int.from_bytes(rawf[12:16], "little"); raw = rawf[20 + nj + 8:]
tacc = [j["accessors"][h["targets"][i]["POSITION"]] for i in range(S)]
for i in range(S):
    a_ = tacc[i]
    if "sparse" in a_:
        sp = a_["sparse"]; bi = j["bufferViews"][sp["indices"]["bufferView"]]
        inlist[i, np.frombuffer(raw, M.CT[sp["indices"]["componentType"]], sp["count"], bi.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0)).astype(np.int64)] = True
    elif "bufferView" in a_: inlist[i] = True
entry = 14
C = json.load(open(tj)); d92 = json.load(open(t92)); dr = json.load(open(rest)); dlg = json.load(open(laugh))
def find(o, k_, path=""):
    if isinstance(o, dict):
        if k_ in o: return o[k_], path + "." + k_
        for a_, v in o.items():
            r_ = find(v, k_, path + "." + a_)
            if r_ is not None: return r_
    return None
OSf, OSpath = find(C, "openingShape"); OSp = OSf["poses"]; print("the laugh is tripo.json's %s.poses.laugh; T92 is the first mouth's builder's file" % OSpath.lstrip("."))
POSES = [("LAUGH", dict(OSp["laugh"])), ("T92", dict(d92["shapes"]))]
def moved(w):
    D = np.zeros((N, 3))
    for k_, v in w.items():
        if v and k_ in names: D += v * DA[names.index(k_)]
    return D
CAMS = {"seat": "0,1.25,0.898,-0.859,1.23,0,70", "close": "0,1.25,0.898,-0.827,1.26,0,13.3"}; WP, HP = 1280, 720; eye = np.array([0, 1.25, 0.898])
def px(Pw, cam):
    cv = [float(v) for v in CAMS[cam].split(",")]; e = np.array(cv[:3]); f = np.array(cv[3:6]) - e; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); t = math.tan(math.radians(cv[6]) / 2)
    v = Pw - e; Z = v @ f; return np.stack([(v @ r / Z / (t * WP / HP) + 1) / 2 * WP, (1 - v @ u / Z / t) / 2 * HP], -1)
Mr = np.array(dr["world"], float).reshape(4, 4).T; Ml = np.array(dlg["world"], float).reshape(4, 4).T
zr = Mr[:3, 2]; to = eye - Mr[:3, 3]; ang = math.atan2(to[0], to[2]) - math.atan2(zr[0], zr[2]); c_, s_ = math.cos(ang), math.sin(ang)
Mt = Mr.copy(); Mt[:3, :3] = np.array([[c_, 0, s_], [0, 1, 0], [-s_, 0, c_]]) @ Mr[:3, :3]
print("the worlds: L the laugh still's; T = the kept rest's turned by %.2f degrees about the upright | the turns' determinants: L %.4f, T %.4f | both cameras' eye point %s" % (math.degrees(ang), np.linalg.det(Ml[:3, :3]), np.linalg.det(Mt[:3, :3]), eye.tolist()))
world = lambda P, Mw: P @ Mw[:3, :3].T + Mw[:3, 3]
WORLDS = [("L", Ml), ("T", Mt)]
uq, cn = np.unique(UV, axis=0, return_counts=True); top = uq[int(np.argmax(cn))]; parked = (np.abs(UV - top) < 1e-9).all(1)
print("the parked picture place %.4f, %.4f holds %d rows (skin %d)" % (top[0], top[1], int(parked.sum()), int((parked & (part == sk)).sum())))
hid = (part == sk) & parked; seen = ~parked; used = np.zeros(N, bool); used[T0.ravel()] = True
behind = np.zeros(N, bool); behind[np.asarray(ex.get("skinBehindTheLips", []), int)] = True; PB = P0[behind]
balls = [np.array(nd.get("translation", [0, 0, 0]), float) for nd in j["nodes"] if str(nd.get("name", "")).startswith("eyeball_")]
def where(p):
    if len(PB) and np.linalg.norm(PB - p, axis=1).min() * 1000 <= 15: return "BY THE LIPS"
    if any(np.linalg.norm(p - c) * 1000 <= 45 for c in balls): return "BY AN EYE"
    return "ELSEWHERE"
tskin = (part[T0] == sk).all(1); tseen = tskin & seen[T0].any(1); thid = tskin & ~tseen
tpart = np.where((part[T0] == part[T0[:, :1]]).all(1), part[T0[:, 0]], -1)
def tkind(k):
    if tseen[k]: return "skin with a row in the pictures"
    if thid[k]: return "hidden skin"
    return pname.get(int(tpart[k]), "more than one part")
# ---------------------------------------------------------------- (a) the joining triangles
JM = hid[T0].any(1) & (part[T0] == mi).any(1); JI = np.nonzero(JM)[0]; J = T0[JI]
print("######## (%s) (a) THE JOINING TRIANGLES: triangles that hold a hidden skin row and a row of mouth_interior: %d | of them with a parked row of mouth_interior: %d | with a third part: %d | corners: hidden skin %d, skin in the pictures %d, mouth_interior %d (parked %d)"
      % (tier, len(J), int((parked[J] & (part[J] == mi)).any(1).sum()), int(((part[J] != sk) & (part[J] != mi)).any(1).sum()), int(hid[J].sum()), int(((part[J] == sk) & ~parked[J]).sum()), int((part[J] == mi).sum()), int((parked[J] & (part[J] == mi)).sum())))
print("   the head's mesh: %d primitive(s); the first one's material number %s; its indices' count %d = %d triangles (all the head's triangles are its own: %s)"
      % (len(prims), prims[0].get("material"), j["accessors"][prims[0]["indices"]]["count"], j["accessors"][prims[0]["indices"]]["count"] // 3, "yes" if j["accessors"][prims[0]["indices"]]["count"] // 3 == len(T0) else "no"))
mt = j.get("materials", [])[prims[0]["material"]] if prims[0].get("material") is not None else None
print("   that material as the file has it (whole): %s" % json.dumps(mt, sort_keys=True))
print("   the file's materials, number and name: %s" % "; ".join("%d %s" % (i, m_.get("name")) for i, m_ in enumerate(j.get("materials", []))))
if len(J):
    cor = P0[J].reshape(-1, 3) * 1000; mid0 = P0[J].mean(1); dB = np.array([np.linalg.norm(PB - m_, axis=1).min() * 1000 for m_ in mid0]) if len(PB) else np.full(len(J), np.inf)
    ar = np.linalg.norm(np.cross(P0[J[:, 1]] - P0[J[:, 0]], P0[J[:, 2]] - P0[J[:, 0]]), axis=1) / 2 * 1e6
    print("   where at rest: x %.1f to %.1f, y %.1f to %.1f, z %.1f to %.1f mm | middles with x under 0: %d, over 0: %d | each middle from the nearest row of extras.skinBehindTheLips: least %.2f, greatest %.2f mm; within 15 mm: %d of %d | their hidden skin corners that are in extras.skinBehindTheLips: %d of %d | area at rest: least %.4f, greatest %.3f, sum %.2f mm2"
          % (cor[:, 0].min(), cor[:, 0].max(), cor[:, 1].min(), cor[:, 1].max(), cor[:, 2].min(), cor[:, 2].max(), int((mid0[:, 0] < 0).sum()), int((mid0[:, 0] > 0).sum()), dB.min(), dB.max(), int((dB <= 15).sum()), len(J), int((hid[J] & behind[J]).sum()), int(hid[J].sum()), ar.min(), ar.max(), ar.sum()))
    BW = np.array([[1 / 3, 1 / 3, 1 / 3], [2 / 3, 1 / 6, 1 / 6], [1 / 6, 2 / 3, 1 / 6], [1 / 6, 1 / 6, 2 / 3], [0.45 + 1 / 30, 0.45 + 1 / 30, 1 / 30], [1 / 30, 0.45 + 1 / 30, 0.45 + 1 / 30], [0.45 + 1 / 30, 1 / 30, 0.45 + 1 / 30]])
    for pn, w in POSES:
        Pp = P0 + moved(w)
        for wn, Mw in WORLDS:
            Pw = world(Pp, Mw); v0 = Pw[T0[:, 0]]; e1 = Pw[T0[:, 1]] - v0; e2 = Pw[T0[:, 2]] - v0; tv = eye - v0; qv = np.cross(tv, e1); tq = (e2 * qv).sum(1)
            nfirst = np.zeros(len(J), int); nfront = np.zeros(len(J), int); nclose = np.zeros(len(J), int); kin = {}; kbeh = {}; cmm = {}; facing = np.zeros(len(J), bool)
            for q in range(len(J)):
                c3 = Pw[J[q]]; nrm = np.cross(c3[1] - c3[0], c3[2] - c3[0]); facing[q] = float(nrm @ (eye - c3.mean(0))) > 0
                for bw in BW:
                    pt = bw @ c3; t0 = np.linalg.norm(pt - eye); dirn = (pt - eye) / t0
                    pv = np.cross(dirn, e2); det = (e1 * pv).sum(1); good = np.abs(det) > 1e-18; inv = np.where(good, 1.0 / np.where(good, det, 1.0), 0.0)
                    uu = (tv * pv).sum(1) * inv; vv = (qv @ dirn) * inv; tt = tq * inv; hit = good & (uu >= 0) & (vv >= 0) & (uu + vv <= 1) & (tt > 0); hit[JI[q]] = False
                    ti = np.nonzero(hit)[0]; mmr = (tt[ti] - t0) * 1000; inf = mmr < -0.5; beh = mmr > 0.5
                    cl = tseen[ti] & (np.abs(mmr) <= 0.5)
                    if cl.any(): nclose[q] += 1; cmm.setdefault(q, []).append(float(mmr[cl][int(np.argmin(np.abs(mmr[cl])))]))
                    if inf.any():
                        k_ = tkind(ti[int(np.argmin(np.where(inf, mmr, 1e9)))]); kin[k_] = kin.get(k_, 0) + 1
                    else:
                        nfirst[q] += 1
                        if (tseen[ti] & beh).any(): nfront[q] += 1
                        k_ = tkind(ti[int(np.argmin(np.where(beh, mmr, 1e9)))]) if beh.any() else "nothing of the head"; kbeh[k_] = kbeh.get(k_, 0) + 1
            F = np.nonzero(nfirst > 0)[0]
            print("   at %s in the world %s: front toward the eye %d of %d | FIRST: %d triangles (%d of %d places) | IN FRONT OF SEEN SKIN: %d triangles (%d places) | CLOSE TO SEEN SKIN: %d triangles (%d places) | the places not FIRST, the nearest the eye in front of each: %s | behind the FIRST places, the nearest: %s"
                  % (pn, wn, int(facing.sum()), len(J), len(F), int(nfirst.sum()), 7 * len(J), int((nfront > 0).sum()), int(nfront.sum()), int((nclose > 0).sum()), int(nclose.sum()),
                     "; ".join("%s %d" % (k_, v) for k_, v in sorted(kin.items(), key=lambda q_: -q_[1])) if kin else "none", "; ".join("%s %d" % (k_, v) for k_, v in sorted(kbeh.items(), key=lambda q_: -q_[1])) if kbeh else "none"))
            if len(F):
                rows_ = []
                for cam in ("seat", "close"):
                    q2 = px(Pw[J[F]].reshape(-1, 3), cam).reshape(len(F), 3, 2); a2 = np.abs((q2[:, 1, 0] - q2[:, 0, 0]) * (q2[:, 2, 1] - q2[:, 0, 1]) - (q2[:, 2, 0] - q2[:, 0, 0]) * (q2[:, 1, 1] - q2[:, 0, 1])) / 2
                    span = np.maximum(q2[:, :, 0].max(1) - q2[:, :, 0].min(1), q2[:, :, 1].max(1) - q2[:, :, 1].min(1))
                    rows_.append((cam, a2, span, q2.mean(1)))
                    print("      the FIRST triangles at the %s camera: px2 of each whole triangle: greatest %.3f, sum %.3f; the greatest span %.2f px; front toward the eye %d of %d; their middles' px x %.1f to %.1f, y %.1f to %.1f"
                          % (cam, a2.max(), a2.sum(), span.max(), int(facing[F].sum()), len(F), q2.mean(1)[:, 0].min(), q2.mean(1)[:, 0].max(), q2.mean(1)[:, 1].min(), q2.mean(1)[:, 1].max()))
                order = np.argsort(-rows_[0][1])
                print("      each FIRST triangle (all %d, the largest at the seat first): corners' rows | their parts | facing | places FIRST, IN FRONT OF SEEN SKIN, CLOSE of 7 | px2 seat, close | middle's px at the seat" % len(F))
                for o_ in order:
                    q = F[o_]
                    print("         %s | %s | %s | %d, %d, %d | %.4f, %.3f | %.1f, %.1f" % (", ".join(str(int(r)) for r in J[q]), ", ".join(("hidden skin" if hid[r] else pname[int(part[r])]) for r in J[q]), "front" if facing[q] else "back",
                          nfirst[q], nfront[q], nclose[q], rows_[0][1][o_], rows_[1][1][o_], rows_[0][3][o_][0], rows_[0][3][o_][1]))
            if cmm:
                ar2 = lambda q2: abs((q2[1, 0] - q2[0, 0]) * (q2[2, 1] - q2[0, 1]) - (q2[2, 0] - q2[0, 0]) * (q2[1, 1] - q2[0, 1])) / 2
                print("      each triangle CLOSE TO SEEN SKIN (all %d): corners' rows | their parts | facing | places CLOSE, FIRST of 7 | the seen skin from each CLOSE place in mm (under 0: the skin is the nearer the eye) | px2 seat, close | middle's px at the seat" % len(cmm))
                for q in sorted(cmm):
                    qs = px(Pw[J[q]], "seat"); qc = px(Pw[J[q]], "close")
                    print("         %s | %s | %s | %d, %d | %s | %.4f, %.3f | %.1f, %.1f" % (", ".join(str(int(r)) for r in J[q]), ", ".join(("hidden skin" if hid[r] else pname[int(part[r])]) for r in J[q]), "front" if facing[q] else "back",
                          nclose[q], nfirst[q], ", ".join("%.3f" % v for v in cmm[q]), ar2(qs), ar2(qc), qs[:, 0].mean(), qs[:, 1].mean()))
# ---------------------------------------------------------------- (b) the weld on paper
key = np.round(P0, 6); grp = {}
for r in range(N):
    if used[r] and part[r] == sk: grp.setdefault(tuple(key[r]), []).append(r)
par = {}
def root(x):
    while par.setdefault(x, x) != x: x = par[x]
    return x
npairs = 0
for rows in grp.values():
    for x, a in enumerate(rows):
        for b in rows[x + 1:]:
            if np.linalg.norm(DA[:, a] - DA[:, b], axis=1).max() * 1000 > 0.01: npairs += 1; par[root(a)] = root(b)
G = {}
for r in list(par): G.setdefault(root(r), []).append(r)
groups = sorted(sorted(v) for v in G.values())
print("######## (%s) (b) THE WELD ON PAPER: pairs at one place (skin with skin, a triangle holds both rows) whose two stored moves differ in some list by over 0.01 mm: %d | the groups they make: %d (of two rows %d, of three %d, of more %d) | rows in them %d"
      % (tier, npairs, len(groups), sum(1 for v in groups if len(v) == 2), sum(1 for v in groups if len(v) == 3), sum(1 for v in groups if len(v) > 3), sum(len(v) for v in groups)))
print("   each group: rows | place at rest mm | where | in the pictures | lists in which a move changes | the largest change of one row's move in one list, its row and shape | entries added, entries that could be left out | new moves that leave the list's stored least and greatest | the farthest a row stands from today's place at LAUGH, T92 in mm | the same in px at the seat (world L), at the close camera (world L) | rows at the same place outside the group, the farthest one parts from the group at T92 in mm")
tot_add = 0; tot_out = 0; tot_leave = 0; big = 0.0; allsh = set(); nominmax = 0; bigpx = [0.0, 0.0]; bigmm = 0.0
for rows in groups:
    R = np.array(rows); Mv = DA[:, R].mean(1); ch = np.linalg.norm(Mv[:, None, :] - DA[:, R], axis=2) * 1000; shs = [i for i in range(S) if ch[i].max() > 1e-6]; allsh.update(shs)
    si, ri = np.unravel_index(int(np.argmax(ch)), ch.shape); nz = np.abs(Mv).max(1) > 0
    add = int(sum(1 for i in range(S) for r in rows if not inlist[i, r] and nz[i])); out = int(sum(1 for i in range(S) for r in rows if inlist[i, r] and not nz[i] and "sparse" in tacc[i])); leave = 0
    for i in shs:
        mn, mx = tacc[i].get("min"), tacc[i].get("max")
        if mn is None or mx is None: nominmax += 1; continue
        if (Mv[i] < np.array(mn) - 1e-9).any() or (Mv[i] > np.array(mx) + 1e-9).any(): leave += 1
    dmm = []; dpx = {"seat": 0.0, "close": 0.0}
    for pn, w in POSES:
        dl = np.zeros((len(rows), 3))
        for k_, v in w.items():
            if v and k_ in names: i = names.index(k_); dl += v * (Mv[i][None, :] - DA[i, R])
        dmm.append(np.linalg.norm(dl, axis=1).max() * 1000); old = P0[R] + moved(w)[R]
        for cam in ("seat", "close"): dpx[cam] = max(dpx[cam], float(np.linalg.norm(px(world(old + dl, Ml), cam) - px(world(old, Ml), cam), axis=1).max()))
    outside = [r for r in grp[tuple(key[rows[0]])] if r not in rows]; w92 = POSES[1][1]; op = 0.0
    for r in outside:
        d_ = np.zeros(3)
        for k_, v in w92.items():
            if v and k_ in names: i = names.index(k_); d_ += v * (Mv[i] - DA[i, r])
        op = max(op, float(np.linalg.norm(d_)) * 1000)
    p = P0[R].mean(0) * 1000; tot_add += add; tot_out += out; tot_leave += leave; big = max(big, float(ch.max())); bigpx = [max(bigpx[0], dpx["seat"]), max(bigpx[1], dpx["close"])]; bigmm = max(bigmm, max(dmm))
    print("      %s | %.1f, %.1f, %.1f | %s | %s | %d: %s | %.3f mm, row %d, %s | %d, %d | %d | %.3f, %.3f | %.2f, %.2f | %d, %.3f"
          % (", ".join(str(r) for r in rows), p[0], p[1], p[2], where(P0[R].mean(0)), ", ".join("parked" if parked[r] else "yes" for r in rows), len(shs), ", ".join(names[i] for i in shs), ch[si, ri], rows[ri], names[si], add, out, leave, dmm[0], dmm[1], dpx["seat"], dpx["close"], len(outside), op))
print("   THE SUM (%s): groups %d, rows %d | distinct lists in which a move changes: %d of %d | the largest change of one row's move in one list %.3f mm | entries added %d = %d B, entries that could be left out %d = %d B (at %d B an entry; padding to four bytes and the count's words NOT counted) | new moves that leave a list's stored least and greatest: %d (lists with no stored least and greatest met: %d) | the farthest a row stands from today's place at LAUGH or T92: %.3f mm, %.2f px at the seat, %.2f px at the close camera"
      % (tier, len(groups), sum(len(v) for v in groups), len(allsh), S, big, tot_add, tot_add * entry, tot_out, tot_out * entry, entry, tot_leave, nominmax, bigmm, bigpx[0], bigpx[1]))
print("ended | %.1f s | the greatest memory held %d MB | root free %d MB, /dev/shm %d MB" % (time.time() - t00, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024, shutil.disk_usage("/").free // (1024 * 1024), shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
