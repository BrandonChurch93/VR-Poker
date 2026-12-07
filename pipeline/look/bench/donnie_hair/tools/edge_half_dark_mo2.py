"""Row HD from B2102 (3): reader mo2's own half-dark count, read on the STILLS (png) instead of on sheet x5's jpg.

  python3 -B edge_half_dark_mo2.py --view bone26 --his his.png --stills hs6=a.png,pair=b.png [--json out.json] [--bar 0.85,1.25]

The rule is mo2's, copied from tools/readers_rules/x5_rule.mo2.py (function read; sha256 3430d2bf), nothing of it changed:
lum = 0.299 R + 0.587 G + 0.114 B; hair = lum under 60; inside the box the largest 4-joined blob of hair px; the edge = that blob's LOWEST px in each
px column; half-dark = in each column the 8 px straight under the edge (cut at the box's bottom) with lum 60 to 139, summed over the box; grey (crumb) px =
max(R,G,B) - min(R,G,B) under 30 and lum over 75 and under 230, over the whole box; steps = jumps of the edge between neighbouring columns.
What is mine: the boxes in still px. Sheet x5 laid each view's crop one px a px, so a box in the still = the crop's corner + mo2's box in the cell:
  rest26   (26.3 degrees at rest)            crop corner 860,450   mo2's box in the cell x 89-206, y 70-134
  restSeat (70 degrees at rest)              crop corner 230,290   x 46-111, y 52-94
  bone26   (26.3 degrees, bone turn of 30)   crop corner 820,250   x 0-227, y 55-131     <- row HD's view; bar his file's count times --bar
  boneSeat (70 degrees, bone turn of 30)     crop corner 865,690   x 49-122, y 44-81
The other three views are printed beside and carry no bar (B2102 (3)).
--box x0,y0,x1,y1 (with --view box): a box given in still px, for a view not listed above (the bone turn drawn by tools/game_three_views.mjs --boneTurn); --rowHD: that box carries row HD's bar.
--shares ref.png:x0,y0,x1,y1 with --hairSkinBox x0,y0,x1,y1 (the view's own box in the still unless given; B2318 (3)): the lum bounds are not the constants but stand, on each still read, at the constants' SHARES
between hair's and skin's lum (tools/lum_bounds_share.py: the shares from ref.png in its box, hair and skin of each still from --hairSkinBox of that still). Without it the tool does what it did.
"""
import sys, json, argparse, hashlib
import numpy as np
from PIL import Image
from scipy import ndimage
VIEWS = {'rest26': ((860, 450), (89, 70, 207, 135)), 'restSeat': ((230, 290), (46, 52, 112, 95)), 'bone26': ((820, 250), (0, 55, 228, 132)), 'boneSeat': ((865, 690), (49, 44, 123, 82))}
HAIR_LUM = 60; GREY_CHROMA = 30; GREY_LO, GREY_HI = 75, 230; HALF_LO, HALF_HI = 60, 140

def lum(a): return 0.299 * a[..., 0] + 0.587 * a[..., 1] + 0.114 * a[..., 2]

def read(path, view, on=None):
    (cx, cy), (x0, y0, x1, y1) = VIEWS[view]; bd, bt = on(path) if on else ({60: HAIR_LUM, 140: HALF_HI}, None); HAIR, LO, HI = bd[60], bd[60], bd[140]      # hair under and half-dark from: one bound (60); half-dark under: 140
    A = np.asarray(Image.open(path).convert('RGB')).astype(float); c = A[cy + y0:cy + y1, cx + x0:cx + x1]
    L = lum(c); chroma = c.max(2) - c.min(2); hair = L < HAIR
    lab, k = ndimage.label(hair); sz = np.bincount(lab.ravel()); sz[0] = 0; blob = lab == sz.argmax()
    edge = np.array([np.where(blob[:, x])[0].max() if blob[:, x].any() else -1 for x in range(x1 - x0)], float) + y0
    d = np.abs(np.diff(edge)); half = 0; cols = 0
    for k2 in range(x1 - x0):
        yy = int(edge[k2]) - y0 + 1; seg = L[yy:yy + 8, k2]; n = int(((seg >= LO) & (seg < HI)).sum()); half += n; cols += n > 0
    grey = (chroma < GREY_CHROMA) & (L > GREY_LO) & (L < GREY_HI)
    return dict(lumBounds=bt, still=path, stillSha256=hashlib.sha256(open(path, 'rb').read()).hexdigest(), boxInTheStill=[cx + x0, cy + y0, cx + x1 - 1, cy + y1 - 1], hairPx=int(blob.sum()), halfDarkPx=half, columnsWithHalfDark=int(cols), columns=x1 - x0,
                greyCrumbPx=int(grey.sum()), steps2=int((d >= 2).sum()), steps3=int((d >= 3).sum()), largestStep=int(d.max()), columnsWithoutHair=int((edge < y0).sum())), edge

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--view', required=True, choices=list(VIEWS) + ['box']); ap.add_argument('--box'); ap.add_argument('--rowHD', action='store_true'); ap.add_argument('--shares'); ap.add_argument('--hairSkinBox'); ap.add_argument('--his', required=True); ap.add_argument('--stills', required=True); ap.add_argument('--json'); ap.add_argument('--bar', default='0.85,1.25'); a = ap.parse_args()
    if a.view == 'box': VIEWS['box'] = ((0, 0), tuple(int(v) for v in a.box.split(',')))
    on = None; sharesTold = None
    if a.shares:
        import os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import lum_bounds_share as lbs
        (cx, cy), (bx0, by0, bx1, by1) = VIEWS[a.view]; on, sharesTold = lbs.from_args(a.shares, a.hairSkinBox or '%d,%d,%d,%d' % (cx + bx0, cy + by0, cx + bx1, cy + by1), (60, 140))
    lo, hi = [float(x) for x in a.bar.split(',')]; h, he = read(a.his, a.view, on); barred = a.view == 'bone26' or a.rowHD
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/edge_half_dark_mo2.py', 'rule': "reader mo2's, tools/readers_rules/x5_rule.mo2.py, on the stills", 'boundsAsShares': sharesTold, 'view': a.view, 'his': h, 'kinds': {}}
    if barred: out['bar'] = {'hisHalfDarkPx': h['halfDarkPx'], 'give': [lo, hi], 'px': [lo * h['halfDarkPx'], hi * h['halfDarkPx']]}
    print('%s | his: half-dark %d px in %d of %d columns | grey %d | steps>=2 %d | hair px %d' % (a.view, h['halfDarkPx'], h['columnsWithHalfDark'], h['columns'], h['greyCrumbPx'], h['steps2'], h['hairPx']) + (' | bar %.1f to %.1f px' % (lo * h['halfDarkPx'], hi * h['halfDarkPx']) if barred else ' | no bar on this view'))
    for kv in a.stills.split(','):
        n, f = kv.split('='); r, e = read(f, a.view, on); dd = e - he; r['ofHis'] = round(r['halfDarkPx'] / max(h['halfDarkPx'], 1), 3); r['edgeMeanDistanceFromHisPx'] = round(float(np.abs(dd).mean()), 2)
        if barred: r['met'] = bool(lo * h['halfDarkPx'] <= r['halfDarkPx'] <= hi * h['halfDarkPx'])
        out['kinds'][n] = r
        print('%s | half-dark %d px in %d columns | of his %.3f%s | grey %d | steps>=2 %d | edge from his %.1f px | hair px %d' % (n, r['halfDarkPx'], r['columnsWithHalfDark'], r['ofHis'], (' | ' + ('MET' if r['met'] else 'NOT MET')) if barred else '', r['greyCrumbPx'], r['steps2'], r['edgeMeanDistanceFromHisPx'], r['hairPx']))
    if a.json: json.dump(out, open(a.json, 'w'), indent=1)

if __name__ == '__main__': main()
