"""line89_seat.py <rough|film> -- THE READ of line89_words.txt (pushed before this tool existed; the lead's B6630 (5)): lines 8 and 9 of the
standing NOT MET list BY FILE, on one tier of the placed pair. NO MEND, NO MAKE: no file is written, no point, normal, triangle or move is
changed; no draw; no bar is named or moved. Line 8's band and degrees are line8_by_shape.py's own, run inside this tool as
under_lip_normals_make.py ran it. The parked picture place, the cameras, the ray and the word FIRST are lining_weld.py's (a0b0270f), copied.
The eyeballs, the stick, the body and the room are NOT in any sum. Seven places a triangle is no full raster. No line is cut."""
import sys, os, io, contextlib, json, math, hashlib, shutil, resource, time
sys.dont_write_bytecode = True
free = shutil.disk_usage("/").free // (1024 * 1024); t00 = time.time()
print("line89_seat.py %s | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB" % (" ".join(sys.argv[1:]), free, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
if free < 1640: print("NOT RUN: root's free disk reads under 1,640 MB."); sys.exit(3)
import numpy as np
tier = sys.argv[1]; assert tier in ("rough", "film")
carried = "/tmp/vh/excess/line8_by_shape.py"; rest = "/tmp/vh/joinrest/L_C_%s/restb.%s.json" % (tier, tier); laugh = "/tmp/vh/pw/laugh.%s.json" % tier
spoken = "/tmp/vh/foldpoint/draw/make_rough/weights.jsonl"; a9 = "/tmp/vh/foldpoint/rough_fold_point.px.print.txt"
gb = lambda p: hashlib.sha1(b"blob %d\0" % os.path.getsize(p) + open(p, "rb").read()).hexdigest()
src = open(carried, "rb").read(); ns = {"__name__": "carried"}; old = sys.argv; sys.argv = ["x", tier]
with contextlib.redirect_stdout(io.StringIO()) as o: exec(compile(src.decode(), carried, "exec"), ns)
sys.argv = old
f, j, node, g, P, T, D, part, num, grp, band, full, own, posed, still, under_mm = (ns[k] for k in "f j node g P T D part num grp band full own posed still under_mm".split())
T = np.asarray(T).astype(np.int64); n = len(P); sk = num["skin"]; pname = {v: k for k, v in num.items()}
print("the files: the head %s blob %s, %d B, rows %d, triangles %d | the carried tool %s blob %s | the kept seat rest %s blob %s | the laugh still %s blob %s"
      % (f, gb(f), os.path.getsize(f), n, len(T), carried, gb(carried), rest, gb(rest), laugh, gb(laugh)))
print("the carried tool's own second line: %s" % o.getvalue().splitlines()[1].strip())
WANT = {"film": (81, 25), "rough": (26, 2)}[tier]; over = [int(band[k]) for k in np.argsort(-full) if full[k] > 20]; deg8 = {int(band[k]): float(full[k]) for k in range(len(band))}
print("CONTROL of line 8: the band %d points, over 20 degrees %d, greatest %.1f (the table: %d and %d): %s" % (len(band), len(over), float(full.max()), WANT[0], WANT[1], "YES" if (len(band), len(over)) == WANT else "NO"))
if (len(band), len(over)) != WANT: print("STOP: line 8's count is not the table's."); sys.exit(4)
at = j["meshes"][node["mesh"]]["primitives"][0]["attributes"]; UV = np.asarray(g["acc"](at["TEXCOORD_0"])).astype(float)
uq, cn = np.unique(UV, axis=0, return_counts=True); top = uq[int(np.argmax(cn))]; parked = (np.abs(UV - top) < 1e-9).all(1); hid = (part == sk) & parked
print("the parked picture place %.4f, %.4f holds %d rows (skin %d)" % (top[0], top[1], int(parked.sum()), int(hid.sum())))
dr = json.load(open(rest)); dlg = json.load(open(laugh))
def wts(sh, tag):
    w = {k: v for k, v in sh.items() if v and k in D}; out = sorted(k for k, v in sh.items() if v and k not in D)
    print("   the weights of %s: %d shapes not 0, of them not among the head's shapes and left out: %s" % (tag, len([1 for v in sh.values() if v]), ", ".join(out) if out else "none"))
    return w
Mr = np.array(dr["world"], float).reshape(4, 4).T; Ml = np.array(dlg["world"], float).reshape(4, 4).T
print("the worlds: R the kept seat rest's own; L the laugh still's own | the turns' determinants: R %.4f, L %.4f" % (np.linalg.det(Mr[:3, :3]), np.linalg.det(Ml[:3, :3])))
world = lambda Q, Mw: Q @ Mw[:3, :3].T + Mw[:3, 3]
CAMS = {"seat": "0,1.25,0.898,-0.859,1.23,0,70", "close": "0,1.25,0.898,-0.827,1.26,0,13.3"}; WP, HP = 1280, 720; eye = np.array([0, 1.25, 0.898])
def px(Pw, cam):
    cv = [float(v) for v in CAMS[cam].split(",")]; e = np.array(cv[:3]); fw = np.array(cv[3:6]) - e; fw /= np.linalg.norm(fw); r = np.cross(fw, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, fw); t = math.tan(math.radians(cv[6]) / 2)
    v = Pw - e; Z = v @ fw; return np.stack([(v @ r / Z / (t * WP / HP) + 1) / 2 * WP, (1 - v @ u / Z / t) / 2 * HP], -1)
def px2(Pw, k, cam):
    q = px(Pw[T[k]], cam); return abs((q[1, 0] - q[0, 0]) * (q[2, 1] - q[0, 1]) - (q[2, 0] - q[0, 0]) * (q[1, 1] - q[0, 1])) / 2
BW = np.array([[1 / 3, 1 / 3, 1 / 3], [2 / 3, 1 / 6, 1 / 6], [1 / 6, 2 / 3, 1 / 6], [1 / 6, 1 / 6, 2 / 3], [0.45 + 1 / 30, 0.45 + 1 / 30, 1 / 30], [1 / 30, 0.45 + 1 / 30, 0.45 + 1 / 30], [0.45 + 1 / 30, 1 / 30, 0.45 + 1 / 30]])
def firsts(Pw, tris):
    """for each triangle number: (front toward the eye, how many of its 7 places are FIRST)"""
    v0 = Pw[T[:, 0]]; e1 = Pw[T[:, 1]] - v0; e2 = Pw[T[:, 2]] - v0; tv = eye - v0; qv = np.cross(tv, e1); tq = (e2 * qv).sum(1); res = {}
    for k in tris:
        c3 = Pw[T[k]]; nrm = np.cross(c3[1] - c3[0], c3[2] - c3[0]); front = float(nrm @ (eye - c3.mean(0))) > 0; nf = 0
        for bw in BW:
            pt = bw @ c3; t0 = np.linalg.norm(pt - eye); dirn = (pt - eye) / t0
            pv = np.cross(dirn, e2); det = (e1 * pv).sum(1); good = np.abs(det) > 1e-18; inv = np.where(good, 1.0 / np.where(good, det, 1.0), 0.0)
            uu = (tv * pv).sum(1) * inv; vv = (qv @ dirn) * inv; tt = tq * inv; hit = good & (uu >= 0) & (vv >= 0) & (uu + vv <= 1) & (tt > 0); hit[k] = False
            if not ((tt[hit] - t0) * 1000 < -0.5).any(): nf += 1
        res[int(k)] = (front, nf)
    return res
holds = {p: [int(k) for k in np.nonzero((T == p).any(1))[0]] for p in over}
# ---------------------------------------------------------------- LINE 8
print("######## LINE 8 (%s): the %d points of the band over 20 degrees, from the eye point of both cameras. A point SHOWS at a pose when a triangle that holds its row has a FIRST place there." % (tier, len(over)))
POSES8 = [("REST", wts(dr["shapes"], "REST (the kept seat rest's)"), Mr), ("LAUGH", wts(dlg["shapes"], "LAUGH (the page's laugh still's)"), Ml)]
alltr = sorted(set(k for p in over for k in holds[p])); rows8 = {p: [] for p in over}; sums = []
for pn, w, Mw in POSES8:
    Pw = world(posed(w), Mw); fr = firsts(Pw, alltr); qs = px(Pw[over], "seat"); qc = px(Pw[over], "close"); shows = []
    for i, p in enumerate(over):
        ks = holds[p]; nfront = sum(1 for k in ks if fr[k][0]); kf = [k for k in ks if fr[k][1] > 0]
        if kf: shows.append(i)
        rows8[p].append("%s: front %d of %d, with a FIRST place %d (FIRST places %d of %d), seat px %.1f, %.1f, close px %.1f, %.1f, %s" % (pn, nfront, len(ks), len(kf), sum(fr[k][1] for k in ks), 7 * len(ks), qs[i, 0], qs[i, 1], qc[i, 0], qc[i, 1], "SHOWS" if kf else "does not show"))
    ft = sorted(set(k for i in shows for k in holds[over[i]] if fr[k][1] > 0)); a_s = [px2(Pw, k, "seat") for k in ft]; a_c = [px2(Pw, k, "close") for k in ft]
    hs = [i for i in shows if hid[over[i]]]
    sums.append("   SUM at %s: points that SHOW %d of %d (hidden skin among them %d of %d hidden; in the pictures %d of %d) | the box of their px at the seat: %s | at the close camera: %s | the whole triangles with a FIRST place that hold them, each once: %d, px2 at the seat: sum %.2f, greatest %.3f; at the close camera: sum %.1f, greatest %.2f | all their triangles: %d, front toward the eye %d"
                % (pn, len(shows), len(over), len(hs), int(hid[over].sum()), len(shows) - len(hs), len(over) - int(hid[over].sum()),
                   ("x %.1f to %.1f, y %.1f to %.1f" % (qs[shows, 0].min(), qs[shows, 0].max(), qs[shows, 1].min(), qs[shows, 1].max())) if shows else "none",
                   ("x %.1f to %.1f, y %.1f to %.1f" % (qc[shows, 0].min(), qc[shows, 0].max(), qc[shows, 1].min(), qc[shows, 1].max())) if shows else "none",
                   len(ft), sum(a_s) if ft else 0.0, max(a_s) if ft else 0.0, sum(a_c) if ft else 0.0, max(a_c) if ft else 0.0, len(alltr), sum(1 for k in alltr if fr[k][0])))
for p in over:
    print("   row %d: %.1f degrees | %s | %.2f mm under the line | x %+.2f mm at rest | triangles that hold the row %d | %s" % (p, deg8[p], "HIDDEN skin (at the parked picture place)" if hid[p] else "skin in the pictures", under_mm[p], float(P[p, 0]) * 1000, len(holds[p]), " | ".join(rows8[p])))
for s_ in sums: print(s_)
# ---------------------------------------------------------------- LINE 9
if tier == "rough":
    TA, TB = 4022, 4023; side = sorted(set(T[TA].tolist()) & set(T[TB].tolist()))
    print("######## LINE 9 (rough): triangle %d is rows %s, triangle %d is rows %s; the side they share: rows %s; parts of the six corners: %s"
          % (TA, T[TA].tolist(), TB, T[TB].tolist(), side, ", ".join(sorted(set(pname.get(int(part[i]), "?") for i in list(T[TA]) + list(T[TB]))))))
    sp = None
    for ln in open(spoken):
        d_ = json.loads(ln)
        if str(d_.get("cell", "")).endswith("seat_speak_t14.png"): sp = d_; break
    assert sp is not None and len(side) == 2
    print("   SPOKEN: the weights of %s (blob %s), the still %s, tick %s, line %s; set in the world L because that file holds no world" % (spoken, gb(spoken), os.path.basename(sp["cell"]), sp.get("tick"), sp.get("lineId")))
    unit = lambda v: v / np.linalg.norm(v)
    def fold(Q):
        fa = unit(np.cross(Q[T[TA, 1]] - Q[T[TA, 0]], Q[T[TA, 2]] - Q[T[TA, 0]])); fb = unit(np.cross(Q[T[TB, 1]] - Q[T[TB, 0]], Q[T[TB, 2]] - Q[T[TB, 0]]))
        return float(np.degrees(np.arccos(np.clip(float(fa @ fb), -1, 1))))
    a_t = fold(posed(still)); print("   the angle between the two faces at the test's still (dark_line.onf4a01da7.json): %.1f (unrounded %.4f) | CONTROL 167.0 to 0.1: %s" % (a_t, a_t, "YES" if abs(a_t - 167.0) <= 0.1 else "NO"))
    POSES9 = POSES8 + [("SPOKEN", wts(sp["shapes"], "SPOKEN"), Ml)]
    for pn, w, Mw in POSES9:
        Q = posed(w); Pw = world(Q, Mw); fr = firsts(Pw, [TA, TB]); out = []
        for cam in ("seat", "close"):
            q = px(Pw[side], cam); out.append("at the %s camera the side's ends px %.1f, %.1f and %.1f, %.1f, length %.2f px, middle %.1f, %.1f; px2 of %d: %.3f, of %d: %.3f"
                                              % (cam, q[0, 0], q[0, 1], q[1, 0], q[1, 1], float(np.linalg.norm(q[1] - q[0])), q[:, 0].mean(), q[:, 1].mean(), TA, px2(Pw, TA, cam), TB, px2(Pw, TB, cam)))
        print("   at %s: the angle %.1f (unrounded %.4f) | %d %s toward the eye, FIRST places %d of 7 | %d %s toward the eye, FIRST places %d of 7 | the side's length %.3f mm | %s"
              % (pn, fold(Q), fold(Q), TA, "FRONT" if fr[TA][0] else "BACK", fr[TA][1], TB, "FRONT" if fr[TB][0] else "BACK", fr[TB][1], float(np.linalg.norm(Q[side[1]] - Q[side[0]])) * 1000, " | ".join(out)))
    K = 1776; ks = [int(k) for k in np.nonzero((T == K).any(1))[0]]; pn, w, Mw = POSES8[0]; Pw = world(posed(w), Mw); fr = firsts(Pw, ks)
    print("   ON PAPER, row %d (the one point the make \"rough fold point\" gave a second row): %s; %.1f degrees on line 8; triangles that hold it: %d" % (K, "in the band" if K in deg8 else "not in the band", deg8.get(K, float("nan")), len(ks)))
    for k in ks:
        print("      triangle %d rows %s at REST: %s toward the eye, FIRST places %d of 7, px2 at the seat %.3f, at the close camera %.2f" % (k, T[k].tolist(), "FRONT" if fr[k][0] else "BACK", fr[k][1], px2(Pw, k, "seat"), px2(Pw, k, "close")))
    print("      their sum at REST: px2 at the seat %.2f, at the close camera %.1f | of them %d and %d alone: at the seat %.3f, at the close camera %.2f" % (sum(px2(Pw, k, "seat") for k in ks), sum(px2(Pw, k, "close") for k in ks), TA, TB, px2(Pw, TA, "seat") + px2(Pw, TB, "seat"), px2(Pw, TA, "close") + px2(Pw, TB, "close")))
    print("   QUOTED, not read again, from %s (blob %s), its lines that begin with A9:" % (a9, gb(a9)))
    for ln in open(a9):
        if ln.startswith("A9 "): print("      " + ln.rstrip("\n"))
print("ended | %.1f s | the greatest memory held %d MB | root free %d MB, /dev/shm %d MB" % (time.time() - t00, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024, shutil.disk_usage("/").free // (1024 * 1024), shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
