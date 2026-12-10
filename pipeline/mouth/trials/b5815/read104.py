#!/usr/bin/env python3
"""read104.py (b5815/BARS_t104.md at a088d173): the lays for the bars of the ONE scratch trial VT104f, beside the carried VT102f 20dd89b6. bar4s.py's
own head and draw, 13.3 degrees, 16 cells a px, the aim (-0.859, 1.23, 0), the box x 300..980, y 130..719; the eye's place alone changes. Twelve
eyes (E0, C, and from each: R20, L20, U15, D15, IN30), two poses, two files: 48 lays. Then (LN1) printed (tri102.py's measure, 861 points; the side by lin102.py's own check;
on VT102f it must give 157 and 1.31 mm again or the line is not claimed).
No draw, no build, no file changed; ONE run. Keeps /dev/shm/mi/b5815/read104.npz for a picture.   python3 read104.py <VT104f glb>"""
import sys, math, hashlib, numpy as np
from scipy.spatial import cKDTree
VH = "/dev/shm/mi/vh2"; LIT = "/dev/shm/mi/lit"; S = 4; BOX = (300, 130, 980, 719); H, W = BOX[3] - BOX[1] + 1, BOX[2] - BOX[0] + 1; TRI = 43156; PIC = (741, 400, 823, 484)
NEW = sys.argv[1]; FILES = (("VT102f", "/dev/shm/mi/vt102/VT102f/vince-head.film.glb"), ("VT104f", NEW))
POSES = (("wide", "the widest speech", "rest", []), ("laugh", "the laugh's peak", "laugh", ["asthestill"]))
E0 = np.array([0, 1.25, 0.898]); C = np.array([0, 1.20, 0.90]); AIM = np.array([-0.859, 1.23, 0.0]); UP = np.array([0, 1.0, 0]); EYES = []
for tag, e in (("E0", E0), ("C", C)):
    f = AIM - e; f /= np.linalg.norm(f); r = np.cross(f, UP); r /= np.linalg.norm(r); EYES += [(tag, e), (tag + "+R20", e + 0.20 * r), (tag + "+L20", e - 0.20 * r), (tag + "+U15", e + 0.15 * UP), (tag + "+D15", e - 0.15 * UP), (tag + "+IN30", e + 0.30 * f)]
src = open("/dev/shm/mi/bar4/bar4s.py").read(); HEAD = src[:src.index('print(f"==== {label}')]; KEY = "eye = np.array([0, 1.25, 0.898]);"; assert HEAD.count(KEY) == 1
def px(m): return m.reshape(H, S, W, S).any(axis=(1, 3))
shas = {}
for nm, glb in FILES: shas[nm] = hashlib.sha256(open(glb, "rb").read()).hexdigest(); print(f"read104.py: {nm} {shas[nm][:16]}")
assert shas["VT102f"].startswith("20dd89b6b85da7e3")
print("   the eyes (m): " + "; ".join(f"{e} ({p[0]:+.3f}, {p[1]:+.3f}, {p[2]:+.3f})" for e, p in EYES))
res = {}; keep = {}; heads = {}
for pk, pn, pw, extra in POSES:
    for e, eye in EYES:
        Ks = {}
        for nm, glb in FILES:
            n = {"EYE_": eye}; sys.argv = ["bar4s.py", "x", glb, f"{VH}/page_weights.{pw}.film.placed.json", f"{LIT}/shares_cull/{pk}.film.fitted.npz"] + extra; exec(HEAD.replace(KEY, "eye = np.array(EYE_, float);"), n)
            K, tid, zf, zs, zb = n["draw"](13.3, S, BOX); tq = np.where(tid >= 0, tid, 0); piece = (tid >= 0) & n["insideT"][tq]; thr = piece & (zs < 1e8) & (zs - zf <= 0.015); pb = piece & ~thr & (zb < zf)
            pc = px(piece); ys, xs = np.where(pc); cut = bool(len(ys)) and (xs.min() == 0 or xs.max() == W - 1 or ys.min() == 0 or ys.max() == H - 1); Ks[nm] = K
            q = dict(thr=int(px(thr).sum()), thrc=int(thr.sum()), tt=sorted(set(int(t) for t in tid[thr])), pb=int(px(pb).sum()), pbt=sorted(set(int(t) for t in tid[pb])), cut=cut, y=(BOX[1] + int(ys.min()), BOX[1] + int(ys.max())) if len(ys) else None); res[(pk, e, nm)] = q
            print(f"   {pn}, {e}, {nm}: THROUGH {q['thr']} px, {q['thrc']} cells" + (f" on triangles {q['tt']}" if q["tt"] else "") + f"; PAST BACK {q['pb']} px" + (f" on triangles {q['pbt']}" if q["pbt"] else "") + f"; the mouth's inside y {q['y'][0]}..{q['y'][1]}{'; CUT BY THE BOX' if cut else ''}", flush=True)
            if pk == "laugh" and e in ("E0+L20", "C+L20"):
                sl = (slice((PIC[1] - BOX[1]) * S, (PIC[3] + 1 - BOX[1]) * S), slice((PIC[0] - BOX[0]) * S, (PIC[2] + 1 - BOX[0]) * S)); keep[f"{e}_{nm}_K"] = K[sl].copy(); keep[f"{e}_{nm}_thr"] = thr[sl].copy()
            if pk == "laugh" and e == "E0": heads[nm] = (n["Pw"] * 1000.0, n["T"], n["kind"])
        df = px(Ks["VT102f"] != Ks["VT104f"]); ys, xs = np.where(df); res[(pk, e, "diff")] = int(df.sum()); print(f"      px with a cell whose part differs between the two files: {int(df.sum())}" + (f", x {BOX[0] + xs.min()}..{BOX[0] + xs.max()}, y {BOX[1] + ys.min()}..{BOX[1] + ys.max()}" if len(ys) else ""), flush=True)
np.savez_compressed("/dev/shm/mi/b5815/read104.npz", **keep)
g = lambda pk, e, nm: res[(pk, e, nm)]; en = [e for e, _ in EYES]; q = g("laugh", "E0+L20", "VT102f")
k0 = all(g(pk, "E0", "VT102f")[k] == 0 for pk in ("wide", "laugh") for k in ("thr", "pb")) and q["thr"] == 31 and q["thrc"] == 138 and q["tt"] == [TRI]
cutl = [(pk, e, nm) for pk, _, _, _ in POSES for e in en for nm, _ in FILES if g(pk, e, nm)["cut"]]
print(f"read104.py: (K0) VT102f from E0 at both poses THROUGH 0, PAST BACK 0; from 0.20 m left of E0 at the laugh THROUGH 31 px, 138 cells, all on triangle {TRI}: {'MET' if k0 else 'NOT MET'} ({q['thr']} px, {q['thrc']} cells, {q['tt']})")
print(f"read104.py: (K1) no read of the 48 cut by the box: {'MET' if not cutl else 'NOT MET'}; cut: {cutl}")
if not (k0 and not cutl): print("read104.py: a check NOT MET: nothing is judged; the tool is not mended and run again"); sys.exit(0)
b1 = [g("laugh", e, "VT104f")["thr"] for e in ("E0+L20", "C+L20")]; print(f"read104.py: (B1) THROUGH on VT104f from 0.20 m left at the laugh, 0 px from the left of E0 and of C: {'MET' if b1 == [0, 0] else 'NOT MET'} ({b1[0]} px, {b1[1]} px; VT102f {g('laugh', 'E0+L20', 'VT102f')['thr']} px, {g('laugh', 'C+L20', 'VT102f')['thr']} px)")
b2 = [(pk, e, g(pk, e, "VT104f")["thr"]) for pk in ("wide", "laugh") for e in en if not (pk == "laugh" and e in ("E0+L20", "C+L20")) and g(pk, e, "VT104f")["thr"]]; print(f"read104.py: (B2) THROUGH on VT104f 0 px from each other eye at both poses, 22 reads: {'MET' if not b2 else 'NOT MET'}; reads over 0: {b2}")
b3 = [(pk, e, g(pk, e, "VT102f")["pb"], g(pk, e, "VT104f")["pb"]) for pk in ("wide", "laugh") for e in en if g(pk, e, "VT104f")["pb"] > g(pk, e, "VT102f")["pb"]]; print(f"read104.py: (B3) PAST BACK on VT104f no more than on VT102f, 24 pairs: {'MET' if not b3 else 'NOT MET'}; pairs where VT104f reads more: {b3}; the pairs (VT102f / VT104f): " + ", ".join(f"{pk} {e} {g(pk, e, 'VT102f')['pb']}/{g(pk, e, 'VT104f')['pb']}" for pk in ("wide", "laugh") for e in en if g(pk, e, "VT102f")["pb"] or g(pk, e, "VT104f")["pb"]))
b4 = [res[(pk, e, "diff")] for pk in ("wide", "laugh") for e in ("E0", "C")]; print(f"read104.py: (B4) 0 px with a cell whose part differs, from E0 and from C at both poses: {'MET' if not any(b4) else 'NOT MET'} (wide E0 {b4[0]}, wide C {b4[1]}, laugh E0 {b4[2]}, laugh C {b4[3]}); beside, from the other eyes: " + ", ".join(f"{pk} {e} {res[(pk, e, 'diff')]}" for pk in ("wide", "laugh") for e in en if e not in ("E0", "C") and res[(pk, e, "diff")]))
# (LN1), printed, not a bar of this trial: tri102.py's measure on each file at the laugh
def nearest(Ps, A, B, Cc):
    N, M = len(Ps), len(A); D = np.empty(N); J = np.empty(N, int); Q = np.empty((N, 3)); ab, ac, bc = (B - A)[None], (Cc - A)[None], (Cc - B)[None]
    for i in range(0, N, 48):
        p = Ps[i:i + 48, None, :]; k = p.shape[0]; ap = p - A[None]; bp = p - B[None]; cp = p - Cc[None]
        d1 = (ab * ap).sum(-1); d2 = (ac * ap).sum(-1); d3 = (ab * bp).sum(-1); d4 = (ac * bp).sum(-1); d5 = (ab * cp).sum(-1); d6 = (ac * cp).sum(-1)
        vc = d1 * d4 - d3 * d2; vb = d5 * d2 - d1 * d6; va = d3 * d6 - d5 * d4; qq = np.empty((k, M, 3)); done = np.zeros((k, M), bool)
        def put(mask, val):
            m = mask & ~done; qq[m] = np.broadcast_to(val, (k, M, 3))[m]; done[m] = True
        with np.errstate(divide="ignore", invalid="ignore"):
            put((d1 <= 0) & (d2 <= 0), A[None]); put((d3 >= 0) & (d4 <= d3), B[None]); put((vc <= 0) & (d1 >= 0) & (d3 <= 0), A[None] + ab * (d1 / (d1 - d3))[..., None])
            put((d6 >= 0) & (d5 <= d6), Cc[None]); put((vb <= 0) & (d2 >= 0) & (d6 <= 0), A[None] + ac * (d2 / (d2 - d6))[..., None])
            put((va <= 0) & (d4 - d3 >= 0) & (d5 - d6 >= 0), B[None] + bc * ((d4 - d3) / ((d4 - d3) + (d5 - d6)))[..., None]); den = va + vb + vc
            put(~done, A[None] + ab * (vb / den)[..., None] + ac * (vc / den)[..., None])
        dd = np.linalg.norm(p - qq, axis=-1); jj = dd.argmin(1); D[i:i + k] = dd[np.arange(k), jj]; J[i:i + k] = jj; Q[i:i + k] = qq[np.arange(k), jj]
    return D, J, Q
B40 = np.array([(i, jj, 40 - i - jj) for i in range(41) for jj in range(41 - i)], float) / 40
F0 = AIM - E0; F0 /= np.linalg.norm(F0)
for nm, _ in FILES:
    Pm, T, kind = heads[nm]; a, b, c = Pm[T[:, 0]], Pm[T[:, 1]], Pm[T[:, 2]]; nrm = np.cross(b - a, c - a); ctr = (a + b + c) / 3; sk = (kind == 0) | (kind == 1)
    v0 = Pm / 1000.0 - E0; Z0 = v0 @ F0; R0 = np.cross(F0, UP); R0 /= np.linalg.norm(R0); U0 = np.cross(R0, F0); tt = math.tan(math.radians(13.3) / 2); X = (v0 @ R0 / Z0 / (tt * 1280 / 720) + 1) / 2 * 1280 * S; Y = (1 - v0 @ U0 / Z0 / tt) / 2 * 720 * S
    ta, tb, tc = T[:, 0], T[:, 1], T[:, 2]; den = (Y[tb] - Y[tc]) * (X[ta] - X[tc]) + (X[tc] - X[tb]) * (Y[ta] - Y[tc]); use = sk & (np.abs(den) >= 1e-12) & (Z0[T] > 0).all(1)
    agree = float((((nrm * (E0 * 1000.0 - a)).sum(1) > 0)[use] == (den < 0)[use]).mean()); sgn = 1.0
    if agree < 0.5: sgn = -1.0; agree = 1 - agree
    nout = sgn * nrm / np.maximum(np.linalg.norm(nrm, axis=1), 1e-12)[:, None]; print(f"   {nm}: the side's check at the laugh: {agree * 100:.3f} in 100 (99.9 or more): {'MET' if agree >= 0.999 else 'NOT MET: the line below is not claimed'}")
    rows = [int(x) for x in T[TRI]]; pts = B40 @ Pm[rows]; cd = np.where(kind == 0)[0]; d, _ = cKDTree(pts).query(ctr[cd], distance_upper_bound=60.0); idx = cd[np.isfinite(d)]; Dm, J, Q = nearest(pts, a[idx], b[idx], c[idx]); sd = Dm * np.sign(((pts - Q) * nout[idx[J]]).sum(1))
    print(f"read104.py: (LN1), printed, not a bar of this trial: {nm}, the lining triangle joining rows {rows} at the laugh: {int((sd > 0).sum())} of 861 points outside the showing skin, the farthest {max(sd.max(), 0):.2f} mm; sides " + ", ".join(f"{np.linalg.norm(Pm[rows[i]] - Pm[rows[(i + 1) % 3]]):.1f}" for i in range(3)) + f" mm: {'0 of 861' if not (sd > 0).any() else 'NOT MET'}")
print("read104.py: by the lay alone; no still, no draw in a browser, no unit test; VT104f is a scratch file, not placed, not named, offered to no one")
