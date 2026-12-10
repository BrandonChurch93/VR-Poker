#!/usr/bin/env python3
"""lin102.py (b5806/WORDS_lining.md and BARS_lining.md at 3cf1a04a): is lining triangle 43156 alone? The carried film file VT102f 20dd89b6, with no
eye in it, at the laugh's peak and at the widest speech as bar4s.py lays them: every lining triangle, 45 points spread evenly over each, each point's
nearest point of the showing skin and its side by that skin triangle's face (tri102.py's measure and its nearest-point sum, word for word).
Counted: lining triangles with a point outside the showing skin by more than 0.05 mm (within 10 mm of it). By files alone: no draw, no build, no
file changed; ONE run. Checks (N0), (N1): BARS_lining.md; they judge the read, not a file.
The showing skin's triangles taken: those whose middle lies within 14 mm of one of the points (the film's skin triangles are small; STATED).
Kept for a picture, in shared memory alone: /dev/shm/mi/b5806/lin102.npz."""
import sys, math, hashlib, numpy as np
from scipy.spatial import cKDTree
VH = "/dev/shm/mi/vh2"; LIT = "/dev/shm/mi/lit"; S = 4; VT = "/dev/shm/mi/vt102/VT102f/vince-head.film.glb"; TRI = 43156
E0 = np.array([0, 1.25, 0.898]); AIM = np.array([-0.859, 1.23, 0.0]); F = AIM - E0; F /= np.linalg.norm(F); R_ = np.cross(F, [0, 1, 0]); R_ /= np.linalg.norm(R_); U_ = np.cross(R_, F)
src = open("/dev/shm/mi/bar4/bar4s.py").read(); HEAD = src[:src.index('print(f"==== {label}')]
def nearest(Ps, A, B, C):
    """the nearest point of each of M triangles to each of N points (Ericson's seven cases); gives for each point the least distance, its triangle, its point"""
    N, M = len(Ps), len(A); D = np.empty(N); J = np.empty(N, int); Q = np.empty((N, 3)); ab, ac, bc = (B - A)[None], (C - A)[None], (C - B)[None]
    for i in range(0, N, 48):
        p = Ps[i:i + 48, None, :]; k = p.shape[0]; ap = p - A[None]; bp = p - B[None]; cp = p - C[None]
        d1 = (ab * ap).sum(-1); d2 = (ac * ap).sum(-1); d3 = (ab * bp).sum(-1); d4 = (ac * bp).sum(-1); d5 = (ab * cp).sum(-1); d6 = (ac * cp).sum(-1)
        vc = d1 * d4 - d3 * d2; vb = d5 * d2 - d1 * d6; va = d3 * d6 - d5 * d4; q = np.empty((k, M, 3)); done = np.zeros((k, M), bool)
        def put(mask, val):
            m = mask & ~done; q[m] = np.broadcast_to(val, (k, M, 3))[m]; done[m] = True
        with np.errstate(divide="ignore", invalid="ignore"):
            put((d1 <= 0) & (d2 <= 0), A[None]); put((d3 >= 0) & (d4 <= d3), B[None]); put((vc <= 0) & (d1 >= 0) & (d3 <= 0), A[None] + ab * (d1 / (d1 - d3))[..., None])
            put((d6 >= 0) & (d5 <= d6), C[None]); put((vb <= 0) & (d2 >= 0) & (d6 <= 0), A[None] + ac * (d2 / (d2 - d6))[..., None])
            put((va <= 0) & (d4 - d3 >= 0) & (d5 - d6 >= 0), B[None] + bc * ((d4 - d3) / ((d4 - d3) + (d5 - d6)))[..., None]); den = va + vb + vc
            put(~done, A[None] + ab * (vb / den)[..., None] + ac * (vc / den)[..., None])
        dd = np.linalg.norm(p - q, axis=-1); j = dd.argmin(1); D[i:i + k] = dd[np.arange(k), j]; J[i:i + k] = j; Q[i:i + k] = q[np.arange(k), j]
    return D, J, Q
# the nearest-point sum on made-up numbers: over the middle, past a corner, beside a side, and a second triangle nearer
tA = np.array([[0, 0, 0], [10, 0, 0.]]); tB = np.array([[4, 0, 0], [14, 0, 0.]]); tC = np.array([[0, 4, 0], [10, 4, 0.]])
dT, jT, _ = nearest(np.array([[1, 1, 2.], [-3, -4, 0], [2, -1.5, 0], [11, 1, -0.5]]), tA, tB, tC); okT = np.allclose(dT, [2, 5, 1.5, 0.5]) and list(jT) == [0, 0, 0, 1]
print(f"lin102.py: the nearest-point sum gave the made-up numbers' own answers (2, 5, 1.5, 0.5 and the second triangle for the fourth): {'yes' if okT else 'NO: ' + str(dT) + str(jT)}"); assert okT
sha = hashlib.sha256(open(VT, "rb").read()).hexdigest(); assert sha.startswith("20dd89b6b85da7e3"), "not VT102f"; print(f"lin102.py: VT102f {sha[:16]}, film, by files alone, no eye in the measure")
def grid(G): return np.array([(i, j, G - i - j) for i in range(G + 1) for j in range(G + 1 - i)], float) / G
B8 = grid(8); B40 = grid(40); keep = {}; n0 = None
for pk, pn, pw, extra in (("laugh", "the laugh's peak", "laugh", ["asthestill"]), ("wide", "the widest speech", "rest", [])):
    n = {}; sys.argv = ["bar4s.py", "x", VT, f"{VH}/page_weights.{pw}.film.placed.json", f"{LIT}/shares_cull/{pk}.film.fitted.npz"] + extra; exec(HEAD, n)
    T, kind, Rm = n["T"], n["kind"], n["R"]; Pm = n["Pw"] * 1000.0; a, b, c = Pm[T[:, 0]], Pm[T[:, 1]], Pm[T[:, 2]]; nrm = np.cross(b - a, c - a); ctr = (a + b + c) / 3; sk = (kind == 0) | (kind == 1)
    v0 = n["Pw"] - E0; Z0 = v0 @ F; tt = math.tan(math.radians(13.3) / 2); X = (v0 @ R_ / Z0 / (tt * 1280 / 720) + 1) / 2 * 1280 * S; Y = (1 - v0 @ U_ / Z0 / tt) / 2 * 720 * S
    ta, tb, tc = T[:, 0], T[:, 1], T[:, 2]; den = (Y[tb] - Y[tc]) * (X[ta] - X[tc]) + (X[tc] - X[tb]) * (Y[ta] - Y[tc]); use = sk & (np.abs(den) >= 1e-12) & (Z0[T] > 0).all(1)
    agree = float((((nrm * (E0 * 1000.0 - a)).sum(1) > 0)[use] == (den < 0)[use]).mean()); sgn = 1.0
    if agree < 0.5: sgn = -1.0; agree = 1 - agree
    n1 = agree >= 0.999; nout = sgn * nrm / np.maximum(np.linalg.norm(nrm, axis=1), 1e-12)[:, None]
    print(f"lin102.py: {pn}: {len(T)} triangles, lining {int((kind == 6).sum())}, showing skin {int((kind == 0).sum())}, skin behind the lips {int((kind == 1).sum())}")
    print(f"lin102.py: (N1) {pn}: the side's check on {int(use.sum())} skin triangles before E0: {agree * 100:.3f} in 100 (99.9 or more): {'MET' if n1 else 'NOT MET: the sides of this pose are not judged'}")
    def signed(pts, k, reach=14.0):
        cand = np.where(kind == k)[0]; d, _ = cKDTree(pts).query(ctr[cand], distance_upper_bound=reach); idx = cand[np.isfinite(d)]
        if not len(idx): return np.full(len(pts), np.inf), np.full(len(pts), np.inf), 0
        Dm, J, Q = nearest(pts, a[idx], b[idx], c[idx]); return Dm * np.sign(((pts - Q) * nout[idx[J]]).sum(1)), Dm, len(idx)
    if pk == "laugh":
        rows = [int(q) for q in T[TRI]]; sd, Dm, cnt = signed(B40 @ Pm[rows], 0, 60.0); n0 = int((sd > 0).sum()) == 157 and f"{sd.max():.2f}" == "1.31"
        print(f"lin102.py: (N0) triangle {TRI} at the laugh with 861 points: 157 outside, the farthest 1.31 mm ({int((sd > 0).sum())} outside, the farthest {sd.max():.2f} mm; {cnt} skin triangles taken): {'MET' if n0 else 'NOT MET'}")
        if not n0: print("lin102.py: (N0) NOT MET: nothing else is judged"); sys.exit(0)
    lt = np.where(kind == 6)[0]; pts = np.einsum("pk,tkd->tpd", B8, Pm[T[lt]]).reshape(-1, 3); sd, Dm, cnt = signed(pts, 0); out = (sd > 0.05) & (Dm <= 10.0); o2 = out.reshape(len(lt), -1); sd2 = sd.reshape(len(lt), -1); nflag = o2.any(1)
    sides = np.stack([np.linalg.norm(Pm[T[lt, i]] - Pm[T[lt, (i + 1) % 3]], axis=1) for i in range(3)], 1); far = np.where(o2, sd2, -np.inf).max(1)
    sb = np.full(len(pts), np.inf)
    if out.any(): _, db, _ = signed(pts[out], 1, 40.0); sb[out] = db
    sb2 = sb.reshape(len(lt), -1); rimnear = np.where(o2, sb2, np.inf).min(1); rimfar = np.where(o2, sb2, -np.inf).max(1)
    skv = cKDTree(Rm[np.unique(T[sk])]); onskin = (skv.query(Rm[T[lt]].reshape(-1, 3))[0] <= 0.01).reshape(len(lt), 3).sum(1)
    print(f"   {pn}: {len(lt)} lining triangles, {len(pts)} points, {cnt} showing-skin triangles taken; points within 10 mm of the showing skin {int((Dm <= 10).sum())}; points outside by more than 0.05 mm {int(out.sum())}, on {int(nflag.sum())} triangles" + ("" if n1 else " (THE SIDES ARE NOT JUDGED)"))
    print(f"      of those {int(nflag.sum())} triangles: with a side of 30 mm or more {int((nflag & (sides.max(1) >= 30)).sum())}; with a side of 15 mm or more {int((nflag & (sides.max(1) >= 15)).sum())}; with every outside point more than 5 mm from the skin behind the lips {int((nflag & (rimnear > 5)).sum())}; with an outside point within 1 mm of the skin behind the lips {int((nflag & (rimnear <= 1)).sum())}; outside by more than 0.50 mm {int((nflag & (far > 0.5)).sum())}; by more than 1.00 mm {int((nflag & (far > 1.0)).sum())}")
    print(f"      all lining triangles: the longest side's middle value {float(np.median(sides.max(1))):.1f} mm; with a side of 30 mm or more {int((sides.max(1) >= 30).sum())}: " + ", ".join(f"{int(lt[i])} ({sides[i].max():.1f} mm, {'outside' if nflag[i] else 'not outside'})" for i in np.where(sides.max(1) >= 30)[0][:12]))
    for i in sorted(np.where(nflag)[0], key=lambda q: -far[q])[:16]:
        r = T[lt[i]]; rm = Rm[r].mean(0)
        print(f"      lining triangle {int(lt[i])}: {int(o2[i].sum())} of 45 points outside, the farthest {far[i]:.2f} mm; sides {sides[i, 0]:.1f}, {sides[i, 1]:.1f}, {sides[i, 2]:.1f} mm; its outside points {rimnear[i]:.1f} to {rimfar[i]:.1f} mm from the skin behind the lips; rows on a skin row's place {int(onskin[i])} of 3; rows {[int(q) for q in r]}, their middle at rest {rm[0]:+.1f}, {rm[1]:+.1f}, {rm[2]:+.1f} mm")
    if int(nflag.sum()) > 16: print(f"      ... {int(nflag.sum()) - 16} more triangles, each outside by {far[nflag].min():.2f} mm or more")
    keep[pk + "_pts"] = pts.astype(np.float32); keep[pk + "_sd"] = sd.astype(np.float32); keep[pk + "_D"] = Dm.astype(np.float32); keep[pk + "_out"] = out; keep[pk + "_tri"] = np.repeat(lt, B8.shape[0])
np.savez_compressed("/dev/shm/mi/b5806/lin102.npz", **keep)
print("lin102.py: no bar is put on any file by these counts; (LN1) stands as BARS_lining.md words it; nothing is built")
