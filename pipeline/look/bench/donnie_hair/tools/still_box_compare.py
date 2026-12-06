"""One box of two stills of the same camera, side by side in numbers: the px paler than --pale (mean of r, g, b), the box's mean colour and its brightest px in each,
and how many of the first still's pale px are pale in the second too.

  python3 -B still_box_compare.py --a still.png --b still.png --box x0,y0,x1,y1 [--pale 200] [--json out.json]"""
import os, json, argparse
import numpy as np
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('--a'); ap.add_argument('--b'); ap.add_argument('--box'); ap.add_argument('--pale', type=float, default=200.0); ap.add_argument('--marks', help='a still of the same camera drawn with a hairline_strands.py --mark copy: the mark colour (by which of r, g, b stand over the least) under the px that are pale in --a, and under every px of the box'); ap.add_argument('--marks2', help='NOT TO BE RELIED ON for counts (SEEN: a lit green draws yellow-green in the game and is counted as yellow; look at the still instead): the same for a --markDown copy (red = all-hair rows facing down, yellow level, cyan up, green hair-and-skin rows, magenta all-skin rows)'); ap.add_argument('--darkUnder', type=float, help='also the marks under the px of --a darker than this'); ap.add_argument('--spike', type=float, help='also the px of each still whose mean of r, g, b stands this much over the middle value of the 9 x 9 px about it (a thin bright line, not a pale field)'); ap.add_argument('--json'); a = ap.parse_args()
x0, y0, x1, y1 = [int(v) for v in a.box.split(',')]; A = np.asarray(Image.open(a.a).convert('RGB')).astype(float)[y0:y1, x0:x1]; Bb = np.asarray(Image.open(a.b).convert('RGB')).astype(float)[y0:y1, x0:x1]; pa = A.mean(2) > a.pale; pb = Bb.mean(2) > a.pale
out = {'tool': 'pipeline/look/bench/donnie_hair/tools/still_box_compare.py', 'box': [x0, y0, x1, y1], 'px': int(pa.size), 'paleIsMeanOver': a.pale}
for k, f, I, p in (('a', a.a, A, pa), ('b', a.b, Bb, pb)): out[k] = {'still': os.path.basename(f), 'palePx': int(p.sum()), 'meanRgb': [round(float(v), 1) for v in I.reshape(-1, 3).mean(0)], 'brightest_meanOfRgb': round(float(I.mean(2).max()), 1)}
if a.darkUnder is not None: out['a']['pxDarkerThan'] = out['b']['pxDarkerThan'] = a.darkUnder; out['a']['darkPx'] = int((A.mean(2) < a.darkUnder).sum()); out['b']['darkPx'] = int((Bb.mean(2) < a.darkUnder).sum())
out['palePxOfAThatArePaleInBToo'] = int((pa & pb).sum()); out['pxThatDiffer_anyOfRgbByOver8'] = int((np.abs(A - Bb).max(2) > 8).sum()); out['meanRgbInBOfAsPalePx'] = [round(float(v), 1) for v in Bb[pa].mean(0)] if pa.any() else None
if a.spike is not None:
    from scipy.ndimage import median_filter
    for k, f in (('a', a.a), ('b', a.b)):
        W = np.asarray(Image.open(f).convert('RGB')).astype(float).mean(2); y0_, x0_ = max(0, y0 - 5), max(0, x0 - 5); sub = W[y0_:y1 + 5, x0_:x1 + 5]; sp = (sub - median_filter(sub, 9)) > a.spike; out[k]['pxStandingOverTheirNeighbours'] = int(sp[y0 - y0_:y0 - y0_ + (y1 - y0), x0 - x0_:x0 - x0_ + (x1 - x0)].sum())
    out['spikeIsOver'] = a.spike
NAME2 = {0: 'noMark_greyOrWhite', 4: 'red_allHairRowsFacingDown', 6: 'yellow_allHairRowsLevel', 3: 'cyan_allHairRowsFacingUp', 2: 'green_hairAndSkinRows', 5: 'magenta_allSkinRows', 1: 'blue_none', 7: 'noMark_greyOrWhite'}
for a.marks, key_, NM in ((a.marks, 'marks', None), (a.marks2, 'marks2', NAME2)):
  if a.marks:
      M = np.asarray(Image.open(a.marks).convert('RGB')).astype(float)[y0:y1, x0:x1]; v = M - M.min(2, keepdims=True); top = v.max(2); on = v > 0.5 * top[..., None]; code = on[..., 0] * 4 + on[..., 1] * 2 + on[..., 2]; code[top < 25] = 0
      NAME = NM or {0: 'noMark_greyOrWhite', 1: 'blue_stretchedAllHairRows', 3: 'cyan_otherAllHairRows', 2: 'green_hairTexelsOfHairAndSkinRows', 6: 'yellow_skinSideOfHairAndSkinRows', 4: 'red_stretchedAllSkinRows', 5: 'magenta_otherAllSkinRows', 7: 'noMark_greyOrWhite'}
      def cnt(m):
          o = {}
          for c in np.unique(code[m]): o[NAME[int(c)]] = o.get(NAME[int(c)], 0) + int((code[m] == c).sum())
          return o
      out[key_] = {'still': os.path.basename(a.marks), 'underThePalePxOfA': cnt(pa), 'underEveryPxOfTheBox': cnt(np.ones(pa.shape, bool))}
      if a.darkUnder is not None: out[key_]['underTheDarkPxOfA_darkerThan'] = a.darkUnder; out[key_]['underTheDarkPxOfA'] = cnt(A.mean(2) < a.darkUnder)
print(json.dumps(out)); 
if a.json: json.dump(out, open(a.json, 'w'), indent=1)
