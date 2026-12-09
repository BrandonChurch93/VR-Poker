#!/usr/bin/env python3
# gap3.py: item 4, rows first, the third read (reads only; no build, no draw, no bar): the tongue's rings on the carried film file (e681627e) at the
# laugh's peak from seat 1: each ring (the tongue's rows of one rest depth) with its rest half width, where its two side rows and its top row lie in the
# still, and their stored colours; beside them the gap's columns of gap.py (left x 617..620, right x 642..646 on lines y 374..376).
import sys, json, math, numpy as np
sys.path.insert(0, "/dev/shm/mi/vh2")
import mouth_read as M
glb = "/dev/shm/mi/v79/VT90Rp/vince-head.film.glb"; d = json.load(open("/dev/shm/mi/vh2/page_weights.laugh.film.placed.json")); g = M.load(glb); h = g["head"]
P = M.posed(g, dict(d["shapes"])); Mw = np.array(d["world"], float).reshape(4, 4).T; Pw = P @ Mw[:3, :3].T + Mw[:3, 3]; R = h["P"].astype(float) * 1000
at = g["json"]["meshes"][h["node"]["mesh"]]["primitives"][0]["attributes"]; C = g["acc"](at["COLOR_0"])[:, :3].astype(float)
eye = np.array([0, 1.25, 0.898]); aim = np.array([-0.859, 1.23, 0.0]); f = aim - eye; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); t = math.tan(math.radians(70) / 2)
v = Pw - eye; Z = v @ f; X = (v @ r / Z / (t * 1280 / 720) + 1) / 2 * 1280; Y = (1 - v @ u / Z / t) / 2 * 720
tg = np.where(h["part"] == h["node"]["extras"]["partNumbers"]["tongue"])[0]; zs = np.round(R[tg, 2], 1); xm = float(np.median(R[tg, 0]))
print(f"the tongue: {len(tg)} rows ({tg.min()}..{tg.max()}); rest middle x {xm:+.1f} mm; one px of the still is {2 * float(np.median(Z[tg])) * t / 720 * 1000:.2f} mm there")
for z in sorted(set(zs), reverse=True):
    rr = tg[zs == z]; a = rr[np.argmin(R[rr, 0])]; b = rr[np.argmax(R[rr, 0])]; top = rr[np.argmax(R[rr, 1])]
    print(f"   rest z {z:+6.1f} mm: {len(rr):2d} rows; half width {(R[rr, 0].max() - R[rr, 0].min()) / 2:5.1f} mm; rest top y {R[rr, 1].max():+.1f}; in the still the ring spans x {X[rr].min():.1f}..{X[rr].max():.1f}, y {Y[rr].min():.1f}..{Y[rr].max():.1f}; side rows {a} at ({X[a]:.1f}, {Y[a]:.1f}) stored {tuple(int(q) for q in C[a])} and {b} at ({X[b]:.1f}, {Y[b]:.1f}) stored {tuple(int(q) for q in C[b])}; top row {top} at ({X[top]:.1f}, {Y[top]:.1f}) stored {tuple(int(q) for q in C[top])}")
