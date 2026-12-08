"""boxes.py: the lead's B1022 (4)(a) bar read off two front stills (2 px a mm, eye row 440, middle column 420): the mean
and the spread of L (CIE L*, from the picture's sRGB bytes) inside a forehead box and each cheek's box.
    python3 boxes.py film/front.png rough/front.png [--draw out.png]"""
import sys, json, numpy as np
from PIL import Image, ImageDraw
BOX = dict(forehead=(-25, 25, 42, 58), cheekHisRight=(-66, -40, -50, -26), cheekHisLeft=(40, 66, -50, -26))   # mm: x from, to; up from, to (from the eye row)
def L(p):
    a = np.asarray(Image.open(p).convert('RGB'), float) / 255; lin = np.where(a <= 0.04045, a / 12.92, ((a + 0.055) / 1.055) ** 2.4)
    Y = lin @ np.array([0.2126, 0.7152, 0.0722]); return np.where(Y > 0.008856, 116 * np.cbrt(Y) - 16, 903.3 * Y)
def px(b): return int(420 + 2 * b[0]), int(420 + 2 * b[1]), int(440 - 2 * b[3]), int(440 - 2 * b[2])
out = {}
for p in sys.argv[1:3]:
    l = L(p); out[p] = {k: dict(meanL=round(float(l[px(b)[2]:px(b)[3], px(b)[0]:px(b)[1]].mean()), 2), spreadL=round(float(l[px(b)[2]:px(b)[3], px(b)[0]:px(b)[1]].std()), 3)) for k, b in BOX.items()}
a, b = [out[p] for p in sys.argv[1:3]]
out['secondOverFirst'] = {k: dict(meanL=round(b[k]['meanL'] / a[k]['meanL'], 3), spreadL=round(b[k]['spreadL'] / a[k]['spreadL'], 2)) for k in BOX}
out['boxesMm'] = BOX; out['boxesPx'] = {k: px(b) for k, b in BOX.items()}
print(json.dumps(out))
if '--draw' in sys.argv:
    ims = []
    for p in sys.argv[1:3]:
        im = Image.open(p).convert('RGB'); d = ImageDraw.Draw(im)
        for b in BOX.values(): x0, x1, y0, y1 = px(b); d.rectangle([x0, y0, x1, y1], outline=(0, 255, 0))
        ims.append(im.crop((160, 180, 680, 760)))
    o = Image.new('RGB', (1040, 580)); o.paste(ims[0], (0, 0)); o.paste(ims[1], (520, 0)); o.save(sys.argv[sys.argv.index('--draw') + 1])
