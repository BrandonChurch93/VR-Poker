"""Row HO (B2102 (4), Vince): reader mo2's half-dark px on the 26.3 degree bone-turn view, COLUMN BY COLUMN, in the columns whose edge the named rows do NOT draw.

  python3 -B edge_half_dark_columns.py --view bone26 --his his.png --plain hs6.png --painted hs6paint.png --stills hs6=a.png,pair=b.png [--up 2] [--bar 0.85,1.25] --json out.json

The rule of the edge and of a half-dark px is tools/edge_half_dark_mo2.py's (mo2's own, unchanged; the box of the view in still px is that tool's).
WHOSE A COLUMN IS: on --plain (the kind the counting copy tools/rows_paint_copy.py was painted from) the edge px of each column of the box is found; in --painted (the
counting copy's still at the same camera) the px of that column from --up px above the edge down to the edge are looked at. A GREEN px (g over 90, at least 1.4 times r and b):
the named rows (the 48). A MAGENTA px (r and b over 90, each at least 1.4 times g): the listed rows outside them. The column is `named` if any of those px is green,
else `listed` if any is magenta, else `other` (rows on neither list). Told too: of the 8 px under the edge of each column, how many are green, magenta, unpainted.
--shares ref.png:x0,y0,x1,y1 with --hairSkinBox x0,y0,x1,y1 (the view's own box in the still unless given; B2318 (3)): the lum bounds are not the constants but stand, on each still read, at the constants' SHARES
between hair's and skin's lum (tools/lum_bounds_share.py: the shares from ref.png in its box, hair and skin of each still from --hairSkinBox of that still). Without it the tool does what it did.
--box x0,y0,x1,y1 with --view box: a box in still px for a view not listed in tools/edge_half_dark_mo2.py. The counting copy's still (--painted) is read by its colours, never by lum bounds.
ROW HO AS RE-WORDED (the first wording reads on 2 columns of 228): the half-dark px of a kind that fall on px the LISTED rows draw in the counting copy (magenta),
against his file's half-dark px on the same px times --bar; told as `onListedPx`. THE FIRST WORDING, kept in the json as `rowHO`: the half-dark px of a kind summed over the columns that are NOT `named`, against his file's half-dark px in the same columns times --bar.
"""
import sys, os, json, argparse, hashlib
import numpy as np
from PIL import Image
from scipy import ndimage
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import edge_half_dark_mo2 as m

ON = None
def columns(path, view, bounded=True):
    (cx, cy), (x0, y0, x1, y1) = m.VIEWS[view]; A = np.asarray(Image.open(path).convert('RGB')).astype(float); c = A[cy + y0:cy + y1, cx + x0:cx + x1]; L = m.lum(c)
    bd = ON(path)[0] if (ON and bounded) else {60: m.HAIR_LUM, 140: m.HALF_HI}; hair = L < bd[60]; LO, HI = bd[60], bd[140]
    lab, k = ndimage.label(hair); sz = np.bincount(lab.ravel()); sz[0] = 0; blob = lab == sz.argmax(); e = np.array([np.where(blob[:, x])[0].max() if blob[:, x].any() else -1 for x in range(x1 - x0)])
    half = np.array([int(((L[e[k2] + 1:e[k2] + 9, k2] >= LO) & (L[e[k2] + 1:e[k2] + 9, k2] < HI)).sum()) for k2 in range(x1 - x0)]); hm = np.zeros(L.shape, bool)
    for k2 in range(x1 - x0): hm[e[k2] + 1:e[k2] + 9, k2] = (L[e[k2] + 1:e[k2] + 9, k2] >= LO) & (L[e[k2] + 1:e[k2] + 9, k2] < HI)
    return e, half, c, hm

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--view', default='bone26'); ap.add_argument('--his', required=True); ap.add_argument('--plain', required=True); ap.add_argument('--painted', required=True)
    ap.add_argument('--stills', required=True); ap.add_argument('--up', type=int, default=2); ap.add_argument('--bar', default='0.85,1.25'); ap.add_argument('--json'); ap.add_argument('--box'); ap.add_argument('--shares'); ap.add_argument('--hairSkinBox'); a = ap.parse_args(); global ON; sharesTold = None
    if a.view == 'box': m.VIEWS['box'] = ((0, 0), tuple(int(v) for v in a.box.split(',')))
    if a.shares:
        import lum_bounds_share as lbs
        (cx, cy), (bx0, by0, bx1, by1) = m.VIEWS[a.view]; ON, sharesTold = lbs.from_args(a.shares, a.hairSkinBox or '%d,%d,%d,%d' % (cx + bx0, cy + by0, cx + bx1, cy + by1), (60, 140))
    lo, hi = [float(x) for x in a.bar.split(',')]; e, hp, _, _ = columns(a.plain, a.view); _, _, pc, _ = columns(a.painted, a.view, bounded=False); r, g_, b = pc[..., 0], pc[..., 1], pc[..., 2]
    green = (g_ > 90) & (g_ >= 1.4 * r) & (g_ >= 1.4 * b); mag = (r > 90) & (b > 90) & (r >= 1.4 * g_) & (b >= 1.4 * g_); n = len(e); whose = []; under = {'green': 0, 'magenta': 0, 'unpainted': 0}
    for k in range(n):
        if e[k] < 0: whose.append('noHair'); continue
        s = slice(max(e[k] - a.up, 0), e[k] + 1); whose.append('named' if green[s, k].any() else ('listed' if mag[s, k].any() else 'other')); u = slice(e[k] + 1, e[k] + 9)
        under['green'] += int(green[u, k].sum()); under['magenta'] += int(mag[u, k].sum()); under['unpainted'] += int((~green[u, k] & ~mag[u, k]).sum())
    whose = np.array(whose); sha = lambda f: hashlib.sha256(open(f, 'rb').read()).hexdigest(); he, hh, _, hhm = columns(a.his, a.view); notNamed = whose != 'named'; onp = lambda hm: {'onListedPx': int((hm & mag).sum()), 'onNamedPx': int((hm & green).sum()), 'onUnpaintedPx': int((hm & ~mag & ~green).sum())}; hl = onp(hhm); bar2 = [lo * hl['onListedPx'], hi * hl['onListedPx']]
    def tell(half): return {'all': int(half.sum()), 'named': int(half[whose == 'named'].sum()), 'listed': int(half[whose == 'listed'].sum()), 'other': int(half[whose == 'other'].sum()), 'noHair': int(half[whose == 'noHair'].sum()),
                            'columnsWithHalfDark_named_listed_other': [int((half[whose == w] > 0).sum()) for w in ('named', 'listed', 'other')]}
    bar = [lo * int(hh[notNamed].sum()), hi * int(hh[notNamed].sum())]
    out = {'boundsAsShares': sharesTold, 'lumBoundsOnEachStill': {os.path.basename(f): ON(f)[1] for f in [a.his, a.plain] + [kv.split('=')[1] for kv in a.stills.split(',')]} if ON else None, 'tool': 'pipeline/look/bench/donnie_hair/tools/edge_half_dark_columns.py', 'view': a.view, 'boxColumns': n, 'plain': a.plain, 'plainSha256': sha(a.plain), 'painted': a.painted, 'paintedSha256': sha(a.painted), 'upPx': a.up,
           'columns': {w: int((whose == w).sum()) for w in ('named', 'listed', 'other', 'noHair')}, 'paintedPxInTheBox_green_magenta': [int(green.sum()), int(mag.sum())], 'the8PxUnderTheEdge': under,
           'his': dict(still=a.his, stillSha256=sha(a.his), halfDarkPx=tell(hh), whose=hl), 'rowHOReworded': {'what': 'half-dark px on the px the listed rows draw in the counting copy', 'hisPx': hl['onListedPx'], 'give': [lo, hi], 'barPx': bar2}, 'rowHO': {'what': 'half-dark px in the columns that are not named', 'hisPx': int(hh[notNamed].sum()), 'give': [lo, hi], 'barPx': bar}, 'kinds': {}}
    print('columns', out['columns'], '| painted px', out['paintedPxInTheBox_green_magenta'], '| under the edge', under); print('his', out['his']['halfDarkPx'], '| first wording bar %.1f to %.1f px' % tuple(bar), '|', hl, '| row HO bar %.1f to %.1f px' % tuple(bar2))
    for kv in a.stills.split(','):
        nm, f = kv.split('='); _, h, _, hm = columns(f, a.view); t = tell(h); v = int(h[notNamed].sum()); w = onp(hm); out['kinds'][nm] = dict(still=f, stillSha256=sha(f), halfDarkPx=t, firstWordingPx=v, whose=w, rowHOPx=w['onListedPx'], met=bool(bar2[0] <= w['onListedPx'] <= bar2[1]))
        print(nm, 'all', t['all'], 'columns', t['columnsWithHalfDark_named_listed_other'], w, '| row HO %d px %s' % (w['onListedPx'], 'MET' if bar2[0] <= w['onListedPx'] <= bar2[1] else 'NOT MET'))
    if a.json: json.dump(out, open(a.json, 'w'), indent=1)

if __name__ == '__main__': main()
