"""The hair's lower edge over the skin in a box of a still, column by column: in each column the first px from the top that is not dark after a run of dark px
(dark = mean of r, g, b under --dark). Out: how far the edge steps from one column to the next, and how many strand ends hang below the edge's own middle line
(a column or run of columns whose edge lies --hang px or more below the median of the edge over --win columns about it), with their lengths in px.

  python3 -B still_edge_tips.py --still a.png [--still b.png ..] --box x0,y0,x1,y1 [--dark 70] [--run 4] [--hang 3] [--win 21] [--json out.json]"""
import os, json, argparse
import numpy as np
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('--still', action='append'); ap.add_argument('--box'); ap.add_argument('--dark', type=float, default=70.0); ap.add_argument('--run', type=int, default=4)
ap.add_argument('--hang', type=float, default=3.0); ap.add_argument('--win', type=int, default=21); ap.add_argument('--json'); a = ap.parse_args()
x0, y0, x1, y1 = [int(v) for v in a.box.split(',')]; out = {'tool': 'pipeline/look/bench/donnie_hair/tools/still_edge_tips.py', 'box': [x0, y0, x1, y1], 'darkIsMeanUnder': a.dark, 'runOfDarkPx': a.run, 'hangPx': a.hang, 'windowColumns': a.win, 'stills': []}
for f in a.still:
    I = np.asarray(Image.open(f).convert('RGB')).astype(float)[y0:y1, x0:x1].mean(2); d = I < a.dark; ys = []
    for c in range(d.shape[1]):
        col = d[:, c]; y = None; run = 0
        for r in range(len(col)):
            if col[r]: run += 1
            elif run >= a.run: y = r; break
            else: run = 0
        ys.append(np.nan if y is None else y)
    ys = np.array(ys); ok = ~np.isnan(ys); st = np.abs(np.diff(ys)); st = st[~np.isnan(st)]; h = a.win // 2
    med = np.array([np.nanmedian(ys[max(0, i - h):i + h + 1]) if ok[max(0, i - h):i + h + 1].any() else np.nan for i in range(len(ys))]); over = ys - med; hang = ok & (over >= a.hang); tips = []; i = 0
    while i < len(ys):
        if hang[i]:
            j = i
            while j + 1 < len(ys) and hang[j + 1]: j += 1
            tips.append([x0 + i, j - i + 1, round(float(over[i:j + 1].max()), 1)]); i = j + 1
        else: i += 1
    L = [t[2] for t in tips]
    out['stills'].append({'still': os.path.basename(f), 'columns': int(len(ys)), 'columnsWithAnEdge': int(ok.sum()), 'edgeStepColumnToColumnPx_mean': round(float(st.mean()), 2) if len(st) else None, 'stepsOf2PxOrMore': int((st >= 2).sum()),
                          'strandEndsHanging': len(tips), 'theirLengthsPx_least_middle_most': [min(L), float(np.median(L)), max(L)] if L else None, 'theirWidthsColumns_middle': float(np.median([t[1] for t in tips])) if tips else None, 'ends_x_width_length': tips})
print(json.dumps({k: (v if k != 'stills' else [{kk: vv for kk, vv in s.items() if kk != 'ends_x_width_length'} for s in v]) for k, v in out.items()}))
if a.json: json.dump(out, open(a.json, 'w'), indent=1)
