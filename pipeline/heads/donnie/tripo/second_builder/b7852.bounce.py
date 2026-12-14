# B7852 7 (my own list): the floor with NO FITTED NUMBER: the lamp's bounce (B2 less A, the kept stills of B7598; by file a hemisphere light, so not direct)
# taken as the floor under the direct light, px by px, on BOTH boxes; b7852.kneegate.py's sum otherwise (the knee's mask is nothing on the cheek box).
# usage: as b7847.felt.py's, with B2=<still>.
# B7852 7 (my own list): the JAW box at rest, film: the lip knee (by file, as b7827.knee.py has it, scale 1, the mask's z taken as 1) AND the felt gate with a
# floor c under the direct light, in ONE sum: the knee undone on the twin's px and on the px with the felt at 0; the paint laid and the gate laid before the
# knee; the knee pressed again; set beside the drawn still, whole box in levels and green before tone by thirds. No start, nothing painted, no setting chosen.
# usage: as b7847.felt.py's.
import os, sys, math
here = os.path.dirname(os.path.abspath(__file__)); b7 = open(os.path.join(here, "b7827.why.py")).read().split("\n")
k0 = next(i for i, l in enumerate(b7) if l.startswith("import os, sys, math")); k1 = next(i for i, l in enumerate(b7) if l.startswith("for name, spec in ((k[5:]"))
exec("\n".join(b7[k0 + 1:k1]))
import json as _json
out = {"what": "B7852 7, own list: the jaw box at rest, film: the lip knee by file and the felt gate with a floor, in one sum, beside the drawn still; no start, nothing painted"}
mp_ = {k: a.astype(np.float32) for k, a in LAY.items()}; spm = mp_["sp"] > 0.5
St, Sd, S0, SB = rd(arg["A"]), rd(arg["DRAWN.filmRest"]), rd(arg["F0"]), rd(arg["B2"]); pt, pd_, p0, pb = (backl(lin(S)) for S in (St, Sd, S0, SB))
La, Ln, n8, Ht, Wt = PIC["film"]; kd, cu = KD["film"]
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
for bn, m in (("cheek", spm & inbox(mp_["x"], mp_["y"], BB)), ("jaw", spm & inbox(mp_["x"], mp_["y"], CB) & ~(mp_["rep"] > 0.5))):
    ok = m & (St.max(2) < 254.5) & (Sd.max(2) < 254.5) & (S0.max(2) < 254.5) & (SB.max(2) < 254.5); d, j = kd.query(np.stack([mp_["x"][ok], mp_["y"][ok], mp_["z"][ok]], 1))
    ty = np.clip((cu[j, 1] * Ht).astype(int), 0, Ht - 1); tx = np.clip((cu[j, 0] * Wt).astype(int), 0, Wt - 1); f = Ln[ty, tx] / np.maximum(La[ty, tx], 1e-6)
    t, t0, tb, tD, sD, mk = pt[ok], p0[ok], pb[ok], pd_[ok], Sd[ok].astype(np.float64), MK[ok]; dk = t[:, 1] >= 0.75 * np.median(t[:, 1]); t, t0, tb, tD, sD, f, mk = t[dk], t0[dk], tb[dk], tD[dk], sD[dk], f[dk], mk[dk]
    def un(p):
        q = p.max(1); P = unpress(q, mk); return p * (P / np.maximum(q, 1e-9))[:, None], P > q + 40.0
    (tu, x1), (t0u, x2), (tbu, x3) = un(t), un(t0), un(tb); kp = ~(x1 | x2 | x3)
    o = {"px in the box; read (unburnt in A, drawn, F0, B2; dark out); past the knee's ceiling, left out": [int(m.sum()), int(len(t)), int((~kp).sum())]}
    t, t0, tD, sD, f, mk, tu, t0u, tbu = t[kp], t0[kp], tD[kp], sD[kp], f[kp], mk[kp], tu[kp], t0u[kp], tbu[kp]
    U = tbu - tu; UY = U @ W; Y0 = t0 @ W; Y0u = t0u @ W; PL = f * t; lPL = lev(PL); q = np.quantile(Y0, [1 / 3, 2 / 3]); TH = (("darkest", Y0 <= q[0]), ("middle", (Y0 > q[0]) & (Y0 <= q[1])), ("lightest", Y0 > q[1]))
    dr = np.array([tD[mk_][:, 1].mean() / PL[mk_][:, 1].mean() for _, mk_ in TH]); gapL = lum(sD.mean(0)) / lum(lPL.mean(0)) - 1.0
    o["DRAWN over paint laid: before tone r, g, b; in LEVELS lightness; green before tone by thirds"] = [r4(tD.mean(0) / PL.mean(0)), round(gapL + 1, 4), r4(dr)]
    o["the BOUNCE's lightness on the px (B2 less A, the knee undone): least, 0.1, median, 0.9, most; px where it is under 0"] = [r4(np.quantile(UY, [0, 0.1, 0.5, 0.9, 1])), int((UY < 0).sum())]
    o["by thirds, median: the px's lightness with the felt at 0 (knee undone); the bounce's; what is left (the most the direct light can be)"] = [r4([np.median(Y0u[mk_]) for _, mk_ in TH]), r4([np.median(UY[mk_]) for _, mk_ in TH]), r4([np.median((Y0u - UY)[mk_]) for _, mk_ in TH])]
    o["the bounce's share of the px's light with the felt at 0, lightness: box mean"] = round(float(UY.mean() / Y0u.mean()), 4)
    def felt_of(T, base, c):
        Yb = base @ W; fY = ((f * base) @ W) / np.maximum(Yb, 1e-9); L = np.clip(Yb - c, 0, None); s0, s1 = gs(L), gs(L * fY); well = s0 >= 0.05
        op = np.median((T[well] / s0[well, None]) / np.maximum(base[well], 1e-9), 0) if well.sum() >= 10 else np.full(3, np.nan)
        shut = L >= 0.24
        return np.where(well[:, None], T * (s1 / np.maximum(s0, 1e-9))[:, None], T + base * op * (s1 - s0)[:, None]), int(well.sum()), [int(shut.sum()), int((T[shut] @ W > 0.02 * (tu[shut] @ W)).sum())], float(np.median(L))
    def row(c):
        fe, nw, sh, Lm = felt_of(tu - t0u, t0u, c); pre = f * t0u + f * fe; pm = pre * press(pre.max(1), mk)[:, None]
        rl = lum(lev(pm).mean(0)) / lum(lPL.mean(0)); th = np.array([pm[mk_][:, 1].mean() / PL[mk_][:, 1].mean() for _, mk_ in TH])
        return {"L at the median": round(Lm, 4), "model over paint laid: before tone r, g, b; in LEVELS lightness": [r4(pm.mean(0) / PL.mean(0)), round(rl, 4)], "share of the gap in LEVELS": round((rl - 1) / gapL, 4), "green before tone by thirds": r4(th),
                "model less drawn, green, by thirds": r4(th - dr), "px well-set": nw, "px the gate would hold shut as it stands; of those, showing felt": sh}
    rows = {"floor = the BOUNCE, px by px (no fitted number)": row(UY)}
    for k in (0.8, 1.2, 1.5): rows["floor = %.1f times the bounce" % k] = row(k * UY)
    rows["floor 0.13, one number (CHECK against b7852.floor.py, b7852.kneegate.py)"] = row(0.13)
    o["rows"] = rows; out[bn] = o
    for k_, v_ in o.items():
        if k_ != "rows": print(bn, k_, _json.dumps(v_))
    for k_, v_ in rows.items(): print(bn, k_, _json.dumps(v_))
_json.dump(out, open(sys.argv[2], "w"), indent=1)
