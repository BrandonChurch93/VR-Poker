#!/usr/bin/env python3
"""far_band_row_known.py <out json> [<another far_band_row.py to read with>]

far_band_row.py read on a made-up picture of known colours (lead's B3533 (3): the reader's colour fault is mended with
a row red first on a made-up picture of known colours). The picture is made here, 200 by 120 px, twice: once with the
skin before the line painted as holes.mjs paints it (188, 188, 188) and once as far_frame.sh's paint comes off the page
(whose_px.py's own paintSkin). In both, the upper row of teeth (255, 0, 0) stands in 100 columns, 10 px tall. Over it:
in 40 columns 5 px of the skin behind the lips (0, 0, 255), drawn dark; in 30 columns 3 px of the skin before the line
drawn dark (Lum 20); in 30 columns the lit lip (Lum 150) stands directly on the teeth. So the known answer is: 100
columns hold the upper row, 100 are read, 70 hold px of the head's own, 290 px in all (200 behind the lips, 90 before
the line), 4.14 px tall on the mean and 5 at the most, against teeth 10 px tall.

THE ROW: the reader reads exactly those numbers on both pictures (on the first one with the still's own paintSkin
named, as band_stills.json names it). With a second word the same pictures are read with that file instead of the
tree's (a far_band_row.py of another commit, laid outside the tree); a reader that takes no paintSkin is given none.
Writes "zero +changes" only when git status is empty."""
import importlib.util, json, os, subprocess, sys, tempfile
import numpy as np
from PIL import Image
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import whose_px as W
KNOWN = {"columnsWithTheUpperRow": 100, "columnsRead": 100, "columnsThatHoldPxOfTheHeadsOwn": 70, "theHeadsOwnPx": 290, "tallMeanPx": 4.14, "tallGreatestPx": 5, "theTeethsOwnHeightInThoseColumnsMeanPx": 10.0,
         "pxByPart": {"theHeadsSkinBehindTheLips": 200, "theHeadsSkinBeforeTheLine": 90}}
SKINS = {"asHolesMjsPaintsIt": [188, 188, 188], "asFarFramesPaintComesOffThePage": list(W.K["paintSkin"])}


def make(folder, skin):
    P = np.zeros((120, 200, 3), np.uint8); A = np.zeros((120, 200, 3), np.uint8); P[:, :] = (90, 60, 30); A[:, :] = (60, 50, 40)      # the room: no part's colour
    P[0:80, 10:130] = skin; A[0:80, 10:130] = (150, 150, 150)                     # the lip, lit
    P[80:90, 20:120] = (255, 0, 0); A[80:90, 20:120] = (200, 200, 190)            # the upper row
    P[75:80, 20:60] = (0, 0, 255); A[75:80, 20:60] = (20, 20, 20)                 # the skin behind the lips, dark
    A[77:80, 60:90] = (20, 20, 20)                                                # the skin before the line, dark
    os.makedirs(os.path.join(folder, "lit"), exist_ok=True); os.makedirs(os.path.join(folder, "paint"), exist_ok=True)
    Image.fromarray(A).save(os.path.join(folder, "lit", "known_film.png")); Image.fromarray(P).save(os.path.join(folder, "paint", "known_film.png"))


def main():
    outp = sys.argv[1]; other = sys.argv[2] if len(sys.argv) > 2 else None; git = lambda *a: subprocess.run(["git", "-C", HERE] + list(a), capture_output=True, text=True).stdout.strip()
    path = other or os.path.join(HERE, "far_band_row.py"); spec = importlib.util.spec_from_file_location("reader_under_test", path); R = importlib.util.module_from_spec(spec); spec.loader.exec_module(R)
    takes = "skin" in R.tier.__code__.co_varnames[:R.tier.__code__.co_argcount]
    rec = {"what": __doc__.split("\n\n")[1].replace("\n", " "), "commit": git("rev-parse", "HEAD"), "changes": "zero +changes" if not git("status", "--porcelain") else "+changes", "headMirrored": False,
           "theReader": {"file": "the tree's far_band_row.py" if not other else "another far_band_row.py, laid outside the tree", "blob": git("hash-object", path), "bytes": os.path.getsize(path), "takesAStillsOwnPaintSkin": takes},
           "theKnownAnswer": KNOWN, "pictures": {}}
    bad = []
    with tempfile.TemporaryDirectory(dir="/dev/shm" if os.path.isdir("/dev/shm") else None) as d:
        for nm, skin in SKINS.items():
            f = os.path.join(d, nm); make(f, skin); a = ("lit/known_%s.png", "paint/known_%s.png", False) + ((skin,) if takes else ())
            r = R.tier(f, "film", *a); diff = {k: [v, r.get(k)] for k, v in KNOWN.items() if r.get(k) != v}
            rec["pictures"][nm] = {"theSkinBeforeTheLineIsPainted": skin, "read": {k: r.get(k) for k in KNOWN}, "differsFromTheKnownAnswer [known, read]": diff}
            if diff: bad.append("%s: the reader reads %d of the %d columns that hold the upper row and finds px of the head's own in %d of them, %d px, against the known 100 read, 70 holding, 290 px" % (nm, r["columnsRead"], r["columnsWithTheUpperRow"], r["columnsThatHoldPxOfTheHeadsOwn"], r["theHeadsOwnPx"]))
            print("far_band_row_known", nm, json.dumps(rec["pictures"][nm]["read"]))
    rec["bar"] = "the known answer, every number, on both pictures"; rec["met"] = not bad; rec["notMet"] = bad; json.dump(rec, open(outp, "w"), indent=1)
    print("far_band_row_known: " + ("met" if not bad else "NOT MET: " + "; ".join(bad)))


if __name__ == "__main__": main()
