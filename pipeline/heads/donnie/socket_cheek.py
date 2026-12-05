"""The eye socket against the cheek, on a rest pack pair: one rule for the sheet's half and the render's.

  python3 pipeline/heads/donnie/socket_cheek.py <rest_front pair.png> [--out file.json]

The light builder's measure (the lead's B648, as sent by /root/world_light_m193): the mean light (linear, Rec. 709
luminance of the sRGB picture) of two boxes over the eyes (`upper`: the upper lid under the brow) and of two boxes
under them (`lower`: the top of the pouch), each over the mean light of two boxes on the cheeks. Its boxes are given
in the sheet's own pixels for F3's rest tile; here they are carried into the pair by the tile's place in the sheet
(pixels 345..850 across, 152..724 down, drawn 600 x 680), and the SAME boxes are read on the render's half, which
compose_pack.py draws at the same size and on the same eye line (the right half begins 612 pixels across).
Under the proofs' own light, not the room's lamp: a measure to steer the head's form by, not a bar.
"""
import argparse, json
import numpy as np
from PIL import Image

TILE = (345, 152, 850, 724); HALF = (600, 680); RIGHT_AT = 612
BOXES = dict(upper=[(475, 318, 545, 338), (640, 318, 710, 338)],
             lower=[(475, 372, 545, 392), (640, 372, 710, 392)],
             cheek=[(440, 410, 505, 465), (690, 410, 755, 465)])


def in_pair(b):
    sx = HALF[0] / (TILE[2] - TILE[0]); sy = HALF[1] / (TILE[3] - TILE[1])
    return (round((b[0] - TILE[0]) * sx), round((b[1] - TILE[1]) * sy), round((b[2] - TILE[0]) * sx), round((b[3] - TILE[1]) * sy))


def read(path):
    a = np.asarray(Image.open(path).convert("RGB"), float) / 255.0
    lin = np.where(a <= 0.04045, a / 12.92, ((a + 0.055) / 1.055) ** 2.4)
    Y = 0.2126 * lin[..., 0] + 0.7152 * lin[..., 1] + 0.0722 * lin[..., 2]
    out = {}
    for half, dx in (("sheet", 0), ("render", RIGHT_AT)):
        m = {k: float(np.mean([Y[y0:y1, x0 + dx:x1 + dx].mean() for x0, y0, x1, y1 in map(in_pair, bs)])) for k, bs in BOXES.items()}
        out[half] = dict(upperOverCheek=round(m["upper"] / m["cheek"], 3), lowerOverCheek=round(m["lower"] / m["cheek"], 3),
                         meanOverCheek=round(0.5 * (m["upper"] + m["lower"]) / m["cheek"], 3))
    out["boxesInEachHalfPx"] = {k: [in_pair(b) for b in bs] for k, bs in BOXES.items()}
    return out


if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("pair"); ap.add_argument("--out", default="")
    a = ap.parse_args()
    r = dict(pair=a.pair, **read(a.pair))
    if a.out:
        json.dump(r, open(a.out, "w"), indent=1)
    print("SOCKET_CHEEK", json.dumps(r))
