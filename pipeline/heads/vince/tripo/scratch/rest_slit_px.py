#!/usr/bin/env python3
"""WHAT THIS READER LACKS, named at its head by the lead's B5069 (1) (a); the lines under this note are as they were
written before the machine stopped, not mended: IT HAS NO CUT ROUND THE LIPS. It reads the whole still, and far from
the mouth 12,253 px of the head's own px pass the gums' colour test on pair n's film still from the seat's eye (what
they are: UNKNOWN), and px of the tongue's colour stand at y 95 to 281. Its columns and px are therefore not the
slit's. A reader of the slit needs a box round the lips; rest_box_px.py beside it counts in such a box. This file is
on agent/head-vince-first-rest, a branch of the first builder's own, not on the line; it is a first reading's tool
and no proof's.

rest_slit_px.py <work of the pair before> <work of the trial> [<view> ...]   (views: cam faceFront by default)
Bar L1 (b) of the trial "rest lips close" (scratch/rest_lips_close.bars.txt), read on drawn stills of the parts'
colours at rest, 1280 by 720 (paint/vince_film_<view>_rest.png in each work folder). The colour tests are
outline_px.py's own, copied (upper row red, lower row green, tongue yellow, gums magenta, lining white, the skin
named behind the lips blue), read on the head's own px alone by the same mask (the largest joined piece of the flat
skin grey on all four sides). The lips' skin is the px of that flat grey.
A column HOLDS A SLIT, as the bars word it, when a px of the mouth's parts' colours or of the blue stands in it with
the flat skin grey above it and below it within withinPx. Printed as worded, and beside it with no bar the same count
over the mouth's parts' colours alone (no blue): the lips' own seam shows blue between the lips and is not the inside.
Also printed: the px that differ between the two stills of a view (count and box), so that where the trial changed
the still is in sight. Writes "zero +changes" only when git status is empty."""
import os, subprocess, sys
import numpy as np
from PIL import Image
from scipy.ndimage import label
K = {"withinPx": 9, "greyWithin": 3}; HERE = os.path.dirname(os.path.abspath(__file__))
git = lambda *a: subprocess.run(["git", "-C", HERE] + list(a), capture_output=True, text=True).stdout.strip()


def read(path):
    F = np.asarray(Image.open(path).convert("RGB")).astype(int); r, g, b = F[..., 0], F[..., 1], F[..., 2]
    q = r * 65536 + g * 256 + b; v, n = np.unique(q, return_counts=True); m = int(v[n.argmax()]); grey = np.array([m >> 16, (m >> 8) & 255, m & 255]); G = (abs(F - grey) <= K["greyWithin"]).all(2)
    L, k = label(G); S = L == (np.bincount(L.ravel())[1:].argmax() + 1); acc = np.logical_or.accumulate; own = acc(S, 1) & acc(S[:, ::-1], 1)[:, ::-1] & acc(S, 0) & acc(S[::-1], 0)[::-1]
    tint = (b - r > 16) & (b - g > 8); red = (r - g > 110) & (r - b > 110) & ~((r > 150) & (b > 150)); green = (g - r > 40) & (g - b > 60); mag = (r > 150) & (b > 150) & (g < 110) & ~tint
    yel = (r > 180) & (g > 170) & (b < 140); white = (r > 225) & (g > 205) & (b > 205) & (abs(g - b) < 12)
    return F, S, {k: v & own for k, v in (("upper row", red), ("lower row", green), ("gums", mag), ("tongue", yel), ("lining", white), ("blue", tint))}, [int(c) for c in grey]


def slit(S, kinds, names):
    w = K["withinPx"]; ny = S.shape[0]; up = np.zeros(S.shape, int); dn = np.zeros(S.shape, int); last = np.full(S.shape[1], -10 ** 9)
    for y in range(ny): last = np.where(S[y], y, last); up[y] = y - last
    last = np.full(S.shape[1], 10 ** 9)
    for y in range(ny - 1, -1, -1): last = np.where(S[y], y, last); dn[y] = last - y
    m = np.zeros(S.shape, bool)
    for k in names: m |= kinds[k]
    s = m & (up <= w) & (dn <= w); cols = np.nonzero(s.any(0))[0]; ys = np.nonzero(s.any(1))[0]; h = s.sum(0)
    return "%d columns%s, %d px %s" % (len(cols), ", x %d to %d, y %d to %d, most in a column %d px" % (cols.min(), cols.max(), ys.min(), ys.max(), h.max()) if len(cols) else "", int(s.sum()), {k: int((kinds[k] & s).sum()) for k in names if (kinds[k] & s).any()})


def main():
    before, trial = sys.argv[1:3]; views = sys.argv[3:] or ["cam", "faceFront"]; dirty = git("status", "--porcelain")
    print("rest_slit_px.py at %s, %s, headMirrored false; within %d px; grey within %d" % (git("rev-parse", "HEAD"), "zero +changes" if not dirty else "+changes", K["withinPx"], K["greyWithin"]))
    for v in views:
        Fs = []
        for nm, w in (("the pair before", before), ("the trial", trial)):
            p = "%s/paint/vince_film_%s_rest.png" % (w, v); F, S, kinds, grey = read(p); Fs.append(F); allk = list(kinds); parts = [k for k in allk if k != "blue"]
            print("%-9s | %-15s | %s, flat grey %s, %d px in its largest piece; px of each colour on the head's own px: %s" % (v, nm, p, grey, int(S.sum()), {k: int(m.sum()) for k, m in kinds.items() if m.any()}))
            print("%-9s | %-15s | columns that hold a slit as the bars word it (L1 (b), 0): %s" % (v, nm, slit(S, kinds, allk)))
            print("%-9s | %-15s | beside it, the mouth's parts' colours alone: %s" % (v, nm, slit(S, kinds, parts)))
        d = (Fs[0] != Fs[1]).any(2); ys, xs = np.nonzero(d)
        print("%-9s | px that differ between the two stills: %d%s" % (v, int(d.sum()), ", x %d to %d, y %d to %d; greatest difference of a channel %d" % (xs.min(), xs.max(), ys.min(), ys.max(), int(abs(Fs[0] - Fs[1]).max())) if len(ys) else ""))


main()
