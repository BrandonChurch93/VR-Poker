#!/usr/bin/env python3
"""reach_d.py (B5911 (4), WORDS_b5911_4.md's second part pushed first): how much deeper the three far rows of 43059..43061 would have to go, by sum on VT102f posed in memory; no cell drawn. By sum on VT102f at the laugh as band42.py laid it; the first lines are band42.py's own (its constants, nearest, grid, lay). No draw, no build,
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
fb = open(GLB, "rb").read(); sha = hashlib.sha256(fb).hexdigest(); assert sha.startswith("20dd89b6b85da7e3"), "not VT102f"; print(f"reach_d.py: VT102f {sha[:16]}; root {__import__('shutil').disk_usage('/').free // 2**20} MB, shared memory {__import__('shutil').disk_usage('/dev/shm').free // 2**20} MB")
nL = lay("laugh", "laugh", ["asthestill"], E0); T = nL["T"]; kind = nL["kind"]; KN = nL["KN"]; Pm, signed, nout = measure_q(nL["Pw"], T, kind)
sd = signed(B40 @ Pm[T[TB]])[0]; ok = int((sd > 0).sum()) == 157 and f"{sd.max():.2f}" == "1.31"; print(f"reach_d.py: the check: triangle {TB} at the laugh, 861 points: {int((sd > 0).sum())} outside, the farthest {sd.max():.2f} mm (band42.out: 157, 1.31): {'MET' if ok else 'NOT MET'}")
if not ok: print("reach_d.py: the check is NOT MET: the read is void; nothing more is read"); sys.exit(0)
TW = np.array([43059, 43060, 43061]); FARR = np.array([24213, 24214, 24215]); RIM = np.array([24466, 24467]); OUT = lambda s_: (s_ > 0.05) & (s_ <= 10.0); five = np.concatenate([FARR, RIM])
hold = np.where(np.isin(T, five).any(1))[0]; NBR = np.setdiff1d(np.where(np.isin(T, np.unique(T[hold])).any(1))[0], hold); al = np.concatenate([hold, NBR]); al = al[kind[al] > 1]
nW = lay("wide", "rest", [], E0); PmW, sgW, _ = measure_q(nW["Pw"], T, kind); c45 = [int(OUT(sgW(B8 @ PmW[T[t]])[0]).sum()) for t in TW]; ok = c45 == [2, 2, 2]; print(f"reach_d.py: the check: 43059, 43060, 43061 at the widest speech, points outside of 45: {c45} (reach47.out: 2, 2, 2): {'MET' if ok else 'NOT MET'}")
if not ok: print("reach_d.py: the check is NOT MET: the sum is void"); sys.exit(0)
def bary(t): return np.array([[(T[t] == r).astype(float) @ w for r in five] for w in B40])  # each point's share of each of the five rows
for t in TW:
    s_ = sgW(B40 @ PmW[T[t]])[0]; o = OUT(s_); bw = bary(t); print(f"   {int(t)} at the widest speech, 861 points: outside {int(o.sum())}, the farthest {max(s_.max(), 0):.2f} mm; the outside points' share of the far rows 24213..24215: least {bw[o][:, :3].sum(1).min() if o.any() else 0:.2f}, middle {np.median(bw[o][:, :3].sum(1)) if o.any() else 0:.2f}, greatest {bw[o][:, :3].sum(1).max() if o.any() else 0:.2f} (the rest is the rim rows' share)")
sF, dF, nF, _, _ = sgW(PmW[FARR]); found = None
for d in np.arange(0.25, 12.01, 0.25):
    Pf = PmW.copy(); Pf[FARR] += -d * nF; tot = sum(int(OUT(sgW(B40 @ Pf[T[t]])[0]).sum()) for t in TW)
    if d in (1.0, 2.0, 4.0, 8.0, 12.0): print(f"   d {d:.2f} mm: points outside on the three triangles (861 each): {tot}")
    if tot == 0: found = float(d); break
print(f"reach_d.py: the least d (steps of 0.25 mm, to 12 mm) at which 43059, 43060, 43061 hold 0 of 861 points outside at the widest speech: {f'{found:.2f} mm' if found else 'NONE to 12 mm'}")
if found:
    cnt = lambda sg, pos: np.array([int(OUT(sg(B8 @ pos[T[t]])[0]).sum()) for t in al])
    for pn, n in (("the widest speech", nW), ("the laugh's peak", nL)):
        Pm_, sg, _ = measure_q(n["Pw"], T, kind); s3, d3, n3, _, _ = sg(Pm_[FARR]); Pf = Pm_.copy(); Pf[FARR] += -found * n3; cb = cnt(sg, Pm_); ca = cnt(sg, Pf); worse = [(int(al[i]), KN[kind[al[i]]], int(cb[i]), int(ca[i])) for i in range(len(al)) if ca[i] > cb[i]]; s4 = sg(Pf[FARR])[0]
        tg = lambda pos: nearest(pos[FARR], pos[T[kind == 5, 0]], pos[T[kind == 5, 1]], pos[T[kind == 5, 2]])[0] if (kind == 5).any() else np.zeros(3)
        print(f"   {pn}, the three far rows {found:.2f} mm deeper: they lie {', '.join(f'{x:+.2f}' for x in s3)} -> {', '.join(f'{x:+.2f}' for x in s4)} mm by the measure; the {len(al)} triangles that hold one of the five rows or are neighbours ({len(hold)} hold, by part {dict(zip(*np.unique([KN[k] for k in kind[al]], return_counts=True)))}): points outside of 45 each {int(cb.sum())} on {int((cb > 0).sum())} -> {int(ca.sum())} on {int((ca > 0).sum())}; triangles that read more: {len(worse)} {worse[:10]}; the far rows' distance to the tongue {', '.join(f'{x:.1f}' for x in tg(Pm_))} -> {', '.join(f'{x:.1f}' for x in tg(Pf))} mm")
print("reach_d.py: a sum alone: rows posed and measured, no cell drawn, nothing built, placed or changed")
