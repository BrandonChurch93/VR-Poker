#!/usr/bin/env python3
# B7501 (4) and (5). (4): from kept stills A, K, X, Y (no new draw): red over green as drawn at the PATCH alone and the CHEEK
# alone (sets of item 296, made from still A), each with its clipped px. (5): on my kept copy of P3 alone: the two boxes of
# item 301 read again, moved by the nose mark's 1 col and 3 rows each way, and once with the rule's marks made again from the
# tip at (1055, 298); the CHEEK also without its px that are not skin-like. Changes nothing; draws nothing.
# usage: python3 b7501_read.driver.py <fit.npz> <b7490 record.json> <P3 copy> <out.json> <name=still> ...  (first still A)
import json, sys, time
import numpy as np
from PIL import Image
t0 = time.time(); fnpz, frec, fp3, fout = sys.argv[1:5]; named = [a.split("=", 1) for a in sys.argv[5:]]
rd = lambda p: np.asarray(Image.open(p).convert("RGB")).astype(np.float64)
lin = lambda s: np.where(s / 255.0 <= 0.04045, s / 255.0 / 12.92, ((s / 255.0 + 0.055) / 1.055) ** 2.4)
deep = lambda a: ((a[..., 0] - a[..., 1]) >= 60) & (a[..., 1] < 100.0)
A = rd(named[0][1]); z = np.load(fnpz); C0, C1, Y0, Y1 = [int(v) for v in z["box"]]
def full(name):
    a = np.zeros(A.shape[:2]); a[Y0:Y1 + 1, C0:C1 + 1] = z[name]; return a
smp = full("samples"); skin = smp > 0
box1 = np.zeros(A.shape[:2], bool); box1[520:591, 940:1041] = True; S = skin & box1
LA = lin(A); sm = np.zeros_like(LA)
for dy in range(-2, 3):
    for dx in range(-2, 3): sm += np.roll(np.roll(LA, dy, 0), dx, 1)
h = sm[..., 0] / np.clip(sm[..., 1], 1e-9, None)
PATCH = S & deep(A); rest = S & ~deep(A); q1, q2 = np.quantile(h[rest], [1 / 3, 2 / 3]); CHEEK = rest & (h <= q1)
sets = {"PATCH": PATCH, "CHEEK": CHEEK}
r1 = lambda a: [round(float(x), 1) for x in np.atleast_1d(a)]
H = lambda p: round(float(lin(p).mean(0)[0] / lin(p).mean(0)[1]), 4) if len(p) else None
rep = {"what": "B7501 (4) and (5); the rule of STATE pushed before", "setsPx": {k: int(m.sum()) for k, m in sets.items()}, "drawn": {}}
for nm, path in named:
    P = rd(path); o = {}
    for k, m in sets.items():
        p = P[m]; cl = (p >= 254).any(1)
        o[k] = {"means": r1(p.mean(0)), "H": H(p), "clippedPx": int(cl.sum()), "clippedInRed": int((p[:, 0] >= 254).sum()), "clippedInGreen": int((p[:, 1] >= 254).sum()), "H_ofPxNotClipped": H(p[~cl]), "pxNotClipped": int((~cl).sum())}
    o["PATCH_over_CHEEK"] = round(o["PATCH"]["H"] / o["CHEEK"]["H"], 4); rep["drawn"][nm] = o
# (5) on the copy of P3
rec = json.load(open(frec)); Q = rd(fp3); Hh, Ww = Q.shape[:2]; hf = rec["headFile"]; zn, yn = hf["noseTip_z_y_mm"]; yc = hf["crown_y_mm"][0]; zb = hf["back_z_mm"][0]
crown = rec["P3"]["crownRow"]; nc0, nr0 = rec["P3"]["noseTip_col_row"]; bc = rec["P3"]["backCol"]; pl = rec["placeInHeadFrame_mm"]
def boxes(nc, nr):
    s = ((bc - nc) / (zn - zb) + (nr - crown) / (yc - yn)) / 2; o = {}
    for k in ("PATCH", "CHEEK"):
        zq = pl[k]["z_q10_50_90"]; yq = pl[k]["y_q10_50_90"]
        o[k] = [int(round(nc - s * (zq[2] - zn))), int(round(nc - s * (zq[0] - zn))), int(round(nr - s * (yq[2] - yn))), int(round(nr - s * (yq[0] - yn)))]
    return o, s
def read(b):
    c0, c1, r0, r1_ = b; p = Q[r0:r1_ + 1, c0:c1 + 1].reshape(-1, 3); sk = (p[:, 0] > p[:, 1]) & (p[:, 1] > p[:, 2]) & (p[:, 0] >= 120)
    return {"box_c0_c1_r0_r1": b, "px": len(p), "H": H(p), "clippedPx": int((p >= 254).any(1).sum()), "notSkinLikePx": int((~sk).sum()), "H_skinLikeOnly": H(p[sk]), "clippedPx_skinLikeOnly": int((p[sk] >= 254).any(1).sum())}
base = {k: rec["byScale"]["mean"][k]["box_c0_c1_r0_r1"] for k in ("PATCH", "CHEEK")}; again, s0 = boxes(nc0, nr0); tipb, s1 = boxes(1055, 298)
rep["P3"] = {"baseFromTheRecordsRoundedNumbersSame": again == base, "baseAgain": again, "scaleBase_px_per_mm": round(s0, 4), "scaleWithTheTip_px_per_mm": round(s1, 4), "reads": {}}
var = {"base": base, "moved -1 col +3 rows (toward the tip)": {k: [b[0] - 1, b[1] - 1, b[2] + 3, b[3] + 3] for k, b in base.items()}, "moved +1 col -3 rows": {k: [b[0] + 1, b[1] + 1, b[2] - 3, b[3] - 3] for k, b in base.items()},
       "moved -1 col -3 rows": {k: [b[0] - 1, b[1] - 1, b[2] - 3, b[3] - 3] for k, b in base.items()}, "moved +1 col +3 rows": {k: [b[0] + 1, b[1] + 1, b[2] + 3, b[3] + 3] for k, b in base.items()}, "marks made again, tip (1055, 298)": tipb}
allu = True
for nm, bx in var.items():
    o = {k: read(b) for k, b in bx.items()}; a = o["PATCH"]["H"] / o["CHEEK"]["H"]; b = o["PATCH"]["H"] / o["CHEEK"]["H_skinLikeOnly"]; c = o["PATCH"]["H_skinLikeOnly"] / o["CHEEK"]["H_skinLikeOnly"]
    o["PATCH_over_CHEEK"] = round(a, 4); o["PATCH_over_CHEEK_skinLikeOnly"] = round(b, 4); o["bothSkinLikeOnly"] = round(c, 4); o["under_1_10"] = bool(max(a, b, c) < 1.10); allu = allu and o["under_1_10"]; rep["P3"]["reads"][nm] = o
rep["P3"]["allUnder_1_10"] = allu; rep["seconds"] = round(time.time() - t0, 1)
open(fout, "w").write(json.dumps(rep, indent=1)); print(json.dumps(rep))
