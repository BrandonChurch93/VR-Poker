import sys, json, secrets, cv2, numpy as np
out, key, tier = sys.argv[1], sys.argv[2], sys.argv[3]
FX0, FX1, FY0, FY1 = 0.05, 0.50, 0.42, 1.0
def cut(p, W=1224, H=888):
    im = cv2.imread(p); h, w = im.shape[:2]
    c = im[round(FY0 * h):round(FY1 * h), round(FX0 * w):round(FX1 * w)]
    return cv2.resize(c, (W, H), interpolation=cv2.INTER_AREA if c.shape[1] > W else cv2.INTER_CUBIC)
kinds = {"the base d7728b79 (the plate's trial rows, the look as it stood)": f"/tmp/wp/hp/t_fan3/trial/fan_{tier}.png"}
names = json.load(open('/tmp/wp/hp/steps.json'))
for k, (what, commit) in names.items(): kinds[f"{what} ({commit[:8]})"] = f"/tmp/wp/hp/t_steps/{k}/fan_{tier}.png"
order = list(kinds); 
for i in range(len(order) - 1, 0, -1):
    j = secrets.randbelow(i + 1); order[i], order[j] = order[j], order[i]
def lab(im, t):
    bar = np.full((44, im.shape[1], 3), 255, np.uint8); cv2.putText(bar, t, (12, 32), cv2.FONT_HERSHEY_SIMPLEX, 1.0, (0, 0, 0), 2, cv2.LINE_AA); return np.vstack([bar, im])
cells = [lab(cut('/tmp/appr/H5.png'), "copy")] + [lab(cut(kinds[k]), "ABCDE"[i]) for i, k in enumerate(order)]
gap = np.full((cells[0].shape[0], 8, 3), 255, np.uint8)
rows = [np.hstack([cells[0], gap, cells[1], gap, cells[2]]), np.hstack([cells[3], gap, cells[4], gap, cells[5]])]
sheet = np.vstack([rows[0], np.full((8, rows[0].shape[1], 3), 255, np.uint8), rows[1]])
cv2.imwrite(out, sheet)
json.dump({"sheet": out, "tier": tier, "crop of the frame, shares": [FX0, FY0, FX1, FY1], "cells": {"copy": "the approved H5, the same share of its frame", **{"ABCDE"[i]: k for i, k in enumerate(order)}}}, open(key, "w"), indent=1)
print(sheet.shape, json.dumps({"ABCDE"[i]: k for i, k in enumerate(order)})[:600])
