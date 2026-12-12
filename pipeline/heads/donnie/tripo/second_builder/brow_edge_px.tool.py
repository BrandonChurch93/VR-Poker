# B7232 (2) (Donnie's head's second builder, Dec 12, 2026). A RULE OF MINE, by file, no start, no browser; not the
# first builder's mm against Brandon's copy. In two 1920x1080 stills of the same moment at the seat's own view (rough,
# film), for every column x of a band about one brow: going DOWN from y0, the brow's UPPER edge is the first row where
# Lum (0.2126 R + 0.7152 G + 0.0722 B of the png's 8-bit values) is under 70 after at least 3 rows of 100 or more (skin)
# were met; its LOWER edge is the first row after that where Lum is 100 or more and stays so for 3 rows. Printed for each
# band: the columns where both stills hold both edges, and the px by which the film's edge row stands under (+) or over
# (-) the rough's, for the upper edge, the lower edge and both pooled: mean, mean of size, of size over 1, 2, 4, greatest.
# Then all bands pooled (the numbers my forecast R3 and R4 are read on). It judges nothing and writes nothing but <out>.
#   python3 -B brow_edge_px.tool.py <rough.png> <film.png> <out.json> x0,x1,y0,y1 [x0,x1,y0,y1 ...]
import sys, json, hashlib
from PIL import Image
import numpy as np
def lum(p):
    a = np.asarray(Image.open(p).convert("RGB")).astype(float)
    return 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
sha = lambda p: hashlib.sha256(open(p, "rb").read()).hexdigest()[:8]
def edges(L, x0, x1, y0, y1):
    out = {}
    for x in range(x0, x1 + 1):
        col = L[y0:y1 + 1, x]; skin = 0; top = None
        for i in range(len(col) - 3):
            if top is None:
                if col[i] >= 100: skin += 1
                elif col[i] < 70 and skin >= 3: top = i
            elif (col[i:i + 3] >= 100).all():
                out[x] = (y0 + top, y0 + i); break
    return out
def stat(d):
    d = np.array(d) if len(d) else np.array([0]); a = np.abs(d)
    return {"n": int(len(d)), "mean": round(float(d.mean()), 2), "meanOfSize": round(float(a.mean()), 2), "sizeOver1": int((a > 1).sum()), "sizeOver2": int((a > 2).sum()),
            "sizeOver4": int((a > 4).sum()), "over4In100": round(float((a > 4).mean() * 100), 1), "greatest": int(d[a.argmax()]), "same": int((d == 0).sum())}
LR, LF = lum(sys.argv[1]), lum(sys.argv[2]); bands = []; allU, allL = [], []
for b in sys.argv[4:]:
    x0, x1, y0, y1 = [int(v) for v in b.split(",")]; R, F = edges(LR, x0, x1, y0, y1), edges(LF, x0, x1, y0, y1); both = sorted(set(R) & set(F))
    up = [F[x][0] - R[x][0] for x in both]; lo = [F[x][1] - R[x][1] for x in both]; allU += up; allL += lo
    bands.append({"band": [x0, x1, y0, y1], "columns": x1 - x0 + 1, "roughColumnsWithBothEdges": len(R), "filmColumnsWithBothEdges": len(F), "columnsWithBoth": len(both),
                  "columnsFrom": [both[0], both[-1]] if both else None, "rowsOfTheRough": [min(R[x][0] for x in both), max(R[x][1] for x in both)] if both else None,
                  "meanRowsThick": {"rough": round(float(np.mean([R[x][1] - R[x][0] for x in both])), 2), "film": round(float(np.mean([F[x][1] - F[x][0] for x in both])), 2)} if both else None,
                  "filmLessRoughPx": {"upperEdge": stat(up), "lowerEdge": stat(lo), "bothEdges": stat(up + lo)}})
out = {"tool": "brow_edge_px.tool.py", "rough": {"still": sys.argv[1].split("/")[-1], "sha256": sha(sys.argv[1])}, "film": {"still": sys.argv[2].split("/")[-1], "sha256": sha(sys.argv[2])},
       "bands": bands, "allBandsPooled": {"upperEdge": stat(allU), "lowerEdge": stat(allL), "bothEdges": stat(allU + allL)}}
open(sys.argv[3], "w").write(json.dumps(out, indent=1) + "\n")
print(json.dumps(out))
