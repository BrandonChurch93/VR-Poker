#!/usr/bin/env python3
"""hair_box_and_nose_to_lip.py: where the hair, the mustache's paint and the nose-to-lip line stand in a head file at rest (reads only).
Asked by the shop's builder (the lead's B3301, B3370, B3406): the clippers hear a cut by the blade's reach to the hair, and tell
the mustache from the hair by a length from the mouth.

    python3 -B hair_box_and_nose_to_lip.py --tier film=donnie-head.film.glb:FILM.npz --tier rough=donnie-head.rough.glb:ROUGH.npz --out r.json

TIER.npz is paint_front.py's N.npz of the same file at rest with --box -70,-170,70,-10 --step 0.25 (the paint laid flat from the front,
the nearest place to the front kept, with each place's depth, draw and triangle).

THE FRAME: the root node donnie_head's own frame, in which the draws head and hair are stored with no move of their own (their
POSITION as it stands in the file). Metres in the file; said here in mm and in m. +x to his left (eyeball_L stands at +x), +y up,
+z out of the face. The root node itself carries a move to its parent (its translation, said as rootsMoveToItsParentM).
THE HAIR: film: the box round every vertex of the draw hair. rough: the box round the vertices of the draw head marked _PART 6
(the hair lies in the head's draw on rough). Also the box of the hair's vertices under y -40 mm (the part behind and under the ears).
THE MUSTACHE: its paint, not a mesh: the places of the flat map on the draw head darker than Rec. 709 luminance 70 of the sRGB
values (paint_front.py's rule), the largest patch joined by a side or a corner; its box in x and y, and in z the least and greatest
depth of its places; its middle is the box's middle.
THE NOSE-TO-LIP LINE: the mean depth of the draw head over the columns within 1 mm of x 0, row by row downward (0.25 mm a row):
the nose's tip is the greatest depth; going down from it, turning points told by a fall or rise of 1 mm or more: the nose's
underside (least depth), the upper lip's foremost place (greatest), the mouth's line (least). Said: each one's y and z, and the
lengths from the nose's underside to the upper lip's foremost place and to the mouth's line, in y and along the straight line.
What it does not say: where the head stands in the room at a tick (the men's builder's), or how anything looks."""
import argparse, hashlib, json, os, sys
import numpy as np
from scipy import ndimage
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.dont_write_bytecode = True
import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--tier', action='append', required=True); ap.add_argument('--out'); a = ap.parse_args()
X0, Y1, ST = -70.0, -10.0, 0.25; sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); r1 = lambda v: [round(float(x), 1) for x in v]; m4 = lambda v: [round(float(x) / 1000, 4) for x in v]
def box(P): return dict(minMm=r1(P.min(0)), maxMm=r1(P.max(0)), minM=m4(P.min(0)), maxM=m4(P.max(0)), middleM=m4((P.min(0) + P.max(0)) / 2), halfSizesM=m4((P.max(0) - P.min(0)) / 2), vertices=int(len(P)))
out = dict(tool='pipeline/heads/donnie/tripo/hair_box_and_nose_to_lip.py', frame="the root node donnie_head's own frame (the draws head and hair stand in it with no move of their own); +x to his left, +y up, +z out of the face; metres in the file", tiers={})
for spec in a.tier:
    name, rest = spec.split('='); glb, npz = rest.split(':'); J, B = glbio.load(glb); row = dict(head=dict(file=os.path.basename(glb), sha256=sha(glb)))
    root = next(n for n in J['nodes'] if n.get('name') == 'donnie_head'); row['rootsMoveToItsParentM'] = root.get('translation', [0, 0, 0]); row['rootsChildren'] = [J['nodes'][c]['name'] for c in root['children']]
    for nm in ('eyeball_L', 'eyeball_R'): row[nm + 'NodeAtM'] = m4(np.array(next(n for n in J['nodes'] if n.get('name') == nm)['translation']) * 1000)
    hn = next((n for n in J['nodes'] if n.get('name') == 'hair'), None)
    if hn is not None: H = np.asarray(glbio.acc(J, B, J['meshes'][hn['mesh']]['primitives'][0]['attributes']['POSITION']), float) * 1000; row['hairIs'] = 'the draw hair'
    else:
        pr = J['meshes'][next(n for n in J['nodes'] if n.get('name') == 'head')['mesh']]['primitives'][0]; P = np.asarray(glbio.acc(J, B, pr['attributes']['POSITION']), float) * 1000
        H = P[np.asarray(glbio.acc(J, B, pr['attributes']['_PART'])).reshape(-1) == 6]; row['hairIs'] = 'the vertices of the draw head marked _PART 6'
    row['hair'] = box(H); row['hairUnderYMinus40Mm'] = box(H[H[:, 1] < -40])
    z = np.load(npz); dep = z['depth']; rgb = z['rgb'].astype(float); who = z['draw']; hd = list(z['names']).index('head'); Hh, W = dep.shape
    assert (Hh, W) == (640, 560), 'the map is not of --box -70,-170,70,-10 --step 0.25'
    lum = 0.2126 * rgb[..., 0] + 0.7152 * rgb[..., 1] + 0.0722 * rgb[..., 2]; dark = (who == hd) & (lum < 70); lab, n = ndimage.label(dark, structure=np.ones((3, 3)))
    sizes = ndimage.sum(dark, lab, range(1, n + 1)); k = int(np.argmax(sizes)) + 1; rr, cc = np.nonzero(lab == k); xs = X0 + (cc + 0.5) * ST; ys = Y1 - (rr + 0.5) * ST; zs = dep[rr, cc]
    lo = np.array([xs.min() - ST / 2, ys.min() - ST / 2, zs.min()]); hi = np.array([xs.max() + ST / 2, ys.max() + ST / 2, zs.max()])
    row['mustachePaint'] = dict(rule='draw head, luminance under 70, the largest joined patch', places=int(len(rr)), mm2=round(len(rr) * ST * ST, 1), patches=int(n), nextPatchPlaces=int(sorted(sizes)[-2]) if n > 1 else 0, minMm=r1(lo), maxMm=r1(hi), minM=m4(lo), maxM=m4(hi), middleM=m4((lo + hi) / 2), halfSizesM=m4((hi - lo) / 2),
                                onTheMiddleColumnsYMm=r1([ys[np.abs(xs) <= 1].max() + ST / 2, ys[np.abs(xs) <= 1].min() - ST / 2]) if (np.abs(xs) <= 1).any() else None)
    cols = [c for c in range(W) if abs(X0 + (c + 0.5) * ST) <= 1.0]; prof = np.array([dep[r, cols][who[r, cols] == hd].mean() if (who[r, cols] == hd).any() else np.nan for r in range(Hh)]); yy = Y1 - (np.arange(Hh) + 0.5) * ST
    tip = int(np.nanargmax(prof)); turns = []; best = tip; want = 'least'
    for r in range(tip + 1, Hh):
        if np.isnan(prof[r]): continue
        if want == 'least':
            if prof[r] < prof[best]: best = r
            elif prof[r] - prof[best] >= 1.0: turns.append(best); best = r; want = 'greatest'
        else:
            if prof[r] > prof[best]: best = r
            elif prof[best] - prof[r] >= 1.0: turns.append(best); best = r; want = 'least'
        if len(turns) == 3: break
    pt = lambda r: dict(yMm=round(float(yy[r]), 2), zMm=round(float(prof[r]), 2), atM=[0.0, round(float(yy[r]) / 1000, 4), round(float(prof[r]) / 1000, 4)])
    sn, ls, st_ = turns; ln = lambda p, q: round(float(np.hypot(yy[p] - yy[q], prof[p] - prof[q])), 1)
    row['noseToLip'] = dict(columns='within 1 mm of x 0', nosesTip=pt(tip), nosesUnderside=pt(sn), upperLipsForemostPlace=pt(ls), mouthsLine=pt(st_),
                            fromTheNosesUndersideToTheUpperLipsForemostPlaceMm=dict(inY=round(float(yy[sn] - yy[ls]), 1), straight=ln(sn, ls)), fromTheNosesUndersideToTheMouthsLineMm=dict(inY=round(float(yy[sn] - yy[st_]), 1), straight=ln(sn, st_)))
    out['tiers'][name] = row
    print(name, row['head']['sha256'][:8], '| hair mm', row['hair']['minMm'], row['hair']['maxMm'], '| under y -40', row['hairUnderYMinus40Mm']['minMm'], row['hairUnderYMinus40Mm']['maxMm'], '| mustache paint mm', row['mustachePaint']['minMm'], row['mustachePaint']['maxMm'], 'places', row['mustachePaint']['places'], 'next patch', row['mustachePaint']['nextPatchPlaces'], 'mid y', row['mustachePaint']['onTheMiddleColumnsYMm'],
          '| tip', pt(tip)['yMm'], pt(tip)['zMm'], 'underside', pt(sn)['yMm'], pt(sn)['zMm'], 'upper lip', pt(ls)['yMm'], pt(ls)['zMm'], 'mouth line', pt(st_)['yMm'], pt(st_)['zMm'], '| underside to lip', row['noseToLip']['fromTheNosesUndersideToTheUpperLipsForemostPlaceMm'], 'to mouth line', row['noseToLip']['fromTheNosesUndersideToTheMouthsLineMm'], '| root', row['rootsMoveToItsParentM'])
if a.out: json.dump(out, open(a.out, 'w'), indent=1)
