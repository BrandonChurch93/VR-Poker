"""The mean colour of the whole hair, grooves and ridges together (B905 (1)).

    python3 pipeline/look/bench/donnie_hair/tools/hair_colour.py --renders <folder of render3x.sh, film, front> \
        --game <still from the seat in the game's light, 1920 x 1080, aim 0.999,1.345,-0.205, fov 9.6> --out <file.json> [--debug <folder>]

Front pair: ONE mask for both pictures = the pixels that are hair on the sheet's copy AND on my render (measure.py's
hair rule), 40 mm or more over the eye line (so no brow, eye or moustache), without the forehead's window (within
92 mm of the middle and under 112 mm, where fringe locks and skin lie between each other: the fringe is NOT in the
mask), shrunk by 4 px so that no edge pixel is in it.
Game's-light still: another camera, so the same pixels cannot be used; the mask there is two hand-set shapes that lie
wholly inside the hair on that still (the roll over the fringe, and the side over the ear), given below in pixels.
Each colour is the plain mean of the picture's own 8-bit values (sRGB), and the same mean taken in linear light and
turned back to sRGB.
"""
import argparse
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import measure as M  # noqa: E402

GAME_SHAPES = {"roll": [(660, 16), (1500, 16), (1500, 80), (660, 80)],
               "side": [(1625, 290), (1765, 400), (1780, 600), (1705, 600), (1690, 420)]}


def lin(c):
    c = c / 255.0
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def enc(c):
    return 255.0 * np.where(c <= 0.0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - 0.055)


def colour(a, m):
    px = a[m]
    luma = px @ np.array([0.2126, 0.7152, 0.0722])
    lo, mid, hi = (float(np.percentile(luma, q)) for q in (10, 50, 90))
    light = px[luma >= hi]; dark = px[luma <= lo]
    return dict(pixels=int(m.sum()), meanSrgb=[round(float(v), 1) for v in px.mean(0)],
                meanInLinearLightAsSrgb=[round(float(v), 1) for v in enc(lin(px).mean(0))],
                # the mean alone hides how the lightness is shared out between ridges and grooves: the same mean can
                # be lighter ridges over darker grooves
                lumaAt10_50_90In100=[round(lo, 1), round(mid, 1), round(hi, 1)],
                lightestTenthMeanSrgb=[round(float(v), 1) for v in light.mean(0)],
                darkestTenthMeanSrgb=[round(float(v), 1) for v in dark.mean(0)])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--renders", required=True); ap.add_argument("--game", default=""); ap.add_argument("--out", required=True)
    ap.add_argument("--sheets", default="/tmp/ref"); ap.add_argument("--debug", default="")
    ap.add_argument("--tier", default="film")                               # which head the renders are of: names the row
    a = ap.parse_args()
    shots = json.load(open(os.path.join(a.renders, "shots3x.json")))
    px = shots["pxPerMm"]; v = shots["views"]["front"]
    rec = json.load(open(os.path.join(a.renders, "front.json")))
    mine = Image.open(os.path.join(a.renders, "front.png")).convert("RGB")
    sheet = M.cp.panel(a.sheets, "F3_rest", px, v["frameMm"], v["centreMm"][1]).convert("RGB")
    ms, mm = M.hair_mask(sheet)[0], M.hair_mask(mine)[0]
    both = ms & mm
    rows = np.arange(both.shape[0])[:, None]
    both &= rows < rec["eyeRow"] - 40.0 * px
    cols = np.arange(both.shape[1])[None, :]
    window = (np.abs(cols - both.shape[1] / 2.0) < 92.0 * px) & (rows > rec["eyeRow"] - 112.0 * px)
    both &= ~window                                                           # the forehead's window, where fringe locks and skin lie between each other
    both = np.asarray(Image.fromarray((both * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(9))) > 0
    out = dict(mask="hair on the sheet's copy AND on my " + a.tier + " render (measure.py's rule), 40 mm or more over the eye line, without the forehead's window (within 92 mm of the middle, under 112 mm; the fringe is not in it), shrunk 4 px; %.0f px a mm" % px,
               samples=rec.get("samples"), sheetF3Rest=colour(np.asarray(sheet).astype(float), both),
               **{a.tier + "ProofLight": colour(np.asarray(mine).astype(float), both)})
    if a.debug:
        os.makedirs(a.debug, exist_ok=True)
        for nm, im in (("sheet", sheet), ("mine", mine)):
            arr = np.asarray(im).copy(); arr[~both] = arr[~both] // 4
            Image.fromarray(arr).save(os.path.join(a.debug, "colour.mask.%s.jpg" % nm), quality=85)
    if a.game:
        g = Image.open(a.game).convert("RGB")
        mk = Image.new("L", g.size, 0); d = ImageDraw.Draw(mk)
        for pts in GAME_SHAPES.values():
            d.polygon(pts, fill=255)
        gm = np.asarray(mk) > 0
        out["gameLight"] = dict(still=os.path.basename(a.game), shapesPx=GAME_SHAPES,
                                note="another camera: not the same pixels; two hand-set shapes wholly inside the hair on this still", **colour(np.asarray(g).astype(float), gm))
        if a.debug:
            arr = np.asarray(g).copy(); arr[~gm] = arr[~gm] // 3
            Image.fromarray(arr).save(os.path.join(a.debug, "colour.mask.game.jpg"), quality=85)
    json.dump(out, open(a.out, "w"), indent=1)
    print(json.dumps(out, indent=1))


if __name__ == "__main__":
    main()
