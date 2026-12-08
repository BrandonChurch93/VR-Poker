#!/usr/bin/env python3
"""
A TRIAL (the lead's B3977 (4), B4001 (5)): the rough tier's tile of plain denim, cut from the rough sheet's own colour
picture as the right hand's file holds it. No Blender: the picture is read out of the .glb.

  python3 pipeline/blender/hands/cut_sleeve_tile.py [--tier rough|film] [--check]

The sleeve's island on the sheet (1280 x 768) is 512 px wide (columns 736 to 1247, the whole of the weave's width: 120
ribs) and 512 rows high (rows 240 to 751), with the cuff's band and its thread rows in rows 651 to 751. The weave's
phase goes round 134 times in the 512 rows, so 256 rows hold 67 ribs exactly and a cut of 256 rows of plain cloth
tiles in the weave both ways. The cloth's broad light and dark does not come round in 256 rows, so the cut's last
FADE rows are mixed toward the rows that lie just above its first row on the sheet (256 rows off, the same phase of
the weave): the tile's last row then meets its first as two neighbouring rows of the sheet do.

Writes public/models/hands/sleeve-tile.rough.png (512 x 256) and prints what it read. --check writes nothing and
fails if the file on disk differs from what the sheet gives.
"""
import io
import json
import struct
import sys
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[3]
# tier: the hand's file, the tile's file, the sheet's name and size, the cut's columns and rows, the sheet's rows of
# plain cloth. Film (the lead's B3944 (3)): the sleeve's own colour picture, 1024 square, 94 ribs round and 134 down,
# so 512 rows hold 67 ribs; plain cloth lies between the pale rows 0-17 and the cuff band's dark rows from 821.
TIERS = {
    "rough": ("right-hand.rough.glb", "sleeve-tile.rough.png", "rough_sheet_colour", (1280, 768), 736, 512, 300, 256, (240, 650)),
    "film": ("right-hand.film.glb", "sleeve-tile.film.png", "denim_color", (1024, 1024), 0, 1024, 256, 512, (18, 820)),
}
TIER = sys.argv[sys.argv.index("--tier") + 1] if "--tier" in sys.argv else "rough"
_glb, _out, SHEET, SHEET_PX, X0, W, R0, ROWS, PLAIN = TIERS[TIER]
GLB = ROOT / "public/models/hands" / _glb
OUT = ROOT / "public/models/hands" / _out
FADE = 48             # rows mixed at the cut's end, toward rows R0 - FADE .. R0 - 1


def sheet():
    raw = GLB.read_bytes()
    n, _ = struct.unpack("<II", raw[12:20])
    doc = json.loads(raw[20:20 + n])
    bin0 = 20 + n + 8
    for im in doc["images"]:
        if im.get("name") == SHEET:
            bv = doc["bufferViews"][im["bufferView"]]
            at = bin0 + bv.get("byteOffset", 0)
            return np.asarray(Image.open(io.BytesIO(raw[at:at + bv["byteLength"]])).convert("RGB"))
    raise SystemExit(f"{GLB.name} holds no picture named {SHEET}")


def cut(s):
    assert s.shape[:2] == (SHEET_PX[1], SHEET_PX[0]), s.shape
    assert R0 - FADE >= PLAIN[0] and R0 + ROWS <= PLAIN[1]
    a = s[R0:R0 + ROWS, X0:X0 + W].astype(np.float64)
    # the rows that would follow on from the sheet above the cut, FADE of them: rows R0 - FADE .. R0 - 1
    up = s[R0 - FADE:R0, X0:X0 + W].astype(np.float64)
    w = (np.arange(FADE) + 1.0) / (FADE + 1.0)
    a[ROWS - FADE:] = a[ROWS - FADE:] * (1.0 - w[:, None, None]) + up * w[:, None, None]
    return np.clip(np.rint(a), 0, 255).astype(np.uint8)


def main():
    s = sheet()
    t = cut(s)
    lum = t.astype(np.float64) @ [0.2126, 0.7152, 0.0722]
    whole = s[PLAIN[0]:PLAIN[1], X0:X0 + W].astype(np.float64) @ [0.2126, 0.7152, 0.0722]
    seam = np.abs(lum[0] - lum[-1]).mean()
    inside = np.abs(lum[1:] - lum[:-1]).mean()
    print(f"sheet {s.shape[1]} x {s.shape[0]}; cut rows {R0} to {R0 + ROWS - 1}, columns {X0} to {X0 + W - 1}; the last {FADE} rows mixed toward rows {R0 - FADE} to {R0 - 1}")
    print(f"tile {t.shape[1]} x {t.shape[0]}; mean colour {t.reshape(-1, 3).mean(0).round(1).tolist()}, Lum {lum.mean():.1f}; the island's plain rows Lum {whole.mean():.1f}")
    print(f"last row against first row, mean step of Lum {seam:.1f}; neighbouring rows inside the tile {inside:.1f}")
    if "--check" in sys.argv:
        on_disk = np.asarray(Image.open(OUT).convert("RGB"))
        if on_disk.shape != t.shape or not (on_disk == t).all():
            raise SystemExit(f"{OUT.name} is not what the sheet gives")
        print(f"{OUT.name} is what the sheet gives ({OUT.stat().st_size} bytes)")
        return
    Image.fromarray(t).save(OUT, optimize=True)
    print(f"wrote {OUT.relative_to(ROOT)} ({OUT.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
