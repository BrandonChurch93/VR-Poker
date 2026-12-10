import sys, json, struct, math, io, numpy as np
from PIL import Image
from scipy import ndimage as ndi
src = open("/home/user/workspace/VR-Poker/pipeline/mouth/trials/b5632/cause12.py").read(); exec(src[:src.index('print("cause12.py')])
a = Lay("film", "wide"); T = a.T; ns = {}
SRC2 = open("/dev/shm/mi/bar4/bar4s.py").read(); H2 = SRC2[:SRC2.index('print(f"==== {label}')]
sys.argv = ["bar4s.py", "x", FILES["film"], f"{VH}/page_weights.rest.film.placed.json", f"{LIT}/shares_cull/wide.film.fitted.npz"]; exec(H2, ns)
Mw = ns["Mw"]; f = ns["f"]; r = ns["r"]; u = ns["u"]; eye = ns["eye"]; P = ns["P"]; print("Mw3 col norms", np.linalg.norm(Mw[:3, :3], axis=0), "depth change per unit of rest x,y,z:", f @ Mw[:3, :3], "P units vs R mm:", P[24449], a.R[24449])
Hb, Wb = a.K.shape
def raster(Pw, tris, front_only=True):
    v = Pw - eye; Z = v @ f; t = math.tan(math.radians(13.3) / 2); X = (v @ r / Z / (t * 1280 / 720) + 1) / 2 * 1280 * S - x0 * S; Y = (1 - v @ u / Z / t) / 2 * 720 * S - y0 * S
    zb = np.full((Hb, Wb), 1e9); tb = np.full((Hb, Wb), -1)
    for ti in tris:
        A, B, C = T[ti]; xs = X[[A, B, C]]; ys = Y[[A, B, C]]; xa = max(int(np.floor(xs.min())), 0); xb = min(int(np.ceil(xs.max())), Wb - 1); ya = max(int(np.floor(ys.min())), 0); yb = min(int(np.ceil(ys.max())), Hb - 1)
        if xa > xb or ya > yb: continue
        den = (Y[B] - Y[C]) * (X[A] - X[C]) + (X[C] - X[B]) * (Y[A] - Y[C])
        if abs(den) < 1e-12 or (front_only and den >= 0): continue
        px, py = np.meshgrid(np.arange(xa, xb + 1) + 0.5, np.arange(ya, yb + 1) + 0.5)
        la = ((Y[B] - Y[C]) * (px - X[C]) + (X[C] - X[B]) * (py - Y[C])) / den; lb = ((Y[C] - Y[A]) * (px - X[C]) + (X[A] - X[C]) * (py - Y[C])) / den; lc = 1 - la - lb
        z = 1.0 / (la / Z[A] + lb / Z[B] + lc / Z[C]); ins = (la >= 0) & (lb >= 0) & (lc >= 0); sl = (slice(ya, yb + 1), slice(xa, xb + 1)); m = ins & (z < zb[sl]); zb[sl][m] = z[m]; tb[sl][m] = ti
    return zb, tb
tong = np.where(a.kind == 5)[0]; zt, _ = raster(a.Pw, tong); two = [43036, 43037]
zl, tl = raster(a.Pw, two); own = np.isin(a.tid, two); print("check: the two triangles' cells nearest by the lay", int(own.sum()), "; my raster of the two", int((zl < 1e8).sum()), "; of the lay's cells, my depth equals the lay's within 1e-6:", int((np.abs(zl - a.zf)[own] < 1e-6).sum()))
beh = own & (zt < 1e8); print("of the lay's nearest cells of the two, the tongue stands behind on", int(beh.sum()), "cells; margin tongue minus lining mm: ", np.round(np.percentile((zt - zl)[beh] * 1000, [0, 10, 50, 90, 100]), 3) if beh.any() else None)
ys, xs = np.where(beh); print("  those cells px box: x", xs.min() // S + x0, xs.max() // S + x0, "y", ys.min() // S + y0, ys.max() // S + y0) if beh.any() else None
py_ = ys // S + y0
for lo, hi in ((455, 480), (481, 500), (501, 507), (508, 540), (541, 600)): m = (py_ >= lo) & (py_ <= hi); print(f"   y {lo}..{hi}: cells {int(m.sum())}" + (f", margin mm {np.round(np.percentile((zt - zl)[beh][m] * 1000, [0, 50, 100]), 3)}" if m.any() else ""))
nob = own & ~(zt < 1e8); ys2, xs2 = np.where(nob); print("the two's nearest cells with NO tongue behind:", int(nob.sum()), "px box x", xs2.min() // S + x0, xs2.max() // S + x0, "y", ys2.min() // S + y0, ys2.max() // S + y0)
# hidden: the two's cells behind the tongue today
hid = (zl < 1e8) & (zt < zl); print("the two's cells that the tongue hides today:", int(hid.sum()), "; margin lining minus tongue mm:", np.round(np.percentile((zl - zt)[hid] * 1000, [0, 10, 50, 100]), 3))
# the step: rows of the two moved by -d mm of rest z (P's unit read above)
unit = 1.0 if abs(P[24449][2]) > 1 else 0.001; rows4 = [24436, 24437, 24438, 24449]
nickm = np.zeros((Hb, Wb), bool); nickm[(502 - y0) * S:(507 - y0) * S, (650 - x0) * S:(652 - x0) * S] = True
for sel, nm in ((rows4, "all four rows"), ([24436, 24437, 24438], "the three lower rows"), ([24449], "the centre alone")):
    for d in (0.1, 0.2, 0.3, 0.5, 0.75, 1.0, 1.5, 2.0, 3.0):
        P2 = P.copy(); P2[sel, 2] -= d * unit; Pw2 = P2 @ Mw[:3, :3].T + Mw[:3, 3]; z2, _ = raster(Pw2, two); front = (z2 < 1e8) & (z2 < zt) & (zt < 1e8) & (z2 <= a.zf + 1e-9 + (z2 - zl).clip(0)); 
        # cells where the moved two are still before the tongue and nothing else is nearer than them
        other_near = a.zf.copy(); other_near[own] = 1e9  # (a rough stand-in: where the two were nearest, what is behind is unknown but the tongue)
        fr = (z2 < 1e8) & (zt < 1e8) & (z2 < zt) & (z2 <= np.where(own, 1e9, a.zf)); print(f"   {nm}, back {d} mm: the two's cells before the tongue where the tongue stands behind {int(fr.sum())} (in the nick's box {int((fr & nickm).sum())})", end="; " if d < 3 else "\n")
    print()
