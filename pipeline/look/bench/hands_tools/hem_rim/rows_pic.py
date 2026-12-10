import numpy as np, sys
from PIL import Image
def lin(c): c = c / 255.0; return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
def srgb(l): return 255 * np.where(l <= 0.0031308, l * 12.92, 1.055 * l ** (1 / 2.4) - 0.055)
for tier, pic, x0, x1, H, vlo, vhi in (("rough", "c/null/rough_sheet_colour.png", 736, 1248, 768, 0.835, 0.885), ("film", "cf/null/denim_color.png", 0, 1024, 1024, 0.790, 0.850)):
    im = np.asarray(Image.open(pic).convert("RGB")).astype(float)
    lum = 0.2126 * im[..., 0] + 0.7152 * im[..., 1] + 0.0722 * im[..., 2]; L = 0.2126 * lin(im[..., 0]) + 0.7152 * lin(im[..., 1]) + 0.0722 * lin(im[..., 2])
    for way in ("down", "up"):
        ys = range(int((1 - vhi) * H), int((1 - vlo) * H) + 1) if way == "down" else range(int(vlo * H), int(vhi * H) + 1)
        print(tier, "v", way, "rows", ys[0], "to", ys[-1], "| median: " + " ".join("%.0f" % np.median(lum[y, x0:x1]) for y in ys))
        print("      linear mean: " + " ".join("%.0f" % float(srgb(np.array(L[y, x0:x1].mean()))) for y in ys))
print()
for tier, pic, x0, x1, lip, body in (("rough", "c/null/rough_sheet_colour.png", 736, 1248, (652, 662), (666, 676)), ("film", "cf/null/denim_color.png", 0, 1024, (824, 844), (852, 870))):
    im = np.asarray(Image.open(pic).convert("RGB")).astype(float)
    lum = 0.2126 * im[..., 0] + 0.7152 * im[..., 1] + 0.0722 * im[..., 2]; L = 0.2126 * lin(im[..., 0]) + 0.7152 * lin(im[..., 1]) + 0.0722 * lin(im[..., 2])
    med = [np.median(lum[y, x0:x1]) for y in range(lip[0], lip[1] + 1)]; lm = [float(srgb(np.array(L[y, x0:x1].mean()))) for y in range(lip[0], lip[1] + 1)]
    bm = np.median(lum[body[0]:body[1] + 1, x0:x1]); bl = float(srgb(np.array(L[body[0]:body[1] + 1, x0:x1].mean())))
    n = sum(1 for m in med if m >= (max(med) + bm) / 2)
    print("%s picture: the lip's greatest row median %.1f at row %d; the body's median (rows %d to %d) %.1f; lip over body %.3f; rows of the lip at half its rise or more: %d" % (tier, max(med), lip[0] + int(np.argmax(med)), body[0], body[1], bm, max(med) / bm, n))
    print("   in linear light, brought back: the lip's greatest row mean %.1f; the body's mean %.1f; lip over body %.3f" % (max(lm), bl, max(lm) / bl))
