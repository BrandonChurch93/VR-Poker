"""How the light falls on the two halves of a pair (F1's rest tile left, the render right):
the mean of red, green and blue (0 to 255) in the same patches of skin on both halves.

    python3 pipeline/heads/sal/measure_light.py --pair <pack>/rest_front_pair.png \
        [--side-pair <pack>/rest_side_pair.png] [--laugh-pair <pack>/laugh_front_pair.png]

The patches, in pixels of a 600 x 680 half [x0, x1, y0, y1]; "left" is the viewer's left:
  foreheadLeft   [170, 210, 150, 180]    foreheadMiddle [280, 320, 150, 180]    foreheadRight [390, 430, 150, 180]
  cheekLeft      [155, 195, 315, 355]    cheekRight     [405, 445, 315, 355]
  jawLeft        [210, 250, 465, 505]    jawRight       [350, 390, 465, 505]
  chinPad        [280, 320, 455, 495]    underChin      [280, 320, 515, 540]
  sideJaw        [315, 365, 395, 445]    (on --side-pair)
  laughUpperTeeth: brightest low-saturation upper-mouth teeth pixels (on --laugh-pair)
"""
import argparse, json
import numpy as np
from PIL import Image

PATCHES = {
    "foreheadLeft":   [170, 210, 150, 180],
    "foreheadMiddle": [280, 320, 150, 180],
    "foreheadRight":  [390, 430, 150, 180],
    "cheekLeft":      [155, 195, 315, 355],
    "cheekRight":     [405, 445, 315, 355],
    "jawLeft":        [210, 250, 465, 505],
    "jawRight":       [350, 390, 465, 505],
    "chinPad":        [280, 320, 455, 495],
    "underChin":      [280, 320, 515, 540],
}

SIDE_PATCHES = {
    "sideJaw": [315, 365, 395, 445],
}


def _patch_stats(arr):
    flat = arr.reshape(-1, 3)
    return [round(float(v), 1) for v in flat.mean(0)] + [round(float(flat.mean()), 1)]


def _teeth_stats(half):
    sub = half[395:465, 240:335]
    sat = sub[:, :, 0] - sub[:, :, 2]
    lum = sub.mean(axis=2)
    mask = (sat < 52) & (lum > 105)
    cand = sub[mask]
    if len(cand) < 20:
        cand = sub[lum > np.percentile(lum, 80)]
    else:
        cand = cand[cand.mean(axis=1) >= np.percentile(cand.mean(axis=1), 50)]
    return _patch_stats(cand)


def read(path, side_path=None, laugh_path=None):
    im = np.asarray(Image.open(path).convert("RGB")).astype(float)
    W = im.shape[1] - 600
    out = {}
    for name, off in (("F1", 0), ("render", W)):
        out[name] = {
            k: _patch_stats(im[y0:y1, off + x0:off + x1])
            for k, (x0, x1, y0, y1) in PATCHES.items()
        }

    if side_path:
        sim = np.asarray(Image.open(side_path).convert("RGB")).astype(float)
        sW = sim.shape[1] - 600
        for name, off in (("F1", 0), ("render", sW)):
            for k, (x0, x1, y0, y1) in SIDE_PATCHES.items():
                out[name][k] = _patch_stats(sim[y0:y1, off + x0:off + x1])

    if laugh_path:
        lim = np.asarray(Image.open(laugh_path).convert("RGB")).astype(float)
        lW = lim.shape[1] - 600
        for name, off in (("F1", 0), ("render", lW)):
            out[name]["laughUpperTeeth"] = _teeth_stats(lim[:, off:off + 600])

    f, r = out["F1"], out["render"]
    keys = list(f.keys())
    out["renderOverF1"] = {k: round(r[k][3] / f[k][3], 3) for k in keys}
    out["rightOverLeftForehead"] = {
        "F1": round(f["foreheadRight"][3] / f["foreheadLeft"][3], 3),
        "render": round(r["foreheadRight"][3] / r["foreheadLeft"][3], 3),
    }
    f_fc = f["foreheadMiddle"][3] / f["chinPad"][3]
    r_fc = r["foreheadMiddle"][3] / r["chinPad"][3]
    f_fcr = f["foreheadMiddle"][0] / f["chinPad"][0]
    r_fcr = r["foreheadMiddle"][0] / r["chinPad"][0]
    out["foreheadOverChinPad"] = {
        "F1": round(f_fc, 3),
        "render": round(r_fc, 3),
        "renderOverF1": round(r_fc / f_fc, 3),
        "F1_red": round(f_fcr, 3),
        "render_red": round(r_fcr, 3),
        "renderOverF1_red": round(r_fcr / f_fcr, 3),
    }
    return out


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--pair", required=True)
    ap.add_argument("--side-pair", default=None)
    ap.add_argument("--laugh-pair", default=None)
    args = ap.parse_args()
    print(json.dumps(read(args.pair, args.side_pair, args.laugh_pair), indent=1))
