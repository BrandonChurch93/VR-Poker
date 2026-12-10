#!/usr/bin/env python3
"""why_rows.py (B5902 (5), WORDS_list_2.md pushed first): rows against triangles on the band, on VT102f and on the form as band42.py laid it. By sum on VT102f at the laugh as band42.py laid it; the first lines are band42.py's own (its constants, nearest, grid, lay). No draw, no build,
no file written."""
import sys, json, math, struct, hashlib, numpy as np
from scipy.spatial import cKDTree
VH = "/dev/shm/mi/vh2"; LIT = "/dev/shm/mi/lit"; GLB = "/dev/shm/mi/vt102/VT102f/vince-head.film.glb"; REC = "/dev/shm/mi/gap/lin2.laugh.rows.npy"; S = 4; BOX = (300, 130, 980, 719); H, W = BOX[3] - BOX[1] + 1, BOX[2] - BOX[0] + 1
IN_MM, FAR_MM, TB = 2.0, 10.0, 43156
POSES = (("wide", "the widest speech", "rest", []), ("laugh", "the laugh's peak", "laugh", ["asthestill"]))
E0 = np.array([0, 1.25, 0.898]); C = np.array([0, 1.20, 0.90]); AIM = np.array([-0.859, 1.23, 0.0]); UP = np.array([0, 1.0, 0]); EYES = []
for tag, e in (("E0", E0), ("C", C)):
    f = AIM - e; f /= np.linalg.norm(f); r = np.cross(f, UP); r /= np.linalg.norm(r); EYES += [(tag, e), (tag + "+R20", e + 0.20 * r), (tag + "+L20", e - 0.20 * r), (tag + "+U15", e + 0.15 * UP), (tag + "+D15", e - 0.15 * UP), (tag + "+IN30", e + 0.30 * f)]
src = open("/dev/shm/mi/bar4/bar4s.py").read(); HEAD = src[:src.index('print(f"==== {label}')]; KEY = "eye = np.array([0, 1.25, 0.898]);"; assert HEAD.count(KEY) == 1
R1 = "        if back and not skinT[ti]: continue\n"; R2 = "        if back:\n"; assert HEAD.count(R1) == 1 and HEAD.count(R2) == 1
ON = HEAD.replace(KEY, "eye = np.array(EYE_, float);"); DOFF = HEAD[HEAD.index("def draw(fov, S, box):"):].replace("def draw(", "def draw_off(").replace(R1, "").replace(R2, "        if back and skinT[ti]:\n"); assert "def draw_off(" in DOFF
def nearest(Ps, A, B, Cc):
    N, M = len(Ps), len(A); D = np.empty(N); J = np.empty(N, int); Q = np.empty((N, 3)); ab, ac, bc = (B - A)[None], (Cc - A)[None], (Cc - B)[None]
    for i in range(0, N, 48):
        p = Ps[i:i + 48, None, :]; k = p.shape[0]; ap = p - A[None]; bp = p - B[None]; cp = p - Cc[None]
        d1 = (ab * ap).sum(-1); d2 = (ac * ap).sum(-1); d3 = (ab * bp).sum(-1); d4 = (ac * bp).sum(-1); d5 = (ab * cp).sum(-1); d6 = (ac * cp).sum(-1)
        vc = d1 * d4 - d3 * d2; vb = d5 * d2 - d1 * d6; va = d3 * d6 - d5 * d4; q = np.empty((k, M, 3)); done = np.zeros((k, M), bool)
        def put(mask, val):
            m = mask & ~done; q[m] = np.broadcast_to(val, (k, M, 3))[m]; done[m] = True
        with np.errstate(divide="ignore", invalid="ignore"):
            put((d1 <= 0) & (d2 <= 0), A[None]); put((d3 >= 0) & (d4 <= d3), B[None]); put((vc <= 0) & (d1 >= 0) & (d3 <= 0), A[None] + ab * (d1 / (d1 - d3))[..., None])
            put((d6 >= 0) & (d5 <= d6), Cc[None]); put((vb <= 0) & (d2 >= 0) & (d6 <= 0), A[None] + ac * (d2 / (d2 - d6))[..., None])
            put((va <= 0) & (d4 - d3 >= 0) & (d5 - d6 >= 0), B[None] + bc * ((d4 - d3) / ((d4 - d3) + (d5 - d6)))[..., None]); den = va + vb + vc
            put(~done, A[None] + ab * (vb / den)[..., None] + ac * (vc / den)[..., None])
        dd = np.linalg.norm(p - q, axis=-1); j = dd.argmin(1); D[i:i + k] = dd[np.arange(k), j]; J[i:i + k] = j; Q[i:i + k] = q[np.arange(k), j]
    return D, J, Q
tA = np.array([[0, 0, 0], [10, 0, 0.]]); tB = np.array([[4, 0, 0], [14, 0, 0.]]); tC = np.array([[0, 4, 0], [10, 4, 0.]])
def grid(G): return np.array([(i, jj, G - i - jj) for i in range(G + 1) for jj in range(G + 1 - i)], float) / G
B8 = grid(8); B40 = grid(40)
def lay(pk, pw, extra, eye):
    n = {"EYE_": eye}; sys.argv = ["bar4s.py", "x", GLB, f"{VH}/page_weights.{pw}.film.placed.json", f"{LIT}/shares_cull/{pk}.film.fitted.npz"] + extra; exec(ON, n); return n
def measure_q(Pw, T, kind):  # band42.py's measure_of, giving the nearest place and its triangle as well
    Pm = Pw * 1000.0; a, b, c = Pm[T[:, 0]], Pm[T[:, 1]], Pm[T[:, 2]]; nrm = np.cross(b - a, c - a); ctr = (a + b + c) / 3; nout = nrm / np.maximum(np.linalg.norm(nrm, axis=1), 1e-12)[:, None]; cd = np.where(kind == 0)[0]; tree = cKDTree(ctr[cd])
    def signed(pts, reach=60.0):
        near = tree.query_ball_point(pts, reach); idx = cd[np.unique(np.concatenate([np.asarray(q, int) for q in near]))]
        Dm, J, Q = nearest(pts, a[idx], b[idx], c[idx]); return Dm * np.sign(((pts - Q) * nout[idx[J]]).sum(1)), Dm, nout[idx[J]], Q, idx[J]
    return Pm, signed, nout
fb = open(GLB, "rb").read(); sha = hashlib.sha256(fb).hexdigest(); assert sha.startswith("20dd89b6b85da7e3"), "not VT102f"; print(f"why_rows.py: VT102f {sha[:16]}; root {__import__('shutil').disk_usage('/').free // 2**20} MB, shared memory {__import__('shutil').disk_usage('/dev/shm').free // 2**20} MB")
nL = lay("laugh", "laugh", ["asthestill"], E0); T = nL["T"]; kind = nL["kind"]; KN = nL["KN"]; Pm, signed, nout = measure_q(nL["Pw"], T, kind)
sd = signed(B40 @ Pm[T[TB]])[0]; ok = int((sd > 0).sum()) == 157 and f"{sd.max():.2f}" == "1.31"; print(f"why_rows.py: the check: triangle {TB} at the laugh, 861 points: {int((sd > 0).sum())} outside, the farthest {sd.max():.2f} mm (band42.out: 157, 1.31): {'MET' if ok else 'NOT MET'}")
if not ok: print("why_rows.py: the check is NOT MET: the read is void; nothing more is read"); sys.exit(0)
rows = np.load(REC); band = np.arange(43120, 43157); br = np.unique(T[band]); EPS = 0.05; sk0 = np.where(kind == 0)[0]
s, dm, nn, _, _ = signed(Pm[rows]); farr = dm > FAR_MM; mv = ~farr & (s > -IN_MM); Pf = Pm.copy(); Pf[rows[mv]] += -(s[mv] + IN_MM)[:, None] * nn[mv]
okm = int(mv.sum()) == 21; print(f"why_rows.py: the form's rule on the record's {len(rows)} rows at the laugh: moved {int(mv.sum())} (band42.out: 21): {'MET' if okm else 'NOT MET'}; left 2.0 mm inside or more {int((~farr & (s <= -IN_MM)).sum())}; left over 10 mm from the skin {int(farr.sum())}")
if not okm: print("why_rows.py: the check is NOT MET: the read is void"); sys.exit(0)
part = {int(r): ("moved" if mv[i] else ("left, 2.0 mm inside or more" if not farr[i] else "left, over 10 mm from the skin")) for i, r in enumerate(rows)}; PN = ["moved", "left, 2.0 mm inside or more", "left, over 10 mm from the skin", "not in the record"]; rp = lambda r: part.get(int(r), "not in the record")
print(f"why_rows.py: the band's {len(band)} triangles have {len(br)} rows; in the record {int(np.isin(br, rows).sum())}; not in the record {[int(r) for r in br[~np.isin(br, rows)]]}; rows of the record on no band triangle {int((~np.isin(rows, br)).sum())}; band rows that are also rows of a skin triangle {int(np.isin(br, np.unique(T[kind <= 1])).sum())}")
print("   the band's rows by their part in the form: " + "; ".join(f"{p} {sum(1 for r in br if rp(r) == p)}" for p in PN))
def cross_front(e, P, pos):  # for each point: showing skin before it, showing skin beyond it (the line from e)
    A, B, Cc = pos[T[sk0, 0]], pos[T[sk0, 1]], pos[T[sk0, 2]]; e1, e2 = B - A, Cc - A; bef = np.zeros(len(P), bool); bey = np.zeros(len(P), bool)
    for i in range(0, len(P), 24):
        p = P[i:i + 24]; d = p - e; L = np.linalg.norm(d, axis=1); d = d / L[:, None]; h = np.cross(d[:, None, :], e2[None]); det = (e1[None] * h).sum(-1)
        with np.errstate(divide="ignore", invalid="ignore"):
            f = 1.0 / det; sv = e[None, None, :] - A[None]; u = f * (sv * h).sum(-1); q = np.cross(sv, e1[None]); v = f * (d[:, None, :] * q).sum(-1); t = f * (e2[None] * q).sum(-1); hit = (np.abs(det) > 1e-12) & (u >= 0) & (v >= 0) & (u + v <= 1) & (t > 0)
        tt = np.where(hit, t - L[:, None], np.nan); bef[i:i + 24] = (tt < -EPS).any(1); bey[i:i + 24] = (tt > EPS).any(1)
    return ~bef & bey, bef
ptri = np.repeat(band, len(B8)); edge = np.tile((B8 == 0).any(1), len(band)); SAVE = {}
for tag, pos in (("VT102f", Pm), ("the form", Pf)):
    _, sg, _ = measure_q(pos / 1000.0, T, kind); pts = np.concatenate([B8 @ pos[T[t]] for t in band]); sp = sg(pts)[0]; sr = sg(pos[br])[0]; srow = dict(zip([int(r) for r in br], sr))
    fE, bE = cross_front(E0 * 1000.0, pts, pos); fC, bC = cross_front(C * 1000.0, pts, pos); nin = np.array([sum(srow[int(r)] <= 0 for r in T[t]) for t in band]); pin = np.repeat(nin, len(B8))
    print(f"==== {tag} at the laugh: the band's {len(br)} rows by the measure: least {sr.min():+.2f}, middle {np.median(sr):+.2f}, greatest {sr.max():+.2f} mm; outside {int((sr > 0).sum())}, inside under 2.0 mm {int(((sr <= 0) & (sr > -1.995)).sum())}, inside 2.0 mm or more {int((sr <= -1.995).sum())}")
    print(f"   the {len(pts)} points: outside by the measure {int((sp > 0).sum())}; showing skin beyond and none before, from E0 {int(fE.sum())}, from C {int(fC.sum())}; outside and so seen from E0 {int(((sp > 0) & fE).sum())}; inside 2.0 mm or more and so seen from E0 {int(((sp <= -2) & fE).sum())}")
    for k in range(4): m = pin == k; print(f"   triangles with {k} of 3 rows inside: {int((nin == k).sum())} triangles, {int(m.sum())} points: outside {int((m & (sp > 0)).sum())}, so seen from E0 {int((m & fE).sum())}, from C {int((m & fC).sum())}")
    m3 = (pin == 3) & (sp > 0); tt, cnt = np.unique(ptri[m3], return_counts=True); print(f"   points outside on a triangle whose three rows are all inside: {int(m3.sum())}" + (f", the farthest {sp[m3].max():.2f} mm; on an edge {int((m3 & edge).sum())}, in the middle {int((m3 & ~edge).sum())}; by triangle {[(int(a), int(b)) for a, b in zip(tt, cnt)]}; those triangles' rows by the measure: " + "; ".join(f"{int(t)}: " + ", ".join(f"{srow[int(r)]:+.2f}" for r in T[t]) for t in tt[:10]) if m3.any() else ""))
    if tag == "the form":
        for nm, test in (("three moved rows", lambda ps: ps.count("moved") == 3), ("two moved rows", lambda ps: ps.count("moved") == 2), ("one moved row", lambda ps: ps.count("moved") == 1), ("no moved row", lambda ps: ps.count("moved") == 0)):
            tm = np.array([test([rp(r) for r in T[t]]) for t in band]); m = np.repeat(tm, len(B8)); oth = sorted(set(rp(r) for t in band[tm] for r in T[t]) - {"moved"})
            print(f"   the form's triangles with {nm}: {int(tm.sum())} triangles, {int(m.sum())} points: outside {int((m & (sp > 0)).sum())}, so seen from E0 {int((m & fE).sum())}, from C {int((m & fC).sum())}; their other rows: {oth}")
        for p in PN[1:]:
            tm = np.array([any(rp(r) == p for r in T[t]) for t in band]); m = np.repeat(tm, len(B8)); print(f"   the form's triangles that hold a row '{p}': {int(tm.sum())} triangles, {int(m.sum())} points: outside {int((m & (sp > 0)).sum())}, so seen from E0 {int((m & fE).sum())}")
    SAVE[tag] = (pts, sp, fE, pos[T[band]])
np.savez("/dev/shm/mi/b5902/rows.npz", pts0=SAVE["VT102f"][0], s0=SAVE["VT102f"][1], f0=SAVE["VT102f"][2], tri0=SAVE["VT102f"][3], pts1=SAVE["the form"][0], s1=SAVE["the form"][1], f1=SAVE["the form"][2], tri1=SAVE["the form"][3], E0=E0 * 1000.0, AIM=np.array(AIM) * 1000.0 if not isinstance(AIM, np.ndarray) else AIM * 1000.0)
print("why_rows.py: a read alone; one file of numbers in shared memory (rows.npz); nothing built, placed or changed")
