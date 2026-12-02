#!/usr/bin/env python3
"""Is the point of light inside the open eye? (the seventh look builder, M70; the lead's word of 4:16 PM MT)

  python3 pipeline/look/bench/m70/inside.py DIR NAME [NAME ...]
  a NAME may carry boxes of its own: NAME:left=x,y,w,h:right=x,y,w,h (a box moved over the pupil when the eye is turned)

DIR holds what scratch/shoot.mjs wrote: NAME.png (the still), NAME.ids.png (every mesh in a plain colour of its
own, drawn from the same camera) and shots.json (each eye's box and the colours' legend). A row an eye: the pixels
at 255, the point's spot and its share of the box's width (as point.py), the mesh under the point's middle, and how
many pixels of that same eyeball (its white, iris and pupil are three meshes of one name) lie straight above,
below, left and right of the middle before another mesh starts (the head's skin: a lid). With no pixel at 255: the lightest pixel and the mesh under it.
"""
import json
import os
import sys

import numpy as np
from PIL import Image

sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "..", "src", "world", "bench"))
from eyes import lightness  # noqa: E402
from point import groups, size  # noqa: E402


def main():
    d = sys.argv[1]
    job = json.load(open(os.path.join(d, "shots.json")))
    names = {tuple(row["rgb"]): row["mesh"] for row in job["legend"]}
    print("| still | eye | box | at 255, any channel | the point's spot at 255 | its spot of L* 90 and more | share of the box's width | the middle, px | the mesh under the middle | that eyeball's pixels up / down / left / right of the middle | lightest L* |")
    print("| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |")
    for word in sys.argv[2:]:
        name, *own = word.split(":")
        own = {o.split("=")[0]: [int(n) for n in o.split("=")[1].split(",")] for o in own}
        shot = next(s for s in job["shots"] if s["name"] == name)
        pixels = np.asarray(Image.open(os.path.join(d, name + ".png")).convert("RGB"))
        ids = np.asarray(Image.open(os.path.join(d, name + ".ids.png")).convert("RGB"))
        at = lambda px, py: names.get(tuple(int(v) for v in ids[py, px]), "an edge between two meshes")
        for eye in ("left", "right"):
            x, y, w, h = own.get(eye, shot["boxes"][eye])
            part = pixels[y : y + h, x : x + w, :3]
            ls = lightness(part)
            at255 = (part == 255).any(axis=2)
            if at255.any():
                spot = max(groups(at255), key=len)
                held = set(spot)
                halo = next(g for g in groups(ls >= 90) if held & set(g))
                n, sw, sh = size(spot)
                m, hw, hh = size(halo)
                my, mx = int(round(np.mean([c[0] for c in spot]) + y)), int(round(np.mean([c[1] for c in spot]) + x))
                cells = [f"{int(at255.sum())}", f"{n} ({sw}x{sh})", f"{m} ({hw}x{hh})", f"{hw / w:.3f}"]
            else:
                py, px = np.unravel_index(int(np.argmax(ls)), ls.shape)
                my, mx = int(py + y), int(px + x)
                cells = ["0", "none", "none", "0"]
            mesh = at(mx, my)
            runs = []
            for dx, dy in ((0, -1), (0, 1), (-1, 0), (1, 0)):
                k = 0
                while 0 <= mx + (k + 1) * dx < ids.shape[1] and 0 <= my + (k + 1) * dy < ids.shape[0] and at(mx + (k + 1) * dx, my + (k + 1) * dy)[:9] == mesh[:9]:
                    k += 1
                runs.append(str(k))
            print(f"| {name}{' (box moved over the pupil)' if eye in own else ''} | his {eye} | {w}x{h} at {x},{y} | " + " | ".join(cells) + f" | {mx},{my} | {mesh} | {' / '.join(runs)} | {ls.max():.1f} |")


if __name__ == "__main__":
    main()
