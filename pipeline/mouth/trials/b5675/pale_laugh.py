#!/usr/bin/env python3
"""pale_laugh.py (WORDS_pale.md, pushed before this tool): the greatest pale group at the laugh's peak close on today's film file: part, triangles, and what
makes it pale (lit against flat against the light's share). The widest speech's group beside as a control. By files and stills in hand; no draw, no bar."""
import sys, os, math, numpy as np
from PIL import Image
from scipy import ndimage as ndi
D = os.path.dirname(os.path.abspath(__file__)); src = open(f"{D}/../b5632/cause12.py").read(); keep = sys.argv; exec(src[:src.index('print("cause12.py')]); sys.argv = keep
WL = np.array([0.2126, 0.7152, 0.0722])
def lin(c): c = c / 255.0; return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
def flat(a):  # the stored colours laid over the nearest triangle of each cell (perspective-true), then the mean of a px's 16 cells
    Hb, Wb = a.K.shape; out = np.zeros((Hb, Wb, 3)); cy, cx = np.where(a.tid >= 0); t = a.tid[cy, cx]; A, B, C = a.T[t].T; px = cx + 0.5; py = cy + 0.5; X, Y = a.X, a.Y
    den = (Y[B] - Y[C]) * (X[A] - X[C]) + (X[C] - X[B]) * (Y[A] - Y[C]); la = ((Y[B] - Y[C]) * (px - X[C]) + (X[C] - X[B]) * (py - Y[C])) / den; lb = ((Y[C] - Y[A]) * (px - X[C]) + (X[A] - X[C]) * (py - Y[C])) / den; lc = 1 - la - lb
    w = np.stack([la / a.Z[A], lb / a.Z[B], lc / a.Z[C]], 1); w /= w.sum(1, keepdims=True); out[cy, cx] = (w[:, :, None] * np.stack([a.C[A], a.C[B], a.C[C]], 1)).sum(1)
    return out.reshape(Hb // S, S, Wb // S, S, 3).mean((1, 3))
def read(pose, name, detail):
    a = Lay("film", pose); mark = p3mark(a.sh, a.L); lab, n = ndi.label(mark, structure=E8); sz = np.bincount(lab.ravel())[1:]; G = lab == 1 + int(sz.argmax()); linm = a.sh[:, :, 6] == 16
    print(f"==== film, today (VT96f fa3640d3), {name}, close: pale px {int(mark.sum())} in {n} groups; the greatest group {int(G.sum())} px at {where(G)}")
    Gc = np.repeat(np.repeat(G, S, 0), S, 1); print("   1. cells of the group by part: " + ", ".join(f"{KN[k]} {int((a.K[Gc] == k).sum())}" for k in range(8) if (a.K[Gc] == k).any()) + f" (of {int(Gc.sum())})")
    tr, cnt = np.unique(a.tid[Gc], return_counts=True); nrm = np.cross(a.Pw[a.T[:, 1]] - a.Pw[a.T[:, 0]], a.Pw[a.T[:, 2]] - a.Pw[a.T[:, 0]]); nrm /= np.maximum(np.linalg.norm(nrm, axis=1, keepdims=True), 1e-12)
    print(f"   2. triangles under the group: {len(tr)}; rows they hold: {len(np.unique(a.T[tr]))}")
    if detail:
        for t, c in sorted(zip(tr, cnt), key=lambda q: -q[1]):
            rows = a.T[t]; print(f"      triangle {t} ({KN[a.kind[t]]}): {c} cells ({c / 16:.1f} px) of its {int((a.tid == t).sum())} seen; rows {rows.tolist()}; stored {', '.join(rgb(a.C[i]) for i in rows)}; at rest (middle) " + ", ".join(f"{q:.1f}" for q in a.R[rows].mean(0)) + f" mm; facing the eye {a.face[t]:.2f}; its face points (room: x, y up, z) " + ", ".join(f"{q:+.2f}" for q in nrm[t]))
        for i in np.unique(a.T[tr]):
            hold = np.where((a.T == i).any(1))[0]; ks = {}
            for t in hold: ks[KN[a.kind[t]]] = ks.get(KN[a.kind[t]], 0) + 1
            print(f"      row {i}: stored {rgb(a.C[i])}; at rest " + ", ".join(f"{q:.1f}" for q in a.R[i]) + f" mm; held by {len(hold)} triangles: {ks}")
    sur = ndi.binary_dilation(G, structure=E8, iterations=20) & linm & ~mark; FL = flat(a); LS = lin(a.F) / np.maximum(FL / 255.0, 1e-6)
    str_, cs = np.unique(a.tid[np.repeat(np.repeat(sur, S, 0), S, 1)], return_counts=True)
    for nm, m in (("the group", G), (f"the surround (all-lining px within 20 px, not pale: {int(sur.sum())} px)", sur)):
        print(f"   3. {nm}: (lit) the still's mean {rgb(a.F[m].mean(0))}, luminance {a.L[m].min():.1f}..{a.L[m].max():.1f}, middle {np.median(a.L[m]):.1f}; (flat) the stored colours' mean {rgb(FL[m].mean(0))}, luminance middle {np.median(FL[m] @ WL):.1f}; (the light's share) linear light over flat colour, middle a channel: " + ", ".join(f"{q:.2f}" for q in np.median(LS[m], 0)))
    rl = np.median(a.L[G]) / np.median(a.L[sur]); rf = np.median(FL[G] @ WL) / np.median(FL[sur] @ WL); rs = np.median((LS[G] @ WL)) / np.median((LS[sur] @ WL)); rlin = np.median(lin(a.F)[G] @ WL) / np.median(lin(a.F)[sur] @ WL)
    print(f"      group over surround: lit luminance {rl:.2f} times (in linear light {rlin:.2f}); flat luminance {rf:.2f} times; the light's share {rs:.2f} times")
    wt = lambda trs, cn: (nrm[trs] * cn[:, None]).sum(0) / cn.sum()
    print(f"      the faces' mean direction in the room (x, y up, z), by cells: the group " + ", ".join(f"{q:+.2f}" for q in wt(tr, cnt)) + "; the surround " + ", ".join(f"{q:+.2f}" for q in wt(str_, cs)) + f"; facing the eye, by cells: the group {(a.face[tr] * cnt).sum() / cnt.sum():.2f}, the surround {(a.face[str_] * cs).sum() / cs.sum():.2f}")
    return a, G, mark
print("pale_laugh.py (WORDS_pale.md): rule (P3)'s greatest group; stored colours in 255ths; no bar")
a, G, mark = read("laugh", "the laugh's peak", True)
for tag, d in (("the light's tree 2b6474c1 (lmA_f13)", "lmA_f13"), ("the trial VT99f on the base tree (v99B_f13), by today's lay", "v99B_f13")):
    F = np.asarray(Image.open(f"{LIT}/{d}/vince_film_cam_laugh.png").convert("RGB")).astype(float)[box[1]:box[3] + 1, box[0]:box[2] + 1]; L = F @ WL; m2 = p3mark(a.sh, L); lab, n = ndi.label(m2, structure=E8); sz = np.bincount(lab.ravel())[1:]
    print(f"   beside, {tag}: pale px {int(m2.sum())} in {n} groups; the greatest {int(sz.max())} px at {where(lab == 1 + int(sz.argmax()))}; of today's group's {int(G.sum())} px, pale there {int((m2 & G).sum())}; the group's mean {rgb(F[G].mean(0))}")
print("   the lamp out: no still with the lamp out is in hand; none drawn: UNKNOWN by this read")
read("wide", "the widest speech (the control: known paint)", False)
