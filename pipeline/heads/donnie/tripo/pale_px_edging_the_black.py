#!/usr/bin/env python3
"""pale_px_edging_the_black.py: a READER (B2791 (2)(c), with B1988 (4)). The pale px that edge the black of the open mouth (the dotted pale
rim both readers of d68 named at the corner and along the lower lip's inner edge), counted on three draws of one still and held only where
they stand in at least two of the three.

    python3 pale_px_edging_the_black.py --draws A.png,B.png,C.png --box x0,y0,x1,y1 [--black 0] [--pale-over 200] [--out r.json]

Each draw is ring_still.mjs's still with its .record.json beside it; the three must be of one head file, one drawer, one camera, one face
and one page, and each still's sha256 must be the one its record names (asserted). In the box (x1 and y1 stand outside) a px is BLACK
when each of R, G, B is --black (0) or less; THE OPENING is the largest set of black px of the box joined by a side. A px EDGES the black
when it is not black and a px of the opening stands on one of its 8 sides. It is PALE when its lum (0.2126 r + 0.7152 g + 0.0722 b) is
over --pale-over. SAID: per draw the px that edge the black and the pale ones among them; the pale edge px that stand in at least two draws of
three, joined by a side or a corner into groups with their boxes and each px's colours in each draw (the same keys as lit_px_enclosed_by_black.py's
reading, so lit_px_by_owner.py says whose draw each is: the head file's, or the mouth's own draw's teeth); the px in one draw only; the edge px
of the first draw by band of lum. It changes nothing and judges nothing. What it cannot say: whether a pale px is a tooth, a lip's
highlight or a fault; lit_px_by_owner.py says only whose draw it is.
"""
import argparse, hashlib, json, os
import numpy as np
from PIL import Image
from scipy import ndimage
ap = argparse.ArgumentParser(); ap.add_argument('--draws', required=True); ap.add_argument('--box', required=True); ap.add_argument('--black', type=int, default=0); ap.add_argument('--pale-over', type=float, default=200.0); ap.add_argument('--out'); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); x0, y0, x1, y1 = [int(v) for v in a.box.split(',')]; F = a.draws.split(','); assert len(F) == 3 and len(set(F)) == 3, 'three draws'
R = [json.load(open(f + '.record.json')) for f in F]; one = lambda g: len({json.dumps(g(r), sort_keys=True) for r in R}) == 1
assert one(lambda r: r['head']['sha256']) and one(lambda r: r['drawerAsked']) and one(lambda r: r['camera']) and one(lambda r: r['face']) and one(lambda r: r['checkout']['commit']), 'the three draws are not of one head, drawer, camera, face and page'
assert all(sha(f) == r['pngSha256'] for f, r in zip(F, R)), 'a still is not the one its record names'
E8 = np.ones((3, 3), int); W = np.array([0.2126, 0.7152, 0.0722]); pale = []; ims = []; per = []; bands = None
for f in F:
    im = np.asarray(Image.open(f).convert('RGB')).astype(int); ims.append(im); c = im[y0:y1, x0:x1]; lit = c.max(axis=2) > a.black; L = c @ W
    bl, bm = ndimage.label(~lit); opening = bl == (1 + int(np.argmax(ndimage.sum(~lit, bl, range(1, bm + 1))))) if bm else np.zeros_like(lit)
    edge = lit & ndimage.binary_dilation(opening, structure=E8); p = edge & (L > a.pale_over); pale.append(p); per.append(dict(openingPx=int(opening.sum()), pxThatEdgeTheBlack=int(edge.sum()), paleAmongThem=int(p.sum())))
    if bands is None: bands = {'%d to %d' % (lo, hi): int((edge & (L > lo) & (L <= hi)).sum()) for lo, hi in ((0, 60), (60, 120), (120, 160), (160, 200), (200, 230), (230, 255))}
n = sum(p.astype(int) for p in pale); two = n >= 2; lab, m = ndimage.label(two, structure=E8); G = []
for i in range(1, m + 1):
    ys, xs = np.nonzero(lab == i)
    G.append(dict(px=len(ys), box=[int(xs.min()) + x0, int(ys.min()) + y0, int(xs.max()) + x0 + 1, int(ys.max()) + y0 + 1],
                  pxAt=[dict(at=[int(x) + x0, int(y) + y0], inDraws=int(n[y, x]), colours=[[int(v) for v in im[y + y0, x + x0]] for im in ims]) for y, x in zip(ys, xs)]))
G.sort(key=lambda g: (g['box'][0], g['box'][1])); r0 = R[0]
doc = dict(tool='pipeline/heads/donnie/tripo/pale_px_edging_the_black.py', rules=dict(blackIsEachOfRGBAtMost=a.black, paleIsLumOver=a.pale_over, lum='0.2126 r + 0.7152 g + 0.0722 b', edgesTheBlack='not black, a px of the opening on one of its 8 sides', heldInAtLeastDrawsOf3=2), box=[x0, y0, x1, y1],
           head=r0['head'], drawer=r0['drawerAsked'], camera=r0['camera'], face=r0['face'], page=dict(commit=r0['checkout']['commit'], filesThatDifferFromTheCommit=[r['checkout'].get('filesThatDifferFromTheCommit') for r in R]),
           draws=[dict(file=os.path.basename(f), sha256=sha(f), **q) for f, q in zip(F, per)], edgePxOfTheFirstDrawByLum=bands, pxInAtLeastTwoDrawsOfThree=int(two.sum()), pxInOneDrawOnly=int((n == 1).sum()), groups=G)
if a.out: json.dump(doc, open(a.out, 'w'), indent=1)
print(doc['head']['sha256'][:8], doc['drawer'], [(d['pxThatEdgeTheBlack'], d['paleAmongThem']) for d in doc['draws']], 'pale in two of three', doc['pxInAtLeastTwoDrawsOfThree'], 'in one only', doc['pxInOneDrawOnly'], bands, [(g['box'], g['px']) for g in G])
