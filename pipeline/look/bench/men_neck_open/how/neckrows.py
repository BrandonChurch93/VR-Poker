# numbers.py <tier> <seat|side> crop : per pose, px skin after and not before (and the reverse), columns, tallest column
import sys, json, numpy as np
from PIL import Image
tier, mode = sys.argv[1], sys.argv[2]; x0,y0,x1,y1 = [int(v) for v in sys.argv[3].split(',')]
P8 = "rest,laugh,lineE1_10_frame17,widestSpeech,you,sal,you+widestSpeech,sal+widestSpeech".split(',')
def skin(p):
    r,g,bl = p[...,0],p[...,1],p[...,2]
    return (r > 90) & (r - g > 25) & (g - bl > 5) & (r - bl > 45) & (r - bl < 170)
rows = []
for p in P8:
    a = np.asarray(Image.open(f"{tier}.before.{mode}/donnie-head.{tier}.trial-body.{p}.png").convert("RGB")).astype(int)[y0:y1, x0:x1]
    b = np.asarray(Image.open(f"{tier}.after.{mode}/donnie-head.{tier}.{p}.png").convert("RGB")).astype(int)[y0:y1, x0:x1]
    d = np.abs(a-b).max(axis=2) > 12
    more = d & skin(b) & ~skin(a); less = d & skin(a) & ~skin(b)
    h = more.sum(axis=0); cols = np.nonzero(h)[0]
    rows.append(dict(pose=p, pxDiffer=int(d.sum()), skinAfterNotBefore=int(more.sum()), skinBeforeNotAfter=int(less.sum()), columns=int(len(cols)), tallestColumnPx=int(h.max()) if len(cols) else 0))
    print(f"{tier} {mode} {p}: differ {int(d.sum())}; skin after and not before {int(more.sum())} px over {len(cols)} columns, tallest {int(h.max()) if len(cols) else 0} px; skin before and not after {int(less.sum())}")
json.dump(dict(tier=tier, view=mode, cropPx=[x0,y0,x1,y1], stillPx=[1280,720], rows=rows), open(f"out/numbers.{tier}.{mode}.json","w"), indent=1)
