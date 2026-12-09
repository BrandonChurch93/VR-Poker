#!/usr/bin/env python3
"""rest_box_px.py <folder with the four rest stills and first_rest.record.json>
A FIRST READING AND NO PROOF (lead's B5069 (1) (c)): the px of the mouth's parts' colours between the lips on the
first builder's two pairs of rest stills (pair n's film and the trial "rest lips close"'s film, each from two eyes),
counted inside a box round the lips. The stills were drawn while the machine stood overloaded by two draws side by
side; they come from no clean commit's own record and have been through no gate.

THE COUNT'S RULE. (1) The still is read as RGB, 1280 by 720. (2) Only the px inside the eye's box are counted; the
boxes are this tool's own, laid by hand round the lips on these stills (x0, y0, x1, y1, the last column and row not
counted): the seat's eye 520, 440, 650, 510; faceFront 230, 360, 350, 420. (3) outline_px.py's colour tests, copied
as they stand at d5206ac3: blue (the skin the head file names behind the lips) b - r > 16 and b - g > 8; red (upper
teeth) r - g > 110 and r - b > 110 and not (r > 150 and b > 150); green (lower teeth) g - r > 40 and g - b > 60;
magenta (gums) r > 150 and b > 150 and g < 110 and not blue; yellow (tongue) r > 180 and g > 170 and b < 140; white
(lining) r > 225 and g > 205 and b > 205 and |g - b| < 12; the skin's flat grey: each channel within 3 of 208, 191,
191. (4) A PART'S PX BETWEEN THE LIPS is a px of red, green, magenta or white with the flat grey or the blue above it
and below it in its column inside the box. Yellow is printed and not counted as a part: in the faceFront box the
only yellow px are the toothpick's wood at the box's right edge, which is no part of the mouth. (5) Printed for each
still: px by colour, the part's px between the lips with their columns (all parts together, then each colour's own
columns) and their box, and the px that pass no test.
(6) Printed for each eye: the px that differ between pair n's still and the trial's over the whole still.
No head's-own-px mask is laid: the box holds the head, the room behind it and the toothpick, and the tests in (4)
ask for skin or blue above and below. Writes "zero +changes" only when git status is empty."""
import json, os, subprocess, sys
import numpy as np
from PIL import Image
BOX = {"cam": (520, 440, 650, 510), "faceFront": (230, 360, 350, 420)}; HERE = os.path.dirname(os.path.abspath(__file__))
git = lambda *a: subprocess.run(["git", "-C", HERE] + list(a), capture_output=True, text=True).stdout.strip()


def tests(F):
    r, g, b = F[..., 0], F[..., 1], F[..., 2]; blue = (b - r > 16) & (b - g > 8)
    return {"red": (r - g > 110) & (r - b > 110) & ~((r > 150) & (b > 150)), "green": (g - r > 40) & (g - b > 60), "magenta": (r > 150) & (b > 150) & (g < 110) & ~blue,
            "yellow": (r > 180) & (g > 170) & (b < 140), "white": (r > 225) & (g > 205) & (b > 205) & (abs(g - b) < 12), "blue": blue, "grey": (abs(F - np.array([208, 191, 191])) <= 3).all(2)}


def main():
    d = sys.argv[1]; rec = json.load(open(os.path.join(d, "first_rest.record.json"))); dirty = git("status", "--porcelain")
    print("rest_box_px.py at %s, %s, headMirrored false. A FIRST READING AND NO PROOF." % (git("rev-parse", "HEAD"), "zero +changes" if not dirty else "+changes"))
    print("the stills: %s; tier %s; size %s; tick %s; %s" % (rec["how"], rec["tier"], rec["size"], rec["tick"], rec["state"]))
    print(__doc__[__doc__.index("THE COUNT'S RULE."):__doc__.index("Writes \"zero")].rstrip())
    for eye, x in rec["eyes"].items(): print("the eye %s: from %s, aim %s, %s degrees; %s" % (eye, x["from"], x["aim"], x["fov"], x["says"]))
    for eye, (x0, y0, x1, y1) in BOX.items():
        Fs = []
        for who in ("pair_n", "trial"):
            p = os.path.join(d, "%s.film.%s.rest.png" % (who, eye)); F = np.asarray(Image.open(p).convert("RGB")).astype(int); Fs.append(F); C = F[y0:y1, x0:x1]; k = tests(C); cover = k["grey"] | k["blue"]
            acc = np.logical_or.accumulate; between = acc(cover, 0) & acc(cover[::-1], 0)[::-1]; part = (k["red"] | k["green"] | k["magenta"] | k["white"]) & between; ys, xs = np.nonzero(part); none = ~np.any(list(k.values()), 0)
            print("%-9s | %-6s | box x %d to %d, y %d to %d | px by colour: %s; px that pass no test: %d" % (eye, who.replace("_", " "), x0, x1 - 1, y0, y1 - 1, {n: int(m.sum()) for n, m in k.items() if m.any()}, int(none.sum())))
            print("%-9s | %-6s | a part's px between the lips: %d%s" % (eye, who.replace("_", " "), int(part.sum()), " in %d columns, x %d to %d, y %d to %d: %s" % (len(np.unique(xs)), xs.min() + x0, xs.max() + x0, ys.min() + y0, ys.max() + y0, {n: "%d px in %d columns" % (int((k[n] & part).sum()), len(np.unique(np.nonzero(k[n] & part)[1]))) for n in ("red", "green", "magenta", "white") if (k[n] & part).any()}) if len(ys) else ""))
        dd = (Fs[0] != Fs[1]).any(2); ys, xs = np.nonzero(dd)
        print("%-9s | px that differ between pair n's still and the trial's, whole still: %d%s" % (eye, int(dd.sum()), ", x %d to %d, y %d to %d" % (xs.min(), xs.max(), ys.min(), ys.max()) if len(ys) else ""))


main()
