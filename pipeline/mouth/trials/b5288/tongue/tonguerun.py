#!/usr/bin/env python3
# tonguerun.py: a read and a sum on files that exist (no draw, no build): the tongue's px on FILM (the carried file e681627e) at the laugh's peak and at
# the widest speech, by where their rows stand on tongueDown's run (the recipe's fromMm -33 to toMm 16, smoothstep; `front` 1.4 at the tip, `back` 0.1 at
# the root), and what each px's stored colour would be times, were the film's `front` another number. The stored colour alone: NO lit forecast is made
# (my sum of the lit still failed its own check at dd910372).
import numpy as np, importlib.util
from PIL import Image
spec = importlib.util.spec_from_file_location("s4", "/dev/shm/mi/roof/sum4.py"); s = importlib.util.module_from_spec(spec); spec.loader.exec_module(s)
W = s.W; CF, PF = s.glbcol("/dev/shm/mi/v79/VT90Rp/vince-head.film.glb")
z = PF[:, 2] * 1000; t = np.clip((z + 33) / 49, 0, 1); t = t * t * (3 - 2 * t)
def gain(f): return 0.1 + (f - 0.1) * t
for p, pn, fn in (("laugh", "the laugh's peak", "laugh"), ("wide", "the widest speech", "aaWidest")):
    C = np.load(f"/dev/shm/mi/roof/{p}.film.cells.npy"); m = np.load(f"/dev/shm/mi/roof/{p}.film.npz"); sh = m["share"]; x0, y0, x1, y1 = [int(v) for v in m["box"]]
    A = np.asarray(Image.open(f"/dev/shm/mi/lit/fitted/vince_film_cam_{fn}.png").convert("RGB")).astype(float)[y0:y1 + 1, x0:x1 + 1]; L = A @ W
    op = sh[:, :, 7] + sh[:, :, 8] + sh[:, :, 9] >= 32; top = sh[:, :, 7:10].argmax(2) + 7; tg = op & (top == 8); sat = (A.max(2) - A.min(2)) / np.maximum(A.max(2), 1)
    xx = C[:, 0].astype(int) - x0; yy = C[:, 1].astype(int) - y0; g = (C[:, 2] == 8) & tg[yy, xx]; rows = C[g, 3:6].astype(int); wq = C[g, 6:9]
    tt = (wq * t[rows]).sum(1); zz = (wq * z[rows]).sum(1); red = (wq * CF[rows][:, :, 0]).sum(1)
    print(f"film | {pn}: the tongue {int(tg.sum())} px ({int(g.sum())} sub-px); rows that carry them {len(set(rows.ravel().tolist()))}; their rest depth (z mm): least {zz.min():.1f}, middle {np.median(zz):.1f}, greatest {zz.max():.1f}; share of the sub-px on the run's flat front (z 16 mm or more, the full `front`): {np.mean(zz >= 16):.3f}; between -8.5 and 16 mm: {np.mean((zz >= -8.5) & (zz < 16)):.3f}; behind -8.5 mm: {np.mean(zz < -8.5):.3f}; stored red under them, middle {np.median(red):.0f}, greatest {red.max():.0f}")
    for f in (1.2, 1.0, 0.8):
        k = (wq * (gain(f) / gain(1.4))[rows]).sum(1)
        print(f"   were film's `front` {f}: the stored colour under the tongue's sub-px times (least, middle, greatest) {k.min():.3f}, {np.median(k):.3f}, {k.max():.3f}; stored red's middle {np.median(red * k):.0f}, greatest {(red * k).max():.0f}")
    if p == "wide":
        pale = tg & (sat < 0.25); gp = (C[:, 2] == 8) & pale[yy, xx]; zp = (C[gp, 6:9] * z[C[gp, 3:6].astype(int)]).sum(1)
        print(f"   the {int(pale.sum())} px under 0.25: rest depth least {zp.min():.1f}, middle {np.median(zp):.1f}, greatest {zp.max():.1f} mm; share at 16 mm or more {np.mean(zp >= 16):.3f}")
    # the lit still's own pairs: the tongue's px by their stored red (weighted), the lit luma and sat beside
    px_red = np.zeros(tg.shape); px_n = np.zeros(tg.shape); np.add.at(px_red, (yy[g], xx[g]), red); np.add.at(px_n, (yy[g], xx[g]), 1); pr = px_red / np.maximum(px_n, 1)
    for lo, hi in ((0, 30), (30, 60), (60, 90), (90, 115), (115, 140)):
        q = tg & (px_n > 0) & (pr >= lo) & (pr < hi)
        if q.any(): print(f"   px whose stored red is {lo} to {hi}: {int(q.sum())} px; lit middle colour {tuple(int(v) for v in np.median(A[q], 0))}, luma {np.median(L[q]):.1f}, sat {np.median(sat[q]):.2f}; under 0.25: {int((q & (sat < 0.25)).sum())}")
