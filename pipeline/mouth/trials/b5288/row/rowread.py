#!/usr/bin/env python3
# rowread.py: B5522 (2), the ONE read of our stills by the tongue's row (both/ROW_B5499.md, its last section, written and pushed at 68855a6d before this read).
# The lay by part is bar4s.py's own (its lines up to its first print are run here as they stand, with the widest speech laid: viseme_aa 1, jawOpen 0.749),
# drawn at the close view (13.3 degrees) with 16 cells a px. Lit stills at natural size, nothing scaled. Nothing is built or changed.
import sys, numpy as np
from PIL import Image
SRC = open("/dev/shm/mi/bar4/bar4s.py").read(); HEAD = SRC[:SRC.index('print(f"==== {label}')]
W = np.array([0.2126, 0.7152, 0.0722]); V = "/dev/shm/mi/v79"; P = "/dev/shm/mi/vh2"; N = "/dev/shm/mi/lit/shares_cull"; L = "/dev/shm/mi/lit"
RG = (2.046, 1.637, 2.455); NUM = (0.578, 0.462, 0.694); met = {}
for label, tier, glb, still, role in (("film, the made file 30fd4eeb (the row's)", "film", "/dev/shm/mi/vt94/made/vince-head.film.glb", f"{L}/vt94c_made/vince_film_cam_aaWidest.png", "row"),
                                      ("film, the twin e681627e (beside, not the row's)", "film", f"{V}/VT90Rp/vince-head.film.glb", f"{L}/vt94c_twin/vince_film_cam_aaWidest.png", "beside"),
                                      ("rough, the carried file ad91a0d7 (the row's)", "rough", f"{V}/VT90Rp/vince-head.rough.glb", f"{L}/vt94c_rough/vince_rough_cam_aaWidest.png", "row")):
    ns = {}; sys.argv = ["bar4s.py", label, glb, f"{P}/page_weights.rest.{tier}.placed.json", f"{N}/wide.{tier}.fitted.npz"]; exec(HEAD, ns)
    S = 4; box = (300, 330, 980, 719); K, tid, zf, zs, zb = ns["draw"](13.3, S, box); x0, y0 = box[0], box[1]
    sh = np.stack([(K == k).reshape(K.shape[0] // S, S, K.shape[1] // S, S).sum((1, 3)) for k in range(8)], 2)       # 0 showing skin, 1 skin behind the lips, 2 upper, 3 lower, 4 gums, 5 tongue, 6 lining, 7 other
    tg = (sh[:, :, 4] + sh[:, :, 5] + sh[:, :, 6] >= 8) & (sh[:, :, 4:7].argmax(2) == 1); ut = sh[:, :, 2] >= 8; sk = sh[:, :, 0] >= 16
    F = np.asarray(Image.open(still).convert("RGB")).astype(float)[box[1]:box[3] + 1, box[0]:box[2] + 1]; lum = F @ W; rg = F[..., 0] / np.maximum(F[..., 1], 1); num = (F.max(2) - F.min(2)) / np.maximum(F.max(2), 1)
    ys, xs = np.nonzero(tg)
    print(f"==== {label}: still {still.split('/')[-2]}/{still.split('/')[-1]}")
    print(f"   the mask on the still (a check, not a bar): upper teeth by part {int(ut.sum())} px, middle luma {np.median(lum[ut]):.1f}; whole-skin px {int(sk.sum())}, middle luma {np.median(lum[sk]):.1f}; the tongue by part {int(tg.sum())} px, still px x {x0 + xs.min()}..{x0 + xs.max()}, y {y0 + ys.min()}..{y0 + ys.max()}")
    def line(nm, m):
        if not m.any(): print(f"   {nm}: 0 px"); return None
        c = np.median(F[m], 0); a, b = float(np.median(rg[m])), float(np.median(num[m]))
        print(f"   {nm}: {int(m.sum())} px ({m.sum() / tg.sum():.3f} of the tongue's); middle colour ({', '.join(str(int(v)) for v in c)}); luma middle {np.median(lum[m]):.1f}; R over G middle {a:.3f} (quarter points {np.percentile(rg[m], 25):.3f} and {np.percentile(rg[m], 75):.3f}); the number's middle {b:.3f} ({np.percentile(num[m], 25):.3f} and {np.percentile(num[m], 75):.3f}); px under 0.25: {int((m & (num < 0.25)).sum())}")
        return a, b
    l1 = line("LINE 1, the row's: the tongue's px that read R over G 1.55 to 2.60", tg & (rg >= 1.55) & (rg <= 2.60))
    l2 = line("LINE 2, beside: all the tongue's px by part", tg)
    l3 = line("LINE 3, beside, not a bar: line 1 with Lum 50 to 125 laid on top", tg & (rg >= 1.55) & (rg <= 2.60) & (lum >= 50) & (lum <= 125))
    print(f"   of the tongue's px: R over G under 1.55 on {int((tg & (rg < 1.55)).sum())}, over 2.60 on {int((tg & (rg > 2.60)).sum())}; Lum over 125 on {int((tg & (lum > 125)).sum())}, under 50 on {int((tg & (lum < 50)).sum())}")
    ok1 = l1 is not None and RG[1] <= l1[0] <= RG[2]; ok2 = l1 is not None and NUM[1] <= l1[1] <= NUM[2]
    print(f"   THE ROW on this file: R over G {'MET' if ok1 else 'NOT MET'} ({'no px' if l1 is None else f'{l1[0]:.3f}'} against {RG[1]} to {RG[2]}); the number {'MET' if ok2 else 'NOT MET'} ({'no px' if l1 is None else f'{l1[1]:.3f}'} against {NUM[1]} to {NUM[2]})")
    print(f"   THE CEILING by part, (u3)'s own bar: {'MET' if l2[1] <= 0.55 else 'NOT MET'} ({l2[1]:.4f} against 0.55)")
    if role == "row": met[tier] = (ok1 and ok2, l2[1] <= 0.55)
    if l3 is not None: print(f"   if line 3 were the row's: R over G {'MET' if RG[1] <= l3[0] <= RG[2] else 'NOT MET'}, the number {'MET' if NUM[1] <= l3[1] <= NUM[2] else 'NOT MET'}")
    np.save(f"/dev/shm/mi/row/tg.{tier}.{role}.npy", tg)
print(f"THE ROW (MET only if both numbers hold on both tiers, on the made film file and the carried rough file): {'MET' if met['film'][0] and met['rough'][0] else 'NOT MET'} (film {'MET' if met['film'][0] else 'NOT MET'}, rough {'MET' if met['rough'][0] else 'NOT MET'}). The ceiling 0.55 by part: film {'MET' if met['film'][1] else 'NOT MET'}, rough {'MET' if met['rough'][1] else 'NOT MET'}.")
