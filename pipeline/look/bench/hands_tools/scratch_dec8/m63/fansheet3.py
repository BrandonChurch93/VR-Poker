import sys, json, secrets, cv2, numpy as np
out, key = sys.argv[1], sys.argv[2]
X0, Y0, X1, Y1, S = 0, 440, 540, 765, 2
h3 = cv2.imread('/tmp/appr/H3.png'); Hh, Wh = h3.shape[:2]
c = h3[int(0.15 * Hh):int(0.75 * Hh), int(0.375 * Wh):int(0.617 * Wh)]
CH = (Y1 - Y0) * S
L = cv2.resize(c, (round(c.shape[1] * CH / c.shape[0]), CH), interpolation=cv2.INTER_AREA)
rows, keys = [], []
for tier in ("rough", "film"):
    a = cv2.imread(f"/tmp/wp/hp/t_fan2/new/fan_{tier}.png"); b = cv2.imread(f"/tmp/wp/hp/t_fan3/trial/fan_{tier}.png")
    assert a.shape == (765, 1360, 3) == b.shape
    cut = lambda im: cv2.resize(im[Y0:Y1, X0:X1], ((X1 - X0) * S, CH), interpolation=cv2.INTER_CUBIC)
    first_old = secrets.randbelow(2) == 0
    cells = [L, cut(a), cut(b)] if first_old else [L, cut(b), cut(a)]
    keys.append({"row": tier, "left": "the approved H3's fan hand", "middle": "the base 7f9c3ea0" if first_old else "the trial d07a241e", "right": "the trial d07a241e" if first_old else "the base 7f9c3ea0"})
    gap = np.full((CH, 8, 3), 255, np.uint8)
    rows.append(np.hstack([cells[0], gap, cells[1], gap, cells[2]]))
    # how much of the frame outside the box differs between the kinds (the men, the cards on the table)
    d = np.abs(a.astype(int) - b.astype(int)).max(axis=2); m = np.ones(d.shape, bool); m[Y0:Y1, X0:X1] = False
    print(tier, "outside the box: pixels differing by over 8 of 255:", int((d[m] > 8).sum()), "of", int(m.sum()), "; inside:", int((d[~m] > 8).sum()), "of", int((~m).sum()))
sheet = np.vstack([rows[0], np.full((8, rows[0].shape[1], 3), 255, np.uint8), rows[1]])
cv2.imwrite(out, sheet); json.dump({"sheet": out, "box": [X0, Y0, X1, Y1], "scale": S, "rows": keys}, open(key, "w"), indent=1)
print(sheet.shape, json.dumps(keys))
