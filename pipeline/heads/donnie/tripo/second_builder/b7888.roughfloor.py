# B7888 4: the READ of the ONE rough bounce start GRANTED (still SRN: rough, at rest, the page's own head, the lamp's bounce at 0). b7869.sums.py's rough
# sum with the gate's floor no longer fitted: on each px the bounce = SR less SRN (the knee undone); the floor = the bounce READ, and the bounce READ times
# (1 + FILL), where FILL is the fill over the bounce CARRIED from film (0.1812, 0.1818, 0.1817 on the three boxes, B7876_6_1_1; both are hemisphere lights):
# the fill is NOT read in rough. Rows: the plain paint; the knee; the two floors; floor 0.14 (the FIT, a check); the felt as read; as DRAWN.
# Pushed BEFORE the start. No test, no line typed, nothing painted, no setting chosen; writes only its json.
# usage: as b7869.sums.py's with TWINN=<SRN's still> and FILL=0.1816.
import os, sys, math
here = os.path.dirname(os.path.abspath(__file__)); b7 = open(os.path.join(here, "b7827.why.py")).read().split("\n")
k0 = next(i for i, l in enumerate(b7) if l.startswith("import os, sys, math")); k1 = next(i for i, l in enumerate(b7) if l.startswith("for name, spec in ((k[5:]"))
exec("\n".join(b7[k0 + 1:k1]))
import json as _json
out = {"what": "B7888 4: rough, at rest: the bounce read (SR less SRN); the measure's four with the gate's floor = the bounce read, and = the bounce read with the fill carried from film; beside the fit, the felt as read and the drawn"}
pa_ = arg["CELL.roughRest"].split("|")[0]; ride_, mp_, info_ = carry(pa_); spm = mp_["sp"] > 0.5; nr_ = ~(mp_["rep"] > 0.5)
St, Sd, S0, SD0, SN = rd(pa_), rd(arg["DRAWN.roughRest"]), rd(arg["TWIN0"]), rd(arg["DRAWN0"]), rd(arg["TWINN"]); pt, pd_, p0, pd0, pN = (backl(lin(S)) for S in (St, Sd, S0, SD0, SN)); FILL = float(arg["FILL"])
La, Ln, n8, Ht, Wt = PIC["rough"]; kd, cu = KD["rough"]
gs = lambda L: (lambda q: q * q * (3 - 2 * q))(np.clip((0.24 - L) / (0.24 - 0.015), 0, 1)); lev = lambda p: encf(fwd(p))
def ks(a, b, v):
    t_ = np.clip((v - a) / (b - a), 0, 1); return t_ * t_ * (3 - 2 * t_)
MK = (1 - ks(0.048, 0.064, np.abs(mp_["x"]))) * ks(-0.155, -0.136, mp_["y"]) * (1 - ks(-0.074, -0.064, mp_["y"])); K0, KS = 0.550, 2.200
def press(P, m):
    o = np.maximum(P - K0, 0); new = K0 + o / (1 + o * KS); return np.where((P > K0) & (m > 1e-4), (1 - m) + m * new / np.maximum(P, 1e-9), 1.0)
def unpress(q, m):
    lo = q.copy(); hi = np.maximum(q, K0) + 50.0
    for _ in range(70):
        mid = (lo + hi) / 2; under = mid * press(mid, m) < q; lo = np.where(under, mid, lo); hi = np.where(under, hi, mid)
    return (lo + hi) / 2
RB, RF, RC = "the knee and the gate, floor = the BOUNCE READ in rough, px by px", "the knee and the gate, floor = the bounce READ times (1 + the fill CARRIED from film)", "the knee and the gate, floor 0.14 (the FIT, CHECK)"
ROWS = ["the plain paint laid", "the knee alone", RB, RF, RC, "the knee and the felt's light AS READ", "as DRAWN", "the twin (CHECK)"]; md4 = lambda v, TH: r4([np.median(v)] + [np.median(v[k_]) for _, k_ in TH])
V = {k: [] for k in ROWS}; npx = []
for bn, m in (("cheek", spm & inbox(mp_["x"], mp_["y"], BB)), ("jaw", spm & inbox(mp_["x"], mp_["y"], CB) & nr_), ("under", spm & inbox(mp_["x"], mp_["y"], TB) & nr_)):
    ok = m & (St.max(2) < 254.5) & (Sd.max(2) < 254.5) & (S0.max(2) < 254.5) & (SD0.max(2) < 254.5) & (SN.max(2) < 254.5); d, j = kd.query(np.stack([mp_["x"][ok], mp_["y"][ok], mp_["z"][ok]], 1))
    ty = np.clip((cu[j, 1] * Ht).astype(int), 0, Ht - 1); tx = np.clip((cu[j, 0] * Wt).astype(int), 0, Wt - 1); f = Ln[ty, tx] / np.maximum(La[ty, tx], 1e-6)
    t, tD, t0, tD0, sD, sT, mk = pt[ok], pd_[ok], p0[ok], pd0[ok], Sd[ok].astype(np.float64), St[ok].astype(np.float64), MK[ok]
    def un(p):
        q = p.max(1); P = unpress(q, mk); return p * (P / np.maximum(q, 1e-9))[:, None]
    tu, t0u, tDu, tD0u = un(t), un(t0), un(tD), un(tD0); Ft = tu - t0u; base0 = f * t0u; Yb = t0u @ W; fY = (base0 @ W) / np.maximum(Yb, 1e-9)
    pk = lambda pre: pre * press(pre.max(1), mk)[:, None]
    V["the plain paint laid"].append(lev(f * t)); V["the knee alone"].append(lev(pk(f * tu)))
    yN = (tu - un(pN[ok])) @ W; q_ = np.quantile(Yb, [1 / 3, 2 / 3]); TH = (("darkest", Yb <= q_[0]), ("middle", (Yb > q_[0]) & (Yb <= q_[1])), ("lightest", Yb > q_[1])); PL = lev(f * t); bx = {}
    for rk, c in ((RB, yN), (RF, yN * (1 + FILL)), (RC, 0.14)):
        L = np.clip(Yb - c, 0, None); s0, s1 = gs(L), gs(L * fY); well = s0 >= 0.05
        op = np.median((Ft[well] / s0[well, None]) / np.maximum(t0u[well], 1e-9), 0) if well.sum() >= 10 else np.full(3, np.nan)
        fe = np.where(well[:, None], Ft * (s1 / np.maximum(s0, 1e-9))[:, None], Ft + t0u * op * (s1 - s0)[:, None]); v_ = lev(pk(base0 + f * fe)); V[rk].append(v_); bx[rk] = round(lum(v_.mean(0)) / lum(PL.mean(0)), 4)
    V["the knee and the felt's light AS READ"].append(lev(pk(base0 + (tDu - tD0u)))); V["as DRAWN"].append(sD); V["the twin (CHECK)"].append(sT); npx.append([int(m.sum()), int(ok.sum())]); bx["as DRAWN"] = round(lum(sD.mean(0)) / lum(PL.mean(0)), 4)
    out[bn] = {"the BOUNCE (SR less SRN), lightness, the knee undone: median of the box; of its thirds (darkest, middle, lightest by the light with the felt at 0)": md4(yN, TH), "the light with the felt at 0: the same": md4(Yb, TH), "px where the bounce reads under 0": int((yN < 0).sum()), "over the plain paint laid, lightness in LEVELS": bx}
    for k_, v_ in out[bn].items(): print(bn, "|", k_, "|", _json.dumps(v_))
out["px in the box; read: cheek, jaw, under"] = npx; print("px", npx)
M = {k: np.array(four(*[kept(v) for v in V[k]])) for k in ROWS}
for k in ROWS:
    out[k] = {"THE MEASURE: one, two, three lightness, three red over green": r4(M[k]), "less as DRAWN": r4(M[k] - M["as DRAWN"]), "the largest miss of the four": round(float(np.abs(M[k] - M["as DRAWN"]).max()), 4)}
    print(k, "|", _json.dumps(out[k]))
_json.dump(out, open(sys.argv[2], "w"), indent=1)
