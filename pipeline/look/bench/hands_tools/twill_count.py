"""How many ribs of the twill cross the cuff's band, read off a picture.

    python3 twill_count.py PICTURE --line X0,Y0,X1,Y1 [--wide 48] [--least 2.0] [--most 12.0]

The line is drawn by hand along the arm across the band, from the hand's side to the sleeve's side. The picture's luma
is read in a strip `wide` px wide about that line; the strongest ripple in it with a period between `least` and `most`
px is the twill. Printed: the ripple's period square to the ribs, the ribs' angle to the line, the period along the
line and across it, where the orange rows of stitches cross the line (as shares of its length) and how wide each
is at half its rise of red over blue, and the count of ribs
between each pair of rows and over the whole line. The count between two rows asks nothing of the picture's scale,
so a picture of ours and an approved picture's copy can be set side by side.

Never hand this a file inside references/approved: copy it to /tmp first.
"""
import argparse
import sys

import numpy as np
from PIL import Image


def strip(rgb, x0, y0, x1, y1, wide, step=0.5):
    """The picture along the line: rows across the line, columns along it, `step` px a sample, bilinear."""
    d = np.array([x1 - x0, y1 - y0], float)
    length = float(np.hypot(*d))
    d /= length
    n = np.array([-d[1], d[0]])
    s = np.arange(0.0, length, step)
    t = np.arange(-wide / 2.0, wide / 2.0, step)
    px = x0 + d[0] * s[None, :] + n[0] * t[:, None]
    py = y0 + d[1] * s[None, :] + n[1] * t[:, None]
    h, w = rgb.shape[:2]
    px = np.clip(px, 0, w - 1.001)
    py = np.clip(py, 0, h - 1.001)
    ix, iy = px.astype(int), py.astype(int)
    fx, fy = (px - ix)[..., None], (py - iy)[..., None]
    out = (rgb[iy, ix] * (1 - fx) * (1 - fy) + rgb[iy, ix + 1] * fx * (1 - fy)
           + rgb[iy + 1, ix] * (1 - fx) * fy + rgb[iy + 1, ix + 1] * fx * fy)
    return out, length, step


def rows_of_stitches(band, step):
    """Where orange rows cross the line: runs along it where red stands over blue, in px from the line's start."""
    red_over_blue = (band[..., 0] / np.maximum(band[..., 2], 1.0)).mean(axis=0)
    on = red_over_blue > 1.0
    found, start = [], None
    for i, v in enumerate(list(on) + [False]):
        if v and start is None:
            start = i
        if not v and start is not None:
            if (i - start) * step >= 1.0:
                found.append((0.5 * (start + i - 1) * step, _wide_at_half(red_over_blue, start, i, step)))
            start = None
    return found


def _wide_at_half(red_over_blue, start, end, step):
    """A row's width in px: where red over blue stands above half its rise over the cloth beside the row."""
    n = len(red_over_blue)
    side = int(round(6.0 / step))
    beside = np.concatenate([red_over_blue[max(0, start - side):max(0, start - side // 2)],
                             red_over_blue[min(n, end + side // 2):min(n, end + side)]])
    if len(beside) == 0:
        return float("nan")
    floor = float(np.median(beside))
    lo, hi = max(0, start - side // 2), min(n, end + side // 2)
    top = float(red_over_blue[lo:hi].max())
    return float((red_over_blue[lo:hi] > 0.5 * (floor + top)).sum() * step)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("picture")
    ap.add_argument("--line", required=True)
    ap.add_argument("--wide", type=float, default=48.0)
    ap.add_argument("--least", type=float, default=2.0)
    ap.add_argument("--most", type=float, default=12.0)
    a = ap.parse_args()
    if "references/approved" in a.picture:
        sys.exit("copy the approved picture to /tmp first")
    rgb = np.asarray(Image.open(a.picture).convert("RGB"), float)
    x0, y0, x1, y1 = (float(v) for v in a.line.split(","))
    band, length, step = strip(rgb, x0, y0, x1, y1, a.wide)
    found = rows_of_stitches(band, step)
    rows = [p for p, _ in found]
    luma = band @ np.array([0.2126, 0.7152, 0.0722])
    orange = (band[..., 0] / np.maximum(band[..., 2], 1.0)) > 0.95
    luma = np.where(orange, np.median(luma), luma)
    luma = luma - luma.mean()
    win = np.outer(np.hanning(luma.shape[0]), np.hanning(luma.shape[1]))
    size = 2048
    spec = np.abs(np.fft.fftshift(np.fft.fft2(luma * win, s=(size, size))))
    fr = np.fft.fftshift(np.fft.fftfreq(size)) / step   # cycles a px
    along, across = np.meshgrid(fr, fr)
    r = np.hypot(along, across)
    spec[(r < 1.0 / a.most) | (r > 1.0 / a.least) | (along < 0)] = 0
    k = np.unravel_index(np.argmax(spec), spec.shape)
    f_along, f_across = abs(float(along[k])), float(across[k])
    over = float(spec[k] / np.median(spec[spec > 0]))
    period = 1.0 / np.hypot(f_along, f_across)
    angle = float(np.degrees(np.arctan2(f_along, abs(f_across))))
    side = "left" if f_across * along[k] > 0 else "right"
    print(f"{a.picture}: line {length:.1f} px, strip {a.wide:.0f} px wide")
    print(f"  ripple: period {period:.2f} px square to the ribs, {over:.0f} times the middle of the spectrum")
    print(f"  ribs stand {angle:.1f} degrees off the line, leaning to the {side} of it going from start to end")
    print(f"  along the line one rib every {1.0 / f_along:.2f} px; across it every "
          f"{(1.0 / abs(f_across)) if f_across else float('inf'):.2f} px")
    print(f"  ribs over the whole line: {length * f_along:.1f}")
    print("  rows of stitches at " + ", ".join(f"{p:.1f} px ({p / length:.3f}), {w:.1f} px wide" for p, w in found))
    for i in range(len(rows)):
        for j in range(i + 1, len(rows)):
            print(f"  ribs between row {i + 1} and row {j + 1}: {(rows[j] - rows[i]) * f_along:.1f} "
                  f"over {rows[j] - rows[i]:.1f} px")


if __name__ == "__main__":
    main()
