"""One box of two stills of the same camera, side by side in numbers: the px paler than --pale (mean of r, g, b), the box's mean colour and its brightest px in each,
and how many of the first still's pale px are pale in the second too.

  python3 -B still_box_compare.py --a still.png --b still.png --box x0,y0,x1,y1 [--pale 200] [--json out.json]"""
import os, json, argparse
import numpy as np
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('--a'); ap.add_argument('--b'); ap.add_argument('--box'); ap.add_argument('--pale', type=float, default=200.0); ap.add_argument('--json'); a = ap.parse_args()
x0, y0, x1, y1 = [int(v) for v in a.box.split(',')]; A = np.asarray(Image.open(a.a).convert('RGB')).astype(float)[y0:y1, x0:x1]; Bb = np.asarray(Image.open(a.b).convert('RGB')).astype(float)[y0:y1, x0:x1]; pa = A.mean(2) > a.pale; pb = Bb.mean(2) > a.pale
out = {'tool': 'pipeline/look/bench/donnie_hair/tools/still_box_compare.py', 'box': [x0, y0, x1, y1], 'px': int(pa.size), 'paleIsMeanOver': a.pale}
for k, f, I, p in (('a', a.a, A, pa), ('b', a.b, Bb, pb)): out[k] = {'still': os.path.basename(f), 'palePx': int(p.sum()), 'meanRgb': [round(float(v), 1) for v in I.reshape(-1, 3).mean(0)], 'brightest_meanOfRgb': round(float(I.mean(2).max()), 1)}
out['palePxOfAThatArePaleInBToo'] = int((pa & pb).sum()); out['pxThatDiffer_anyOfRgbByOver8'] = int((np.abs(A - Bb).max(2) > 8).sum()); out['meanRgbInBOfAsPalePx'] = [round(float(v), 1) for v in Bb[pa].mean(0)] if pa.any() else None
print(json.dumps(out)); 
if a.json: json.dump(out, open(a.json, 'w'), indent=1)
