#!/usr/bin/env python3
"""lit_px_enclosed_by_black.py: a READER (B2791 (1), with B1988 (4)). Px that are not black and stand as islands wholly enclosed by black in the
open mouth, counted on three draws of one still and held only where they stand in at least two of the three.

    python3 lit_px_enclosed_by_black.py --draws A.png,B.png,C.png --box x0,y0,x1,y1 [--black 0] [--most 64] [--out r.json]

Each draw is ring_still.mjs's still with its .record.json beside it; the three must be of one head file, one drawer, one camera, one face
and one page, and each still's sha256 must be the one its record names (asserted). In the box (x1 and y1 stand outside) a px is BLACK
when each of R, G, B is --black (0) or less. An ISLAND is a set of px that are not black, joined by a side or a corner, of --most (64) px
or fewer, that does not touch the box's edge: so every px beside it, on all 8 sides, is black. THE OPENING is the largest set of black
px of the box joined by a side; an island counts only when every black px beside it is of the opening (islands in other black of the
box are said apart as islandsOutsideTheOpening and carry no bar). A px joined to the lip by a corner alone
is therefore no island; such px (not black, no px that is not black on any of its 4 sides, at least one on a corner, in a set of over
--most px) are counted apart as joinedByACornerAlone and carry no bar here.
SAID: per draw the islands' px; the px that stand in an island in at least two draws of three, joined into islands (groups) with their boxes and
each px's colours in each draw; the px in one draw only; the black px of the box in the first draw; joinedByACornerAlone per draw and
held, by place. It changes nothing, judges nothing and names no row of the head file (trace_box.py and lit_px_by_owner.py do that).
"""
import argparse, hashlib, json, os
import numpy as np
from PIL import Image
from scipy import ndimage
ap = argparse.ArgumentParser(); ap.add_argument('--draws', required=True); ap.add_argument('--box', required=True); ap.add_argument('--black', type=int, default=0); ap.add_argument('--most', type=int, default=64); ap.add_argument('--out'); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); x0, y0, x1, y1 = [int(v) for v in a.box.split(',')]; F = a.draws.split(','); assert len(F) == 3 and len(set(F)) == 3, 'three draws'
R = [json.load(open(f + '.record.json')) for f in F]; one = lambda g: len({json.dumps(g(r), sort_keys=True) for r in R}) == 1
assert one(lambda r: r['head']['sha256']) and one(lambda r: r['drawerAsked']) and one(lambda r: r['camera']) and one(lambda r: r['face']) and one(lambda r: r['checkout']['commit']), 'the three draws are not of one head, drawer, camera, face and page'
assert all(sha(f) == r['pngSha256'] for f, r in zip(F, R)), 'a still is not the one its record names'
E8 = np.ones((3, 3), int); isl = []; cor = []; out = []; ims = []; blackPx = None
for f in F:
    im = np.asarray(Image.open(f).convert('RGB')).astype(int); ims.append(im); c = im[y0:y1, x0:x1]; lit = c.max(axis=2) > a.black
    if blackPx is None: blackPx = int((~lit).sum())
    bl, bm = ndimage.label(~lit); opening = bl == (1 + int(np.argmax(ndimage.sum(~lit, bl, range(1, bm + 1))))) if bm else np.zeros_like(lit)
    lab, m = ndimage.label(lit, structure=E8); h = np.zeros_like(lit); big = np.zeros_like(lit); away = np.zeros_like(lit)
    for i, sl in enumerate(ndimage.find_objects(lab), 1):
        part = lab[sl] == i; edge = sl[0].start == 0 or sl[1].start == 0 or sl[0].stop == lit.shape[0] or sl[1].stop == lit.shape[1]
        if part.sum() <= a.most and not edge:
            full = lab == i; ring = ndimage.binary_dilation(full, structure=E8) & ~full
            if opening[ring].all(): h |= full
            else: away |= full
        else: big[sl] |= part
    p = np.pad(lit, 1); side = p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:]; corner = p[:-2, :-2] | p[:-2, 2:] | p[2:, :-2] | p[2:, 2:]
    isl.append(h); cor.append(big & ~side & corner); out.append(away)
def held(H):
    n = sum(h.astype(int) for h in H); two = n >= 2; lab, m = ndimage.label(two, structure=E8); G = []
    for i in range(1, m + 1):
        ys, xs = np.nonzero(lab == i)
        G.append(dict(px=len(ys), box=[int(xs.min()) + x0, int(ys.min()) + y0, int(xs.max()) + x0 + 1, int(ys.max()) + y0 + 1],
                      pxAt=[dict(at=[int(x) + x0, int(y) + y0], inDraws=int(n[y, x]), colours=[[int(v) for v in im[y + y0, x + x0]] for im in ims]) for y, x in zip(ys, xs)]))
    return int(two.sum()), int((n == 1).sum()), sorted(G, key=lambda g: (g['box'][0], g['box'][1]))
t, o, G = held(isl); ct, co, CG = held(cor); at, ao, AG = held(out); r0 = R[0]
doc = dict(tool='pipeline/heads/donnie/tripo/lit_px_enclosed_by_black.py', rules=dict(blackIsEachOfRGBAtMost=a.black, anIslandIsAtMostPx=a.most, joinedByASideOrACorner=True, heldInAtLeastDrawsOf3=2), box=[x0, y0, x1, y1],
           head=r0['head'], drawer=r0['drawerAsked'], camera=r0['camera'], face=r0['face'], page=dict(commit=r0['checkout']['commit'], filesThatDifferFromTheCommit=[r['checkout'].get('filesThatDifferFromTheCommit') for r in R]),
           draws=[dict(file=os.path.basename(f), sha256=sha(f), islandsPx=int(h.sum()), joinedByACornerAlonePx=int(c.sum())) for f, h, c in zip(F, isl, cor)], blackPxOfTheBoxInTheFirstDraw=blackPx,
           pxInAtLeastTwoDrawsOfThree=t, pxInOneDrawOnly=o, groups=G, islandsOutsideTheOpening=dict(pxInAtLeastTwoDrawsOfThree=at, groups=[dict(px=g['px'], box=g['box']) for g in AG]), joinedByACornerAlone=dict(pxInAtLeastTwoDrawsOfThree=ct, pxInOneDrawOnly=co, groups=CG))
if a.out: json.dump(doc, open(a.out, 'w'), indent=1)
print(doc['head']['sha256'][:8], doc['drawer'], 'islands px per draw', [d['islandsPx'] for d in doc['draws']], 'in two of three', t, 'in one only', o, [(g['box'], g['px']) for g in G], '| outside the opening', at, '| joined by a corner alone, held', ct, [(g['box'], g['px']) for g in CG][:12], '| black px', blackPx)
