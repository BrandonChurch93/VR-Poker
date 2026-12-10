#!/usr/bin/env python3
"""lips_line_unlit.py (no arguments) -- the line's px: lit luma in the still against its unlit colour by the raster. Columns and meanings:
lips_line_unlit.notes.txt (pushed before this run). Run from the clone under ulimit -v 3000000. Reads; writes no file; draws nothing."""
import sys, io, contextlib, collections, numpy as np
from PIL import Image
J = "/tmp/vh/joinrest"
ST = {"BARE": {"film": ("/tmp/vh/lower4/drawB/vince_film_seat_rest.png", "/tmp/vh/pw/restb.film.json"), "rough": ("/tmp/vh/normals/draw1_rough_placed/vince_rough_seat_rest.png", "/tmp/vh/pw/restb.rough.json")},
      "C": {t: (J + "/L_C_%s/vince_%s_seat_rest.png" % (t, t), J + "/L_C_%s/restb.%s.json" % (t, t)) for t in ("film", "rough")}}
X0, YLO, YHI = 624, 363, 369; MID = list(range(X0 + 13, X0 + 24)); W709 = np.array([0.2126, 0.7152, 0.0722])
SRC = open("/tmp/vh/seam/shade_sum.py").read(); PRE = SRC[SRC.index("import sys, io, json"):SRC.index("for nm, SET in ((")]
def lin(c): c = np.asarray(c, float) / 255.0; return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
def enc(c): return np.where(c <= 0.0031308, c * 12.92, 1.055 * np.clip(c, 0, None) ** (1 / 2.4) - 0.055) * 255.0
def raster(tier, pw):
    ns = {}; old = sys.argv; sys.argv = ["x", "public/assets/men/vince-head.%s.glb" % tier, pw, "t", "540,200,760,440", "cam=0,1.25,0.898,-0.859,1.23,0,70"]
    with contextlib.redirect_stdout(io.StringIO()): exec(PRE, ns)
    sys.argv = old; return ns
def px(ns, x, y):
    S = ns["S"]; T0 = ns["T0"]; X = ns["X"]; Y = ns["Y"]; r0 = y * S - ns["y0b"]; c0 = x * S - ns["x0b"]; tid = ns["tid"][r0:r0 + S, c0:c0 + S]; sh = ns["shows"][r0:r0 + S, c0:c0 + S]
    ok = (tid >= 0) & (tid < len(T0)); iy, ix = np.nonzero(ok); tr = T0[tid[iy, ix]]; k = sh[iy, ix]; qx = ix + c0 + 0.5; qy = iy + r0 + 0.5
    xa, ya, xb, yb, xc, yc = X[tr[:, 0]], Y[tr[:, 0]], X[tr[:, 1]], Y[tr[:, 1]], X[tr[:, 2]], Y[tr[:, 2]]
    d = (yb - yc) * (xa - xc) + (xc - xb) * (ya - yc); d = np.where(abs(d) < 1e-9, 1e-9, d)
    b0 = ((yb - yc) * (qx - xc) + (xc - xb) * (qy - yc)) / d; b1 = ((yc - ya) * (qx - xc) + (xa - xc) * (qy - yc)) / d
    B = np.clip(np.stack([b0, b1, 1 - b0 - b1], 1), 0, 1); B /= np.maximum(B.sum(1, keepdims=True), 1e-9)
    UV = ns["UV"]; img = ns["img"]; Hh, Ww = img.shape[:2]; uv = (B[:, :, None] * UV[tr]).sum(1)
    tex = lin(img[np.clip((uv[:, 1] * Hh).astype(int), 0, Hh - 1), np.clip((uv[:, 0] * Ww).astype(int), 0, Ww - 1)]); a = tex * (B[:, :, None] * (ns["Cb"][tr] / 255.0)).sum(1)
    def lum(m): return float((np.round(enc(a[m].mean(0))) * W709).sum()) if m.any() else float("nan")
    cnt = collections.Counter(int(v) for v in sh.ravel())
    return lum(np.ones(len(k), bool)), lum(k == 3), lum(k == 1), cnt
def three(v): v = np.array(v, float); return "%.1f, %.1f, %.1f" % (np.nanmin(v), np.nanmedian(v), np.nanmax(v)) if len(v) else "-"
SUM = []; LINES = []
for st in ("BARE", "C"):
    for tier in ("film", "rough"):
        still, pw = ST[st][tier]; assert "references/approved" not in still
        A = np.asarray(Image.open(still).convert("RGB")).astype(float); L = (A * W709).sum(2); ys = list(range(YLO, YHI + 1)); row = ys[int(np.argmin([L[y, MID].mean() for y in ys]))]
        ns = raster(tier, pw); rec = []
        LINES.append("== %s %s | row y %d | still %s | pose %s" % (st, tier, row, still, pw))
        for x in MID:
            c = list(range(row - 2, row + 3)); y1 = c[int(np.argmin([L[y, x] for y in c]))]; ln = L[y1, x]; u, u3, u1, cnt = px(ns, x, y1); rec.append((ln, u, cnt.get(3, 0)))
            LINES.append("   %s | %s | x %d | %d | %6.1f | %s | %6.1f | %6.1f | %6.1f | %.3f" % (st, tier, x, y1, ln, ",".join("%d:%d" % q for q in sorted(cnt.items(), key=lambda q: -q[1])), u, u3, u1, ln / u))
        a3 = [r for r in rec if r[2] == 64]
        SUM.append("%-4s | %-5s | all 64 cells kind 3: %d columns; unlit %s; ln %s; ln / unlit middle %s | all 11 columns: unlit %s; ln %s; ln / unlit middle %.3f" % (
            st, tier, len(a3), three([r[1] for r in a3]), three([r[0] for r in a3]), ("%.3f" % np.median([r[0] / r[1] for r in a3])) if a3 else "-", three([r[1] for r in rec]), three([r[0] for r in rec]), np.median([r[0] / r[1] for r in rec])))
        del ns
print("SUMMARY: state | tier | px all of kind 3 (skin behind the lips, its own paint): columns; unlit least, middle, greatest; ln least, middle, greatest; ln / unlit middle | the same over all 11 columns")
for l in SUM: print(l)
print("\nCOLUMNS: state | tier | x | y1 | ln | cells by kind | unlit | unlit3 | unlit1 | ln / unlit   (kinds: 1 showing skin, its own paint; 3 skin behind the lips, its own paint; 12 skin behind the lips, FLAT paint, a corner off the line; others as shade_sum.py's NAMES)")
for l in LINES: print(l)
