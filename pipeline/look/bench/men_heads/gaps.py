#!/usr/bin/env python3
"""Does the background show between a head's neck and its body's collar?

  python3 pipeline/look/bench/men_heads/gaps.py out/work/men_heads/<label> [...]

Reads each <man>_<view>_x3_man.png written by capture.mjs (the man alone, every one of his meshes lit white, all
else not drawn) and capture.json beside it (each picture's camera and the neck ring's middle in the world). For
each picture it writes:
  whitePieces      pieces of the man's outline of 50 px or more that do not touch each other (1 = head and body
                   are one outline)
  holePx           background pixels wholly ringed by the man within BOX_M of the neck ring's middle (a gap that
                   shows the room through the neck would be counted here), and the greatest one hole
  headAndNeckOneOutline  whether the pixel at the neck ring's middle and the pixel midway between his eyeballs
                   are white and of one piece (null if either is out of the picture)
What it cannot read: a gap through which another part of the man shows (white behind white). That is looked at
in the colour pictures. Writes gaps.json in each folder."""
import json
import math
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

BOX_M = 0.12


def project(cam, p, w, h):
    v = np.array(cam["worldInverse"], dtype=float).reshape(4, 4).T @ np.array([*p, 1.0])
    c = np.array(cam["projection"], dtype=float).reshape(4, 4).T @ v
    return (c[0] / c[3] * 0.5 + 0.5) * w, (0.5 - c[1] / c[3] * 0.5) * h, -v[2]


def read(folder: Path):
    facts = json.loads((folder / "capture.json").read_text())
    out = {"folder": str(folder), "tier": facts["tier"], "lamp": facts["lamp"], "frame": facts["frame"], "boxM": BOX_M, "pictures": {}}
    for name, cam in sorted(facts["cameras"].items()):
        if not name.endswith("_man"):
            continue
        man = name.split("_")[0].capitalize()
        img = np.asarray(Image.open(folder / f"{name}.png").convert("L"))
        h, w = img.shape
        white = img > 127
        x, y, depth = project(cam, facts["men"][man]["neck"], w, h)
        mm_per_px = 2 * depth * math.tan(math.radians(cam["fov"]) / 2) / h * 1000
        pieces, n = ndimage.label(white)
        sizes = ndimage.sum(white, pieces, range(1, n + 1)) if n else []
        big = int(sum(1 for s in sizes if s >= 50))
        black, m = ndimage.label(~white)
        edge = set(np.unique(np.concatenate([black[0], black[-1], black[:, 0], black[:, -1]]))) - {0}
        r = BOX_M * 1000 / mm_per_px
        x0, x1, y0, y1 = (int(max(0, min(v, lim))) for v, lim in ((x - r, w), (x + r, w), (y - r, h), (y + r, h)))
        box = black[y0:y1, x0:x1]
        holes = [int(k) for k in np.unique(box) if k != 0 and k not in edge]
        hole_px = [int((black == k).sum()) for k in holes]
        eyes = facts["men"][man]["eyes"]
        mid = [(eyes["L"]["at"][k] + eyes["R"]["at"][k]) / 2 for k in range(3)]
        ex, ey, _ = project(cam, mid, w, h)
        at = lambda px, py: int(pieces[int(py), int(px)]) if 0 <= px < w and 0 <= py < h else -1
        neck_piece, eye_piece = at(x, y), at(ex, ey)
        out["pictures"][name] = {
            "neckAtPx": [round(x, 1), round(y, 1)],
            "neckInPicture": bool(0 <= x < w and 0 <= y < h),
            "mmPerPxAtNeck": round(mm_per_px, 3),
            "whitePieces": big,
            "holes": len(holes),
            "holePx": int(sum(hole_px)),
            "greatestHolePx": max(hole_px) if hole_px else 0,
            "greatestHoleMm2": round(max(hole_px) * mm_per_px**2, 1) if hole_px else 0,
            "eyesAtPx": [round(ex, 1), round(ey, 1)],
            "headAndNeckOneOutline": (neck_piece == eye_piece and neck_piece > 0) if eye_piece != -1 and neck_piece != -1 else None,
        }
    (folder / "gaps.json").write_text(json.dumps(out, indent=1) + "\n")
    return out


if __name__ == "__main__":
    for arg in sys.argv[1:]:
        o = read(Path(arg))
        for name, p in o["pictures"].items():
            print(f"{o['tier']:5} lamp {o['lamp']:>2} {name:26} pieces {p['whitePieces']} holes {p['holes']} ({p['holePx']} px, greatest {p['greatestHoleMm2']} mm2) head and neck one outline: {p['headAndNeckOneOutline']}; {p['mmPerPxAtNeck']} mm/px")
