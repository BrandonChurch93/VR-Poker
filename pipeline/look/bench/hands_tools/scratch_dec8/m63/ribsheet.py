# python3 ribsheet.py OUT.png KEY.json A_DIR B_DIR NAME_A NAME_B
import sys, json, secrets, cv2, numpy as np
out, key, adir, bdir, na, nb = sys.argv[1:7]
BOX = (560, 250, 1360, 765)            # the reaching sleeve in the seat's still, full size
HB = (1920, 1015, 2720, 1530)          # H5's right sleeve, full size
h5 = cv2.imread('/tmp/appr/H5.png'); L = h5[HB[1]:HB[3], HB[0]:HB[2]]
rows, keys = [], []
for tier in ("rough", "film"):
    a = cv2.imread(f"{adir}/{tier}/brow_seat.png"); b = cv2.imread(f"{bdir}/{tier}/brow_seat.png")
    assert a is not None and b is not None and a.shape == b.shape == (765, 1360, 3)
    a = a[BOX[1]:BOX[3], BOX[0]:BOX[2]]; b = b[BOX[1]:BOX[3], BOX[0]:BOX[2]]
    first_is_a = secrets.randbelow(2) == 0
    cells = [L, a, b] if first_is_a else [L, b, a]
    keys.append({"row": tier, "left": "the approved H5's right sleeve, full size", "middle": na if first_is_a else nb, "right": nb if first_is_a else na})
    gap = np.full((L.shape[0], 8, 3), 255, np.uint8)
    rows.append(np.hstack([cells[0], gap, cells[1], gap, cells[2]]))
sheet = np.vstack([rows[0], np.full((8, rows[0].shape[1], 3), 255, np.uint8), rows[1]])
cv2.imwrite(out, sheet)
json.dump({"sheet": out, "stillBox": BOX, "h5Box": HB, "scale": 1, "place": "forehead", "from": "the seat", "rows": keys}, open(key, "w"), indent=1)
print(sheet.shape, json.dumps(keys))
