# B7869 4, my own list, its first line: the sums of a setting MADE AGAIN with the knee and the gate in, at rest, in ROUGH, where the felt at 0 is now read
# (stills SR0, MR0 of B7869 3). THE MEASURE's four numbers (one, two, three lightness, three red over green; in levels, dark px out, as b7827.why.py has
# them) by: the plain paint laid; the knee alone; the knee and the gate's line at one floor (0.13, 0.14, 0.15: a FIT); the knee and the felt's light AS READ;
# and as DRAWN. Pushed BEFORE it is run. No start, no test, no line typed, nothing painted, no setting chosen; writes only its json.
# usage: as b7863.felt0.py's with TWIN0 and DRAWN0.
import os, sys, math
here = os.path.dirname(os.path.abspath(__file__)); b7 = open(os.path.join(here, "b7827.why.py")).read().split("\n")
k0 = next(i for i, l in enumerate(b7) if l.startswith("import os, sys, math")); k1 = next(i for i, l in enumerate(b7) if l.startswith("for name, spec in ((k[5:]"))
exec("\n".join(b7[k0 + 1:k1]))
import json as _json
out = {"what": "B7869 4, own list: the measure's four numbers at rest in rough by the plain paint laid, the knee, the knee and the gate (a fitted floor), the knee and the felt as read, and as drawn"}
pa_ = arg["CELL.roughRest"].split("|")[0]; ride_, mp_, info_ = carry(pa_); spm = mp_["sp"] > 0.5; nr_ = ~(mp_["rep"] > 0.5)
St, Sd, S0, SD0 = rd(pa_), rd(arg["DRAWN.roughRest"]), rd(arg["TWIN0"]), rd(arg["DRAWN0"]); pt, pd_, p0, pd0 = (backl(lin(S)) for S in (St, Sd, S0, SD0))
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
FL = (0.13, 0.14, 0.15); ROWS = ["the plain paint laid", "the knee alone"] + ["the knee and the gate, floor %.2f (a FIT)" % c for c in FL] + ["the knee and the felt's light AS READ", "as DRAWN", "the twin (CHECK)"]
V = {k: [] for k in ROWS}; npx = []
for bn, m in (("cheek", spm & inbox(mp_["x"], mp_["y"], BB)), ("jaw", spm & inbox(mp_["x"], mp_["y"], CB) & nr_), ("under", spm & inbox(mp_["x"], mp_["y"], TB) & nr_)):
    ok = m & (St.max(2) < 254.5) & (Sd.max(2) < 254.5) & (S0.max(2) < 254.5) & (SD0.max(2) < 254.5); d, j = kd.query(np.stack([mp_["x"][ok], mp_["y"][ok], mp_["z"][ok]], 1))
    ty = np.clip((cu[j, 1] * Ht).astype(int), 0, Ht - 1); tx = np.clip((cu[j, 0] * Wt).astype(int), 0, Wt - 1); f = Ln[ty, tx] / np.maximum(La[ty, tx], 1e-6)
    t, tD, t0, tD0, sD, sT, mk = pt[ok], pd_[ok], p0[ok], pd0[ok], Sd[ok].astype(np.float64), St[ok].astype(np.float64), MK[ok]
    def un(p):
        q = p.max(1); P = unpress(q, mk); return p * (P / np.maximum(q, 1e-9))[:, None]
    tu, t0u, tDu, tD0u = un(t), un(t0), un(tD), un(tD0); Ft = tu - t0u; base0 = f * t0u; Yb = t0u @ W; fY = (base0 @ W) / np.maximum(Yb, 1e-9)
    pk = lambda pre: pre * press(pre.max(1), mk)[:, None]
    V["the plain paint laid"].append(lev(f * t)); V["the knee alone"].append(lev(pk(f * tu)))
    for c in FL:
        L = np.clip(Yb - c, 0, None); s0, s1 = gs(L), gs(L * fY); well = s0 >= 0.05
        op = np.median((Ft[well] / s0[well, None]) / np.maximum(t0u[well], 1e-9), 0) if well.sum() >= 10 else np.full(3, np.nan)
        fe = np.where(well[:, None], Ft * (s1 / np.maximum(s0, 1e-9))[:, None], Ft + t0u * op * (s1 - s0)[:, None]); V["the knee and the gate, floor %.2f (a FIT)" % c].append(lev(pk(base0 + f * fe)))
    V["the knee and the felt's light AS READ"].append(lev(pk(base0 + (tDu - tD0u)))); V["as DRAWN"].append(sD); V["the twin (CHECK)"].append(sT); npx.append([int(m.sum()), int(ok.sum())])
out["px in the box; read: cheek, jaw, under"] = npx; print("px", npx)
M = {k: np.array(four(*[kept(v) for v in V[k]])) for k in ROWS}
for k in ROWS:
    out[k] = {"THE MEASURE: one, two, three lightness, three red over green": r4(M[k]), "less as DRAWN": r4(M[k] - M["as DRAWN"]), "the largest miss of the four": round(float(np.abs(M[k] - M["as DRAWN"]).max()), 4)}
    print(k, "|", _json.dumps(out[k]))
_json.dump(out, open(sys.argv[2], "w"), indent=1)
