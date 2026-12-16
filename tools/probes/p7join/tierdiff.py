# probe (B8562): two PNGs of the same frame at two tiers, decoded RGB, compared.
#   python3 tools/probes/p7join/tierdiff.py A.png B.png [side-by-side.jpg]
import sys, numpy as np
from PIL import Image
a = np.asarray(Image.open(sys.argv[1]).convert("RGB")).astype(np.int16); b = np.asarray(Image.open(sys.argv[2]).convert("RGB")).astype(np.int16)
print(f"sizes {a.shape[1]}x{a.shape[0]} and {b.shape[1]}x{b.shape[0]}")
if a.shape != b.shape: sys.exit("the sizes differ")
d = np.abs(a - b); px = d.max(axis=2)
mse = float((d.astype(np.float64) ** 2).mean())
print(f"pixels that differ: {(px > 0).sum()} of {px.size} ({100*(px>0).mean():.1f}%); by more than 8: {(px > 8).sum()} ({100*(px>8).mean():.1f}%); by more than 24: {(px > 24).sum()} ({100*(px>24).mean():.1f}%)")
print(f"mean difference {d.mean():.3f} of 255, largest {d.max()}, PSNR {10*np.log10(255**2/mse) if mse else float('inf'):.2f} dB")
print(f"mean brightness: {a.mean():.2f} against {b.mean():.2f}")
if len(sys.argv) > 3:
    w, h = a.shape[1] // 2, a.shape[0] // 2
    sheet = Image.new("RGB", (w * 2, h))
    sheet.paste(Image.open(sys.argv[1]).convert("RGB").resize((w, h), Image.LANCZOS), (0, 0)); sheet.paste(Image.open(sys.argv[2]).convert("RGB").resize((w, h), Image.LANCZOS), (w, 0))
    sheet.save(sys.argv[3], quality=88)
