"""five_gaps.py <rough|film> [pose file] -- THE READ of five_gaps_words.txt (pushed before this tool existed; the lead's B6529 (3)): by file
and by sum, on the placed pair: what and where the parted pairs of doubled skin rows are. NO MEND: no file is written, no point, triangle
or mark is changed; no draw; no bar. HOW, as the words file says (a) to (f): the pairs are found by pair_part.py's rule (skin rows that a
triangle holds, the three stored numbers at rest equal, parting by over 0.05 mm at the pose's shapes); the pose file is the second word or
/dev/shm/lip11/mb/tick92.pose.json (the first mouth's builder's, tick 92's by his word); R = the kept seat rest's shapes and world
(/tmp/vh/joinrest/L_C_<tier>/restb.<tier>.json); L = the pose's shapes in the world of /tmp/vh/pw/laugh.<tier>.json; T = the pose's shapes
with the head turned to the player, a world by sum (R's world turned about the room's upright through the head's own place until the
head's z axis lies in the upright plane through the eye). Cameras as line_edge_read.py names them, 1280 x 720, one eye for both; px by
shade_sum.py's own sum. The eyeballs, the stick, the body and the room are NOT in any sum here. Distances are the file's units times 1000,
said as mm. No line is cut."""
import sys, os, json, math, hashlib, shutil, resource, time, itertools
sys.dont_write_bytecode = True
free = shutil.disk_usage("/").free // (1024 * 1024); t00 = time.time()
print("five_gaps.py %s | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB" % (" ".join(sys.argv[1:]), free, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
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
for a, b in five:
    p = P0[a]; print("######## (%s) PAIR rows %d and %d | place at rest %.1f, %.1f, %.1f mm | apart: rest %.3f, R's shapes %.3f, the pose's shapes %.3f mm" % (tier, a, b, p[0] * 1000, p[1] * 1000, p[2] * 1000, np.linalg.norm(P0[a] - P0[b]) * 1000, np.linalg.norm(Pr[a] - Pr[b]) * 1000, np.linalg.norm(Pl[a] - Pl[b]) * 1000))
    near = []
    for nm, k in sorted(num.items(), key=lambda kv: kv[1]):
        if k == sk: continue
        rows = np.nonzero(part == k)[0]
        if len(rows): dd = np.linalg.norm(P0[rows] - p, axis=1) * 1000; near.append((float(dd.min()), "%s %.1f mm (row %d)" % (nm, dd.min(), rows[int(np.argmin(dd))])))
    rows = np.nonzero(behind)[0]; dd = np.linalg.norm(P0[rows] - p, axis=1) * 1000
    print("   (a) the nearest row at rest of each other part, nearest first: %s | of the skin behind the lips %.1f mm | from each eyeball node's own place: %s"
          % (", ".join(s for _, s in sorted(near)), dd.min(), ", ".join("%s %.1f mm (the node at %.1f, %.1f, %.1f)" % (nm, np.linalg.norm(p - tr) * 1000, *(tr * 1000)) for nm, tr in balls)))
    df = DA[:, a] - DA[:, b]; unit = np.linalg.norm(df, axis=1) * 1000; sh = sorted(((abs(w.get(nm, 0)) * unit[i], nm) for i, nm in enumerate(names) if w.get(nm, 0) and unit[i] * abs(w.get(nm, 0)) > 0.001), reverse=True)
    top = np.argsort(-unit)[:4]
    print("   (b) the pose's shapes that part the two rows (weight times the difference of their stored moves, over 0.001 mm): %s | of the head's %d shapes at weight 1, those that part them by over 0.001 mm: %d; the widest: %s"
          % (", ".join("%s %.3f mm" % (nm, v) for v, nm in sh), len(names), int((unit > 0.001).sum()), ", ".join("%s %.3f mm" % (names[i], unit[i]) for i in top)))
    print("       each row's own: picture place %s and %s | normal %s and %s | point colour %s and %s | skin triangles that hold it %d and %d; that hold both %d"
          % (np.round(UV[a], 4).tolist(), np.round(UV[b], 4).tolist(), np.round(NO[a], 3).tolist(), np.round(NO[b], 3).tolist(), CO[a].tolist(), CO[b].tolist(), int((TS == a).any(1).sum()), int((TS == b).any(1).sum()), int(((TS == a).any(1) & (TS == b).any(1)).sum())))
    hold = TS[(TS == a).any(1) | (TS == b).any(1)]
    for st in ("R", "L", "T"):
        Pw = ST[st]; out = []
        for cam in ("seat", "close"):
            q = px(Pw[[a, b]], cam); out.append("%s px (%.1f, %.1f), the two rows %.2f px apart" % (cam, (q[0, 0] + q[1, 0]) / 2, (q[0, 1] + q[1, 1]) / 2, np.linalg.norm(q[0] - q[1])))
        v0 = Pw[hold[:, 0]]; n = np.cross(Pw[hold[:, 1]] - v0, Pw[hold[:, 2]] - v0); ar = np.linalg.norm(n, axis=1) / 2 * 1e6; cen = Pw[hold].mean(1); fr = ((n * (eye - cen)).sum(1) > 0) & (ar > 0.001)
        mid = (Pw[a] + Pw[b]) / 2; t0 = np.linalg.norm(mid - eye); ti, tt, back = ray(Pw, eye, (mid - eye) / t0); mmr = (tt - t0) * 1000; inf = mmr < -0.5; beh = mmr > 0.5
        fs = "none" if not inf.any() else (lambda i: "%s, %.1f mm in front, its %s toward the eye" % (tname(tpart[ti[i]]), -mmr[i], "back" if back[i] else "front"))(int(np.argmin(np.where(inf, tt, 1e9))))
        bs = "none" if not beh.any() else (lambda i: "%s, %.1f mm behind, its %s toward the eye" % (tname(tpart[ti[i]]), mmr[i], "back" if back[i] else "front"))(int(np.argmin(np.where(beh, tt, 1e9))))
        print("   (c,d,e) at %s: %s; %.0f mm from the eye | of the %d skin triangles that hold either row: front toward the eye %d, with no area (under 0.001 mm2) %d | along the eye's line through the middle of the two rows: triangles met %d (within 0.5 mm of the middle %d, in front %d, behind %d); the nearest the eye in front: %s; the nearest behind the middle: %s"
              % (st, "; ".join(out), t0 * 1000, len(hold), int(fr.sum()), int((ar <= 0.001).sum()), len(ti), int((~inf & ~beh).sum()), int(inf.sum()), int(beh.sum()), fs, bs))
idx = np.nonzero(ok)[0]; Pk = P0[idx]; got = []
for c0 in range(0, len(idx), 256):
    D = np.sqrt(((Pk[c0:c0 + 256, None, :] - Pk[None, :, :]) ** 2).sum(2)); ii, jj = np.nonzero(D <= 1.0e-4)
    for i_, j_ in zip(ii, jj):
        x, y = int(idx[c0 + i_]), int(idx[j_])
        if x < y and wid[x] != wid[y]: got.append((x, y, float(D[i_, j_]) * 1000))
sides = set()
for k0, k1 in ((0, 1), (1, 2), (2, 0)):
    lo = np.minimum(T0[:, k0], T0[:, k1]); hi = np.maximum(T0[:, k0], T0[:, k1]); sides.update((lo * N + hi).tolist())
ten = [q for q in got if q[2] <= 0.010]; more = [(float(np.linalg.norm(Pl[x] - Pl[y]) * 1000 - m), x, y, m) for x, y, m in ten]
print("######## (%s) (f) NEAR AND NOT EQUAL (skin rows that a triangle holds, their stored places at rest not equal): pairs no more than 0.001 mm apart: %d | no more than 0.010 mm: %d | no more than 0.100 mm: %d"
      % (tier, sum(1 for q in got if q[2] <= 0.001), len(ten), len(got)))
print("   of those no more than 0.010 mm apart: the two ends of one triangle side: %d | standing at the pose over 0.05 mm further apart than at rest: %d | the widest of them (mm further apart; rows; mm apart at rest; place at rest): %s"
      % (sum(1 for x, y, m in ten if x * N + y in sides), sum(1 for q in more if q[0] > 0.05), "; ".join("%.3f; rows %d and %d; %.4f; %.1f, %.1f, %.1f" % (q[0], q[1], q[2], q[3], *(P0[q[1]] * 1000)) for q in sorted(more, reverse=True)[:5]) or "none"))
print("ended | %.1f s | the greatest memory held %d MB | root free %d MB, /dev/shm %d MB" % (time.time() - t00, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024, shutil.disk_usage("/").free // (1024 * 1024), shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
