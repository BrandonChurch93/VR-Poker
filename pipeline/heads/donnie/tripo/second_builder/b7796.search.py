# B7796 3 (iii) again and 4 (iv): both parts on my two copies (the side picture; the front picture's two faces) as placed and
# moved 4 px; a search over a second repaint ON PAPER (a factor a_r on the patch's red paint and a_g on its green and blue,
# from as it stood) for pairs that hold both parts in both cells of a tier. A SUM on my own files; rules and forecasts in
# B7796_2_0_THE_READS_THE_RULES_AND_THE_FORECASTS_BEFORE_THE_SEARCH_AND_THE_COPIES.md. Pushed BEFORE it is run. It starts
# nothing, runs no test, types no line, makes no head file, opens nothing inside references/approved and writes only its json.
# usage: as b7788.coarse.py's (its COPY args the same).
import os, sys
here = os.path.dirname(os.path.abspath(__file__)); b6 = open(os.path.join(here, "b7776.boxes.py")).read().split("\n")
j0 = next(i for i, l in enumerate(b6) if l.startswith("import io")); j1 = next(i for i, l in enumerate(b6) if l.startswith('out["cells"] = {}'))
exec("\n".join(b6[j0:j1]))
out = {"what": "B7796 3 (iii), 4 (iv): both parts on the copies as placed and moved 4 px; a search over a second repaint on paper; no start, no head file"}
encf = lambda c: np.where(np.clip(c, 0, 1) <= 0.0031308, np.clip(c, 0, 1) * 12.92, 1.055 * np.clip(c, 0, 1) ** (1 / 2.4) - 0.055) * 255.0
lumr = lambda mb, mc: float((np.asarray(mb) @ W) / (np.asarray(mc) @ W))
def parts(S, Bc, Cc):
    kB = Bc & (S[..., 1] >= 0.75 * np.median(S[Bc][:, 1])); kC = Cc & (S[..., 1] >= 0.75 * np.median(S[Cc][:, 1])); mb, mc = S[Bc].mean(0), S[Cc].mean(0); nb, nc = S[kB].mean(0), S[kC].mean(0)
    return {"one, every px": float((mb[0] / mb[1]) / (mc[0] / mc[1])), "one, dark px out": float((nb[0] / nb[1]) / (nc[0] / nc[1])), "two, every px": lumr(mb, mc), "two, dark px out": lumr(nb, nc), "red alone, dark px out": float(nb[0] / nc[0])}
# ---- (iv) the copies
ma = [float(t) for t in arg["MARKS_A"].split(",")]; rB = rect(Bm)["cols, rows (2 to 98 in 100)"]; rC = rect(Cm)["cols, rows (2 to 98 in 100)"]; out["copies"] = {}; RNG = {}
for name, spec in ((k[5:], c.split("|")) for k, c in arg.items() if k.startswith("COPY.")):
    mc_ = [float(t) for t in spec[1].split(",")]; C = rd(spec[0])
    def to(r):
        cx = sorted(int(round(mc_[2] + (c - ma[2]) / (ma[3] - ma[2]) * (mc_[3] - mc_[2]))) for c in r[0]); cy = sorted(int(round(mc_[0] + (c - ma[0]) / (ma[1] - ma[0]) * (mc_[1] - mc_[0]))) for c in r[1]); return cx, cy
    (bx_, by_), (cx_, cy_) = to(rB), to(rC)
    def read(db, dc):
        Bc = np.zeros(C.shape[:2], bool); Bc[by_[0] + db[1]:by_[1] + 1 + db[1], bx_[0] + db[0]:bx_[1] + 1 + db[0]] = True; Cc = np.zeros(C.shape[:2], bool); Cc[cy_[0] + dc[1]:cy_[1] + 1 + dc[1], cx_[0] + dc[0]:cx_[1] + 1 + dc[0]] = True
        return parts(C, Bc, Cc)
    mv = {"up": (0, -4), "down": (0, 4), "left": (-4, 0), "right": (4, 0)}; allr = [read((0, 0), (0, 0))] + [read(d, d) for d in mv.values()] + [read(d, (0, 0)) for d in mv.values()] + [read((0, 0), d) for d in mv.values()]
    o = {"sha256, first 8": hashlib.sha256(open(spec[0], "rb").read()).hexdigest()[:8], "as placed": {k: round(v, 4) for k, v in allr[0].items()},
         "moved 4 px, 13 readings: least, most": {k: [round(min(r[k] for r in allr), 4), round(max(r[k] for r in allr), 4)] for k in allr[0]}}
    RNG[name] = o["moved 4 px, 13 readings: least, most"]; out["copies"][name] = o; print(name, json.dumps(o))
def share(a, b): return [round(max(a[0], b[0]), 4), round(min(a[1], b[1]), 4), bool(max(a[0], b[0]) <= min(a[1], b[1]))]
names = list(RNG); out["do the copies agree: for each part and each two copies: the greater least, the lesser most, whether they share a number"] = {k: {f"{names[i]} and {names[j]}": share(RNG[names[i]][k], RNG[names[j]][k]) for i in range(len(names)) for j in range(i + 1, len(names))} for k in ("one, dark px out", "two, dark px out", "red alone, dark px out")}
print(json.dumps(out["do the copies agree: for each part and each two copies: the greater least, the lesser most, whether they share a number"]))
# ---- (iii) the search
R1 = {"Rest": (1.073, 1.108), "Laugh": (1.027, 1.093)}; R2 = {"Rest": tuple(RNG["F3rest"]["two, dark px out"]), "Laugh": tuple(RNG["F3laugh"]["two, dark px out"])}; out["part two's ranges used (the front copy at 4 px): rest, laugh"] = [list(R2["Rest"]), list(R2["Laugh"])]
AR = np.round(np.arange(0.60, 1.4001, 0.02), 2); AG = np.round(np.arange(0.80, 2.4001, 0.02), 2); G1 = {}; G2 = {}; out["cells"] = {}; CELLS = {}
for name, spec in ((k[5:], c.split("|")) for k, c in arg.items() if k.startswith("CELL.")):
    pa, pn = spec; st = "Rest" if name.endswith("Rest") else "Laugh"; tier = "film" if name.startswith("film") else "rough"
    if pa == arg["A"]: mp = {k: a.astype(np.float32) for k, a in LAY.items()}
    else: ride, mp, info = carry(pa)
    So, Sn = rd(pa), rd(pn); l0, l1 = lin(So), lin(Sn); sp = mp["sp"] > 0.5; Bc = sp & inbox(mp["x"], mp["y"], BB); Cc = sp & inbox(mp["x"], mp["y"], CB) & ~(mp["rep"] > 0.5)
    ys, xs = np.nonzero(Bc | Cc); sl = (slice(ys.min(), ys.max() + 1), slice(xs.min(), xs.max() + 1)); p0, p1 = backl(l0[sl]), backl(l1[sl]); b_, c_ = Bc[sl], Cc[sl]
    def at(ar, ag):
        q = np.where(b_[..., None], p0 * np.array([ar, ag, ag]), p0); t = parts(encf(fwd(np.clip(q, 0, None))), b_, c_); return t["one, every px"], t["two, dark px out"]
    fac = p1[b_].mean(0) / p0[b_].mean(0); g1 = np.zeros((len(AR), len(AG))); g2 = np.zeros_like(g1)
    for i, ar in enumerate(AR):
        for j, ag in enumerate(AG): g1[i, j], g2[i, j] = at(float(ar), float(ag))
    G1[name], G2[name] = g1, g2; CELLS[name] = (tier, st, at)
    o = {"the first repaint as a pair, by this cell's px before tone (r, g, b)": r3(fac), "CHECK: the model at that pair (red; the mean of green and blue): part one, part two; the still with the repaint reads": [r3(at(float(fac[0]), float((fac[1] + fac[2]) / 2))), r3([parts(Sn, Bc, Cc)["one, every px"], parts(Sn, Bc, Cc)["two, dark px out"]])],
         "as it stood by the model (1, 1): part one, part two": r3(at(1.0, 1.0)), "pairs of the grid inside part one; inside part two; inside both": [int(((g1 >= R1[st][0]) & (g1 <= R1[st][1])).sum()), int(((g2 >= R2[st][0]) & (g2 <= R2[st][1])).sum()), int(((g1 >= R1[st][0]) & (g1 <= R1[st][1]) & (g2 >= R2[st][0]) & (g2 <= R2[st][1])).sum())]}
    out["cells"][name] = o; print(name, json.dumps(o))
def inside(name):
    st = CELLS[name][1]; return (G1[name] >= R1[st][0]) & (G1[name] <= R1[st][1]) & (G2[name] >= R2[st][0]) & (G2[name] <= R2[st][1])
def off(name):
    st = CELLS[name][1]; d1 = np.maximum(R1[st][0] - G1[name], 0) + np.maximum(G1[name] - R1[st][1], 0); d2 = np.maximum(R2[st][0] - G2[name], 0) + np.maximum(G2[name] - R2[st][1], 0); return np.maximum(d1, d2)
PA = {t: (TEX[t][0], ) for t in ("film", "rough")}
def region(cells, tag):
    m = np.logical_and.reduce([inside(n) for n in cells]); worst = np.maximum.reduce([off(n) for n in cells]); i, j = np.unravel_index(np.argmin(worst), worst.shape); o = {"pairs that hold": int(m.sum())}
    if m.any():
        ii, jj = np.nonzero(m); o["a_r from, to; a_g from, to"] = [float(AR[ii.min()]), float(AR[ii.max()]), float(AG[jj.min()]), float(AG[jj.max()])]; ci = ii[np.argmin((AR[ii] - AR[ii].mean()) ** 2 + (AG[jj] - AG[jj].mean()) ** 2)]; cj = jj[np.argmin((AR[ii] - AR[ii].mean()) ** 2 + (AG[jj] - AG[jj].mean()) ** 2)]; i, j = ci, cj; o["the pair nearest their middle"] = [float(AR[i]), float(AG[j])]
    else: o["no pair holds: the pair with the least worst miss; that miss"] = [float(AR[i]), float(AG[j]), round(float(worst[i, j]), 4)]
    o["at that pair: part one, part two by cell"] = {n: r3([G1[n][i, j], G2[n][i, j]]) for n in cells}; out[tag] = o; print(tag, json.dumps(o)); return float(AR[i]), float(AG[j])
film = [n for n in CELLS if CELLS[n][0] == "film"]; rough = [n for n in CELLS if CELLS[n][0] == "rough"]; region(film, "film: both cells, both parts"); region(rough, "rough: both cells, both parts")
for n in CELLS: region([n], f"{n} alone")
ar, ag = region(film + rough, "all four cells, both parts")
for st, cells in (("part one alone, all four", None),):
    m = np.logical_and.reduce([(G1[n] >= R1[CELLS[n][1]][0]) & (G1[n] <= R1[CELLS[n][1]][1]) for n in CELLS]); ii, jj = np.nonzero(m)
    out[st] = {"pairs": int(m.sum()), "a_r from, to; a_g from, to": ([float(AR[ii.min()]), float(AR[ii.max()]), float(AG[jj.min()]), float(AG[jj.max()])] if m.any() else None), "part two there, least and most over the four cells": (r3([min(G2[n][m].min() for n in CELLS), max(G2[n][m].max() for n in CELLS)]) if m.any() else None)}; print(st, json.dumps(out[st]))
# the paint at the pair
CL = {}; ptsB = np.stack([X[Bm], Y[Bm], Z[Bm]], 1); ptsC = np.stack([X[Cm], Y[Cm], Z[Cm]], 1); pp = {}
for tier in ("film", "rough"):
    Lt, dLt, Ht, Wt, Kt, Pt, uvt, idxt, mv_ = TEX[tier]; cp, cu = cloud(Pt, uvt, idxt); kd = cKDTree(cp)
    def tx(pts):
        d, j = kd.query(pts); return Lt[np.clip((cu[j, 1] * Ht).astype(int), 0, Ht - 1), np.clip((cu[j, 0] * Wt).astype(int), 0, Wt - 1)]
    tb, tc = tx(ptsB), tx(ptsC); nb = tb * np.array([ar, ag, ag])
    pp[tier] = {"the pair": [ar, ag], "the patch's paint there, linear means r, g, b; as drawn levels": [r3(nb.mean(0)), [round(float(t), 1) for t in encf(nb.mean(0))]], "the jaw box's paint, the same": [r3(tc.mean(0)), [round(float(t), 1) for t in encf(tc.mean(0))]],
                "as it stood, the cheek box's paint": [r3(tb.mean(0)), [round(float(t), 1) for t in encf(tb.mean(0))]], "share of the cheek box's texels with a channel over 1.0 there; red's 95 in 100": [round(float((nb.max(1) > 1.0).mean()), 4), round(float(np.quantile(nb[:, 0], 0.95)), 4)]}
out["the paint at the pair nearest the middle of all four (or of the least worst miss)"] = pp; print(json.dumps(pp))
json.dump(out, open(fout, "w"), indent=1); print("seconds", round(time.time() - t0, 1))
