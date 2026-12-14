# B7827 1: THE KNEE UNDONE BY SUM ON THE KEPT STILLS A, B2, G4 (film at rest). Rule and forecasts F190 to F193 in B7827_1_0.
# Pushed BEFORE it is run. It starts nothing, runs no test, types no line, makes no head file, paints nothing, opens NO copy
# and writes only its json. Loader and boxes are b7809.bounce.py's (its lines up to the CHECK), run with that tool's arguments.
# The knee by file (src/world/lights.ts 1422 to 1424, read only): mask x 1 to 0.048, 0 from 0.064; y 0 at -0.155, 1 from
# -0.136 to -0.074, 0 from -0.064; z NOT READ on the px, taken as 1. Peak over 0.550: new = 0.550 + over / (1 + 2.2 over),
# all channels times mix(1, new / peak, mask). Scale: px before tone = scale times the shader's sum (NOT KNOWN; a grid).
import os, sys
here = os.path.dirname(os.path.abspath(__file__)); b9 = open(os.path.join(here, "b7809.bounce.py")).read().split("\n")
q0 = next(i for i, l in enumerate(b9) if l.startswith("import os, sys")); q1 = next(i for i, l in enumerate(b9) if l.startswith("chk = {}"))
exec("\n".join(b9[q0:q1]))
out["what"] = "B7827 1: the knee of the light's file undone by sum on the kept stills A, B2, G4; whether it bites as the page stands; what it does to a paint factor on the jaw; no start, nothing painted, no copy opened, nothing proposed in the light's file"
r4 = lambda v: [round(float(t), 4) for t in np.atleast_1d(v)]
def sm(a, b, v):
    t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
MK = (1 - sm(0.048, 0.064, np.abs(mpA["x"]))) * sm(-0.155, -0.136, mpA["y"]) * (1 - sm(-0.074, -0.064, mpA["y"]))
K0, KS = 0.550, 2.200
def press(P, m):
    o = np.maximum(P - K0, 0); new = K0 + o / (1 + o * KS); return np.where((P > K0) & (m > 1e-4), (1 - m) + m * new / np.maximum(P, 1e-9), 1.0)
def unpress(q, m):
    lo = q.copy(); hi = np.maximum(q, K0) + 50.0
    for _ in range(70):
        mid = (lo + hi) / 2; under = mid * press(mid, m) < q; lo = np.where(under, mid, lo); hi = np.where(under, hi, mid)
    return (lo + hi) / 2
def undo(S, m, k):
    q = S[m].max(-1) / k; mk = MK[m]; P = unpress(q, mk); past = P > q + 40.0; return S[m] * (P / np.maximum(q, 1e-9))[:, None], q, P, past
out["the mask on the boxes (z taken as 1): mean, least, most"] = {nm: r4([MK[m].mean(), MK[m].min(), MK[m].max()]) for nm, m in zip(BN, MA)}; print(json.dumps(out["the mask on the boxes (z taken as 1): mean, least, most"]))
def read(k):
    o = {}
    for nm, m in zip(BN, MA):
        (a, qa, Pa, xa), (b, qb, Pb, xb), (g, qg, Pg, xg) = undo(pA, m, k), undo(pB, m, k), undo(pG, m, k); ok = ~(xa | xb | xg)
        u1 = (b[ok] - a[ok]).mean(0); u2 = ((g[ok] - a[ok]) / KG).mean(0); mk = MK[m]
        o[nm] = {"U from G4 over U from B2, by channel": r4(u2 / u1), "greatest miss from 1.00": round(float(np.abs(u2 / u1 - 1).max()), 4), "px past the knee's ceiling, left out": int((~ok).sum()),
                 "share of px the knee BITES: A, B2, G4": r4([((q > K0) & (mk > 1e-4)).mean() for q in (qa, qb, qg)]), "the knee's factor on A's px: mean, least": r4([(qa / np.maximum(Pa, 1e-9)).mean(), (qa / np.maximum(Pa, 1e-9)).min()]),
                 "A's peak channel before tone over the scale: least, median, most": r4([qa.min(), np.median(qa), qa.max()])}
    return o
asread = {}
for nm, m in zip(BN, MA):
    u1 = (pB[m] - pA[m]).mean(0); u2 = ((pG[m] - pA[m]) / KG).mean(0); asread[nm] = {"U from G4 over U from B2, by channel": r4(u2 / u1), "greatest miss from 1.00": round(float(np.abs(u2 / u1 - 1).max()), 4)}
out["as read, nothing undone"] = asread; print("as read", json.dumps(asread))
SC = [round(0.50 + 0.05 * i, 2) for i in range(31)]; rows = {}; best = None
for k in SC:
    o = read(k); rows["scale %.2f" % k] = o; worst = max(o["jaw"]["greatest miss from 1.00"], o["under the jaw"]["greatest miss from 1.00"])
    if best is None or worst < best[1]: best = (k, worst)
    print("scale %.2f" % k, "jaw", o["jaw"]["U from G4 over U from B2, by channel"], "under", o["under the jaw"]["U from G4 over U from B2, by channel"], "worst", worst, "cheek", o["cheek"]["greatest miss from 1.00"], "outer", o["outer"]["greatest miss from 1.00"])
out["the knee undone, by scale"] = rows; out["the scale with the least greatest miss on the two boxes, and that miss"] = [best[0], best[1]]; out["SHOWN (all six within 0.03 at one scale)"] = bool(best[1] <= 0.03)
print(json.dumps({"best": best, "SHOWN": bool(best[1] <= 0.03)})); print("scale 1.00", json.dumps(rows["scale 1.00"])); print("best", json.dumps(rows["scale %.2f" % best[0]]))
# ---- PAINT: a factor laid before the knee (true) beside the same factor laid after it (plain), on A
PF = {"jaw 0.85, 1.00": (0.85, 1.0, 1.0), "jaw 0.875, 0.9875": (0.875, 0.9875, 0.9875), "0.80 flat": (0.8, 0.8, 0.8), "1.20 flat": (1.2, 1.2, 1.2)}; pt = {}
for k in sorted({1.0, best[0]}):
    o = {}
    for nm, m in zip(BN[1:3], MA[1:3]):
        a, qa, Pa, xa = undo(pA, m, k); ok = ~xa; mk = MK[m][ok]; o[nm] = {}
        for pn, f in PF.items():
            f = np.array(f); t = a[ok] * f; true = t * press(t.max(-1) / k, mk)[:, None]; plain = pA[m][ok] * f
            lt = lambda px: float(kept(encf(fwd(px))) @ W); rg = lambda px: float(kept(encf(fwd(px)))[0] / kept(encf(fwd(px)))[1])
            o[nm][pn] = {"lightness (levels, dark px out): true, plain, true over plain": r4([lt(true), lt(plain), lt(true) / lt(plain)]), "red over green: true, plain, true over plain": r4([rg(true), rg(plain), rg(true) / rg(plain)])}
    pt["scale %.2f" % k] = o; print("paint, scale %.2f" % k, json.dumps(o))
out["PAINT on A: a factor before the knee (true) beside after it (plain)"] = pt
json.dump(out, open(fout, "w"), indent=1); print("seconds", round(time.time() - t0, 1))
