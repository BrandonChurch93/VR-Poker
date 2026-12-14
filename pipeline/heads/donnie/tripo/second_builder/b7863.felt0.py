# B7869 3 (the two starts granted in place of B7863 4's): the ROUGH head at rest, twin and drawn, each with the felt at 0: the felt's share READ in
# place of the fit. Pushed BEFORE it is run and before either start. It starts nothing, runs no test, types no line, paints nothing, writes only its json.
# Without TWIN0 and DRAWN0 it reads only the two KEPT rough stills (twin SR, drawn MR): what the drawn stands over its paint laid (the base of the forecasts).
# With them it reads the four. The knee by file as b7827.knee.py has it (scale 1, the mask's z taken as 1); the gate smoothstep(0.24, 0.015, L).
# usage: as b7827.why.py's, with ONE cell "CELL.roughRest=<twin still>|x", DRAWN.roughRest=<drawn still>, and after the starts TWIN0=<still> DRAWN0=<still>.
import os, sys, math
here = os.path.dirname(os.path.abspath(__file__)); b7 = open(os.path.join(here, "b7827.why.py")).read().split("\n")
k0 = next(i for i, l in enumerate(b7) if l.startswith("import os, sys, math")); k1 = next(i for i, l in enumerate(b7) if l.startswith("for name, spec in ((k[5:]"))
exec("\n".join(b7[k0 + 1:k1]))
import json as _json
out = {"what": "B7869 3: the rough head at rest, twin and drawn, with the felt at 0 and as it stands: the felt's share read in place of the fit; no bar MET by it"}
pa_ = arg["CELL.roughRest"].split("|")[0]; ride_, mp_, info_ = carry(pa_); out["the map (the fit carried to the rough twin)"] = info_; spm = mp_["sp"] > 0.5
have0 = ("TWIN0" in arg) and ("DRAWN0" in arg)
St, Sd = rd(pa_), rd(arg["DRAWN.roughRest"]); pt, pd_ = backl(lin(St)), backl(lin(Sd))
if have0: S0, SD0 = rd(arg["TWIN0"]), rd(arg["DRAWN0"]); p0, pd0 = backl(lin(S0)), backl(lin(SD0))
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
for bn, m in (("cheek", spm & inbox(mp_["x"], mp_["y"], BB)), ("jaw", spm & inbox(mp_["x"], mp_["y"], CB) & ~(mp_["rep"] > 0.5))):
    ok = m & (St.max(2) < 254.5) & (Sd.max(2) < 254.5)
    if have0: ok = ok & (S0.max(2) < 254.5) & (SD0.max(2) < 254.5)
    d, j = kd.query(np.stack([mp_["x"][ok], mp_["y"][ok], mp_["z"][ok]], 1))
    ty = np.clip((cu[j, 1] * Ht).astype(int), 0, Ht - 1); tx = np.clip((cu[j, 0] * Wt).astype(int), 0, Wt - 1); f = Ln[ty, tx] / np.maximum(La[ty, tx], 1e-6)
    t, tD, sD, mk = pt[ok], pd_[ok], Sd[ok].astype(np.float64), MK[ok]; dk = t[:, 1] >= 0.75 * np.median(t[:, 1])
    def un(p):
        q = p.max(1); P = unpress(q, mk[dk]); return p * (P / np.maximum(q, 1e-9))[:, None], P > q + 40.0
    t, tD, sD, f = t[dk], tD[dk], sD[dk], f[dk]; (tu, x1), (tDu, x2) = un(t), un(tD); kp = ~(x1 | x2)
    if have0:
        t0, tD0, sD0 = p0[ok][dk], pd0[ok][dk], SD0[ok][dk].astype(np.float64); (t0u, x3), (tD0u, x4) = un(t0), un(tD0); kp = kp & ~(x3 | x4)
    mkk = mk[dk][kp]; t, tD, sD, f, tu, tDu = t[kp], tD[kp], sD[kp], f[kp], tu[kp], tDu[kp]
    o = {"px in the box; read (unburnt in every still given; dark out; under the knee's ceiling)": [int(m.sum()), int(len(t))], "miss to the mesh, median (m)": round(float(np.median(d)), 5), "the knee's mask on the read px: mean": round(float(mkk.mean()), 4),
         "the paint laid over the paint as it stood, r, g, b: mean of the px' factors": r4(f.mean(0))}
    Yt = t @ W; q = np.quantile(Yt, [1 / 3, 2 / 3]); TH = (("darkest", Yt <= q[0]), ("middle", (Yt > q[0]) & (Yt <= q[1])), ("lightest", Yt > q[1])); PL = f * t; lPL = lev(PL); PLu = f * tu
    o["DRAWN over paint laid, as it stands (felt 0.14): before tone r, g, b; in LEVELS lightness; green before tone by thirds of the twin's light"] = [r4(tD.mean(0) / PL.mean(0)), round(lum(sD.mean(0)) / lum(lPL.mean(0)), 4), r4([tD[k_][:, 1].mean() / PL[k_][:, 1].mean() for _, k_ in TH])]
    gapu = lum((tDu - PLu).mean(0)) / lum(PLu.mean(0)); o["the same with the knee UNDONE on both: drawn less paint laid, over paint laid, lightness before tone; by thirds"] = [round(gapu, 4), r4([lum((tDu - PLu)[k_].mean(0)) / lum(PLu[k_].mean(0)) for _, k_ in TH])]
    if have0:
        t0, tD0, sD0, t0u, tD0u = t0[kp], tD0[kp], sD0[kp], t0u[kp], tD0u[kp]; Ft, Fd = tu - t0u, tDu - tD0u; base0 = f * t0u; pm0 = base0 * press(base0.max(1), mkk)[:, None]
        o["R1, the felt at 0: DRAWN over (paint laid on the twin, the knee pressed again): before tone r, g, b; in LEVELS lightness; green before tone by thirds"] = [r4(tD0.mean(0) / pm0.mean(0)), round(lum(sD0.mean(0)) / lum(lev(pm0).mean(0)), 4), r4([tD0[k_][:, 1].mean() / pm0[k_][:, 1].mean() for _, k_ in TH])]
        o["R4, the felt's share of the TWIN's light on the box (knee undone), before tone: r, g, b; lightness; by thirds; px where the felt's light is under 0: twin, drawn"] = [r4(Ft.mean(0) / tu.mean(0)), round(lum(Ft.mean(0)) / lum(tu.mean(0)), 4), r4([lum(Ft[k_].mean(0)) / lum(tu[k_].mean(0)) for _, k_ in TH]), int((Ft @ W < 0).sum()), int((Fd @ W < 0).sum())]
        G = lum(Fd.mean(0)) / lum((f * Ft).mean(0)); o["R2, G = the DRAWN's felt light over (paint laid times the twin's felt light), before tone: r, g, b; lightness; by thirds"] = [r4(Fd.mean(0) / (f * Ft).mean(0)), round(G, 4), r4([lum(Fd[k_].mean(0)) / lum((f * Ft)[k_].mean(0)) for _, k_ in TH])]
        pf, pn = lum((Fd - f * Ft).mean(0)) / lum(PLu.mean(0)), lum((tD0u - base0).mean(0)) / lum(PLu.mean(0))
        o["R3, the gap with the knee undone, split: the part IN the felt's light; the part OUTSIDE it; their sum; the felt's share of the sum"] = [round(pf, 4), round(pn, 4), round(pf + pn, 4), (round(pf / (pf + pn), 4) if abs(pf + pn) > 1e-6 else None)]
        o["R3 by thirds: in the felt's light; outside it"] = [r4([lum((Fd - f * Ft)[k_].mean(0)) / lum(PLu[k_].mean(0)) for _, k_ in TH]), r4([lum((tD0u - base0)[k_].mean(0)) / lum(PLu[k_].mean(0)) for _, k_ in TH])]
        Yb = t0u @ W; fY = (base0 @ W) / np.maximum(Yb, 1e-9); grid = {}
        for c in [round(0.01 * i, 2) for i in range(0, 31)]:
            L = np.clip(Yb - c, 0, None); s0, s1 = gs(L), gs(L * fY); well = s0 >= 0.05; shut = L >= 0.24
            op = np.median((Ft[well] / s0[well, None]) / np.maximum(t0u[well], 1e-9), 0) if well.sum() >= 10 else np.full(3, np.nan)
            fe = np.where(well[:, None], Ft * (s1 / np.maximum(s0, 1e-9))[:, None], Ft + t0u * op * (s1 - s0)[:, None])
            grid[c] = [round(lum((f * fe).mean(0)) / lum((f * Ft).mean(0)), 4), int(shut.sum()), int((Ft[shut] @ W > 0.02 * (tu[shut] @ W)).sum())]
        fair = {c: v for c, v in grid.items() if v[2] == 0}; best = min(fair, key=lambda c: abs(fair[c][0] - G)) if fair else None
        o["R5, a FIT, one floor c under the direct light: c: [the gate's G by the model; px it would hold shut; of those, showing felt]"] = {("%.2f" % c): v for c, v in grid.items() if c in (0.0, 0.05, 0.08, 0.10, 0.12, 0.13, 0.14, 0.16, 0.20, 0.25, 0.30)}
        o["R5, the floor whose G is nearest the READ G (among floors the stills do not refuse); its G"] = [best, fair[best][0] if best is not None else None]
        o["the px's lightness with the felt at 0 (twin, knee undone): by thirds, median"] = r4([np.median(Yb[k_]) for _, k_ in TH])
    out[bn] = o
    for k_, v_ in o.items(): print(bn, "|", k_, "|", _json.dumps(v_))
_json.dump(out, open(sys.argv[2], "w"), indent=1)
