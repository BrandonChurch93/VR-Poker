"""join1_ray3.py asnote|band -- A THIRD SUM of the trial "join 1" (join1_ray3_words.txt, pushed before this tool existed; the lead's
B6731 (4)). The standing film head's list, Vince's top light, backs alone, 66 points on each of the 87 joining triangles, as sum 2:
(A) control (i) at the page's laugh still's own world, and which of the four triangles stand alone on a ray; (B) the fit of the head's
world from the page's own read of four rows at two cameras, with control (ii) at tick 60; (C) the rays at ticks 18 and 70 (fitted) and
at the six poses of join1_make.py, and THE LIST; (D) the px2 FIRST BY THE WORD at the seat that lie on THE LIST; (E) peak memory, seconds.
If a control does not hold the tool prints that and stops; no list is printed. Reads files alone; writes nothing but its print."""
import sys, json, math, shutil, time, resource
sys.dont_write_bytecode = True
free = shutil.disk_usage("/").free // (1024 * 1024); t00 = time.time(); MODE = sys.argv[1] if len(sys.argv) > 1 else ""
print("join1_ray3.py %s | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB" % (MODE, free, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
if MODE not in ("asnote", "band"): print("usage: asnote|band"); sys.exit(2)
if free < 1640: print("NOT RUN: root's free disk reads under 1,640 MB."); sys.exit(3)
import numpy as np
sys.path.insert(0, "/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo")
import mouth_read as M
glb = "public/assets/men/vince-head.film.glb"; laugh = "/tmp/vh/pw/laugh.film.json"; O = "/dev/shm/join1"
t92 = "/dev/shm/lip11/mb/tick92.pose.json"; tj = "pipeline/heads/vince/tripo/tripo.json"; rest = "/tmp/vh/joinrest/L_C_film/restb.film.json"
g = M.load(glb); h = g["head"]; j = g["json"]; at = j["meshes"][h["node"]["mesh"]]["primitives"][0]["attributes"]
P0 = np.asarray(h["P"], float); T0 = np.asarray(h["T"]).astype(np.int64).reshape(-1, 3); part = np.asarray(h["part"]).astype(int); UV = np.asarray(g["acc"](at["TEXCOORD_0"])).astype(float)
DA = np.stack([np.asarray(g["acc"](tg["POSITION"])).astype(float) for tg in h["targets"]]); N = len(P0); names = list(h["names"]); num = h["node"]["extras"]["partNumbers"]; sk = num["skin"]; mi = num["mouth_interior"]
uq, cn = np.unique(UV, axis=0, return_counts=True); top = uq[int(np.argmax(cn))]; parked = (np.abs(UV - top) < 1e-9).all(1); hid = (part == sk) & parked
JM = hid[T0].any(1) & (part[T0] == mi).any(1); JI = np.nonzero(JM)[0]
print("the standing film head %s: rows %d, triangles %d | the joining triangles by the rule of join1_make.py: %d (the words: 87): %s | the control's second part rules: %s"
      % (glb, N, len(T0), len(JI), "YES" if len(JI) == 87 else "NO", "AS THE NOTE HAS IT (exactly 90 rays)" if MODE == "asnote" else "THE BAND (85 to 95 rays, by the lead's word)"))
if len(JI) != 87: print("STOP: the count of the joining triangles is not the words'."); sys.exit(4)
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
    out = dict(rays=0, none=0, other=0, jonly=0, casts={}, alone={}, pairs={})
    for k in JI:
        if not live[k]: continue
        for a_, b_ in bary:
            s = V0[k] + a_ * E1[k] + b_ * E2[k]; d = s - L; d = d / np.linalg.norm(d); out["rays"] += 1
            zz = (s - L) @ f; p2 = ((s - L) @ r / zz, (s - L) @ u / zz); e = 1e-7
            cand = np.nonzero(live & (mn[:, 0] <= p2[0] + e) & (mx[:, 0] >= p2[0] - e) & (mn[:, 1] <= p2[1] + e) & (mx[:, 1] >= p2[1] - e))[0]
            e1 = E1[cand]; e2 = E2[cand]; pv = np.cross(d, e2); det = (e1 * pv).sum(1); good = np.abs(det) > 1e-18; inv = np.where(good, 1.0 / np.where(good, det, 1.0), 0.0)
            tv = L - V0[cand]; qv = np.cross(tv, e1); aa = (tv * pv).sum(1) * inv; bb = (qv @ d) * inv; t_ = (e2 * qv).sum(1) * inv
            hit = good & (aa >= -1e-9) & (bb >= -1e-9) & (aa + bb <= 1 + 1e-9) & (t_ > 0) & back[cand]; hj = sorted(cand[hit & JM[cand]].tolist()); ho = int((hit & ~JM[cand]).sum())
            if ho: out["other"] += 1
            elif hj:
                out["jonly"] += 1
                for c_ in hj: out["casts"][c_] = out["casts"].get(c_, 0) + 1
                if len(hj) == 1: out["alone"][hj[0]] = out["alone"].get(hj[0], 0) + 1
                else: out["pairs"][tuple(hj)] = out["pairs"].get(tuple(hj), 0) + 1
            else: out["none"] += 1
    return out
say = lambda o: "rays %d | back faces that are joining triangles alone: %d rays | no back face of \"head\": %d rays | a back face that is no joining triangle: %d rays | the joining triangles that cast alone there, with their rays: %s" % (
    o["rays"], o["jonly"], o["none"], o["other"], "; ".join("%d on %d" % (c_, o["casts"][c_]) for c_ in sorted(o["casts"])) if o["casts"] else "none")
FOUR = [37998, 37999, 38004, 38006]
# ---------------------------------------------------------------- (A) control (i)
dlg = json.load(open(laugh)); Ml = np.array(dlg["world"], float).reshape(4, 4).T; Pw5 = world(P0 + moved(dict(dlg["shapes"])), Ml); o5 = rayset(Pw5)
ok1 = o5["jonly"] == 90 and sorted(o5["casts"]) == FOUR
print("######## (A) CONTROL (i), the page's laugh still's own weights and world (tick 60, %s): %s" % (laugh, say(o5)))
print("   it repeats sum 2 (90 rays; the triangles 37998, 37999, 38004, 38006): %s" % ("YES" if ok1 else "NO"))
if not ok1: print("THE CONTROL (i) DOES NOT HOLD. The tool stops here; no list is printed."); sys.exit(5)
print("   WHICH OF THE FOUR STAND ALONE (the only back face of \"head\" on the ray), of the 90 rays: %s | rays that hold two of them: %s"
      % ("; ".join("%d alone on %d rays" % (c_, o5["alone"].get(c_, 0)) for c_ in FOUR), "; ".join("%d and %d on %d rays" % (p_[0], p_[1], n_) if len(p_) == 2 else "%s on %d rays" % (p_, n_) for p_, n_ in sorted(o5["pairs"].items())) if o5["pairs"] else "none"))
print("   so a file that keeps a back face on all 90 rays must leave with area: %s" % ", ".join(str(c_) for c_ in FOUR if o5["alone"].get(c_, 0) > 0) + (" (each of these is alone on some ray); a triangle of the four alone on no ray: %s" % (", ".join(str(c_) for c_ in FOUR if o5["alone"].get(c_, 0) == 0) or "none")))
# ---------------------------------------------------------------- (B) the fit
LINES = [json.loads(ln) for ln in open(O + "/S_film/weights.jsonl")]; ROWS = [1689, 1767, 1776, 1870]
def tickdata(t):
    c = [d_ for d_ in LINES if d_["cell"].endswith("close_laugh_t%d.png" % t)][0]; s = [d_ for d_ in LINES if d_["cell"].endswith("seat_laugh_t%d.png" % t)][0]
    keys = sorted(set(c["shapes"]) | set(s["shapes"])); wd = max(abs(float(c["shapes"].get(k_, 0)) - float(s["shapes"].get(k_, 0))) for k_ in keys)
    tgt = np.array([c["foldRead"]["fourPx"][str(r_)] for r_ in ROWS] + [s["foldRead"]["fourPx"][str(r_)] for r_ in ROWS], float)
    return dict(s["shapes"]), tgt, wd, (c["foldRead"].get("camFov"), s["foldRead"].get("camFov"), c.get("tick"))
def rod(w3):
    th = float(np.linalg.norm(w3))
    if th < 1e-15: return np.eye(3)
    k = w3 / th; K = np.array([[0, -k[2], k[1]], [k[2], 0, -k[0]], [-k[1], k[0], 0]]); return np.eye(3) + math.sin(th) * K + (1 - math.cos(th)) * (K @ K)
def fit(t, start):
    w, tgt, wd, info = tickdata(t); Q = world(P0 + moved(w), Ml); c0 = Q[ROWS].mean(0)
    place = lambda p, X: (X - c0) @ rod(p[:3]).T + c0 + p[3:]
    def res(p):
        X = place(p, Q[ROWS]); return np.concatenate([px(X, CLOSE)[0], px(X, SEAT)[0]]).ravel() - tgt.ravel()
    p = np.array(start, float); lam = 1e-3; r0 = res(p)
    for it in range(200):
        J = np.stack([(res(p + dp) - r0) / 1e-7 for dp in np.eye(6) * 1e-7], 1); A = J.T @ J; step = np.linalg.solve(A + lam * np.diag(np.diag(A) + 1e-12), -J.T @ r0); r1 = res(p + step)
        if (r1 @ r1) < (r0 @ r0): p = p + step; done = abs((r0 @ r0) - (r1 @ r1)) < 1e-16; r0 = r1; lam = max(lam / 10, 1e-12)
        else: lam *= 10; done = lam > 1e8
        if done: break
    rr2 = r0.reshape(8, 2); left = float(np.hypot(rr2[:, 0], rr2[:, 1]).max())
    return place(p, Q), left, wd, info, p, it + 1
Pf, left60, wd60, info60, p60, it60 = fit(60, [0.02, -0.03, 0.01, 0.002, -0.001, 0.003]); far = float(np.linalg.norm(Pf - Pw5, axis=1).max()) * 1000; of = rayset(Pf)
inband = (of["jonly"] == 90) if MODE == "asnote" else (85 <= of["jonly"] <= 95); ok2 = left60 <= 0.05 and sorted(of["casts"]) == FOUR and inband
qc = px(Pw5[ROWS], CLOSE)[0]; w60, tgt60, _, _ = tickdata(60); dclose = float(np.hypot(*(qc - tgt60[:4]).T).max())
print("######## (B) CONTROL (ii), the fit at tick 60 begun away from the file's world (turned 0.02, -0.03, 0.01 radians, moved 2, -1, 3 mm): the page's tick %s, cameras' angles %s and %s degrees; weights of the close and the seat line apart at most %.4f; %d steps"
      % (info60[2], info60[0], info60[1], wd60, it60))
print("   the file's own world at the CLOSE camera against the page's read of the four rows: greatest distance %.2f px (the camera as this tool has it)" % dclose)
print("   THE LEFTOVER %.3f px (no more than 0.05: %s) | the greatest distance of a row of \"head\" between the fitted world and the file's world: %.4f mm | on the fitted world: %s"
      % (left60, "YES" if left60 <= 0.05 else "NO", far, say(of)))
print("   the same four triangles: %s | rays %d beside 90; exactly 90: %s; inside 85 to 95: %s | CONTROL (ii) by the rule that rules (%s): %s"
      % ("YES" if sorted(of["casts"]) == FOUR else "NO", of["jonly"], "YES" if of["jonly"] == 90 else "NO", "YES" if 85 <= of["jonly"] <= 95 else "NO", MODE, "HOLDS" if ok2 else "DOES NOT HOLD"))
if not ok2: print("THE CONTROL (ii) AT TICK 60 DOES NOT HOLD. The tool stops here; no list is printed. | peak memory %d MB, %.1f s" % (resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024, time.time() - t00)); sys.exit(6)
# ---------------------------------------------------------------- (C) the poses
LIST = {}; POSES = []
def take(name, o):
    POSES.append((name, o)); print("   %s: %s" % (name, say(o)))
    for c_, n_ in o["casts"].items(): LIST.setdefault(c_, []).append(name[:name.index(")") + 1] if name.startswith("(") else name.split(":")[0])
print("######## (C) THE POSES, each by its source")
take("tick 60: the page's laugh still's own world (control (i))", o5)
for t in (18, 70):
    Pt, left, wd, info, p, its = fit(t, [0, 0, 0, 0, 0, 0]); mv = float(np.linalg.norm(Pt - world(P0 + moved(tickdata(t)[0]), Ml), axis=1).max()) * 1000
    head = "tick %d: the fourth draw's weights of the page's tick %s (close and seat lines apart at most %.4f), the world fitted in %d steps, THE LEFTOVER %.3f px, the fitted world's rows at most %.2f mm from the file's world of tick 60" % (t, info[2], wd, its, left, mv)
    if left > 0.5: print("   %s: NOT FITTED (the leftover is over 0.5 px); not summed." % head)
    else: take(head, rayset(Pt))
C = json.load(open(tj)); d92 = json.load(open(t92)); dr = json.load(open(rest))
def find(o, k_):
    if isinstance(o, dict):
        if k_ in o: return o[k_]
        for v in o.values():
            r_ = find(v, k_)
            if r_ is not None: return r_
    return None
OSp = find(C, "openingShape")["poses"]; Mr = np.array(dr["world"], float).reshape(4, 4).T
zr = Mr[:3, 2]; to = eye - Mr[:3, 3]; ang = math.atan2(to[0], to[2]) - math.atan2(zr[0], zr[2]); c_, s_ = math.cos(ang), math.sin(ang)
Mt = Mr.copy(); Mt[:3, :3] = np.array([[c_, 0, s_], [0, 1, 0], [-s_, 0, c_]]) @ Mr[:3, :3]
CELLS = [("(1) tripo.json's openingShape.poses.laugh in the world L (the page's laugh still's)", dict(OSp["laugh"]), Ml), ("(2) tripo.json's openingShape.poses.laugh in the world T (the kept rest's, turned to the eye)", dict(OSp["laugh"]), Mt),
         ("(3) the first mouth's tick92.pose.json in the world L", dict(d92["shapes"]), Ml), ("(4) the first mouth's tick92.pose.json in the world T", dict(d92["shapes"]), Mt),
         ("(5) the page's laugh still's own weights in its own world", dict(dlg["shapes"]), Ml), ("(6) REST: the kept seat rest's own weights in its own world", dict(dr["shapes"]), Mr)]
CP = []
for cn_, w, Mw in CELLS:
    Pc = world(P0 + moved(w), Mw); CP.append((cn_, Pc)); take(cn_, o5 if cn_.startswith("(5)") else rayset(Pc))
print("######## THE LIST: every joining triangle that is a back face on a ray whose back faces are joining triangles alone, in any pose summed: %d of the 87: %s" % (len(LIST), "; ".join("%d (%s)" % (c_, ", ".join(LIST[c_])) for c_ in sorted(LIST)) if LIST else "none"))
print("   of the four of tick 60 in THE LIST: %d | in THE LIST and not of the four: %d%s" % (sum(1 for c_ in FOUR if c_ in LIST), sum(1 for c_ in LIST if c_ not in FOUR), " | THE LIST IS OVER 20 OF THE 87: the least change is no longer small; no file is named." if len(LIST) > 20 else ""))
# ---------------------------------------------------------------- (D) the aim's share, on the make's samples at the seat
print("######## (D) THE AIM'S SHARE at the seat (16 samples a px, the standing file): px2 where a joining triangle is FIRST BY THE WORD (none more than 0.5 mm nearer)")
MAKE = [0, 0, 4, 1, 3, 0]; inL = np.zeros(len(T0), bool); inL[list(LIST)] = True; in4 = np.zeros(len(T0), bool); in4[FOUR] = True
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
    S = sorted(S); nw = 0; nl = 0; n4 = 0; who = {}
    if S:
        sx = np.array([(x + 0.5) / 4 for x, y in S]); sy = np.array([(y + 0.5) / 4 for x, y in S]); tb0 = q[T0]
        cand = np.nonzero((tb0[:, :, 0].max(1) >= sx.min() - 0.5) & (tb0[:, :, 0].min(1) <= sx.max() + 0.5) & (tb0[:, :, 1].max(1) >= sy.min() - 0.5) & (tb0[:, :, 1].min(1) <= sy.max() + 0.5))[0]
        v0 = Pc[T0[cand, 0]]; e1 = Pc[T0[cand, 1]] - v0; e2 = Pc[T0[cand, 2]] - v0; tv = eye - v0; qv = np.cross(tv, e1); tq = (e2 * qv).sum(1); isJ = JM[cand]
        for i in range(len(S)):
            dirn = fw + ((2 * sx[i] / WP - 1) * tt_ * WP / HP) * rr + ((1 - 2 * sy[i] / HP) * tt_) * uu_; dirn /= np.linalg.norm(dirn)
            pv = np.cross(dirn, e2); det = (e1 * pv).sum(1); good = np.abs(det) > 1e-18; inv = np.where(good, 1.0 / np.where(good, det, 1.0), 0.0)
            a_ = (tv * pv).sum(1) * inv; b2 = (qv @ dirn) * inv; t_ = tq * inv; hit = good & (a_ >= 0) & (b2 >= 0) & (a_ + b2 <= 1) & (t_ > 0)
            if not hit.any(): continue
            th = np.where(hit, t_, np.inf); tJa = np.where(hit & isJ, t_, np.inf); tJ = tJa.min()
            if np.isfinite(tJ) and th.min() >= tJ - 0.0005:
                kj = int(cand[int(np.argmin(tJa))]); nw += 1; nl += int(inL[kj]); n4 += int(in4[kj]); who[kj] = who.get(kj, 0) + 1
    print("   %s: FIRST BY THE WORD %d samples = %.2f px2 (the make's print: %d samples: %s) | of them on a triangle of THE LIST: %d samples = %.2f px2 | on one of the four: %d samples = %.2f px2 | the joining triangles first there, with samples: %s"
          % (cn_[:3], nw, nw / 16, want, "the same" if nw == want else "NOT THE SAME", nl, nl / 16, n4, n4 / 16, "; ".join("%d on %d" % (k_, who[k_]) for k_ in sorted(who)) if who else "none"))
print("######## (E) ended in %.1f s | the tool's peak of memory (ru_maxrss): %d MB | root free %d MB, /dev/shm %d MB" % (time.time() - t00, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024, shutil.disk_usage("/").free // (1024 * 1024), shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
