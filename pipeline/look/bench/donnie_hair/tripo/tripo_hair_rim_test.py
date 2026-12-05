"""Test (B1093 (1)): from the front, no pixel has for its nearest triangle a rim triangle that faces the camera through the open inside.

    python3 tripo_hair_rim_test.py [--pieces <folder> --out <json>]

The camera is tripo_hair_views.py's front one (tripo_hair_seen.py's z-buffer). THROUGH THE OPEN INSIDE: the rim triangle's middle lies
behind z -0.02 of the file's frame. First a made-up piece (a back wall facing away with a rim strip under it facing the camera) to show
the count finds the strip and reads 0 with it left out. Then, with --pieces, the six pieces: 0 such pixels in the whole picture, and for
Donnie 0 pixels of any rim triangle facing the camera in the band 149 to 163 mm under his eye line (the thin wavy line's rows).
The rim's triangles in front of z -0.02 (the front hairline's own) are counted and named, not tested. Exit 1 on any failure.
"""
import sys, os, json
import numpy as np
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tripo_hair_seen import seen, band_rows, rim_behind

MEN = dict(donnie=(529.262, [-0.0012, 0.51888, 0.2268]), vince=(477.0, [0.0, 0.6083, 0.2166]), sal=(535.0, [0.0, 0.492, 0.249]))   # mm to a unit and the eye, as the views were drawn
BEHIND = -0.02; fails = []


def check(ok, what):
    print(("ok   " if ok else "FAIL ") + what); fails.append(what) if not ok else None


# made-up: a wall at z -0.2 wound to face away from the camera, a strip under it wound to face the camera
co = np.array([[-0.1, 0.1, -0.2], [0.1, 0.1, -0.2], [0.1, -0.1, -0.2], [-0.1, -0.1, -0.2], [-0.1, -0.12, -0.19], [0.1, -0.12, -0.19]], float)
wall = [[0, 1, 2], [0, 2, 3]]; strip = [[3, 5, 2], [3, 4, 5]]; tri = np.array(wall + strip)
k, ids, _ = seen(co, tri, 2, 500.0, [0, 0, 0.2]); n = int(rim_behind(co, tri, k, ids, BEHIND).sum())
check(int((k == 3).sum()) > 0 and n > 0, "made-up piece: the wall reads as facing away and the strip under it is counted (%d px)" % n)
k, ids, _ = seen(co, np.array(wall), 2, 500.0, [0, 0, 0.2]); check(int((k == 1).sum()) == 0, "made-up piece: with the strip left out the count is 0")

a = sys.argv[1:]; arg = dict(zip(a[0::2], a[1::2])); rows = {}
if "--pieces" in arg:
    for name, (mm, eye) in MEN.items():
        for tier in ("film", "rough"):
            z = np.load("%s/%s_hair.%s.npz" % (arg["--pieces"], name, tier)); co = z["co"].astype(float); tri = z["tri"].reshape(-1, 3); r = int(z["trianglesBeforeTheRim"])
            k, ids, _ = seen(co, tri, r, mm, eye); rb = rim_behind(co, tri, k, ids, BEHIND); row = dict(trianglesOfTheRim=int(len(tri) - r), pixelsOfTheRimSeenThroughTheOpenInside=int(rb.sum()), pixelsOfTheRimInFrontOfThatZ_notTested=int((k == 1).sum() - rb.sum()))
            check(int(rb.sum()) == 0, "%s %s: 0 pixels with a rim triangle behind z %.2f facing the camera nearest (rim %d triangles)" % (name, tier, BEHIND, len(tri) - r))
            if name == "donnie":
                b = int((k[band_rows(k.shape[0], 1.5, 149, 163)] == 1).sum()); row["pixelsOfAnyRimFacingTheCameraInTheBand149to163"] = b
                check(b == 0, "donnie %s: 0 pixels in the band 149 to 163 mm under the eye line with a rim triangle facing the camera nearest" % tier)
            rows[name + "." + tier] = row; print("     %s %s: %d px of the front hairline's own rim face the camera (not tested)" % (name, tier, row["pixelsOfTheRimInFrontOfThatZ_notTested"]))
    if "--out" in arg: json.dump(dict(what="B1093 (1): the rim seen from the front through the open inside, each piece as it stands in --pieces", behindZ=BEHIND, failures=fails, pieces=rows), open(arg["--out"], "w"), indent=1)
print("FAILED %d" % len(fails) if fails else "PASSED"); sys.exit(1 if fails else 0)
