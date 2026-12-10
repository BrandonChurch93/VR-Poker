#!/usr/bin/env python3
# tintsum2.py (B5601 (5)(a)): the forecast by sum for the tongue's FILM row, line 1, on BOTH trees; no fit, no draw. Stills: the scratch film trial VT96f
# fa3640d3 at the widest speech, close (13.3 degrees), drawn for B5577 on the base tree b581e6db (lmB_f13) and on the light's tree 2b6474c1 (lmA_f13).
# The tongue by part: lm_read.py's own mask (bar4s.py's close lay of VT96f, 4 x 4 a px, the tongue the greatest of tongue, gums, lining with 8 of 16 or more).
# Sum 1 (tintsum.py's own): the LIT green of the tongue's px times a share. Sum 2: the STORED green times a share, by the page's own grade run backward and
# forward (src/core/sampler.ts: three.js's ACES fit at exposure 1, gain 1.13, 0.93, 0.93, lift 0, saturation 1, sRGB): the still's px back to linear light,
# the linear green of the tongue's px times the share, forward again. Sum 2 takes ALL of a tongue px's light as the stored colour times light (no shine,
# no blur of the lens, no neighbour's light): what part of a px is not so is UNKNOWN, so sum 2 is a forecast and not a read.
import sys, numpy as np
from PIL import Image
L = "/dev/shm/mi/lit"; box = (300, 330, 980, 719)
SRC = open("/dev/shm/mi/bar4/bar4s.py").read(); HEAD = SRC[:SRC.index('print(f"==== {label}')]; ns = {}
sys.argv = ["bar4s.py", "VT96f", "/dev/shm/mi/vt96/made/vince-head.film.glb", "/dev/shm/mi/vh2/page_weights.rest.film.placed.json", f"{L}/shares_cull/wide.film.fitted.npz"]; exec(HEAD, ns)
S = 4; K = ns["draw"](13.3, S, box)[0]; sh = np.stack([(K == k).reshape(K.shape[0] // S, S, K.shape[1] // S, S).sum((1, 3)) for k in range(8)], 2)
tg = (sh[:, :, 4] + sh[:, :, 5] + sh[:, :, 6] >= 8) & (sh[:, :, 4:7].argmax(2) == 1); np.save("/dev/shm/mi/b5601/tg.vt96f.npy", tg)
MI = np.array([[0.59719, 0.35458, 0.04823], [0.07600, 0.90834, 0.01566], [0.02840, 0.13383, 0.83777]]); MO = np.array([[1.60475, -0.53108, -0.07367], [-0.10208, 1.10813, -0.00605], [-0.00327, -0.07276, 1.07602]])
GAIN = np.array([1.13, 0.93, 0.93]); a_, c_, d_, e_, g_ = 0.0245786, 0.000090537, 0.983729, 0.4329510, 0.238081
def fit(v): return (v * (v + a_) - c_) / (v * (d_ * v + e_) + g_)
def unfit(y): A = 1 - d_ * y; B = a_ - e_ * y; C = -(c_ + g_ * y); return (-B + np.sqrt(np.maximum(B * B - 4 * A * C, 0))) / (2 * A)
def to_srgb(c): return np.where(c >= 0.0031308, 1.055 * np.power(np.maximum(c, 0), 1 / 2.4) - 0.055, c * 12.92)
def from_srgb(s): return np.where(s >= 0.04045, np.power((s + 0.055) / 1.055, 2.4), s / 12.92)
def back(P): c = from_srgb(P / 255.0) / GAIN; y = c @ np.linalg.inv(MO).T; return (unfit(np.clip(y, 0, 0.999)) @ np.linalg.inv(MI).T) * 0.6
def fwd(X): c = np.clip(fit((X / 0.6) @ MI.T) @ MO.T, 0, 1) * GAIN; return np.round(np.clip(to_srgb(np.clip(c, 0, 1)), 0, 1) * 255)
def read(F):
    rg = F[..., 0] / np.maximum(F[..., 1], 1); num = (F.max(2) - F.min(2)) / np.maximum(F.max(2), 1); m = tg & (rg >= 1.55) & (rg <= 2.60)
    return int(m.sum()), float(np.median(rg[m])), float(np.median(num[m])), float(np.median(num[tg])), int((tg & (rg < 1.55)).sum()), int((tg & (rg > 2.60)).sum())
FS = (1.0, 0.995, 0.99, 0.985, 0.98, 0.975, 0.97, 0.965, 0.96, 0.955, 0.95, 0.94, 0.93, 0.92, 0.91, 0.90, 0.88, 0.85, 0.80)
out = {}
for tree, lab in (("lmB_f13", "the base tree b581e6db"), ("lmA_f13", "the light's tree 2b6474c1")):
    F0 = np.asarray(Image.open(f"{L}/{tree}/vince_film_cam_aaWidest.png").convert("RGB")).astype(float)[box[1]:box[3] + 1, box[0]:box[2] + 1]
    X0 = back(F0); rt = np.abs(fwd(X0) - F0); print(f"==== {lab}: the tongue by part {int(tg.sum())} px; the grade backward then forward gives the still back within {rt[tg].max():.0f} of 255 on the tongue's px ({int((rt[tg].max(1) > 0).sum())} px off by 1 or more)")
    for kind in ("lit", "stored"):
        for f in FS:
            if kind == "lit": F = F0.copy(); F[..., 1] = np.round(F[..., 1] * f)
            else:
                X = X0.copy(); X[..., 1] = np.where(tg, X[..., 1] * f, X[..., 1]); F = np.where(tg[..., None], fwd(X), F0)
            n, r, nm, n2, lo, hi = read(F); ok = r >= 1.637 and 0.462 <= nm <= 0.694 and n2 <= 0.55; out[(tree, kind, f)] = ok
            print(f"{kind} green x {f:.3f}: line 1 {n} px, R over G middle {r:.4f} (floor 1.637), the number's middle {nm:.4f} (0.462 to 0.694); line 2 by part {n2:.4f} (ceiling 0.55); the tongue's px under 1.55: {lo}, over 2.60: {hi}; {'inside' if ok else 'NOT inside'}")
for kind in ("lit", "stored"):
    both = [f for f in FS if out[("lmB_f13", kind, f)] and out[("lmA_f13", kind, f)]]
    print(f"BOTH TREES, {kind} green: the shares that read 1.637 or more with the number inside its band on both trees: {both if both else 'none'}; nearest 1: {both[0] if both else 'none'}")
