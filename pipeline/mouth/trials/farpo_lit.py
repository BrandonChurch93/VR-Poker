#!/usr/bin/env python3
"""farpo_lit.py <mask dir> <nomask still> <plain dir> <lit no-piece still> <stem> [least px]: B3776, the read for a head whose teeth are nodes of their own
(Donnie's), where the teeth cut the opening in two and fardots_any.py's rule (the largest joined piece alone) calls the smaller part dots. Here the opening is
every joined piece of 'the piece shows' (mask against nomask, more than 8 in a channel) of at least <least px> (default 50), holes filled, grown 2 px. For the
base and each factor: the mask's dots outside it; and the lit still against the lit still of the head with the piece made empty (no_piece.py): the px outside
the opening that differ by more than 8, their joined pieces and boxes. No draw."""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
md, nomask, pd, litnp, stem = sys.argv[1:6]; least = int(sys.argv[6]) if len(sys.argv) > 6 else 50
L = lambda p: np.asarray(Image.open(p).convert('RGB')).astype(int); nm = L(nomask); ln = L(litnp); mb = L(f'{md}/{stem}_base.png')
show = np.abs(mb - nm).max(2) > 8; l, n = ndi.label(show, np.ones((3, 3))); sz = ndi.sum(show, l, range(1, n + 1)); op = np.zeros_like(show)
for i in range(n):
    if sz[i] >= least: op |= l == i + 1
op = ndi.binary_dilation(ndi.binary_fill_holes(op), np.ones((3, 3)), iterations=2); print(f"the opening: joined pieces of {least} px or more {sorted((int(s) for s in sz if s >= least), reverse=True)}, {int(op.sum())} px with holes filled and grown 2")
def boxes(m):
    l2, n2 = ndi.label(m, np.ones((3, 3))); return [f"{int((l2[sl] == i + 1).sum())} px in x {sl[1].start}-{sl[1].stop - 1}, y {sl[0].start}-{sl[0].stop - 1}" for i, sl in enumerate(ndi.find_objects(l2))]
for t in ('base', 'split_po0', 'split_po1', 'split_po2'):
    m = L(f'{md}/{stem}_{t}.png'); dm = (np.abs(m - nm).max(2) > 8) & ~op; a = L(f'{pd}/{stem}_{t}.png'); dl = (np.abs(a - ln).max(2) > 8) & ~op
    print(f"{t}: mask dots outside the opening {int(dm.sum())}: {'; '.join(boxes(dm))} | lit against the lit no-piece, outside the opening {int(dl.sum())}: {'; '.join(boxes(dl))}")
