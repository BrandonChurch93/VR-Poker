#!/usr/bin/env python3
"""upper_lips_lower_edge_over_the_teeth_dip_at_the_middle.py (B5719 (3)): both readers of sheet m502 name the upper lip's lower edge nearly
straight on the cells where the copy's dips in the middle. How many px is the copy's dip, and the standing film's by the same rule?

    python3 -B upper_lips_lower_edge_over_the_teeth_dip_at_the_middle.py --picture P.png --box x0,y0,x1,y1 --rows ya,yb [--run 5] [--says TEXT] [--out r.json]

The picture: a still of the page at the laugh's peak from the seat, or a COPY of the approved picture F3 lying outside the tree (never the
approved file itself). Rule, on the picture's own px inside --box (the mouth: the upper teeth in it, the lower teeth under them):
  - a tooth-like px: R - G at or under 40 and Lum (0.2126 R + 0.7152 G + 0.0722 B) at or over 100 (the skin and the lip stand over 40
    in R - G; a first rule by (G - B) / (R - G) took lit skin for tooth on the page's still and is not used);
  - the edge on a column = the first row of --rows (ya to yb, set by eye round the tooth tops and given) that begins --run tooth-like
    px in a row and has no tooth-like px right above it (where the upper teeth begin under the lip; a dark line between lip and teeth
    falls to the lip). A column with no such row has no edge;
  - the upper teeth's columns = from the first to the last column of the box with an edge; W = that width in columns; the middle =
    its middle column;
  - the edge is smoothed by the median of 5 columns, the columns with no edge left out (the gaps between teeth);
  - the middle's row = the median of the edge on the columns within 0.10 W of the middle; beside = the mean of the two medians of the edge
    on the columns from 0.25 W to 0.35 W to each side of the middle;
  - dip = the middle's row less beside, in px (over 0: the edge at the middle stands LOWER than beside it), and over W.
Also printed: the edge's median row in ten equal slices of W, from the picture's left. The tool has no bar and says nothing of how the
lip looks. No file is changed.
"""
import argparse, hashlib, json, os, subprocess, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
ap = argparse.ArgumentParser(); ap.add_argument('--picture', required=True); ap.add_argument('--box', required=True); ap.add_argument('--run', type=int, default=5)
ap.add_argument('--rows', required=True); ap.add_argument('--says', default=''); ap.add_argument('--out'); a = ap.parse_args()
if 'references/approved' in os.path.realpath(a.picture): sys.exit('not the approved file itself: a copy outside the tree')
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); x0, y0, x1, y1 = [int(v) for v in a.box.split(',')]
P = np.asarray(Image.open(a.picture).convert('RGB')).astype(np.float64)[y0:y1, x0:x1]; R, G, B = P[..., 0], P[..., 1], P[..., 2]
tooth = (R - G <= 40) & (P @ np.array([0.2126, 0.7152, 0.0722]) >= 100)
edge = np.full(tooth.shape[1], -1); ra, rb = [int(v) - y0 for v in a.rows.split(',')]
for x in range(tooth.shape[1]):
    c = tooth[:, x]
    for y in range(max(ra, 1), min(rb, len(c) - a.run) + 1):
        if c[y:y + a.run].all() and not c[y - 1]: edge[x] = y; break
have = np.nonzero(edge >= 0)[0]
if have.size < 20: sys.exit('no upper teeth found in the rows given')
c0, c1 = int(have[0]), int(have[-1]) + 1; W = c1 - c0
e = edge[c0:c1].astype(np.float64); e[e < 0] = np.nan; sm = np.array([np.nanmedian(e[max(0, i - 2):i + 3]) if np.isfinite(e[max(0, i - 2):i + 3]).any() else np.nan for i in range(W)]); mid = (W - 1) / 2.0; xs = np.arange(W) - mid
med = lambda m: float(np.nanmedian(sm[m])); middle = med(np.abs(xs) <= 0.10 * W); left = med((xs <= -0.25 * W) & (xs >= -0.35 * W)); right = med((xs >= 0.25 * W) & (xs <= 0.35 * W))
dip = middle - (left + right) / 2.0
if not np.isfinite(dip) or not np.isfinite(sm).all(): sys.exit('a stretch of the upper teeth has no edge: give a box that holds the upper teeth alone')
slices = [round(float(np.nanmedian(sm[int(round(i * W / 10.0)):max(int(round(i * W / 10.0)) + 1, int(round((i + 1) * W / 10.0)))])) + y0, 1) for i in range(10)]
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/upper_lips_lower_edge_over_the_teeth_dip_at_the_middle.py', says=a.says,
           checkout=dict(commit=subprocess.run(['git', 'rev-parse', 'HEAD'], capture_output=True, text=True, cwd=HERE).stdout.strip(),
                         filesThatDifferFromTheCommit=len([l for l in subprocess.run(['git', 'status', '--short'], capture_output=True, text=True, cwd=HERE).stdout.splitlines() if l.strip()])),
           picture=dict(file=os.path.basename(a.picture), sha256=sha(a.picture)), box=[x0, y0, x1, y1], run=a.run,
           upperTeethsColumns=[c0 + x0, c1 - 1 + x0], widthWPx=W, middleColumn=round(mid + c0 + x0, 1),
           edgeRow=dict(atTheMiddle=middle + y0, besideAtThePicturesLeft=left + y0, besideAtThePicturesRight=right + y0),
           dipPx=round(dip, 2), dipOverW=round(dip / W, 4), edgesMedianRowInTenSlicesOfWFromThePicturesLeft=slices,
           columnsWithNoEdge=int(np.isnan(e).sum()), rows=[ra + y0, rb + y0], edgeRowByColumn=[(int(v) + y0 if np.isfinite(v) else None) for v in e])
if a.out: json.dump(out, open(a.out, 'w'), indent=1)
print(f"{os.path.basename(a.picture)} box {a.box}: the upper teeth's columns x {c0 + x0} to {c1 - 1 + x0}, W {W} px ({out['columnsWithNoEdge']} columns with no edge), middle x {mid + c0 + x0:.1f}; the edge's row at the middle {middle + y0:.1f}, beside {left + y0:.1f} (left) and {right + y0:.1f} (right); dip {dip:+.2f} px = {dip / W:+.4f} W; ten slices {slices}")
