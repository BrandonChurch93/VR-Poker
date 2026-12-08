import sys, json, secrets, cv2, numpy as np
out, key = sys.argv[1], sys.argv[2]
FX0, FX1, FY0, FY1 = 0.05, 0.50, 0.42, 1.0
def cut(p, W=1224, H=888):
    im = cv2.imread(p); h, w = im.shape[:2]
    c = im[round(FY0 * h):round(FY1 * h), round(FX0 * w):round(FX1 * w)]
    return cv2.resize(c, (W, H), interpolation=cv2.INTER_AREA if c.shape[1] > W else cv2.INTER_CUBIC)
kinds = {"step 4 of the look, the plate as on d07a241e (1727ac1d)": "/tmp/wp/hp/t_steps/s4/fan_film.png",
         "the same look, the plate turned 21.7 degrees about the hand's y (be08d1d0)": "/tmp/wp/hp/t_steps/s5/fan_film.png"}
order = list(kinds)
if secrets.randbelow(2): order.reverse()
def lab(im, t):
    bar = np.full((44, im.shape[1], 3), 255, np.uint8); cv2.putText(bar, t, (12, 32), cv2.FONT_HERSHEY_SIMPLEX, 1.0, (0, 0, 0), 2, cv2.LINE_AA); return np.vstack([bar, im])
cells = [lab(cut('/tmp/appr/H5.png'), "copy")] + [lab(cut(kinds[k]), "AB"[i]) for i, k in enumerate(order)]
gap = np.full((cells[0].shape[0], 8, 3), 255, np.uint8)
sheet = np.hstack([cells[0], gap, cells[1], gap, cells[2]])
cv2.imwrite(out, sheet)
json.dump({"sheet": out, "tier": "film", "crop of the frame, shares": [FX0, FY0, FX1, FY1], "cells": {"copy": "the approved H5, the same share of its frame", **{"AB"[i]: k for i, k in enumerate(order)}}}, open(key, "w"), indent=1)
print(sheet.shape, json.dumps({"AB"[i]: k for i, k in enumerate(order)}))
