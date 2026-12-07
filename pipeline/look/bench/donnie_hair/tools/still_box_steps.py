"""The steps of a still inside a box (B2035 (3), Vince: the crease under the slanted streak, on stills of tools/game_three_views.mjs --part normalsShape or
--part normals, whose colour is the normal itself): for each px of the box, the larger of its step to the px at its right and to the px below, as the sum of the
three channels' differences in 8-bit steps. A reading; nothing is made.

  python3 -B still_box_steps.py --stills name=still.png,... --box x0,y0,x1,y1 --json out.json [--over 24]

TOLD for each still: the largest step, the mean step, the px whose step is over --over, and the box of those px. No bar: his file's still is read beside by the same rule.
"""
import argparse, json, os, hashlib
import numpy as np
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('--stills', required=True); ap.add_argument('--box', required=True); ap.add_argument('--json', required=True); ap.add_argument('--over', type=float, default=24); a = ap.parse_args()
x0, y0, x1, y1 = [int(v) for v in a.box.split(',')]; out = {'tool': 'pipeline/look/bench/donnie_hair/tools/still_box_steps.py', 'box_x0_y0_x1_y1': [x0, y0, x1, y1], 'over': a.over, 'stills': {}}
for s in a.stills.split(','):
    n, p = s.split('=', 1); I = np.asarray(Image.open(p).convert('RGB')).astype(float)[y0:y1 + 1, x0:x1 + 1]; r = np.abs(I[:-1, 1:] - I[:-1, :-1]).sum(2); d = np.abs(I[1:, :-1] - I[:-1, :-1]).sum(2); st = np.maximum(r, d); ys, xs = np.nonzero(st > a.over)
    out['stills'][n] = {'still': os.path.basename(p), 'stillSha256': hashlib.sha256(open(p, 'rb').read()).hexdigest(), 'px': int(st.size), 'largestStep': float(st.max()), 'meanStep': round(float(st.mean()), 2), 'pxOver': int(len(xs)),
                        'pxOverBox_x0_y0_x1_y1': [int(xs.min()) + x0, int(ys.min()) + y0, int(xs.max()) + x0, int(ys.max()) + y0] if len(xs) else None}
json.dump(out, open(a.json, 'w'), indent=1); print(json.dumps({n: [k['largestStep'], k['meanStep'], k['pxOver'], k['pxOverBox_x0_y0_x1_y1']] for n, k in out['stills'].items()}))
