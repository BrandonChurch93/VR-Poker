#!/usr/bin/env python3
# fread_b6978.py (B6978 (2), read C4): a reader, by file, no page, no draw. Pushed before it runs. It prints rows (F1) to (F5) of
# WORDS_C4_b6978.md, each with what was forecast and what came. It judges nothing past the rows and names no cause.
# The lay comes from ../b6973/lay_b6973.py as pushed. A face's plane carried to a place: grid_b6873.py's `cover`, its depth (the face's
# plane, 1 / depth straight in px), given whether the place is inside the outline or not. How far an outline lies from a place: 0 if the
# place is inside or on it, else the least distance in px to its three sides.
import time, shutil, sys, os
T0 = time.time(); R0_ = shutil.disk_usage("/").free // (1024 * 1024)
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "b6973"))
import lay_b6973 as L
np = L.np
say = lambda s: print("fread_b6978.py | " + s)
row = lambda name, held, fore, came: print(f"({name}) {'HELD' if held else 'FELL'} | forecast: {fore} | came: {came}")
ST = float(L.STORED[4, 3]); PM_ = np.array([472.375, 535.125]); PO_ = np.array([472.625, 535.125])
say(f"the lay: sread_b6921.py (sha256 begins {L.SREAD_SHA[:16]}) on b6956's print; its lines said {len(L.SAID)}, word for word in b6956's out/cread.out: {L.SAID_SAME}; faces {len(L.tr)}; the stored depth at sample 4 of window px {L.WIN[4].tolist()}: {ST:.6f} m")
def seg(P, A, B):
    d = B - A; t = np.clip(((P - A) * d).sum(1) / np.maximum((d * d).sum(1), 1e-300), 0, 1); return np.sqrt(((A + d * t[:, None] - P) ** 2).sum(1))
def search(P, R=8.0):
    ins, dep = L.cover(L.QQ, L.ZZ, P[None, :]); ins = ins[0]; dep = dep[0]
    dist = np.minimum(np.minimum(seg(P, L.QQ[:, 0], L.QQ[:, 1]), seg(P, L.QQ[:, 1], L.QQ[:, 2])), seg(P, L.QQ[:, 2], L.QQ[:, 0])); dist = np.where(ins, 0.0, dist)
    ok = (L.ZZ.min(1) > L.NEAR) & (dist <= R); mm = (dep - ST) * 1000; return ins & ok, dep, dist, ok, mm
def line(f, dep, dist, mm): return f"[face {f}, {L.KIND[f]}, {'facing' if L.FL[f] else 'turned away'}, plane {dep[f]:.6f} m ({mm[f]:+.2f} mm), outline {dist[f]:.3f} px off, its corners {L.ZZ[f].min():.6f} to {L.ZZ[f].max():.6f} m]"
for nm, P, judged in (("the mirrored place (472.375, 535.125)", PM_, True), ("the place as the readers have had it (472.625, 535.125)", PO_, False)):
    ins, dep, dist, ok, mm = search(P); cov = np.where(ins)[0]; cov = cov[np.argsort(dep[cov])]
    hold = np.where(ok & np.isfinite(mm) & (np.abs(mm) <= 1.0))[0]; hold = hold[np.argsort(dist[hold])]; h1 = hold[dist[hold] <= 1.0]
    drawn = [f for f in cov if L.DRAWN[f]]; nd = drawn[0] if drawn else -1
    say(f"{nm}: faces whose outline lies within 8 px: {int(ok.sum())} (facing {int((ok & L.FL).sum())}); covering the place: {len(cov)}: " + "; ".join(line(f, dep, dist, mm) for f in cov))
    say(f"  planes within 1 mm of the stored, of the faces within 8 px: {len(hold)}; with the outline within 1 px: {len(h1)}; within 2 px: {int((dist[hold] <= 2).sum())}; within 4 px: {int((dist[hold] <= 4).sum())}; whose own corners' depths take in the stored depth: {int(sum(1 for f in hold if L.ZZ[f].min() <= ST <= L.ZZ[f].max()))}")
    say(f"  the {min(12, len(hold))} nearest of them by outline: " + "; ".join(line(f, dep, dist, mm) for f in hold[:12]))
    if judged:
        c1 = [f for f in cov if abs(mm[f]) <= 1.0]
        row("F2", len(c1) == 0 and nd == 1545 and abs(dep[nd] - 1.129981) < 0.0000015, "faces covering the place that hold the stored depth within 1 mm: 0; the nearest drawn is face 1545 at 1.129981 m, 21.03 mm behind",
            f"{len(c1)} of {len(cov)} covering; the nearest drawn: face {nd}, {dep[nd]:.6f} m, {mm[nd]:+.2f} mm")
        row("F3", len(hold) >= 1 and len(h1) == 0, "faces within 8 px whose plane holds the stored depth within 1 mm: 1 or more; of them with the outline within 1 px: 0", f"{len(hold)}; within 1 px: {len(h1)}; the nearest by outline {dist[hold].min() if len(hold) else float('nan'):.3f} px off")
# ---- (F4) the lay's fill of the px ----
g = (np.arange(16) + 0.5) / 16; P = np.stack(np.meshgrid(472 + g, 535 + g), -1).reshape(-1, 2); Z, F, N = L.depth_at(P); mmf = (Z - ST) * 1000; fin = np.isfinite(Z)
fs, fc = np.unique(F, return_counts=True)
row("F4", int((np.abs(mmf[fin]) <= 1).sum()) == 0 and bool(fin.all()) and Z[fin].min() >= 1.126 and Z[fin].max() <= 1.134, "the px's 256 places: within 1 mm of the stored 0; every place has a face; depths within 1.126 to 1.134 m",
    f"within 1 mm {int((np.abs(mmf[fin]) <= 1).sum())} of {len(P)}; with a face {int(fin.sum())}; depths {np.nanmin(Z):.6f} to {np.nanmax(Z):.6f} m; the nearest to the stored {np.nanmin(np.abs(mmf)):.2f} mm off; faces [face, kind, places]: " + "; ".join(f"[{f}, {L.KIND[f] if f >= 0 else 'no face'}, {c}]" for f, c in zip(fs, fc)))
# ---- (F5) where the head itself comes as near as the stored depth ----
n = 33 * 4; gg = (np.arange(n) + 0.5) / 4; PG = np.stack(np.meshgrid(472 - 16 + gg, 535 - 16 + gg), -1).reshape(-1, 2); ZG, FG, NG = L.depth_at(PG); mg = (ZG - ST) * 1000
hit = np.where(np.isfinite(mg) & (np.abs(mg) <= 1.0))[0]; dd = np.sqrt(((PG[hit] - PM_) ** 2).sum(1)) if len(hit) else np.array([])
if len(hit):
    k = hit[np.argmin(dd)]; near8 = hit[np.argsort(dd)[:8]]
    row("F5", 4 <= dd.min() <= 12, "the nearest place where the lay's nearest drawn face holds the stored depth within 1 mm lies 4 to 12 px from the place",
        f"{dd.min():.3f} px off, at ({PG[k, 0]:.3f}, {PG[k, 1]:.3f}), face {FG[k]} ({L.KIND[FG[k]]}), {ZG[k]:.6f} m; such places on the grid {len(hit)} of {len(PG)}; the eight nearest [x, y, px off, face, kind]: " + "; ".join(f"[{PG[i, 0]:.3f}, {PG[i, 1]:.3f}, {np.hypot(*(PG[i] - PM_)):.3f}, {FG[i]}, {L.KIND[FG[i]]}]" for i in near8))
else: row("F5", False, "the nearest place where the lay's nearest drawn face holds the stored depth within 1 mm lies 4 to 12 px from the place", f"no such place on the grid of {len(PG)} places")
finG = np.isfinite(ZG); say(f"  the grid, 33 by 33 px about the px, 4 by 4 places a px: with a face {int(finG.sum())} of {len(PG)}; the lay's nearest drawn depth runs {np.nanmin(ZG):.6f} to {np.nanmax(ZG):.6f} m; places nearer than the stored depth: {int((ZG[finG] < ST).sum())}")
rowm = lambda y: ", ".join(f"{(ZG.reshape(n, n)[int((y - (535 - 16)) * 4), int((x - (472 - 16)) * 4) + 1] - ST) * 1000:+.1f}" for x in range(472 - 8, 472 + 9))
say(f"  mm behind (+) the stored along the row of the place (y 535.125), at x + 0.375 for x from 464 to 480: {rowm(535)}")
colm = ", ".join(f"{(ZG.reshape(n, n)[int((y - (535 - 16)) * 4), int((472 - (472 - 16)) * 4) + 1] - ST) * 1000:+.1f}" for y in range(535 - 8, 535 + 9))
say(f"  mm behind (+) the stored down the column of the place (x 472.375), at y + 0.125 for y from 527 to 543: {colm}")
secs = time.time() - T0; R1_ = shutil.disk_usage("/").free // (1024 * 1024)
row("F1", secs < 60 and R0_ == R1_, "exit 0 in under 60 s; no page; root the same before and after", f"{secs:.1f} s by this reader's clock to this line; root {R0_} MB before, {R1_} MB after (rounded down); the exit is in out/fread.exit")
