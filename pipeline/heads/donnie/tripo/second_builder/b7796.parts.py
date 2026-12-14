# B7796 3 (i), (ii), (iii): part two (the cheek box's lightness over the jaw box's) on my eight stills; why the cheek box
# reads darker: the paint under the two boxes against the rest (light, normals); a second repaint ON PAPER (a strength of the
# red cap and a lift f of the patch's paint) by the model. A SUM on my own files; rules and forecasts in
# B7796_0_THE_READS_THE_RULES_AND_THE_FORECASTS_FIRST.md. Pushed BEFORE it is run. It starts nothing, runs no test, types no
# line, makes no head file, opens no copy and nothing inside references/approved, and writes only its json (sums; no px).
# usage: as b7776.boxes.py's, without COPY (its own lines are run here up to its cells, so the boxes and the maps are the SAME).
import os, sys
here = os.path.dirname(os.path.abspath(__file__)); b6 = open(os.path.join(here, "b7776.boxes.py")).read().split("\n")
j0 = next(i for i, l in enumerate(b6) if l.startswith("import io")); j1 = next(i for i, l in enumerate(b6) if l.startswith('out["cells"] = {}'))
exec("\n".join(b6[j0:j1]))
out = {"what": "B7796 3: part two on my eight stills; the paint against the rest under the two boxes; the boxes' normals; a second repaint on paper by the model; no start, no head file, no copy"}
encf = lambda c: np.where(np.clip(c, 0, 1) <= 0.0031308, np.clip(c, 0, 1) * 12.92, 1.055 * np.clip(c, 0, 1) ** (1 / 2.4) - 0.055) * 255.0
COPY2 = {"Rest": 1.054, "Laugh": 1.080}; RANGE1 = {"Rest": (1.073, 1.108), "Laugh": (1.027, 1.093)}
CL = {}; KD = {}
def tex_at(tier, pts, s=0.0):
    Lt, dLt, Ht, Wt, Kt, Pt, uvt, idxt, mv = TEX[tier]
    if tier not in CL: CL[tier] = cloud(Pt, uvt, idxt); KD[tier] = cKDTree(CL[tier][0])
    d, j = KD[tier].query(pts); cu = CL[tier][1]; tx = np.clip((cu[j, 0] * Wt).astype(int), 0, Wt - 1); ty = np.clip((cu[j, 1] * Ht).astype(int), 0, Ht - 1)
    return np.clip(Lt[ty, tx] + s * (dLt[ty, tx] - Lt[ty, tx]), 0, None)
ptsB = np.stack([X[Bm], Y[Bm], Z[Bm]], 1); ptsC = np.stack([X[Cm], Y[Cm], Z[Cm]], 1); PAINT = {}; tiers = {}
unit = lambda v: v / max(float(np.linalg.norm(v)), 1e-9)
for tier in ("film", "rough"):
    o = {}
    for s in (0.0, 1.0, 1.5, 2.0):
        tb, tc = tex_at(tier, ptsB, s), tex_at(tier, ptsC, s); mb, mc = tb.mean(0), tc.mean(0); PAINT[(tier, s)] = (mb, mc)
        o[str(s)] = {"the paint, linear means r, g, b: cheek box, jaw box": [r3(mb), r3(mc)], "lightness, linear, cheek over jaw": round(float((mb @ W) / (mc @ W)), 4),
            "lightness of the means as drawn levels (sRGB), cheek over jaw": round(float((encf(mb) @ W) / (encf(mc) @ W)), 4), "each channel, cheek over jaw": r3(mb / mc),
            "cheek box: the greatest channel's mean; its 95 in 100": [round(float(mb.max()), 4), round(float(np.quantile(tb.max(1), 0.95)), 4)]}
    g, b = glbio.load(os.path.join(tree, f"public/assets/men/donnie-head.{tier}.glb")); At = glbio.read_draw(g, b, "head")["attrs"]; P = At["POSITION"].astype(float); Nn = At["NORMAL"].astype(float); kd = cKDTree(P)
    nb = unit(Nn[kd.query(ptsB)[1]].mean(0)); nc = unit(Nn[kd.query(ptsC)[1]].mean(0))
    o["the boxes' mean rest normals (x his left, y up, z front, by the file's own axes): cheek box, jaw box"] = [r3(nb), r3(nc)]
    o["degrees between them"] = round(float(np.degrees(np.arccos(np.clip(nb @ nc, -1, 1)))), 1)
    o["degrees of each above the level (asin of y): cheek box, jaw box"] = [round(float(np.degrees(np.arcsin(nb[1]))), 1), round(float(np.degrees(np.arcsin(nc[1]))), 1)]
    mat = g["materials"][glbio.read_draw(g, b, "head")["prim"]["material"]]; o["the head's material (json)"] = {k: (v if not isinstance(v, dict) else {kk: (vv if not isinstance(vv, dict) else sorted(vv)) for kk, vv in v.items()}) for k, v in mat.items()}
    tiers[tier] = o
out["the tiers: paint and normals under the two boxes"] = tiers; print(json.dumps(tiers))
lumr = lambda mb, mc: float((np.asarray(mb) @ W) / (np.asarray(mc) @ W))
def two(S, Bc, Cc):
    mb, mc = S[Bc].mean(0), S[Cc].mean(0); kB = Bc & (S[..., 1] >= 0.75 * np.median(S[Bc][:, 1])); kC = Cc & (S[..., 1] >= 0.75 * np.median(S[Cc][:, 1]))
    return {"PART TWO: drawn lightness, cheek over jaw, every px": round(lumr(mb, mc), 4), "the same with the dark px left out as on the copies": round(lumr(S[kB].mean(0), S[kC].mean(0)), 4),
            "dark px left out: cheek box, jaw box": [int(Bc.sum() - kB.sum()), int(Cc.sum() - kC.sum())], "PART ONE: his measure, drawn": measure(S, Bc, Cc)["HIS MEASURE: drawn, linear"][0]}
SS = [1.0, 1.25, 1.35, 1.45, 1.5, 1.56, 1.6, 2.0]; FF = [1.0, 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.8, 2.0]; out["cells"] = {}
for name, spec in ((k[5:], c.split("|")) for k, c in arg.items() if k.startswith("CELL.")):
    pa, pn = spec; st = "Rest" if name.endswith("Rest") else "Laugh"; tier = "film" if name.startswith("film") else "rough"
    if pa == arg["A"]: mp = {k: a.astype(np.float32) for k, a in LAY.items()}
    else: ride, mp, info = carry(pa)
    So, Sn = rd(pa), rd(pn); l0, l1 = lin(So), lin(Sn); sp = mp["sp"] > 0.5; Bc = sp & inbox(mp["x"], mp["y"], BB); Cc = sp & inbox(mp["x"], mp["y"], CB) & ~(mp["rep"] > 0.5)
    ys, xs = np.nonzero(Bc | Cc); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; sl = (slice(y0, y1), slice(x0, x1)); p0, p1 = backl(l0[sl]), backl(l1[sl]); b_, c_ = Bc[sl], Cc[sl]
    o = {"px: cheek box, jaw box": [int(Bc.sum()), int(Cc.sum())], "read off the stills": {"as it stood": two(So, Bc, Cc), "with the repaint": two(Sn, Bc, Cc)}, "why darker": {}}
    for tag, p, s in (("as it stood", p0, 0.0), ("with the repaint", p1, 1.0)):
        pb, pc = p[b_].mean(0), p[c_].mean(0); mb, mc = PAINT[(tier, s)]; pr = lumr(pb, pc); tr = lumr(mb, mc)
        o["why darker"][tag] = {"px before tone, means r, g, b: cheek box, jaw box": [r3(pb), r3(pc)], "px before tone, lightness, cheek over jaw": round(pr, 4), "the paint's (linear), cheek over jaw": round(tr, 4),
            "THE REST (px over paint): lightness; each channel": [round(pr / tr, 4), r3((pb / pc) / (mb / mc))], "the px over the paint in each box (lightness): cheek box, jaw box": r3([(pb @ W) / (mb @ W), (pc @ W) / (mc @ W)])}
    def at(s, f):
        q = np.clip(p0 + s * (p1 - p0), 0, None); q = np.where(b_[..., None], q * f, q); Sm = encf(fwd(q)); t = two(Sm, b_, c_)
        return t["PART ONE: his measure, drawn"], t["PART TWO: drawn lightness, cheek over jaw, every px"], round(float((Sm[b_].max(1) >= 254.5).mean()), 3)
    o["the second repaint on paper: [strength s][lift f] = part one, part two, share of the cheek box's px drawn at 255"] = {str(s): {str(f): list(at(s, f)) for f in FF} for s in SS}
    sol = {}
    for s in SS:
        lo, hi = 1.0, 6.0
        for _ in range(40):
            mid = (lo + hi) / 2
            if at(s, mid)[1] < COPY2[st]: lo = mid
            else: hi = mid
        f = (lo + hi) / 2; a1, a2, cl = at(s, f); mb, mc = PAINT[(tier, 1.0)]; mb0 = PAINT[(tier, 0.0)][0]; pm = (mb0 + s * (mb - mb0)) * f
        sol[str(s)] = {"the lift f at which part two reads the copy's %s" % COPY2[st]: round(f, 3), "part one there": a1, "inside part one's range": bool(RANGE1[st][0] <= a1 <= RANGE1[st][1]), "share of the cheek box's px drawn at 255 there": cl,
                       "the patch's paint means there (linear r, g, b); as drawn levels": [r3(pm), [round(float(t), 1) for t in encf(pm)]]}
    o["the lift that reaches the copy's part two, by strength"] = sol
    out["cells"][name] = o; print(name, json.dumps(o))
json.dump(out, open(fout, "w"), indent=1); print("seconds", round(time.time() - t0, 1))
