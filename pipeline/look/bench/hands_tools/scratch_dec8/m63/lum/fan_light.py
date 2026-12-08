#!/usr/bin/env python3
"""THE HAND'S LIGHT AND COVER ON A STILL OF THE FAN HELD UP TO LOOK (the lead's B3494 (4), B3510 (3)).

Reads one picture from the seat's eyes (a still of fan_page.mjs, or a copy of an approved picture) and prints, as
JSON, two numbers a reader of sheet m200 counted by hand:

  ratio   the hand's median Lum over the median Lum of the cards' white
  cover   the share of the outline round the cards that show (the convex hull of their white) that the hand fills

HOW. In the part of the frame named by --region (shares of the frame: x0 y0 x1 y1), THE CARDS' WHITE is every pixel
of value 165 or more and saturation 55 or less (OpenCV's HSV), opened by a square of 7 px at a frame 1360 wide, the
largest piece of it and every piece of 0.03 of its size or more whose box lies within 0.012 of the frame's width of
the pieces taken so far. THE OUTLINE is that white's convex hull. SKIN is hue 0 to 25 or 172 to 179, saturation 60
to 190, value 70 or more, opened the same; THE HAND is the piece of skin with the most pixels inside the outline, the
whole piece, inside and outside. Lum is 0.2126 R + 0.7152 G + 0.0722 B of the picture's own 8-bit values.

No light is tried or changed by this: the hand's and the sleeve's light are the light's builder's rows.

  python3 fan_light.py STILL [--region 0.10 0.45 0.50 0.98] [--out FILE.json] [--mask FILE.jpg]
"""
import argparse, json, sys
import cv2, numpy as np

def measure(path, region, mask=None):
    im = cv2.imread(path)
    if im is None:
        sys.exit(f"no picture at {path}")
    H, W = im.shape[:2]
    x0, y0, x1, y1 = [round(v) for v in (region[0] * W, region[1] * H, region[2] * W, region[3] * H)]
    sub = im[y0:y1, x0:x1]
    hsv = cv2.cvtColor(sub, cv2.COLOR_BGR2HSV)
    k = max(3, round(7 * W / 1360)) | 1
    box = np.ones((k, k), np.uint8)
    white = cv2.morphologyEx(((hsv[..., 2] >= 165) & (hsv[..., 1] <= 55)).astype(np.uint8), cv2.MORPH_OPEN, box)
    n, lab, st, _ = cv2.connectedComponentsWithStats(white, 8)
    if n < 2:
        sys.exit("no white found")
    first = 1 + int(np.argmax(st[1:, 4]))
    bx = [int(v) for v in st[first][:4]]
    near = round(0.012 * W)
    taken = {first}
    grew = True
    while grew:
        grew = False
        for i in range(1, n):
            if i in taken:
                continue
            s = st[i]
            if s[4] >= 0.03 * st[first, 4] and s[0] < bx[0] + bx[2] + near and s[0] + s[2] > bx[0] - near and s[1] < bx[1] + bx[3] + near and s[1] + s[3] > bx[1] - near:
                taken.add(i)
                X0, Y0 = min(bx[0], s[0]), min(bx[1], s[1])
                X1, Y1 = max(bx[0] + bx[2], s[0] + s[2]), max(bx[1] + bx[3], s[1] + s[3])
                bx = [int(X0), int(Y0), int(X1 - X0), int(Y1 - Y0)]
                grew = True
    fan = np.isin(lab, list(taken)).astype(np.uint8)
    hull = cv2.convexHull(cv2.findNonZero(fan))
    inside = np.zeros(fan.shape, np.uint8)
    cv2.fillConvexPoly(inside, hull, 1)
    h, s, v = hsv[..., 0].astype(int), hsv[..., 1].astype(int), hsv[..., 2].astype(int)
    skin = cv2.morphologyEx((((h <= 25) | (h >= 172)) & (s >= 60) & (s <= 190) & (v >= 70)).astype(np.uint8), cv2.MORPH_OPEN, box)
    n2, lab2, _, _ = cv2.connectedComponentsWithStats(skin, 8)
    best, which = 0, 0
    for i in range(1, n2):
        a = int(((lab2 == i) & (inside == 1)).sum())
        if a > best:
            best, which = a, i
    if which == 0:
        sys.exit("no skin inside the outline")
    hand = lab2 == which
    lum = lambda a: 0.0722 * a[:, 0] + 0.7152 * a[:, 1] + 0.2126 * a[:, 2]
    hand_lum = float(np.median(lum(sub[hand].astype(float))))
    white_lum = float(np.median(lum(sub[fan == 1].astype(float))))
    if mask:
        o = sub.copy()
        o[hand & (inside == 1)] = (0, 255, 255)
        cv2.polylines(o, [hull], True, (255, 0, 0), 2)
        cv2.imwrite(mask, o, [cv2.IMWRITE_JPEG_QUALITY, 90])
    return {
        "picture": path.split("/")[-1],
        "frame": [W, H],
        "region": list(region),
        "hand_px": int(hand.sum()),
        "hand_px_inside_the_outline": best,
        "outline_px": int(inside.sum()),
        "cards_white_px": int(fan.sum()),
        "cover": round(best / int(inside.sum()), 4),
        "hand_median_lum": round(hand_lum, 1),
        "cards_white_median_lum": round(white_lum, 1),
        "ratio": round(hand_lum / white_lum, 4),
    }

if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("still")
    ap.add_argument("--region", nargs=4, type=float, default=[0.10, 0.45, 0.50, 0.98])
    ap.add_argument("--out")
    ap.add_argument("--mask")
    a = ap.parse_args()
    got = measure(a.still, a.region, a.mask)
    text = json.dumps(got, indent=1) + "\n"
    if a.out:
        open(a.out, "w").write(text)
    print(text, end="")
