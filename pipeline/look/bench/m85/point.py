#!/usr/bin/env python3
"""The eyes' point, read from stills of the scene's bench page (M85).

  python3 pipeline/look/bench/m85/point.py RUN_DIR [RUN_DIR ...] > numbers.json

RUN_DIR holds what `shoot.mjs` (../m70/scratch/) wrote: `shots.json`, NAME.png and NAME.ids.png (every material
drawn in its own flat colour). For each still and each eye:
  box        the eye's own box, 116 by 45 pixels about the eyeball's middle (26 by 10 mm in the room)
  at255      pixels of the box with all three channels at 255
  light      the pixels at 255 (all three) on the iris or the pupil (by the ids picture) within 130 pixels of the
             eyeball's middle and on its side of the face, in or out of the box: their count, box and middle.
             Where they stand in two or more groups, `light` is the lowest group (the key's point) and `more`
             the others (seen where the upper lid is lifted off the ball's own mirror point)
  lightestOnIrisOrPupil  the largest of the least channel of any pixel of the iris or the pupil (255: a point)
  pupil      from the ids picture: the pupil's pixels that are seen; its widest row gives the pupil's middle
             (x: that row's middle; y: the mean of the rows as wide as the widest less 1) and its radius in
             pixels; `top` is the highest row of the pupil that is seen (the upper lid's edge when it covers it)
  mm         the light's middle less the pupil's middle, in mm of the room: x to the picture's right, y UP
  inBox      whether the light's middle is inside the eye's own box
  underTop   mm from the highest seen row of the pupil down to the light's middle (0 or less: at or over it)
Millimetres: the box's 116 pixels are 26 mm, so a pixel is 0.2241 mm at 1280.
"""
import json
import os
import sys

from PIL import Image

MM = 26.0 / 116.0


def read(run):
    job = json.load(open(os.path.join(run, "shots.json")))
    pupil_rgb = [tuple(l["rgb"]) for l in job["legend"] if "pupil" in l["material"]]
    iris_rgb = [tuple(l["rgb"]) for l in job["legend"] if "iris" in l["material"]] + pupil_rgb
    out = {}
    for shot in job["shots"]:
        im = Image.open(os.path.join(run, shot["name"] + ".png")).convert("RGB")
        ids = Image.open(os.path.join(run, shot["name"] + ".ids.png")).convert("RGB")
        px, idp = im.load(), ids.load()
        scale = im.width / 1280.0
        row = {"still": os.path.join(run, shot["name"] + ".png"), "trial": shot["trial"], "note": shot.get("note"), "info": shot.get("info"), "eyes": {}}
        for side in ("left", "right"):
            cx, cy = shot["px"][side]
            x0, y0, w, h = shot["boxes"][side]
            at255 = sum(1 for y in range(y0, y0 + h) for x in range(x0, x0 + w) if px[x, y] == (255, 255, 255))
            reach = int(130 * scale)
            lit, pup, lightest = [], {}, 0
            for y in range(max(0, int(cy) - reach), min(im.height, int(cy) + reach)):
                for x in range(max(0, int(cx) - reach), min(im.width, int(cx) + reach)):
                    if px[x, y] == (255, 255, 255) and idp[x, y] in iris_rgb and (x < (shot["px"]["left"][0] + shot["px"]["right"][0]) / 2) == (side == "right"):
                        lit.append((x, y))
                    if idp[x, y] in iris_rgb:
                        lightest = max(lightest, min(px[x, y]))
                    if idp[x, y] in pupil_rgb and (x < (shot["px"]["left"][0] + shot["px"]["right"][0]) / 2) == (side == "right"):
                        pup.setdefault(y, []).append(x)
            eye = {"middlePx": [round(cx, 1), round(cy, 1)], "box": [x0, y0, w, h], "at255": at255, "lightestOnIrisOrPupil": lightest}
            if pup:
                widest = max(len(v) for v in pup.values())
                rows = [y for y, v in pup.items() if len(v) >= widest - 1]
                py = sum(rows) / len(rows)
                xs = [x for y in rows for x in pup[y]]
                ppx = (min(xs) + max(xs)) / 2
                eye["pupil"] = {"middlePx": [round(ppx, 1), round(py, 1)], "radiusPx": widest / 2, "radiusMm": round(widest / 2 * MM / scale, 2), "top": min(pup), "bottom": max(pup), "seenPixels": sum(len(v) for v in pup.values())}
            else:
                eye["pupil"] = None
            if lit:
                # Groups of touching pixels (a gap of over 2 pixels parts them), the lowest in the picture first: the
                # key's point is the lowest (a dome of a share of the ball puts it under the ball's own point).
                groups = []
                for p in sorted(lit, key=lambda q: -q[1]):
                    for g in groups:
                        if any(abs(p[0] - q[0]) <= 2 and abs(p[1] - q[1]) <= 2 for q in g):
                            g.append(p)
                            break
                    else:
                        groups.append([p])

                def told(g):
                    lx = sum(p[0] for p in g) / len(g)
                    ly = sum(p[1] for p in g) / len(g)
                    xs, ys = [p[0] for p in g], [p[1] for p in g]
                    t = {"pixels": len(g), "box": [min(xs), min(ys), max(xs) - min(xs) + 1, max(ys) - min(ys) + 1], "middlePx": [round(lx, 1), round(ly, 1)], "inBox": x0 <= lx < x0 + w and y0 <= ly < y0 + h}
                    if eye["pupil"]:
                        t["mm"] = [round((lx - eye["pupil"]["middlePx"][0]) * MM / scale, 2), round((eye["pupil"]["middlePx"][1] - ly) * MM / scale, 2)]
                        t["underTop"] = round((ly - eye["pupil"]["top"]) * MM / scale, 2)
                    return t

                eye["light"] = told(groups[0])
                eye["inBox"] = eye["light"]["inBox"]
                eye["mm"] = eye["light"].get("mm")
                eye["underTop"] = eye["light"].get("underTop")
                eye["more"] = [told(g) for g in groups[1:]]
            else:
                eye["light"] = None
            row["eyes"][side] = eye
        out[shot["name"]] = row
    return out


def main():
    out = {}
    for run in sys.argv[1:]:
        out.update(read(run))
    json.dump(out, sys.stdout, indent=1)
    sys.stdout.write("\n")
    for name, row in out.items():
        said = []
        for side in ("left", "right"):
            e = row["eyes"][side]
            said.append(f"{side}: {e['at255']} at 255 in the box" + (f", light {e['light']['pixels']} px {e['light']['box'][2]} by {e['light']['box'][3]} at {e.get('mm')} mm, in box {e.get('inBox')}, under the pupil's seen top {e.get('underTop')} mm" + "".join(f", MORE {m['pixels']} px at {m.get('mm')}" for m in e["more"]) if e["light"] else f", no light (lightest {e['lightestOnIrisOrPupil']})") + (f", pupil r {e['pupil']['radiusMm']} mm" if e["pupil"] else ", no pupil seen"))
        print(name, "|", " | ".join(said), file=sys.stderr)


if __name__ == "__main__":
    main()
