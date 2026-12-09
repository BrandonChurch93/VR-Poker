#!/usr/bin/env python3
"""rough_px_in_a_box_by_part_and_points.py: a print, read-only (B4840 (5)): the "rough px" of a blind reader's rule in a box of a
still, each by the part that draws it, with the triangles and points under them, laid beside the points under the line px of
other prints of this builder. It changes nothing and judges nothing.

    python3 -B second_builder/rough_px_in_a_box_by_part_and_points.py --still S.png --trace T.json --box x0,y0,x1,y1 [--over 30]
        [--line NAME=ROWPRINT.json,TRACE.json ...] [--points NAME=n,n,n ...] [--says "..."] --out OUT.json

THE RULE (reader y2 on sheet m383, as the faces' owner mailed it, STATED): a px is rough when its Lum (0.299 R + 0.587 G + 0.114 B)
differs from the median of its 3x3 neighbourhood by more than --over. The median is taken on the whole still (scipy's median_filter,
size 3, edges mirrored); px of the box are counted, x1 and y1 not in it. Beside it the PALE rough px (Lum over the median) and the
DARK ones (under it) are told apart.
THE PART: from T.json (trace_box.py's): the draw's name, or for the draw head the greatest _PART of the triangle's three points
(0: "the head's skin"; N: "the mouth's piece N"). A px the trace does not hold is "not in the trace".
--line: ROWPRINT.json is thin_pale_line_px_by_part.py's; its rows of the head's skin with both neighbours on the skin are looked up
in its own TRACE.json; the points and triangles under them are laid beside the rough px's: how many are under both.
--points: a named list of point rows (for one that a trial moved), laid beside in the same way. The point rows of fitted files of
one tier are the same rows (said by the caller; not read here). numpy, PIL, scipy."""
import argparse, hashlib, json, os, subprocess
import numpy as np
from PIL import Image
from scipy import ndimage
ap = argparse.ArgumentParser(); ap.add_argument('--still', required=True); ap.add_argument('--trace', required=True); ap.add_argument('--box', required=True); ap.add_argument('--over', type=float, default=30.0)
ap.add_argument('--line', action='append', default=[]); ap.add_argument('--points', action='append', default=[]); ap.add_argument('--says', default=''); ap.add_argument('--out', required=True); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
def kind(p):
    if p is None: return 'not in the trace'
    d = p.get('drawnByThatRule')
    if not d: return 'nothing'
    if d['draw'] != 'head': return d['draw']
    return "the head's skin" if max(d['parts']) == 0 else "the mouth's piece %d" % max(d['parts'])
def under(pxs, at):
    by = {}; tris = set(); pts = set(); rest = []
    for q in pxs:
        p = at.get(q); k = kind(p); by[k] = by.get(k, 0) + 1; d = (p or {}).get('drawnByThatRule')
        if d and d['draw'] == 'head':
            tris.add(int(d['triangleRow'])); pts.update(int(i) for i in d['points']); rest += [list(v) for v in d.get('pointsAtRestMm', [])]
    return dict(sorted(by.items(), key=lambda kv: -kv[1])), tris, pts, rest
x0, y0, x1, y1 = [int(v) for v in a.box.split(',')]; im = np.asarray(Image.open(a.still).convert('RGB')).astype(float); L = im @ np.array([0.299, 0.587, 0.114]); M = ndimage.median_filter(L, size=3, mode='mirror'); D = L - M
T = json.load(open(a.trace)); assert T['still']['sha256'] == sha(a.still), 'the trace is not of this still'; at = {tuple(p['at']): p for p in T['px']}
box = [(x, y) for y in range(y0, y1) for x in range(x0, x1)]; rough = [q for q in box if abs(D[q[1], q[0]]) > a.over]; pale = [q for q in rough if D[q[1], q[0]] > 0]; dark = [q for q in rough if D[q[1], q[0]] < 0]
byAll, _, _, _ = under(box, at); by, tris, pts, rest = under(rough, at); byP, _, _, _ = under(pale, at); byD, _, _, _ = under(dark, at); R = np.array(rest) if rest else np.zeros((0, 3))
beside = {}
for l in a.line:
    name, v = l.split('=', 1); rp, tr = v.split(','); P = json.load(open(rp)); T2 = json.load(open(tr)); assert P['still']['sha256'] == T2['still']['sha256'], 'the row print and its trace are of two stills'; at2 = {tuple(p['at']): p for p in T2['px']}
    rows = [r for r in P['rows'] if r['kind'] == "the head's skin" and r['neighbours'] == ["the head's skin", "the head's skin"]]; _, t2, p2, _ = under([tuple(r['px']) for r in rows], at2)
    beside[name] = dict(rowPrint=dict(file=os.path.basename(rp), sha256=sha(rp)), trace=dict(file=os.path.basename(tr), sha256=sha(tr)), still=P['still'], head=T2.get('head'), linePx=len(rows), itsPoints=len(p2), itsTriangles=len(t2),
                        pointsUnderBoth=sorted(pts & p2), pointsUnderBothCount=len(pts & p2), trianglesUnderBoth=sorted(tris & t2), trianglesUnderBothCount=len(tris & t2))
for l in a.points:
    name, v = l.split('=', 1); p2 = {int(i) for i in v.split(',')}; beside[name] = dict(namedPoints=sorted(p2), itsPoints=len(p2), pointsUnderBoth=sorted(pts & p2), pointsUnderBothCount=len(pts & p2))
here = os.path.dirname(os.path.abspath(__file__)); git = lambda *c: subprocess.run(['git', '-C', here, *c], capture_output=True, text=True).stdout.strip()
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/rough_px_in_a_box_by_part_and_points.py', toolSha256=sha(os.path.abspath(__file__)), says=a.says, how=__doc__,
           still=dict(file=os.path.basename(a.still), sha256=sha(a.still), px=[int(im.shape[1]), int(im.shape[0])]), trace=dict(file=os.path.basename(a.trace), sha256=sha(a.trace)), head=T.get('head'), box=[x0, y0, x1, y1], overLum=a.over,
           pxOfTheBox=len(box), everyPxOfTheBoxByPart=byAll, roughPx=len(rough), roughPxByPart=by, paleRoughPx=len(pale), paleRoughPxByPart=byP, darkRoughPx=len(dark), darkRoughPxByPart=byD,
           roughPxXFromTo=[min(q[0] for q in rough), max(q[0] for q in rough)] if rough else None, roughPxYFromTo=[min(q[1] for q in rough), max(q[1] for q in rough)] if rough else None,
           px=[dict(at=list(q), lum=round(float(L[q[1], q[0]]), 1), overItsMedian=round(float(D[q[1], q[0]]), 1), part=kind(at.get(q)), triangle=(int(at[q]['drawnByThatRule']['triangleRow']) if at.get(q) and at[q].get('drawnByThatRule') else None)) for q in rough],
           trianglesUnderTheRoughPx=sorted(tris), pointsUnderTheRoughPx=sorted(pts), theirRestPlacesMmFromTo=dict(x=[round(float(R[:, 0].min()), 1), round(float(R[:, 0].max()), 1)], y=[round(float(R[:, 1].min()), 1), round(float(R[:, 1].max()), 1)], z=[round(float(R[:, 2].min()), 1), round(float(R[:, 2].max()), 1)]) if len(R) else None,
           besideOtherPrints=beside, checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--short').split('\n') if l.strip()])))
json.dump(out, open(a.out, 'w'), indent=1, allow_nan=False)
print('%s box %s | rough px %d %s | pale %d %s | dark %d %s | triangles %d points %d | rest mm %s' % (os.path.basename(a.still), a.box, len(rough), json.dumps(by), len(pale), json.dumps(byP), len(dark), json.dumps(byD), len(tris), len(pts), json.dumps(out['theirRestPlacesMmFromTo'])))
for k, b in beside.items(): print('  beside %s: its points %d, under both %d %s%s' % (k, b['itsPoints'], b['pointsUnderBothCount'], b['pointsUnderBoth'][:14], (' | its line px %d, triangles %d, under both %d' % (b['linePx'], b['itsTriangles'], b['trianglesUnderBothCount'])) if 'linePx' in b else ''))
