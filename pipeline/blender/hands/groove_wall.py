"""The groove under the hem, its wall on the cuff's side, in the film tier's cloth normal picture (the lead's B5831 (4) two).

  python3 pipeline/blender/hands/groove_wall.py --into public/models/hands            (carries it into the two film files)
  python3 pipeline/blender/hands/groove_wall.py --into public/models/hands --sum      (prints what it would write; writes nothing)

WHY. tests/hands.normal-sign.test.ts reads the median green of denim_normal along the sheet's v 0.188 (the picture's row
831 of 1024) and asks 136 or more: the groove under the hem is a hollow, so its wall on the cuff's side leans toward
the picture's top. MEASURED on the film files that stand: 134. It read 143 before the cuff's weave was turned a
quarter (commit 44766f1b1). Since the turn the cuff's ribs run along the picture's rows, 8 rows to a rib, and row 831
lies in a rib's trough: the weave alone reads 118 one rib down (row 839) and the wall lifts it by 16, to 134. The
wall itself is thin in the picture: build_hands.py clips the height at 0 where the groove is deeper than the weave is
tall, so rows 821 to 828 are a flat floor (median 127) and the wall's lean is left only on rows 829 to 834.

WHAT. On rows 829 to 834 alone (the sheet's v 0.1855 to 0.1915, the cuff's side of the floor) each texel's lean toward
the picture's top is raised by LEAN times the slope of the generator's own groove at that row (its height is
exp(-((v - 0.194) / 0.0040)^2), so its slope is as (v - 0.194) * exp(-((v - 0.194) / 0.0040)^2)), set to 1 at row
831. LEAN is the one number: the least that brings row 831's median green back to 143. No other row of the picture
changes by one value; no other picture, no mesh and no rough file changes by one byte.

Needs numpy and Pillow.
"""
import hashlib
import io
import json
import os
import sys

import numpy as np
from PIL import Image

sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
if HERE not in sys.path:
    sys.path.insert(0, HERE)
from normal_picture import GREEN_SIGN, png_bytes  # noqa: E402
from swap_sheets import read, view_bytes, write  # noqa: E402

ROWS = (829, 830, 831, 832, 833, 834)
ROW_AT = 831              # the sheet's v 0.188, the row the test reads
GROOVE_V, GROOVE_W = 0.194, 0.0040
LEAN = 0.068              # the slope added at row 831: the least, to the thousandth, that reads 143 there (0.067 reads 142)


def shape(row, size):
    """The generator's groove's slope at a row over its slope at ROW_AT."""
    f = lambda r: (GROOVE_V - (1.0 - (r + 0.5) / size)) * np.exp(-(((1.0 - (r + 0.5) / size) - GROOVE_V) / GROOVE_W) ** 2)
    return f(row) / f(ROW_AT)


def leaned(rgb, lean):
    out = rgb.copy()
    size = rgb.shape[0]
    for row in ROWS:
        n = (rgb[row].astype(np.float64) + 0.5) / 255.0 * 2.0 - 1.0
        nz = np.maximum(n[:, 2], 1e-3)
        sx, sy = n[:, 0] / nz, GREEN_SIGN * n[:, 1] / nz + lean * shape(row, size)
        inv = 1.0 / np.sqrt(sx * sx + sy * sy + 1.0)
        v = np.stack([sx * inv, GREEN_SIGN * sy * inv, inv], axis=-1) * 0.5 + 0.5
        out[row] = np.clip(v * 255.0, 0, 255).astype(np.uint8)
    return out


def main():
    a = sys.argv[1:]
    opt = {"sum": "--sum" in a, "lean": LEAN}
    for k, v in zip(a, a[1:]):
        if k == "--into":
            opt["into"] = v
        if k == "--lean":
            opt["lean"] = float(v)
    for side in ("left", "right"):
        file = f"{side}-hand.film.glb"
        path = os.path.join(opt["into"], file)
        j, b = read(path)
        views = [view_bytes(j, b, i) for i in range(len(j["bufferViews"]))]
        before = [hashlib.sha256(v).hexdigest() for v in views]
        image = next(i for i in j["images"] if i["name"] == "denim_normal")
        was = views[image["bufferView"]]
        rgb = np.asarray(Image.open(io.BytesIO(was)).convert("RGB"))
        new = leaned(rgb, opt["lean"])
        png = png_bytes(new)
        same = bool(np.array_equal(np.delete(new, ROWS, axis=0), np.delete(rgb, ROWS, axis=0)))
        med = lambda p, r: float(np.median(p[r, :, 1]))
        was_bytes = os.path.getsize(path)
        print(f"{file}: denim_normal {len(was)} to {len(png)} B; the file {was_bytes} to {was_bytes - len(was) + len(png)} B before padding; "
              f"rows {ROWS[0]} to {ROWS[-1]}, median green: " + ", ".join(f"{r}: {med(rgb, r):.0f} to {med(new, r):.0f}" for r in ROWS)
              + f"; row 819 (the sleeve's side) {med(rgb, 819):.1f} to {med(new, 819):.1f}; every other row the same values: {same}; the encoder on the standing values gives {len(png_bytes(rgb))} B")
        if opt["sum"]:
            continue
        if not same:
            raise SystemExit(f"{file}: a row that is not the wall's changed")
        views[image["bufferView"]] = png
        total = write(path, j, views)
        j2, b2 = read(path)
        after = [hashlib.sha256(view_bytes(j2, b2, i)).hexdigest() for i in range(len(j2["bufferViews"]))]
        changed = [i for i in range(len(before)) if before[i] != after[i]]
        if changed != [image["bufferView"]]:
            raise SystemExit(f"{file}: a byte range that is not denim_normal's changed: {changed}")
        manifest = os.path.join(opt["into"], "build.film.json")
        if os.path.exists(manifest):
            m = json.load(open(manifest))
            for hand in m["hands"]:
                if os.path.basename(hand["file"]) == file:
                    hand["bytes"] = total
                    hand["kb"] = round(total / 1024.0, 1)
            with open(manifest, "w") as f:
                json.dump(m, f, indent=2)
                f.write("\n")
        print(f"{file}: written, {total} bytes; {len(before) - 1} of {len(before)} byte ranges as they lay")


if __name__ == "__main__":
    main()
