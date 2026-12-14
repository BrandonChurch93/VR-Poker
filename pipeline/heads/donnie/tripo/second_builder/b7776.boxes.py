# B7776 4 (i), (ii), (iii): boxes that hold, his measure on my eight kept cells and on my two copies. A SUM on my own files;
# rules and forecasts in B7776_0_THE_BOXES_THE_RULES_AND_THE_FORECASTS_BEFORE_THE_SUM.md. Pushed BEFORE it is run. It starts
# nothing, runs no test, types no line, opens nothing inside references/approved and writes only its json.
# usage: python3 -B b7776.boxes.py <fit.npz> <out.json> A=<still A> TREE=<tree> SCR=<dir of scratch heads> MARKS_A=eyeRow,mouthRow,c0,c1
#        CELL.<name>=<as it stood>|<with the repaint> ... [COPY.<name>=<png>|eyeRow,mouthRow,c0,c1 ...]
import io, os, sys, json, math, hashlib
here = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(here, "b7610.driver.py")).read().split("\n"); exec("\n".join(src[13:41]))
import cv2
from scipy.spatial import cKDTree
bx = open(os.path.join(here, "b7709.boxes.py")).read().split("\n")
i0 = next(i for i, l in enumerate(bx) if l.startswith("sift = ")); i1 = next(i for i, l in enumerate(bx) if l.startswith("def warp"))
GROW = 25; exec("\n".join(bx[i0:i1 + 1]))
tree = arg["TREE"]; sys.path.insert(0, os.path.join(tree, "pipeline/mouth")); import glbio
def ss(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
MB = np.array([0.0, -0.084, 0.010, 0.036, 0.012, 0.018]); r3 = lambda v: [round(float(t), 4) for t in v]
def facesel(P, tv):
    gm = ss(0.14, 0.26, tv @ W) * ss(0.03, 0.09, tv[:, 0] - tv[:, 2])
    return (np.linalg.norm((P - MB[:3]) / MB[3:], axis=1) > 1.15) & (gm > 0.5) & (P[:, 2] > -0.06) & (P[:, 1] > -0.13) & (P[:, 1] < 0.09)
out = {"what": "B7776 4: a clean box and a blotch box named by rest position, his measure on my eight cells and on my two copies; a sum, no start"}
TEX = {}
for tier in ("film", "rough"):
    path = os.path.join(tree, f"public/assets/men/donnie-head.{tier}.glb"); g, b = glbio.load(path); D = glbio.read_draw(g, b, "head"); At = D["attrs"]
    P = At["POSITION"]; uv = At["TEXCOORD_0"]; part = np.round(At["_PART"][:, 0]).astype(int); idx = np.asarray(glbio.acc(g, b, D["prim"]["indices"])).reshape(-1, 3).astype(np.int64)
    ii = g["textures"][g["materials"][D["prim"]["material"]]["pbrMetallicRoughness"]["baseColorTexture"]["index"]]["source"]
    a8 = np.asarray(Image.open(io.BytesIO(glbio.image_bytes(g, b, ii))).convert("RGB")).copy(); H, Wd = a8.shape[:2]; L = lin(a8.astype(np.float64))
    g2, b2 = glbio.load(os.path.join(arg["SCR"], f"donnie-head.{tier}.scratch.glb")); d8 = np.asarray(Image.open(io.BytesIO(glbio.image_bytes(g2, b2, ii))).convert("RGB")).copy(); dL = lin(d8.astype(np.float64))
    tx = np.clip((uv[:, 0] * Wd).astype(int), 0, Wd - 1); ty = np.clip((uv[:, 1] * H).astype(int), 0, H - 1); tv = L[ty, tx]
    rgv = tv[:, 0] / np.maximum(tv[:, 1], 1e-4); face = (part == 0) & facesel(P, tv); K = float(np.median(rgv[face]))
    moved = np.abs(d8.astype(int) - a8.astype(int)).max(2) > (2 if tier == "film" else 0)
    TEX[tier] = (L, dL, H, Wd, K, P, uv, idx, moved)
L, dL, H, Wd, K, Pf, uvf, idxf, movedf = TEX["film"]; u = full("u"); v = full("v"); X, Y, Z = full("x"), full("y"), full("z")
px = np.clip((u * Wd).astype(int), 0, Wd - 1); py = np.clip((v * H).astype(int), 0, H - 1); tvp = L[py, px]
skinpaint = skin & (ss(0.14, 0.26, tvp @ W) * ss(0.03, 0.09, tvp[..., 0] - tvp[..., 2]) > 0.5); rep = skin & (np.abs(dL[py, px] - L[py, px]).max(2) > 0.004)
rgp = tvp[..., 0] / np.maximum(tvp[..., 1], 1e-4); Hh, Ww = A.shape[:2]
inbox = lambda Xm, Ym, q: (Xm >= q[0]) & (Xm <= q[1]) & (Ym >= q[2]) & (Ym <= q[3])
BB = (0.050, 0.090, -0.056, -0.038); Bm = skinpaint & inbox(X, Y, BB); nB = int(Bm.sum())
mouth = skin & (np.linalg.norm((np.stack([X, Y, Z], -1) - MB[:3]) / MB[3:], axis=2) < 1.5); cands = []
for cx in np.arange(0.030, 0.1001, 0.004):
    for cy in np.arange(-0.125, -0.0689, 0.004):
        q = (round(cx - 0.020, 4), round(cx + 0.020, 4), round(cy - 0.009, 4), round(cy + 0.009, 4)); geo = skin & inbox(X, Y, q); n = int(geo.sum())
        if n < 0.6 * nB: continue
        bad = int((geo & ~skinpaint).sum() + (geo & rep).sum() + (geo & mouth).sum()); med = float(np.median(rgp[geo]) / K)
        cands.append((bad > 0, round(abs(med - 1), 4), q, n, bad, round(med, 4)))
cands.sort(); CB = cands[0][2]; Cm = skinpaint & inbox(X, Y, CB) & ~rep
def cloud(P, uv, idx, n=8):
    bc = np.array([[i, j, n - i - j] for i in range(n + 1) for j in range(n + 1 - i)], float) / n
    return np.einsum("bk,tkc->tbc", bc, P[idx]).reshape(-1, 3), np.einsum("bk,tkc->tbc", bc, uv[idx]).reshape(-1, 2)
def paint(tier, sel):
    Lt, dLt, Ht, Wt, Kt, Pt, uvt, idxt, mv = TEX[tier]; cp, cu = cloud(Pt, uvt, idxt); d, j = cKDTree(cp).query(np.stack([X[sel], Y[sel], Z[sel]], 1))
    tx = np.clip((cu[j, 0] * Wt).astype(int), 0, Wt - 1); ty = np.clip((cu[j, 1] * Ht).astype(int), 0, Ht - 1); a, n = Lt[ty, tx], dLt[ty, tx]
    return {"px": int(sel.sum()), "miss to the mesh, median": round(float(np.median(d)), 5), "red over green over K, median: as it stood, with the repaint": [round(float(np.median(a[:, 0] / np.maximum(a[:, 1], 1e-4)) / Kt), 3), round(float(np.median(n[:, 0] / np.maximum(n[:, 1], 1e-4)) / Kt), 3)],
            "share of the px at 1.10 K or over as it stood": round(float(((a[:, 0] / np.maximum(a[:, 1], 1e-4)) >= 1.10 * Kt).mean()), 3), "share of the px on a texel the repaint moved": round(float(mv[ty, tx].mean()), 3)}
out["the boxes by rest position"] = {"BLOTCH box: rest x from, to; rest y from, to (on the skin the fit sees)": list(BB), "CLEAN box: the same": list(CB),
    "the clean box's search: candidates, of them with no px against the rule, the pick's (px against the rule, paint over K), the next four": [len(cands), sum(1 for c in cands if not c[0]), [cands[0][4], cands[0][5]], [[list(c[2]), c[4], c[5]] for c in cands[1:5]]],
    "rest z under the blotch box, the clean box (medians)": [round(float(np.median(Z[Bm])), 4), round(float(np.median(Z[Cm])), 4)],
    "the paint under each, by the nearest place on each tier's mesh": {t: {"blotch": paint(t, Bm), "clean": paint(t, Cm)} for t in ("film", "rough")}}
print(json.dumps(out["the boxes by rest position"]))
dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); clahe = cv2.createCLAHE(2.0, (8, 8)); yy, xx = np.mgrid[0:Hh, 0:Ww].astype(np.float32)
LAY = {"x": X, "y": Y, "sp": skinpaint.astype(float), "rep": rep.astype(float), "skin": skin.astype(float)}
def carry(pS):
    M, info = hop(arg["A"], pS, skin); gA = cv2.warpAffine(gray(arg["A"]), M, (Ww, Hh)); fl = dis.calc(clahe.apply(gray(pS)), clahe.apply(gA), None)
    ride = {k: cv2.warpAffine(a.astype(np.float32), M, (Ww, Hh), flags=cv2.INTER_NEAREST) for k, a in LAY.items()}
    flow = {k: cv2.remap(a, xx + fl[..., 0], yy + fl[..., 1], cv2.INTER_NEAREST) for k, a in ride.items()}
    mag = np.hypot(fl[..., 0], fl[..., 1]); hd = flow["skin"] > 0.5; bq = flow["sp"] > 0.5
    info2 = {"marks moving as one, their miss": [info["moving as one"], info["their miss, median px"]], "the flow past the ride on the head's px: median, nine tenths, most (px)": r3(np.quantile(mag[hd], [0.5, 0.9, 1.0]))}
    return ride, flow, info2
def rect(m):
    ys, xs = np.nonzero(m)
    if not len(ys): return None
    return {"px": int(m.sum()), "cols, rows (least, most)": [[int(xs.min()), int(xs.max())], [int(ys.min()), int(ys.max())]], "cols, rows (2 to 98 in 100)": [[int(t) for t in np.quantile(xs, [0.02, 0.98])], [int(t) for t in np.quantile(ys, [0.02, 0.98])]]}
def measure(S, Bc, Cc):
    mb, mc = S[Bc].mean(0), S[Cc].mean(0); lb, lc = lin(S[Bc]).mean(0), lin(S[Cc]).mean(0)
    return {"blotch box, clean box drawn means": [[round(float(t), 1) for t in mb], [round(float(t), 1) for t in mc]], "clipped px in each": [int((S[Bc].max(1) >= 255).sum()), int((S[Cc].max(1) >= 255).sum())],
            "red over green, linear: blotch box, clean box": r3([lb[0] / lb[1], lc[0] / lc[1]]), "HIS MEASURE: drawn, linear": [round(float((mb[0] / mb[1]) / (mc[0] / mc[1])), 4), round(float((lb[0] / lb[1]) / (lc[0] / lc[1])), 4)]}
out["cells"] = {}
for name, spec in ((k[5:], c.split("|")) for k, c in arg.items() if k.startswith("CELL.")):
    pa, pn = spec; o = {}
    if pa == arg["A"]: ride = flow = {k: a.astype(np.float32) for k, a in LAY.items()}; o["the map"] = "the fit itself (still A)"
    else: ride, flow, o["the map"] = carry(pa)
    So, Sn = rd(pa), rd(pn); lo, ln = lin(So), lin(Sn); q = (ln[..., 0] / np.maximum(ln[..., 1], 1e-4)) / (lo[..., 0] / np.maximum(lo[..., 1], 1e-4)); mark = q < 0.97
    for tag, mp in (("by the flow", flow), ("by the ride alone", ride)):
        sp = mp["sp"] > 0.5; Bc = sp & inbox(mp["x"], mp["y"], BB); Cc = sp & inbox(mp["x"], mp["y"], CB) & ~(mp["rep"] > 0.5)
        ch = sp & (mp["x"] > 0.0) & (mp["x"] < 0.105) & (mp["y"] > -0.105) & (mp["y"] < -0.015); mr = mp["rep"] > 0.5
        e = {"MAP CHECK on the cheek: px the map calls repainted, share of them marked (q under 0.97); px marked, share of them the map calls repainted": [int((ch & mr).sum()), round(float(mark[ch & mr].mean()), 3), int((ch & mark).sum()), round(float(mr[ch & mark].mean()), 3)],
             "BLOTCH box": rect(Bc), "CLEAN box": rect(Cc), "share of the px repainted skin BY THE MARK: blotch box, clean box": [round(float(mark[Bc].mean()), 3), round(float(mark[Cc].mean()), 3)],
             "share of the px on a repainted texel by the map: blotch box, clean box": [round(float(mr[Bc].mean()), 3), round(float(mr[Cc].mean()), 3)],
             "q's median: blotch box, clean box": r3([np.median(q[Bc]), np.median(q[Cc])]), "as it stood": measure(So, Bc, Cc), "with the repaint": measure(Sn, Bc, Cc)}
        o[tag] = e
        if pa == arg["A"]: break
    o["stills"] = [pa, pn]; out["cells"][name] = o; print(name, json.dumps(o))
if any(k.startswith("COPY.") for k in arg):
    ma = [float(t) for t in arg["MARKS_A"].split(",")]; rB = rect(Bm)["cols, rows (2 to 98 in 100)"]; rC = rect(Cm)["cols, rows (2 to 98 in 100)"]; out["copies"] = {"marks on A (eye row, mouth corner row, col mark 0, col mark 1)": ma, "the boxes on A (cols, rows, 2 to 98 in 100): blotch, clean": [rB, rC]}
    for name, spec in ((k[5:], c.split("|")) for k, c in arg.items() if k.startswith("COPY.")):
        mc = [float(t) for t in spec[1].split(",")]; C = rd(spec[0])
        def to(r):
            cx = sorted(int(round(mc[2] + (c - ma[2]) / (ma[3] - ma[2]) * (mc[3] - mc[2]))) for c in r[0]); cy = sorted(int(round(mc[0] + (c - ma[0]) / (ma[1] - ma[0]) * (mc[1] - mc[0]))) for c in r[1]); return cx, cy
        (bx_, by_), (cx_, cy_) = to(rB), to(rC); Bc = np.zeros(C.shape[:2], bool); Bc[by_[0]:by_[1] + 1, bx_[0]:bx_[1] + 1] = True; Cc = np.zeros(C.shape[:2], bool); Cc[cy_[0]:cy_[1] + 1, cx_[0]:cx_[1] + 1] = True
        o = {"the copy": spec[0], "sha256, first 8": hashlib.sha256(open(spec[0], "rb").read()).hexdigest()[:8], "size": [int(C.shape[1]), int(C.shape[0])], "marks on the copy, by my look": mc, "BLOTCH box: cols, rows, px": [bx_, by_, int(Bc.sum())], "CLEAN box: cols, rows, px": [cx_, cy_, int(Cc.sum())]}
        o.update(measure(C, Bc, Cc))
        # MEND before the copies' sum (after the one look at the copies, B7776_0's last part): px whose drawn G is under 0.75 of their box's median G (hair, the mouth's dark) are counted, and the measure given again without them.
        kB = Bc & (C[..., 1] >= 0.75 * np.median(C[Bc][:, 1])); kC = Cc & (C[..., 1] >= 0.75 * np.median(C[Cc][:, 1]))
        o["px left out as dark: blotch box, clean box"] = [int(Bc.sum() - kB.sum()), int(Cc.sum() - kC.sum())]; o["WITHOUT THE DARK PX"] = measure(C, kB, kC)
        out["copies"][name] = o; print(name, json.dumps(o))
json.dump(out, open(fout, "w"), indent=1); print("seconds", round(time.time() - t0, 1))
