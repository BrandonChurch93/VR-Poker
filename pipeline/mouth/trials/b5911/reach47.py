#!/usr/bin/env python3
"""reach47.py (B5911 (4), WORDS_b5911_4.md pushed first): the rows beyond the record's 42 that a form would have to move to reach 43059..43061 and 43085, by sum on VT102f posed in memory; no cell drawn. By sum on VT102f at the laugh as band42.py laid it; the first lines are band42.py's own (its constants, nearest, grid, lay). No draw, no build,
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
fb = open(GLB, "rb").read(); sha = hashlib.sha256(fb).hexdigest(); assert sha.startswith("20dd89b6b85da7e3"), "not VT102f"; print(f"reach47.py: VT102f {sha[:16]}; root {__import__('shutil').disk_usage('/').free // 2**20} MB, shared memory {__import__('shutil').disk_usage('/dev/shm').free // 2**20} MB")
nL = lay("laugh", "laugh", ["asthestill"], E0); T = nL["T"]; kind = nL["kind"]; KN = nL["KN"]; Pm, signed, nout = measure_q(nL["Pw"], T, kind)
sd = signed(B40 @ Pm[T[TB]])[0]; ok = int((sd > 0).sum()) == 157 and f"{sd.max():.2f}" == "1.31"; print(f"reach47.py: the check: triangle {TB} at the laugh, 861 points: {int((sd > 0).sum())} outside, the farthest {sd.max():.2f} mm (band42.out: 157, 1.31): {'MET' if ok else 'NOT MET'}")
if not ok: print("reach47.py: the check is NOT MET: the read is void; nothing more is read"); sys.exit(0)
rows = np.load(REC); TW = [43059, 43060, 43061]; TL = [43085]; four = np.array(TW + TL); extra = np.setdiff1d(np.unique(T[four]), rows); rows47 = np.concatenate([rows, extra]); WANT = {"wide": 28, "laugh": 21}
print(f"reach47.py: the four triangles' rows {[int(r) for r in np.unique(T[four])]}; of them beyond the record's {len(rows)}: {len(extra)}: {[int(r) for r in extra]}; a wider form's rows: {len(rows47)}")
hold = np.where(np.isin(T, extra).any(1))[0]; print(f"reach47.py: triangles that hold a row beyond the record: {len(hold)}: " + ", ".join(f"{int(t)} ({KN[kind[t]]}; rows {[int(r) for r in T[t]]})" for t in hold) + f"; of them skin {int((kind[hold] <= 1).sum())}; the same rows on a skin triangle {int(np.isin(extra, np.unique(T[kind <= 1])).sum())}")
k1 = np.where(kind == 1)[0]; OUT = lambda s_: (s_ > 0.05) & (s_ <= 10.0)
for pk, pn, pw, ex in POSES:
    n = nL if pk == "laugh" else lay(pk, pw, ex, E0); Pm, signed, nout = measure_q(n["Pw"], T, kind); res = {}
    def form(rr):
        s, dm, nn, _, _ = signed(Pm[rr]); far = dm > FAR_MM; mv = ~far & (s > -IN_MM); Pf = Pm.copy(); Pf[rr[mv]] += -(s[mv] + IN_MM)[:, None] * nn[mv]; return Pf, s, dm, far, mv, nn
    Pf42, s42, dm42, far42, mv42, _ = form(rows); okm = int(mv42.sum()) == WANT[pk]; print(f"==== {pn}: the form's rule on the record's 42 rows moves {int(mv42.sum())} (band42.out: {WANT[pk]}): {'MET' if okm else 'NOT MET'}")
    if not okm: print("reach47.py: the check is NOT MET: the sum is void"); sys.exit(0)
    Pf47, s47, dm47, far47, mv47, nn47 = form(rows47); cnt = lambda pos, tris: np.array([int(OUT(signed(B8 @ pos[T[t]])[0]).sum()) for t in tris]); mx = lambda pos, t: max(float(signed(B8 @ pos[T[t]])[0].max()), 0.0)
    for t in four:
        rs = T[t]; sr = signed(Pm[rs])[0]; L = np.linalg.norm(Pm[rs] - Pm[rs[[1, 2, 0]]], axis=1)
        print(f"   triangle {int(t)} ({KN[kind[t]]}): rows " + ", ".join(f"{int(r)} {'in the record' if r in rows else 'BEYOND'} {sr[i]:+.2f} mm" for i, r in enumerate(rs)) + f"; sides {L[0]:.1f}, {L[1]:.1f}, {L[2]:.1f} mm; points outside of 45: VT102f {cnt(Pm, [t])[0]} (farthest {mx(Pm, t):.2f} mm), the form of 42 {cnt(Pf42, [t])[0]} ({mx(Pf42, t):.2f}), the form of {len(rows47)} {cnt(Pf47, [t])[0]} ({mx(Pf47, t):.2f})")
    if len(extra):
        se, de, ne, _, _ = signed(Pm[extra]); d1 = nearest(Pm[extra], Pm[T[k1, 0]], Pm[T[k1, 1]], Pm[T[k1, 2]])[0]; i0 = len(rows)
        for i, r in enumerate(extra): print(f"   row {int(r)} beyond the record: by the measure {se[i]:+.2f} mm ({de[i]:.2f} mm from the showing skin); {d1[i]:.2f} mm from the skin behind the lips; by the form's rule: " + (f"moved {abs(se[i] + IN_MM):.2f} mm to 2.0 mm inside" if mv47[i0 + i] else ("left (2.0 mm inside or more)" if not far47[i0 + i] else "left (over 10 mm from the skin)")))
    for nm, rr, Pf, mv in (("the form of the record's 42", rows, Pf42, mv42), (f"the form of {len(rows47)}", rows47, Pf47, mv47)):
        TM = np.where(np.isin(T, rr[mv]).any(1))[0]; NBR = np.setdiff1d(np.where(np.isin(T, np.unique(T[TM])).any(1))[0], TM); lo = int((kind[TM] <= 1).sum() + (kind[NBR] <= 1).sum()); al = np.concatenate([TM[kind[TM] > 1], NBR[kind[NBR] > 1]]); cb = cnt(Pm, al); ca = cnt(Pf, al); worse = [(int(al[i]), int(cb[i]), int(ca[i])) for i in range(len(al)) if ca[i] > cb[i]]; s2 = signed(Pf[rr[mv]])[0]; g6 = int(((s2 > -1.9) | (s2 < -2.1)).sum())
        print(f"   {nm}: moved {int(mv.sum())} rows (greatest move {np.abs(signed(Pm[rr[mv]])[0] + IN_MM).max():.2f} mm); {len(al)} triangles hold a moved row or are neighbours ({lo} of skin left out): points outside {int(cb.sum())} on {int((cb > 0).sum())} triangles -> {int(ca.sum())} on {int((ca > 0).sum())}; (G5) triangles that read more: {len(worse)} {worse[:8]}: {'MET' if not worse else 'NOT MET'}; (G6) moved rows after the move {s2.min():+.2f} to {s2.max():+.2f} mm, outside 1.9..2.1 mm inside: {g6}: {'MET' if g6 == 0 else 'NOT MET'}")
print("reach47.py: (band42.out's (G5) for the form of 42: the widest speech 80 on 20 -> 7 on 2, 0 more; the laugh 729 on 41 -> 604 on 38, 2 more: 43138, 43139)")
print("reach47.py: a sum alone: rows posed and measured, no cell drawn, nothing built, placed or changed")
