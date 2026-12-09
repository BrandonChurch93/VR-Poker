"""lift_sum.py: B5288 (3): a SUM on the lit stills, not a draw and not a build: what READ A3g would read on the rough fitted stills if the lining's lit colour
were times s in linear light (each px by the lining's share of it), beside the placed pair's same still. It foretells; it measures nothing of a trial.
It leaves out: hollowSides' cap (laid after hollowShade, it holds the corners' points down), any clipping in COLOR_0, and the lip loop's copies."""
import numpy as np
from PIL import Image
def lin(c): c = c / 255.0; return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
def enc(c): return np.where(c <= 0.0031308, c * 12.92, 1.055 * np.clip(c, 0, 1) ** (1 / 2.4) - 0.055) * 255.0
w = np.array([0.2126, 0.7152, 0.0722])
for k, f in (("laugh", "laugh"), ("wide", "aaWidest")):
    zp = np.load(f"shares_cull/{k}.rough.placed.npz"); x0, y0, x1, y1 = [int(v) for v in zp["box"]]; A = np.asarray(Image.open(f"placed/vince_rough_cam_{f}.png").convert("RGB")).astype(float)[y0:y1 + 1, x0:x1 + 1]
    sp = zp["share"]; op = sp[:, :, 7] + sp[:, :, 8] + sp[:, :, 9] >= 32; v = (A @ w)[op]
    print(f"{k} placed: {len(v)} px; under 35 {int((v < 35).sum())} ({(v < 35).mean():.4f}); under 70 {int((v < 70).sum())} ({(v < 70).mean():.4f}); middle {np.median(v):.1f}")
    z = np.load(f"shares_cull/{k}.rough.fitted.npz"); x0, y0, x1, y1 = [int(v) for v in z["box"]]; A = np.asarray(Image.open(f"fitted/vince_rough_cam_{f}.png").convert("RGB")).astype(float)[y0:y1 + 1, x0:x1 + 1]
    sh = z["share"]; op = sh[:, :, 7] + sh[:, :, 8] + sh[:, :, 9] >= 32; fr = (sh[:, :, 9] / 64.0)[:, :, None]
    for s in (1.0, 1.5, 2.0, 2.5, 3.0):
        B = enc(lin(A) * (1 + fr * (s - 1))); v = (B @ w)[op]; red = B[op & (sh[:, :, 9] >= 32)]
        print(f"{k} fitted, the lining times {s:.1f}: under 35 {int((v < 35).sum())} ({(v < 35).mean():.4f}); under 70 {int((v < 70).sum())} ({(v < 70).mean():.4f}); middle {np.median(v):.1f}; the lining px' middle colour ({', '.join(f'{c:.0f}' for c in np.median(red, 0))})")
