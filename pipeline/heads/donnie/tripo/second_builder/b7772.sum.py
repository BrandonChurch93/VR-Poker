# B7772 3 (i), (ii), (iii): a SUM on my own files; rules in B7772_0_THE_READS_AND_THE_RULES_NAMED_BEFORE_THE_SUM.md. Pushed BEFORE
# it is run. It starts nothing, runs no test, types no line, opens no approved picture and writes only its json.
# usage: python3 -B b7772.sum.py <fit.npz> <out.json> A=<still A> TREE=<tree> SCR=<dir of scratch heads> MASKS=<npz> COPYNUM=level,red
#        CELL.<name>=<as it stood>|<with the repaint>|<mask key as>|<mask key new>|<forecast red> ...
import io, os, sys, json, math, hashlib  # math: left out at the first run, which stopped at the first hop (NameError) with no json written
here = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(here, "b7610.driver.py")).read().split("\n"); exec("\n".join(src[13:41]))
import cv2
from scipy.spatial import cKDTree
bx = open(os.path.join(here, "b7709.boxes.py")).read().split("\n")
i0 = next(i for i, l in enumerate(bx) if l.startswith("sift = ")); i1 = next(i for i, l in enumerate(bx) if l.startswith("def warp"))
GROW = 25; exec("\n".join(bx[i0:i1 + 1]))
tree = arg["TREE"]; sys.path.insert(0, os.path.join(tree, "pipeline/mouth")); import glbio
c_level, c_red = [float(t) for t in arg["COPYNUM"].split(",")]; MK = np.load(arg["MASKS"])
def ss(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def enc(l):
    c = np.clip(l, 0, 1); return np.clip(np.round(np.where(c <= 0.0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - 0.055) * 255), 0, 255).astype(np.uint8)
MB = np.array([0.0, -0.084, 0.010, 0.036, 0.012, 0.018]); r3 = lambda v: [round(float(t), 4) for t in v]
def facesel(P, tv):
    gm = ss(0.14, 0.26, tv @ W) * ss(0.03, 0.09, tv[:, 0] - tv[:, 2])
    return (np.linalg.norm((P - MB[:3]) / MB[3:], axis=1) > 1.15) & (gm > 0.5) & (P[:, 2] > -0.06) & (P[:, 1] > -0.13) & (P[:, 1] < 0.09)
out = {"what": "B7772 3: his measure on my eight cells, why the forecast fell, a second repaint on paper; a sum on my own files, no start", "tiers": {}}
TEX = {}
for tier in ("film", "rough"):
    path = os.path.join(tree, f"public/assets/men/donnie-head.{tier}.glb"); g, b = glbio.load(path); D = glbio.read_draw(g, b, "head"); At = D["attrs"]
    P = At["POSITION"]; uv = At["TEXCOORD_0"]; part = np.round(At["_PART"][:, 0]).astype(int); idx = np.asarray(glbio.acc(g, b, D["prim"]["indices"])).reshape(-1, 3).astype(np.int64)
    ii = g["textures"][g["materials"][D["prim"]["material"]]["pbrMetallicRoughness"]["baseColorTexture"]["index"]]["source"]
    a8 = np.asarray(Image.open(io.BytesIO(glbio.image_bytes(g, b, ii))).convert("RGB")).copy(); H, Wd = a8.shape[:2]; L = lin(a8.astype(np.float64))
    g2, b2 = glbio.load(os.path.join(arg["SCR"], f"donnie-head.{tier}.scratch.glb")); d8 = np.asarray(Image.open(io.BytesIO(glbio.image_bytes(g2, b2, ii))).convert("RGB")).copy(); dL = lin(d8.astype(np.float64))
    tx = np.clip((uv[:, 0] * Wd).astype(int), 0, Wd - 1); ty = np.clip((uv[:, 1] * H).astype(int), 0, H - 1); tv = L[ty, tx]
    rgv = tv[:, 0] / np.maximum(tv[:, 1], 1e-4); face = (part == 0) & facesel(P, tv); K = float(np.median(rgv[face]))
    cheek = face & (P[:, 1] > -0.105) & (P[:, 1] < -0.015) & (np.abs(P[:, 0]) > 0.02) & (np.abs(P[:, 0]) < 0.105)
    rgt = L[..., 0] / np.maximum(L[..., 1], 1e-4); drg = dL[..., 0] / np.maximum(dL[..., 1], 1e-4)
    Tc = idx[cheek[idx].all(1)]; m = np.zeros((H, Wd), np.uint8)
    cv2.fillPoly(m, [np.round(p).astype(np.int32) for p in np.stack([uv[Tc, 0] * Wd, uv[Tc, 1] * H], -1)], 1); region = cv2.dilate(m, np.ones((3, 3), np.uint8)) > 0
    moved = (np.abs(d8.astype(int) - a8.astype(int)).max(2) > (2 if tier == "film" else 0)) & region   # the first repaint's texels in the region (film: over the jpeg's own step of 2)
    first = region & (rgt >= 1.10 * K); o = {"K": round(K, 4), "the cheek region's texels": int(region.sum()), "texels at 1.10 K or over (no part left out)": int(first.sum()), "the region's texels the first repaint moved": int(moved.sum()),
         "after the first repaint, the region's red over green over K: median on the moved, on the others": [round(float(np.median(drg[moved]) / K), 3), round(float(np.median(drg[region & ~moved]) / K), 3)], "wider": {}, "under K": {}}
    def steps(sel, target):
        n = dL.copy(); n[..., 0] = np.minimum(dL[..., 0], dL[..., 1] * target); n *= ((dL @ W) / np.maximum(n @ W, 1e-6))[..., None]; e = enc(n[sel]).astype(float) - d8[sel]
        ch = np.abs(e).max(1) > 0; return int(ch.sum()), r3(e[ch].mean(0)) if ch.any() else None, int(-e[:, 0].min()) if len(e) else None
    for t in (1.08, 1.06, 1.04, 1.02, 1.00):
        sel = region & (drg >= t * K) & ~moved; n, st, mx = steps(sel, K)
        o["wider"]["%.2f K" % t] = {"texels beyond the first repaint's": int(sel.sum()), "of them changed": n, "mean 8 bit steps (r, g, b) on the changed": st, "greatest fall of red": mx}
    for f in (0.98, 0.96, 0.94, 0.92, 0.90, 0.85):
        n, st, mx = steps(moved, K * f); o["under K"]["%.2f K" % f] = {"texels changed (of the first repaint's)": n, "mean 8 bit steps (r, g, b) more": st, "greatest fall of red more": mx}
    out["tiers"][tier] = o; print(tier, json.dumps(o)); TEX[tier] = (L, dL, H, Wd, K, P, uv, idx, moved)
L, dL, H, Wd, K, Pf, uvf, idxf, movedf = TEX["film"]; u = full("u"); v = full("v"); X, Y, Z = full("x"), full("y"), full("z")
px = np.clip((u * Wd).astype(int), 0, Wd - 1); py = np.clip((v * H).astype(int), 0, H - 1); tvp = L[py, px]
skinpaint = skin & (ss(0.14, 0.26, tvp @ W) * ss(0.03, 0.09, tvp[..., 0] - tvp[..., 2]) > 0.5); rep = skin & (np.abs(dL[py, px] - L[py, px]).max(2) > 0.004)
B = np.zeros(A.shape[:2], bool); B[538:569, 960:1006] = True; nB = int(B.sum()); B &= skinpaint
best = None
for r in range(578, 700):
    R = np.zeros(A.shape[:2], bool); R[r:r + 25, 960:1006] = True; bad = int((R & ~skinpaint).sum()) + int((R & rep).sum())
    if best is None or bad < best[0]: best = (bad, r)
    if bad == 0: break
C = np.zeros(A.shape[:2], bool); C[best[1]:best[1] + 25, 960:1006] = True; nC = int(C.sum()); C &= skinpaint & ~rep
rgp = tvp[..., 0] / np.maximum(tvp[..., 1], 1e-4)
out["my two boxes on film at rest"] = {"B, on the blotch: cols, rows, px of the rectangle, px kept": [[960, 1005], [538, 568], nB, int(B.sum())], "B's px inside the blotch's box (mask)": int((B & MK["filmRest"]).sum()),
    "C, clean lower cheek: cols, rows, px of the rectangle, px kept, px that broke the rule at that row": [[960, 1005], [best[1], best[1] + 24], nC, int(C.sum()), best[0]],
    "the paint's red over green over K under B, under C (film, medians)": [round(float(np.median(rgp[B]) / K), 3), round(float(np.median(rgp[C]) / K), 3)], "rest y under B, under C (medians)": [round(float(np.median(Y[B])), 4), round(float(np.median(Y[C])), 4)]}
print(json.dumps(out["my two boxes on film at rest"]))
def cloud(P, uv, idx, n=8):
    bc = np.array([[i, j, n - i - j] for i in range(n + 1) for j in range(n + 1 - i)], float) / n
    return np.einsum("bk,tkc->tbc", bc, P[idx]).reshape(-1, 3), np.einsum("bk,tkc->tbc", bc, uv[idx]).reshape(-1, 2)
def bypaint(tier, sel, S):
    Lt, dLt, Ht, Wt, Kt, Pt, uvt, idxt, mv = TEX[tier]; cp, cu = cloud(Pt, uvt, idxt); d, j = cKDTree(cp).query(np.stack([X[sel], Y[sel], Z[sel]], 1))
    tx = np.clip((cu[j, 0] * Wt).astype(int), 0, Wt - 1); ty = np.clip((cu[j, 1] * Ht).astype(int), 0, Ht - 1); ratio = dLt[ty, tx] / np.maximum(Lt[ty, tx], 1e-6)
    pre = backl(lin(S[sel])); p2 = pre * ratio
    return {"px": int(sel.sum()), "miss to the mesh, median and nine tenths": r3(np.quantile(d, [0.5, 0.9])), "px on a texel the repaint moved": int(mv[ty, tx].sum()), "new over old on the px, mean (r, g, b)": r3(ratio.mean(0)),
            "forecast by this paint: level, red, each over the copy's": [round(float(p2.mean(0) @ W) / c_level, 3), round(Hl(fwd(p2)) / c_red, 3)]}
out["cells"] = {}; BLr = MK["filmRest"]
for name, spec in ((k[5:], c.split("|")) for k, c in arg.items() if k.startswith("CELL.")):
    pa, pn, ka, kn, fc = spec; fc = float(fc); o = {}
    for tag, p in (("as it stood", pa), ("with the repaint", pn)):
        if p == arg["A"]: Bm, Cm, info = B, C, None
        else:
            M, info = hop(arg["A"], p, skin); Bm = warp(B, M); Cm = warp(C, M)
        S = rd(p); yb, xb = np.nonzero(Bm); yc, xc = np.nonzero(Cm); mb, mc = S[Bm].mean(0), S[Cm].mean(0); lb, lc = lin(S[Bm]).mean(0), lin(S[Cm]).mean(0)
        o[tag] = {"still": p, "B: cols, rows, px": [[int(xb.min()), int(xb.max())], [int(yb.min()), int(yb.max())], int(Bm.sum())], "C: cols, rows, px": [[int(xc.min()), int(xc.max())], [int(yc.min()), int(yc.max())], int(Cm.sum())],
                  "B, C drawn means": [[round(float(t), 1) for t in mb], [round(float(t), 1) for t in mc]], "clipped px in B, in C": [int((S[Bm].max(1) >= 255).sum()), int((S[Cm].max(1) >= 255).sum())],
                  "HIS MEASURE on my boxes: drawn, linear": [round(float((mb[0] / mb[1]) / (mc[0] / mc[1])), 4), round(float((lb[0] / lb[1]) / (lc[0] / lc[1])), 4)], "the hop: moving as one, miss": [info["moving as one"], info["their miss, median px"]] if info else None}
    So, Sn = rd(pa), rd(pn); mk = MK[ka] & MK[kn]; lo, ln = lin(So[mk]), lin(Sn[mk]); q = (ln[:, 0] / np.maximum(ln[:, 1], 1e-4)) / (lo[:, 0] / np.maximum(lo[:, 1], 1e-4)); reach = q < 0.97
    clip = (So[mk].max(1) >= 255) | (Sn[mk].max(1) >= 255); rgn = ln[:, 0] / np.maximum(ln[:, 1], 1e-4); medr = float(np.median(rgn[reach])) if reach.any() else float("nan")
    cap = ln.copy(); cap[~reach, 0] = np.minimum(ln[~reach, 0], ln[~reach, 1] * medr); floor = Hl(cap) / c_red; now = Hl(ln) / c_red; was = Hl(lo) / c_red
    hm = o["with the repaint"]["HIS MEASURE on my boxes: drawn, linear"]
    o["why"] = {"px of the box in both stills": int(mk.sum()), "reached by the repaint (q under 0.97): px, share": [int(reach.sum()), round(float(reach.mean()), 3)], "q: median on all, on the reached, on the others": r3([np.median(q), np.median(q[reach]) if reach.any() else np.nan, np.median(q[~reach]) if (~reach).any() else np.nan]),
                "with the repaint, red over green (linear, medians): the reached px, the others": r3([medr, np.median(rgn[~reach]) if (~reach).any() else np.nan]),
                "the box's red over the copy's: as it stood, with the repaint, the forecast": [round(was, 3), round(now, 3), fc],
                "px that clip in either still": int(clip.sum()), "without them: as it stood, with the repaint": [round(Hl(lo[~clip]) / c_red, 3), round(Hl(ln[~clip]) / c_red, 3)],
                "SECOND REPAINT by the stills: the others capped at the reached px's median: the box's red over the copy's": round(floor, 3), "the factor still wanted to meet the forecast (forecast over that)": round(fc / floor, 3),
                "HIS MEASURE forecast (linear): with the others capped; at the forecast": [round(hm[1] * floor / now, 4), round(hm[1] * fc / now, 4)]}
    if name.endswith("Rest"):
        tier = "film" if name.startswith("film") else "rough"; o["by the paint"] = {"this tier's own paint, by the nearest place on its mesh": bypaint(tier, BLr, rd(pa))}
        if tier == "rough": o["by the paint"]["film's paint laid on this still the same way (what the forecast did)"] = bypaint("film", BLr, rd(pa))
    out["cells"][name] = o; print(name, json.dumps(o))
json.dump(out, open(fout, "w"), indent=1); print("seconds", round(time.time() - t0, 1))
