"""Row SP (Donnie, B2024 (4): the orange specks at the sideburn's end): px of a still that are lighter, and darker, than Brandon's file's still at the same px by
over --step lum (0.299 r + 0.587 g + 0.114 b) in a box, as the reader ka7 counted them on sheet q7.

  python3 -B still_lighter_px.py --his his_still.png --stills name=still.png,... --box x0,y0,x1,y1 --json out.json [--step 40] [--most 10]

TOLD for each still: the lighter px, their span and mean colour, the darker px. ROW SP: the lighter px no more than --most (the bar is MINE until the lead names his).
"""
import argparse, json, os, hashlib
import numpy as np
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('--his', required=True); ap.add_argument('--stills', required=True); ap.add_argument('--box', required=True); ap.add_argument('--json', required=True); ap.add_argument('--step', type=float, default=40); ap.add_argument('--most', type=int, default=10); ap.add_argument('--maskOut'); a = ap.parse_args()
sha = lambda f: hashlib.sha256(open(f, 'rb').read()).hexdigest(); x0, y0, x1, y1 = [int(v) for v in a.box.split(',')]
rd = lambda p: np.asarray(Image.open(p).convert('RGB')).astype(float)[y0:y1, x0:x1]; H = rd(a.his); LH = H @ [0.299, 0.587, 0.114]
out = {'tool': 'pipeline/look/bench/donnie_hair/tools/still_lighter_px.py', 'box_x0_y0_x1_y1': [x0, y0, x1, y1], 'stepLum': a.step, 'row': 'SP: lighter px no more than %d' % a.most, 'his': {'still': os.path.basename(a.his), 'stillSha256': sha(a.his)}, 'kinds': {}}
for s in a.stills.split(','):
    n, p = s.split('=', 1); K = rd(p); d = K @ [0.299, 0.587, 0.114] - LH; li = d > a.step; ys, xs = np.nonzero(li)
    if a.maskOut and n == a.stills.split(',')[0].split('=', 1)[0]: np.save(a.maskOut, li)   # --maskOut: the first still's lighter px of the box, for tools/dent_px_whose.py --pxNpy
    out['kinds'][n] = {'still': os.path.basename(p), 'stillSha256': sha(p), 'lighterPx': int(li.sum()), 'lighterSpan_x0_y0_x1_y1': [int(xs.min()) + x0, int(ys.min()) + y0, int(xs.max()) + x0, int(ys.max()) + y0] if li.any() else None,
                       'lighterMeanRgb': [round(float(v), 1) for v in K[li].mean(0)] if li.any() else None, 'darkerPx': int((d < -a.step).sum()), 'SP_met': bool(li.sum() <= a.most)}
json.dump(out, open(a.json, 'w'), indent=1); print(json.dumps({n: [k['lighterPx'], k['lighterSpan_x0_y0_x1_y1'], k['lighterMeanRgb'], k['darkerPx']] for n, k in out['kinds'].items()}))
