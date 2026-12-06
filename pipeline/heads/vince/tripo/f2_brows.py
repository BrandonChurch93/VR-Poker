"""The brows' heights in the four faces of a COPY of F2 (pipeline/heads/vince/tripo; it reads the copy, never the approved file).

  python3 f2_brows.py </tmp/copy of F2.png>

In each face's cell: the two discs are the two dark round blobs under the brows, the brows the two wide dark blobs
over them (largest channel under 95 of 255). Each brow's middle height over the line through the two discs' middles,
column by column, in the distance between the discs: whole, and the inner, middle and outer thirds of its columns;
then each face's change from the rest. A face in which two discs are not found is said so and left out.
"""
import json, sys
import numpy as np
from PIL import Image
from scipy import ndimage

CELLS = {"rest": (360, 240, 860, 480), "laugh": (1560, 240, 2060, 480), "scowl": (360, 1136, 860, 1376), "sideEye": (1560, 1136, 2060, 1376)}

if __name__ == "__main__":
    assert "references/approved" not in sys.argv[1], "a copy in /tmp, never the approved file"
    im = np.asarray(Image.open(sys.argv[1]).convert("RGB")).astype(float); out = {}
    for name, (x0, y0, x1, y1) in CELLS.items():
        A = im[y0:y1, x0:x1]; dark = A.max(2) < 95; lab, n = ndimage.label(dark); sz = ndimage.sum(dark, lab, range(1, n + 1)); comps = []
        for i in np.argsort(-sz)[:10]:
            ys, xs = np.where(lab == i + 1); comps.append((int(sz[i]), xs + x0, ys + y0))
        brows = [c for c in comps if 1200 < c[0] < 3600 and c[1].min() > x0 + 2 and c[1].max() < x1 - 3 and (c[1].max() - c[1].min()) > 80][:2]
        brows.sort(key=lambda c: c[1].mean())
        discs = [c for c in comps if 200 < c[0] < 800 and (c[1].max() - c[1].min()) < 60 and c[2].mean() > max(b[2].max() for b in brows)] if len(brows) == 2 else []
        discs.sort(key=lambda c: c[1].mean())
        if len(brows) != 2 or len(discs) < 2:
            out[name] = "two brows and two discs not found by this rule"; continue
        Pd = np.array([(c[1].mean(), c[2].mean()) for c in discs[:2]]); iod = float(np.linalg.norm(Pd[1] - Pd[0])); row = {"discsPx": Pd.round(1).tolist(), "discsDistancePx": round(iod, 1)}
        for k, b in enumerate(brows):
            xs, ys = b[1], b[2]; cols = np.unique(xs); n3 = len(cols) // 3
            mid = np.array([(Pd[0, 1] + (c - Pd[0, 0]) / (Pd[1, 0] - Pd[0, 0]) * (Pd[1, 1] - Pd[0, 1])) - ys[xs == c].mean() for c in cols]) / iod
            inner = slice(-n3, None) if k == 0 else slice(0, n3); outer = slice(0, n3) if k == 0 else slice(-n3, None)
            row[("hisRight", "hisLeft")[k]] = {"whole": round(float(mid.mean()), 4), "inner": round(float(mid[inner].mean()), 4), "middle": round(float(mid[n3:-n3].mean()), 4), "outer": round(float(mid[outer].mean()), 4)}
        out[name] = row
    for name, row in out.items():
        if name != "rest" and isinstance(row, dict) and isinstance(out.get("rest"), dict):
            row["changeFromRest"] = {s: {k: round(row[s][k] - out["rest"][s][k], 4) for k in row[s]} for s in ("hisRight", "hisLeft")}
    print(json.dumps(out, indent=1))
