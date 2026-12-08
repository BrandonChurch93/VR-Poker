#!/usr/bin/env python3
"""specks_on_two_drawers.py: the small dark parts and the reds with no green inside a box of the page's stills, counted on two drawers,
holding only px that stand in two draws of three (B1988 (4)) (numpy, PIL, scipy).

    python3 specks_on_two_drawers.py --a A1.png,A2.png,A3.png --b B1.png,B2.png,B3.png --box x0,y0,x1,y1 [--dark 60] [--speck 12]
                                     [--green-under 0.12] [--red-over 60] [--report r.json]

A and B are three draws each of one frame, one camera and one head file by two drawers (stills of seat_pair.mjs or ring_still.mjs with
their records beside them; one head sha256, one camera and one checkout are checked across all six).
  dark px        R + G + B under --dark (of 765), standing in at least two of the drawer's three draws
  a speck        a joined part (8 neighbours) of standing dark px of at most --speck px; larger parts (the pupil, a lash line, the
                 nostril) are listed apart with their px and box and are not specks
  red, no green  a px with R over --red-over and G under --green-under times R, standing in at least two of three
Per speck it writes its px, its box, the mean colour of the px around it (2 px out) in the first draw, and whether the other drawer has
a standing dark px within 1 px of it. It judges nothing: it does not say which drawer is right.
"""
import argparse, hashlib, json, os
import numpy as np
from PIL import Image
from scipy import ndimage as ni
ap = argparse.ArgumentParser(); ap.add_argument('--a', required=True); ap.add_argument('--b', required=True); ap.add_argument('--box', required=True); ap.add_argument('--dark', type=int, default=60); ap.add_argument('--speck', type=int, default=12)
ap.add_argument('--green-under', type=float, default=0.12); ap.add_argument('--red-over', type=int, default=60); ap.add_argument('--report', default=''); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); x0, y0, x1, y1 = [int(v) for v in a.box.split(',')]; EIGHT = np.ones((3, 3))
def read(p):
    assert '/references/' not in os.path.abspath(p); rec = json.load(open(p + '.record.json'))
    return np.asarray(Image.open(p).convert('RGB')).astype(int)[y0:y1, x0:x1], rec
def side(paths):
    ims, recs = zip(*[read(p) for p in paths]); assert len(ims) == 3, 'three draws a drawer'
    dark = sum((im.sum(2) < a.dark).astype(int) for im in ims) >= 2
    red = sum(((im[..., 0] > a.red_over) & (im[..., 1] < a.green_under * im[..., 0])).astype(int) for im in ims) >= 2
    perDraw = [int((im.sum(2) < a.dark).sum()) for im in ims]
    return ims, recs, dark, red, perDraw
A = side(a.a.split(',')); B = side(a.b.split(','))
recs = list(A[1]) + list(B[1]); one = lambda f: len({json.dumps(f(r), sort_keys=True) for r in recs}) == 1
assert one(lambda r: (r.get('head') or {}).get('sha256')), 'the six stills are not of one head file'
assert one(lambda r: r.get('camera')), 'the six stills are not of one camera'
assert one(lambda r: (r.get('checkout') or {}).get('commit')), 'the six stills are not of one checkout'
def tell(S, O, paths):
    ims, recs, dark, red, perDraw = S; lab, k = ni.label(dark, structure=EIGHT); near = ni.binary_dilation(O[2], structure=EIGHT); specks = []; large = []
    for i in range(1, k + 1):
        m = lab == i; ys, xs = np.nonzero(m); box = [int(xs.min()) + x0, int(ys.min()) + y0, int(xs.max()) + x0, int(ys.max()) + y0]
        if m.sum() > a.speck: large.append(dict(px=int(m.sum()), box=box)); continue
        ring = ni.binary_dilation(m, structure=EIGHT, iterations=2) & ~dark
        specks.append(dict(px=int(m.sum()), box=box, meanAround=[round(float(v), 1) for v in ims[0][ring].mean(0)] if ring.any() else None, theOtherDrawerHasADarkPxWithin1Px=bool((near & m).any())))
    ry, rx = np.nonzero(red)
    return dict(drawerAsked=recs[0].get('drawerAsked', 'swiftshader (written before the drawer was named in the record)'), stills=[dict(still=os.path.basename(p), sha256=sha(p)) for p in paths], darkPxPerDraw=perDraw, darkPxStandingInTwoOfThree=int(dark.sum()),
                largeParts=sorted(large, key=lambda p: -p['px']), specks=len(specks), specksOnlyOnThisDrawer=sum(1 for s in specks if not s['theOtherDrawerHasADarkPxWithin1Px']), specksEach=sorted(specks, key=lambda s: (s['box'][1], s['box'][0])),
                redWithNoGreenStandingInTwoOfThree=[dict(x=int(x) + x0, y=int(y) + y0, rgbPerDraw=[[int(v) for v in im[y, x]] for im in ims], theOtherDrawersRgbPerDraw=[[int(v) for v in im[y, x]] for im in O[0]]) for y, x in zip(ry, rx)])
rep = dict(tool='pipeline/heads/donnie/tripo/specks_on_two_drawers.py', headSha256=(recs[0].get('head') or {}).get('sha256'), checkout=(recs[0].get('checkout') or {}).get('commit'), camera=recs[0].get('camera'), box=[x0, y0, x1, y1],
           darkUnder=a.dark, speckAtMostPx=a.speck, greenUnderShareOfRed=a.green_under, redOver=a.red_over, a=tell(A, B, a.a.split(',')), b=tell(B, A, a.b.split(',')))
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
for k in 'ab':
    r = rep[k]; print(k, r['drawerAsked'], 'dark per draw', r['darkPxPerDraw'], 'standing', r['darkPxStandingInTwoOfThree'], 'large parts', [(p['px'], p['box']) for p in r['largeParts']], 'specks', r['specks'], 'only here', r['specksOnlyOnThisDrawer'])
    [print('  speck', s) for s in r['specksEach']]; [print('  red', s) for s in r['redWithNoGreenStandingInTwoOfThree']]
