#!/usr/bin/env python3
"""px_by_part_in_a_box.py: a READER (B4383 (3): a print by parts before any trial). The px of a box of one still that pass a rule
on Lum (0.2126 R + 0.7152 G + 0.0722 B of the still's 8-bit px), each named by the triangle the page draws there (trace_box.py's
trace of the same still and head file). It changes nothing and judges nothing; it does not say how the place looks.

    python3 -B second_builder/px_by_part_in_a_box.py --still S.png --trace T.json --glb FITTED.glb --box x0,y0,x1,y1
            (--lum-over N | --lum-under N) [--near-lum-under M,D] [--says "..."] --out r.json

--near-lum-under M,D: a px passes only if a px of the still with Lum under M stands within D px of it (to the side, above, below
or cornerwise), as a blind reader's rule "within 2 px of the dark piece" asks.

x1 and y1 are not read; the box must lie inside the trace's box. WHAT A PX IS, by the _PART of the three vertices of its triangle
(the join's pipeline/mouth: 0 skin, 1 upper teeth, 2 lower teeth, 3 tongue, 4 gums, 5 hollow): "the head's skin" (the draw head,
all 0), "the mouth's piece N" (the draw head, the greatest N), another draw by its name, "nothing" (no triangle of the head file).
BY KIND, for the px that pass and beside them for the box's other px of the same kind: how many, where (px), the median drawn Lum,
the median Lum of the head's own colour picture there (the paint), how squarely the side seen faces the camera (1 = square on) and
how it leans (degrees, under 0 it faces down), the rest places of the triangles' vertices (mm, the head's frame; +x is picture
right), the triangles with the most px, how many px have a channel at 255, and what lies next behind (the first thing on the ray
behind the px's own triangle, by kind)."""
import argparse, collections, hashlib, json, os, subprocess, sys
import numpy as np
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('--still', required=True); ap.add_argument('--trace', required=True); ap.add_argument('--glb', required=True); ap.add_argument('--box', required=True)
ap.add_argument('--lum-over', type=float); ap.add_argument('--lum-under', type=float); ap.add_argument('--near-lum-under'); ap.add_argument('--says', default=''); ap.add_argument('--out', required=True); a = ap.parse_args()
assert (a.lum_over is None) != (a.lum_under is None), 'one rule'
here = os.path.dirname(os.path.abspath(__file__)); git = lambda *c: subprocess.run(('git', '-C', here) + c, capture_output=True, text=True).stdout.strip(); sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
T = json.load(open(a.trace)); assert T['still']['sha256'] == sha(a.still) and T['head']['sha256'] == sha(a.glb), 'the trace is of another still or head file'
x0, y0, x1, y1 = [int(v) for v in a.box.split(',')]; im = np.asarray(Image.open(a.still).convert('RGB')).astype(float); lum = im @ np.array([0.2126, 0.7152, 0.0722]); by = {tuple(p['at']): p for p in T['px']}
def kind(d):
    if not d: return 'nothing'
    if d['draw'] != 'head': return d['draw']
    return "the head's skin" if max(d['parts']) == 0 else "the mouth's piece %d" % max(d['parts'])
L = lambda c: 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; med = lambda v: round(float(np.median(v)), 1) if len(v) else None
def tell(ps):
    if not ps: return dict(px=0)
    ds = [p['drawnByThatRule'] for p, _ in ps if p.get('drawnByThatRule')]; xs = [x for _, (x, y) in ps]; ys = [y for _, (x, y) in ps]; tri = collections.Counter('%s %d' % (d['draw'], d['triangleRow']) for d in ds)
    R = np.array([q for d in ds for q in d.get('pointsAtRestMm', [])]); beh = collections.Counter(kind(p['behindIt'][0]) if p.get('behindIt') else 'nothing behind' for p, _ in ps)
    return dict(px=len(ps), pxXFromTo=[min(xs), max(xs)], pxYFromTo=[min(ys), max(ys)], medianDrawnLum=med([lum[y, x] for x, y in zip(xs, ys)]), medianPaintLum=med([L(d['coloursOfTheHeadsOwnPictureThere']) for d in ds if d.get('coloursOfTheHeadsOwnPictureThere')]),
                medianFacesTheCamera=med([d['facesTheCamera'] for d in ds if 'facesTheCamera' in d]), medianLeansUpDeg=med([d['leansUpDeg'] for d in ds if 'leansUpDeg' in d]), sideSeen=dict(collections.Counter(d.get('faces') for d in ds)),
                restPlacesMm=dict(min=[round(float(v), 1) for v in R.min(0)], max=[round(float(v), 1) for v in R.max(0)]) if len(R) else None, triangles=len(tri), trianglesWithTheMostPx=dict(tri.most_common(5)),
                pxWithAChannelAt255=int(sum(1 for x, y in zip(xs, ys) if im[y, x].max() >= 255)), nextBehindByKind=dict(beh))
passes, others = collections.defaultdict(list), collections.defaultdict(list)
near = (float(a.near_lum_under.split(',')[0]), int(a.near_lum_under.split(',')[1])) if a.near_lum_under else None
for y in range(y0, y1):
    for x in range(x0, x1):
        p = by.get((x, y)); assert p is not None, 'px %d,%d is not in the trace' % (x, y); ok = lum[y, x] > a.lum_over if a.lum_over is not None else lum[y, x] < a.lum_under
        if ok and near: ok = bool((lum[y - near[1]:y + near[1] + 1, x - near[1]:x + near[1] + 1] < near[0]).any())
        (passes if ok else others)[kind(p.get('drawnByThatRule'))].append((p, (x, y)))
r = dict(tool='pipeline/heads/donnie/tripo/second_builder/px_by_part_in_a_box.py', toolSha256=sha(os.path.abspath(__file__)), says=a.says, still=dict(file=os.path.basename(a.still), sha256=sha(a.still)), head=dict(file=os.path.basename(a.glb), sha256=sha(a.glb)),
         shapesLaid=T.get('shapesLaid'), camera=T.get('camera'), box=[x0, y0, x1, y1], rule=('Lum over %g' % a.lum_over if a.lum_over is not None else 'Lum under %g' % a.lum_under) + (', a px with Lum under %g within %d px' % near if near else ''), pxOfTheBox=(x1 - x0) * (y1 - y0),
         pxThatPass=sum(len(v) for v in passes.values()), pxThatPassByKind={k: len(v) for k, v in passes.items()}, thatPass={k: tell(v) for k, v in passes.items()}, theBoxsOtherPx={k: tell(v) for k, v in others.items()},
         checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--short').splitlines() if l.strip()])))
json.dump(r, open(a.out, 'w'), indent=1); print(json.dumps(dict(box=r['box'], rule=r['rule'], pxThatPass=r['pxThatPass'], byKind=r['pxThatPassByKind'])))
for k, v in r['thatPass'].items(): print(k, json.dumps({q: v[q] for q in v if q not in ('trianglesWithTheMostPx',)}))
