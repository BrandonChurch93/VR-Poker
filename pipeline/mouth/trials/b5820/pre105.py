#!/usr/bin/env python3
"""pre105.py (b5820/WORDS_t105.md and BARS_t105.md at 04d89922): the pre-read of the third form. On the carried VT102f 20dd89b6, by files: the added
row M by the words' rule (a), (b); then the form laid IN MEMORY (no file written): the two long triangles 43155, 43156 cut in two at M, from the twelve
eyes at both poses, rule on (one side) and rule off (both sides), beside VT102f rule on; each half's angle to each eye; the points outside the showing
skin (45 a triangle) on the halves and on every neighbour. No build, no draw, no file changed; ONE run. Writes /dev/shm/mi/b5820/pre105.json, pre105.npz."""
import sys, json, math, hashlib, numpy as np
from scipy.spatial import cKDTree
VH = "/dev/shm/mi/vh2"; LIT = "/dev/shm/mi/lit"; GLB = "/dev/shm/mi/vt102/VT102f/vince-head.film.glb"; S = 4; BOX = (300, 130, 980, 719); H, W = BOX[3] - BOX[1] + 1, BOX[2] - BOX[0] + 1; PIC = (741, 400, 823, 484)
RA, RB, TA, TB, SHAPE, IN_MM = 24253, 24484, 43155, 43156, "mouthSmileLeft", 2.0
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
print("pre105.py: the nearest-point sum gave the made-up numbers' own answers")
sha = hashlib.sha256(open(GLB, "rb").read()).hexdigest(); assert sha.startswith("20dd89b6b85da7e3"), "not VT102f"; print(f"pre105.py: VT102f {sha[:16]}")
def grid(G): return np.array([(i, jj, G - i - jj) for i in range(G + 1) for jj in range(G + 1 - i)], float) / G
B8 = grid(8); B40 = grid(40); assert len(B8) == 45 and len(B40) == 861
def lay(pk, pw, extra, eye):
    n = {"EYE_": eye}; sys.argv = ["bar4s.py", "x", GLB, f"{VH}/page_weights.{pw}.film.placed.json", f"{LIT}/shares_cull/{pk}.film.fitted.npz"] + extra; exec(ON, n); return n
def measure_of(n):
    """pre104.py's measure at this pose: (points in world mm) -> signed mm outside the showing skin, and that skin's upright at the nearest point."""
    Pm = n["Pw"] * 1000.0; T, kind = n["T"], n["kind"]; a, b, c = Pm[T[:, 0]], Pm[T[:, 1]], Pm[T[:, 2]]; nrm = np.cross(b - a, c - a); ctr = (a + b + c) / 3
    use = (kind <= 1) & (np.linalg.norm(nrm, axis=1) > 1e-9); front = (nrm * (E0 * 1000.0 - a)).sum(1) > 0
    v0 = n["Pw"] - E0; F = AIM - E0; F /= np.linalg.norm(F); R_ = np.cross(F, UP); R_ /= np.linalg.norm(R_); U_ = np.cross(R_, F); Z0 = v0 @ F; tt = math.tan(math.radians(13.3) / 2)
    X = (v0 @ R_ / Z0 / (tt * 1280 / 720) + 1) / 2 * 1280 * S; Y = (1 - v0 @ U_ / Z0 / tt) / 2 * 720 * S; ta, tb, tc = T[:, 0], T[:, 1], T[:, 2]; den = (Y[tb] - Y[tc]) * (X[ta] - X[tc]) + (X[tc] - X[tb]) * (Y[ta] - Y[tc]); use &= (np.abs(den) >= 1e-12) & (Z0[T] > 0).all(1)
    agree = float((front[use] == (den < 0)[use]).mean()); nout = nrm / np.maximum(np.linalg.norm(nrm, axis=1), 1e-12)[:, None]
    def signed(pts):
        cd = np.where(kind == 0)[0]; d, _ = cKDTree(pts).query(ctr[cd], distance_upper_bound=60.0); idx = cd[np.isfinite(d)]; Dm, J, Q = nearest(pts, a[idx], b[idx], c[idx]); return Dm * np.sign(((pts - Q) * nout[idx[J]]).sum(1)), nout[idx[J]]
    return Pm, agree, signed
def px(m): return m.reshape(H, S, W, S).any(axis=(1, 3))
# ---- the rule, at the laugh's peak ----
nL = lay("laugh", "laugh", ["asthestill"], E0); T = nL["T"]; kind = nL["kind"]; KN = nL["KN"]; PmL, agree, signedL = measure_of(nL); nT = len(T); M = len(nL["Pw"])
print(f"pre105.py: the side's check at the laugh (the upright by the rows' turn, +1, agrees with the lay's rule): {agree * 100:.3f} in 100 (99.9 or more): {'MET' if agree >= 0.999 else 'NOT MET'}")
if agree < 0.999: print("pre105.py: the side's check NOT MET: nothing is chosen; no build"); sys.exit(0)
hold = [int(t) for t in np.where((T == RA).any(1) & (T == RB).any(1))[0]]; k3 = hold == [TA, TB] and [int(q) for q in T[TA]] == [RB, RA, 24252] and [int(q) for q in T[TB]] == [RB, 24483, RA]
print(f"pre105.py: (K3) the side {RA}-{RB} is held by two triangles, {TA} (rows 24484, 24253, 24252) and {TB} (rows 24484, 24483, 24253): {'MET' if k3 else 'NOT MET'} ({hold})")
sd, _ = signedL(B40 @ PmL[T[TB]]); k2 = int((sd > 0).sum()) == 157 and f"{sd.max():.2f}" == "1.31"; print(f"pre105.py: (K2) the measure's check: triangle {TB} at the laugh with 861 points gives 157 outside, the farthest 1.31 mm ({int((sd > 0).sum())}, {sd.max():.2f} mm): {'MET' if k2 else 'NOT MET'}")
if not (k3 and k2): print("pre105.py: a check NOT MET: nothing is chosen; no build"); sys.exit(0)
part = nL["h"]["part"]; pnum = {v: k for k, v in nL["h"]["node"]["extras"]["partNumbers"].items()}; print(f"pre105.py: the two rows' parts: {RA} {pnum[int(part[RA])]}, {RB} {pnum[int(part[RB])]}; the two triangles: {KN[kind[TA]]}, {KN[kind[TB]]}")
if int(part[RA]) != int(part[RB]): print("pre105.py: the two rows' parts differ: no form by the rule; no build"); sys.exit(0)
s41 = np.arange(41) / 40.0; side = (1 - s41)[:, None] * PmL[RA] + s41[:, None] * PmL[RB]; sds, nns = signedL(side); im = int(sds.argmax())
print(f"pre105.py: (a) the side at the laugh, 41 points from row {RA} (share 0) to row {RB} (share 1), mm outside the showing skin (+ outside): " + " ".join(f"{x:+.2f}" for x in sds))
print(f"   points outside: {int((sds > 0).sum())} of 41; the farthest {sds[im]:+.2f} mm at share {s41[im]:.3f}, {s41[im] * np.linalg.norm(PmL[RB] - PmL[RA]):.1f} mm from row {RA} along the {np.linalg.norm(PmL[RB] - PmL[RA]):.1f} mm side")
if sds[im] <= 0 or im in (0, 40): print("pre105.py: no point of the side stands outside, or the farthest is a row's own place: no form by the rule; no build"); sys.exit(0)
t = float(s41[im]); amt = float(sds[im]) + IN_MM; delta = -amt * nns[im]; wl = float(nL["w"].get(SHAPE, 0)); Mw = np.array(nL["d"]["world"], float).reshape(4, 4).T; dfile = np.linalg.solve(Mw[:3, :3], delta)
print(f"pre105.py: (b) M at the laugh moves {amt:.3f} mm ({sds[im]:.3f} outside and {IN_MM} more) along room way [" + ", ".join(f"{-x:+.4f}" for x in nns[im]) + "]; in the file's own axes [" + ", ".join(f"{x:+.3f}" for x in dfile) + f"] mm; {SHAPE}'s weight at the laugh {wl:g}")
if wl <= 0: print("pre105.py: the shape has no weight at the laugh: no form by the rule; no build"); sys.exit(0)
chk, _ = signedL((side[im] + delta)[None]); print(f"   M's place at the laugh by the measure: {chk[0]:+.2f} mm (minus = inside the showing skin)")
json.dump(dict(base=GLB, baseSha256=sha, rowA=RA, rowB=RB, share=t, shape=SHAPE, weightAtTheLaugh=wl, moveRoomMm=[float(x) for x in delta], moveFileMm=[float(x) for x in dfile], amountMm=amt, cut={str(TA): [[RB, "M", 24252], ["M", RA, 24252]], str(TB): [[RB, 24483, "M"], ["M", 24483, RA]]}), open("/dev/shm/mi/b5820/pre105.json", "w"), indent=1)
T2 = np.vstack([T, [[M, RA, 24252], [M, 24483, RA]]]).astype(T.dtype); T2[TA] = [RB, M, 24252]; T2[TB] = [RB, 24483, M]; HALF = [TA, nT, TB, nT + 1]; HN = {TA: f"{TA}a (24484, M, 24252)", nT: f"{TA}b (M, 24253, 24252)", TB: f"{TB}a (24484, 24483, M)", nT + 1: f"{TB}b (M, 24483, 24253)"}
NB = [int(x) for x in np.where(np.isin(T, [RB, RA, 24252, 24483]).any(1))[0] if int(x) not in (TA, TB)]; print(f"pre105.py: the halves: " + "; ".join(HN[h] for h in HALF) + f". Neighbours (each triangle that holds a row of a half, the halves left out): {len(NB)}: " + ", ".join(f"{x} ({KN[kind[x]]})" for x in NB))
# ---- the lays ----
res = {}; keep = {}; ang = {}; outp = {}
for pk, pn, pw, extra in POSES:
    for e, eye in EYES:
        n = lay(pk, pw, extra, eye); wr = float(n["w"].get(SHAPE, 0)) / wl; Pw = n["Pw"]
        def read(dr):
            K, tid, zf, zs, zb = dr(13.3, S, BOX); tq = np.where(tid >= 0, tid, 0); piece = (tid >= 0) & n["insideT"][tq]; thr = piece & (zs < 1e8) & (zs - zf <= 0.015); pb = piece & ~thr & (zb < zf)
            pc = px(piece); ys, xs = np.where(pc); cut = bool(len(ys)) and (xs.min() == 0 or xs.max() == W - 1 or ys.min() == 0 or ys.max() == H - 1); tt = {}
            for q in tid[thr]: tt[int(q)] = tt.get(int(q), 0) + 1
            return dict(K=K, thrm=thr, thr=int(px(thr).sum()), thrc=int(thr.sum()), tt=tt, pb=int(px(pb).sum()), pbt=sorted(set(int(q) for q in tid[pb])), cut=cut)
        qc = read(n["draw"])
        Mp = (1 - t) * Pw[RA] + t * Pw[RB] + wr * delta / 1000.0; Pw2 = np.vstack([Pw, Mp[None]]); n["T"] = T2; n["skinT"] = np.concatenate([n["skinT"], n["skinT"][[TA, TB]]]); n["kind"] = np.concatenate([n["kind"], n["kind"][[TA, TB]]]); n["insideT"] = np.concatenate([n["insideT"], n["insideT"][[TA, TB]]]); n["v"] = Pw2 - n["eye"]; n["Z"] = n["v"] @ n["f"]
        qf = read(n["draw"]); exec(DOFF, n); qo = read(n["draw_off"]); df = int(px(qc["K"] != qf["K"]).sum()); res[(pk, e)] = (qc, qf, qo, df)
        a_, b_, c_ = Pw2[T2[HALF, 0]], Pw2[T2[HALF, 1]], Pw2[T2[HALF, 2]]; nr = np.cross(b_ - a_, c_ - a_); nr /= np.linalg.norm(nr, axis=1)[:, None]; to = eye - (a_ + b_ + c_) / 3; ang[(pk, e)] = [math.degrees(math.acos(float(np.clip(nr[i] @ to[i] / np.linalg.norm(to[i]), -1, 1)))) for i in range(4)]
        f_ = lambda q: f"THROUGH {q['thr']} px, {q['thrc']} cells" + (f" {dict(sorted(q['tt'].items()))}" if q["tt"] and len(q["tt"]) <= 6 else "") + f", PAST BACK {q['pb']} px" + (" CUT BY THE BOX" if q["cut"] else "")
        print(f"   {pn}, {e} (M moved {wr * amt:.3f} mm): VT102f: {f_(qc)} | the form, one side: {f_(qf)}; px whose part differs from VT102f {df} | the form, both sides: THROUGH {qo['thr']} px, cells on the halves " + ", ".join(f"{HN[h].split(' ')[0]} {qo['tt'].get(h, 0)}" for h in HALF) + " | angles of the halves to the eye " + ", ".join(f"{HN[h].split(' ')[0]} {ang[(pk, e)][i]:.1f}" for i, h in enumerate(HALF)), flush=True)
        if pk == "laugh" and e in ("E0+L20", "C+L20"):
            sl = (slice((PIC[1] - BOX[1]) * S, (PIC[3] + 1 - BOX[1]) * S), slice((PIC[0] - BOX[0]) * S, (PIC[2] + 1 - BOX[0]) * S))
            for nm, q in (("VT102f", qc), ("form", qf)): keep[f"{e}_{nm}_K"] = q["K"][sl].copy(); keep[f"{e}_{nm}_thr"] = q["thrm"][sl].copy()
        if e == "E0":
            Pm, _, signed = measure_of(dict(Pw=Pw, T=T, kind=kind)); Pm2 = Pw2 * 1000.0; cnt = lambda rows: (lambda s: (int((s > 0).sum()), float(max(s.max(), 0))))(signed(B8 @ Pm2[rows])[0])
            outp[pk] = dict(par={x: cnt(T[x]) for x in (TA, TB)}, half={h: cnt(T2[h]) for h in HALF}, nb={x: cnt(T[x]) for x in NB})
            if pk == "laugh": s861 = signed(B40 @ Pm2[T2[TB]])[0]; ln1 = (int((s861 > 0).sum()), float(max(s861.max(), 0)))
np.savez_compressed("/dev/shm/mi/b5820/pre105.npz", **keep)
en = [e for e, _ in EYES]; g = lambda pk, e, i: res[(pk, e)][i]; q = g("laugh", "E0+L20", 0)
k0 = all(g(pk, "E0", 0)[k] == 0 for pk in ("wide", "laugh") for k in ("thr", "pb")) and q["thr"] == 31 and q["thrc"] == 138 and list(q["tt"]) == [TB]
cutl = [(pk, e, i) for pk, _, _, _ in POSES for e in en for i in (0, 1, 2) if g(pk, e, i)["cut"]]
print(f"pre105.py: (K0) VT102f from E0 at both poses THROUGH 0, PAST BACK 0; from 0.20 m left of E0 at the laugh 31 px, 138 cells, all on {TB}: {'MET' if k0 else 'NOT MET'} ({q['thr']} px, {q['thrc']} cells, {list(q['tt'])})")
print(f"pre105.py: (K1) no read cut by the box: {'MET' if not cutl else 'NOT MET'}; cut: {cutl}")
if not (k0 and not cutl): print("pre105.py: a check NOT MET: nothing is forecast; the tool is not mended and run again; no build"); sys.exit(0)
for pk, pn, _, _ in POSES:
    print(f"pre105.py: {pn}: THROUGH px, the form one side (VT102f): " + ", ".join(f"{e} {g(pk, e, 1)['thr']} ({g(pk, e, 0)['thr']})" for e in en))
    o = outp[pk]; print(f"pre105.py: {pn}: points outside the showing skin, 45 a triangle (count, farthest mm): VT102f {TA} {o['par'][TA][0]}, {o['par'][TA][1]:.2f}; {TB} {o['par'][TB][0]}, {o['par'][TB][1]:.2f} | the form's halves: " + "; ".join(f"{HN[h].split(' ')[0]} {o['half'][h][0]}, {o['half'][h][1]:.2f}" for h in HALF) + f" | the {len(NB)} neighbours (the same rows at the same places on VT102f and on the form, counted once): {sum(v[0] for v in o['nb'].values())} points in all, on " + (", ".join(f"{x} {v[0]}" for x, v in o["nb"].items() if v[0]) or "none"))
p0 = [(pk, e, g(pk, e, 1)["thr"], g(pk, e, 1)["tt"]) for pk in ("wide", "laugh") for e in en if g(pk, e, 1)["thr"]]; tot = sum(x[2] for x in p0)
print(f"pre105.py: (P0) the form laid in memory forecasts THROUGH 0 px from each of the twelve eyes at both poses: {'MET' if not p0 else 'NOT MET'}; reads over 0: {len(p0)} of 24, their sum {tot} px: {[(a, b, c, dict(sorted(d.items()))) for a, b, c, d in p0]}")
b1 = [g("laugh", e, 1)["thr"] for e in ("E0+L20", "C+L20")]; print(f"pre105.py: forecast of (B1): {b1[0]} px, {b1[1]} px from the two left eyes at the laugh (VT102f 31, 32): {'MET' if b1 == [0, 0] else 'NOT MET'}")
b3 = [(pk, e, g(pk, e, 0)["pb"], g(pk, e, 1)["pb"]) for pk in ("wide", "laugh") for e in en if g(pk, e, 1)["pb"] > g(pk, e, 0)["pb"]]; print(f"pre105.py: forecast of (B3) PAST BACK no more than on VT102f, 24 pairs: {'MET' if not b3 else 'NOT MET'}; pairs where the form reads more: {b3}")
b4 = [res[(pk, e)][3] for pk in ("wide", "laugh") for e in ("E0", "C")]; print(f"pre105.py: forecast of (B4) 0 px whose part differs from VT102f from E0 and C at both poses: {'MET' if not any(b4) else 'NOT MET'} (wide E0 {b4[0]}, wide C {b4[1]}, laugh E0 {b4[2]}, laugh C {b4[3]}); beside, the other eyes over 0: " + (", ".join(f"{pk} {e} {res[(pk, e)][3]}" for pk in ("wide", "laugh") for e in en if e not in ("E0", "C") and res[(pk, e)][3]) or "none"))
b7 = all(outp[pk]["half"][TA][0] + outp[pk]["half"][nT][0] <= outp[pk]["par"][TA][0] and outp[pk]["half"][TB][0] + outp[pk]["half"][nT + 1][0] <= outp[pk]["par"][TB][0] for pk in ("wide", "laugh"))
print(f"pre105.py: forecast of (B7) the halves of each cut triangle together no more points outside than the triangle on VT102f, both poses; the neighbours unchanged: {'MET' if b7 else 'NOT MET'}: " + "; ".join(f"{pk}: {TA} halves {outp[pk]['half'][TA][0]} + {outp[pk]['half'][nT][0]} against {outp[pk]['par'][TA][0]}, {TB} halves {outp[pk]['half'][TB][0]} + {outp[pk]['half'][nT + 1][0]} against {outp[pk]['par'][TB][0]}" for pk in ("wide", "laugh")))
print(f"pre105.py: (LN1), printed, not a bar: the half that keeps rows 24484, 24483 at the laugh: {ln1[0]} of 861 points outside the showing skin, the farthest {ln1[1]:.2f} mm (VT102f's whole triangle 157, 1.31 mm)")
for pk, pn, _, _ in POSES: print(f"pre105.py: {pn}: the halves drawn on one side (angle under 90), from how many of 12 eyes: " + ", ".join(f"{HN[h].split(' ')[0]} {sum(1 for e in en if ang[(pk, e)][i] < 90)}" for i, h in enumerate(HALF)))
ok = (not p0) and (not b3) and (not any(b4)) and b7
print(f"pre105.py: THE GATE: {'every forecast MET: the ONE scratch build may be made' if ok else 'a forecast NOT MET: NO BUILD'}; nothing built, no file changed; the form exists in memory alone")
