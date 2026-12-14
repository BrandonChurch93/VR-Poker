# B7876 6, my own list: A TRIAL, by file, of the whole sum (the paint under each px; the grade's mask, lights.ts 1463; the lip knee; the felt's gate with its
# floor READ as the bounce and the fill) on a drawn still the sum has NOT seen: film, at rest. From the twin A, F0, N, H and the changed paint or grade alone
# it makes the boxes and THE MEASURE's four numbers, and sets them beside the drawn still. NO fitted number. Pushed BEFORE it is run, with its forecasts.
# No start, no test, no line typed, nothing painted, no setting chosen; writes only its json.
# usage: as b7876.floor.py's (A, F0, N, H, DRAWN.filmRest) with PAINT=<a film scratch glb> or none, and GRADE1=r,g,b (factors on the shipped grade) or off or none.
import os, sys, math
here = os.path.dirname(os.path.abspath(__file__)); b7 = open(os.path.join(here, "b7827.why.py")).read().split("\n")
k0 = next(i for i, l in enumerate(b7) if l.startswith("import os, sys, math")); k1 = next(i for i, l in enumerate(b7) if l.startswith("for name, spec in ((k[5:]"))
exec("\n".join(b7[k0 + 1:k1]))
import json as _json
out = {"what": "B7876 6, own list: a trial of the whole sum (paint, the grade's mask, the knee, the gate at the floor read) on a drawn still it has not seen; film, rest; no fitted number", "the drawn still": arg["DRAWN.filmRest"], "PAINT": arg.get("PAINT", "none"), "GRADE1": arg.get("GRADE1", "none")}
mp_ = {k: a.astype(np.float32) for k, a in LAY.items()}; spm = mp_["sp"] > 0.5; nr_ = ~(mp_["rep"] > 0.5)
NM = ("A", "DRAWN.filmRest", "F0", "N", "H"); SS = {k: rd(arg[k]) for k in NM}; PP = {k: backl(lin(v)) for k, v in SS.items()}
La, _Ln_unused, _n8, Ht, Wt = PIC["film"]; kd, cu = KD["film"]
def paintlin(path):
    g_, b_ = glbio.load(path); D_ = glbio.read_draw(g_, b_, "head"); i_ = g_["textures"][g_["materials"][D_["prim"]["material"]]["pbrMetallicRoughness"]["baseColorTexture"]["index"]]["source"]
    return lin(np.asarray(Image.open(io.BytesIO(glbio.image_bytes(g_, b_, i_))).convert("RGB")).astype(np.float64))
Lnew = paintlin(arg["PAINT"]) if arg.get("PAINT", "none") != "none" else La; assert Lnew.shape == La.shape
G0 = np.array([1.92, 2.48, 2.28]); g1 = arg.get("GRADE1", "none"); G1 = np.ones(3) if g1 == "off" else (G0 if g1 == "none" else G0 * np.array([float(t) for t in g1.split(",")]))
MBX = np.array([0.0, -0.084, 0.010, 0.036, 0.012, 0.018])
gs = lambda L: (lambda q: q * q * (3 - 2 * q))(np.clip((0.24 - L) / (0.24 - 0.015), 0, 1)); lev = lambda p: encf(fwd(p))
def ks(a, b, v):
    t_ = np.clip((v - a) / (b - a), 0, 1); return t_ * t_ * (3 - 2 * t_)
def gmask(p, x_, y_, z_):
    keep = 1 - ks(0.75, 1.15, np.linalg.norm((np.stack([x_, y_, z_], 1) - MBX[:3]) / MBX[3:], axis=1)); return ks(0.14, 0.26, p @ W) * ks(0.03, 0.09, p[:, 0] - p[:, 2]) * (1 - keep)
MK = (1 - ks(0.048, 0.064, np.abs(mp_["x"]))) * ks(-0.155, -0.136, mp_["y"]) * (1 - ks(-0.074, -0.064, mp_["y"])); K0, KS = 0.550, 2.200
def press(P, m):
    o = np.maximum(P - K0, 0); new = K0 + o / (1 + o * KS); return np.where((P > K0) & (m > 1e-4), (1 - m) + m * new / np.maximum(P, 1e-9), 1.0)
def unpress(q, m):
    lo = q.copy(); hi = np.maximum(q, K0) + 50.0
    for _ in range(70):
        mid = (lo + hi) / 2; under = mid * press(mid, m) < q; lo = np.where(under, mid, lo); hi = np.where(under, hi, mid)
    return (lo + hi) / 2
ROWS = ["the twin A, nothing changed", "the plain factor (the paint's change; the grade's change taken whole)", "with the grade's mask", "the mask and the knee", "the mask, the knee and the gate at the floor READ (THE WHOLE SUM)", "as DRAWN"]
V = {k: [] for k in ROWS}
for bn, m in (("cheek", spm & inbox(mp_["x"], mp_["y"], BB)), ("jaw", spm & inbox(mp_["x"], mp_["y"], CB) & nr_), ("under", spm & inbox(mp_["x"], mp_["y"], TB) & nr_)):
    ok = m.copy()
    for k in NM: ok = ok & (SS[k].max(2) < 254.5)
    x_, y_, z_ = mp_["x"][ok], mp_["y"][ok], mp_["z"][ok]; d, j = kd.query(np.stack([x_, y_, z_], 1))
    ty = np.clip((cu[j, 1] * Ht).astype(int), 0, Ht - 1); tx = np.clip((cu[j, 0] * Wt).astype(int), 0, Wt - 1); a, n = La[ty, tx], Lnew[ty, tx]; mk = MK[ok]
    go, gn = gmask(a, x_, y_, z_), gmask(n, x_, y_, z_); fp = (n / np.maximum(a, 1e-6)) * (G1 / G0)[None, :]; f = (n * (1 + (G1 - 1)[None, :] * gn[:, None])) / np.maximum(a * (1 + (G0 - 1)[None, :] * go[:, None]), 1e-6)
    def un(p):
        q = p.max(1); P = unpress(q, mk); return p * (P / np.maximum(q, 1e-9))[:, None]
    t = PP["A"][ok]; tu, t0u, uN, uH = un(t), un(PP["F0"][ok]), un(PP["N"][ok]), un(PP["H"][ok]); sD, sT = SS["DRAWN.filmRest"][ok].astype(np.float64), SS["A"][ok].astype(np.float64)
    Ft = tu - t0u; base0 = f * t0u; Yb = t0u @ W; fY = (base0 @ W) / np.maximum(Yb, 1e-9); fl = (tu - uN) @ W + (tu - uH) @ W; pk = lambda pre: pre * press(pre.max(1), mk)[:, None]
    L = np.clip(Yb - fl, 0, None); s0, s1 = gs(L), gs(L * fY); well = s0 >= 0.05
    op = np.median((Ft[well] / s0[well, None]) / np.maximum(t0u[well], 1e-9), 0) if well.sum() >= 10 else np.full(3, np.nan)
    fe = np.where(well[:, None], Ft * (s1 / np.maximum(s0, 1e-9))[:, None], Ft + t0u * op * (s1 - s0)[:, None])
    R = {ROWS[0]: sT, ROWS[1]: lev(fp * t), ROWS[2]: lev(f * t), ROWS[3]: lev(pk(f * tu)), ROWS[4]: lev(pk(base0 + f * fe)), ROWS[5]: sD}
    for k in ROWS: V[k].append(R[k])
    rg = lambda v: float(v.mean(0)[0] / v.mean(0)[1]); mT = sT.mean(0)
    o = {"px in the box; read (unburnt in all five stills)": [int(m.sum()), int(ok.sum())],
         "the paint's change under the px (new over old, linear), mean r, g, b": r4(( n / np.maximum(a, 1e-6)).mean(0)),
         "the grade's mask: mean before, after; share of px under 0.99 before, after": r4([go.mean(), gn.mean(), (go < 0.99).mean(), (gn < 0.99).mean()]),
         "the whole factor with the mask, mean r, g, b": r4(f.mean(0)), "the gate: mean before, after": r4([s0.mean(), s1.mean()]),
         "the box over the twin's, in LEVELS: lightness; red over green": {k: [round(lum(R[k].mean(0)) / lum(mT), 4), round(rg(R[k]) / rg(sT), 4)] for k in ROWS[1:]}}
    w_, dr = o["the box over the twin's, in LEVELS: lightness; red over green"][ROWS[4]], o["the box over the twin's, in LEVELS: lightness; red over green"][ROWS[5]]
    o["THE WHOLE SUM less as DRAWN: lightness; red over green"] = [round(w_[0] - dr[0], 4), round(w_[1] - dr[1], 4)]; out[bn] = o
    for k_, v_ in o.items(): print(bn, "|", k_, "|", _json.dumps(v_))
M = {k: np.array(four(*[kept(v) for v in V[k]])) for k in ROWS}
for k in ROWS:
    out[k] = {"THE MEASURE: one, two, three lightness, three red over green": r4(M[k]), "less as DRAWN": r4(M[k] - M["as DRAWN"]), "the largest miss of the four": round(float(np.abs(M[k] - M["as DRAWN"]).max()), 4)}
    print(k, "|", _json.dumps(out[k]))
_json.dump(out, open(sys.argv[2], "w"), indent=1)
