#!/usr/bin/env python3
"""iris_lab.py: the colour of a disc of an eye in a picture, as CIE Lab (D65, from sRGB), the pupil left out (pipeline/heads/donnie/tripo; B1619 (6)).

   python3 iris_lab.py --read NAME=PICTURE:cx,cy,r[:inner,outer] [--read ...] --report out.json

   cx,cy,r: the disc's middle and radius in the picture's px (said by the caller, who looked). The px read are those whose distance from
   the middle lies between inner and outer shares of r (0.55 and 0.9 unless said), so a pupil in the middle and the rim are left out.
   The colour is the median of each of R, G, B over those px (a highlight or a lash does not move a median much), then that colour as Lab;
   the row also carries the median of L, of a and of b each taken over the px themselves. It reads only. No score."""
import argparse, json, numpy as np
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('--read', action='append', required=True); ap.add_argument('--report'); a = ap.parse_args()
def lab(rgb):
    c = np.asarray(rgb, np.float64) / 255.0; c = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    M = np.array([[0.4124564, 0.3575761, 0.1804375], [0.2126729, 0.7151522, 0.0721750], [0.0193339, 0.1191920, 0.9503041]]); xyz = c @ M.T / np.array([0.95047, 1.0, 1.08883])
    f = np.where(xyz > 216 / 24389, np.cbrt(xyz), (24389 / 27 * xyz + 16) / 116); return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)
rows = []
for r in a.read:
    name, rest = r.split('=', 1); parts = rest.split(':'); path = parts[0]; cx, cy, rad = [float(v) for v in parts[1].split(',')]; inner, outer = ([float(v) for v in parts[2].split(',')] if len(parts) > 2 else (0.55, 0.9))
    im = np.asarray(Image.open(path).convert('RGB')).astype(np.float64); H, W = im.shape[:2]; yy, xx = np.mgrid[0:H, 0:W]; rho = np.hypot(xx + 0.5 - cx, yy + 0.5 - cy) / rad
    px = im[(rho >= inner) & (rho <= outer)]; med = np.median(px, axis=0); L = lab(px)
    row = {'name': name, 'picture': path, 'discPx': [cx, cy, rad], 'sharesOfTheRadiusRead': [inner, outer], 'pxRead': int(len(px)), 'medianRgb255': [round(float(v), 1) for v in med],
           'labOfTheMedianColour': [round(float(v), 2) for v in lab(med)], 'medianOfEachOfLab': [round(float(v), 2) for v in np.median(L, axis=0)]}
    rows.append(row); print(name, 'px', row['pxRead'], 'rgb', row['medianRgb255'], 'Lab', row['labOfTheMedianColour'])
if a.report: json.dump({'tool': 'pipeline/heads/donnie/tripo/iris_lab.py', 'rows': rows}, open(a.report, 'w'), indent=1)
