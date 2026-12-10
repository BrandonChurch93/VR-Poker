#!/usr/bin/env python3
"""band42.py (b5828/WORDS_band.md and BARS_band.md at c9cb496c): the ONE pre-read of the band's form, in memory alone. The 42 rows of LIST_B5545.md
row 5 (the record /dev/shm/mi/gap/lin2.laugh.rows.npy), at each pose on its own: a row outside the showing skin or under 2.0 mm inside it is moved
straight inward along the skin's upright at its nearest point to 2.0 mm inside. VT102f 20dd89b6 and the form from the twelve eyes at both poses, one
side and both sides: 96 lays. Beside: the px whose part differs, by what VT102f shows there; whose the rows are, by the file. No build, no draw, no
file changed, no file of the form; ONE run. Keeps /dev/shm/mi/b5828/band42.npz for a painting."""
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
dT, jT, _ = nearest(np.array([[1, 1, 2.], [-3, -4, 0], [2, -1.5, 0], [11, 1, -0.5]]), tA, tB, tC); assert np.allclose(dT, [2, 5, 1.5, 0.5]) and list(jT) == [0, 0, 0, 1]
tA = np.array([[0, 0, 0], [10, 0, 0.]]); tB = np.array([[4, 0, 0], [14, 0, 0.]]); tC = np.array([[0, 4, 0], [10, 4, 0.]])
dT, jT, _ = nearest(np.array([[1, 1, 2.], [-3, -4, 0], [2, -1.5, 0], [11, 1, -0.5]]), tA, tB, tC); assert np.allclose(dT, [2, 5, 1.5, 0.5]) and list(jT) == [0, 0, 0, 1]
print("band42.py: the nearest-point sum gave the made-up numbers' own answers")
fb = open(GLB, "rb").read(); sha = hashlib.sha256(fb).hexdigest(); assert sha.startswith("20dd89b6b85da7e3"), "not VT102f"; print(f"band42.py: VT102f {sha[:16]}")
def grid(G): return np.array([(i, jj, G - i - jj) for i in range(G + 1) for jj in range(G + 1 - i)], float) / G
B8 = grid(8); B40 = grid(40)
def lay(pk, pw, extra, eye):
    n = {"EYE_": eye}; sys.argv = ["bar4s.py", "x", GLB, f"{VH}/page_weights.{pw}.film.placed.json", f"{LIT}/shares_cull/{pk}.film.fitted.npz"] + extra; exec(ON, n); return n
def measure_of(Pw, T, kind):
    Pm = Pw * 1000.0; a, b, c = Pm[T[:, 0]], Pm[T[:, 1]], Pm[T[:, 2]]; nrm = np.cross(b - a, c - a); ctr = (a + b + c) / 3; nout = nrm / np.maximum(np.linalg.norm(nrm, axis=1), 1e-12)[:, None]; cd = np.where(kind == 0)[0]; tree = cKDTree(ctr[cd])
    def signed(pts, reach=60.0, ref=None):
        near = tree.query_ball_point(pts if ref is None else ref, reach); idx = cd[np.unique(np.concatenate([np.asarray(q, int) for q in near]))] if len(near) else cd[:0]
        if not len(idx): return np.full(len(pts), -1e9), np.full(len(pts), 1e9), np.zeros((len(pts), 3))
        Dm, J, Q = nearest(pts, a[idx], b[idx], c[idx]); return Dm * np.sign(((pts - Q) * nout[idx[J]]).sum(1)), Dm, nout[idx[J]]
    return Pm, signed, (a, nrm)
def px(m): return m.reshape(H, S, W, S).any(axis=(1, 3))
def pbox(m):
    ys, xs = np.where(m); return f"x {BOX[0] + xs.min()}..{BOX[0] + xs.max()}, y {BOX[1] + ys.min()}..{BOX[1] + ys.max()}" if len(ys) else "none"
# ---- the rows, by the file ----
rows = np.load(REC).astype(int); nL = lay("laugh", "laugh", ["asthestill"], E0); T = nL["T"]; kind = nL["kind"]; KN = nL["KN"]; h = nL["h"]; part = h["part"]; pnum = {v: k for k, v in h["node"]["extras"]["partNumbers"].items()}
k4 = len(rows) == 42 and len(set(rows.tolist())) == 42 and all(pnum[int(part[r_])] == "mouth_interior" for r_ in rows); print(f"band42.py: (K4) the record holds 42 rows, each of part mouth_interior on VT102f: {'MET' if k4 else 'NOT MET'} ({len(rows)} rows, {int(rows.min())}..{int(rows.max())}; parts {sorted(set(pnum[int(part[r_])] for r_ in rows))})")
if not k4: print("band42.py: (K4) NOT MET: no form by the rule; nothing is laid"); sys.exit(0)
nj = struct.unpack("<I", fb[12:16])[0]; J_ = json.loads(fb[20:20 + nj]); mi = [m for m in J_["meshes"] if "mouthInside" in m.get("extras", {})][0]["extras"]["mouthInside"]; NP = len(part); first = NP - int(mi["points"])
R = h["P"] * 1000.0; skrow = np.where(part == h["node"]["extras"]["partNumbers"]["skin"])[0]; dsk, _ = cKDTree(R[skrow]).query(R[rows]); onloop = dsk < 1e-3
hold = np.where(np.isin(T, rows).any(1))[0]; allin = np.isin(T[hold], rows).all(1); band = np.arange(43120, 43157); bh = np.isin(T[band], rows)
print(f"band42.py: whose the rows are, by the file: mesh.extras.mouthInside = {json.dumps(mi)}; the file holds {NP} rows, so the piece's rows are {first}..{NP - 1}; of the 42 rows {int((rows >= first).sum())} are the piece's (rows fit_mouth.py added) and {int((rows < first).sum())} are the head's own")
print(f"   of the 42, {int(onloop.sum())} share their rest place (under 0.001 mm) with a row of the head's skin (the lip loop): {[int(x) for x in rows[onloop]]}; the least distance of the others to a skin row at rest {dsk[~onloop].min() if (~onloop).any() else 0:.2f} mm")
print(f"   triangles that hold one of the 42: {len(hold)} ({', '.join(f'{int((kind[hold] == k).sum())} {KN[k]}' for k in sorted(set(kind[hold])))}); with all three rows among the 42: {int(allin.sum())}. Of the band's 37 triangles 43120..43156: {int(bh.all(1).sum())} have all three rows among the 42, {int((bh.any(1) & ~bh.all(1)).sum())} some, {int((~bh.any(1)).sum())} none; the band's rows not among the 42: {sorted(set(int(x) for x in T[band].ravel() if x not in set(rows.tolist())))}")
PmL, signedL, (aL, nrmL) = measure_of(nL["Pw"], T, kind)
sk = kind <= 1; v0 = nL["Pw"] - E0; F = AIM - E0; F /= np.linalg.norm(F); R_ = np.cross(F, UP); R_ /= np.linalg.norm(R_); U_ = np.cross(R_, F); Z0 = v0 @ F; tt_ = math.tan(math.radians(13.3) / 2)
X = (v0 @ R_ / Z0 / (tt_ * 1280 / 720) + 1) / 2 * 1280 * S; Y = (1 - v0 @ U_ / Z0 / tt_) / 2 * 720 * S; den = (Y[T[:, 1]] - Y[T[:, 2]]) * (X[T[:, 0]] - X[T[:, 2]]) + (X[T[:, 2]] - X[T[:, 1]]) * (Y[T[:, 0]] - Y[T[:, 2]]); use = sk & (np.abs(den) >= 1e-12) & (Z0[T] > 0).all(1)
agree = float((((nrmL * (E0 * 1000.0 - aL)).sum(1) > 0)[use] == (den < 0)[use]).mean()); print(f"band42.py: the side's check at the laugh: {agree * 100:.3f} in 100 (99.9 or more): {'MET' if agree >= 0.999 else 'NOT MET'}")
sd, _, _ = signedL(B40 @ PmL[T[TB]]); k2 = int((sd > 0).sum()) == 157 and f"{sd.max():.2f}" == "1.31"; print(f"band42.py: (K2) the measure's check: triangle {TB} at the laugh with 861 points gives 157 outside, the farthest 1.31 mm ({int((sd > 0).sum())}, {sd.max():.2f} mm): {'MET' if k2 else 'NOT MET'}")
if not (agree >= 0.999 and k2): print("band42.py: a check NOT MET: nothing is forecast; no lay"); sys.exit(0)
# ---- the form at each pose, and the file measures ----
FORM = {}; G5 = {}; G6 = {}
def count_of(signed, Pc, Px, tris):
    out = np.zeros(len(tris), int); far = np.zeros(len(tris))
    for i, t in enumerate(tris):
        s, dm, _ = signed(B8 @ Px[T[t]], 14.0, ref=B8 @ Pc[T[t]]); ou = (s > 0.05) & (dm <= 10.0); out[i] = int(ou.sum()); far[i] = float(s[ou].max()) if ou.any() else 0.0
    return out, far
for pk, pn, pw, extra in POSES:
    n = nL if pk == "laugh" else lay(pk, pw, extra, E0); Pm, signed, _ = measure_of(n["Pw"], T, kind); s, dm, nn = signed(Pm[rows]); farr = dm > FAR_MM; mv = ~farr & (s > -IN_MM); delta = np.zeros((len(rows), 3)); delta[mv] = -(s[mv] + IN_MM)[:, None] * nn[mv]
    Pf = Pm.copy(); Pf[rows[mv]] += delta[mv]; s2, _, _ = signed(Pf[rows[mv]]) if mv.any() else (np.zeros(0), 0, 0); FORM[pk] = Pf / 1000.0; G6[pk] = s2
    print(f"band42.py: {pn}: the 42 rows by the measure (mm, + outside the showing skin): least {s.min():+.2f}, middle {float(np.median(s)):+.2f}, greatest {s.max():+.2f}; outside {int((s > 0).sum())}; under {IN_MM} mm inside {int(((s <= 0) & (s > -IN_MM)).sum())}; {IN_MM} mm inside or more (left) {int((~farr & (s <= -IN_MM)).sum())}: {[int(x) for x in rows[~farr & (s <= -IN_MM)]]}; over {FAR_MM} mm from the skin (left) {int(farr.sum())}: {[int(x) for x in rows[farr]]}")
    print(f"   moved: {int(mv.sum())} rows, by least {np.linalg.norm(delta[mv], axis=1).min() if mv.any() else 0:.2f}, middle {float(np.median(np.linalg.norm(delta[mv], axis=1))) if mv.any() else 0:.2f}, greatest {np.linalg.norm(delta[mv], axis=1).max() if mv.any() else 0:.2f} mm; after the move they lie {s2.min() if len(s2) else 0:+.2f} to {s2.max() if len(s2) else 0:+.2f} mm by the measure", flush=True)
    TM = np.where(np.isin(T, rows[mv]).any(1))[0]; NBR = np.setdiff1d(np.where(np.isin(T, np.unique(T[TM])).any(1))[0], TM); lo = int((kind[TM] <= 1).sum()) + int((kind[NBR] <= 1).sum()); TM = TM[kind[TM] > 1]; NBR = NBR[kind[NBR] > 1]
    cb, fbm = count_of(signed, Pm, Pm, np.concatenate([TM, NBR])); ca, fa = count_of(signed, Pm, Pf, np.concatenate([TM, NBR])); al = np.concatenate([TM, NBR]); worse = [(int(al[i]), int(cb[i]), int(ca[i])) for i in range(len(al)) if ca[i] > cb[i]]
    G5[pk] = dict(worse=worse, before=int(cb.sum()), after=int(ca.sum()), tb=int((cb > 0).sum()), ta=int((ca > 0).sum()), fb=float(fbm.max() if len(fbm) else 0), fa=float(fa.max() if len(fa) else 0), chk={int(t): int(cb[list(al).index(t)]) for t in (43155, 43156) if t in al})
    print(f"   by pre104.py's count (over 0.05 mm, within 10 mm; 45 points a triangle): {len(TM)} triangles hold a moved row and {len(NBR)} are their neighbours ({lo} triangles of skin left out): points outside on VT102f {int(cb.sum())} on {int((cb > 0).sum())} triangles, the farthest {G5[pk]['fb']:.2f} mm; on the form {int(ca.sum())} on {int((ca > 0).sum())} triangles, the farthest {G5[pk]['fa']:.2f} mm; triangles that read more on the form: {len(worse)}" + (f": {worse[:12]} (triangle, VT102f, the form)" if worse else "") + (f"; the count's check at the laugh, 43155 and 43156 on VT102f (pre104.out: 16, 8): {G5[pk]['chk']}" if pk == "laugh" else ""), flush=True)
    if pk == "laugh": s861 = signed(B40 @ Pf[T[TB]])[0]; ln1 = (int((s861 > 0).sum()), float(max(s861.max(), 0)))
# ---- the lays ----
res = {}; keep = {}; cost = {}
for pk, pn, pw, extra in POSES:
    for e, eye in EYES:
        n = lay(pk, pw, extra, eye); exec(DOFF, n)
        def read(dr):
            K, tid, zf, zs, zb = dr(13.3, S, BOX); tq = np.where(tid >= 0, tid, 0); piece = (tid >= 0) & n["insideT"][tq]; thr = piece & (zs < 1e8) & (zs - zf <= 0.015); pb = piece & ~thr & (zb < zf)
            pc = px(piece); ys, xs = np.where(pc); cut = bool(len(ys)) and (xs.min() == 0 or xs.max() == W - 1 or ys.min() == 0 or ys.max() == H - 1); tt = {}
            ids, cn = np.unique(tid[thr], return_counts=True)
            for q, c_ in zip(ids, cn): tt[int(q)] = int(c_)
            return dict(K=K, zf=zf, thrm=thr, thr=int(px(thr).sum()), thrc=int(thr.sum()), tt=tt, pb=int(px(pb).sum()), cut=cut, box=pbox(px(thr)))
        qc = read(n["draw"]); qco = read(n["draw_off"]); n["v"] = FORM[pk] - n["eye"]; n["Z"] = n["v"] @ n["f"]; qf = read(n["draw"]); qfo = read(n["draw_off"]); res[(pk, e)] = (qc, qco, qf, qfo)
        df = qc["K"] != qf["K"]; by = {KN[k] if k >= 0 else "nothing": int(px(df & (qc["K"] == k)).sum()) for k in range(-1, 8)}; skn = px(df & (qc["K"] >= 0) & (qc["K"] <= 1)); both6 = (qc["K"] == 6) & (qf["K"] == 6) & (np.abs(qc["zf"] - qf["zf"]) > 0.0005)
        cost[(pk, e)] = dict(all=int(px(df).sum()), skin=int(skn.sum()), skinbox=pbox(skn), allbox=pbox(px(df)), by={k: v for k, v in by.items() if v}, lin=int(px(both6).sum()))
        top = lambda q: (" (" + ", ".join(f"{t} {c_}" for t, c_ in sorted(q["tt"].items(), key=lambda x: -x[1])[:8]) + f"{' ...' if len(q['tt']) > 8 else ''}; {len(q['tt'])} triangles; {q['box']})") if q["tt"] else ""
        print(f"   {pn}, {e}: ONE SIDE: VT102f THROUGH {qc['thr']} px, PAST BACK {qc['pb']} | the form THROUGH {qf['thr']} px, {qf['thrc']} cells{top(qf)}, PAST BACK {qf['pb']} || BOTH SIDES: VT102f THROUGH {qco['thr']} px, PAST BACK {qco['pb']} | the form THROUGH {qfo['thr']} px, {qfo['thrc']} cells{top(qfo)}, PAST BACK {qfo['pb']} || one side, px whose part differs from VT102f: {cost[(pk, e)]['all']} ({cost[(pk, e)]['allbox']}), by what VT102f shows: {cost[(pk, e)]['by']}; where VT102f shows skin {cost[(pk, e)]['skin']} ({cost[(pk, e)]['skinbox']}); lining on both, depth differing over 0.5 mm: {cost[(pk, e)]['lin']} px" + ("; CUT BY THE BOX" if any(q["cut"] for q in (qc, qco, qf, qfo)) else ""), flush=True)
        if pk == "laugh" and e == "E0":
            for nm, q in (("c_on", qc), ("c_off", qco), ("f_on", qf), ("f_off", qfo)): keep[nm + "_K"] = q["K"].astype(np.int8); keep[nm + "_thr"] = np.packbits(q["thrm"])
        for q_ in (qc, qco, qf, qfo):
            for k_ in ("K", "zf", "thrm"): q_.pop(k_)
np.savez_compressed("/dev/shm/mi/b5828/band42.npz", **keep)
en = [e for e, _ in EYES]; g = lambda pk, e, i: res[(pk, e)][i]; q = g("laugh", "E0+L20", 0); PK = ("wide", "laugh")
k0 = all(g(pk, "E0", 0)[k] == 0 for pk in PK for k in ("thr", "pb")) and q["thr"] == 31 and q["thrc"] == 138 and list(q["tt"]) == [TB]
cutl = [(pk, e, i) for pk in PK for e in en for i in range(4) if g(pk, e, i)["cut"]]; k5 = g("wide", "E0", 1)["thr"] == 950 and g("laugh", "E0", 1)["thr"] == 13241
print(f"band42.py: (K0) VT102f one side: from E0 at both poses THROUGH 0, PAST BACK 0; from 0.20 m left of E0 at the laugh 31 px, 138 cells, all on {TB}: {'MET' if k0 else 'NOT MET'} ({q['thr']} px, {q['thrc']} cells, {list(q['tt'])})")
print(f"band42.py: (K1) no read of the 96 cut by the box: {'MET' if not cutl else 'NOT MET'}; cut: {cutl}")
print(f"band42.py: (K5) VT102f both sides from E0: 950 px at the widest speech, 13,241 px at the laugh: {'MET' if k5 else 'NOT MET'} ({g('wide', 'E0', 1)['thr']}, {g('laugh', 'E0', 1)['thr']})")
if not (k0 and not cutl and k5): print("band42.py: a check NOT MET: nothing is forecast; the tool is not mended and run again"); sys.exit(0)
for pk, pn, _, _ in POSES:
    print(f"band42.py: {pn}: THROUGH px ONE SIDE, the form (VT102f): " + ", ".join(f"{e} {g(pk, e, 2)['thr']} ({g(pk, e, 0)['thr']})" for e in en))
    print(f"band42.py: {pn}: THROUGH px BOTH SIDES, the form (VT102f): " + ", ".join(f"{e} {g(pk, e, 3)['thr']} ({g(pk, e, 1)['thr']})" for e in en))
    print(f"band42.py: {pn}: PAST BACK px, one side the form (VT102f); both sides the form (VT102f): " + ", ".join(f"{e} {g(pk, e, 2)['pb']} ({g(pk, e, 0)['pb']}); {g(pk, e, 3)['pb']} ({g(pk, e, 1)['pb']})" for e in en))
    print(f"band42.py: {pn}: one side, px whose part differs from VT102f, all (where VT102f shows skin): " + ", ".join(f"{e} {cost[(pk, e)]['all']} ({cost[(pk, e)]['skin']})" for e in en))
g1 = [(pk, e, g(pk, e, 2)["thr"]) for pk in PK for e in en if g(pk, e, 2)["thr"]]; g2 = [(pk, e, g(pk, e, 3)["thr"]) for pk in PK for e in en if g(pk, e, 3)["thr"]]
print(f"band42.py: (G1) one side, THROUGH 0 px from each of the twelve eyes at both poses: {'MET' if not g1 else 'NOT MET'}; reads over 0: {len(g1)} of 24, their sum {sum(x[2] for x in g1)} px: {g1}")
print(f"band42.py: (G2) both sides, THROUGH 0 px from each of the twelve eyes at both poses: {'MET' if not g2 else 'NOT MET'}; reads over 0: {len(g2)} of 24, their sum {sum(x[2] for x in g2)} px (VT102f's sum {sum(g(pk, e, 1)['thr'] for pk in PK for e in en)} px): {g2}")
g3 = [(pk, e, "one side" if i == 2 else "both sides", g(pk, e, i - 2)["pb"], g(pk, e, i)["pb"]) for pk in PK for e in en for i in (2, 3) if g(pk, e, i)["pb"] > g(pk, e, i - 2)["pb"]]; print(f"band42.py: (G3) PAST BACK no more than on VT102f, 48 pairs: {'MET' if not g3 else 'NOT MET'}; pairs where the form reads more (VT102f, the form): {g3}")
g4 = [(pk, e, cost[(pk, e)]["all"], cost[(pk, e)]["skin"]) for pk in PK for e in ("E0", "C")]; print(f"band42.py: (G4) the cost where it shows, one side, from E0 and C at both poses: 0 px differing where VT102f shows skin, and 0 px differing in the box: {'MET' if not any(x[2] or x[3] for x in g4) else 'NOT MET'}: " + "; ".join(f"{pk} {e}: {a_} px in the box ({cost[(pk, e)]['allbox']}), of them {b_} where VT102f shows skin ({cost[(pk, e)]['skinbox']}), by what VT102f shows {cost[(pk, e)]['by']}; lining on both with depth differing {cost[(pk, e)]['lin']} px" for pk, e, a_, b_ in g4))
g5 = not any(G5[pk]["worse"] for pk in PK); print(f"band42.py: (G5) no triangle that holds a moved row and no neighbour reads more points outside than on VT102f, both poses: {'MET' if g5 else 'NOT MET'}: " + "; ".join(f"{pk}: {len(G5[pk]['worse'])} triangles read more; in all {G5[pk]['before']} points on {G5[pk]['tb']} triangles -> {G5[pk]['after']} on {G5[pk]['ta']}" for pk in PK) + f"; the count's check {G5['laugh']['chk']} against pre104.out's 16 and 8: {'holds' if G5['laugh']['chk'] == {43155: 16, 43156: 8} else 'DOES NOT HOLD: (G5) is not claimed'}")
g6 = all(len(G6[pk]) == 0 or (G6[pk].min() >= -2.1 and G6[pk].max() <= -1.9) for pk in PK); print(f"band42.py: (G6) each moved row lies 1.9 to 2.1 mm inside after its move: {'MET' if g6 else 'NOT MET'}: " + "; ".join(f"{pk} {G6[pk].min() if len(G6[pk]) else 0:+.2f} to {G6[pk].max() if len(G6[pk]) else 0:+.2f} mm, outside the span {int(((G6[pk] < -2.1) | (G6[pk] > -1.9)).sum())} rows" for pk in PK))
print(f"band42.py: (LN1), printed, not a bar: triangle {TB} on the form at the laugh: {ln1[0]} of 861 points outside the showing skin, the farthest {ln1[1]:.2f} mm (VT102f 157, 1.31 mm)")
print("band42.py: a forecast alone: nothing built, no file changed, no file of the form; the form is two posed surfaces in memory")
