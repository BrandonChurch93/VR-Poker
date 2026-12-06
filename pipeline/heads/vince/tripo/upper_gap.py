"""upper_gap.py <vince-head.TIER.glb> <fit_head.py's laid_TIER.npz> <faces json> <face> <a page's dump json of the head from the seat> [out.png]

What stands between the upper lip's rim and the upper row in a face, from the seat (lead's B1568 (4): "the upper row hangs
under a dark gap with no gums"). A reading tool: it moves nothing and writes only the picture it is asked for.

The head is posed with the face's weights, held as the page held it (the dump's matrixWorld of the head and of the
toothpick: the game's turn of the head), and drawn with no light from the seat (0, 1.2, 0.9) aimed at the mouth with a
field of view of 5.2 degrees in 960 px (mouth_parts.py's own camera for a dump). Every px is named by the triangle drawn
there: the upper lip's showing skin, the fold behind a lip (skin that fit_head.py laid as fold), other skin, upper teeth,
lower teeth, tongue, gums, the hollow, the toothpick.
In every px column that holds upper teeth: from the row's topmost px upward to the first px of showing skin, the px
between are THE BAND, counted by kind. Printed as one line of json:
  - the columns with upper teeth, those with a band, the band's height (middle one and tallest) in px and as a share of
    the row's own showing height in the same column, and the band's px by kind;
  - the same for each third of the row's width in the picture (picture's left, middle, right; picture-right is his left);
  - how far before the row's front the lip's rim stands on the head, where the band is tallest (upper_rim.py's read at
    the column of the head that px shows).
Then the lower row: its px, its columns, its height in its middle, against the opening's tallest column and its columns.
No light stands in this read: what is dark in the game's picture and what is not, it cannot say. It says which part of
the head each px of the band is.
"""
import json, sys
import numpy as np
sys.dont_write_bytecode = True
sys.path.insert(0, __import__("os").path.dirname(__import__("os").path.abspath(__file__)))
import mouth_read as mr, fold_px as fp, mouth_parts as mp

glb, laid, faces, face, dump = sys.argv[1:6]; png = sys.argv[6] if len(sys.argv) > 6 else None
out, pm, tb, allP, allT = mp.read(glb, faces, face, None, None, dump)
h, k = fp.kinds(glb, laid); n = len(h["P"])
# a px's kind: 1 upper lip showing, 2 lower lip showing, 3 other skin, 4 upper fold, 5 lower fold (fold_px.py's), then the parts
tri = np.maximum(tb, 0); v = allT[tri]; isHead = (v < n).all(2); kv = np.where(v < n, k[np.minimum(v, n - 1)], 0)
fold = isHead & (pm == 0) & ((kv == 4) | (kv == 5)).any(2); lip = isHead & (pm == 0) & ~fold
KIND = {"fold": fold & (tb >= 0), "gums": pm == 4, "hollow": pm == 5, "tongue": pm == 3, "lowerTeeth": pm == 2, "toothpick": pm == 9, "nothing": tb < 0}
up = pm == 1; show = lip & (tb >= 0)
cols = np.where(up.any(0))[0]; rows = []
for x in cols:
    ys = np.where(up[:, x])[0]; top = ys.min(); y = top - 1; cnt = {}
    while y >= 0 and not show[y, x] and not up[y, x]:
        for nm, m in KIND.items():
            if m[y, x]:
                cnt[nm] = cnt.get(nm, 0) + 1
        y -= 1
    band = top - 1 - y; rows.append({"x": int(x), "band": int(band), "rowsHeight": int(len(ys)), "kinds": cnt, "topTri": int(tb[top, x])})


def summ(R):
    b = np.array([r["band"] for r in R]); hh = np.array([r["rowsHeight"] for r in R]); kinds = {}
    for r in R:
        for nm, c in r["kinds"].items():
            kinds[nm] = kinds.get(nm, 0) + c
    has = b > 0
    return {"pxColumnsWithUpperTeeth": int(len(R)), "columnsWithABand": int(has.sum()), "bandsPx": int(b.sum()), "bandsMiddleHeightPx": float(np.median(b[has])) if has.any() else 0.0,
            "bandsTallestPx": int(b.max()) if len(b) else 0, "rowsMiddleShowingHeightPx": float(np.median(hh)) if len(hh) else 0.0,
            "bandOverTheRowsHeight": round(float(b.sum() / max(1, hh.sum())), 3), "bandsPxByKind": kinds}


res = {"face": face, "camera": out["camera"], "pxOfThePicture": out["pxOfThePicture"], "whole": summ(rows)}
if rows:
    x0, x1 = rows[0]["x"], rows[-1]["x"]; t = (x1 - x0 + 1) / 3.0
    for nm, a, b in (("picturesLeftThird", x0, x0 + t), ("middleThird", x0 + t, x0 + 2 * t), ("picturesRightThirdHisLeft", x0 + 2 * t, x1 + 1)):
        res[nm] = summ([r for r in rows if a <= r["x"] < b])
    w = max(rows, key=lambda r: r["band"]); P = mr.posed(mr.load(glb), json.load(open(faces))[face]["shapes"]) * 1e3
    xm = float(P[allT[w["topTri"]][allT[w["topTri"]] < n], 0].mean()) if (allT[w["topTri"]] < n).any() else None
    res["whereTheBandIsTallest"] = {"pxColumn": w["x"], "bandPx": w["band"], "kinds": w["kinds"], "acrossTheHeadMm": round(xm, 1) if xm is not None else None}
# the lower row in the opening (lead's B1633 (4): "one white tooth-like piece standing alone ... and no other lower teeth"):
# its px, the columns it stands in, its height there, against the opening (upper teeth, gums, hollow, tongue, lower teeth)
opn = up | KIND["gums"] | KIND["hollow"] | KIND["tongue"] | KIND["lowerTeeth"]; oc = opn.sum(0); lt = KIND["lowerTeeth"].sum(0); lc = np.where(lt > 0)[0]
res["lowerRow"] = {"px": int(lt.sum()), "pxColumns": int(len(lc)), "openingsTallestPx": int(oc.max()), "openingsPxColumns": int((oc > 0).sum()),
                   "openingCutAtThePicturesEdge": bool(oc[0] > 0 or oc[-1] > 0)}
if len(lc):
    res["lowerRow"].update({"fromPxColumn": int(lc.min()), "toPxColumn": int(lc.max()), "middleHeightPx": float(np.median(lt[lc])), "tallestPx": int(lt.max()),
                            "middleHeightOverTheOpeningsTallest": round(float(np.median(lt[lc])) / max(1, int(oc.max())), 3),
                            "columnsOverTheOpenings": round(len(lc) / max(1, int((oc > 0).sum())), 3),
                            "columnsWithoutTeethBetweenItsEnds": int((lt[lc.min():lc.max() + 1] == 0).sum())})
print(json.dumps(res))
if png:
    from PIL import Image
    img = np.zeros(pm.shape + (3,), np.uint8); img[show] = (215, 150, 130); img[up] = (240, 240, 200)
    for nm, c in (("fold", (255, 0, 0)), ("gums", (0, 200, 0)), ("hollow", (60, 0, 90)), ("tongue", (255, 0, 255)), ("lowerTeeth", (120, 200, 255)), ("toothpick", (255, 170, 0))):
        img[KIND[nm]] = c
    Image.fromarray(img).save(png)
