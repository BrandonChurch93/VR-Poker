# B7852 7 (B7847 4 (i) again): EACH BOX TRIED AGAINST ITS MARK, THE TRY PRINTED, THEN THE READ. Rule and forecasts F264 to F266 in
# B7852_7_1_0_EACH_BOX_TRIED_AGAINST_ITS_MARK_THEN_PARTS_ONE_AND_TWO_THREE_WAYS_RULE_AND_FORECASTS_FIRST.md. Pushed BEFORE it is run.
# It starts nothing, runs no test, types no line, makes no head file, opens NO copy, writes only its json.
# Loader, boxes, the carry, the marks (as laid by my carry; as drawn) are b7842.marks.py's own lines.
# (a) the box as carried. (c) the box moved by its mark's offset (drawn less carried, whole px). (d) the mark as drawn, its largest
# piece closed 3 by 3 and filled, on seen skin: no px dropped at its edge, none picked by colour inside it.
# THE TRY of a box: the share of its px inside (d), and how far its mark still lies from it (px). HELD: 0.95 or more and 1.5 px or less.
# usage: as b7842.marks.py's.
import os, sys, math
here = os.path.dirname(os.path.abspath(__file__)); b6 = open(os.path.join(here, "b7776.boxes.py")).read().split("\n")
j0 = next(i for i, l in enumerate(b6) if l.startswith("import io")); j1 = next(i for i, l in enumerate(b6) if l.startswith('out["cells"] = {}'))
exec("\n".join(b6[j0:j1]))
out = {"what": "B7852 7, B7847 4 (i) again: each box tried against its mark with the try printed, then parts one and two with the jaw read three ways (as carried; moved onto its mark; the mark's own filled region); no start, nothing painted, no setting chosen"}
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
    def fill(m_):
        c_ = cv2.morphologyEx(m_.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8)); cn = cv2.findContours(c_, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)[-2]
        g_ = np.zeros(c_.shape, np.uint8); cv2.drawContours(g_, cn, -1, 1, -1); return (g_ > 0) & sp
    def move(m_, dx, dy): return (cv2.warpAffine(m_.astype(np.uint8), np.float32([[1, 0, dx], [0, 1, dy]]), (m_.shape[1], m_.shape[0]), flags=cv2.INTER_NEAREST) > 0) & sp
    def mid(m_):
        py, px_ = np.nonzero(m_); return np.array([px_.mean(), py.mean()])
    unb = (St.max(2) < 254.5) & (Sd.max(2) < 254.5); o = {"tries": {}}; RD = {}; BM = {}; MF = {}
    for bn, bxm, selT, selD in (("cheek", Ms[0], f[:, 1] > 1.30, qd[:, 1] > 1.30), ("jaw", Ms[1], (f[:, 0] / f[:, 1] < 0.93) & (f[:, 1] < 1.15), (qd[:, 0] / np.maximum(qd[:, 1], 1e-9) < 0.93) & (qd[:, 1] < 1.15))):
        mT, mD = piece(selT), piece(selD); mF = fill(mD); off = mid(mD) - mid(mT); sh = [int(round(float(off[0]))), int(round(float(off[1])))]; bm = move(bxm, sh[0], sh[1])
        def tr(b_, left):
            ins = float((b_ & mF).sum() / max(b_.sum(), 1)); far = float(np.hypot(left[0], left[1])); return {"px": int(b_.sum()), "share inside the mark as drawn": round(ins, 4), "its mark still lies off it by dx, dy; px": [r4(left), round(far, 2)], "HELD": bool(ins >= 0.95 and far <= 1.5)}
        o["tries"][bn] = {"the mark as drawn: px picked, px of its filled region": [int(mD.sum()), int(mF.sum())], "(a) as carried": tr(bxm, off), "(c) moved by whole px": [sh, tr(bm, off - np.array(sh))],
            "(d) against (a): px in both over px in either": round(float((mF & bxm).sum() / max((mF | bxm).sum(), 1)), 4)}
        RD[bn] = {"a": bxm & unb, "c": bm & unb, "d": mF & unb}; BM[bn] = bm; MF[bn] = mF
    two = lambda c, j_: [round(float((c[0] / c[1]) / (j_[0] / j_[1])), 4), round(float((c @ W) / (j_ @ W)), 4)]
    for nm_, S_ in (("TWIN", St), ("DRAWN", Sd)):
        c = kept(S_[RD["cheek"]["a"]].astype(np.float64)); rr = {k: two(c, kept(S_[RD["jaw"][k]].astype(np.float64))) for k in ("a", "c", "d")}
        o[nm_ + ": part one, part two, cheek as carried; the jaw (a), (c), (d)"] = [rr["a"], rr["c"], rr["d"]]
        o[nm_ + ": (c) less (a); (d) less (a)"] = [r4(np.array(rr["c"]) - np.array(rr["a"])), r4(np.array(rr["d"]) - np.array(rr["a"]))]
        o[nm_ + ": the cheek read on ITS mark (d) in place of (a), jaw (a): part one, part two; less (a)'s"] = [two(kept(S_[RD["cheek"]["d"]].astype(np.float64)), kept(S_[RD["jaw"]["a"]].astype(np.float64))), r4(np.array(two(kept(S_[RD["cheek"]["d"]].astype(np.float64)), kept(S_[RD["jaw"]["a"]].astype(np.float64)))) - np.array(rr["a"]))]
    o["burnt share (either still) of: cheek (a), jaw (a), jaw (c), jaw (d)"] = r4([1 - (m_ & unb).sum() / max(m_.sum(), 1) for m_ in (Ms[0], Ms[1], BM["jaw"], MF["jaw"])])
    out[name] = o; print(name, json.dumps(o))
json.dump(out, open(fout, "w"), indent=1); print("seconds", round(time.time() - t0, 1))
