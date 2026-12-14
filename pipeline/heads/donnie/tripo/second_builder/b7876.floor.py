# B7876 6, my own list ("why 0.14"): the gate's FLOOR READ, in film, at rest, by file: both lights that are not direct by the light's file (fill, line 967,
# and the lamp's bounce, line 969: each a hemisphere light) have a kept still with that light at 0 (H and N of B7355; the same tree, head file and seat as
# A and F0, by their records). Floor on a px = (A less N) + (A less H), lightness, the knee undone. NO fitted number. Then b7869.sumsfilm.py's sum with that
# floor, beside the drawn MF. Pushed BEFORE it is run. No start, no test, no line typed, nothing painted, no setting chosen; writes only its json.
# usage: as b7847.felt.py's with N=, H=, T=, FM= (B7355's stills) and B2=.
import os, sys, math
here = os.path.dirname(os.path.abspath(__file__)); b7 = open(os.path.join(here, "b7827.why.py")).read().split("\n")
k0 = next(i for i, l in enumerate(b7) if l.startswith("import os, sys, math")); k1 = next(i for i, l in enumerate(b7) if l.startswith("for name, spec in ((k[5:]"))
exec("\n".join(b7[k0 + 1:k1]))
import json as _json
out = {"what": "B7876 6, own list: the gate's floor read in film at rest as the bounce and the fill by their own kept stills; the sum with that floor beside the drawn; no fitted number"}
mp_ = {k: a.astype(np.float32) for k, a in LAY.items()}; spm = mp_["sp"] > 0.5; nr_ = ~(mp_["rep"] > 0.5)
NM = ("A", "DRAWN.filmRest", "F0", "N", "H", "T", "FM", "B2"); SS = {k: rd(arg[k]) for k in NM}; PP = {k: backl(lin(v)) for k, v in SS.items()}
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
ROWS = ["the plain paint laid", "the knee and the gate, floor = the BOUNCE and the FILL as read, px by px (no fitted number)", "the knee and the gate, floor = the bounce alone, px by px", "the knee and the gate, floor 0.13 (a FIT, CHECK)", "the knee and the gate, floor 0.14 (a FIT, CHECK)", "as DRAWN"]
V = {k: [] for k in ROWS}
for bn, m in (("cheek", spm & inbox(mp_["x"], mp_["y"], BB)), ("jaw", spm & inbox(mp_["x"], mp_["y"], CB) & nr_), ("under", spm & inbox(mp_["x"], mp_["y"], TB) & nr_)):
    ok = m.copy()
    for k in NM: ok = ok & (SS[k].max(2) < 254.5)
    d, j = kd.query(np.stack([mp_["x"][ok], mp_["y"][ok], mp_["z"][ok]], 1))
    ty = np.clip((cu[j, 1] * Ht).astype(int), 0, Ht - 1); tx = np.clip((cu[j, 0] * Wt).astype(int), 0, Wt - 1); f = Ln[ty, tx] / np.maximum(La[ty, tx], 1e-6); mk = MK[ok]
    def un(p):
        q = p.max(1); P = unpress(q, mk); return p * (P / np.maximum(q, 1e-9))[:, None]
    U = {k: un(PP[k][ok]) for k in NM}; t = PP["A"][ok]; sD = SS["DRAWN.filmRest"][ok].astype(np.float64); tu, t0u = U["A"], U["F0"]; Ft = tu - t0u; base0 = f * t0u; Yb = t0u @ W; fY = (base0 @ W) / np.maximum(Yb, 1e-9)
    yN, yH, yB2, yT, yFM = (tu - U["N"]) @ W, (tu - U["H"]) @ W, (U["B2"] - tu) @ W, (tu - U["T"]) @ W, (tu - U["FM"]) @ W; fl = yN + yH
    Y0 = PP["F0"][ok] @ W; q = np.quantile(Y0, [1 / 3, 2 / 3]); TH = (("darkest", Y0 <= q[0]), ("middle", (Y0 > q[0]) & (Y0 <= q[1])), ("lightest", Y0 > q[1])); md = lambda v: r4([np.median(v)] + [np.median(v[k_]) for _, k_ in TH])
    pk = lambda pre: pre * press(pre.max(1), mk)[:, None]
    def gate(c):
        L = np.clip(Yb - c, 0, None); s0, s1 = gs(L), gs(L * fY); well = s0 >= 0.05; shut = L >= 0.24
        op = np.median((Ft[well] / s0[well, None]) / np.maximum(t0u[well], 1e-9), 0) if well.sum() >= 10 else np.full(3, np.nan)
        fe = np.where(well[:, None], Ft * (s1 / np.maximum(s0, 1e-9))[:, None], Ft + t0u * op * (s1 - s0)[:, None]); return lev(pk(base0 + f * fe)), [int(shut.sum()), int((Ft[shut] @ W > 0.02 * (tu[shut] @ W)).sum())]
    PLl = lev(f * t); V[ROWS[0]].append(PLl); res = {}
    for k, c in zip(ROWS[1:5], (fl, yN, 0.13, 0.14)):
        v, sh = gate(c); V[k].append(v); res[k] = [round(lum(v.mean(0)) / lum(PLl.mean(0)), 4), sh]
    V["as DRAWN"].append(sD)
    o = {"px in the box; read (unburnt in all eight stills)": [int(m.sum()), int(ok.sum())],
         "lightness on the px, the knee undone: median of the box; of its thirds (darkest, middle, lightest by the light with the felt at 0)": {
             "the bounce (A less N)": md(yN), "the bounce again (B2 less A), CHECK": md(yB2), "the fill (A less H)": md(yH), "the bounce and the fill: THE FLOOR READ": md(fl), "the light with the felt at 0": md(Yb),
             "what is left (the light with the felt at 0 less the floor read)": md(Yb - fl), "the top (A less T) and the man's fill (A less FM), added": md(yT + yFM)},
         "box means: the bounce by N over the bounce by B2; the fill over the bounce": [round(float(yN.mean() / yB2.mean()), 4), round(float(yH.mean() / yN.mean()), 4)],
         "px where the fill reads under 0; where the floor read is over the light with the felt at 0": [int((yH < 0).sum()), int((fl > Yb).sum())],
         "DRAWN over the plain paint laid, lightness in LEVELS": round(lum(sD.mean(0)) / lum(PLl.mean(0)), 4), "the model over the plain paint laid, lightness in LEVELS; [px the gate would hold shut; of those, showing felt]": res}
    out[bn] = o
    for k_, v_ in o.items(): print(bn, "|", k_, "|", _json.dumps(v_))
M = {k: np.array(four(*[kept(v) for v in V[k]])) for k in ROWS}
for k in ROWS:
    out[k] = {"THE MEASURE: one, two, three lightness, three red over green": r4(M[k]), "less as DRAWN": r4(M[k] - M["as DRAWN"]), "the largest miss of the four": round(float(np.abs(M[k] - M["as DRAWN"]).max()), 4)}
    print(k, "|", _json.dumps(out[k]))
_json.dump(out, open(sys.argv[2], "w"), indent=1)
