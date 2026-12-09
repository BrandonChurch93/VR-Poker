#!/usr/bin/env python3
"""liftbars.py <dir of base stills> <dir of trial stills> <view=k> ...: B4829 (2), Sal's rough.teethLift trial, bars (t3) and (t4) read on the laugh's peak
(sal_rough_<view>_F1.03_f124.png, lit, and .parts.png beside it, flat part colours). k = the px a view takes for the lip's band (13.3: 14; 26.3: 7; seat: 4).
(t3) Lum = 0.2126 R + 0.7152 G + 0.0722 B. The lower lip: in each column of the lower row, the px k*4/14 to k px under the row's lowest px that carry the
     skin's paint (salfinds.py's row 3, by paint in place of colour). Printed: the mean Lum of the lower row's px, of the upper row's, of both, each over the
     lip's mean Lum, base and trial. Bar: both rows' over the lip's 1.25 or more at 13.3 and at 26.3 (the lower row's and the upper row's printed beside).
(t4) Px that differ between base and trial by more than 8 in any channel: on the rows' paint, on the 1 px around it, and outside both (bar: 0 outside).
     The single px on the lip: px of a row's paint with 6 or more of 8 neighbours the skin's; printed: their count, and how many stand over 12 levels of Lum
     off their skin neighbours' median, base and trial (bar: the trial's count no more than the base's)."""
import sys, numpy as np
from PIL import Image
PAL = {'skin': (208, 191, 191), 'upper row': (255, 15, 19), 'lower row': (156, 221, 86)}
def near(m, c): return np.abs(m - np.array(c)).max(2) < 14
def grow(a):
    p = a.copy(); p[1:] |= a[:-1]; p[:-1] |= a[1:]; p[:, 1:] |= a[:, :-1]; p[:, :-1] |= a[:, 1:]; p[1:, 1:] |= a[:-1, :-1]; p[:-1, :-1] |= a[1:, 1:]; p[1:, :-1] |= a[:-1, 1:]; p[:-1, 1:] |= a[1:, :-1]; return p
def read(d, v):
    L = np.array(Image.open(f'{d}/sal_rough_{v}_F1.03_f124.png').convert('RGB')).astype(float); M = np.array(Image.open(f'{d}/sal_rough_{v}_F1.03_f124.parts.png').convert('RGB')).astype(int)
    return L, L @ np.array([0.2126, 0.7152, 0.0722]), {n: near(M, c) for n, c in PAL.items()}
def nbcount(m):
    c = np.zeros(m.shape, int)
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            if dy or dx: c[1:-1, 1:-1] += m[1 + dy:m.shape[0] - 1 + dy, 1 + dx:m.shape[1] - 1 + dx]
    return c
base, trial = sys.argv[1:3]
for a in sys.argv[3:]:
    v, k = a.split('='); k = int(k); out = {}
    for lab, d in (('base', base), ('trial', trial)):
        L, lum, P = read(d, v); low, up, skin = P['lower row'], P['upper row'], P['skin']; lip = np.zeros_like(low)
        for x in np.nonzero(low.any(0))[0]:
            y = np.nonzero(low[:, x])[0].max(); lip[y + max(1, round(k * 4 / 14)):y + k + 1, x] = True
        lip &= skin; ll = lum[lip].mean(); rows = low | up
        single = rows & (nbcount(skin) >= 6); off = [abs(lum[y, x] - np.median([lum[y + dy, x + dx] for dy in (-1, 0, 1) for dx in (-1, 0, 1) if (dy or dx) and skin[y + dy, x + dx]])) for y, x in zip(*np.nonzero(single))]
        out[lab] = (L, rows); print(f"{v} {lab}: lower row px {int(low.sum())}, upper {int(up.sum())}, lip's band px {int(lip.sum())}, the lip's mean Lum {ll:.1f}; lower row's Lum {lum[low].mean():.1f} = {lum[low].mean() / ll:.3f} of the lip's; upper row's {lum[up].mean():.1f} = {lum[up].mean() / ll:.3f}; both rows' {lum[rows].mean():.1f} = {lum[rows].mean() / ll:.3f}; rows' median {np.median(lum[rows]):.1f} = {np.median(lum[rows]) / ll:.3f}; single px on the lip {int(single.sum())}, over 12 levels off the skin beside them {sum(o > 12 for o in off)} (greatest {max(off) if off else 0:.1f})")
    (Lb, rb), (Lt, rt) = out['base'], out['trial']; diff = np.abs(Lb - Lt).max(2); rows = rb | rt; ring = grow(rows) & ~rows; outside = ~rows & ~ring
    print(f"{v} (t4): rows' paint the same px in both: {bool((rb == rt).all())}; px that differ at all {int((diff > 0).sum())}; by more than 8: on the rows {int(((diff > 8) & rows).sum())}, on the 1 px around {int(((diff > 8) & ring).sum())}, outside both {int(((diff > 8) & outside).sum())} (greatest outside {diff[outside].max():.0f}, px outside that differ at all {int(((diff > 0) & outside).sum())})")
