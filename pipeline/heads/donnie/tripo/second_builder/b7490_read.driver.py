#!/usr/bin/env python3
# B7490 (5): ONE read on my kept copy of P3 alone. The rule (STATE, pushed before this ran): the PATCH and CHEEK sets of
# still A (item 296) are placed in the head's frame by fit.npz (z, y; 10th to 90th percentile), and carried onto P3's profile
# by three outline marks found by rule on both sides (crown, nose tip, back of the head) with TWO scales (depth, height).
# PLACED only if the two scales agree as the rule says; else NOT READ by name. Changes nothing; draws nothing.
# usage: python3 b7490_read.driver.py <still A> <fit.npz> <film head.glb> <P3 copy> <out.json>
import json, struct, sys, time
import numpy as np
from PIL import Image
from scipy import ndimage
t0 = time.time(); fa, fnpz, gfilm, fp3, fout = sys.argv[1:6]
rd = lambda p: np.asarray(Image.open(p).convert("RGB")).astype(np.float64)
lin = lambda s: np.where(s / 255.0 <= 0.04045, s / 255.0 / 12.92, ((s / 255.0 + 0.055) / 1.055) ** 2.4)
deep = lambda a: ((a[..., 0] - a[..., 1]) >= 60) & (a[..., 1] < 100.0)
A = rd(fa); z = np.load(fnpz); C0, C1, Y0, Y1 = [int(v) for v in z["box"]]
def full(name):
    a = np.zeros(A.shape[:2]); a[Y0:Y1 + 1, C0:C1 + 1] = z[name]; return a
hx, hy, hz, nx, smp = [full(n) for n in ("x", "y", "z", "nx", "samples")]; skin = smp > 0
box1 = np.zeros(A.shape[:2], bool); box1[520:591, 940:1041] = True; S = skin & box1
LA = lin(A); sm = np.zeros_like(LA)
for dy in range(-2, 3):
    for dx in range(-2, 3): sm += np.roll(np.roll(LA, dy, 0), dx, 1)
h = sm[..., 0] / np.clip(sm[..., 1], 1e-9, None)
PATCH = S & deep(A); rest = S & ~deep(A); q1, q2 = np.quantile(h[rest], [1 / 3, 2 / 3]); CHEEK = rest & (h <= q1)
sets = {"PATCH": PATCH, "CHEEK": CHEEK}
r1 = lambda a: [round(float(x), 1) for x in np.atleast_1d(a)]
rep = {"what": "B7490 (5): one read on my kept copy of P3; the rule of STATE pushed before", "setsPx": {k: int(m.sum()) for k, m in sets.items()}}
place = {}
for k, m in sets.items():
    zq = np.percentile(hz[m], [10, 50, 90]); yq = np.percentile(hy[m], [10, 50, 90])
    place[k] = (zq, yq); rep.setdefault("placeInHeadFrame_mm", {})[k] = {"z_q10_50_90": r1(zq * 1000), "y_q10_50_90": r1(yq * 1000), "x_mean": r1(hx[m].mean() * 1000), "nx_mean": round(float(nx[m].mean()), 3)}
# the head file's outline marks
f = open(gfilm, "rb").read(); jl = struct.unpack("<I", f[12:16])[0]; g = json.loads(f[20:20 + jl]); b0 = 20 + jl + 8
def acc(i):
    a = g["accessors"][i]; bv = g["bufferViews"][a["bufferView"]]; st = bv.get("byteStride", 12); o = b0 + bv.get("byteOffset", 0) + a.get("byteOffset", 0)
    raw = np.frombuffer(f, np.uint8, (a["count"] - 1) * st + 12, o); idx = (np.arange(a["count"])[:, None] * st + np.arange(12)[None, :]).reshape(-1)
    return np.frombuffer(raw[idx].tobytes(), "<f4").reshape(a["count"], 3).astype(np.float64)
pts = []; odd = []; names = {}
kids = {c for nd in g["nodes"] for c in nd.get("children", [])}
for i, nd in enumerate(g["nodes"]):
    if any(t in nd for t in ("rotation", "scale", "matrix")) and (("mesh" in nd) or nd.get("children")): odd.append(nd.get("name", str(i)))
    if "mesh" not in nd: continue
    for p in g["meshes"][nd["mesh"]]["primitives"]:
        P = acc(p["attributes"]["POSITION"]) + np.array(nd.get("translation", [0, 0, 0])); pts.append(P)
        names[g["meshes"][nd["mesh"]].get("name", str(i))] = {"points": len(P), "y_mm": r1([P[:, 1].min() * 1000, P[:, 1].max() * 1000]), "z_mm": r1([P[:, 2].min() * 1000, P[:, 2].max() * 1000])}
P = np.concatenate(pts); zn = P[:, 2].max(); yn = float(np.median(P[P[:, 2] >= zn - 0.001, 1])); yc = P[:, 1].max(); zb = P[P[:, 1] >= yn, 2].min()
rep["headFile"] = {"meshes": names, "nodesWithTurnOrScale": odd, "noseTip_z_y_mm": r1([zn * 1000, yn * 1000]), "crown_y_mm": r1(yc * 1000), "back_z_mm": r1(zb * 1000)}
# P3's outline marks
Q = rd(fp3); Hh, Ww = Q.shape[:2]
bg = np.median(np.concatenate([Q[:20, :20].reshape(-1, 3), Q[:20, -20:].reshape(-1, 3), Q[-20:, :20].reshape(-1, 3), Q[-20:, -20:].reshape(-1, 3)]), 0)
fig = np.abs(Q - bg).max(2) > 30; lab, n = ndimage.label(fig, structure=np.ones((3, 3)))
inbox = lab[296:346, 1160:1206]; ids, cn = np.unique(inbox[inbox > 0], return_counts=True)
rep["P3"] = {"size": [Ww, Hh], "background": r1(bg), "figureShare": round(float(fig.mean()), 4), "parts": int(n)}
ok = len(ids) > 0; why = None if ok else "no figure px in the box of item 294"
if ok:
    comp = lab == ids[cn.argmax()]; win = np.zeros_like(comp); win[0:421, 950:1451] = True; cw = comp & win
    rows = np.where(cw.any(1))[0]; crown = int(rows.min()); rr = np.arange(crown, min(crown + 201, 421))
    fcol = np.array([np.where(cw[r])[0].min() if cw[r].any() else 9999 for r in rr]); nc = int(fcol.min()); nr = int(np.median(rr[fcol <= nc + 1]))
    bc = int(max(np.where(cw[r])[0].max() for r in range(crown, nr + 1) if cw[r].any()))
    sD = (bc - nc) / (zn - zb); sH = (nr - crown) / (yc - yn)
    rep["P3"].update({"partPx": int(comp.sum()), "partCols": [int(np.where(comp.any(0))[0].min()), int(np.where(comp.any(0))[0].max())], "crownRow": crown, "noseTip_col_row": [nc, nr], "backCol": bc,
                      "touchesWindowEdge": bool(nc <= 950 or bc >= 1450), "scale_px_per_mm": {"depth": round(sD / 1000, 4), "height": round(sH / 1000, 4), "depthOverHeight": round(sD / sH, 4)}})
    def box(k, s):
        zq, yq = place[k]; c0 = nc - s * (zq[2] - zn); c1 = nc - s * (zq[0] - zn); r0 = nr - s * (yq[2] - yn); r1_ = nr - s * (yq[0] - yn)
        return [int(round(c0)), int(round(c1)), int(round(r0)), int(round(r1_))]
    def read(b):
        c0, c1, r0, r1_ = b
        if c0 < 0 or r0 < 0 or c1 >= Ww or r1_ >= Hh or c1 <= c0 or r1_ <= r0: return {"box_c0_c1_r0_r1": b, "px": 0}
        p = Q[r0:r1_ + 1, c0:c1 + 1].reshape(-1, 3); l = lin(p).mean(0); sk = (p[:, 0] > p[:, 1]) & (p[:, 1] > p[:, 2]) & (p[:, 0] >= 120); ls = lin(p[sk]).mean(0) if sk.sum() else [0, 1, 0]
        return {"box_c0_c1_r0_r1": b, "px": len(p), "onFigureShare": round(float(fig[r0:r1_ + 1, c0:c1 + 1].mean()), 4), "means": r1(p.mean(0)), "H": round(float(l[0] / l[1]), 4),
                "clippedPx": int((p >= 254).any(1).sum()), "skinLikePx": int(sk.sum()), "H_skinLike": round(float(ls[0] / ls[1]), 4), "sd_R_G_B": r1(p.std(0))}
    out = {}
    for nm, s in (("depth", sD), ("height", sH), ("mean", (sD + sH) / 2)):
        out[nm] = {k: read(box(k, s)) for k in sets}
        a, b = out[nm]["PATCH"]["box_c0_c1_r0_r1"], out[nm]["CHEEK"]["box_c0_c1_r0_r1"]
        ov = max(0, min(a[1], b[1]) - max(a[0], b[0]) + 1) * max(0, min(a[3], b[3]) - max(a[2], b[2]) + 1)
        out[nm]["overlapShareOfSmallerBox"] = round(ov / max(1, min((a[1] - a[0] + 1) * (a[3] - a[2] + 1), (b[1] - b[0] + 1) * (b[3] - b[2] + 1))), 4)
        if out[nm]["PATCH"]["px"] and out[nm]["CHEEK"]["px"]: out[nm]["PATCH_over_CHEEK_H"] = round(out[nm]["PATCH"]["H"] / out[nm]["CHEEK"]["H"], 4)
    rep["byScale"] = out; placed = True; whys = []
    for k in sets:
        a, b = out["depth"][k]["box_c0_c1_r0_r1"], out["height"][k]["box_c0_c1_r0_r1"]
        d = float(np.hypot((a[0] + a[1]) / 2 - (b[0] + b[1]) / 2, (a[2] + a[3]) / 2 - (b[2] + b[3]) / 2)); m = out["mean"][k]["box_c0_c1_r0_r1"]; half = min(m[1] - m[0] + 1, m[3] - m[2] + 1) / 2
        rep.setdefault("twoScalesApart_px", {})[k] = {"centres": round(d, 1), "halfOfSmallerSide": round(half, 1)}
        if d >= half: placed = False; whys.append(k + ": the two scales' centres lie " + str(round(d, 1)) + " px apart, half the smaller side is " + str(round(half, 1)))
        for nm in ("depth", "height"):
            if out[nm][k]["px"] < 100 or out[nm][k].get("onFigureShare", 0) < 0.9: placed = False; whys.append(k + " by " + nm + ": under 100 px or under 0.9 on the figure")
    if odd: placed = False; whys.append("the head file holds nodes with a turn or a scale: " + ", ".join(odd))
    if rep["P3"]["touchesWindowEdge"]: placed = False; whys.append("an outline mark touches the window's edge")
    rep["PLACED"] = placed; rep["whyNot"] = whys
else:
    rep["PLACED"] = False; rep["whyNot"] = [why]
rep["seconds"] = round(time.time() - t0, 1)
open(fout, "w").write(json.dumps(rep, indent=1)); print(json.dumps(rep))
