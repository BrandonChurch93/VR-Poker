#!/usr/bin/env python3
"""pic_line.py: a DIAGRAM of where lining triangle 43156 lies in the film file VT102f AT REST (not at the laugh, not a still, no light, no eye's view).
Reads the file's rest places by mouth_read.py; no lay. Two panels, 6 px a mm, the file's own axes: LEFT the front (x across, y up), RIGHT the top
(x across, z toward the face's front at the bottom). Dots: skin rows grey (1 px), lining rows dark red (3 px), in the slab x -75..+75, y -150..-95,
z -25..+65 mm. The triangle 43156 (rows 24484, 24483, 24253) in white, its corners yellow."""
import sys, numpy as np
from PIL import Image, ImageDraw
sys.path.insert(0, "/dev/shm/mi/vh2"); import mouth_read as M
g = M.load("/dev/shm/mi/vt102/VT102f/vince-head.film.glb"); h = g["head"]; P = h["P"] * 1000; part = h["part"]; T = h["T"]; num = h["node"]["extras"]["partNumbers"]; tri = [int(q) for q in T[43156]]; assert tri == [24484, 24483, 24253], tri
X0, X1, Y0, Y1, Z0, Z1, k = -75, 75, -150, -95, -25, 65, 6; slab = (P[:, 0] >= X0) & (P[:, 0] <= X1) & (P[:, 1] >= Y0) & (P[:, 1] <= Y1) & (P[:, 2] >= Z0) & (P[:, 2] <= Z1)
Wd, Hf, Ht = (X1 - X0) * k, (Y1 - Y0) * k, (Z1 - Z0) * k; im = Image.new("RGB", (2 * Wd + 12, max(Hf, Ht)), (22, 22, 28)); d = ImageDraw.Draw(im)
fr = lambda p: ((p[0] - X0) * k, (Y1 - p[1]) * k); tp = lambda p: (Wd + 12 + (p[0] - X0) * k, (p[2] - Z0) * k); cnt = {}
for nm, col, r in (("skin", (120, 120, 120), 0), ("mouth_interior", (170, 40, 40), 1)):
    idx = np.where(slab & (part == num[nm]))[0]; cnt[nm] = len(idx)
    for q in idx:
        for f in (fr, tp): a, b = f(P[q]); d.rectangle((a - r, b - r, a + r, b + r), fill=col)
for f in (fr, tp):
    pts = [f(P[q]) for q in tri]; d.line(pts + [pts[0]], fill=(255, 255, 255), width=2)
    for a, b in pts: d.rectangle((a - 3, b - 3, a + 3, b + 3), fill=(255, 230, 60))
im.save("/dev/shm/mi/b5778/b5778_line.png"); e = [np.linalg.norm(P[tri[i]] - P[tri[(i + 1) % 3]]) for i in range(3)]
print(f"pic_line.py: {im.size[0]} x {im.size[1]} px; dots: skin {cnt['skin']}, lining {cnt['mouth_interior']}; the triangle's three sides at rest {e[0]:.1f}, {e[1]:.1f}, {e[2]:.1f} mm; lining triangles in the file {int((part[T[:, 0]] == num['mouth_interior']).sum())}, their sides' middle length {float(np.median(np.linalg.norm(P[T[part[T[:, 0]] == num['mouth_interior']]] - P[np.roll(T[part[T[:, 0]] == num['mouth_interior']], 1, axis=1)], axis=2))):.1f} mm")
