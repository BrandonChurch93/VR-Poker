"""angle_to_film.py: the rough skin's shaded normal against film's from the seat at 3x on the page, and the outline.

    python3 angle_to_film.py ROUGH_DIR FILM_DIR [ROUGH_DIR_BEFORE]

Reads what seat_page_measure.mjs wrote (`<tier>.<face>.seat3x.normals.png`, `.skin.png`, `.solo.png`; faces `rest` and
`laughPeak`; both tiers drawn with ONE aim, given by hand with --aim: the two files' boxes differ by the hair, and an aim
found from each box sets the two pictures 17 mm apart, MEASURED). The angle is read on pixels that are skin in both
pictures: the middle, the mean, 9 in 10 and 99 in 100, in degrees; a grey picture of it (white is 20 degrees or more) is
written beside the rough pictures. The outline: pixels of the head drawn alone that differ, rough against film, and
rough against the rough of ROUGH_DIR_BEFORE where one is given. The measure and its file names are Vince's builder's
(agent/head-vince, nang.py and ov.py), taken with his leave.
"""
import json, sys
import numpy as np
from PIL import Image

FACES = ("rest", "laughPeak")


def load(d, t, face):
    n = np.asarray(Image.open(f"{d}/{t}.{face}.seat3x.normals.png").convert("RGB")).astype(float) / 255 * 2 - 1
    n /= np.maximum(np.linalg.norm(n, axis=2, keepdims=True), 1e-6)
    s = np.asarray(Image.open(f"{d}/{t}.{face}.seat3x.skin.png").convert("L")) > 127
    return n, s


def solo(d, t, face):
    return np.asarray(Image.open(f"{d}/{t}.{face}.seat3x.solo.png").convert("L")) > 127


def main():
    rd, fd = sys.argv[1], sys.argv[2]
    bd = sys.argv[3] if len(sys.argv) > 3 else None
    out = {}
    for face in FACES:
        a, sa = load(rd, "rough", face)
        b, sb = load(fd, "film", face)
        m = sa & sb
        ang = np.degrees(np.arccos(np.clip((a * b).sum(2), -1, 1)))
        v = ang[m]
        row = dict(skinPixelsInBoth=int(m.sum()), roughSkinPixels=int(sa.sum()), filmSkinPixels=int(sb.sum()),
                   angleToFilmDeg=dict(middle=round(float(np.median(v)), 2), mean=round(float(v.mean()), 2), nineInTen=round(float(np.percentile(v, 90)), 2), ninetyNineIn100=round(float(np.percentile(v, 99)), 2)))
        g = np.clip(ang / 20 * 255, 0, 255).astype(np.uint8)
        im = np.stack([g, g, g], 2)
        im[~m] = (0, 0, 60)
        Image.fromarray(im).save(f"{rd}/angle_to_film.{face}.png")
        R, F = solo(rd, "rough", face), solo(fd, "film", face)
        row["outline"] = dict(headPixelsRough=int(R.sum()), headPixelsFilm=int(F.sum()), roughAgainstFilmPixelsThatDiffer=int((R ^ F).sum()), overlapWithFilm=round(float((R & F).sum() / (R | F).sum()), 5))
        if bd:
            row["outline"]["roughAgainstTheRoughBeforePixelsThatDiffer"] = int((R ^ solo(bd, "rough", face)).sum())
        out[face] = row
    print(json.dumps(out, indent=1))


main()
