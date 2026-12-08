#!/usr/bin/env python3
"""vlowpieces.py <dir of vrow.sh's stills> <tier> <view> [...]: B3645 (2), where vwidth.py's by-colour rule loses columns of the lower row: the lit
still's tooth-coloured px inside the opening (vwidth.py's own rule and sizes), in joined pieces; for each piece that holds px of the lower row by part:
its px, how many are the lower row's and the upper row's by part, its columns, whether it touches the grown dark, and which row the rule gives it to
(its middle under the dark's middle in its own columns = lower). Then the lower row's columns by part that end in no lower piece by colour, and, where
a piece holds both rows, the columns where the two rows by part touch (no px of another part between them)."""
import sys, os, numpy as np
from PIL import Image
from scipy import ndimage as ndi
d, tier = sys.argv[1], sys.argv[2]; SKIN = np.array([207., 193., 193.])
for v in sys.argv[3:]:
    a = np.asarray(Image.open(f'{d}/vince_{tier}_{v}_mask.png').convert('RGB')).astype(float); pl = np.asarray(Image.open(f'{d}/vince_{tier}_{v}_plain.png').convert('RGB')).astype(float)
    head = np.abs(a - pl).max(2) > 10; up = np.linalg.norm(a - np.array([255., 15., 19.]), axis=2) < 40; grn = np.linalg.norm(a - np.array([156., 221., 86.]), axis=2) < 40
    skin = np.linalg.norm(a - SKIN, axis=2) < 12; l, n = ndi.label(head & ~skin); op = l == (int(np.argmax(ndi.sum(up, l, range(1, n + 1)))) + 1); ys, xs = np.nonzero(op); lo = grn & op; upo = up & op
    mx = pl.max(2); sat = (mx - pl.min(2)) / np.maximum(mx, 1); lum = pl @ [0.299, 0.587, 0.114]; k = (xs.max() - xs.min() + 1) / 185.0
    dk = (lum < 60) & op; l3, n3 = ndi.label(dk); o3 = l3 == (int(np.argmax(ndi.sum(dk, l3, range(1, n3 + 1)))) + 1); near = ndi.binary_dilation(o3, iterations=max(1, int(round(12 * k))))
    tooth = (sat < 0.30) & (lum > 110) & op; lab, n4 = ndi.label(tooth); cl = np.zeros_like(op); print(f"{tier} {v}: the mouth x {xs.min()} to {xs.max()}; least piece {40 * k * k:.0f} px; the dark grown by {max(1, int(round(12 * k)))} px")
    for i in range(1, n4 + 1):
        m = lab == i
        if not (m & lo).any(): continue
        yy, xx = np.nonzero(m); dy = np.nonzero(o3[:, xx.min():xx.max() + 1])[0]
        if not len(dy): dy = np.nonzero(op[:, xx.min():xx.max() + 1])[0]
        kept = m.sum() >= 40 * k * k and (m & near).any(); low = yy.mean() > dy.mean()
        if kept and low: cl |= m
        print(f"   piece of {int(m.sum())} px, x {xx.min()} to {xx.max()}: lower row's by part {int((m & lo).sum())}, upper row's {int((m & upo).sum())}; touches the grown dark {bool((m & near).any())}; its middle y {yy.mean():.1f} against the dark's {dy.mean():.1f}: given to {'nothing (too small or far from the dark)' if not kept else 'the LOWER row' if low else 'the UPPER row'}")
        if (m & lo).any() and (m & upo).any():
            cols = [x for x in range(xx.min(), xx.max() + 1) if lo[:, x].any() and upo[:, x].any() and np.nonzero(lo[:, x])[0].min() - np.nonzero(upo[:, x])[0].max() <= 1]
            print(f"      columns where the two rows by part touch (the lower row's top within 1 px of the upper row's foot): {len(cols)}" + (f" (x {cols[0]} to {cols[-1]})" if cols else ""))
    lx = np.nonzero(lo.any(0))[0]; lost = [x for x in lx if not cl[:, x].any()]; print(f"   lower row by part: {len(lx)} columns (x {lx[0]} to {lx[-1]}); columns with no lower px by colour: {len(lost)}" + (f" (x {lost[0]} to {lost[-1]})" if lost else ""))
