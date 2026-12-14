# B7907 4: WHERE the laugh's one-still sum misses the drawn (b7907.laughsum.py, M: lightness right, red over green wrong). The same sum, and beside the
# measure's four, for each box: the kept px' mean lightness and red over green in LEVELS for the plain paint, the knee, the one-still sum, each OVER the
# drawn; the same on the box's halves (inner, outer by x; upper, lower by y); the paint laid over the paint as it stood under the px (mean r, g, b; share
# of the px within 0.02 of the box's median factor on red and on green); the rest place's z (least, median) and the share where the knee's z term
# (lights.ts 1424: smoothstep(-0.025, -0.005, z), left out of my knee's mask until now) is under 1; and the DRAWN px over the twin's px (px before
# tone, the knee undone on both) beside the paint's factor, red and green: median of (drawn over twin) over the factor.
# Pushed BEFORE it is run. No start, no test, no line typed; one json. usage: as b7907.laughsum.py's.
import os, sys, math
here = os.path.dirname(os.path.abspath(__file__)); b7 = open(os.path.join(here, "b7827.why.py")).read().split("\n")
k0 = next(i for i, l in enumerate(b7) if l.startswith("import os, sys, math")); k1 = next(i for i, l in enumerate(b7) if l.startswith("for name, spec in ((k[5:]"))
exec("\n".join(b7[k0 + 1:k1]))
import json as _json
out = {"what": "B7907 4: where the laugh's one-still sum misses the drawn: by box and by half, lightness and red over green over the drawn; the paint under the px; the knee's z term"}
FILLc = float(arg["FILL"]); gs = lambda L: (lambda q: q * q * (3 - 2 * q))(np.clip((0.24 - L) / (0.24 - 0.015), 0, 1)); lev = lambda p: encf(fwd(p)); K0, KS = 0.550, 2.200
def ks(a, b, v):
    t_ = np.clip((v - a) / (b - a), 0, 1); return t_ * t_ * (3 - 2 * t_)
def press(P, m):
    o = np.maximum(P - K0, 0); new = K0 + o / (1 + o * KS); return np.where((P > K0) & (m > 1e-4), (1 - m) + m * new / np.maximum(P, 1e-9), 1.0)
def unpress(q, m):
    lo = q.copy(); hi = np.maximum(q, K0) + 50.0
    for _ in range(70):
        mid = (lo + hi) / 2; under = mid * press(mid, m) < q; lo = np.where(under, mid, lo); hi = np.where(under, hi, mid)
    return (lo + hi) / 2
def mkof(mp): return (1 - ks(0.048, 0.064, np.abs(mp["x"]))) * ks(-0.155, -0.136, mp["y"]) * (1 - ks(-0.074, -0.064, mp["y"]))
def un(p, mk):
    q = p.max(1); P = unpress(q, mk); return p * (P / np.maximum(q, 1e-9))[:, None]
def solve(p, FK, fl, kF=1.0, kf=1.0):
    FKk, flk = FK * kF, fl * kf; yp, yF = p @ W, FKk @ W; lo, hi = yp - yF - 1e-6, yp + 1e-6
    for _ in range(60):
        mid = (lo + hi) / 2; big = mid + yF * gs(np.clip(mid - flk, 0, None)) > yp; hi = np.where(big, mid, hi); lo = np.where(big, lo, mid)
    y = (lo + hi) / 2; L = np.clip(y - flk, 0, None); s0 = gs(L); return p - FKk * s0[:, None], L, s0, FKk
def boxes(mp):
    sp = mp["sp"] > 0.5; nr = ~(mp["rep"] > 0.5); return (("cheek", sp & inbox(mp["x"], mp["y"], BB)), ("jaw", sp & inbox(mp["x"], mp["y"], CB) & nr), ("under", sp & inbox(mp["x"], mp["y"], TB) & nr))
def paintf(tier, mp, ok):
    La, Ln, n8, Ht, Wt = PIC[tier]; kd, cu = KD[tier]; d, j = kd.query(np.stack([mp["x"][ok], mp["y"][ok], mp["z"][ok]], 1))
    ty = np.clip((cu[j, 1] * Ht).astype(int), 0, Ht - 1); tx = np.clip((cu[j, 0] * Wt).astype(int), 0, Wt - 1); return Ln[ty, tx] / np.maximum(La[ty, tx], 1e-6)
ROWS = ["the plain paint laid", "the knee alone", "THE ONE-STILL SUM (the felt and the floor carried)", "the same, the felt's light times 0.8", "the same, the felt's light times 1.2", "the same, the floor times 0.9", "the same, the floor times 1.1", "as DRAWN", "the twin (CHECK)"]
VAR = {ROWS[2]: (1.0, 1.0), ROWS[3]: (0.8, 1.0), ROWS[4]: (1.2, 1.0), ROWS[5]: (1.0, 0.9), ROWS[6]: (1.0, 1.1)}
def sums(tier, mp, twinpath, drawnpath, placeKD, FKr, flr, t0true=None, tag=""):
    St, Sd = rd(twinpath), rd(drawnpath); pt = backl(lin(St)); MK = mkof(mp); V = {k: [] for k in ROWS}; o = {}
    for bn, m in boxes(mp):
        ok = m & (St.max(2) < 254.5) & (Sd.max(2) < 254.5)
        if t0true is not None: ok = ok & t0true[1]
        mk = MK[ok]; f = paintf(tier, mp, ok); t = pt[ok]; tu = un(t, mk); pk = lambda pre: pre * press(pre.max(1), mk)[:, None]
        d, j = placeKD.query(np.stack([mp["x"][ok], mp["y"][ok], mp["z"][ok]], 1)); FK, fl = FKr[j], flr[j]
        V["the plain paint laid"].append(lev(f * t)); V["the knee alone"].append(lev(pk(f * tu))); V["as DRAWN"].append(Sd[ok].astype(np.float64)); V["the twin (CHECK)"].append(St[ok].astype(np.float64)); ob = {}
        for rk, (kF, kf) in VAR.items():
            t0, L, s0, FKk = solve(tu, FK, fl, kF, kf); fY = ((f * t0) @ W) / np.maximum(t0 @ W, 1e-9); s1 = gs(L * fY); V[rk].append(lev(pk(f * t0 + f * FKk * s1[:, None])))
            if rk == ROWS[2]:
                ob = {"px in the box; read": [int(m.sum()), int(ok.sum())], "miss of the carry to the nearest place read at rest, median (m)": round(float(np.median(d)), 5),
                      "medians: the floor carried; the direct light solved; the gate solved; the gate under the new paint; the felt's light carried (lightness)": r4([np.median(fl), np.median(L), np.median(s0), np.median(s1), np.median(FK @ W)]),
                      "share of the px with the gate wide open (over 0.95); shut (under 0.05)": r4([(s0 > 0.95).mean(), (s0 < 0.05).mean()])}
                if t0true is not None: ob["CHECK at rest: the px with the felt at 0, solved less read, lightness: median, largest"] = r4([np.median((t0 - t0true[0][ok]) @ W), np.abs((t0 - t0true[0][ok]) @ W).max()])
        kp = lambda v: v[v[:, 1] >= 0.75 * np.median(v[:, 1])]; xb, yb, zb = mp["x"][ok], mp["y"][ok], mp["z"][ok]; Dl = V["as DRAWN"][-1]
        def st(v, sel): a = v[sel]; a = a[Dl[sel][:, 1] >= 0.75 * np.median(Dl[sel][:, 1])].mean(0); return np.array([a @ W, a[0] / a[1]])
        halves = (("the whole box", np.ones(len(xb), bool)), ("inner half by x", xb <= np.median(xb)), ("outer half by x", xb > np.median(xb)), ("lower half by y", yb <= np.median(yb)), ("upper half by y", yb > np.median(yb)))
        ob["over the DRAWN, on the px the drawn keeps: lightness, red over green"] = {hn: {rk: r4(st(V[rk][-1], hs) / st(Dl, hs)) for rk in (ROWS[0], ROWS[1], ROWS[2])} for hn, hs in halves}
        fm = np.median(f, 0); tdu = un(backl(lin(Sd))[ok], mk); rr = (tdu / np.maximum(tu, 1e-9)) / f
        ob["the paint laid over the paint as it stood: mean r, g, b; median r, g, b; share of the px within 0.02 of the median on red, on green"] = [r4(f.mean(0)), r4(fm), r4([(np.abs(f[:, 0] - fm[0]) < 0.02).mean(), (np.abs(f[:, 1] - fm[1]) < 0.02).mean()])]
        ob["(the drawn px over the twin's px) over the paint's factor: median red, green; by halves (inner, outer, lower, upper) red"] = [r4(np.median(rr[:, :2], 0)), r4([np.median(rr[hs, 0]) for _, hs in halves[1:]])]
        ob["the rest place's z: least, median; share of the px where the knee's z term is under 1"] = r4([zb.min(), np.median(zb), (zb < -0.005).mean()])
        o[bn] = ob; print(tag, bn, "|", _json.dumps(ob))
    M = {k: np.array(four(*[kept(v) for v in V[k]])) for k in ROWS}
    for k in ROWS:
        o[k] = {"THE MEASURE: one, two, three lightness, three red over green": r4(M[k]), "less as DRAWN": r4(M[k] - M["as DRAWN"]), "the largest miss of the four": round(float(np.abs(M[k] - M["as DRAWN"]).max()), 4)}
        print(tag, k, "|", _json.dumps(o[k]))
    return o
for tier in ("film", "rough"):
    if tier == "film": mpR = {k: a.astype(np.float32) for k, a in LAY.items()}; NMS = {"T": arg["A"], "T0": arg["F0"], "N": arg["N"], "H": arg["H"]}
    else: ride_, mpR, info_ = carry(arg["RSR"]); NMS = {"T": arg["RSR"], "T0": arg["RSR0"], "N": arg["RSRN"]}
    SS = {k: rd(v) for k, v in NMS.items()}; reg = (mpR["sp"] > 0.5) & (mpR["x"] > 0.0) & (mpR["x"] < 0.115) & (mpR["y"] > -0.165) & (mpR["y"] < -0.015)
    for k in SS: reg = reg & (SS[k].max(2) < 254.5)
    mkR = mkof(mpR)[reg]; U = {k: un(backl(lin(v))[reg], mkR) for k, v in SS.items()}
    bo = (U["T"] - U["N"]) @ W; flr = bo + ((U["T"] - U["H"]) @ W if tier == "film" else bo * FILLc); Yb = U["T0"] @ W; s0r = gs(np.clip(Yb - flr, 0, None)); Fr = U["T"] - U["T0"]; well = s0r >= 0.25
    place = np.stack([mpR["x"][reg], mpR["y"][reg], mpR["z"][reg]], 1); FKw = Fr[well] / s0r[well, None]; kdw = cKDTree(place[well]); dw, jw = kdw.query(place); FKr = FKw[jw]; kdp = cKDTree(place)
    t0map = np.zeros(SS["T"].shape, np.float64); t0map[reg] = U["T0"]
    out[tier + ", at rest: the maps"] = {"px of the head read at rest; of those with the gate open enough to read the felt's light (0.25 or over)": [int(reg.sum()), int(well.sum())],
                                         "the floor read, lightness: 5, 50, 95 in 100": r4(np.quantile(flr, [0.05, 0.5, 0.95])), "the felt's light with the gate wide, lightness: 5, 50, 95 in 100": r4(np.quantile(FKw @ W, [0.05, 0.5, 0.95]))}
    print(tier, "maps |", _json.dumps(out[tier + ", at rest: the maps"]))
    out[tier + "Rest (CHECK, circular)"] = sums(tier, mpR, NMS["T"], arg["D." + tier + "Rest"], kdp, FKr, flr, (t0map, reg), tier + " rest")
    lp = arg["LF"] if tier == "film" else arg["LR"]; ride_, mpL, infoL = carry(lp); out[tier + "Laugh: the carry"] = infoL
    out[tier + "Laugh"] = sums(tier, mpL, lp, arg["D." + tier + "Laugh"], kdp, FKr, flr, None, tier + " LAUGH")
_json.dump(out, open(sys.argv[2], "w"), indent=1)
