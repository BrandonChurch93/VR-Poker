#!/usr/bin/env python3
"""fault_rows.py (B5902 (5), WORDS_list_5.md pushed first): the found fault's triangles as both102.out printed them, against the band and the record's rows. By sum on VT102f at the laugh as band42.py laid it; the first lines are band42.py's own (its constants, nearest, grid, lay). No draw, no build,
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
fb = open(GLB, "rb").read(); sha = hashlib.sha256(fb).hexdigest(); assert sha.startswith("20dd89b6b85da7e3"), "not VT102f"; print(f"fault_rows.py: VT102f {sha[:16]}; root {__import__('shutil').disk_usage('/').free // 2**20} MB, shared memory {__import__('shutil').disk_usage('/dev/shm').free // 2**20} MB")
nL = lay("laugh", "laugh", ["asthestill"], E0); T = nL["T"]; kind = nL["kind"]; KN = nL["KN"]; Pm, signed, nout = measure_q(nL["Pw"], T, kind)
sd = signed(B40 @ Pm[T[TB]])[0]; ok = int((sd > 0).sum()) == 157 and f"{sd.max():.2f}" == "1.31"; print(f"fault_rows.py: the check: triangle {TB} at the laugh, 861 points: {int((sd > 0).sum())} outside, the farthest {sd.max():.2f} mm (band42.out: 157, 1.31): {'MET' if ok else 'NOT MET'}")
if not ok: print("fault_rows.py: the check is NOT MET: the read is void; nothing more is read"); sys.exit(0)
import re
rows = np.load(REC); band = np.arange(43120, 43157); OUTF = "/home/user/workspace/VR-Poker/pipeline/mouth/trials/b5820/both102.out"; per = {}
for ln in open(OUTF):
    if "rule off: THROUGH" not in ln: continue
    pose = ln.strip().split(",")[0]; eye = ln.strip().split(",")[1].strip(); m = re.search(r"cells a triangle: \{([^}]*)\}", ln); d = {int(a): int(b) for a, b in re.findall(r"(\d+): (\d+)", m.group(1))} if m else {}; px = int(re.search(r"THROUGH (\d+) px", ln).group(1)); per.setdefault(pose, []).append((eye, px, d))
for pose, L in per.items():
    un = sorted(set(t for _, _, d in L for t in d)); un = np.array(un, int); inb = np.isin(un, band); ur = np.unique(T[un]) if len(un) else np.zeros(0, int); every = sorted(set.intersection(*[set(d) for _, _, d in L])) if L else []
    print(f"==== {pose}: {len(L)} eyes with the rule off; THROUGH px least {min(p for _, p, _ in L)}, greatest {max(p for _, p, _ in L)}; eyes whose line of triangles was not printed {sum(1 for _, p, d in L if p > 0 and not d)}")
    print(f"   the union of triangles that came through: {len(un)}; in the band 43120..43156: {int(inb.sum())}; not in the band: {[(int(t), KN[kind[t]]) for t in un[~inb]]}")
    print(f"   the band's triangles that came through from no eye: {[int(t) for t in band if t not in set(un.tolist())]}; triangles that came through from every eye: {len(every)}")
    print(f"   the union's rows: {len(ur)}; in the record's {len(rows)}: {int(np.isin(ur, rows).sum())}; not in the record: {[int(r) for r in ur[~np.isin(ur, rows)]]}; rows of the record on no such triangle: {[int(r) for r in rows[~np.isin(rows, ur)]]}")
print("fault_rows.py: a read of a print and of the rows' numbers alone; nothing drawn, built, placed or changed")
