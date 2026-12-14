# B7907 4: the laugh's layout is off the skin on the jaw (b7907.laughseen.py: 9 px right, 8 up, film). HOW FAR by band, and WHAT IT CHANGES. For each tier's
# laugh pair (the twin, the drawn M): the whole-px move (within 14 each way) of the laid paint that fits the seen paint best, on the JAW band (rest place
# y -0.165 to -0.085) and on the CHEEK band (y -0.085 to -0.015); then each box's px with the layout as laid and with it moved by its band's move (the
# under box moves with the jaw's): the share laid painted but seen unpainted (jaw: laid under 0.90, seen over 0.95; cheek: laid over 1.25, seen under
# 1.10); and THE MEASURE's four of the drawn still and of the twin, as laid and as moved. A whole-px move of a band is a first mend, NOT the skin's true
# place: the jaw turns and drops in a laugh. Pushed BEFORE it is run. No start, no test, no line typed; one json. usage: as b7907.laughsum.py's.
import os, sys, math
here = os.path.dirname(os.path.abspath(__file__)); b7 = open(os.path.join(here, "b7827.why.py")).read().split("\n")
k0 = next(i for i, l in enumerate(b7) if l.startswith("import os, sys, math")); k1 = next(i for i, l in enumerate(b7) if l.startswith("for name, spec in ((k[5:]"))
exec("\n".join(b7[k0 + 1:k1]))
import json as _json
out = {"what": "B7907 4: the laugh's layout moved to where the paint is seen: the move by band (jaw, cheek), the boxes' px after it, the measure's four as laid and as moved"}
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
def fitband(tier, mp, St, Sd, ylo, yhi):
    R = (mp["sp"] > 0.5) & (mp["x"] > 0.0) & (mp["x"] < 0.115) & (mp["y"] > ylo) & (mp["y"] < yhi) & (St.max(2) < 254.5) & (Sd.max(2) < 254.5) & (St[:, :, 1] >= 40)
    mkR_ = mkof(mp)[R]; fr = paintf(tier, mp, R)[:, 0]; sr = un(backl(lin(Sd))[R], mkR_)[:, 0] / np.maximum(un(backl(lin(St))[R], mkR_)[:, 0], 1e-9)
    ii, jj = np.nonzero(R); i0, i1, j0, j1 = ii.min() - 16, ii.max() + 17, jj.min() - 16, jj.max() + 17; A = np.full((i1 - i0, j1 - j0), np.nan); B = A.copy(); A[ii - i0, jj - j0] = fr; B[ii - i0, jj - j0] = sr
    res = {}
    for dy in range(-14, 15):
        for dx in range(-14, 15):
            As = np.roll(A, (dy, dx), (0, 1)); both = ~np.isnan(As) & ~np.isnan(B)
            if both.sum() >= 0.6 * R.sum(): res[(dx, dy)] = float(np.abs(As[both] - B[both]).mean())
    best = min(res, key=res.get)
    return best, {"px of the band read": int(R.sum()), "the move of the laid paint that fits the seen best: px right, px down": [int(best[0]), int(best[1])], "mean miss, seen less laid, red: at no move; at the best move": r4([res[(0, 0)], res[best]]),
                  "the best move sits at the edge of the 14 px searched": bool(max(abs(best[0]), abs(best[1])) == 14)}
def moved(mp, mv, shape): return {k: (np.roll(a, (mv[1], mv[0]), (0, 1)) if getattr(a, "shape", None) == shape else a) for k, a in mp.items()}
for tier in ("film", "rough"):
    lp = arg["LF"] if tier == "film" else arg["LR"]; ride_, mpL, infoL = carry(lp); St, Sd = rd(lp), rd(arg["D." + tier + "Laugh"]); shp = St.shape[:2]; o = {}
    mvJ, o["the JAW band"] = fitband(tier, mpL, St, Sd, -0.165, -0.085); mvC, o["the CHEEK band"] = fitband(tier, mpL, St, Sd, -0.085, -0.015)
    mpJ, mpC = moved(mpL, mvJ, shp), moved(mpL, mvC, shp); lays = {"as laid": (mpL, mpL, mpL), "moved (cheek by the cheek band's, jaw and under by the jaw band's)": (mpC, mpJ, mpJ), "moved, the jaw and under alone": (mpL, mpJ, mpJ)}
    for ln, mps in lays.items():
        pxD, pxT, ob = [], [], {}
        for (bn, _), mpb in zip(boxes(mpL), mps):
            m = dict(boxes(mpb))[bn]; ok = m & (St.max(2) < 254.5) & (Sd.max(2) < 254.5); mk = mkof(mpb)[ok]; f = paintf(tier, mpb, ok)[:, 0]
            seen = un(backl(lin(Sd))[ok], mk)[:, 0] / np.maximum(un(backl(lin(St))[ok], mk)[:, 0], 1e-9); pxD.append(Sd[ok].astype(np.float64)); pxT.append(St[ok].astype(np.float64))
            bad = ((f < 0.90) & (seen > 0.95)) if bn == "jaw" else ((f > 1.25) & (seen < 1.10)) if bn == "cheek" else np.zeros(len(f), bool)
            ob[bn + ": px in the box; read; share laid painted but seen unpainted; the seen paint on red, median; the laid, median"] = [int(m.sum()), int(ok.sum())] + r4([bad.mean(), np.median(seen), np.median(f)])
        ob["THE MEASURE of the DRAWN (M): one, two, three lightness, three red over green"] = r4(np.array(four(*[kept(v) for v in pxD])))
        ob["THE MEASURE of the TWIN: the same"] = r4(np.array(four(*[kept(v) for v in pxT])))
        o[ln] = ob; print(tier, "LAUGH", ln, "|", _json.dumps(ob))
    for k in ("the JAW band", "the CHEEK band"): print(tier, "LAUGH", k, "|", _json.dumps(o[k]))
    a0, a1 = o["as laid"], o["moved (cheek by the cheek band's, jaw and under by the jaw band's)"]
    for k in ("THE MEASURE of the DRAWN (M): one, two, three lightness, three red over green", "THE MEASURE of the TWIN: the same"): o["moved less as laid, " + k.split(":")[0]] = r4(np.array(a1[k]) - np.array(a0[k])); print(tier, "LAUGH moved less as laid,", k.split(":")[0], "|", o["moved less as laid, " + k.split(":")[0]])
    out[tier + "Laugh"] = o
_json.dump(out, open(sys.argv[2], "w"), indent=1)
