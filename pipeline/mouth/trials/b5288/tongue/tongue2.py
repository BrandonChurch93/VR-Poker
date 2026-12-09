#!/usr/bin/env python3
# tongue2.py: a read on stills already drawn (B5266's lit stills of the placed pair and of the fitted pair; one-sided masks where they exist): the
# tongue's px at the two poses, both tiers: count, lit middle colour, luma, (greatest - least) / greatest channel ("sat"), px with sat under 0.25,
# and the tongue's middle luma over the upper teeth's and over the lining's.
import numpy as np, os
from PIL import Image
W = np.array([0.2126, 0.7152, 0.0722]); LIT = "/dev/shm/mi/lit"
for tier in ("film", "rough"):
    for p, pn, fn in (("wide", "the widest speech", "aaWidest"), ("laugh", "the laugh's peak", "laugh")):
        for s in ("placed", "fitted"):
            mk = f"{LIT}/shares_cull/{p}.{tier}.{s}.npz"; how = "one-sided mask"
            if not os.path.exists(mk): mk = f"{LIT}/shares/{p}.{tier}.{s}.npz"; how = "two-sided mask (no one-sided one exists)"
            if not os.path.exists(mk): print(f"{tier} | {pn} | {s}: no mask"); continue
            z = np.load(mk); sh = z["share"]; x0, y0, x1, y1 = [int(v) for v in z["box"]]
            A = np.asarray(Image.open(f"{LIT}/{s}/vince_{tier}_cam_{fn}.png").convert("RGB")).astype(float)[y0:y1 + 1, x0:x1 + 1]; L = A @ W
            op = sh[:, :, 7] + sh[:, :, 8] + sh[:, :, 9] >= 32; top = sh[:, :, 7:10].argmax(2) + 7; tg = op & (top == 8); ln = op & (top == 9); ut = sh[:, :, 5] >= 32
            if not tg.any(): print(f"{tier} | {pn} | {s}: the tongue 0 px ({how})"); continue
            sat = (A.max(2) - A.min(2)) / np.maximum(A.max(2), 1)
            print(f"{tier} | {pn} | {s} ({how}): the tongue {int(tg.sum())} px of the opening's {int(op.sum())}; lit middle colour {tuple(int(v) for v in np.median(A[tg], 0))}; middle luma {np.median(L[tg]):.1f}; sat middle {np.median(sat[tg]):.2f}; px with sat under 0.25: {int((tg & (sat < 0.25)).sum())} ({(tg & (sat < 0.25)).sum() / tg.sum():.4f}); px over luma 140: {int((tg & (L > 140)).sum())}; "
                  + (f"over the upper teeth's middle luma ({np.median(L[ut]):.1f}, {int(ut.sum())} px): {np.median(L[tg]) / np.median(L[ut]):.3f}; " if ut.any() else "") + (f"the lining's middle luma {np.median(L[ln]):.1f}" if ln.any() else "the lining 0 px"))
