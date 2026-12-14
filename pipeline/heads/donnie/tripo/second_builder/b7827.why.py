# B7827 5 (v), (c): WHY THE DRAWN CHEEK IS DARKER THAN SUMMED. Rule and forecasts F236 to F239 in
# B7827_5_5_2_0_WHY_THE_DRAWN_CHEEK_IS_DARKER_THAN_SUMMED_READS_RULE_AND_FORECASTS_FIRST.md. Pushed BEFORE it is run.
# It starts nothing, runs no test, types no line, makes no head file, opens NO copy of an approved picture, writes only its json.
# Each picture as it stood (the twin) and the one start's drawn still of the least setting are read on the twin's boxes.
# Three ways to the drawn box, each px before tone: (S) the twin's px times the SETTING's plain factors, as my sums laid them;
# (T) the twin's px times the paint truly laid under that px (the scratch head's texel over the page's, by the nearest place
# on that tier's mesh); (D) the drawn still itself. Px burnt in the twin or the drawn still are left out of all three.
# usage: as b7827.right2.py's, with SCR2=<dir of the least setting's scratch heads> and SET=cr,cg,jr,jg (the setting).
import os, sys, math
here = os.path.dirname(os.path.abspath(__file__)); b6 = open(os.path.join(here, "b7776.boxes.py")).read().split("\n")
j0 = next(i for i, l in enumerate(b6) if l.startswith("import io")); j1 = next(i for i, l in enumerate(b6) if l.startswith('out["cells"] = {}'))
exec("\n".join(b6[j0:j1]))
out = {"what": "B7827 5 (v), (c): why the drawn cheek is darker than summed: the setting's plain factors, the paint truly laid under each px, and the drawn still, on the boxes of the pictures as they stood; no start, nothing painted, no setting chosen"}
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
    o = {"the boxes' px: cheek, jaw, under": [int(m.sum()) for m in Ms]}; VS, VT, VD, V0 = [], [], [], []
    for k, m, sf in zip(("cheek", "jaw", "under"), Ms, SETF):
        ok = m & (St.max(2) < 254.5) & (Sd.max(2) < 254.5); d, j = kd.query(np.stack([mp["x"][ok], mp["y"][ok], mp["z"][ok]], 1))
        ty = np.clip((cu[j, 1] * Ht).astype(int), 0, Ht - 1); tx = np.clip((cu[j, 0] * Wt).astype(int), 0, Wt - 1); a, n = La[ty, tx], Ln[ty, tx]; f = n / np.maximum(a, 1e-6)
        t0_, tS, tT, tD = pt[ok], pt[ok] * sf, pt[ok] * f, pd_[ok]; m0 = t0_.mean(0)
        rS, rT, rD = tS.mean(0) / m0, tT.mean(0) / m0, tD.mean(0) / m0
        o[k] = {"px read (unburnt in both); left out as burnt in the twin, in the drawn": [int(ok.sum()), int((m & (St.max(2) >= 254.5)).sum()), int((m & (Sd.max(2) >= 254.5)).sum())],
                "miss to the mesh, median (m)": round(float(np.median(d)), 5),
                "the SETTING's factor r, g, b": r4(sf), "the paint truly laid over the paint as it stood, r, g, b: mean of the px' factors": r4(f.mean(0)), "the same: least, median, most on green": r4(np.quantile(f[:, 1], [0, 0.5, 1])),
                "share of the px whose texel moved (over 0.004 linear)": round(float((np.abs(n - a).max(1) > 0.004).mean()), 4), "share of the px whose green factor is within 2 in 100 of the setting's": round(float((np.abs(f[:, 1] / sf[1] - 1) <= 0.02).mean()), 4),
                "share of the px on a texel at the top of its scale (255) after the paint: r, g, b": r4((n8[ty, tx] >= 254.5).mean(0)),
                "the box before tone over the twin's, r, g, b: by the SETTING, by the PAINT LAID, as DRAWN": [r4(rS), r4(rT), r4(rD)],
                "of the SETTING's move, the share the PAINT LAID makes, and the share the DRAWN shows, r, g, b": [r4((rT - 1) / np.where(np.abs(rS - 1) < 1e-9, np.nan, rS - 1)), r4((rD - 1) / np.where(np.abs(rS - 1) < 1e-9, np.nan, rS - 1))],
                "of the PAINT LAID's move, the share the DRAWN shows, r, g, b": r4((rD - 1) / np.where(np.abs(rT - 1) < 1e-9, np.nan, rT - 1)),
                "lightness before tone over the twin's: SETTING, PAINT LAID, DRAWN": r4([lum(tS.mean(0)) / lum(m0), lum(tT.mean(0)) / lum(m0), lum(tD.mean(0)) / lum(m0)])}
        V0.append(encf(fwd(t0_))); VS.append(encf(fwd(tS))); VT.append(encf(fwd(tT))); VD.append(Sd[ok].astype(np.float64))
    o["THE MEASURE (one, two, three lightness, three red over green) on those px: the twin through the tone (CHECK against its own levels below)"] = r4(four(*[kept(v) for v in V0]))
    o["the twin's own levels, the same px"] = r4(four(*[kept(St[m & (St.max(2) < 254.5) & (Sd.max(2) < 254.5)].astype(np.float64)) for m in Ms]))
    o["by the SETTING (my sums' way)"] = r4(four(*[kept(v) for v in VS])); o["by the PAINT LAID"] = r4(four(*[kept(v) for v in VT])); o["as DRAWN"] = r4(four(*[kept(v) for v in VD]))
    o["DRAWN less SETTING; DRAWN less PAINT LAID"] = [r4(np.array(o["as DRAWN"]) - np.array(o["by the SETTING (my sums' way)"])), r4(np.array(o["as DRAWN"]) - np.array(o["by the PAINT LAID"]))]
    out[name] = o; print(name, json.dumps(o))
json.dump(out, open(fout, "w"), indent=1); print("seconds", round(time.time() - t0, 1))
