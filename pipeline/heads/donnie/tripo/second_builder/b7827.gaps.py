# B7827 5 (v), third entry, second step: THE TWO GAPS BY SUM. Rule and forecasts F245 to F248 in the part added to
# B7827_5_5_3_0_THE_HEADS_LIGHT_BLOCK_READ_AND_THE_TWO_GAPS_SET_AGAINST_ITS_LINES_READS_RULE_AND_FORECASTS_FIRST.md.
# Pushed BEFORE it is run. It starts nothing, runs no test, types no line, makes no head file, opens NO copy, writes only its json.
# Loader, boxes, the paint laid (T) and the drawn (D) are b7827.why.py's own lines. Added, by file (src/world/lights.ts, read only):
# G, the skin grade (1452 to 1465; donnie's grade 1.92, 2.48, 2.28 at 158): mask = ss(0.14, 0.26, lightness of the paint) *
#   ss(0.03, 0.09, paint r - paint b) * (1 - mouth keep); paint = mix(paint, paint * grade, mask). The paint is taken as the
#   colour picture's texel, linear, times the material's base colour factor (printed).
# K, the lip knee (1424): mask by rest x, y AND z; peak of the three channels over 0.550: new = 0.550 + over / (1 + 2.2 over);
#   all three times mix(1, new / peak, mask). The px before tone is taken as the knee's sum times SCALE (rule: 1.00; 0.80 and
#   1.25 printed beside it, judged by 1.00 alone).
# M = the twin's px with the knee undone, times the paint laid, times the grade's change, the knee laid again.
# usage: as b7827.why.py's.
import os, sys, math
here = os.path.dirname(os.path.abspath(__file__)); b6 = open(os.path.join(here, "b7776.boxes.py")).read().split("\n")
j0 = next(i for i, l in enumerate(b6) if l.startswith("import io")); j1 = next(i for i, l in enumerate(b6) if l.startswith('out["cells"] = {}'))
exec("\n".join(b6[j0:j1]))
out = {"what": "B7827 5 (v), third entry, second step: the cheek and jaw boxes by the paint laid (T), the skin grade's mask (G), the lip knee with z in (K) and both (M), beside the drawn (D); no start, nothing painted, no setting chosen"}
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
def press(P, m):
    o = np.maximum(P - K0, 0); new = K0 + o / (1 + o * KS); return np.where((P > K0) & (m > 1e-4), (1 - m) + m * new / np.maximum(P, 1e-9), 1.0)
def unpress(q, m):
    lo = q.copy(); hi = np.maximum(q, K0) + 50.0
    for _ in range(70):
        mid = (lo + hi) / 2; under = mid * press(mid, m) < q; lo = np.where(under, mid, lo); hi = np.where(under, hi, mid)
    return (lo + hi) / 2
def knee(t0_, fac, mk, sc):
    q = t0_.max(1) / sc; P = unpress(q, mk); a2 = t0_ / sc * (P / np.maximum(q, 1e-9))[:, None] * fac; return a2 * press(a2.max(1), mk)[:, None] * sc, q, P, press(a2.max(1), mk)
K0, KS = 0.550, 2.200; GRD = np.array([1.92, 2.48, 2.28]); MBX = np.array([0.0, -0.084, 0.010, 0.036, 0.012, 0.018]); lv = lambda px: float(kept(encf(fwd(px))) @ W)
def gmask(p, x_, y_, z_):
    keep = 1 - ss(0.75, 1.15, np.linalg.norm((np.stack([x_, y_, z_], 1) - MBX[:3]) / MBX[3:], axis=1)); return ss(0.14, 0.26, p @ W) * ss(0.03, 0.09, p[:, 0] - p[:, 2]) * (1 - keep)
BCF = {}
for tier in ("film", "rough"):
    for nm_, pth in (("placed", os.path.join(tree, f"public/assets/men/donnie-head.{tier}.glb")), ("scratch", os.path.join(arg["SCR2"], f"donnie-head.{tier}.scratch.glb"))):
        g_, b_ = glbio.load(pth); D_ = glbio.read_draw(g_, b_, "head"); BCF[tier + " " + nm_] = g_["materials"][D_["prim"]["material"]]["pbrMetallicRoughness"].get("baseColorFactor", "none (1)")
out["the material's base colour factor"] = BCF; print(json.dumps(BCF)); shown = {"cheek": [], "jaw": []}
for name, spec in ((k[5:], c.split("|")) for k, c in arg.items() if k.startswith("CELL.")):
    pa = spec[0]; tier = "film" if name.startswith("film") else "rough"
    if pa == arg["A"]: mp = {k: a.astype(np.float32) for k, a in LAY.items()}
    else: ride, mp, info = carry(pa)
    sp = mp["sp"] > 0.5; nr = ~(mp["rep"] > 0.5); Ms = [sp & inbox(mp["x"], mp["y"], BB), sp & inbox(mp["x"], mp["y"], CB) & nr, sp & inbox(mp["x"], mp["y"], TB) & nr]
    St, Sd = rd(pa), rd(arg["DRAWN." + name]); pt, pd_ = backl(lin(St)), backl(lin(Sd)); La, Ln, n8, Ht, Wt = PIC[tier]; kd, cu = KD[tier]
    o = {"the boxes' px: cheek, jaw": [int(m.sum()) for m in Ms[:2]]}
    for k, m in zip(("cheek", "jaw"), Ms[:2]):
        ok = m & (St.max(2) < 254.5) & (Sd.max(2) < 254.5); d, j = kd.query(np.stack([mp["x"][ok], mp["y"][ok], mp["z"][ok]], 1))
        ty = np.clip((cu[j, 1] * Ht).astype(int), 0, Ht - 1); tx = np.clip((cu[j, 0] * Wt).astype(int), 0, Wt - 1); a, n = La[ty, tx], Ln[ty, tx]; f = n / np.maximum(a, 1e-6)
        t0_, tD = pt[ok], pd_[ok]; x_, y_, z_ = mp["x"][ok], mp["y"][ok], mp["z"][ok]; m0 = t0_.mean(0)
        mk = (1 - ss(0.048, 0.064, np.abs(x_))) * ss(-0.155, -0.136, y_) * (1 - ss(-0.074, -0.064, y_)) * ss(-0.025, -0.005, z_)
        go, gn = gmask(a, x_, y_, z_), gmask(n, x_, y_, z_); GR = (1 + (GRD - 1) * gn[:, None]) / (1 + (GRD - 1) * go[:, None])
        tT, tG = t0_ * f, t0_ * f * GR; (tK, q, P, pk), (tM, _, _, pm) = knee(t0_, f, mk, 1.0), knee(t0_, f * GR, mk, 1.0)
        rr = lambda t: t.mean(0) / m0; miss = lambda t: round(float(np.abs(rr(t) - rr(tD)).max()), 4); dl = float(kept(Sd[ok].astype(np.float64)) @ W)
        e = {"px read": int(ok.sum()),
             "the paint (texel, linear) as it stood, mean r, g, b; its lightness: least, median, most; r less b: least, median, most": [r4(a.mean(0)), r4(np.quantile(a @ W, [0, 0.5, 1])), r4(np.quantile(a[:, 0] - a[:, 2], [0, 0.5, 1]))],
             "the paint laid: the same": [r4(n.mean(0)), r4(np.quantile(n @ W, [0, 0.5, 1])), r4(np.quantile(n[:, 0] - n[:, 2], [0, 0.5, 1]))],
             "the grade's mask: mean before, mean after the paint; share of px under 0.99 before, after": r4([go.mean(), gn.mean(), (go < 0.99).mean(), (gn < 0.99).mean()]),
             "the grade's change (after over before), mean r, g, b": r4(GR.mean(0)),
             "the knee's mask (z in): mean, least, most; share of px the knee bites in the twin; its factor's mean in the twin, after the paint (K), after the paint and grade (M)": r4([mk.mean(), mk.min(), mk.max(), ((q > K0) & (mk > 1e-4)).mean(), (q / np.maximum(P, 1e-9)).mean(), pk.mean(), pm.mean()]),
             "the twin's peak channel before tone: least, median, most": r4(np.quantile(q, [0, 0.5, 1])),
             "the box before tone over the twin's, r, g, b: T, G, K, M, D": [r4(rr(tT)), r4(rr(tG)), r4(rr(tK)), r4(rr(tM)), r4(rr(tD))],
             "greatest miss from the DRAWN, of r, g, b: T, G, K, M": [miss(tT), miss(tG), miss(tK), miss(tM)],
             "M by SCALE 0.80, 1.25: greatest miss from the DRAWN": [miss(knee(t0_, f * GR, mk, 0.80)[0]), miss(knee(t0_, f * GR, mk, 1.25)[0])],
             "lightness in LEVELS (after tone, dark px out): T, K, M, D; D over T, D over K, D over M": r4([lv(tT), lv(tK), lv(tM), dl, dl / lv(tT), dl / lv(tK), dl / lv(tM)])}
        shown[k].append(miss(tM) <= 0.010); o[k] = e
    out[name] = o; print(name, json.dumps(o))
out["SHOWN by M (within 0.010 on r, g, b on all four pictures): cheek, jaw"] = [bool(all(shown["cheek"])), bool(all(shown["jaw"]))]; out["by picture, M within 0.010: cheek, jaw"] = shown
print(json.dumps({"SHOWN cheek, jaw": out["SHOWN by M (within 0.010 on r, g, b on all four pictures): cheek, jaw"], "by picture": shown}))
json.dump(out, open(fout, "w"), indent=1); print("seconds", round(time.time() - t0, 1))
