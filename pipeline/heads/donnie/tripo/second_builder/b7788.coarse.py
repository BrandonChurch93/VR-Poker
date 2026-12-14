# B7788 2 (i), (ii), (iii): how coarse the copies' boxes are; why rough at rest reads over film at rest; the change at two
# strengths past the one made, by sum. A SUM on my own files; rules and forecasts in
# B7788_0_THE_RULES_AND_THE_FORECASTS_BEFORE_THE_SUM.md. Pushed BEFORE it is run. It starts nothing, runs no test, types no
# line, makes no head file, opens nothing inside references/approved and writes only its json (sums; no px of a picture).
# usage: as b7776.boxes.py's (its own lines are run here up to its cells, so the boxes and the maps are the SAME).
import os, sys
here = os.path.dirname(os.path.abspath(__file__)); b6 = open(os.path.join(here, "b7776.boxes.py")).read().split("\n")
j0 = next(i for i, l in enumerate(b6) if l.startswith("import io")); j1 = next(i for i, l in enumerate(b6) if l.startswith('out["cells"] = {}'))
exec("\n".join(b6[j0:j1]))
out = {"what": "B7788 2: the copies' boxes moved 4 px; the tiers' paint under the boxes and the cap K by tier; the change at strengths past the one made, by sum; no start, no head file"}
encf = lambda c: np.where(np.clip(c, 0, 1) <= 0.0031308, np.clip(c, 0, 1) * 12.92, 1.055 * np.clip(c, 0, 1) ** (1 / 2.4) - 0.055) * 255.0
rgm = lambda a: float(np.median(a[:, 0] / np.maximum(a[:, 1], 1e-4)))
SS = [0.0, 1.0, 1.5, 2.0]
# ---- (ii) by picture: the paint under the boxes on each tier, absolute; K by each tier's own points and by the other's
ATT = {}
for tier in ("film", "rough"):
    g, b = glbio.load(os.path.join(tree, f"public/assets/men/donnie-head.{tier}.glb")); At = glbio.read_draw(g, b, "head")["attrs"]
    ATT[tier] = (At["POSITION"], At["TEXCOORD_0"], np.round(At["_PART"][:, 0]).astype(int))
def tex_at(tier, pts, s=0.0):
    Lt, dLt, Ht, Wt, Kt, Pt, uvt, idxt, mv = TEX[tier]
    if tier not in CL: CL[tier] = cloud(Pt, uvt, idxt); KD[tier] = cKDTree(CL[tier][0])
    d, j = KD[tier].query(pts); cu = CL[tier][1]; tx = np.clip((cu[j, 0] * Wt).astype(int), 0, Wt - 1); ty = np.clip((cu[j, 1] * Ht).astype(int), 0, Ht - 1)
    return np.clip(Lt[ty, tx] + s * (dLt[ty, tx] - Lt[ty, tx]), 0, None)
CL = {}; KD = {}; ptsB = np.stack([X[Bm], Y[Bm], Z[Bm]], 1); ptsC = np.stack([X[Cm], Y[Cm], Z[Cm]], 1); tiers = {}
for tier in ("film", "rough"):
    Lt, dLt, Ht, Wt, Kt, Pt, uvt, idxt, mv = TEX[tier]; P, uv, part = ATT[tier]; other = "rough" if tier == "film" else "film"
    tx = np.clip((uv[:, 0] * Wt).astype(int), 0, Wt - 1); ty = np.clip((uv[:, 1] * Ht).astype(int), 0, Ht - 1); tv = Lt[ty, tx]; face = (part == 0) & facesel(P, tv)
    tvo = tex_at(other, P); faceo = (part == 0) & facesel(P, tvo)
    tiers[tier] = {"the paint: size": [Wt, Ht], "K as the repaint took it (this tier's picture on this tier's own face points)": round(Kt, 4), "the face's points": int(face.sum()),
        "K read again here": round(rgm(tv[face]), 4), "the OTHER tier's picture on THIS tier's face points (nearest place on the other's mesh): K": round(rgm(tvo[face]), 4),
        "the same, the face chosen by the other's picture": round(rgm(tvo[faceo]), 4),
        "paint under the BLOTCH box, red over green ABSOLUTE, median, at strengths 0, 1, 1.5, 2": r3([rgm(tex_at(tier, ptsB, s)) for s in SS]),
        "paint under the CLEAN box, the same": r3([rgm(tex_at(tier, ptsC, s)) for s in SS]),
        "paint under the BLOTCH box, luminance, mean, at strengths 0, 1, 1.5, 2": r3([float((tex_at(tier, ptsB, s) @ W).mean()) for s in SS])}
fb1 = rgm(tex_at("film", ptsB, 1.0)); lo, hi = 0.5, 3.0
for _ in range(40):
    mid = (lo + hi) / 2
    if rgm(tex_at("rough", ptsB, mid)) > fb1: lo = mid
    else: hi = mid
SQ = round((lo + hi) / 2, 4); out["the tiers, by picture"] = tiers
out["the strength at which ROUGH's paint under the blotch box comes down to FILM's with the repaint (red over green, absolute)"] = [SQ, round(rgm(tex_at("rough", ptsB, SQ)), 4), round(fb1, 4)]
print(json.dumps(out, indent=1))
# ---- (iii) and (ii): the four cells at strengths past the one made, by sum: each px before tone (b7610's model) moved from
# as it stood towards with the repaint by s times their difference; drawn again by the model; his measure on the SAME boxes.
ker = np.ones((25, 25), np.uint8); out["cells"] = {}
for name, spec in ((k[5:], c.split("|")) for k, c in arg.items() if k.startswith("CELL.")):
    pa, pn = spec
    if pa == arg["A"]: mp = {k: a.astype(np.float32) for k, a in LAY.items()}
    else: ride, mp, info = carry(pa)
    So, Sn = rd(pa), rd(pn); l0, l1 = lin(So), lin(Sn); q = (l1[..., 0] / np.maximum(l1[..., 1], 1e-4)) / (l0[..., 0] / np.maximum(l0[..., 1], 1e-4)); mark = q < 0.97
    sp = mp["sp"] > 0.5; Bc = sp & inbox(mp["x"], mp["y"], BB); Cc = sp & inbox(mp["x"], mp["y"], CB) & ~(mp["rep"] > 0.5)
    ring = sp & (cv2.dilate(Bc.astype(np.uint8), ker) > 0) & ~Bc & ~mark & ~(mp["rep"] > 0.5)
    ys, xs = np.nonzero(Bc | Cc | ring); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; sl = (slice(y0, y1), slice(x0, x1))
    p0, p1 = backl(l0[sl]), backl(l1[sl]); b_, c_, r_ = Bc[sl], Cc[sl], ring[sl]; o = {"px: blotch box, clean box, ring": [int(Bc.sum()), int(Cc.sum()), int(ring.sum())], "read off the stills": {"as it stood": measure(So, Bc, Cc)["HIS MEASURE: drawn, linear"], "with the repaint": measure(Sn, Bc, Cc)["HIS MEASURE: drawn, linear"]},
        "before tone, the blotch box's mean with the repaint over as it stood (r, g, b)": r3(p1[b_].mean(0) / p0[b_].mean(0)), "by strength": {}}
    for s in SS + [SQ]:
        Sm = encf(fwd(np.clip(p0 + s * (p1 - p0), 0, None))); m = measure(Sm, b_, c_); lb, lr = lin(Sm[b_]).mean(0), lin(Sm[r_]).mean(0)
        o["by strength"][str(s)] = {"HIS MEASURE by the model: drawn, linear": m["HIS MEASURE: drawn, linear"], "blotch box, clean box drawn means": m["blotch box, clean box drawn means"],
            "the blotch box's red over green over the ring's (unrepainted skin within 12 px of it), linear": round(float((lb[0] / lb[1]) / (lr[0] / lr[1])), 4), "the box's luminance over the ring's": round(float((lb @ W) / (lr @ W)), 4)}
    out["cells"][name] = o; print(name, json.dumps(o))
# film at rest only: how far the box's light follows the paint (the fit gives each px its texel)
Lf, dLf = TEX["film"][0], TEX["film"][1]; So, Sn = rd(arg["A"]), rd([c.split("|")[1] for k, c in arg.items() if k.startswith("CELL.") and c.split("|")[0] == arg["A"]][0]); p0, p1 = backl(lin(So[Bm])), backl(lin(Sn[Bm])); t0_, t1_ = Lf[py, px][Bm], dLf[py, px][Bm]
out["film at rest, the blotch box: the paint's new over old (means r, g, b); the px before tone, new over old; the share of the paint's move the px follow"] = [r3(t1_.mean(0) / t0_.mean(0)), r3(p1.mean(0) / p0.mean(0)), r3((p1.mean(0) / p0.mean(0) - 1) / (t1_.mean(0) / t0_.mean(0) - 1))]
print(json.dumps(out["film at rest, the blotch box: the paint's new over old (means r, g, b); the px before tone, new over old; the share of the paint's move the px follow"]))
# ---- (i) the copies' boxes moved 4 px
if any(k.startswith("COPY.") for k in arg):
    ma = [float(t) for t in arg["MARKS_A"].split(",")]; rB = rect(Bm)["cols, rows (2 to 98 in 100)"]; rC = rect(Cm)["cols, rows (2 to 98 in 100)"]; out["copies"] = {}
    for name, spec in ((k[5:], c.split("|")) for k, c in arg.items() if k.startswith("COPY.")):
        mc = [float(t) for t in spec[1].split(",")]; C = rd(spec[0])
        def to(r):
            cx = sorted(int(round(mc[2] + (c - ma[2]) / (ma[3] - ma[2]) * (mc[3] - mc[2]))) for c in r[0]); cy = sorted(int(round(mc[0] + (c - ma[0]) / (ma[1] - ma[0]) * (mc[1] - mc[0]))) for c in r[1]); return cx, cy
        (bx_, by_), (cx_, cy_) = to(rB), to(rC)
        def read(db, dc):
            Bc = np.zeros(C.shape[:2], bool); Bc[by_[0] + db[1]:by_[1] + 1 + db[1], bx_[0] + db[0]:bx_[1] + 1 + db[0]] = True; Cc = np.zeros(C.shape[:2], bool); Cc[cy_[0] + dc[1]:cy_[1] + 1 + dc[1], cx_[0] + dc[0]:cx_[1] + 1 + dc[0]] = True
            kB = Bc & (C[..., 1] >= 0.75 * np.median(C[Bc][:, 1])); kC = Cc & (C[..., 1] >= 0.75 * np.median(C[Cc][:, 1]))
            return [measure(C, kB, kC)["HIS MEASURE: drawn, linear"][0], measure(C, Bc, Cc)["HIS MEASURE: drawn, linear"][0], int(Bc.sum() - kB.sum()), int(Cc.sum() - kC.sum())]
        o = {"sha256, first 8": hashlib.sha256(open(spec[0], "rb").read()).hexdigest()[:8], "BLOTCH box, CLEAN box: cols, rows": [[bx_, by_], [cx_, cy_]], "each reading": "his measure drawn without the dark px, with every px, dark px left out of the blotch box, of the clean box", "as placed": read((0, 0), (0, 0))}
        for step in (4, 8):
            mv = {"up": (0, -step), "down": (0, step), "left": (-step, 0), "right": (step, 0)}; e = {"both boxes together": {k: read(d, d) for k, d in mv.items()}, "the blotch box alone": {k: read(d, (0, 0)) for k, d in mv.items()}, "the clean box alone": {k: read((0, 0), d) for k, d in mv.items()}}
            allv = [o["as placed"][0]] + [v[0] for grp in e.values() for v in grp.values()]; tog = [o["as placed"][0]] + [v[0] for v in e["both boxes together"].values()]
            e["LEAST, MOST without the dark px: both together (5 readings); all 13 readings"] = [[min(tog), max(tog)], [min(allv), max(allv)]]; o[f"moved {step} px"] = e
        out["copies"][name] = o; print(name, json.dumps(o))
json.dump(out, open(fout, "w"), indent=1); print("seconds", round(time.time() - t0, 1))
