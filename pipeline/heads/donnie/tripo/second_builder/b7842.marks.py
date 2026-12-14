# B7842 3, owed by B7842_3_3: THE CARRY TRIED AGAINST TWO MARKS. Rule and forecasts F255 to F257 in
# B7842_3_4_THE_CARRY_TRIED_AGAINST_TWO_PAINTED_MARKS_AND_THE_JAW_READ_ON_THE_PATCH_AS_DRAWN_RULE_AND_FORECASTS_FIRST.md.
# Pushed BEFORE it is run. It starts nothing, runs no test, types no line, makes no head file, opens NO copy, writes only its json.
# Loader, boxes, the carry and the paint laid are b7827.why.py's own lines. Added, on all seen skin px unburnt in both stills:
# q = drawn over twin before tone, px by px; f = the paint laid over the paint as it stood at the px's carried place.
# CHEEK MARK: green factor over 1.30 (the cheek's paint lays 1.65). JAW MARK: red over green under 0.93 with green under 1.15
# (the jaw's patch lays 0.857, 1.00). Each mark's largest joined piece, by f (where my carry says it is) and by q (where it is drawn).
# usage: as b7827.why.py's.
import os, sys, math
here = os.path.dirname(os.path.abspath(__file__)); b6 = open(os.path.join(here, "b7776.boxes.py")).read().split("\n")
j0 = next(i for i, l in enumerate(b6) if l.startswith("import io")); j1 = next(i for i, l in enumerate(b6) if l.startswith('out["cells"] = {}'))
exec("\n".join(b6[j0:j1]))
out = {"what": "B7842 3, owed by B7842_3_3: the carry tried against TWO painted marks (the cheek's paint and the jaw's patch) on the four pictures, and the jaw read on the patch as drawn; no start, nothing painted, no setting chosen"}
LAY["z"] = Z
TB = tuple(float(t) for t in arg["TB"].split(",")); r4 = lambda v: [round(float(t), 4) for t in v]; lum = lambda v: float(np.asarray(v) @ W)
encf = lambda c: np.where(np.clip(c, 0, 1) <= 0.0031308, np.clip(c, 0, 1) * 12.92, 1.055 * np.clip(c, 0, 1) ** (1 / 2.4) - 0.055) * 255.0
def kept(v): return v[v[:, 1] >= 0.75 * np.median(v[:, 1])].mean(0)
def four(nb, nc, nt): return [float((nb[0] / nb[1]) / (nc[0] / nc[1])), float((nb @ W) / (nc @ W)), float((nc @ W) / (nt @ W)), float((nc[0] / nc[1]) / (nt[0] / nt[1]))]
sv = [float(t) for t in arg["SET"].split(",")]; SETF = [np.array([sv[0], sv[1], sv[1]]), np.array([sv[2], sv[3], sv[3]]), np.ones(3)]
PIC = {}; KD = {}
for tier in ("film", "rough"):
    path = os.path.join(tree, f"public/assets/men/donnie-head.{tier}.glb"); g, b = glbio.load(path); D = glbio.read_draw(g, b, "head"); ii = g["textures"][g["materials"][D["prim"]["material"]]["pbrMetallicRoughness"]["baseColorTexture"]["index"]]["source"]
    im8 = lambda gg, bb: np.asarray(Image.open(io.BytesIO(glbio.image_bytes(gg, bb, ii))).convert("RGB")).astype(np.float64)
    g2, b2 = glbio.load(os.path.join(arg["SCR2"], f"donnie-head.{tier}.scratch.glb")); a8, n8 = im8(g, b), im8(g2, b2)
    Lt, dLt, Ht, Wt, Kt, Pt, uvt, idxt, mv_ = TEX[tier]; cp, cu = cloud(Pt, uvt, idxt); PIC[tier] = (lin(a8), lin(n8), n8, Ht, Wt); KD[tier] = (cKDTree(cp), cu)
for name, spec in ((k[5:], c.split("|")) for k, c in arg.items() if k.startswith("CELL.")):
    pa = spec[0]; tier = "film" if name.startswith("film") else "rough"
    if pa == arg["A"]: mp = {k: a.astype(np.float32) for k, a in LAY.items()}
    else: ride, mp, info = carry(pa)
    sp = mp["sp"] > 0.5; nr = ~(mp["rep"] > 0.5); Ms = [sp & inbox(mp["x"], mp["y"], BB), sp & inbox(mp["x"], mp["y"], CB) & nr, sp & inbox(mp["x"], mp["y"], TB) & nr]
    St, Sd = rd(pa), rd(arg["DRAWN." + name]); pt, pd_ = backl(lin(St)), backl(lin(Sd)); La, Ln, n8, Ht, Wt = PIC[tier]; kd, cu = KD[tier]
    okk = sp & (St.max(2) < 254.5) & (Sd.max(2) < 254.5) & ((pt @ W) > 0.02); dq, jq = kd.query(np.stack([mp["x"][okk], mp["y"][okk], mp["z"][okk]], 1))
    tyq = np.clip((cu[jq, 1] * Ht).astype(int), 0, Ht - 1); txq = np.clip((cu[jq, 0] * Wt).astype(int), 0, Wt - 1); f = Ln[tyq, txq] / np.maximum(La[tyq, txq], 1e-6); qd = pd_[okk] / np.maximum(pt[okk], 1e-9)
    def piece(sel):
        m_ = np.zeros(okk.shape, np.uint8); m_[okk] = sel.astype(np.uint8); n_, lab, st, cen = cv2.connectedComponentsWithStats(m_, connectivity=8)
        if n_ < 2: return np.zeros(okk.shape, bool)
        return lab == (1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA])))
    def desc(m_):
        py, px_ = np.nonzero(m_)
        if not len(py): return None
        return {"px": int(m_.sum()), "middle x, y": r4([px_.mean(), py.mean()]), "cols 2 to 98 in 100": [int(t) for t in np.quantile(px_, [0.02, 0.98])], "rows 2 to 98 in 100": [int(t) for t in np.quantile(py, [0.02, 0.98])]}
    o = {"seen skin px read": int(okk.sum())}
    for mk_, selT, selD in (("CHEEK MARK", f[:, 1] > 1.30, qd[:, 1] > 1.30), ("JAW MARK", (f[:, 0] / f[:, 1] < 0.93) & (f[:, 1] < 1.15), (qd[:, 0] / np.maximum(qd[:, 1], 1e-9) < 0.93) & (qd[:, 1] < 1.15))):
        mT, mD = piece(selT), piece(selD); a, b = desc(mT), desc(mD); e = {"by my carry (paint laid)": a, "as drawn": b}
        if a and b:
            e["as drawn less by my carry: middle dx, dy (px; +x right, +y down)"] = r4(np.array(b["middle x, y"]) - np.array(a["middle x, y"])); e["edges, drawn less carry: left, right, top, bottom (px)"] = [b["cols 2 to 98 in 100"][0] - a["cols 2 to 98 in 100"][0], b["cols 2 to 98 in 100"][1] - a["cols 2 to 98 in 100"][1], b["rows 2 to 98 in 100"][0] - a["rows 2 to 98 in 100"][0], b["rows 2 to 98 in 100"][1] - a["rows 2 to 98 in 100"][1]]
            e["px in both over px in either"] = round(float((mT & mD).sum() / max((mT | mD).sum(), 1)), 4)
        bxm = Ms[0] if mk_ == "CHEEK MARK" else Ms[1]; e["share of my carried box's px inside the mark as drawn; the box's px"] = [round(float((bxm & mD).sum() / max(bxm.sum(), 1)), 4), int(bxm.sum())]
        core = cv2.erode(mD.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
        if core.sum() > 20:
            e["ON THE MARK AS DRAWN (its inside, 1 px off the edge): px; drawn over twin, r, g, b (ratio of means)"] = [int(core.sum()), r4(pd_[core].mean(0) / pt[core].mean(0))]
            e["the same px: the twin's lightness before tone, mean; the twin's peak channel, median"] = r4([(pt[core] @ W).mean(), np.median(pt[core].max(1))])
        o[mk_] = e
    out[name] = o; print(name, json.dumps(o))
json.dump(out, open(fout, "w"), indent=1); print("seconds", round(time.time() - t0, 1))
