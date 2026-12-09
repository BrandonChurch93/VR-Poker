#!/usr/bin/env python3
# nv.py: a read on files that exist (no draw, no build): at the widest speech on FILM (the carried file e681627e, the page's pose of the mask), each of the
# tongue's px by the angle between its STORED normal (the rows' NORMAL, weighted over the px' sub-px; rest normals, the page's head turn laid; the
# shapes' own NORMAL moves laid if the file carries any) and the line to the camera's eye, and by its triangle's own face normal against the same line.
# n.v = 1: the stored normal looks at the eye; 0: edge on; under 0: it looks away from the eye though the triangle faces it.
import sys, json, numpy as np
sys.path.insert(0, "/dev/shm/mi/vh2")
import mouth_read as M
from PIL import Image
glb = "/dev/shm/mi/v79/VT90Rp/vince-head.film.glb"; g = M.load(glb); h = g["head"]; j = g["json"]
pr = j["meshes"][h["node"]["mesh"]]["primitives"][0]; N = g["acc"](pr["attributes"]["NORMAL"]).astype(float); names = h["names"]
print("the shapes carry NORMAL moves:", sum(1 for t in pr.get("targets", []) if "NORMAL" in t), "of", len(pr.get("targets", [])))
eye = np.array([0, 1.25, 0.898]); Wl = np.array([0.2126, 0.7152, 0.0722])
for p, pn, fn, pw, over in (("wide", "the widest speech", "aaWidest", "page_weights.rest.film.placed.json", {"viseme_aa": 1.0, "jawOpen": 0.749}), ("laugh", "the laugh's peak", "laugh", "page_weights.laugh.film.placed.json", {})):
    d = json.load(open("/dev/shm/mi/vh2/" + pw)); w = dict(d["shapes"]); w.update(over); P = M.posed(g, w); Mw = np.array(d["world"], float).reshape(4, 4).T; R = Mw[:3, :3]
    Pw = P @ R.T + Mw[:3, 3]; Nn = N.copy()
    for k, v in w.items():
        t = pr["targets"][names.index(k)]
        if "NORMAL" in t and v: Nn += v * g["acc"](t["NORMAL"]).astype(float)
    Nw = Nn @ np.linalg.inv(R); Nw /= np.maximum(np.linalg.norm(Nw, axis=1), 1e-12)[:, None]
    C = np.load(f"/dev/shm/mi/roof/{p}.film.cells.npy"); mk = np.load(f"/dev/shm/mi/roof/{p}.film.npz"); sh = mk["share"]; x0, y0, x1, y1 = [int(v) for v in mk["box"]]
    A = np.asarray(Image.open(f"/dev/shm/mi/lit/fitted/vince_film_cam_{fn}.png").convert("RGB")).astype(float)[y0:y1 + 1, x0:x1 + 1]; L = A @ Wl
    op = sh[:, :, 7] + sh[:, :, 8] + sh[:, :, 9] >= 32; tg = op & (sh[:, :, 7:10].argmax(2) + 7 == 8); sat = (A.max(2) - A.min(2)) / np.maximum(A.max(2), 1)
    xx = C[:, 0].astype(int) - x0; yy = C[:, 1].astype(int) - y0; gq = (C[:, 2] == 8) & tg[yy, xx]; rows = C[gq, 3:6].astype(int); wq = C[gq, 6:9]
    pos = (wq[:, :, None] * Pw[rows]).sum(1); v = eye - pos; v /= np.linalg.norm(v, axis=1)[:, None]; n = (wq[:, :, None] * Nw[rows]).sum(1); n /= np.maximum(np.linalg.norm(n, axis=1), 1e-12)[:, None]
    fa = np.cross(Pw[rows[:, 1]] - Pw[rows[:, 0]], Pw[rows[:, 2]] - Pw[rows[:, 0]]); fa /= np.maximum(np.linalg.norm(fa, axis=1), 1e-12)[:, None]
    nv = (n * v).sum(1); fv = (fa * v).sum(1); ny = n[:, 1]; fy = fa[:, 1]
    def px(val):
        a = np.zeros(tg.shape); c = np.zeros(tg.shape); np.add.at(a, (yy[gq], xx[gq]), val); np.add.at(c, (yy[gq], xx[gq]), 1); return a / np.maximum(c, 1)
    NV, FV, NY, FY = px(nv), px(fv), px(ny), px(fy)
    print(f"film | {pn}: the tongue {int(tg.sum())} px; head's turn laid from {pw}")
    for nm, q in (("under 0.25", tg & (sat < 0.25)), ("0.25 or over", tg & (sat >= 0.25))):
        if q.any(): print(f"   px with (greatest - least) / greatest {nm}: {int(q.sum())}; stored normal . line to the eye: middle {np.median(NV[q]):+.3f} (least {NV[q].min():+.3f}, greatest {NV[q].max():+.3f}); px where it is under 0: {int((q & (NV < 0)).sum())}; the triangle's own face . line to the eye: middle {np.median(FV[q]):+.3f}; stored normal's up part middle {np.median(NY[q]):+.3f}, the face's up part {np.median(FY[q]):+.3f}")
    for y in range(tg.shape[0]):
        if tg[y].any(): print(f"     y {y0 + y}: tongue {int(tg[y].sum()):3d} px; lit middle {tuple(int(c) for c in np.median(A[y][tg[y]], 0))}; sat {np.median(sat[y][tg[y]]):.2f}; stored normal . eye {np.median(NV[y][tg[y]]):+.3f}; face . eye {np.median(FV[y][tg[y]]):+.3f}; stored normal (x, y, z) middle ({np.median(px(n[:, 0])[y][tg[y]]):+.2f}, {np.median(NY[y][tg[y]]):+.2f}, {np.median(px(n[:, 2])[y][tg[y]]):+.2f})")
