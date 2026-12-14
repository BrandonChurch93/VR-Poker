# B7907 4 / B7898 2: THE LAUGH, by file, no start. No laugh still has a light at 0, so the laugh's sum cannot be split as at rest. This tool tries the sum
# from ONE still: on a px  p = t0 + FK * gate(lum(t0) - floor)  where t0 is the px with the felt at 0, FK the felt's light on that px with the gate wide
# open and floor the bounce and the fill. FK and floor are READ AT REST on each place of the head (film: A, F0, N, H; rough: SR, SR0, SRN and the fill
# carried at FILL) and CARRIED to the laugh's px by the nearest place on the head. t0 is then solved on the laugh's twin px, the new paint laid, the gate
# and the knee run again, and the measure's four set beside the DRAWN laugh still. At rest the same solve is run as a CHECK (there it is circular: FK
# and floor come from the same stills). By lights.ts 1504 the felt also turns with the head's pitch and the normals: the carry does NOT hold that, so
# rows with FK at 0.8 and 1.2 and floor at 0.9 and 1.1 say how far it matters. Pushed BEFORE it is run. No start, no test, no line typed; one json.
# usage: as b7876.floor.py's (film: A, F0, N, H) with RSR=, RSR0=, RSRN= (rough rest: twin, felt 0, bounce 0), FILL=, LF=, LR= (the laugh's twins),
#        D.filmRest=, D.roughRest=, D.filmLaugh=, D.roughLaugh= (the drawn stills of the setting whose scratch heads are in SCR2).
import os, sys, math
here = os.path.dirname(os.path.abspath(__file__)); b7 = open(os.path.join(here, "b7827.why.py")).read().split("\n")
k0 = next(i for i, l in enumerate(b7) if l.startswith("import os, sys, math")); k1 = next(i for i, l in enumerate(b7) if l.startswith("for name, spec in ((k[5:]"))
exec("\n".join(b7[k0 + 1:k1]))
import json as _json
out = {"what": "B7907 4: the laugh's sum from one still, the felt's light and the gate's floor read at rest and carried by place; beside the drawn laugh stills; the same solve at rest as a check"}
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
