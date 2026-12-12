"""line89_move.py <rough|film> -- THE SECOND READ BY FILE of line89_words2.txt (pushed before this tool existed; the lead's B6645 (1)):
ROUGH: a move of row 1776 IN THE SUM ALONE (line 9: triangles 4022 and 4023); FILM: which triangle makes row 27960 show (line 8).
NO MEND, NO MAKE: no file is written, no point of any file is moved, no draw; no bar is named or moved. The loader, the band, the poses,
the worlds, the cameras, the ray and the word FIRST are line89_seat.py's (13427f37), copied. The eyeballs, the stick, the body and the
room are NOT in any sum. Seven places a triangle is no full raster. No line is cut."""
import sys, os, io, contextlib, json, math, hashlib, shutil, resource, time
sys.dont_write_bytecode = True
free = shutil.disk_usage("/").free // (1024 * 1024); t00 = time.time()
print("line89_move.py %s | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB" % (" ".join(sys.argv[1:]), free, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
if free < 1640: print("NOT RUN: root's free disk reads under 1,640 MB."); sys.exit(3)
import numpy as np
tier = sys.argv[1]; assert tier in ("rough", "film")
carried = "/tmp/vh/excess/line8_by_shape.py"; rest = "/tmp/vh/joinrest/L_C_%s/restb.%s.json" % (tier, tier); laugh = "/tmp/vh/pw/laugh.%s.json" % tier
spoken = "/tmp/vh/foldpoint/draw/make_rough/weights.jsonl"
gb = lambda p: hashlib.sha1(b"blob %d\0" % os.path.getsize(p) + open(p, "rb").read()).hexdigest()
src = open(carried, "rb").read(); ns = {"__name__": "carried"}; old = sys.argv; sys.argv = ["x", tier]
with contextlib.redirect_stdout(io.StringIO()) as o: exec(compile(src.decode(), carried, "exec"), ns)
sys.argv = old
f, j, node, g, P, T, D, N, part, num, grp, band, full, own, posed, still, between = (ns[k] for k in "f j node g P T D N part num grp band full own posed still between".split())
T = np.asarray(T).astype(np.int64); n = len(P); sk = num["skin"]; pname = {v: k for k, v in num.items()}
print("the files: the head %s blob %s, %d B, rows %d, triangles %d | the carried tool %s blob %s | the kept seat rest %s blob %s | the laugh still %s blob %s"
      % (f, gb(f), os.path.getsize(f), n, len(T), carried, gb(carried), rest, gb(rest), laugh, gb(laugh)))
WANT = {"film": (81, 25), "rough": (26, 2)}[tier]; nover = int((full > 20).sum())
print("CONTROL of line 8: the band %d points, over 20 degrees %d, greatest %.1f (the table: %d and %d): %s" % (len(band), nover, float(full.max()), WANT[0], WANT[1], "YES" if (len(band), nover) == WANT else "NO"))
if (len(band), nover) != WANT: print("STOP: line 8's count is not the table's."); sys.exit(4)
at = j["meshes"][node["mesh"]]["primitives"][0]["attributes"]; UV = np.asarray(g["acc"](at["TEXCOORD_0"])).astype(float)
uq, cn = np.unique(UV, axis=0, return_counts=True); top = uq[int(np.argmax(cn))]; parked = (np.abs(UV - top) < 1e-9).all(1); hid = (part == sk) & parked
dr = json.load(open(rest)); dlg = json.load(open(laugh))
def wts(sh): return {k: v for k, v in sh.items() if v and k in D}
Mr = np.array(dr["world"], float).reshape(4, 4).T; Ml = np.array(dlg["world"], float).reshape(4, 4).T
world = lambda Q, Mw: Q @ Mw[:3, :3].T + Mw[:3, 3]
CAMS = {"seat": "0,1.25,0.898,-0.859,1.23,0,70", "close": "0,1.25,0.898,-0.827,1.26,0,13.3"}; WP, HP = 1280, 720; eye = np.array([0, 1.25, 0.898])
def px(Pw, cam):
    cv = [float(v) for v in CAMS[cam].split(",")]; e = np.array(cv[:3]); fw = np.array(cv[3:6]) - e; fw /= np.linalg.norm(fw); r = np.cross(fw, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, fw); t = math.tan(math.radians(cv[6]) / 2)
    v = Pw - e; Z = v @ fw; return np.stack([(v @ r / Z / (t * WP / HP) + 1) / 2 * WP, (1 - v @ u / Z / t) / 2 * HP], -1)
def px2(Pw, k, cam):
    q = px(Pw[T[k]], cam); return abs((q[1, 0] - q[0, 0]) * (q[2, 1] - q[0, 1]) - (q[2, 0] - q[0, 0]) * (q[1, 1] - q[0, 1])) / 2
BW = np.array([[1 / 3, 1 / 3, 1 / 3], [2 / 3, 1 / 6, 1 / 6], [1 / 6, 2 / 3, 1 / 6], [1 / 6, 1 / 6, 2 / 3], [0.45 + 1 / 30, 0.45 + 1 / 30, 1 / 30], [1 / 30, 0.45 + 1 / 30, 0.45 + 1 / 30], [0.45 + 1 / 30, 1 / 30, 0.45 + 1 / 30]])
def firsts(Pw, tris):
    v0 = Pw[T[:, 0]]; e1 = Pw[T[:, 1]] - v0; e2 = Pw[T[:, 2]] - v0; tv = eye - v0; qv = np.cross(tv, e1); tq = (e2 * qv).sum(1); res = {}
    for k in tris:
        c3 = Pw[T[k]]; nf = 0
        for bw in BW:
            pt = bw @ c3; t0 = np.linalg.norm(pt - eye); dirn = (pt - eye) / t0
            pv = np.cross(dirn, e2); det = (e1 * pv).sum(1); good = np.abs(det) > 1e-18; inv = np.where(good, 1.0 / np.where(good, det, 1.0), 0.0)
            uu = (tv * pv).sum(1) * inv; vv = (qv @ dirn) * inv; tt = tq * inv; hit = good & (uu >= 0) & (vv >= 0) & (uu + vv <= 1) & (tt > 0); hit[k] = False
            if not ((tt[hit] - t0) * 1000 < -0.5).any(): nf += 1
        res[int(k)] = nf
    return res
unit = lambda v: v / np.linalg.norm(v)
fn = lambda Q, k: unit(np.cross(Q[T[k, 1]] - Q[T[k, 0]], Q[T[k, 2]] - Q[T[k, 0]]))
ang = lambda Q, ka, kb: float(np.degrees(np.arccos(np.clip(float(fn(Q, ka) @ fn(Q, kb)), -1, 1))))
def front(Pw, k):
    c3 = Pw[T[k]]; return float(np.cross(c3[1] - c3[0], c3[2] - c3[0]) @ (eye - c3.mean(0))) > 0
fb = lambda v: "FRONT" if v else "BACK"
if tier == "rough":
    TA, TB, K = 4022, 4023, 1776; side = sorted(set(T[TA].tolist()) & set(T[TB].tolist())); assert len(side) == 2 and K in T[TA].tolist() and K not in T[TB].tolist() and K not in side
    sp = None
    for ln in open(spoken):
        d_ = json.loads(ln)
        if str(d_.get("cell", "")).endswith("seat_speak_t14.png"): sp = d_; break
    assert sp is not None
    Qs = posed(still); a = Qs[side[0]]; e = Qs[side[1]] - a; nb = fn(Qs, TB); d = unit(np.cross(e, nb)); s = float((Qs[K] - a) @ d) * 1000; u = -d if s > 0 else d
    a0 = ang(Qs, TA, TB)
    print("######## LINE 9 (rough), A MOVE OF ROW %d IN THE SUM ALONE: triangle %d rows %s, triangle %d rows %s, the shared side rows %s | rows at row %d's place (by the band's own grouping): %d | the weights of SPOKEN from %s blob %s (still %s), set in the laugh still's world"
          % (K, TA, T[TA].tolist(), TB, T[TB].tolist(), side, K, int((grp == grp[K]).sum()), spoken, gb(spoken), os.path.basename(sp["cell"])))
    print("   at the test's still (dark_line.onf4a01da7.json): the angle now %.1f (unrounded %.4f) | s, row %d's distance from the plane that holds the shared side and stands square to %d's face: %.3f mm (signed along the plane's own normal) | THE LEAST MOVE that brings the side to 90: %.3f mm, along (%.4f, %.4f, %.4f) in the head's own axes"
          % (a0, a0, K, TB, s, abs(s), u[0], u[1], u[2]))
    POSES = [("the test's still", dict(still), None), ("REST", wts(dr["shapes"]), Mr), ("LAUGH", wts(dlg["shapes"]), Ml), ("SPOKEN", wts(sp["shapes"]), Ml)]
    def pm(w, m):
        Q = posed(w); Q[K] = Q[K] + u * (m / 1000.0); return Q
    for m in (0.0, abs(s), abs(s) + 0.1, abs(s) + 0.5, abs(s) + 1.0, abs(s) + 2.0):
        print("   row %d moved %.3f mm: the angle between %d and %d: %s" % (K, m, TA, TB, " | ".join("%s %.1f" % (pn, ang(pm(w, m), TA, TB)) for pn, w, Mw in POSES)))
    m5 = abs(s) + 0.5; ks = [int(k) for k in np.nonzero((T == K).any(1))[0]]
    print("   WITH THE MOVE OF %.3f mm (the least and 0.5 mm) ALONE, the %d triangles that hold row %d: %s" % (m5, len(ks), K, "; ".join("%d rows %s" % (k, T[k].tolist()) for k in ks)))
    for pn, w, Mw in POSES[1:]:
        P0w = world(pm(w, 0.0), Mw); P1w = world(pm(w, m5), Mw); out = []
        for cam in ("seat", "close"):
            q0 = px(P0w[[K]], cam)[0]; q1 = px(P1w[[K]], cam)[0]; out.append("the point's px at the %s camera %.2f, %.2f before and %.2f, %.2f after, moved %.2f px" % (cam, q0[0], q0[1], q1[0], q1[1], float(np.linalg.norm(q1 - q0))))
        print("      at %s: toward the eye before and after: %s | %s | px2 of the %d triangles at the seat before %.3f, after %.3f; at the close camera before %.2f, after %.2f"
              % (pn, "; ".join("%d %s then %s" % (k, fb(front(P0w, k)), fb(front(P1w, k))) for k in ks), " | ".join(out), len(ks),
                 sum(px2(P0w, k, "seat") for k in ks), sum(px2(P1w, k, "seat") for k in ks), sum(px2(P0w, k, "close") for k in ks), sum(px2(P1w, k, "close") for k in ks)))
    pairs = sorted(set((min(k, int(k2)), max(k, int(k2))) for k in ks for k2 in np.nonzero(np.isin(T, T[k]).sum(1) == 2)[0]))
    Q0 = pm(still, 0.0); Q1 = pm(still, m5); b0 = [ang(Q0, x, y) for x, y in pairs]; b1 = [ang(Q1, x, y) for x, y in pairs]
    print("      the sides one of those triangles shares with another triangle (by rows): %d | at the test's still, before: over 90 degrees %d, the greatest %.1f between %d and %d; after: over 90 degrees %d, the greatest %.1f between %d and %d"
          % (len(pairs), sum(1 for v in b0 if v > 90), max(b0), *pairs[int(np.argmax(b0))], sum(1 for v in b1 if v > 90), max(b1), *pairs[int(np.argmax(b1))]))
    print("      each of those sides, the two triangles and the angle before then after: %s" % "; ".join("%d and %d: %.1f then %.1f" % (x, y, v0, v1) for (x, y), v0, v1 in zip(pairs, b0, b1)))
    off1 = between(N[band], own(Q1)[grp[band]]); wh = {int(band[k]): k for k in range(len(band))}
    print("      LINE 8 on the rough band with the moved point (stored normals as stored), at the test's still: over 20 degrees %d (now %d), the greatest %.1f (now %.1f) | row 1776 reads %.1f (now %.1f) | row 1698 reads %.1f (now %.1f) | points of the band whose reading changes by more than 0.05: %d"
          % (int((off1 > 20).sum()), nover, float(off1.max()), float(full.max()), float(off1[wh[1776]]), float(full[wh[1776]]), float(off1[wh[1698]]), float(full[wh[1698]]), int((np.abs(off1 - full) > 0.05).sum())))
else:
    K = 27960; ks = [int(k) for k in np.nonzero((T == K).any(1))[0]]
    print("######## LINE 8 (film), ROW %d (%s): the %d triangles that hold it" % (K, "HIDDEN skin, at the parked picture place" if hid[K] else "in the pictures", len(ks)))
    for pn, w, Mw in (("REST", wts(dr["shapes"]), Mr), ("LAUGH", wts(dlg["shapes"]), Ml)):
        Pw = world(posed(w), Mw); fr = firsts(Pw, ks)
        for k in ks:
            print("   at %s: triangle %d rows %s | its corners: %s | %s toward the eye | FIRST places %d of 7 | px2 at the seat %.3f, at the close camera %.2f | its middle's px at the seat %.1f, %.1f"
                  % (pn, k, T[k].tolist(), ", ".join("%d %s%s" % (i, pname.get(int(part[i]), "?"), " (hidden)" if hid[i] else (" (parked)" if parked[i] else "")) for i in T[k].tolist()), fb(front(Pw, k)), fr[k], px2(Pw, k, "seat"), px2(Pw, k, "close"), *px(Pw[T[k]].mean(0)[None, :], "seat")[0]))
print("ended | %.1f s | the greatest memory held %d MB | root free %d MB, /dev/shm %d MB" % (time.time() - t00, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024, shutil.disk_usage("/").free // (1024 * 1024), shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
