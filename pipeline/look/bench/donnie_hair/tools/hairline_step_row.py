#!/usr/bin/env python3
"""ROW HS (the hairline step's row), read on the file alone, no still:
  HS1  every named row holds --floor texels a mm or more along its worse direction in the colour picture (1.2 by B1847 (2));
  HS2  of the colour texels whose middles lie under the named rows, none is skin colour by the reader mo2's rule (lum over 105 and red over 150).
The named rows are the all-hair rows of the hairline (--rows: "rows" and "rowPlacesMm"); the reader stops if they do not lie on this head within 0.01 mm.
It exits 0 when both are met and 1 when either is not.

  python3 -B hairline_step_row.py --head head.rough.glb --rows rows.json [--json out.json] [--floor 1.2]
"""
import sys, os, json, argparse, hashlib
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo'))
import ear_glbio as g
from hairline_island import stretch, raster, image

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--rows', required=True); ap.add_argument('--json'); ap.add_argument('--floor', type=float, default=1.2); ap.add_argument('--mesh', default='head')
    ap.add_argument('--skinLum', type=float, default=105); ap.add_argument('--skinRed', type=float, default=150); a = ap.parse_args()
    J, B = g.load(a.head); mi, pr = g.mesh(J, B, a.mesh); M = g.read_mesh(J, B, a.mesh); P = M['P'].astype(float) * 1000; T = M['T']; UV = M['UV'].astype(float)
    R = json.load(open(a.rows)); rows = np.array(R['rows'], np.int64)
    off = float(np.abs(P[T[rows]] - np.array(R['rowPlacesMm'], float).reshape(-1, 3, 3)).max()) if rows.max() < len(T) else float('inf')
    if off > 1e-2: print('STOP: the rows of %s do not lie on this head (largest gap %.3f mm)' % (a.rows, off)); sys.exit(2)
    mat = J['materials'][pr['material']]; ci = J['textures'][mat['pbrMetallicRoughness']['baseColorTexture']['index']]['source']; col = np.asarray(image(J, B, ci)).astype(float); S = col.shape[0]
    least, most, ok = stretch(P, T, UV, S); l = least[rows]; part = M.get('part'); allHair = int(sum(bool((part[T[r]].ravel() == 6).all()) for r in rows)) if part is not None else None
    under = np.zeros((S, S), bool)
    for r in rows:
        xs, ys, w = raster(UV[T[r]] * S); k = (xs >= 0) & (xs < S) & (ys >= 0) & (ys < S); under[ys[k], xs[k]] = True
    px = col[under]; lum = 0.2126 * px[:, 0] + 0.7152 * px[:, 1] + 0.0722 * px[:, 2]; skin = (lum > a.skinLum) & (px[:, 0] > a.skinRed)
    hs1 = bool((l >= a.floor).all()); hs2 = int(skin.sum()) == 0
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/hairline_step_row.py', 'head': os.path.basename(a.head), 'headSha256': hashlib.sha256(open(a.head, 'rb').read()).hexdigest(), 'headBytes': os.path.getsize(a.head), 'points': int(len(P)), 'triangles': int(len(T)),
           'rowsFile': os.path.basename(a.rows), 'rows': int(len(rows)), 'rowsAllHair': allHair, 'rowsLargestGapMm': round(off, 4), 'colourPictureSide': int(S),
           'HS1': {'asks': 'every row at %.2f texels a mm or more the worse way' % a.floor, 'rowsUnder': int((l < a.floor).sum()), 'least': round(float(l.min()), 3), 'middle': round(float(np.median(l)), 3), 'most': round(float(l.max()), 3), 'met': hs1},
           'HS2': {'asks': '0 skin texels under the rows (lum over %g and red over %g)' % (a.skinLum, a.skinRed), 'texelsUnderTheRows': int(under.sum()), 'skinTexels': int(skin.sum()), 'darkTexels_lumUnder40': int((lum < 40).sum()),
                   'meanColour': [round(float(v), 1) for v in px.mean(0)] if len(px) else None, 'met': hs2},
           'met': hs1 and hs2}
    if a.json: json.dump(out, open(a.json, 'w'), indent=1)
    print(json.dumps(out, indent=1)); sys.exit(0 if out['met'] else 1)

if __name__ == '__main__': main()
