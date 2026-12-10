#!/usr/bin/env python3
"""lowrow100.py (WORDS_c3.md, pushed before this tool): the film lower row's px apart from the row at the widest speech close: which points draw them, what they
store, and a forecast by files of a gum-like stored colour on their rows. No build, no draw, no bar."""
import sys, os, math, numpy as np
from PIL import Image
from scipy import ndimage as ndi
D = os.path.dirname(os.path.abspath(__file__)); src = open(f"{D}/pale_laugh.py").read(); keep = sys.argv; exec(src[:src.index("def read(")]); sys.argv = keep
def srgb(l): l = np.clip(l, 0, 1); return 255.0 * np.where(l <= 0.0031308, l * 12.92, 1.055 * l ** (1 / 2.4) - 0.055)
STICK = np.array([171.0, 126.0, 94.0]); C96, _ = colours(FILES["film"]); V99 = "/dev/shm/mi/vt99/VT99f/vince-head.film.glb"; FILES["film"] = V99
def lay(pose):
    a = Lay("film", pose); a.F = np.asarray(Image.open(f"{LIT}/v99B_f13/vince_film_cam_{'laugh' if pose == 'laugh' else 'aaWidest'}.png").convert("RGB")).astype(float)[box[1]:box[3] + 1, box[0]:box[2] + 1]; a.L = a.F @ WL; return a
a = lay("wide"); teethrows = np.unique(a.T[a.kind == 3]); print(f"lowrow100.py (WORDS_c3.md): film VT99f 8d1974f4, its wide close still v99B_f13; the lower teeth: triangles {int((a.kind == 3).sum())}, rows {len(teethrows)}; rows of them whose stored colour differs from today's VT96f: {int((np.abs(a.C[teethrows] - C96[teethrows]).max(1) > 0).sum())}")
low = a.sh[:, :, 3] >= 1; lab, n = ndi.label(low, structure=E8); sz = np.bincount(lab.ravel())[1:]; main = 1 + int(sz.argmax()); trm = a.tris(lab == main, 3); rowm = np.unique(a.T[trm]); FL = flat(a)
print(f"1. px with a cell of the lower teeth {int(low.sum())} in {n} groups; the main row {int(sz.max())} px, its triangles seen {len(trm)}, their rows {len(rowm)}, stored colour middle {rgb(np.median(a.C[rowm], 0))}; px apart from the row {int(low.sum() - sz.max())}")
own = {k: np.median(a.F[a.sh[:, :, k] == 16], 0) for k in range(7) if (a.sh[:, :, k] == 16).sum() >= 30}; ownflat = {k: np.median(FL[a.sh[:, :, k] == 16], 0) for k in own}; print("   the parts' own px, middle colour lit / flat: " + "; ".join(f"{KN[k]} {rgb(own[k])} / {rgb(ownflat[k])}" for k in own))
allrows = []
for k in [q for q in np.argsort(-sz) + 1 if q != main]:
    m = lab == k; tr = a.tris(m, 3); rows = np.unique(a.T[tr]); allrows += rows.tolist(); shared = np.isin(rows, rowm); ring = ndi.binary_dilation(m, structure=E8, iterations=2) & ~m; rk = np.bincount(a.sh[ring].argmax(1), minlength=8); near = np.abs(a.F - STICK).max(2) <= 30
    print(f"2. group: {int(m.sum())} px ({a.sh[:, :, 3][m].sum() / 16:.1f} in area) at {where(m)}; cells of the px by part: " + ", ".join(f"{KN[q]} {a.sh[m][:, q].sum() / 16:.1f}" for q in range(8) if a.sh[m][:, q].sum()) + f"; the still's mean {rgb(a.F[m].mean(0))}, luminance {a.L[m].min():.0f}..{a.L[m].max():.0f}; flat mean {rgb(FL[m].mean(0))}")
    print(f"      triangles {len(tr)}: {tr.tolist()}; rows {len(rows)}: {rows.tolist()}; at rest {mm(a.R[rows])}; stored: " + "; ".join(rgb(a.C[i]) for i in rows) + f"; rows that are also rows of a triangle seen in the main row: {int(shared.sum())} of {len(rows)}; facing the eye {np.median(a.face[tr]):.2f}")
    print(f"      the ring 2 px around ({int(ring.sum())} px) by greatest part: " + ", ".join(f"{KN[q]} {rk[q]}" for q in range(8) if rk[q]) + f"; the ring's mean lit {rgb(a.F[ring].mean(0))}, flat {rgb(FL[ring].mean(0))}; luminance {a.L[ring].min():.0f}..{a.L[ring].max():.0f}")
    print(f"   3. the stick's check: px of the group within 30 levels of {rgb(STICK)}: {int((near & m).sum())}; px of the group that touch such a px: {int((ndi.binary_dilation(near, structure=E8) & m).sum())}; px of the ring within 30 levels: {int((near & ring).sum())}")
rows = np.unique(allrows); hold = np.where(np.isin(a.T, rows).any(1))[0]; kinds = {}
for t in hold: kinds[KN[a.kind[t]]] = kinds.get(KN[a.kind[t]], 0) + 1
gum = np.unique(a.T[a.kind == 4]); gcol = np.median(a.C[gum], 0); print(f"4. the rows of all the groups apart: {len(rows)}: {rows.tolist()}; held by {len(hold)} triangles {kinds}; the gums' rows' stored colour middle {rgb(gcol)} ({len(gum)} rows)")
def forecast(q, rows, col):
    C2 = q.C.copy(); C2[rows] = col; Hb, Wb = q.K.shape; cy, cx = np.where(np.isin(q.tid, hold)); R = np.ones((Hb, Wb, 3))
    if len(cy):
        t = q.tid[cy, cx]; A, B, C = q.T[t].T; px = cx + 0.5; py = cy + 0.5; X, Y = q.X, q.Y; den = (Y[B] - Y[C]) * (X[A] - X[C]) + (X[C] - X[B]) * (Y[A] - Y[C]); la = ((Y[B] - Y[C]) * (px - X[C]) + (X[C] - X[B]) * (py - Y[C])) / den; lb = ((Y[C] - Y[A]) * (px - X[C]) + (X[A] - X[C]) * (py - Y[C])) / den; lc = 1 - la - lb
        w = np.stack([la / q.Z[A], lb / q.Z[B], lc / q.Z[C]], 1); w /= w.sum(1, keepdims=True); old = (w[:, :, None] * np.stack([q.C[A], q.C[B], q.C[C]], 1)).sum(1); new = (w[:, :, None] * np.stack([C2[A], C2[B], C2[C]], 1)).sum(1); R[cy, cx] = new / np.maximum(old, 1e-6)
    return srgb(lin(q.F) * R.reshape(Hb // S, S, Wb // S, S, 3).mean((1, 3))), int(len(cy))
for pose, nm in (("wide", "the widest speech"), ("laugh", "the laugh's peak")):
    q = a if pose == "wide" else lay("laugh"); F2, nc = forecast(q, rows, gcol); d = np.abs(F2 - q.F).max(2) > 2; s = f"   FORECAST (no build), those rows stored as the gums' middle, {nm}, close: cells seen on their triangles {nc} ({nc / 16:.1f} px); px that move by over 2 of 255: {int(d.sum())}" + (f" at {where(d)}" if d.any() else "")
    if pose == "wide":
        for k in [x for x in np.argsort(-sz) + 1 if x != main]:
            m = lab == k; ring = ndi.binary_dilation(m, structure=E8, iterations=2) & ~m; L2 = F2 @ WL; s += f"; group at {where(m)}: mean {rgb(q.F[m].mean(0))} -> {rgb(F2[m].mean(0))} (the ring's {rgb(q.F[ring].mean(0))}; luminance {np.median(L2[m]):.0f} against the ring's {q.L[ring].min():.0f}..{q.L[ring].max():.0f})"
        s += f"; px of the main row that move: {int((d & (lab == main)).sum())}"
    print(s)
