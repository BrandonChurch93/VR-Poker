#!/usr/bin/env python3
"""px502.py (WORDS_t3.md (a), pushed before this tool): for the px x 650 and x 651 at y 502 (and y 501, 503 beside), by the lay of the given film file at the
widest speech, close: cells by part, the nearest triangles, and whether a tongue triangle there is on the tongue's outline as seen. No build, no draw, no bar."""
import sys, math, numpy as np
VH = "/dev/shm/mi/vh2"; LIT = "/dev/shm/mi/lit"; box = (300, 330, 980, 719); S = 4; x0, y0 = box[0], box[1]
SRC = open("/dev/shm/mi/bar4/bar4s.py").read(); HEAD = SRC[:SRC.index('print(f"==== {label}')]
def read(tag, glb):
    ns = {}; keep = sys.argv; sys.argv = ["bar4s.py", "x", glb, f"{VH}/page_weights.rest.film.placed.json", f"{LIT}/shares_cull/wide.film.fitted.npz"]; exec(HEAD, ns); sys.argv = keep
    K, tid, zf = ns["draw"](13.3, S, box)[:3]; T, kind, KN, Pw, eye, f, r, u = ns["T"], ns["kind"], ns["KN"], ns["Pw"], ns["eye"], ns["f"], ns["r"], ns["u"]
    v = Pw - eye; Z = v @ f; t = math.tan(math.radians(13.3) / 2); X = (v @ r / Z / (t * 1280 / 720) + 1) / 2 * 1280; Y = (1 - v @ u / Z / t) / 2 * 720
    def front(ti): a, b, c = T[ti]; return ((Y[b] - Y[c]) * (X[a] - X[c]) + (X[c] - X[b]) * (Y[a] - Y[c])) < 0
    tong = np.where(kind == 5)[0]; key = np.round(Pw * 1e6).astype(np.int64); _, weld = np.unique(key, axis=0, return_inverse=True); weld = weld.ravel(); ed = {}
    for ti in tong:
        for i, j in ((0, 1), (1, 2), (2, 0)): e = (min(weld[T[ti][i]], weld[T[ti][j]]), max(weld[T[ti][i]], weld[T[ti][j]])); ed.setdefault(e, []).append(ti)
    def outline(ti):
        o = 0
        for i, j in ((0, 1), (1, 2), (2, 0)):
            e = (min(weld[T[ti][i]], weld[T[ti][j]]), max(weld[T[ti][i]], weld[T[ti][j]])); oth = [q for q in ed[e] if q != ti]
            if not oth or not any(front(q) for q in oth): o += 1
        return o
    print(f"==== {tag}: {glb}")
    for y in (501, 502, 503):
        for x in (650, 651):
            sl = (slice((y - y0) * S, (y - y0 + 1) * S), slice((x - x0) * S, (x - x0 + 1) * S)); k = K[sl].ravel(); tt = tid[sl].ravel(); z = zf[sl].ravel(); parts = {KN[q]: int((k == q).sum()) for q in range(8) if (k == q).any()}
            tris = []
            for ti in np.unique(tt):
                c = int((tt == ti).sum()); s = f"{ti} {KN[kind[ti]]} {c} cells, rows {T[ti].tolist()}, depth {z[tt == ti].min() * 1000:.2f}..{z[tt == ti].max() * 1000:.2f} mm"
                if kind[ti] == 5: s += f", sides on the tongue's outline as seen: {outline(ti)} of 3; px of its three points: " + ", ".join(f"({X[q]:.1f}, {Y[q]:.1f})" for q in T[ti])
                tris.append(s)
            nt = parts.get("tongue", 0); nl = parts.get("lining", 0); onedge = any(kind[ti] == 5 and outline(ti) > 0 for ti in np.unique(tt))
            name = "the lining" if nl == 16 else ("the tongue's edge (a tongue triangle with a side on the outline)" if nt == 16 and onedge else ("the tongue's inner skin" if nt == 16 else f"a mix: {parts}" + ("; its tongue triangle is on the tongue's outline" if onedge else "")))
            print(f"px x {x}, y {y}: cells by part {parts}: {name}"); [print("      " + s) for s in tris]
    ys = [int(np.where(K[:, (x - x0) * S + 2] == 5)[0].min()) / S + y0 for x in (648, 649, 650, 651, 652, 653)]; print("beside: the first line of px (from the top, in px with quarters) where a cell is tongue, in the columns x 648..653: " + ", ".join(f"{v:.2f}" for v in ys))
print("px502.py (WORDS_t3.md (a)): the lay, the widest speech, close 13.3 degrees")
read("THE TRIAL's file VT99f", "/dev/shm/mi/vt99/VT99f/vince-head.film.glb"); read("beside: TODAY's file VT96f", "/dev/shm/mi/vt96/made/vince-head.film.glb")
