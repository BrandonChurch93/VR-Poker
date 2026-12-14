# B7842 3, owed by B7842_3_1: THE LAUGHS' RED ON THE JAW BOX. Rule and forecasts F252 to F254 in
# B7842_3_2_WHERE_THE_JAWS_PAINTED_PATCH_LIES_ON_THE_DRAWN_STILLS_AGAINST_WHERE_MY_READER_CARRIES_THE_BOX_RULE_AND_FORECASTS_FIRST.md.
# Pushed BEFORE it is run. It starts nothing, runs no test, types no line, makes no head file, opens NO copy, writes only its json.
# Loader, boxes, the carry and the paint laid are b7827.why.py's own lines. Added: in a window of 16 px about the jaw box, on seen
# skin, unburnt: rhoD = (drawn over twin, red) over (drawn over twin, green), before tone (a one-factor knee cancels in it);
# rhoT = the paint laid's red factor over its green factor at the px's carried place. The patch is where rho is near 0.857.
# For whole-px shifts (dx, dy) from -12 to 12: the mean of |rhoD(x, y) - rhoT(x - dx, y - dy)| on the jaw box grown by 4 px.
# MENDED after its first run fell on the second picture: my loop's names yy, xx overwrote the carry's own px grid. Renamed; no sum changed.
# usage: as b7827.why.py's.
import os, sys, math
here = os.path.dirname(os.path.abspath(__file__)); b6 = open(os.path.join(here, "b7776.boxes.py")).read().split("\n")
j0 = next(i for i, l in enumerate(b6) if l.startswith("import io")); j1 = next(i for i, l in enumerate(b6) if l.startswith('out["cells"] = {}'))
exec("\n".join(b6[j0:j1]))
out = {"what": "B7842 3, owed: where the jaw's painted patch truly lies on the drawn stills against where my reader carries the jaw box; drawn over twin, red over green, set beside the paint laid's, by shifts of whole px; no start, nothing painted, no setting chosen"}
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
    o = {}; jb = Ms[1]; ys, xs = np.nonzero(jb); R = 16; H_, W_ = jb.shape; y0, y1, x0, x1 = max(ys.min() - R, 0), min(ys.max() + R + 1, H_), max(xs.min() - R, 0), min(xs.max() + R + 1, W_)
    win = np.zeros_like(jb); win[y0:y1, x0:x1] = True; ok = win & sp & (St.max(2) < 254.5) & (Sd.max(2) < 254.5)
    d, j = kd.query(np.stack([mp["x"][ok], mp["y"][ok], mp["z"][ok]], 1)); ty = np.clip((cu[j, 1] * Ht).astype(int), 0, Ht - 1); tx = np.clip((cu[j, 0] * Wt).astype(int), 0, Wt - 1); f = Ln[ty, tx] / np.maximum(La[ty, tx], 1e-6)
    F3 = np.full(jb.shape + (3,), np.nan); F3[ok] = f; rT = F3[..., 0] / F3[..., 1]; rD = np.full(jb.shape, np.nan); q = pd_[ok] / np.maximum(pt[ok], 1e-9); rD[ok] = q[:, 0] / np.maximum(q[:, 1], 1e-9)
    core = cv2.dilate(jb.astype(np.uint8), np.ones((9, 9), np.uint8)) > 0; core &= ok; cy, cx = np.nonzero(core); best = None; grid = {}
    for dy in range(-12, 13):
        for dx in range(-12, 13):
            sy_, sx_ = cy - dy, cx - dx; inb = (sy_ >= 0) & (sy_ < H_) & (sx_ >= 0) & (sx_ < W_); v = np.full(len(cy), np.nan); v[inb] = rT[sy_[inb], sx_[inb]]; fin = np.isfinite(v)
            if fin.mean() < 0.90: continue
            sc = float(np.abs(rD[cy, cx][fin] - v[fin]).mean()); grid[(dx, dy)] = sc
            if best is None or sc < best[0]: best = (sc, dx, dy)
    sc, bx, by = best; inj = jb & ok; jy, jx = np.nonzero(inj)
    def over(dx, dy):
        sy_, sx_ = jy - dy, jx - dx; fs = F3[np.clip(sy_, 0, H_ - 1), np.clip(sx_, 0, W_ - 1)]; fin = np.isfinite(fs).all(1); tT = pt[jy[fin], jx[fin]] * fs[fin]; return r4(pd_[jy[fin], jx[fin]].mean(0) / tT.mean(0)), int(fin.sum())
    o = {"the jaw box on the still: px, height, width (px)": [int(inj.sum()), int(ys.max() - ys.min() + 1), int(xs.max() - xs.min() + 1)], "window's px read; grown box's px": [int(ok.sum()), int(core.sum())],
         "in the jaw box: mean rhoT (paint laid), mean rhoD (drawn); share of px with rho over 0.93 (as if red unpainted): by the paint laid, as drawn": r4([np.nanmean(rT[inj]), np.nanmean(rD[inj]), (rT[inj] > 0.93).mean(), (rD[inj] > 0.93).mean()]),
         "the miss at no shift; the least miss; its shift dx, dy (px; +x right, +y DOWN the still)": [round(grid[(0, 0)], 4), round(sc, 4), bx, by],
         "the three next least: miss, dx, dy": [[round(v, 4), k[0], k[1]] for k, v in sorted(grid.items(), key=lambda t: t[1])[1:4]],
         "the jaw box, drawn over paint laid, r, g, b; px: at no shift": over(0, 0), "the same with the paint laid shifted by the least-miss shift": over(bx, by)}
    a0, a1 = o["the jaw box, drawn over paint laid, r, g, b; px: at no shift"][0], o["the same with the paint laid shifted by the least-miss shift"][0]; o["red's factor less green's: at no shift, shifted"] = [round(a0[0] - a0[1], 4), round(a1[0] - a1[1], 4)]
    out[name] = o; print(name, json.dumps(o))
json.dump(out, open(fout, "w"), indent=1); print("seconds", round(time.time() - t0, 1))
