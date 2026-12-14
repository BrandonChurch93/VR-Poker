# B7796 4, the next FOUND, NOT MENDED: the cap alone (the first repaint's own change taken s times on the px before tone)
# summed ONE way on both, every px and dark px left out, against the front copy's 4 px ranges read the same way: the windows
# of s by picture, by tier and for all four. A SUM on my own files; rules and forecasts in
# B7796_4_0_THE_NEXT_FOUND_NOT_MENDED_THE_CAP_ALONE_SUMMED_ONE_WAY_THE_READS_THE_RULES_THE_FORECASTS_FIRST.md. Pushed BEFORE
# it is run. It starts nothing, runs no test, types no line, makes no head file, opens no copy and writes only its json.
# usage: as b7796.ways.py's.
import os, sys
here = os.path.dirname(os.path.abspath(__file__)); b6 = open(os.path.join(here, "b7776.boxes.py")).read().split("\n")
j0 = next(i for i, l in enumerate(b6) if l.startswith("import io")); j1 = next(i for i, l in enumerate(b6) if l.startswith('out["cells"] = {}'))
exec("\n".join(b6[j0:j1]))
out = {"what": "B7796 4, next FOUND NOT MENDED: the cap alone summed one way on both; windows of strength; no start, no head file, no copy opened"}
encf = lambda c: np.where(np.clip(c, 0, 1) <= 0.0031308, np.clip(c, 0, 1) * 12.92, 1.055 * np.clip(c, 0, 1) ** (1 / 2.4) - 0.055) * 255.0
lumr = lambda mb, mc: float((np.asarray(mb) @ W) / (np.asarray(mc) @ W))
KEYS = ("one, every px", "one, dark px out", "two, every px", "two, dark px out")
def parts(S, Bc, Cc):
    kB = Bc & (S[..., 1] >= 0.75 * np.median(S[Bc][:, 1])); kC = Cc & (S[..., 1] >= 0.75 * np.median(S[Cc][:, 1])); mb, mc = S[Bc].mean(0), S[Cc].mean(0); nb, nc = S[kB].mean(0), S[kC].mean(0)
    return [float((mb[0] / mb[1]) / (mc[0] / mc[1])), float((nb[0] / nb[1]) / (nc[0] / nc[1])), lumr(mb, mc), lumr(nb, nc)]
rj = json.load(open(arg["RANGES"]))["copies"]; RG = {"Rest": rj["F3rest"]["moved 4 px, 13 readings: least, most"], "Laugh": rj["F3laugh"]["moved 4 px, 13 readings: least, most"]}
WAYS = {"EVERY": (0, 2), "DARK OUT": (1, 3)}; SS = np.round(np.arange(1.0, 2.2001, 0.01), 2); G = {}; CELLS = {}; out["cells"] = {}
def inr(v, r): return (v >= r[0]) & (v <= r[1])
def win(m): return [float(SS[m].min()), float(SS[m].max()), int(m.sum()), bool(m[np.nonzero(m)[0].min():np.nonzero(m)[0].max() + 1].all())] if m.any() else None
for name, spec in ((k[5:], c.split("|")) for k, c in arg.items() if k.startswith("CELL.")):
    pa, pn = spec; st = "Rest" if name.endswith("Rest") else "Laugh"; tier = "film" if name.startswith("film") else "rough"
    if pa == arg["A"]: mp = {k: a.astype(np.float32) for k, a in LAY.items()}
    else: ride, mp, info = carry(pa)
    So, Sn = rd(pa), rd(pn); l0, l1 = lin(So), lin(Sn); sp = mp["sp"] > 0.5; Bc = sp & inbox(mp["x"], mp["y"], BB); Cc = sp & inbox(mp["x"], mp["y"], CB) & ~(mp["rep"] > 0.5)
    ys, xs = np.nonzero(Bc | Cc); sl = (slice(ys.min(), ys.max() + 1), slice(xs.min(), xs.max() + 1)); p0, p1 = backl(l0[sl]), backl(l1[sl]); b_, c_ = Bc[sl], Cc[sl]
    g = np.zeros((4, len(SS))); fac = np.zeros((3, len(SS))); neg = np.zeros(len(SS))
    for i, s in enumerate(SS):
        q = p0 + float(s) * (p1 - p0); neg[i] = float((q[b_].min(1) < 0).mean()); q = np.clip(q, 0, None); g[:, i] = parts(encf(fwd(q)), b_, c_); fac[:, i] = q[b_].mean(0) / p0[b_].mean(0)
    G[name] = g; CELLS[name] = (tier, st, fac, neg)
    o = {"CHECK at s 1: the model's four keys; the still with the repaint reads": [r3(g[:, 0]), r3(parts(Sn, Bc, Cc))]}
    for w, (a, c) in WAYS.items():
        m1 = inr(g[a], RG[st][KEYS[a]]); m2 = inr(g[c], RG[st][KEYS[c]])
        o[w] = {"part one's range": RG[st][KEYS[a]], "window of s inside part one: from, to, count, unbroken": win(m1), "part two over that window: least, most; its range": ([r3([g[c][m1].min(), g[c][m1].max()]), RG[st][KEYS[c]]] if m1.any() else None), "s inside both parts": int((m1 & m2).sum()),
                "part one at s 1.00, 1.35, 1.56, 2.00": r3([g[a][int(np.argmin(np.abs(SS - t)))] for t in (1.0, 1.35, 1.56, 2.0)])}
    out["cells"][name] = o; print(name, json.dumps(o))
out["by way"] = {}
for w, (a, c) in WAYS.items():
    ow = {}; M = {n: inr(G[n][a], RG[CELLS[n][1]][KEYS[a]]) for n in CELLS}
    for tier in ("film", "rough"):
        ns = [n for n in CELLS if CELLS[n][0] == tier]; m = np.logical_and.reduce([M[n] for n in ns]); o = {"window of s where both pictures hold part one: from, to, count, unbroken": win(m)}
        if m.any():
            i = int(np.nonzero(m)[0][len(np.nonzero(m)[0]) // 2]); o["at its middle s"] = float(SS[i]); o["there, by picture: part one, part two; room to the range's nearer end (part one)"] = {n: r3([G[n][a][i], G[n][c][i], min(G[n][a][i] - RG[CELLS[n][1]][KEYS[a]][0], RG[CELLS[n][1]][KEYS[a]][1] - G[n][a][i])]) for n in ns}
            o["there, the patch's px before tone over as it stood (r, g, b), by picture; share of the patch's px a channel under 0"] = {n: [r3(CELLS[n][2][:, i]), round(float(CELLS[n][3][i]), 4)] for n in ns}
        ow[tier] = o
    m = np.logical_and.reduce(list(M.values())); ow["all four: window of s: from, to, count, unbroken"] = win(m)
    worst = np.maximum.reduce([np.maximum(RG[CELLS[n][1]][KEYS[a]][0] - G[n][a], 0) + np.maximum(G[n][a] - RG[CELLS[n][1]][KEYS[a]][1], 0) for n in CELLS]); i = int(np.argmin(worst))
    ow["all four: the s of least worst miss; that miss; part one there by picture"] = [float(SS[i]), round(float(worst[i]), 4), {n: round(float(G[n][a][i]), 4) for n in CELLS}]
    out["by way"][w] = ow; print(w, json.dumps(ow))
json.dump(out, open(fout, "w"), indent=1); print("seconds", round(time.time() - t0, 1))
