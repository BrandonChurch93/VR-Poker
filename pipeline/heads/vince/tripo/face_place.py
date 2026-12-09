"""face_place.py <work of lip_crest_lit.sh> [<json list of boxes [x0, y0, x1, y1] laid on the first still>]

The face's own place on a still (lead's B3669 (1): the four boxes of lip_crest_lit.json and outline_px's cut are not
carried over to another game's still by a shift; each is cut again by the face's own place on the still it reads: the
mouth's corners and the upper row's ends found on that still).

Read on a tier's paint (<work>/paint/vince_<tier>_cam_laugh.png, whose_px.py's own cuts of the colours):
  the upper row's ends   the first and the last column of the largest joined patch of the upper teeth's px, and the
                         middle height of the patch's px in each of those two columns;
  the mouth's corners    the first and the last column of the opening, and the middle height of its px in each: the
                         opening is the px of the mouth's own parts and of the skin behind the lips (every part of
                         the paint but the skin before the line and the skin seen from behind) joined to that patch
                         by their sides. The stick is no part of the paint and so no part of the opening.

FIRST is the same four places, a tier, on the stills the boxes were last read on (the laugh's stills over the game's
b09bcdfe5 of the base pair s; read by this file from the work of a623004f and written here as numbers, so the cut needs
no second still; a tier is cut by its own first places). A box laid there is cut again on another still so:
  across   a column between the first still's corners keeps its share of the stretch it stands in (left corner to the
           row's left end, the row's left end to its right end, the row's right end to the right corner); a column
           outside the corners keeps its px from the nearer corner;
  up/down  a row keeps its px from the mean height of the four places.
On a tier's first still every box comes back as it was laid (asserted when run alone on that work).
Run alone it prints the places and the boxes cut again, per tier, as JSON. It draws nothing and changes no file.
"""
import json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import whose_px as W

FIRST = {"film": {"cornerLeft": [439, 444.5], "rowsLeftEnd": [453, 443.0], "rowsRightEnd": [724, 461.5], "cornerRight": [744, 458.0]}, "rough": {"cornerLeft": [452, 445.5], "rowsLeftEnd": [455, 446.0], "rowsRightEnd": [723, 470.5], "cornerRight": [738, 444.5]}}
OUT_OF_THE_OPENING = ("theHeadsSkinBeforeTheLine", "theHeadsSkinSeenFromBehind")
ORDER = ("cornerLeft", "rowsLeftEnd", "rowsRightEnd", "cornerRight")


def places(paint):
    """the four places on a paint: {name: [column, middle height]}; the paint is a path or an array"""
    P = np.asarray(Image.open(paint).convert("RGB")).astype(int) if isinstance(paint, str) else np.asarray(paint).astype(int); k = W.classes(P)
    up = k == W.NAMES.index("upperTeeth"); lab, n = ndimage.label(up); assert n, "no px of the upper row on this paint"
    R = lab == (int(np.argmax(ndimage.sum(up, lab, range(1, n + 1)))) + 1); ys, xs = np.nonzero(R)
    ins = (k >= 0) & ~np.isin(k, [W.NAMES.index(m) for m in OUT_OF_THE_OPENING]); lab, n = ndimage.label(ins); O = lab == lab[ys[0], xs[0]]; oy, ox = np.nonzero(O)
    mid = lambda yy, xx, c: [int(c), round(float(yy[xx == c].mean()), 1)]
    return {"cornerLeft": mid(oy, ox, ox.min()), "rowsLeftEnd": mid(ys, xs, xs.min()), "rowsRightEnd": mid(ys, xs, xs.max()), "cornerRight": mid(oy, ox, ox.max())}


def cut(box, here, first):
    """a box [x0, y0, x1, y1] laid on the first still, cut again by the places found here"""
    a = [first[n][0] for n in ORDER]; b = [here[n][0] for n in ORDER]; assert all(a[i] < a[i + 1] for i in range(3)) and all(b[i] < b[i + 1] for i in range(3)), "the four places do not stand in order across"
    dy = float(np.mean([here[n][1] for n in ORDER]) - np.mean([first[n][1] for n in ORDER]))
    def across(x):
        if x <= a[0]: return b[0] + (x - a[0])
        if x >= a[3]: return b[3] + (x - a[3])
        return float(np.interp(x, a, b))
    return [int(round(across(box[0]))), int(round(box[1] + dy)), int(round(across(box[2]))), int(round(box[3] + dy))]


if __name__ == "__main__":
    work = sys.argv[1]; boxes = json.loads(sys.argv[2]) if len(sys.argv) > 2 else []; K = json.load(open(os.path.join(HERE, "lip_crest_lit.json")))
    named = {n: K[n]["boxPx"] for n in ("underTheLowerRow", "theLeftCornersFold", "theRightCornersFold", "overTheUpperRow")}; out = {"first": FIRST}
    for t in ("film", "rough"):
        h = places("%s/paint/vince_%s_cam_laugh.png" % (work, t)); out[t] = {"places": h, "boxes": {n: cut(bx, h, FIRST[t]) for n, bx in named.items()}, "others": [cut(bx, h, FIRST[t]) for bx in boxes]}
        if h == FIRST[t]: assert all(out[t]["boxes"][n] == named[n] for n in named), "on the first still a box does not come back as it was laid"
    print(json.dumps(out, indent=1))
