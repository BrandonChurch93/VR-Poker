# B7796 4, the next FOUND, NOT MENDED: part one (and part two) read two ways on my eight stills, every px and dark px left
# out, each against the front copy's 4 px range read the same way; the search of b7796.search.py counted again under each
# way. A SUM on my own files; rules and forecasts in
# B7796_3_0_THE_NEXT_FOUND_NOT_MENDED_PART_ONE_READ_TWO_WAYS_THE_READS_THE_RULES_THE_FORECASTS_FIRST.md. Pushed BEFORE it is
# run. It starts nothing, runs no test, types no line, makes no head file, opens no copy and writes only its json.
# usage: as b7796.search.py's, without COPY args, with RANGES=<b7796_search.reads.json>.
import os, sys
here = os.path.dirname(os.path.abspath(__file__)); b6 = open(os.path.join(here, "b7776.boxes.py")).read().split("\n")
j0 = next(i for i, l in enumerate(b6) if l.startswith("import io")); j1 = next(i for i, l in enumerate(b6) if l.startswith('out["cells"] = {}'))
exec("\n".join(b6[j0:j1]))
out = {"what": "B7796 4, next FOUND NOT MENDED: both parts read two ways on eight stills against the copy read the same way; the search counted under each way; no start, no head file, no copy opened"}
encf = lambda c: np.where(np.clip(c, 0, 1) <= 0.0031308, np.clip(c, 0, 1) * 12.92, 1.055 * np.clip(c, 0, 1) ** (1 / 2.4) - 0.055) * 255.0
lumr = lambda mb, mc: float((np.asarray(mb) @ W) / (np.asarray(mc) @ W))
KEYS = ("one, every px", "one, dark px out", "two, every px", "two, dark px out")
def parts(S, Bc, Cc):
    kB = Bc & (S[..., 1] >= 0.75 * np.median(S[Bc][:, 1])); kC = Cc & (S[..., 1] >= 0.75 * np.median(S[Cc][:, 1])); mb, mc = S[Bc].mean(0), S[Cc].mean(0); nb, nc = S[kB].mean(0), S[kC].mean(0)
    return {"one, every px": float((mb[0] / mb[1]) / (mc[0] / mc[1])), "one, dark px out": float((nb[0] / nb[1]) / (nc[0] / nc[1])), "two, every px": lumr(mb, mc), "two, dark px out": lumr(nb, nc),
            "dark px left out: cheek box of, jaw box of": [int(Bc.sum() - kB.sum()), int(Bc.sum()), int(Cc.sum() - kC.sum()), int(Cc.sum())]}
rj = json.load(open(arg["RANGES"]))["copies"]; RG = {"Rest": rj["F3rest"]["moved 4 px, 13 readings: least, most"], "Laugh": rj["F3laugh"]["moved 4 px, 13 readings: least, most"]}
# a way = (my key for part one, the copy's key for part one, my key for part two, the copy's key for part two)
WAYS = {"EVERY": (0, 0, 2, 2), "DARK OUT": (1, 1, 3, 3), "AS USED": (0, 1, 3, 3)}
out["the front copy's ranges at 4 px: rest, laugh, by key"] = {k: [RG["Rest"][k], RG["Laugh"][k]] for k in KEYS}
def inr(v, r): return (v >= r[0]) & (v <= r[1])
AR = np.round(np.arange(0.60, 1.4001, 0.02), 2); AG = np.round(np.arange(0.80, 2.4001, 0.02), 2); G = {}; out["cells"] = {}; CELLS = {}
for name, spec in ((k[5:], c.split("|")) for k, c in arg.items() if k.startswith("CELL.")):
    pa, pn = spec; st = "Rest" if name.endswith("Rest") else "Laugh"; tier = "film" if name.startswith("film") else "rough"
    if pa == arg["A"]: mp = {k: a.astype(np.float32) for k, a in LAY.items()}
    else: ride, mp, info = carry(pa)
    So, Sn = rd(pa), rd(pn); l0 = lin(So); sp = mp["sp"] > 0.5; Bc = sp & inbox(mp["x"], mp["y"], BB); Cc = sp & inbox(mp["x"], mp["y"], CB) & ~(mp["rep"] > 0.5)
    ys, xs = np.nonzero(Bc | Cc); sl = (slice(ys.min(), ys.max() + 1), slice(xs.min(), xs.max() + 1)); p0 = backl(l0[sl]); b_, c_ = Bc[sl], Cc[sl]
    o = {}
    for tag, S in (("as it stood", So), ("with the repaint", Sn)):
        t = parts(S, Bc, Cc); o[tag] = {k: (round(v, 4) if isinstance(v, float) else v) for k, v in t.items()}
        o[tag]["inside the copy's range, by way: part one, part two"] = {w: [bool(inr(t[KEYS[a]], RG[st][KEYS[b]])), bool(inr(t[KEYS[c]], RG[st][KEYS[d]]))] for w, (a, b, c, d) in WAYS.items()}
        o[tag]["dark out less every px: part one, part two"] = [round(t[KEYS[1]] - t[KEYS[0]], 4), round(t[KEYS[3]] - t[KEYS[2]], 4)]
    g = np.zeros((4, len(AR), len(AG)))
    for i, ar in enumerate(AR):
        for j, ag in enumerate(AG):
            q = np.where(b_[..., None], p0 * np.array([float(ar), float(ag), float(ag)]), p0); t = parts(encf(fwd(np.clip(q, 0, None))), b_, c_); g[:, i, j] = [t[k] for k in KEYS]
    G[name] = g; CELLS[name] = (tier, st)
    o["pairs of the grid, by way: inside part one; inside part two; inside both"] = {w: [int(inr(g[a], RG[st][KEYS[b]]).sum()), int(inr(g[c], RG[st][KEYS[d]]).sum()), int((inr(g[a], RG[st][KEYS[b]]) & inr(g[c], RG[st][KEYS[d]])).sum())] for w, (a, b, c, d) in WAYS.items()}
    out["cells"][name] = o; print(name, json.dumps(o))
def off(v, r): return np.maximum(r[0] - v, 0) + np.maximum(v - r[1], 0)
out["the search by way"] = {}
for w, (a, b, c, d) in WAYS.items():
    ow = {}
    def region(cells, tag, both=True):
        ins = [inr(G[n][a], RG[CELLS[n][1]][KEYS[b]]) & (inr(G[n][c], RG[CELLS[n][1]][KEYS[d]]) if both else True) for n in cells]; m = np.logical_and.reduce(ins)
        worst = np.maximum.reduce([np.maximum(off(G[n][a], RG[CELLS[n][1]][KEYS[b]]), off(G[n][c], RG[CELLS[n][1]][KEYS[d]]) if both else 0) for n in cells]); i, j = np.unravel_index(np.argmin(worst), worst.shape); o = {"pairs that hold": int(m.sum())}
        if m.any(): ii, jj = np.nonzero(m); o["a_r from, to; a_g from, to"] = [float(AR[ii.min()]), float(AR[ii.max()]), float(AG[jj.min()]), float(AG[jj.max()])]
        else: o["no pair holds: the pair of least worst miss; that miss; part one, part two there by cell"] = [float(AR[i]), float(AG[j]), round(float(worst[i, j]), 4), {n: r3([G[n][a][i, j], G[n][c][i, j]]) for n in cells}]
        ow[tag] = o
    film = [n for n in CELLS if CELLS[n][0] == "film"]; rough = [n for n in CELLS if CELLS[n][0] == "rough"]; region(film, "film: both cells, both parts"); region(rough, "rough: both cells, both parts")
    for n in CELLS: region([n], f"{n} alone, both parts")
    region(film + rough, "all four, both parts"); region(film + rough, "all four, part one alone", both=False)
    out["the search by way"][w] = ow; print(w, json.dumps(ow))
json.dump(out, open(fout, "w"), indent=1); print("seconds", round(time.time() - t0, 1))
