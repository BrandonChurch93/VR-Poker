#!/usr/bin/env python3
"""mustache_px_on_the_notchs_columns_of_a_still.py (B5719 (1)): both readers of sheet m502 name the mustache's halves joined over the notch on
the cells where the copy has a narrow slit of skin. Is the join in Brandon's own file, or made by this build?

    python3 -B mustache_px_on_the_notchs_columns_of_a_still.py --still S.png --box x0,y0,x1,y1 --window x0,x1
        --mustache-box x0,y0,x1,y1 --skin-box x0,y0,x1,y1 [--says TEXT] [--out r.json]

The still is one drawn by from_the_hairs_builder/game_three_views.mjs with --paint colour (the colour picture alone, no light), the head's
front turned to the camera, at rest: Brandon's file (his.inframe.glb) or a head file, both drawn the same way.
Rule: Lum = 0.2126 R + 0.7152 G + 0.0722 B. M = the median Lum of --mustache-box, K = the median Lum of --skin-box (both set by eye and
given), T = the half-way between them. A px of --box is a mustache px when its Lum is under T, else a skin px. For each column of
--window (the columns round the notch, both ends counted): the mustache px, the first and the last mustache row, and the skin px between
them. The notch column = the window's column with the fewest mustache px (the first of them). A slit of skin through the mustache is a
column with 0 mustache px. The tool has no bar and says nothing of how the mustache looks. No file is changed.
"""
import argparse, hashlib, json, os, subprocess
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
ap = argparse.ArgumentParser(); ap.add_argument('--still', required=True); ap.add_argument('--box', required=True); ap.add_argument('--window', required=True)
ap.add_argument('--mustache-box', required=True); ap.add_argument('--skin-box', required=True); ap.add_argument('--says', default=''); ap.add_argument('--out'); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); ints = lambda t: [int(v) for v in t.split(',')]
L = np.asarray(Image.open(a.still).convert('RGB')).astype(np.float64) @ np.array([0.2126, 0.7152, 0.0722])
med = lambda b: float(np.median(L[b[1]:b[3], b[0]:b[2]])); mb, sb, box, win = ints(a.mustache_box), ints(a.skin_box), ints(a.box), ints(a.window)
M, K = med(mb), med(sb); T = (M + K) / 2; x0, y0, x1, y1 = box; cols = []
for x in range(win[0], win[1] + 1):
    dark = np.nonzero(L[y0:y1, x] < T)[0]
    cols.append(dict(x=x, mustachePx=int(dark.size), firstMustacheRow=(int(dark[0]) + y0 if dark.size else None), lastMustacheRow=(int(dark[-1]) + y0 if dark.size else None),
                     skinPxBetweenThem=(int(dark[-1] - dark[0] + 1 - dark.size) if dark.size else None)))
notch = min(cols, key=lambda c: c['mustachePx']); beside = [c['mustachePx'] for c in cols]
rec = json.load(open(a.still + '.record.json')) if os.path.exists(a.still + '.record.json') else {}
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/mustache_px_on_the_notchs_columns_of_a_still.py', says=a.says,
           checkout=dict(commit=subprocess.run(['git', 'rev-parse', 'HEAD'], capture_output=True, text=True, cwd=HERE).stdout.strip(),
                         filesThatDifferFromTheCommit=len([l for l in subprocess.run(['git', 'status', '--short'], capture_output=True, text=True, cwd=HERE).stdout.splitlines() if l.strip()])),
           still=dict(file=os.path.basename(a.still), sha256=sha(a.still), recordKeys=sorted(rec.keys())[:40]),
           rule=dict(lum='0.2126 R + 0.7152 G + 0.0722 B', mustacheBox=mb, skinBox=sb, mustachesMedianLum=round(M, 2), skinsMedianLum=round(K, 2), halfWay=round(T, 2), box=box, window=win),
           notchColumn=notch, columnsOfTheWindow=len(cols), columnsWithNoMustachePx=sum(1 for c in cols if c['mustachePx'] == 0),
           fewestMustachePxOnAColumn=min(beside), mostMustachePxOnAColumn=max(beside), columns=cols)
if a.out: json.dump(out, open(a.out, 'w'), indent=1)
print(f"{os.path.basename(a.still)}: M {M:.1f}, K {K:.1f}, T {T:.1f}; window x {win[0]} to {win[1]} ({len(cols)} columns): columns with no mustache px {out['columnsWithNoMustachePx']}; the notch column x {notch['x']}: {notch['mustachePx']} mustache px, rows {notch['firstMustacheRow']} to {notch['lastMustacheRow']}, skin px between them {notch['skinPxBetweenThem']}; fewest {min(beside)}, most {max(beside)} on a column")
