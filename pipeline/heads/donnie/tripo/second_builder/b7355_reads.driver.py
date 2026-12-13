# B7355 (4), (5): the reads on the stills of ONE start of four runs at rest from the seat, each with one light
# at 0 at run time (T man-top-donnie, F man-fill-donnie, H fill, N lamp-bounce), beside still A (as it stands,
# of the start of B7308). Deep red (R - G >= 60, G < 100.0) by face_extents_px.tool.py, the same tool, boxes
# and bound as items 276 and 287; the mean colour of the first box and of the head box by this file.
# usage: python3 b7355_reads.driver.py <still A> <folder of the four stills> <out.json>
import json, subprocess, sys, os, glob
from PIL import Image
import numpy as np
fa, d, out = sys.argv[1], sys.argv[2], sys.argv[3]
T = os.path.join(os.path.dirname(os.path.abspath(__file__)), "face_extents_px.tool.py")
def tool(p, kind, box, thr):
    return json.loads(subprocess.run([sys.executable, T, p, kind, box, thr], capture_output=True, text=True, check=True).stdout)
BOX1, BOX2, HEAD = "940,1040,520,590", "900,1090,470,650", (880, 1110, 400, 700)
f = {"A": fa}
for r in "TFHN":
    g = sorted(glob.glob(os.path.join(d, "rest.%s.film.night.later.s3.t*.png" % r)))
    if len(g) == 1:
        f[r] = g[0]
rep = {"boxes": {"first": BOX1, "wider": BOX2, "head": HEAD}, "runs": {}, "notDrawn": [r for r in "TFHN" if r not in f]}
im = {r: np.asarray(Image.open(p).convert("RGB")).astype(np.int16) for r, p in f.items()}
c0, c1, r0, r1 = HEAD
b0, b1, b2, b3 = [int(v) for v in BOX1.split(",")]
for r, p in f.items():
    a = tool(p, "deep", BOX1, "100.0"); b = tool(p, "deep", BOX2, "100.0")
    e = {"file": os.path.basename(p), "deepRedFirstBox": a["count"], "deepRedWiderBox": b["count"],
         "meanOfTheFirstBox": [round(float(v), 1) for v in im[r][b2:b3 + 1, b0:b1 + 1].reshape(-1, 3).mean(0)],
         "meanOfTheHeadBox": [round(float(v), 1) for v in im[r][r0:r1 + 1, c0:c1 + 1].reshape(-1, 3).mean(0)]}
    if r != "A":
        df = np.abs(im[r] - im["A"]).max(2)
        inside = np.zeros(df.shape, bool); inside[r0:r1 + 1, c0:c1 + 1] = True
        e["differingFromA"] = {"whole": int((df > 0).sum()), "by8OrMoreWhole": int((df >= 8).sum()), "by8OrMoreOutsideTheHeadBox": int(((df >= 8) & ~inside).sum())}
    rep["runs"][r] = e
json.dump(rep, open(out, "w"), indent=1)
print(json.dumps(rep))
