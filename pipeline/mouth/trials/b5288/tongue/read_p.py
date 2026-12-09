#!/usr/bin/env python3
# read_p.py: PROBE_t.md's reads (p0) to (p3), on the probe's three film stills at the widest speech and B5266's still of the same file.
import numpy as np
from PIL import Image
LIT = "/dev/shm/mi/lit"; W = np.array([0.2126, 0.7152, 0.0722])
a = np.load(f"{LIT}/shares_cull/wide.film.fitted.npz"); x0, y0, x1, y1 = [int(v) for v in a["box"]]; sh = a["share"]
def still(d): return np.asarray(Image.open(f"{LIT}/{d}/vince_film_cam_aaWidest.png").convert("RGB")).astype(float)
full = {k: still(d) for k, d in (("was", "fitted"), ("twin", "pt_twin"), ("Pk", "pt_Pk"), ("Ps", "pt_Ps"))}; S = {k: v[y0:y1 + 1, x0:x1 + 1] for k, v in full.items()}
op = sh[:, :, 7] + sh[:, :, 8] + sh[:, :, 9] >= 32; tg = op & (sh[:, :, 7:10].argmax(2) + 7 == 8)
def sat(A): return (A.max(2) - A.min(2)) / np.maximum(A.max(2), 1)
d0 = np.abs(S["twin"] - S["was"]).max(2); dw = np.abs(full["twin"] - full["was"]).max(2)
print(f"(p0) the twin against B5266's still of the same file: px in the box that differ by more than 1 level a channel: {int((d0 > 1).sum())} of {d0.size} (greatest {d0.max():.0f}); in the whole still {int((dw > 1).sum())} of {dw.size} (greatest {dw.max():.0f})")
T = S["twin"]; pale = tg & (sat(T) < 0.25); rest = tg & ~pale
print(f"the twin: the tongue {int(tg.sum())} px; under 0.25: {int(pale.sum())}; the block x {x0 + np.where(pale)[1].min()}..{x0 + np.where(pale)[1].max()}, y {y0 + np.where(pale)[0].min()}..{y0 + np.where(pale)[0].max()}")
def lin(v): v = np.asarray(v, float) / 255; return np.where(v <= 0.04045, v / 12.92, ((v + 0.055) / 1.055) ** 2.4)
for nm, q in (("the block (the twin's px under 0.25)", pale), ("the tongue's other px", rest)):
    print(f"{nm}: {int(q.sum())} px")
    for k in ("twin", "Pk", "Ps"):
        A = S[k]; c = np.median(A[q], 0); s_ = sat(A)
        print(f"   {k:4s}: lit middle colour {tuple(int(v) for v in c)}; least and greatest of a channel {int(A[q].min())}, {int(A[q].max())}; middle luma {np.median((A @ W)[q]):.1f}; the number's middle {np.median(s_[q]):.2f}; px under 0.25: {int((q & (s_ < 0.25)).sum())}")
    r = np.median(S["Ps"][q], 0) / np.maximum(np.median(T[q], 0), 1); rl = np.median(lin(S["Ps"][q]), 0) / np.maximum(np.median(lin(T[q]), 0), 1e-9)
    kl = np.median(lin(S["Pk"][q]), 0); tl = np.median(lin(T[q]), 0); pl = np.median(lin(S["Ps"][q]), 0)
    print(f"   (p2) Ps over the twin, a channel: in levels {r.round(3).tolist()}; in linear light {rl.round(3).tolist()} (the stored colour was times 0.714)")
    print(f"   in linear light, middle: twin {tl.round(4).tolist()}, Ps {pl.round(4).tolist()}, Pk {kl.round(4).tolist()}; (twin - Pk) {(tl - kl).round(4).tolist()}; (Ps - Pk) over (twin - Pk) {((pl - kl) / np.maximum(tl - kl, 1e-9)).round(3).tolist()}")
out = ~tg
for k in ("Pk", "Ps"):
    d = np.abs(S[k] - T).max(2); print(f"(p3) px of the box outside the tongue that change by more than 1 level between the twin and {k}: {int((out & (d > 1)).sum())} of {int(out.sum())} (greatest {d[out].max():.0f}); in the whole still outside the box {int((np.abs(full[k] - full['twin']).max(2) > 1).sum() - (d > 1).sum())}")
for y in range(tg.shape[0]):
    if tg[y].any(): print(f"   y {y0 + y}: twin {tuple(int(v) for v in np.median(T[y][tg[y]], 0))}; Pk {tuple(int(v) for v in np.median(S['Pk'][y][tg[y]], 0))}; Ps {tuple(int(v) for v in np.median(S['Ps'][y][tg[y]], 0))}")
