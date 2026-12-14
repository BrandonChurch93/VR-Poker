# B7852 7 (my own list): the felt gate on the JAW box at rest, and the gap by thirds on BOTH boxes; b7847.felt.py with BOX=cheek|jaw and the thirds in the sum.
# B7847 4 (iii): the felt lamp's shadow gate and the cheek's 0.8 at rest. A SUM on kept stills, film at rest only: the twin (A, felt 0.14), the kept still
# with the felt at 0 (F0), the kept still with the felt at 1.40 (F10, a side check), and the drawn still (MF). No start, nothing painted, no setting chosen.
# The gate, as lights.ts line 1504 writes it for Donnie: s(L) = smoothstep(0.24, 0.015, L), L the lightness of the direct light (which the paint multiplies).
# L is not printed by a still; it is BRACKETED as lam times the lightness of the px with the felt at 0, lam from 0 to 1.
# usage: as b7827.why.py's, with F0=<still> F10=<still>; the exposure is read by key from <TREE>/config/look.json.
import os, sys, math
here = os.path.dirname(os.path.abspath(__file__)); b7 = open(os.path.join(here, "b7827.why.py")).read().split("\n")
k0 = next(i for i, l in enumerate(b7) if l.startswith("import os, sys, math")); k1 = next(i for i, l in enumerate(b7) if l.startswith("for name, spec in ((k[5:]"))
exec("\n".join(b7[k0 + 1:k1]))
import json as _json
out = {"box": arg["BOX"], "what": "B7852 7, own list: the felt gate on a box at rest, film, with the gap by thirds: the felt's share by the kept still at 0; the gate by its own line; L bracketed; no start, nothing painted"}
ex = float(_json.load(open(os.path.join(tree, "config/look.json")))["exposure"]); out["the exposure, config/look.json by key"] = ex
mp_ = {k: a.astype(np.float32) for k, a in LAY.items()}; spm = mp_["sp"] > 0.5; m = spm & inbox(mp_["x"], mp_["y"], BB) if arg["BOX"] == "cheek" else spm & inbox(mp_["x"], mp_["y"], CB) & ~(mp_["rep"] > 0.5)
St, Sd, S0, S10 = rd(arg["A"]), rd(arg["DRAWN.filmRest"]), rd(arg["F0"]), rd(arg["F10"]); pt, pd_, p0, p10 = (backl(lin(S)) for S in (St, Sd, S0, S10))
La, Ln, n8, Ht, Wt = PIC["film"]; kd, cu = KD["film"]
ok = m & (St.max(2) < 254.5) & (Sd.max(2) < 254.5) & (S0.max(2) < 254.5); d, j = kd.query(np.stack([mp_["x"][ok], mp_["y"][ok], mp_["z"][ok]], 1))
ty = np.clip((cu[j, 1] * Ht).astype(int), 0, Ht - 1); tx = np.clip((cu[j, 0] * Wt).astype(int), 0, Wt - 1); f = Ln[ty, tx] / np.maximum(La[ty, tx], 1e-6)
t, t0, tD = pt[ok], p0[ok], pd_[ok]; T = t - t0; b10 = (S10[ok].max(1) >= 254.5)
dk = t[:, 1] >= 0.75 * np.median(t[:, 1])                      # dark px out, by the twin's green, ONE set of px for every read below
out["box px: in the box; read (unburnt in A, drawn, F0); of those dark and left out; burnt in F10"] = [int(m.sum()), int(ok.sum()), int((~dk).sum()), int(b10.sum())]
t, t0, tD, T, f, b10 = t[dk], t0[dk], tD[dk], T[dk], f[dk], b10[dk]
out["the felt's SHARE of the box's light before tone (A less F0, over A): r, g, b, lightness"] = r4(list(T.mean(0) / t.mean(0)) + [lum(T.mean(0)) / lum(t.mean(0))])
u10 = ~b10
out["side check, px unburnt at 1.40: (F10 less F0) over 10 times (A less F0), r, g, b"] = r4((p10[ok][dk][u10] - t0[u10]).mean(0) / (10.0 * T[u10].mean(0))) if u10.sum() else None
Y0 = (t0 @ W) / ex
out["lightness of the px with the felt at 0, over the exposure (the most L can be): least, 0.1, median, 0.9, most"] = r4(np.quantile(Y0, [0, 0.1, 0.5, 0.9, 1]))
out["share of the px where that is under 0.24; under 0.015"] = r4([(Y0 < 0.24).mean(), (Y0 < 0.015).mean()])
fY = ((f * t0) @ W) / np.maximum(t0 @ W, 1e-9); out["the paint laid's factor on the lightness of the F0 px (m): median; r, g, b mean of f"] = [round(float(np.median(fY)), 4), r4(f.mean(0))]
sm = lambda L: (lambda q: q * q * (3 - 2 * q))(np.clip((0.24 - L) / (0.24 - 0.015), 0, 1))
lev = lambda p: encf(fwd(p))
PL = f * t; mPL, mD = PL.mean(0), tD.mean(0); lPL, lD = lev(PL).mean(0), Sd[ok][dk].astype(np.float64).mean(0)
out["AS DRAWN over the paint laid, before tone r, g, b "] = r4(mD / mPL)
out["AS DRAWN over the paint laid, in LEVELS, lightness ; r, g, b"] = [round(lum(lD) / lum(lPL), 4), r4(lD / lPL)]
gapL = lum(lD) / lum(lPL) - 1.0; gapB = lum(mD) / lum(mPL) - 1.0
def model(lam):
    L = lam * Y0; Ld = L * fY; s0, s1 = sm(L), sm(Ld); g = np.where(s0 > 1e-9, s1 / np.maximum(s0, 1e-9), 1.0)
    pm = f * t0 + f * T * g[:, None]; return pm, g, L
rows = {}
for lam in (0.0, 0.05, 0.1, 0.15, 0.2, 0.3, 0.5, 0.75, 1.0):
    pm, g, L = model(lam); rb = lum(pm.mean(0)) / lum(mPL); rl = lum(lev(pm).mean(0)) / lum(lPL)
    rows["lam %.2f" % lam] = {"L at the box's median": round(float(np.median(L)), 4), "the gate drawn over the gate as it stands, median": round(float(np.median(g)), 4),
                              "gate model over paint laid: before tone lightness; in LEVELS lightness": r4([rb, rl]), "share of the gap it closes: before tone; in LEVELS": r4([(rb - 1) / gapB, (rl - 1) / gapL])}
out["the gate summed at lam = L over the F0 px's lightness"] = rows
star = None
for lam in np.arange(0.0, 1.0001, 0.0025):
    pm, g, L = model(lam)
    if (lum(lev(pm).mean(0)) / lum(lPL) - 1.0 - gapL) * (1 if gapL < 0 else -1) <= 0 and lam > 0: star = (float(lam), float(np.median(L)), float(np.median(g)), r4(pm.mean(0) / mPL)); break
out["the least lam at which the gate ALONE closes the whole gap in LEVELS: lam; L at the median; the gate's ratio at the median; then r, g, b before tone over paint laid"] = [round(star[0], 4), round(star[1], 4), round(star[2], 4), star[3]] if star else None
out["at the top of the bracket (lam 1): px whose gate would be SHUT as it stands (L at or over 0.24), and of those the share that still show felt light (over 2 in 100 of their own)"] = [int((Y0 >= 0.24).sum()), round(float((T[Y0 >= 0.24] @ W > 0.02 * (t[Y0 >= 0.24] @ W)).mean()), 4) if (Y0 >= 0.24).any() else None]
q = np.quantile(Y0, [1 / 3, 2 / 3]); pm_, g_, L_ = model(1.0); th = {}
for nm, mk in (("darkest third", Y0 <= q[0]), ("middle third", (Y0 > q[0]) & (Y0 <= q[1])), ("lightest third", Y0 > q[1])):
    th[nm] = {"px": int(mk.sum()), "lightness with the felt at 0, median": round(float(np.median(Y0[mk])), 4), "the felt's share": round(lum(T[mk].mean(0)) / lum(t[mk].mean(0)), 4), "the paint laid r, g, b": r4(f[mk].mean(0)),
              "drawn over paint laid before tone r, g, b": r4(tD[mk].mean(0) / PL[mk].mean(0)), "in LEVELS r, g, b": r4(Sd[ok][dk][mk].astype(np.float64).mean(0) / lev(PL[mk]).mean(0)), "the gate model at lam 1, before tone r, g, b": r4(pm_[mk].mean(0) / PL[mk].mean(0))}
out["BY THIRDS of the px' lightness with the felt at 0"] = th
for k_, v_ in out.items(): print(k_, _json.dumps(v_))
_json.dump(out, open(sys.argv[2], "w"), indent=1)
