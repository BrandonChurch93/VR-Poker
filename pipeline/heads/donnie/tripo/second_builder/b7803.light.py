# B7803 4 (vii), (viii): the light's two lines (l.1504 the felt fill, l.1511 the wrap) read on my KEPT stills of Dec 13 (film
# at rest: F0, F10, W, L20 and others beside) against A; the strength and the wrap at which the rest (px before tone over the
# paint, cheek box over jaw box) would read 1.00; then a search with the two lines free beside the paint (dark px out, both
# parts, all four pictures), the light's gains carried by rest position. A SUM on my own files; rules and forecasts in
# B7803_1_0_WHAT_THE_FILE_SAYS_OF_THE_TWO_LINES_AND_THE_READS_RULES_FORECASTS_FOR_A_SUM_ON_KEPT_STILLS.md. Pushed BEFORE it is
# run. It starts nothing, runs no test, types no line, makes no head file, opens no copy and writes only its json.
# usage: as b7796.ways.py's, with PARTS=<b7796_parts.reads.json>, LIGHT.<name>=<still>|<felt>|<wrap>, OTHER.<name>=<still>.
import os, sys
here = os.path.dirname(os.path.abspath(__file__)); b6 = open(os.path.join(here, "b7776.boxes.py")).read().split("\n")
j0 = next(i for i, l in enumerate(b6) if l.startswith("import io")); j1 = next(i for i, l in enumerate(b6) if l.startswith('out["cells"] = {}'))
exec("\n".join(b6[j0:j1]))
out = {"what": "B7803 4 (vii), (viii): the felt and the wrap read on kept stills; the search with the two lines free beside the paint; no start, no head file, no copy opened"}
encf = lambda c: np.where(np.clip(c, 0, 1) <= 0.0031308, np.clip(c, 0, 1) * 12.92, 1.055 * np.clip(c, 0, 1) ** (1 / 2.4) - 0.055) * 255.0
lumr = lambda mb, mc: float((np.asarray(mb) @ W) / (np.asarray(mc) @ W))
KEYS = ("one, every px", "one, dark px out", "two, every px", "two, dark px out")
def parts(S, Bc, Cc):
    kB = Bc & (S[..., 1] >= 0.75 * np.median(S[Bc][:, 1])); kC = Cc & (S[..., 1] >= 0.75 * np.median(S[Cc][:, 1])); mb, mc = S[Bc].mean(0), S[Cc].mean(0); nb, nc = S[kB].mean(0), S[kC].mean(0)
    return [float((mb[0] / mb[1]) / (mc[0] / mc[1])), float((nb[0] / nb[1]) / (nc[0] / nc[1])), lumr(mb, mc), lumr(nb, nc)]
PJ = json.load(open(arg["PARTS"])); kk = [x for x in PJ if x.startswith("the tiers")][0]; PR = {t: PJ[kk][t]["0.0"]["lightness, linear, cheek over jaw"] for t in ("film", "rough")}
rj = json.load(open(arg["RANGES"]))["copies"]; RG = {"Rest": rj["F3rest"]["moved 4 px, 13 readings: least, most"], "Laugh": rj["F3laugh"]["moved 4 px, 13 readings: least, most"]}
R1 = {s: RG[s][KEYS[1]] for s in RG}; R2 = {s: RG[s][KEYS[3]] for s in RG}; out["ranges used, dark px out: part one rest, laugh; part two rest, laugh"] = [R1["Rest"], R1["Laugh"], R2["Rest"], R2["Laugh"]]; out["the paint's lightness, cheek over jaw"] = PR
# ---- (vii) the kept stills, film at rest, on A's own boxes
mpA = {k: a.astype(np.float32) for k, a in LAY.items()}; spA = mpA["sp"] > 0.5; BcA = spA & inbox(mpA["x"], mpA["y"], BB); CcA = spA & inbox(mpA["x"], mpA["y"], CB) & ~(mpA["rep"] > 0.5)
SA = rd(arg["A"]); pA = backl(lin(SA)); P = {}
def boxread(S, p):
    pb, pc = p[BcA].mean(0), p[CcA].mean(0); t = parts(S, BcA, CcA)
    return {"THE REST: px before tone over the paint, cheek over jaw, lightness": round(lumr(pb, pc) / PR["film"], 4), "the cheek box's light over A's; the jaw box's": r3([(pb @ W) / (pA[BcA].mean(0) @ W), (pc @ W) / (pA[CcA].mean(0) @ W)]),
            "part one, part two (dark px out)": r3([t[1], t[3]]), "px differing from A: off his skin; in the two boxes (of)": [int(((np.abs(S - SA).max(-1) > 0.5) & ~spA).sum()), int(((np.abs(S - SA).max(-1) > 0.5) & (BcA | CcA)).sum()), int((BcA | CcA).sum())]}
kept = {"A": boxread(SA, pA)}; LIGHT = {}
for name, spec in ((k[6:], c.split("|")) for k, c in arg.items() if k.startswith("LIGHT.")):
    S = rd(spec[0]); p = backl(lin(S)); P[name] = p; LIGHT[name] = (float(spec[1]), float(spec[2])); o = boxread(S, p); o["served: feltStrength, wrap"] = [float(spec[1]), float(spec[2])]; o["sha256, first 8"] = hashlib.sha256(open(spec[0], "rb").read()).hexdigest()[:8]; kept[name] = o
for name, path in ((k[6:], c) for k, c in arg.items() if k.startswith("OTHER.")):
    S = rd(path); o = boxread(S, backl(lin(S))); o["sha256, first 8"] = hashlib.sha256(open(path, "rb").read()).hexdigest()[:8]; kept[name] = o
out["the kept stills, film at rest, on A's boxes"] = kept
for k_, v_ in kept.items(): print(k_, json.dumps(v_))
lw = lambda p, m: float(p[m].mean(0) @ W)
b0, c0 = lw(P["F0"], BcA), lw(P["F0"], CcA); qb, qc = (lw(P["F10"], BcA) - b0) / 1.40, (lw(P["F10"], CcA) - c0) / 1.40; pr = PR["film"]
rest_f = lambda f: (b0 + f * qb) / (c0 + f * qc) / pr
den = qb - pr * qc; fstar = (pr * c0 - b0) / den if abs(den) > 1e-12 else None
bA, cA = lw(pA, BcA), lw(pA, CcA); sb, sc = (lw(P["W"], BcA) - bA) / 0.45, (lw(P["W"], CcA) - cA) / 0.45; rest_w = lambda w: (bA + (w - 0.05) * sb) / (cA + (w - 0.05) * sc) / pr
denw = sb - pr * sc; wstar = 0.05 + (pr * cA - bA) / denw if abs(denw) > 1e-12 else None
out["(vii) by the kept stills"] = {
    "the felt as a line through F0 and F10: the rest at strength 0, 0.14, 0.50, 1.40, 5, 20": r3([rest_f(f) for f in (0, 0.14, 0.5, 1.4, 5.0, 20.0)]), "the rest it tends to as the strength grows without end": round(qb / qc / pr, 4),
    "the strength at which the line reads the rest at 1.00 (None or under 0: never)": (round(float(fstar), 3) if fstar is not None else None),
    "CHECK the line at 0.14 against A: cheek box's mean, jaw box's, as line over A": r3([(b0 + 0.14 * qb) / bA, (c0 + 0.14 * qc) / cA]),
    "a unit of felt lifts the cheek box by, the jaw box by (of A's light)": r3([qb / bA, qc / cA]),
    "the wrap as a line through A and W: the rest at wrap 0, 0.05, 0.20, 0.50, 1.0, 2.0": r3([rest_w(w) for w in (0, 0.05, 0.2, 0.5, 1.0, 2.0)]), "the rest it tends to as the wrap grows without end": round(sb / sc / pr, 4),
    "the wrap at which the line reads the rest at 1.00 (None or under 0.05: never)": (round(float(wstar), 3) if wstar is not None else None),
    "a unit of wrap lifts the cheek box by, the jaw box by (of A's light)": r3([sb / bA, sc / cA])}
print(json.dumps(out["(vii) by the kept stills"]))
# ---- (viii) the two lines as fields on A's boxes, carried by rest position
RA = BcA | CcA; den_ = np.maximum(pA[RA], 1e-6); gfA = (P["F10"][RA] - P["F0"][RA]) / 1.40 / den_; gwA = (P["W"][RA] - pA[RA]) / 0.45 / den_; kd = cKDTree(np.stack([mpA["x"][RA], mpA["y"][RA]], 1))
FG = [0.0, 0.07, 0.14, 0.30, 0.50, 0.80, 1.10, 1.40]; WG = [0.05, 0.10, 0.20, 0.30, 0.40, 0.50]; AR = np.round(np.arange(0.60, 1.3501, 0.05), 2); AG = np.round(np.arange(0.80, 2.4001, 0.05), 2)
if "FG" in arg:  # a second, finer run (B7803_1_1): FG=, WG= lists (0.14 and 0.05 among them); AR=, AG= as lo,hi,step
    FG = [float(t) for t in arg["FG"].split(",")]; WG = [float(t) for t in arg["WG"].split(",")]; lo, hi, stp = (float(t) for t in arg["AR"].split(",")); AR = np.round(np.arange(lo, hi + 1e-4, stp), 3); lo, hi, stp = (float(t) for t in arg["AG"].split(",")); AG = np.round(np.arange(lo, hi + 1e-4, stp), 3)
G = {}; CELLS = {}; out["cells"] = {}
for name, spec in ((k[5:], c.split("|")) for k, c in arg.items() if k.startswith("CELL.")):
    pa = spec[0]; st = "Rest" if name.endswith("Rest") else "Laugh"; tier = "film" if name.startswith("film") else "rough"
    if pa == arg["A"]: mp = mpA
    else: ride, mp, info = carry(pa)
    So = rd(pa); sp = mp["sp"] > 0.5; Bc = sp & inbox(mp["x"], mp["y"], BB); Cc = sp & inbox(mp["x"], mp["y"], CB) & ~(mp["rep"] > 0.5)
    ys, xs = np.nonzero(Bc | Cc); sl = (slice(ys.min(), ys.max() + 1), slice(xs.min(), xs.max() + 1)); p0 = backl(lin(So)[sl]); b_, c_ = Bc[sl], Cc[sl]; r_ = b_ | c_
    d, j = kd.query(np.stack([mp["x"][sl][r_], mp["y"][sl][r_]], 1)); Gf = np.zeros_like(p0); Gw = np.zeros_like(p0); Gf[r_] = gfA[j]; Gw[r_] = gwA[j]
    g = np.zeros((2, len(FG), len(WG), len(AR), len(AG)))
    for a, f in enumerate(FG):
        for b, w in enumerate(WG):
            q0 = np.clip(p0 * (1.0 + (f - 0.14) * Gf + (w - 0.05) * Gw), 0, None)
            for i, ar in enumerate(AR):
                for jj, ag in enumerate(AG):
                    t = parts(encf(fwd(np.where(b_[..., None], q0 * np.array([float(ar), float(ag), float(ag)]), q0))), b_, c_); g[0, a, b, i, jj] = t[1]; g[1, a, b, i, jj] = t[3]
    G[name] = g; CELLS[name] = (tier, st)
    def rd2(f, w): 
        q0 = np.clip(p0 * (1.0 + (f - 0.14) * Gf + (w - 0.05) * Gw), 0, None); t = parts(encf(fwd(q0)), b_, c_); return r3([t[1], t[3]])
    o = {"the carry: greatest distance in rest position to A's px (m)": round(float(d.max()), 5), "as it stood: part one, part two (dark px out); the model at felt 0.14, wrap 0.05": [r3([parts(So, Bc, Cc)[1], parts(So, Bc, Cc)[3]]), rd2(0.14, 0.05)],
         "the paint as it stands: at felt 0 | felt 1.40 | wrap 0.50 | felt 1.40 and wrap 0.50": [rd2(0.0, 0.05), rd2(1.40, 0.05), rd2(0.14, 0.50), rd2(1.40, 0.50)]}
    out["cells"][name] = o; print(name, json.dumps(o))
def off(v, r): return np.maximum(r[0] - v, 0) + np.maximum(v - r[1], 0)
OFF = {n: np.maximum(off(G[n][0], R1[CELLS[n][1]]), off(G[n][1], R2[CELLS[n][1]])) for n in CELLS}; INS = {n: OFF[n] <= 0 for n in CELLS}
film = [n for n in CELLS if CELLS[n][0] == "film"]; rough = [n for n in CELLS if CELLS[n][0] == "rough"]
tf = np.logical_and.reduce([INS[n] for n in film]); tr = np.logical_and.reduce([INS[n] for n in rough]); same = tf & tr; pert = tf.any(axis=(2, 3)) & tr.any(axis=(2, 3))
ia, ib = FG.index(0.14), WG.index(0.05); i1, j1_ = int(np.argmin(np.abs(AR - 1.0))), int(np.argmin(np.abs(AG - 1.0)))
def show(a, b, i, jj): return {"felt, wrap, red factor, green-and-blue factor": [FG[a], WG[b], float(AR[i]), float(AG[jj])], "part one, part two by picture": {n: r3([G[n][0][a, b, i, jj], G[n][1][a, b, i, jj]]) for n in CELLS}, "worst miss": round(float(max(OFF[n][a, b, i, jj] for n in CELLS)), 4)}
res = {"settings of the grid: lights, paint pairs": [len(FG) * len(WG), len(AR) * len(AG)], "that hold both parts on all four, ONE paint pair for both tiers": int(same.sum()), "lights at which they hold": [[FG[a], WG[b], int(same[a, b].sum())] for a in range(len(FG)) for b in range(len(WG)) if same[a, b].any()],
       "lights at which a pair A TIER holds (film's pairs, rough's pairs)": [[FG[a], WG[b], int(tf[a, b].sum()), int(tr[a, b].sum())] for a in range(len(FG)) for b in range(len(WG)) if pert[a, b]],
       "the light as it stands: paint pairs that hold all four; film's two; rough's two": [int(same[ia, ib].sum()), int(tf[ia, ib].sum()), int(tr[ia, ib].sum())],
       "the paint as it stands: lights that hold all four; film's two; rough's two": [int(same[:, :, i1, j1_].sum()), int(tf[:, :, i1, j1_].sum()), int(tr[:, :, i1, j1_].sum())],
       "the felt as it stands (wrap and paint free): settings that hold all four": int(same[ia].sum()), "the wrap as it stands (felt and paint free): settings that hold all four": int(same[:, ib].sum())}
A4, B4, I4, J4 = np.meshgrid(np.arange(len(FG)), np.arange(len(WG)), np.arange(len(AR)), np.arange(len(AG)), indexing="ij")
cf = np.abs(np.array(FG)[A4] - 0.14); cw = np.abs(np.array(WG)[B4] - 0.05); cp = np.maximum(np.abs(AR[I4] - 1.0), np.abs(AG[J4] - 1.0)); cs = np.maximum.reduce([cf / 1.26, cw / 0.45, np.abs(AR[I4] - 1.0) / 0.40, np.abs(AG[J4] - 1.0) / 1.40])
worst = np.maximum.reduce([OFF[n] for n in CELLS])
if same.any():
    for tag, c in (("least paint change", cp), ("least felt change", cf), ("least wrap change", cw), ("least of the greatest share", cs)):
        cc = np.where(same, c + 1e-6 * cs, np.inf); idx = np.unravel_index(int(np.argmin(cc)), cc.shape); res[tag] = show(*idx)
else:
    idx = np.unravel_index(int(np.argmin(worst)), worst.shape); res["none holds: the setting of least worst miss"] = show(*idx)
for tag, m in (("the light as it stands", (A4 == ia) & (B4 == ib)), ("the paint as it stands", (I4 == i1) & (J4 == j1_)), ("the felt as it stands", A4 == ia), ("the wrap as it stands", B4 == ib)):
    cc = np.where(m, worst, np.inf); idx = np.unravel_index(int(np.argmin(cc)), cc.shape); res[tag + ": the setting of least worst miss"] = show(*idx)
out["(viii) the search"] = res; print(json.dumps(res))
json.dump(out, open(fout, "w"), indent=1); print("seconds", round(time.time() - t0, 1))
