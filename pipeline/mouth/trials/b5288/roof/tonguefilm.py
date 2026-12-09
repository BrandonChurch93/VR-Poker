#!/usr/bin/env python3
# tonguefilm.py: B5362 (4)(b), the rows seen first (a read; no draw, no build): the tongue's px at the widest speech on the FILM tier: the carried film
# file (VT90Rp's film) by cells.py's sub-px, against the fitted pair's lit film still of B5266 (/dev/shm/mi/lit/fitted/, drawn earlier today).
import numpy as np, json, struct
from PIL import Image
import importlib.util
spec = importlib.util.spec_from_file_location("s4", "/dev/shm/mi/roof/sum4.py"); s = importlib.util.module_from_spec(spec); spec.loader.exec_module(s)
W = s.W; CF, PF = s.glbcol("/dev/shm/mi/v79/VT90Rp/vince-head.film.glb")
C = np.load("/dev/shm/mi/roof/wide.film.cells.npy"); z = np.load("/dev/shm/mi/roof/wide.film.npz"); sh = z["share"]; x0, y0, x1, y1 = [int(v) for v in z["box"]]
A = np.asarray(Image.open("/dev/shm/mi/lit/fitted/vince_film_cam_aaWidest.png").convert("RGB")).astype(float)[y0:y1 + 1, x0:x1 + 1]
op = sh[:, :, 7] + sh[:, :, 8] + sh[:, :, 9] >= 32; top = sh[:, :, 7:10].argmax(2) + 7; tg = op & (top == 8); L = A @ W
mx = A.max(2); mn = A.min(2); sat = (mx - mn) / np.maximum(mx, 1)
print(f"the widest speech, film, the carried file: rows {len(CF)}; the opening {int(op.sum())} px; the tongue's px {int(tg.sum())}; lit middle colour {tuple(int(v) for v in np.median(A[tg], 0))}, middle luma {np.median(L[tg]):.1f}; the tongue's px by (greatest - least channel) / greatest: under 0.25: {int((tg & (sat < 0.25)).sum())}; 0.25 to 0.4: {int((tg & (sat >= 0.25) & (sat < 0.4)).sum())}; 0.4 or over: {int((tg & (sat >= 0.4)).sum())}; its middle {np.median(sat[tg]):.2f}")
xx = C[:, 0].astype(int) - x0; yy = C[:, 1].astype(int) - y0; k8 = C[:, 2] == 8; rows = C[:, 3:6].astype(int); wq = C[:, 6:9]
for nm, sel in (("the palest third of the tongue's px (by that number)", tg & (sat <= np.percentile(sat[tg], 33.3))), ("the reddest third", tg & (sat >= np.percentile(sat[tg], 66.7)))):
    g = sel[yy, xx] & k8; r = rows[g].ravel(); q = wq[g].ravel(); col = (wq[g][:, :, None] * CF[rows[g]]).sum(1); tx = C[g, 9:12]
    print(f"  {nm}: {int(sel.sum())} px, x {x0 + np.where(sel)[1].min()}..{x0 + np.where(sel)[1].max()}, y {y0 + np.where(sel)[0].min()}..{y0 + np.where(sel)[0].max()}; lit middle colour {tuple(int(v) for v in np.median(A[sel], 0))}, luma {np.median(L[sel]):.1f}; the stored colour under them (rows' COLOR_0, weighted, middle): ({np.median(col[:, 0]):.0f}, {np.median(col[:, 1]):.0f}, {np.median(col[:, 2]):.0f}); the texel (linear, middle): ({np.median(tx[:, 0]):.3f}, {np.median(tx[:, 1]):.3f}, {np.median(tx[:, 2]):.3f}); rows that carry them: {len(set(r.tolist()))}, from row {r.min()} to row {r.max()}; their rest place, middle (x, y, z mm): ({np.median(PF[r][:, 0]) * 1000:.0f}, {np.median(PF[r][:, 1]) * 1000:.0f}, {np.median(PF[r][:, 2]) * 1000:.0f})")
