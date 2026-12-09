#!/usr/bin/env python3
# gap2.py: item 4, rows first, the second read (reads only; no build, no draw, no bar): WHERE each lower tooth stands at the laugh's peak from seat 1
# on the carried film file (e681627e): its rows laid as the page lays the head (the head's builder's mouth_read.posed with the page's own weights and
# world of the laugh, /dev/shm/mi/vh2/page_weights.laugh.film.placed.json) and carried to the still's px by cells.py's own camera; beside each tooth the
# px of it that show (cells nearest the eye, of 64 a px) and what kind shows at its top's px.
import sys, json, math, numpy as np
sys.path.insert(0, "/dev/shm/mi/vh2")
import mouth_read as M
glb = "/dev/shm/mi/v79/VT90Rp/vince-head.film.glb"; d = json.load(open("/dev/shm/mi/vh2/page_weights.laugh.film.placed.json")); g = M.load(glb); h = g["head"]
P = M.posed(g, dict(d["shapes"])); Mw = np.array(d["world"], float).reshape(4, 4).T; Pw = P @ Mw[:3, :3].T + Mw[:3, 3]; R = h["P"].astype(float) * 1000
eye = np.array([0, 1.25, 0.898]); aim = np.array([-0.859, 1.23, 0.0]); f = aim - eye; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); t = math.tan(math.radians(70) / 2)
v = Pw - eye; Z = v @ f; X = (v @ r / Z / (t * 1280 / 720) + 1) / 2 * 1280; Y = (1 - v @ u / Z / t) / 2 * 720
m = np.load("/dev/shm/mi/lit/shares_cull/laugh.film.fitted.npz"); sh = m["share"]; x0, y0, x1, y1 = [int(q) for q in m["box"]]
C = np.load("/dev/shm/mi/roof/laugh.film.cells.npy"); KN = {0: "nothing", 1: "skin", 2: "skin", 3: "skin behind the lips", 4: "skin behind the lips", 5: "upper teeth", 6: "lower teeth", 7: "gums", 8: "tongue", 9: "lining", 12: "skin behind the lips"}
T = h["T"]; rows = np.where(h["part"] == h["node"]["extras"]["partNumbers"]["teeth_lower"])[0]; lab = {int(i): int(i) for i in rows}
def find(i):
    while lab[i] != i: lab[i] = lab[lab[i]]; i = lab[i]
    return i
for tri in T:
    if rows.min() <= tri.min() and tri.max() <= rows.max():
        a, b, c = (find(int(q)) for q in tri); lab[b] = a; lab[c] = a
lumps = {}
for i in rows: lumps.setdefault(find(int(i)), []).append(int(i))
mmpx = 2 * float(np.median(Z[rows])) * t / 720 * 1000
print(f"the lower row: {len(rows)} rows in {len(lumps)} lumps (teeth); one px of the still is {mmpx:.2f} mm at the row's distance")
skinline = {}
out = []
for k, rr in lumps.items():
    rr = np.array(rr); top = rr[np.argmin(Y[rr])]; px, py = X[top], Y[top]; ix, iy = int(px) - x0, int(py) - y0
    shown = sum(float(np.isin(C[:, 3 + q].astype(int), rr).sum()) for q in range(3)) / 3 / 64
    kk = KN.get(int(sh[iy, ix].argmax()), "?") if 0 <= ix < sh.shape[1] and 0 <= iy < sh.shape[0] else "outside the box"
    # the first line under the tooth's top, in its column, where skin holds half the px or more: how far the lip's edge stands from the tooth's top
    col = [yy for yy in range(sh.shape[0]) if 0 <= ix < sh.shape[1] and (sh[yy, ix, 1] + sh[yy, ix, 2] + sh[yy, ix, 3] + sh[yy, ix, 4] + sh[yy, ix, 12]) >= 32 and yy + y0 > 368]
    lip = (min(col) + y0) if col else None
    out.append((float(R[rr, 0].mean()), f"   rows {rr.min()}..{rr.max()} ({len(rr)}): rest x {R[rr, 0].mean():+.1f}, z {R[rr, 2].mean():+.1f} mm, top y {R[rr, 1].max():+.1f}; at the laugh its top lies at px ({px:.1f}, {py:.1f}), its rows span x {X[rr].min():.1f}..{X[rr].max():.1f}, y {Y[rr].min():.1f}..{Y[rr].max():.1f}; px of it that show {shown:.1f}; at its top's px shows: {kk}; the lip's upper edge in that column: y {lip}" + (f" ({(py - lip) * mmpx:+.1f} mm: the top under the edge)" if lip is not None and py > lip else f" ({(lip - py) * mmpx:.1f} mm over the edge)" if lip is not None else "")))
for _, s_ in sorted(out): print(s_)
print("rest x: + is his left (the picture's right, the stick's side). 'px of it that show' counts the cells of the box alone.")
