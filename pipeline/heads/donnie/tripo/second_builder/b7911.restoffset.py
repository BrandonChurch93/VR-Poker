# B7911 2: the figures of 2:40 PM (the lamp's bounce, lightness, median of the box, the knee undone: rough cheek 0.1008, jaw 0.1155; film cheek 0.1005, jaw
# 0.1160) were read AT REST. By the paint the rest layout sits 1 px right of the skin (the laid paint fits the seen best moved 1 px left, 0 down, film and
# rough). WHAT THAT DOES TO THEM: the same medians (the still less its twin with the bounce at 0, px before tone, the knee undone, lightness) on the three
# boxes with the rest layout as laid and moved 1 px left, and, for scale, 1 px right, 1 up, 1 down, 2 left. Film: A less N. Rough: SR less SRN.
# Pushed BEFORE it is run. No start, no test, no line typed; one json. usage: as b7907.laughsum.py's.
import os, sys, math
here = os.path.dirname(os.path.abspath(__file__)); b7 = open(os.path.join(here, "b7827.why.py")).read().split("\n")
k0 = next(i for i, l in enumerate(b7) if l.startswith("import os, sys, math")); k1 = next(i for i, l in enumerate(b7) if l.startswith("for name, spec in ((k[5:]"))
exec("\n".join(b7[k0 + 1:k1]))
import json as _json
out = {"what": "B7911 2: the bounce's lightness medians at rest (mailed 2:40 PM: rough cheek 0.1008, jaw 0.1155; film 0.1005, 0.1160) with the rest layout as laid and moved by whole px"}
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
def moved(mp, mv, shape): return {k: (np.roll(a, (mv[1], mv[0]), (0, 1)) if getattr(a, "shape", None) == shape else a) for k, a in mp.items()}
MOVES = [("as laid", (0, 0)), ("moved 1 px LEFT (what the paint gives at rest)", (-1, 0)), ("moved 1 px right", (1, 0)), ("moved 1 px up", (0, -1)), ("moved 1 px down", (0, 1)), ("moved 2 px left", (-2, 0))]
for tier in ("film", "rough"):
    if tier == "film": mpR, pT, pN = {k: a.astype(np.float32) for k, a in LAY.items()}, arg["A"], arg["N"]
    else: ride_, mpR, info_ = carry(arg["RSR"]); pT, pN = arg["RSR"], arg["RSRN"]
    ST, SN = rd(pT), rd(pN); o = {}
    for mn, mv in MOVES:
        mp = moved(mpR, mv, ST.shape[:2]); ob = {}
        for bn, m in boxes(mp):
            ok = m & (ST.max(2) < 254.5) & (SN.max(2) < 254.5); mk = mkof(mp)[ok]; bo = (un(backl(lin(ST))[ok], mk) - un(backl(lin(SN))[ok], mk)) @ W
            ob[bn + ": px read; the bounce's lightness, median; mean"] = [int(ok.sum())] + r4([np.median(bo), bo.mean()])
        o[mn] = ob; print(tier, mn, "|", _json.dumps(ob))
    out[tier] = o
_json.dump(out, open(sys.argv[2], "w"), indent=1)
