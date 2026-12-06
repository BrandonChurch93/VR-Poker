"""eye_read.py : the eye's bar read from the 6x cells of the seat's eye (B1230 (5), B1265 (2)(a)). One rule for every
picture: WHITE = (R-B)/R < 0.45 and R > 60, opened by a 4 px disc; BLACK = max(R,G,B) < 30, opened by a 5 px disc. The
disc = the part of BLACK with most pixels within 12 px of the largest part of WHITE. The opening = the disc with every
part of WHITE of 30 px or more that is the largest or lies within 12 px of the disc, closed by a 5 px disc, holes
filled. The white's box = 24 by 10 px at the median place of the white (4 px inside its edge); the disc's box = 16 by
16 px at the middle of the disc's box. (An earlier rule took DARK = luma < 45 and so took the lid's shadow at the inner
corner into the disc on his file.)
  python3 eye_read.py his <his cell's picture> name <picture> [name <picture> ...]
or read(path) and beside(his, other) from another script."""

import sys, json, numpy as np
from PIL import Image
from scipy import ndimage as nd
BOX = (120, 240, 840, 720)
def load(p): return np.asarray(Image.open(p).convert('RGB').crop(BOX)).astype(float)
def disk(r):
    y, x = np.ogrid[-r:r + 1, -r:r + 1]; return x * x + y * y <= r * r
def seg(a):
    R, B = a[..., 0], a[..., 2]
    white = nd.binary_opening(((R - B) / np.maximum(R, 1) < 0.45) & (R > 60), structure=disk(4)); black = nd.binary_opening(a.max(2) < 30, structure=disk(5))
    lab, n = nd.label(white); sz = [(lab == i).sum() for i in range(1, n + 1)]; big = 1 + int(np.argmax(sz)); wm = lab == big
    lab2, n2 = nd.label(black); near = nd.binary_dilation(wm, structure=disk(12))
    disc = lab2 == (1 + int(np.argmax([(near & (lab2 == i)).sum() for i in range(1, n2 + 1)])))
    nd_ = nd.binary_dilation(disc, structure=disk(12)); w = wm.copy()
    for i in range(1, n + 1):
        if i != big and sz[i - 1] >= 30 and (nd_ & (lab == i)).any(): w |= lab == i
    op = nd.binary_fill_holes(nd.binary_closing(w | disc, structure=disk(5)))
    return op, disc, w & ~nd.binary_dilation(disc, structure=disk(3))
def box(m):
    ys, xs = np.where(m); return [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())]
def meanbox(a, cx, cy, w, h):
    x0, y0 = int(cx - w // 2), int(cy - h // 2); return [round(float(v), 1) for v in a[y0:y0 + h, x0:x0 + w].reshape(-1, 3).mean(0)]
def read(p):
    a = load(p); op, disc, wh = seg(a); b = box(op); bd = box(disc); cx = (bd[0] + bd[2]) // 2; col = np.where(op[:, cx])[0]
    whe = nd.binary_erosion(wh, iterations=4); ys, xs = np.where(whe if whe.sum() > 200 else wh); wx, wy = int(np.median(xs)), int(np.median(ys))
    ys, xs = np.where(disc)
    return {'open': (b[2] - b[0] + 1, b[3] - b[1] + 1), 'openBox': b, 'openAtDiscColumn': int(col.max() - col.min() + 1), 'disc': (bd[2] - bd[0] + 1, bd[3] - bd[1] + 1), 'discBox': bd, 'discPx': int(disc.sum()),
            'discMid': ((bd[0] + bd[2]) / 2, (bd[1] + bd[3]) / 2), 'discCentroid': (round(float(xs.mean()), 1), round(float(ys.mean()), 1)), 'whiteAll': [round(float(v), 1) for v in a[wh].mean(0)], 'whiteBox': meanbox(a, wx, wy, 24, 10), 'whiteBoxAt': (wx, wy),
            'discBoxMean': meanbox(a, (bd[0] + bd[2]) // 2, (bd[1] + bd[3]) // 2, 16, 16)}


def beside(h, o):
    """o's reading beside his file's h: per cent of his for sizes, px for places, of 255 for the boxes"""
    pc = lambda a, b: round((a / b - 1) * 100, 1); df = lambda a, b: [round(x - y, 1) for x, y in zip(a, b)]
    return {"openingWidthPct": pc(o["open"][0], h["open"][0]), "openingHeightPct": pc(o["open"][1], h["open"][1]), "openingAtTheDiscsColumnPct": pc(o["openAtDiscColumn"], h["openAtDiscColumn"]),
            "discWidthPct": pc(o["disc"][0], h["disc"][0]), "discHeightPct": pc(o["disc"][1], h["disc"][1]), "discPixelsPct": pc(o["discPx"], h["discPx"]),
            "discBoxMiddlePx": df(o["discMid"], h["discMid"]), "discCentroidPx": df(o["discCentroid"], h["discCentroid"]),
            "whiteBoxOf255": df(o["whiteBox"], h["whiteBox"]), "allTheWhiteOf255": df(o["whiteAll"], h["whiteAll"]), "discBoxOf255": df(o["discBoxMean"], h["discBoxMean"])}


if __name__ == "__main__":
    out = {nm: read(p) for nm, p in zip(sys.argv[1::2], sys.argv[2::2])}; h = out[sys.argv[1]]
    print(json.dumps({"his": h, **{nm: {"read": o, "besideHis": beside(h, o)} for nm, o in out.items() if o is not h}}, indent=1))
