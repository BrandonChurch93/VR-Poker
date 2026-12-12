# B7184 (3) (Donnie's head's second builder, Dec 12, 2026). A RULE OF MINE, by file, no start; not the first
# builder's mm against Brandon's copy. In two 1920x1080 stills of the same moment at the seat's own view (rough,
# film), for every column x of a band over his forehead, the hairline's row: going DOWN from y0, the first row
# where Lum (0.2126 R + 0.7152 G + 0.0722 B of the png's 8-bit values) is 110 or more and stays so for 6 rows,
# after at least 3 rows under 70 (hair) were met. Printed: columns where both stills hold such a row, and the
# px by which the film's row stands under (+) or over (-) the rough's: mean, of size over 1, 2, 4, greatest.
#   python3 -B hairline_edge_px.tool.py <rough.png> <film.png> <out.json> x0,x1,y0,y1
import sys, json, hashlib
from PIL import Image
import numpy as np
def lum(p):
    a = np.asarray(Image.open(p).convert("RGB")).astype(float)
    return 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
sha = lambda p: hashlib.sha256(open(p, "rb").read()).hexdigest()[:8]
x0, x1, y0, y1 = [int(v) for v in sys.argv[4].split(",")]
def edge(L):
    out = {}
    for x in range(x0, x1 + 1):
        col = L[y0:y1 + 1, x]
        dark = 0
        for i in range(len(col) - 6):
            if col[i] < 70:
                dark += 1
            elif dark >= 3 and (col[i:i + 6] >= 110).all():
                out[x] = y0 + i
                break
    return out
R, F = edge(lum(sys.argv[1])), edge(lum(sys.argv[2]))
both = sorted(set(R) & set(F))
d = np.array([F[x] - R[x] for x in both]) if both else np.array([0])
out = {"tool": "hairline_edge_px.tool.py", "rough": {"still": sys.argv[1].split("/")[-1], "sha256": sha(sys.argv[1]), "columnsWithARow": len(R)},
       "film": {"still": sys.argv[2].split("/")[-1], "sha256": sha(sys.argv[2]), "columnsWithARow": len(F)}, "band": [x0, x1, y0, y1],
       "columnsWithBoth": len(both), "columnsFrom": [both[0], both[-1]] if both else None, "rowsOfTheRough": [min(R[x] for x in both), max(R[x] for x in both)] if both else None,
       "filmLessRoughPx": {"mean": round(float(d.mean()), 2), "meanOfSize": round(float(np.abs(d).mean()), 2), "sizeOver1": int((np.abs(d) > 1).sum()), "sizeOver2": int((np.abs(d) > 2).sum()),
                           "sizeOver4": int((np.abs(d) > 4).sum()), "greatest": int(d[np.abs(d).argmax()]), "filmUnder": int((d > 0).sum()), "filmOver": int((d < 0).sum()), "same": int((d == 0).sum())}}
open(sys.argv[3], "w").write(json.dumps(out, indent=1) + "\n")
print(json.dumps(out))
