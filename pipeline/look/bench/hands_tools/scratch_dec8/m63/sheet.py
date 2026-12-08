# python3 sheet.py OUT.png KEY.json LEFT.png A_DIR B_DIR NAME_A NAME_B FILE [crop x0 y0 x1 y1 scale]
import sys, json, secrets, cv2, numpy as np
out, key, left, adir, bdir, na, nb, fname = sys.argv[1:9]
crop = [float(v) for v in sys.argv[9:14]] if len(sys.argv) > 9 else None
W, H = 1360, 765
L = cv2.resize(cv2.imread(left), (W, H), interpolation=cv2.INTER_AREA)
rows, keys = [], []
for tier in ("rough", "film"):
    a = cv2.imread(f"{adir}/{tier}/{fname}"); b = cv2.imread(f"{bdir}/{tier}/{fname}")
    assert a is not None and b is not None and a.shape == (H, W, 3) == b.shape, (tier, None if a is None else a.shape)
    first_is_a = secrets.randbelow(2) == 0
    cells = [L, a, b] if first_is_a else [L, b, a]
    keys.append({"row": tier, "left": "the approved picture", "middle": na if first_is_a else nb, "right": nb if first_is_a else na})
    gap = np.full((H, 8, 3), 255, np.uint8)
    rows.append(np.hstack([cells[0], gap, cells[1], gap, cells[2]]))
sheet = np.vstack([rows[0], np.full((8, rows[0].shape[1], 3), 255, np.uint8), rows[1]])
cv2.imwrite(out, sheet)
json.dump({"sheet": out, "rows": keys}, open(key, "w"), indent=1)
print(sheet.shape, json.dumps(keys))
