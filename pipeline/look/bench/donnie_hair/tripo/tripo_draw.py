"""Draw one of Brandon's Tripo head files by its triangles' middles, front / his left / back / his right:
top row in his own colours, bottom row one colour a kind (tripo_kinds.py), with the key. Orthographic, the nearest wins.

    python3 tripo_draw.py --work <folder> --name donnie --out <picture.jpg> [--face]
"""
import argparse, os, sys
import numpy as np
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import tripo_feat, tripo_kinds as T  # noqa: E402
SHOW = {"skin": (235, 170, 150), "hair": (60, 110, 220), "brow": (0, 200, 200), "moustache": (150, 0, 200), "eye": (255, 255, 255), "lip": (230, 0, 60),
        "cloth": (70, 160, 70), "chain": (255, 220, 0), "notTold": (255, 0, 255), "none": (0, 0, 0)}


def splat(P, col, view, size, lo, hi, dot=2):
    hx, dz, sg, flip = {"front": (0, 2, 1, 1), "back": (0, 2, -1, -1), "left": (2, 0, 1, -1), "right": (2, 0, -1, 1)}[view]
    span = max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2])
    s = (size - 1) / span
    h = P[:, hx] * flip; c0 = (lo[hx] + hi[hx]) / 2 * flip
    X = ((h - c0) * s + size / 2).astype(np.int32); Y = ((hi[1] - P[:, 1]) * s).astype(np.int32)
    o = np.argsort(P[:, dz] * sg)
    im = np.full((size, size, 3), 200, np.uint8)
    for dy in range(dot):
        for dx in range(dot):
            x = np.clip(X[o] + dx, 0, size - 1); y = np.clip(Y[o] + dy, 0, size - 1)
            im[y, x] = col[o]
    return Image.fromarray(im)


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--work", required=True); ap.add_argument("--name", required=True); ap.add_argument("--out", required=True)
    ap.add_argument("--size", type=int, default=640); ap.add_argument("--face", action="store_true")
    ap.add_argument("--box", default="-0.24,0.24,0.24,0.72", help="with --face: x0,x1,y0,y1 of the close-up, seen from the front")
    a = ap.parse_args()
    D = os.path.join(a.work, a.name) + "/"
    F = tripo_feat.features(D); kind = np.load(D + "kinds.npy")
    mid = F["mid"]; own = F["col"].astype(np.uint8); kc = np.array([SHOW[k] for k in T.KINDS], np.uint8)[kind]
    if a.face:
        x0, x1, y0, y1 = [float(t) for t in a.box.split(",")]
        m = (mid[:, 2] > 0.03) & (mid[:, 0] > x0) & (mid[:, 0] < x1) & (mid[:, 1] > y0) & (mid[:, 1] < y1)
        lo = np.array([x0, y0, 0.0]); hi = np.array([x1, y1, 0.0]); size = a.size * 2
        tiles = [[splat(mid[m], own[m], "front", size, lo, hi, 3)], [splat(mid[m], kc[m], "front", size, lo, hi, 3)]]
        sheet = Image.new("RGB", (size * 2 + 6, size + 40), (30, 30, 30)); sheet.paste(tiles[0][0], (0, 0)); sheet.paste(tiles[1][0], (size + 6, 0))
    else:
        lo, hi = F["P"].min(0), F["P"].max(0); size = a.size; views = ("front", "left", "back", "right")
        sheet = Image.new("RGB", (size * 4, size * 2 + 40), (30, 30, 30))
        for i, v in enumerate(views):
            sheet.paste(splat(mid, own, v, size, lo, hi), (i * size, 0)); sheet.paste(splat(mid, kc, v, size, lo, hi), (i * size, size))
    d = ImageDraw.Draw(sheet); x = 8
    for k in T.KINDS[1:]:
        d.rectangle((x, sheet.height - 30, x + 20, sheet.height - 10), fill=SHOW[k]); d.text((x + 26, sheet.height - 26), k, fill=(255, 255, 255)); x += 40 + 8 * len(k) + 20
    sheet.save(a.out, quality=88); print("WROTE", a.out, sheet.size)


if __name__ == "__main__":
    main()
