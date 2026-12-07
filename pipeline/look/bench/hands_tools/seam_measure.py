#!/usr/bin/env python3
"""How dark and how wide the band reads where the cuff's hem meets the sleeve, on any picture.

    python3 seam_measure.py "FILE|name|x0,y0,x1,y1|sleeve width px" ...

x0,y0 is a point on the cuff and x1,y1 a point on the sleeve, as shares of the picture's width and height; the line
between them crosses the hem squarely. The luma (Rec. 709 on the picture's own 8-bit values) is read along that line
one sample a pixel, each sample the median of 13 pixels laid along the hem (6 to each side), so a rib of the weave or
a tooth of a frayed edge does not stand for the band. The line's own median is the cloth beside the hem.

Printed, for each picture:
  band   the longest run of samples under DARK of the cloth's median, in pixels and as a share of the sleeve's width
  least  the darkest sample over the cloth's median
  most   the lightest sample over the cloth's median (a frayed, turned edge reads here)

A copy of an approved picture is read from /tmp, never from references/approved.
"""
import sys

import numpy as np
from PIL import Image

DARK = 0.70
HALF_ALONG = 6


def luma_of(path):
    a = np.asarray(Image.open(path).convert("RGB")).astype(np.float64)
    return 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]


def sample(lum, x, y):
    h, w = lum.shape
    x = min(max(x, 0.0), w - 1.001)
    y = min(max(y, 0.0), h - 1.001)
    x0, y0 = int(x), int(y)
    fx, fy = x - x0, y - y0
    return (
        lum[y0, x0] * (1 - fx) * (1 - fy)
        + lum[y0, x0 + 1] * fx * (1 - fy)
        + lum[y0 + 1, x0] * (1 - fx) * fy
        + lum[y0 + 1, x0 + 1] * fx * fy
    )


def profile(lum, p0, p1):
    h, w = lum.shape
    ax, ay = p0[0] * w, p0[1] * h
    bx, by = p1[0] * w, p1[1] * h
    length = float(np.hypot(bx - ax, by - ay))
    n = max(2, int(round(length)) + 1)
    dx, dy = (bx - ax) / length, (by - ay) / length
    out = np.zeros(n)
    for i in range(n):
        t = i * length / (n - 1)
        cx, cy = ax + dx * t, ay + dy * t
        out[i] = np.median([sample(lum, cx - dy * k, cy + dx * k) for k in range(-HALF_ALONG, HALF_ALONG + 1)])
    return out


def longest_run(mask):
    best = run = 0
    for m in mask:
        run = run + 1 if m else 0
        best = max(best, run)
    return best


def measure(path, p0, p1, sleeve_px):
    prof = profile(luma_of(path), p0, p1)
    cloth = float(np.median(prof))
    band = longest_run(prof < DARK * cloth)
    return {
        "samples": len(prof),
        "cloth": cloth,
        "band_px": band,
        "band_share": band / sleeve_px,
        "least": float(prof.min()) / cloth,
        "most": float(prof.max()) / cloth,
    }


def main():
    for arg in sys.argv[1:]:
        path, name, line, sleeve = arg.split("|")
        x0, y0, x1, y1 = (float(v) for v in line.split(","))
        m = measure(path, (x0, y0), (x1, y1), float(sleeve))
        print(
            f"{name}: line of {m['samples']} px, cloth's median luma {m['cloth']:.1f}; band under {DARK:.2f} of it "
            f"{m['band_px']} px = {m['band_share']:.4f} of the sleeve's width ({sleeve} px); "
            f"least {m['least']:.3f}, most {m['most']:.3f} of the cloth's"
        )


if __name__ == "__main__":
    main()
