"""The eye's opening over the eyes' distance, read off one picture that shows both eyes (B857).

    python3 pipeline/heads/donnie/eye_opening.py --picture <view.png> [--box x0,y0,x1,y1] [--draw out.png]

Rule (the faces' owner's, B856 (4), written again here since his script is not in this repo): in each eye the iris is
the dark blob that lies against the eye's white; its middle column is the middle of the blob's tallest columns (those within 0.9 of the tallest, 5 columns evened). At that
column (the mean over 5 columns) the opening is the run of rows, through the blob's middle, that are iris or white
or the gleam (not skin): lid to lid. The two openings are averaged and divided by the distance between the two
blobs' middles. White: light and pale (least of R, G, B over `--white`, R - B under `--pale`). Iris: every channel
under `--dark`. A blob counts when a white pixel lies within `--near` px of it on its own rows.
"""
import argparse, json
import numpy as np
from PIL import Image


def blobs(mask):
    lab = np.zeros(mask.shape, int); n = 0; out = []
    H, W = mask.shape
    for y, x in zip(*np.nonzero(mask)):
        if lab[y, x]:
            continue
        n += 1; st = [(y, x)]; lab[y, x] = n; px = []
        while st:
            a, b = st.pop(); px.append((a, b))
            for c, d in ((a + 1, b), (a - 1, b), (a, b + 1), (a, b - 1)):
                if 0 <= c < H and 0 <= d < W and mask[c, d] and not lab[c, d]:
                    lab[c, d] = n; st.append((c, d))
        out.append(np.array(px))
    return out


def read(im, white=150, pale=45, dark=95, near=40, least=150):
    A = np.asarray(im.convert("RGB")).astype(int)
    R, G, B = A[..., 0], A[..., 1], A[..., 2]
    wh = (A.min(2) > white) & (R - B < pale)
    dk = A.max(2) < dark
    eyes = []
    for px in blobs(dk):
        if len(px) < least:
            continue
        ys, xs = px[:, 0], px[:, 1]
        rows = np.unique(ys)
        wide = max(rows, key=lambda r: (ys == r).sum())
        y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max()
        box = wh[y0:y1 + 1, max(x0 - near, 0):x1 + near + 1]
        if box.sum() < 0.08 * len(px):
            continue                                # hair, brow, moustache: no white beside it
        # the iris's middle column: where the dark stands tallest (the lash line and the lid's shade are dark too, but thin)
        cols = np.arange(x0, x1 + 1)
        tall = np.array([(xs == c).sum() for c in cols], float)
        tall = np.convolve(np.pad(tall, 2, mode="edge"), np.ones(5) / 5.0, mode="valid")
        keep = cols[tall >= 0.9 * tall.max()]
        cx = 0.5 * (keep.min() + keep.max())
        mid = ys[np.abs(xs - cx) <= 2]
        cy = 0.5 * (mid.min() + mid.max())
        eye = wh | dk
        col = eye[:, int(round(cx)) - 2:int(round(cx)) + 3].mean(1) >= 0.6
        r = int(round(cy)); top = r; bot = r
        while top > 0 and col[top - 1]:
            top -= 1
        while bot < len(col) - 1 and col[bot + 1]:
            bot += 1
        eyes.append(dict(cx=float(cx), cy=float(cy), top=int(top), bottom=int(bot), openingPx=int(bot - top + 1), irisPixels=int(len(px)), irisWidthPx=int(xs[ys == wide].max() - xs[ys == wide].min() + 1)))
    eyes = sorted(sorted(eyes, key=lambda e: -e["irisPixels"])[:2], key=lambda e: e["cx"])
    if len(eyes) < 2:
        return dict(eyes=eyes, openingOverEyesDistance=None)
    iod = float(np.hypot(eyes[1]["cx"] - eyes[0]["cx"], eyes[1]["cy"] - eyes[0]["cy"]))
    return dict(eyes=eyes, eyesDistancePx=round(iod, 1), openingPx=[e["openingPx"] for e in eyes],
                openingOverEyesDistance=round(float(np.mean([e["openingPx"] for e in eyes])) / iod, 3))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--picture", required=True); ap.add_argument("--box", default=""); ap.add_argument("--draw", default=""); ap.add_argument("--out", default="")
    for k, v in (("white", 150), ("pale", 45), ("dark", 95), ("near", 40), ("least", 150)):
        ap.add_argument("--" + k, type=int, default=v)
    a = ap.parse_args()
    im = Image.open(a.picture).convert("RGB")
    if a.box:
        im = im.crop(tuple(int(v) for v in a.box.split(",")))
    r = read(im, a.white, a.pale, a.dark, a.near, a.least)
    r = dict(picture=a.picture, box=a.box, rule=__doc__.split("Rule")[1].strip(), **r)
    if a.draw and r.get("eyes"):
        d = np.asarray(im).copy()
        for e in r["eyes"]:
            c = int(round(e["cx"]))
            d[e["top"], max(c - 12, 0):c + 13] = (0, 255, 0); d[e["bottom"], max(c - 12, 0):c + 13] = (0, 255, 0)
        Image.fromarray(d).save(a.draw)
    if a.out:
        json.dump(r, open(a.out, "w"), indent=1)
    print(json.dumps({k: v for k, v in r.items() if k != "rule"}))


if __name__ == "__main__":
    main()
