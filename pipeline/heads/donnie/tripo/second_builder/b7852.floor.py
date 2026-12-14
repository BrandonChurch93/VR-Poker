# B7852 7 (my own list): the felt gate with the direct light taken as the px's light with the felt at 0 LESS A FLOOR c (one number for both boxes), film at rest.
# A SUM on the four kept stills of b7847.felt.py (A, F0, MF; F10 not used). No start, nothing painted, no setting chosen. NOT BLIND (see the rule paper).
# L = max(0, Y0 - c); gate s(L) = smoothstep(0.24, 0.015, L); drawn: s(m L), m the paint laid's factor on the F0 px's lightness.
# Where the gate as it stands is nearly shut (s under 0.05) the ratio s(mL)/s(L) is ill-set: there the felt's CHANGE is laid as the open felt (estimated from the
# well-set px of the box, as a share of the F0 px) times (s(mL) - s(L)), on top of the felt as read.
# usage: as b7847.felt.py's.
import os, sys, math
here = os.path.dirname(os.path.abspath(__file__)); b7 = open(os.path.join(here, "b7827.why.py")).read().split("\n")
k0 = next(i for i, l in enumerate(b7) if l.startswith("import os, sys, math")); k1 = next(i for i, l in enumerate(b7) if l.startswith("for name, spec in ((k[5:]"))
exec("\n".join(b7[k0 + 1:k1]))
import json as _json
out = {"what": "B7852 7, own list: the felt gate with L = the px's lightness with the felt at 0 less a floor c, both boxes, film at rest; no start, nothing painted"}
ex = float(_json.load(open(os.path.join(tree, "config/look.json")))["exposure"]); out["the exposure, config/look.json by key"] = ex
mp_ = {k: a.astype(np.float32) for k, a in LAY.items()}; spm = mp_["sp"] > 0.5
St, Sd, S0 = rd(arg["A"]), rd(arg["DRAWN.filmRest"]), rd(arg["F0"]); pt, pd_, p0 = (backl(lin(S)) for S in (St, Sd, S0))
La, Ln, n8, Ht, Wt = PIC["film"]; kd, cu = KD["film"]
sm = lambda L: (lambda q: q * q * (3 - 2 * q))(np.clip((0.24 - L) / (0.24 - 0.015), 0, 1)); lev = lambda p: encf(fwd(p))
CS = (0.06, 0.08, 0.09, 0.10, 0.105, 0.11, 0.115, 0.12, 0.13, 0.14, 0.16); BX = {}
for bn, m in (("cheek", spm & inbox(mp_["x"], mp_["y"], BB)), ("jaw", spm & inbox(mp_["x"], mp_["y"], CB) & ~(mp_["rep"] > 0.5))):
    ok = m & (St.max(2) < 254.5) & (Sd.max(2) < 254.5) & (S0.max(2) < 254.5); d, j = kd.query(np.stack([mp_["x"][ok], mp_["y"][ok], mp_["z"][ok]], 1))
    ty = np.clip((cu[j, 1] * Ht).astype(int), 0, Ht - 1); tx = np.clip((cu[j, 0] * Wt).astype(int), 0, Wt - 1); f = Ln[ty, tx] / np.maximum(La[ty, tx], 1e-6)
    t, t0, tD, sD = pt[ok], p0[ok], pd_[ok], Sd[ok].astype(np.float64); dk = t[:, 1] >= 0.75 * np.median(t[:, 1]); t, t0, tD, sD, f = t[dk], t0[dk], tD[dk], sD[dk], f[dk]; T = t - t0
    Y0 = (t0 @ W) / ex; fY = ((f * t0) @ W) / np.maximum(t0 @ W, 1e-9); PL = f * t; lPL = lev(PL)
    q = np.quantile(Y0, [1 / 3, 2 / 3]); TH = (("darkest", Y0 <= q[0]), ("middle", (Y0 > q[0]) & (Y0 <= q[1])), ("lightest", Y0 > q[1]))
    gapL = lum(sD.mean(0)) / lum(lPL.mean(0)) - 1.0
    o = {"px read; dark left out": [int(dk.sum()), int((~dk).sum())], "drawn over paint laid: before tone r, g, b; in LEVELS lightness": [r4(tD.mean(0) / PL.mean(0)), round(gapL + 1, 4)],
         "drawn over paint laid before tone, green, by thirds (darkest, middle, lightest)": r4([tD[mk][:, 1].mean() / PL[mk][:, 1].mean() for _, mk in TH]), "by c": {}}
    for c in CS:
        L = np.clip(Y0 - c, 0, None); s0, s1 = sm(L), sm(L * fY); well = s0 >= 0.05
        op = np.median((T[well] / s0[well, None]) / np.maximum(t0[well], 1e-9), 0) if well.sum() >= 10 else np.full(3, np.nan)
        felt = np.where(well[:, None], T * (s1 / np.maximum(s0, 1e-9))[:, None], T + t0 * op * (s1 - s0)[:, None]); pm = f * t0 + f * felt
        rl = lum(lev(pm).mean(0)) / lum(lPL.mean(0)); th = [pm[mk][:, 1].mean() / PL[mk][:, 1].mean() for _, mk in TH]; dr = [tD[mk][:, 1].mean() / PL[mk][:, 1].mean() for _, mk in TH]
        shut = (L >= 0.24); neg = (Y0 < c)
        o["by c"]["c %.3f" % c] = {"L at the median": round(float(np.median(L)), 4), "px well-set (gate as it stands 0.05 or over), of": [int(well.sum()), int(len(well))],
            "the open felt as a share of the F0 px, r, g, b (median of the well-set)": r4(op), "model over paint laid: before tone r, g, b; in LEVELS lightness": [r4(pm.mean(0) / PL.mean(0)), round(rl, 4)],
            "share of the gap in LEVELS the gate gives": round((rl - 1) / gapL, 4), "model over paint laid before tone, green, by thirds": r4(th), "model less drawn, green, by thirds": r4(np.array(th) - np.array(dr)),
            "px the gate would hold SHUT as it stands, and of those the share that still show felt (over 2 in 100)": [int(shut.sum()), round(float((T[shut] @ W > 0.02 * (t[shut] @ W)).mean()), 4) if shut.any() else None],
            "px whose light with the felt at 0 is under the floor": int(neg.sum())}
    BX[bn] = o; out[bn] = o
fit = {}
for c in CS:
    k = "c %.3f" % c; e = np.array(BX["cheek"]["by c"][k]["model less drawn, green, by thirds"] + BX["jaw"]["by c"][k]["model less drawn, green, by thirds"]); fit[k] = round(float(np.sqrt((e ** 2).mean())), 4)
out["the misfit by c: root mean square of model less drawn, green before tone, over the six thirds of the two boxes"] = fit
for bn in ("cheek", "jaw"):
    print(bn, _json.dumps({k: v for k, v in BX[bn].items() if k != "by c"}))
    for k, v in BX[bn]["by c"].items(): print(bn, k, _json.dumps(v))
print("misfit", _json.dumps(fit))
_json.dump(out, open(sys.argv[2], "w"), indent=1)
