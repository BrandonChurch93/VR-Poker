import sys, json
sys.dont_write_bytecode = True
sys.path.insert(0, '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo')
import numpy as np
from PIL import Image
import far_band_row as F, whose_px as W
def tier(lit, paint):
    A = np.asarray(Image.open(lit).convert("RGB")).astype(float); P = np.asarray(Image.open(paint).convert("RGB")).astype(int)
    L = 0.2126 * A[..., 0] + 0.7152 * A[..., 1] + 0.0722 * A[..., 2]; k = W.classes(P); up = W.NAMES.index("upperTeeth"); heads = [W.NAMES.index(n) for n in F.HEADS]
    cols = np.nonzero((k == up).any(0))[0]; by = {}; own = []; read = 0
    for x in cols:
        ys = np.nonzero(k[:, x] == up)[0]; t0 = int(ys.min()); y = t0 - 1; run = []
        while y >= 0 and t0 - y <= F.K["upMostPx"] and not (k[y, x] == 0 and L[y, x] > F.K["seamLumOver"]):
            run.append(y); y -= 1
        if t0 - y > F.K["upMostPx"]: continue
        read += 1; h = [yy for yy in run if k[yy, x] in heads]
        for yy in run: nm = W.NAMES[k[yy, x]] if k[yy, x] >= 0 else "mixed"; by[nm] = by.get(nm, 0) + 1
        if h: own.append(len(h))
    return {"cols": int(len(cols)), "read": read, "own cols": len(own), "own px": int(sum(own)), "mean": round(float(np.mean(own)), 2) if own else 0, "most": max(own) if own else 0, "by": by}
for t in ("film", "rough"):
    print(t, json.dumps(tier(sys.argv[1] % ("lit", t), sys.argv[1] % ("paint", t))))
