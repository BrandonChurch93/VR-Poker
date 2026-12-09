#!/usr/bin/env python3
"""Reads cuff_px.mjs's catch: for the cloth's faces that face the eye, on the cuff's band and on the sleeve's nearer part,
the weave's rib distance on the screen (px), the texel's size on the screen, the face's angle to the eye, the cloth's own
mm per texel, and the cuff band's width on the screen. Numbers alone."""
import json, sys
import numpy as np
BANDS = {"cuff": (0.03, 0.17), "sleeve near": (0.21, 0.60)}
RIBS = {"cuff": (-125.0, 128.0), "sleeve near": (120.0, 134.0)}
CUFF_SPAN = 0.192 - 0.008
def q(a, w, p):
    o = np.argsort(a); c = np.cumsum(w[o]); return float(a[o][np.searchsorted(c, p * c[-1])])
for path in sys.argv[1:]:
    d = json.load(open(path)); W, H, tier = d["width"], d["height"], d["tier"]
    for side in ("right", "left"):
        g = d["got"][side][0]
        sx = (np.array(g["sx"]) * 0.5 + 0.5) * W; sy = (1 - (np.array(g["sy"]) * 0.5 + 0.5)) * H; sz = np.array(g["sz"])
        u = np.array(g["us"]); vy = np.array(g["vs"]); w3 = np.array(g["w"]).reshape(-1, 3); eye = np.array(g["eye"])
        if tier == "film": ud, vd, size = u, 1 - vy, 1024
        else: ud, vd, size = (u * 1280 - 736) / 512, 1 - (vy * 768 - 240) / 512, 512
        t = np.array(g["tris"]).reshape(-1, 3)
        P = np.stack([sx, sy], 1)[t]; UV = np.stack([ud, vd], 1)[t]; Wd = w3[t]
        e1, e2 = P[:, 1] - P[:, 0], P[:, 2] - P[:, 0]; area = 0.5 * (e1[:, 0] * e2[:, 1] - e1[:, 1] * e2[:, 0])
        d1, d2 = UV[:, 1] - UV[:, 0], UV[:, 2] - UV[:, 0]; det = d1[:, 0] * d2[:, 1] - d1[:, 1] * d2[:, 0]
        n = np.cross(Wd[:, 1] - Wd[:, 0], Wd[:, 2] - Wd[:, 0]); nl = np.linalg.norm(n, axis=1); cen = Wd.mean(1)
        view = eye - cen; dist = np.linalg.norm(view, axis=1); cosang = np.abs((n * view).sum(1)) / np.maximum(nl * dist, 1e-12)
        facing = (n * view).sum(1) > 0
        onscr = (P[:, :, 0].min(1) >= 0) & (P[:, :, 0].max(1) < W) & (P[:, :, 1].min(1) >= 0) & (P[:, :, 1].max(1) < H) & (sz[t].max(1) < 1)
        vmid = UV[:, :, 1].mean(1); ok0 = (np.abs(det) > 1e-12) & (np.abs(area) > 1e-6)
        for band, (v0, v1) in BANDS.items():
            inb = (vmid >= v0) & (vmid < v1) & ok0
            sel = inb & onscr & facing
            if sel.sum() < 5: print(f"{tier} {side} {band}: {int(sel.sum())} faces face the eye, of {int(inb.sum())}"); continue
            a = np.abs(area[sel])
            # J = d(screen px)/d(picture uv): J @ d1 = e1, J @ d2 = e2
            Duv = np.stack([d1[sel], d2[sel]], 2); E = np.stack([e1[sel], e2[sel]], 2); J = E @ np.linalg.inv(Duv)
            sv = np.linalg.svd(J / size, compute_uv=False)  # px per texel, larger and smaller
            gr = np.array(RIBS[band]); gs = np.einsum("j,nji->ni", gr, np.linalg.inv(J)); period = 1.0 / np.linalg.norm(gs, axis=1)
            along = np.linalg.norm(J[:, :, 1], axis=1) * CUFF_SPAN  # px the cuff's band spans along the arm, were the whole band like this face
            Dw = np.stack([Wd[sel][:, 1] - Wd[sel][:, 0], Wd[sel][:, 2] - Wd[sel][:, 0]], 2) @ np.linalg.inv(Duv); svw = np.linalg.svd(Dw / size * 1000.0, compute_uv=False)
            ang = np.degrees(np.arccos(np.clip(cosang[sel], 0, 1)))
            mmrib = 1000.0 / np.linalg.norm(np.einsum("j,nji->ni", gr, np.linalg.pinv(Dw)), axis=1)
            print(f"{tier} {side} {band}: {int(sel.sum())} faces face the eye of {int(inb.sum())}, {a.sum():.0f} px of screen, {dist[sel].mean()*1000:.0f} mm from the eye")
            print(f"   rib distance on the screen px: median {q(period,a,0.5):.2f} (tenth {q(period,a,0.1):.2f}, ninth tenth {q(period,a,0.9):.2f}); share of the screen under 2 px: {a[period<2].sum()/a.sum():.2f}; rib distance on the cloth {q(mmrib,a,0.5):.2f} mm")
            print(f"   a texel on the screen px: {q(sv[:,0],a,0.5):.2f} by {q(sv[:,1],a,0.5):.2f}; the cloth's mm per texel: {q(svw[:,0],a,0.5):.3f} by {q(svw[:,1],a,0.5):.3f}")
            print(f"   the face's normal off the line to the eye, degrees: median {q(ang,a,0.5):.1f} (tenth {q(ang,a,0.1):.1f}, ninth tenth {q(ang,a,0.9):.1f})")
            if band == "cuff": print(f"   the band's width on the screen along the arm px: median {q(along,a,0.5):.1f}; rib distance as a share of it: {q(period,a,0.5)/q(along,a,0.5):.3f}")
