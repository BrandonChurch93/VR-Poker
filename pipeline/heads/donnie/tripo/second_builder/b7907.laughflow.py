# B7907 4: the laugh's layout is off the skin on the jaw and a whole-px move does not mend it (b7907.laughmove.py). WAYS TO CARRY the rest layout into
# the laugh, each SCORED by where M's paint is seen (the drawn px over the twin's px on red, px before tone, the knee undone): the ride alone (no flow);
# the flow as now (DIS medium on CLAHE grey); DIS on plain grey; DIS fast; DIS ultrafast; DIS with finer and with coarser patches; Farneback at two
# windows; and the flow run on the DRAWN stills (M's rest to M's laugh: the paint itself as texture). For each way, film and rough: the JAW patch's
# overlap (px laid painted, factor on red under 0.90, AND seen painted, under 0.93, over px laid OR seen painted, on the head's px with the twin's
# green 40 or over); the CHEEK patch's the same (laid over 1.25, seen over 1.20); the jaw box's share laid painted but seen unpainted; the measure's
# four of the drawn and of the twin. At rest, the way as now, as a yardstick. THE PICK, ruled before the run: the way with the highest jaw overlap on
# film's laugh; rough's and the cheek's are then CHECKS, not picks. Pushed BEFORE it is run. No start, no test, no line typed; one json.
# usage: as b7907.laughsum.py's.
import os, sys, math
here = os.path.dirname(os.path.abspath(__file__)); b7 = open(os.path.join(here, "b7827.why.py")).read().split("\n")
k0 = next(i for i, l in enumerate(b7) if l.startswith("import os, sys, math")); k1 = next(i for i, l in enumerate(b7) if l.startswith("for name, spec in ((k[5:]"))
exec("\n".join(b7[k0 + 1:k1]))
import json as _json
out = {"what": "B7907 4: ways to carry the layout into the laugh, each scored by where M's paint is SEEN: the jaw patch's and the cheek patch's overlap, the jaw box's wrong px, the measure's four"}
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
disP = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); disFa = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_FAST); disU = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_ULTRAFAST)
disFine = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); disFine.setFinestScale(0); disFine.setPatchSize(12); disFine.setPatchStride(3)
disCo = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); disCo.setPatchSize(16); disCo.setPatchStride(4)
cl = lambda g: clahe.apply(g)
WAYS = [("the ride alone (no flow)", None, False), ("AS NOW: DIS medium on CLAHE grey", lambda t, s_: disP.calc(cl(t), cl(s_), None), False), ("DIS medium on plain grey", lambda t, s_: disP.calc(t, s_, None), False),
        ("DIS fast on CLAHE grey", lambda t, s_: disFa.calc(cl(t), cl(s_), None), False), ("DIS ultrafast on CLAHE grey", lambda t, s_: disU.calc(cl(t), cl(s_), None), False),
        ("DIS medium, finest scale 0, patch 12, stride 3, CLAHE", lambda t, s_: disFine.calc(cl(t), cl(s_), None), False), ("DIS medium, patch 16, stride 4, CLAHE", lambda t, s_: disCo.calc(cl(t), cl(s_), None), False),
        ("Farneback, window 25, CLAHE", lambda t, s_: cv2.calcOpticalFlowFarneback(cl(t), cl(s_), None, 0.5, 6, 25, 5, 7, 1.5, 0), False), ("Farneback, window 45, CLAHE", lambda t, s_: cv2.calcOpticalFlowFarneback(cl(t), cl(s_), None, 0.5, 6, 45, 5, 7, 1.5, 0), False),
        ("on the DRAWN stills (M's paint as texture): DIS medium on CLAHE grey", lambda t, s_: disP.calc(cl(t), cl(s_), None), True), ("on the DRAWN stills: DIS medium on plain grey", lambda t, s_: disP.calc(t, s_, None), True)]
def score(tier, mp, St, Sd):
    R = (mp["skin"] > 0.5) & (St.max(2) < 254.5) & (Sd.max(2) < 254.5) & (St[:, :, 1] >= 40); mk = mkof(mp)[R]; f = paintf(tier, mp, R)[:, 0]
    seen = un(backl(lin(Sd))[R], mk)[:, 0] / np.maximum(un(backl(lin(St))[R], mk)[:, 0], 1e-9); lj, sj, lc, sc = f < 0.90, seen < 0.93, f > 1.25, seen > 1.20
    ob = {"head px read": int(R.sum()), "JAW patch: px laid painted, px seen painted, OVERLAP": [int(lj.sum()), int(sj.sum()), round(float((lj & sj).sum() / max((lj | sj).sum(), 1)), 4)],
          "CHEEK patch: the same": [int(lc.sum()), int(sc.sum()), round(float((lc & sc).sum() / max((lc | sc).sum(), 1)), 4)]}
    pxD, pxT = [], []
    for bn, m in boxes(mp):
        ok = m & (St.max(2) < 254.5) & (Sd.max(2) < 254.5); mkb = mkof(mp)[ok]; fb = paintf(tier, mp, ok)[:, 0]; sb = un(backl(lin(Sd))[ok], mkb)[:, 0] / np.maximum(un(backl(lin(St))[ok], mkb)[:, 0], 1e-9)
        pxD.append(Sd[ok].astype(np.float64)); pxT.append(St[ok].astype(np.float64))
        if bn == "jaw": ob["jaw box: px read; share laid painted but seen unpainted (over 0.95); the seen paint on red, median"] = [int(ok.sum())] + r4([((fb < 0.90) & (sb > 0.95)).mean(), np.median(sb)])
        if bn == "cheek": ob["cheek box: px read; share laid painted but seen unpainted (under 1.10); the seen paint on red, median"] = [int(ok.sum())] + r4([((fb > 1.25) & (sb < 1.10)).mean(), np.median(sb)])
        if bn == "under": ob["under box: px read"] = int(ok.sum())
    ob["THE MEASURE of the DRAWN (M): one, two, three lightness, three red over green"] = r4(np.array(four(*[kept(v) for v in pxD]))); ob["THE MEASURE of the TWIN: the same"] = r4(np.array(four(*[kept(v) for v in pxT])))
    return ob
for tier in ("film", "rough"):
    o = {}
    if tier == "film": mpR, rT, rD = {k: a.astype(np.float32) for k, a in LAY.items()}, arg["A"], arg["D.filmRest"]
    else: ride_, mpR, info_ = carry(arg["RSR"]); rT, rD = arg["RSR"], arg["D.roughRest"]
    o["AT REST, the way as now (yardstick)"] = score(tier, mpR, rd(rT), rd(rD)); print(tier, "REST as now |", _json.dumps(o["AT REST, the way as now (yardstick)"]))
    lp, ld = (arg["LF"], arg["D.filmLaugh"]) if tier == "film" else (arg["LR"], arg["D.roughLaugh"]); St, Sd = rd(lp), rd(ld); Mh, infoh = hop(arg["A"], lp, skin)
    ridel = {k: cv2.warpAffine(a.astype(np.float32), Mh, (Ww, Hh), flags=cv2.INTER_NEAREST) for k, a in LAY.items()}
    for wn, fn, drawn in WAYS:
        if fn is None: mp = ridel; mg = [0.0, 0.0]
        else:
            flw = fn(gray(ld if drawn else lp), cv2.warpAffine(gray(arg["D.filmRest"] if drawn else arg["A"]), Mh, (Ww, Hh))); mp = {k: cv2.remap(a, xx + flw[..., 0], yy + flw[..., 1], cv2.INTER_NEAREST) for k, a in ridel.items()}
            mg = r4(np.quantile(np.hypot(flw[..., 0], flw[..., 1])[mp["skin"] > 0.5], [0.5, 0.9]))
        ob = score(tier, mp, St, Sd); ob["the flow past the ride on the head's px: median, nine tenths (px)"] = mg; o[wn] = ob; print(tier, "LAUGH", wn, "|", _json.dumps(ob))
    out[tier] = o
pick = max((w[0] for w in WAYS), key=lambda w: out["film"][w]["JAW patch: px laid painted, px seen painted, OVERLAP"][2]); out["THE PICK (highest jaw overlap on film's laugh)"] = pick; print("PICK |", pick)
_json.dump(out, open(sys.argv[2], "w"), indent=1)
