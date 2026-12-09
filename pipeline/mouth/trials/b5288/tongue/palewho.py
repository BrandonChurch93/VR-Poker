#!/usr/bin/env python3
# palewho.py: a read on files that exist: the film tongue's 127 px under 0.25 at the widest speech: what the TWO-sided mask of B5266 names at the same px,
# what the lower teeth's px read in the same still, and the pale px' place in the box.
import numpy as np
from PIL import Image
W = np.array([0.2126, 0.7152, 0.0722]); LIT = "/dev/shm/mi/lit"
for tier in ("film", "rough"):
    a = np.load(f"{LIT}/shares_cull/wide.{tier}.fitted.npz"); b = np.load(f"{LIT}/shares/wide.{tier}.fitted.npz"); x0, y0, x1, y1 = [int(v) for v in a["box"]]
    print(tier, "boxes", a["box"].tolist(), b["box"].tolist(), "share shapes", a["share"].shape, b["share"].shape)
    A = np.asarray(Image.open(f"{LIT}/fitted/vince_{tier}_cam_aaWidest.png").convert("RGB")).astype(float)[y0:y1 + 1, x0:x1 + 1]; L = A @ W
    sa, sb = a["share"], b["share"]; op = sa[:, :, 7] + sa[:, :, 8] + sa[:, :, 9] >= 32; tg = op & (sa[:, :, 7:10].argmax(2) + 7 == 8); sat = (A.max(2) - A.min(2)) / np.maximum(A.max(2), 1); pale = tg & (sat < 0.25)
    print(f"  the tongue {int(tg.sum())} px, pale {int(pale.sum())}; the pale px: x {x0 + np.where(pale)[1].min()}..{x0 + np.where(pale)[1].max()}, y {y0 + np.where(pale)[0].min()}..{y0 + np.where(pale)[0].max()}")
    print("  one-sided mask, middle share of 64 by kind 0..9 on the pale px:", [int(np.median(sa[pale][:, k])) for k in range(sa.shape[2])])
    h = min(sa.shape[0], sb.shape[0]); pb = pale[:h]   # the two-sided mask's box ends at y 400: the pale px are all above it
    print(f"  two-sided mask (box to y {y0 + h - 1}; pale px inside it {int(pb.sum())}), middle share by kind on the pale px:", [int(np.median(sb[:h][pb][:, k])) for k in range(sb.shape[2])], "; the two-sided mask's top kind on them:", dict(zip(*[v.tolist() for v in np.unique(sb[:h][pb].argmax(1), return_counts=True)])))
    for k, nm in ((5, "upper teeth"), (6, "lower teeth"), (7, "gums")):
        q = sa[:, :, k] >= 32
        if q.any(): print(f"  the {nm}' px (one-sided, {int(q.sum())}): lit middle colour {tuple(int(v) for v in np.median(A[q], 0))}, luma {np.median(L[q]):.1f}, sat {np.median(sat[q]):.2f}; rows y {y0 + np.where(q)[0].min()}..{y0 + np.where(q)[0].max()}")
    # rows of the still by y: the tongue's px and their sat, a line a row
    for y in range(tg.shape[0]):
        if tg[y].any(): print(f"   y {y0 + y}: tongue {int(tg[y].sum()):3d} px x {x0 + np.where(tg[y])[0].min()}..{x0 + np.where(tg[y])[0].max()}; pale {int(pale[y].sum()):3d}; lit middle {tuple(int(v) for v in np.median(A[y][tg[y]], 0))}; lower teeth px on this line {int((sa[y, :, 6] >= 32).sum())}")
