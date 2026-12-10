#!/usr/bin/env python3
"""why_g2.py (B5902 (5), WORDS_list.md pushed first): the UNKNOWN under (G2) of the band's form: why the measure reads inside where the eye reads
in front. By sum on VT102f at the laugh as band42.py laid it; the first lines are band42.py's own (its constants, nearest, grid, lay). No draw, no build,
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
fb = open(GLB, "rb").read(); sha = hashlib.sha256(fb).hexdigest(); assert sha.startswith("20dd89b6b85da7e3"), "not VT102f"; print(f"why_g2.py: VT102f {sha[:16]}; root {__import__('shutil').disk_usage('/').free // 2**20} MB, shared memory {__import__('shutil').disk_usage('/dev/shm').free // 2**20} MB")
nL = lay("laugh", "laugh", ["asthestill"], E0); T = nL["T"]; kind = nL["kind"]; KN = nL["KN"]; Pm, signed, nout = measure_q(nL["Pw"], T, kind)
sd = signed(B40 @ Pm[T[TB]])[0]; ok = int((sd > 0).sum()) == 157 and f"{sd.max():.2f}" == "1.31"; print(f"why_g2.py: the check: triangle {TB} at the laugh, 861 points: {int((sd > 0).sum())} outside, the farthest {sd.max():.2f} mm (band42.out: 157, 1.31): {'MET' if ok else 'NOT MET'}")
if not ok: print("why_g2.py: the check is NOT MET: the read is void; nothing more is read"); sys.exit(0)
band = np.arange(43120, 43157); pts = np.concatenate([B8 @ Pm[T[t]] for t in band]); ptri = np.repeat(band, len(B8)); s, dm, nn, Q, qt = signed(pts)
print(f"why_g2.py: the band's {len(band)} triangles ({sorted(set(KN[k] for k in kind[band]))}), {len(pts)} points; by the measure (mm, + outside): least {s.min():+.2f}, middle {np.median(s):+.2f}, greatest {s.max():+.2f}; outside {int((s > 0).sum())}, inside under 2.0 mm {int(((s <= 0) & (s > -2)).sum())}, inside 2.0 mm or more {int((s <= -2).sum())}")
sk0 = np.where(kind == 0)[0]; sk1 = np.where(kind == 1)[0]; EPS = 0.05
def cross(e, P, tris):  # every crossing of the line from e through each point with the triangles: (t before the point in mm: negative, beyond: positive), per point lists
    A, B, Cc = Pm[T[tris, 0]], Pm[T[tris, 1]], Pm[T[tris, 2]]; e1, e2 = B - A, Cc - A; out = []
    for i in range(0, len(P), 24):
        p = P[i:i + 24]; d = p - e; L = np.linalg.norm(d, axis=1); d = d / L[:, None]; h = np.cross(d[:, None, :], e2[None]); det = (e1[None] * h).sum(-1)
        with np.errstate(divide="ignore", invalid="ignore"):
            f = 1.0 / det; sv = e[None, None, :] - A[None]; u = f * (sv * h).sum(-1); q = np.cross(sv, e1[None]); v = f * (d[:, None, :] * q).sum(-1); t = f * (e2[None] * q).sum(-1)
        hit = (np.abs(det) > 1e-12) & (u >= 0) & (v >= 0) & (u + v <= 1) & (t > 0)
        for k in range(len(p)): j = np.nonzero(hit[k])[0]; out.append((t[k, j] - L[k], tris[j]))
    return out
for tag, e in (("E0", E0), ("C", C)):
    e = e * 1000.0; c0 = cross(e, pts, sk0); c1 = cross(e, pts, sk1); N = len(pts); before = np.array([(x[0] < -EPS).any() for x in c0]); beyond = np.array([(x[0] > EPS).any() for x in c0]); b1 = np.array([(x[0] < -EPS).any() for x in c1])
    cls = np.where(before, 1, np.where(beyond, 0, 2)); CN = ["in front for the eye (showing skin beyond, none before)", "behind showing skin", "showing skin on neither side"]
    print(f"==== eye {tag}: of {N} points: " + "; ".join(f"{CN[k]} {int((cls == k).sum())}" for k in range(3)) + f"; with skin behind the lips before the point {int(b1.sum())} (of them in front by the first rule {int((b1 & (cls == 0)).sum())})")
    for nm, m in (("outside by the measure", s > 0), ("inside under 2.0 mm", (s <= 0) & (s > -2)), ("inside 2.0 mm or more", s <= -2)): print(f"   {nm}: {int(m.sum())} points: " + ", ".join(f"{CN[k].split(' (')[0]} {int((m & (cls == k)).sum())}" for k in range(3)))
    def tell(nm, m):
        ii = np.nonzero(m)[0]
        if not len(ii): print(f"   {nm}: 0 points"); return
        ang = np.degrees(np.arccos(np.clip(((e[None] - pts[ii]) / np.linalg.norm(e[None] - pts[ii], axis=1)[:, None] * nn[ii]).sum(1), -1, 1))); q = lambda a: f"least {a.min():.1f}, middle {np.median(a):.1f}, greatest {a.max():.1f}"
        line = f"   {nm}: {len(ii)} points; the measure's own distance to its nearest skin {q(dm[ii])} mm; the angle between that skin's upright and the line back to the eye: {q(ang)} degrees, over 60 degrees {int((ang > 60).sum())}, over 90 {int((ang > 90).sum())}"
        if (cls[ii] == 0).all():
            dep = np.array([c0[i][0][c0[i][0] > EPS].min() for i in ii]); ht = np.array([c0[i][1][c0[i][0] > EPS][np.argmin(c0[i][0][c0[i][0] > EPS])] for i in ii]); d = pts[ii] - e; d /= np.linalg.norm(d, axis=1)[:, None]; hp = pts[ii] + d * dep[:, None]; apart = np.linalg.norm(hp - Q[ii], axis=1); outer = (nout[ht] * (e[None] - hp)).sum(1) > 0
            line += f"; the eye's skin lies beyond the point by {q(dep)} mm; that place stands from the measure's nearest place {q(apart)} mm, 2 mm or more for {int((apart >= 2).sum())}; the eye meets that skin from its outer side for {int(outer.sum())}, from its inner side for {int((~outer).sum())}; the measure's nearest triangle is the same as the eye's for {int((ht == qt[ii]).sum())}"
            tt, cnt = np.unique(ptri[ii], return_counts=True); o = np.argsort(-cnt)[:8]; line += f"; the band's triangles with the most such points: {[(int(tt[k]), int(cnt[k])) for k in o]}"
        print(line)
    tell("THE PULL APART (inside 2.0 mm or more by the measure, in front for the eye)", (s <= -2) & (cls == 0)); tell("inside under 2.0 mm and in front for the eye", (s <= 0) & (s > -2) & (cls == 0)); tell("outside by the measure and in front for the eye", (s > 0) & (cls == 0)); tell("set beside: inside by the measure and behind showing skin", (s <= 0) & (cls == 1))
print("why_g2.py: a read alone; nothing built, drawn, placed or changed")
