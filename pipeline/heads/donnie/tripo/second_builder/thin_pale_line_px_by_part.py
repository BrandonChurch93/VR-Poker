#!/usr/bin/env python3
"""thin_pale_line_px_by_part.py: a PRINT (B4516 (3), B4546): a box's thin pale line px (dots), named by part. It judges nothing.

    python3 -B thin_pale_line_px_by_part.py --still S.png --trace T.json --box x0,y0,x1,y1 [--over 12] [--says ".."] --out r.json

Lum is 0.2126 R + 0.7152 G + 0.0722 B of the still's 8-bit px. The box is read as px_by_part_in_a_box.py reads one (x0 to x1 - 1,
y0 to y1 - 1). A LINE PX is a px of the box whose Lum stands --over or more over BOTH its neighbours across: the px left and right
of it, or the px above and under it (whichever pair gives the greater least rise). For each line px the trace (trace_box.py's, of
the same still) names what the page draws there (the head's skin, a mouth's piece by number, another draw), and the same for its
two neighbours across; with the head's own picture's colour there (the paint, no light) at the px and at the two neighbours. Said
in all: the line px by kind; of the line px on the head's skin with both neighbours on the head's skin: the median rise as drawn
and the median rise of the PAINT (the px's paint Lum less the mean of the two neighbours'), how many have a paint rise of half
the drawn rise or more (the paint itself is paler there), how many lie on another triangle than both neighbours, how many have a
channel at 255, how the triangle faces the camera against its neighbours' (median difference of facesTheCamera)."""
import argparse, hashlib, json, os, subprocess
import numpy as np
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('--still', required=True); ap.add_argument('--trace', required=True); ap.add_argument('--box', required=True); ap.add_argument('--over', type=float, default=12.0); ap.add_argument('--says', default=''); ap.add_argument('--out', required=True); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); W3 = np.array([0.2126, 0.7152, 0.0722]); r1 = lambda v: round(float(v), 1); med = lambda v: r1(np.median(v)) if len(v) else None
x0, y0, x1, y1 = [int(v) for v in a.box.split(',')]; im = np.asarray(Image.open(a.still).convert('RGB')).astype(float); lum = im @ W3; T = json.load(open(a.trace)); assert T['still']['sha256'] == sha(a.still), 'the trace is not of this still'
by = {tuple(p['at']): p for p in T['px']}
def kind(p):
    if p is None: return 'not in the trace'
    d = p.get('drawnByThatRule')
    if not d: return 'nothing'
    if d['draw'] != 'head': return d['draw']
    return "the head's skin" if max(d['parts']) == 0 else "the mouth's piece %d" % max(d['parts'])
def facts(x, y):
    p = by.get((x, y)); d = p and p.get('drawnByThatRule'); c = d and d.get('coloursOfTheHeadsOwnPictureThere')
    return dict(kind=kind(p), tri=('%s %d' % (d['draw'], d['triangleRow'])) if d else None, paint=(float(np.array(c, float) @ W3) if c else None), faces=(d.get('facesTheCamera') if d else None), at255=bool(p and max(p['colour']) >= 255))
rows = []
for y in range(y0, y1):
    for x in range(x0, x1):
        h = lum[y, x] - max(lum[y, x - 1], lum[y, x + 1]); v = lum[y, x] - max(lum[y - 1, x], lum[y + 1, x])
        if max(h, v) < a.over: continue
        nb = [(x - 1, y), (x + 1, y)] if h >= v else [(x, y - 1), (x, y + 1)]; f = facts(x, y); n = [facts(*q) for q in nb]
        row = dict(px=[x, y], across='left and right' if h >= v else 'above and under', drawnLum=r1(lum[y, x]), riseOverBothAsDrawn=r1(max(h, v)), riseOverTheirMeanAsDrawn=r1(lum[y, x] - np.mean([lum[q[1], q[0]] for q in nb])), kind=f['kind'], neighbours=[m['kind'] for m in n], triangle=f['tri'], channelAt255=f['at255'])
        if f['paint'] is not None and all(m['paint'] is not None for m in n): row['paintLum'] = r1(f['paint']); row['paintRiseOverTheirMean'] = r1(f['paint'] - np.mean([m['paint'] for m in n]))
        row['onAnotherTriangleThanBoth'] = bool(f['tri'] and all(m['tri'] != f['tri'] for m in n))
        if f['faces'] is not None and all(m['faces'] is not None for m in n): row['facesTheCameraOverTheirMean'] = round(f['faces'] - float(np.mean([m['faces'] for m in n])), 3)
        rows.append(row)
kinds = {}
for r in rows: kinds[r['kind']] = kinds.get(r['kind'], 0) + 1
sk = [r for r in rows if r['kind'] == "the head's skin" and all(k == "the head's skin" for k in r['neighbours']) and 'paintRiseOverTheirMean' in r]
root = subprocess.run(['git', 'rev-parse', '--show-toplevel'], capture_output=True, text=True, cwd=os.path.dirname(os.path.abspath(__file__))).stdout.strip()
ck = dict(commit=subprocess.run(['git', '-C', root, 'rev-parse', 'HEAD'], capture_output=True, text=True).stdout.strip(), filesThatDifferFromTheCommit=len(subprocess.run(['git', '-C', root, 'status', '--short'], capture_output=True, text=True).stdout.splitlines())) if root else None
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/thin_pale_line_px_by_part.py', toolSha256=sha(os.path.abspath(__file__)), says=a.says, how=__doc__.split('\n\n', 2)[2],
           still=dict(file=os.path.basename(a.still), sha256=sha(a.still)), trace=dict(file=os.path.basename(a.trace), head=T['head'], shapesLaid=T['shapesLaid'], camera=T['camera']), box=[x0, y0, x1, y1], overLum=a.over,
           pxOfTheBox=(x1 - x0) * (y1 - y0), linePx=len(rows), linePxByKind=kinds,
           linePxOnTheSkinWithBothNeighboursOnTheSkin=dict(px=len(sk), pxXFromTo=[min(r['px'][0] for r in sk), max(r['px'][0] for r in sk)] if sk else None, pxYFromTo=[min(r['px'][1] for r in sk), max(r['px'][1] for r in sk)] if sk else None,
               medianDrawnLum=med([r['drawnLum'] for r in sk]), medianRiseOverTheirMeanAsDrawn=med([r['riseOverTheirMeanAsDrawn'] for r in sk]), medianPaintLum=med([r['paintLum'] for r in sk]), medianPaintRiseOverTheirMean=med([r['paintRiseOverTheirMean'] for r in sk]),
               withAPaintRiseOfHalfTheDrawnRiseOrMore=sum(1 for r in sk if r['paintRiseOverTheirMean'] >= 0.5 * r['riseOverTheirMeanAsDrawn']), onAnotherTriangleThanBoth=sum(1 for r in sk if r['onAnotherTriangleThanBoth']),
               withAChannelAt255=sum(1 for r in sk if r['channelAt255']), medianFacesTheCameraOverTheirMean=(round(float(np.median([r['facesTheCameraOverTheirMean'] for r in sk if 'facesTheCameraOverTheirMean' in r])), 3) if sk else None)),
           rows=rows, checkout=ck)
json.dump(out, open(a.out, 'w'), indent=1); print(json.dumps({k: out[k] for k in ('pxOfTheBox', 'linePx', 'linePxByKind', 'linePxOnTheSkinWithBothNeighboursOnTheSkin')}))
