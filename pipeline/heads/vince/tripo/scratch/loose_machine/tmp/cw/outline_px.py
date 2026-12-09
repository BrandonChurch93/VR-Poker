"""outline_px.py <work of lip_crest_lit.sh on the pair before> <work of lip_crest_lit.sh on the trial> <out json> <commit> <changes>

The lips' outline at the laugh's still, from the seat's eye at 13.3 degrees (lead's B3084 (2): it shifts by no more than
2 px anywhere). Read on the two paints, in the cut x 400-880, y 330-690: the opening is the px of the mouth's own parts
(upper row, lower row, parts 3, 4 and 5 in the paint's colours). Two outlines, both written: the edge of that opening
(the edge of all the head's skin against the mouth's parts, the skin behind the line counted as skin), and the edge of
the opening with the px that have blue in them (the edge of the skin BEFORE the line). The shift is the greatest
distance in px from a px of one still's edge to the nearest px of the other still's edge, both ways; the px of the edge
that lie on the cut's rim are left out. The bar is the lead's: no more than barPx on either outline, both tiers."""
import sys, json, numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt, binary_erosion
CUT = (400, 330, 880, 690); BAR = 2.0
before, trial, outp, commit, changes = sys.argv[1:6]


def masks(work, tier):
    M = np.asarray(Image.open('%s/paint/vince_%s_cam_laugh.png' % (work, tier)).convert('RGB')).astype(int)[CUT[1]:CUT[3], CUT[0]:CUT[2]]; r, g, b = M[..., 0], M[..., 1], M[..., 2]
    tint = (b - r > 16) & (b - g > 8); red = (r - g > 110) & (r - b > 110) & ~((r > 150) & (b > 150)); green = (g - r > 40) & (g - b > 60); mag = (r > 150) & (b > 150) & (g < 110) & ~tint
    yel = (r > 180) & (g > 170) & (b < 140); white = (r > 225) & (g > 205) & (b > 205) & (abs(g - b) < 12)
    op = red | green | mag | yel | white
    return op, op | tint


def shift(a, b):
    rim = np.zeros(a.shape, bool); rim[0, :] = rim[-1, :] = rim[:, 0] = rim[:, -1] = True
    ea = a & ~binary_erosion(a) & ~rim; eb = b & ~binary_erosion(b) & ~rim
    if not ea.any() or not eb.any(): return None
    return round(float(max(distance_transform_edt(~eb)[ea].max(), distance_transform_edt(~ea)[eb].max())), 2)


rows = {}; over = []
for t in ('film', 'rough'):
    a0, b0 = masks(before, t); a1, b1 = masks(trial, t)
    rows[t] = {'allTheSkinAgainstTheMouthsParts': {'shiftPx': shift(a0, a1), 'pxOfTheOpeningBeforeAndAfter': [int(a0.sum()), int(a1.sum())], 'pxThatDiffer': int((a0 ^ a1).sum())},
               'theSkinBeforeTheLine': {'shiftPx': shift(b0, b1), 'pxBeforeAndAfter': [int(b0.sum()), int(b1.sum())], 'pxThatDiffer': int((b0 ^ b1).sum())}}
    for k, v in rows[t].items():
        if v['shiftPx'] is None or v['shiftPx'] > BAR: over.append('%s %s: %s px against %s' % (t, k, v['shiftPx'], BAR))
rec = {'what': __doc__.split('\n', 2)[2].strip().replace('\n', ' '), 'commit': commit, 'changes': 'zero +changes' if str(changes) == '0' else '%s +changes' % changes, 'headMirrored': False, 'cutPx': CUT, 'barPx': BAR,
       'laugh': 'starts at tick 1,200, the still stands 60 ticks on; whether a blink stands in it: UNKNOWN', 'rows': rows, 'notMet': over}
json.dump(rec, open(outp, 'w'), indent=1)
print('outline_px:', 'NOT MET: ' + '; '.join(over) if over else 'MET', {t: {k: v['shiftPx'] for k, v in rows[t].items()} for t in rows})
