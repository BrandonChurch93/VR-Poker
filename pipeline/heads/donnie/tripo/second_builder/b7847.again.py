# B7847 4 (i), second part: THE LAUGH NUMBERS AGAIN ON THE BOX AS MARKED. Rule and forecasts F258 to F260 in
# B7847_4_1_1_PARTS_ONE_AND_TWO_ON_THE_LAUGHS_AGAIN_WITH_THE_JAW_READ_ON_ITS_PATCH_AS_DRAWN_RULE_AND_FORECASTS_FIRST.md.
# Pushed BEFORE it is run. It starts nothing, runs no test, types no line, makes no head file, opens NO copy, writes only its json.
# Loader, boxes, the carry, kept (dark px out) and the measure's parts are b7827.why.py's own lines. The jaw's patch as drawn is
# b7842.marks.py's JAW MARK (drawn over twin before tone: red over green under 0.93 with green under 1.15; the largest joined
# piece; 1 px inside its edge). Part one = cheek red over green over jaw red over green; part two = cheek lightness over jaw's;
# in levels, dark px left out, px burnt in either still left out and their share printed.
# usage: as b7827.why.py's.
import os, sys, math
here = os.path.dirname(os.path.abspath(__file__)); b6 = open(os.path.join(here, "b7776.boxes.py")).read().split("\n")
j0 = next(i for i, l in enumerate(b6) if l.startswith("import io")); j1 = next(i for i, l in enumerate(b6) if l.startswith('out["cells"] = {}'))
exec("\n".join(b6[j0:j1]))
out = {"what": "B7847 4 (i), second part: parts one and two of the measure on the four pictures, twin and drawn, with the jaw read on my carried box and on the jaw's patch as drawn; no start, nothing painted, no setting chosen"}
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
    unb = (St.max(2) < 254.5) & (Sd.max(2) < 254.5); okk = sp & unb & ((pt @ W) > 0.02); qd = pd_ / np.maximum(pt, 1e-9)
    sel = okk & (qd[..., 0] / np.maximum(qd[..., 1], 1e-9) < 0.93) & (qd[..., 1] < 1.15); n_, lab, st, cen = cv2.connectedComponentsWithStats(sel.astype(np.uint8), connectivity=8)
    mD = (lab == (1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA])))) if n_ > 1 else np.zeros(sel.shape, bool); core = cv2.erode(mD.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
    two = lambda c, j_: [round(float((c[0] / c[1]) / (j_[0] / j_[1])), 4), round(float((c @ W) / (j_ @ W)), 4)]
    burnt = lambda m_: r4([(m_ & (St.max(2) >= 254.5)).sum() / max(m_.sum(), 1), (m_ & (Sd.max(2) >= 254.5)).sum() / max(m_.sum(), 1)])
    ck, jc, jm = Ms[0] & unb, Ms[1] & unb, core & unb; o = {"px: cheek box, jaw box as carried, jaw patch as drawn (inside)": [int(ck.sum()), int(jc.sum()), int(jm.sum())], "burnt share, twin and drawn: cheek box, carried jaw box, jaw patch": [burnt(Ms[0]), burnt(Ms[1]), burnt(core)],
        "share of the carried jaw box inside the patch as drawn": round(float((Ms[1] & mD).sum() / max(Ms[1].sum(), 1)), 4)}
    for nm_, S_ in (("TWIN", St), ("DRAWN", Sd)):
        c = kept(S_[ck].astype(np.float64)); a = kept(S_[jc].astype(np.float64)); b = kept(S_[jm].astype(np.float64))
        o[nm_ + ": part one, part two: jaw on my carried box; jaw on the patch as drawn; the second less the first"] = [two(c, a), two(c, b), r4(np.array(two(c, b)) - np.array(two(c, a)))]
        o[nm_ + ": levels r, g, b (dark px out): cheek box; carried jaw box; jaw patch"] = [[round(float(t), 2) for t in v] for v in (c, a, b)]
    out[name] = o; print(name, json.dumps(o))
json.dump(out, open(fout, "w"), indent=1); print("seconds", round(time.time() - t0, 1))
