# B7308 5, 7 (items 281, 283, 286): the reads on the three stills at rest of ONE start: A as it stands, B the
# felt's strength at 0 at run time, C the scratch head (cheeks' texels). Deep red and the mean colour by
# face_extents_px.tool.py (the same tool and bound as item 276); px differing by this file: a px differs where
# any of R, G, B differs; "by 8 or more" where the greatest of the three differences is 8 levels or more.
# usage: python3 b7308_reads.driver.py <folder of the stills> <out.json>
import json, subprocess, sys, os
from PIL import Image
import numpy as np
d, out = sys.argv[1], sys.argv[2]
T = os.path.join(os.path.dirname(os.path.abspath(__file__)), "face_extents_px.tool.py")
f = {r: os.path.join(d, "rest.%s.film.night.later.s3.t190.png" % r) for r in "ABC"}
def tool(p, kind, box, thr):
    return json.loads(subprocess.run([sys.executable, T, p, kind, box, thr], capture_output=True, text=True, check=True).stdout)
BOX1, BOX2, PLACE, HEAD = "940,1040,520,590", "900,1090,470,650", "989,1040,533,590", (880, 1110, 400, 700)
rep = {"boxes": {"first": BOX1, "wider": BOX2, "patchPlace": PLACE, "head": HEAD}, "runs": {}, "differing": {}}
im = {r: np.asarray(Image.open(f[r]).convert("RGB")).astype(np.int16) for r in "ABC"}
for r in "ABC":
    a = tool(f[r], "deep", BOX1, "100.0"); b = tool(f[r], "deep", BOX2, "100.0"); m = tool(f[r], "mean", PLACE, "0")
    c0, c1, r0, r1 = HEAD
    hm = im[r][r0:r1 + 1, c0:c1 + 1].reshape(-1, 3).mean(0)
    rep["runs"][r] = {"deepRedFirstBox": a["count"], "deepRedWiderBox": b["count"], "widerBoxAbout": b.get("boxAbout"), "meanAtThePatchPlace": m["meanRGB"], "meanOfTheHeadBox": [round(float(v), 1) for v in hm]}
c0, c1, r0, r1 = HEAD
for r in "BC":
    df = np.abs(im[r] - im["A"]).max(2)
    inside = np.zeros(df.shape, bool); inside[r0:r1 + 1, c0:c1 + 1] = True
    ys, xs = np.nonzero(df >= 8)
    rep["differing"][r + " against A"] = {"whole": int((df > 0).sum()), "outsideTheHeadBox": int(((df > 0) & ~inside).sum()), "by8OrMoreWhole": int((df >= 8).sum()), "by8OrMoreOutside": int(((df >= 8) & ~inside).sum()), "greatest": int(df.max()), "greatestOutside": int(df[~inside].max()), "by8OrMoreBoxAbout": [int(xs.min()), int(xs.max()), int(ys.min()), int(ys.max())] if len(xs) else None,
        "meanChangeAtThePatchPlace": [round(float(v), 1) for v in (im[r][533:591, 989:1041].reshape(-1, 3).mean(0) - im["A"][533:591, 989:1041].reshape(-1, 3).mean(0))]}
json.dump(rep, open(out, "w"), indent=1)
print(json.dumps(rep))
