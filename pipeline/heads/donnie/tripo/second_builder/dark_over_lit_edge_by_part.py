#!/usr/bin/env python3
"""dark_over_lit_edge_by_part.py: a PRINT (B4516 (3), B4546): a hard dark border over a lit band, named by part. Judges nothing.

    python3 -B dark_over_lit_edge_by_part.py --still S.png --trace T.json --box x0,y0,x1,y1 [--rise 60] [--says ".."] --out r.json

Lum is 0.2126 R + 0.7152 G + 0.0722 B of the still's 8-bit px. The box is read as px_by_part_in_a_box.py reads one (x0 to x1 - 1,
y0 to y1 - 1). In each px column of the box, going DOWN from the box's top, the column's edge is the first px whose Lum stands
--rise or more over the px right above it: the px above is the edge's DARK px, the px itself its LIT px. For each of the two the
trace (trace_box.py's, of the same still) names what the page draws there: the draw and, for the draw `head`, the skin (parts 0 0 0)
or the mouth's piece by number; with the head's own picture's colour there (the paint, no light), how far the triangle faces the
camera, how it leans up, its points at rest, and what stands next behind. Said in all: the columns that have an edge, the edges'
rows, the medians of drawn Lum and of the paint's Lum on each side, the px by kind on each side, how many edges have both px on
one triangle, and the edge line's steps from column to column (how many columns step by 1 px, by 2 or more; the greatest)."""
import argparse, hashlib, json, os, subprocess
import numpy as np
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('--still', required=True); ap.add_argument('--trace', required=True); ap.add_argument('--box', required=True); ap.add_argument('--rise', type=float, default=60.0); ap.add_argument('--says', default=''); ap.add_argument('--out', required=True); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); W3 = np.array([0.2126, 0.7152, 0.0722]); r1 = lambda v: round(float(v), 1); med = lambda v: r1(np.median(v)) if len(v) else None
x0, y0, x1, y1 = [int(v) for v in a.box.split(',')]; im = np.asarray(Image.open(a.still).convert('RGB')).astype(float); lum = im @ W3; T = json.load(open(a.trace)); assert T['still']['sha256'] == sha(a.still), 'the trace is not of this still'
by = {tuple(p['at']): p for p in T['px']}
def kind(d):
    if not d: return 'nothing'
    if d['draw'] != 'head': return d['draw']
    return "the head's skin" if max(d['parts']) == 0 else "the mouth's piece %d" % max(d['parts'])
def one(x, y):
    p = by.get((x, y)); d = p and p.get('drawnByThatRule'); e = dict(px=[x, y], drawnLum=r1(lum[y, x]), kind=kind(d) if p else 'not in the trace')
    if d:
        c = d.get('coloursOfTheHeadsOwnPictureThere'); e.update(triangle='%s %d' % (d['draw'], d['triangleRow']), paintLum=(r1(np.array(c, float) @ W3) if c else None), facesTheCamera=d.get('facesTheCamera'), leansUpDeg=d.get('leansUpDeg'), faces=d.get('faces'),
                 placeAtRestMm=[r1(v) for v in np.mean(np.array(d['pointsAtRestMm'], float), axis=0)] if d.get('pointsAtRestMm') else None, channelAt255=bool(max(p['colour']) >= 255))
        b = (p.get('behindIt') or [None])[0]; e['nextBehind'] = (kind(b) + (', %.1f mm' % b['mmBehindTheNearest'])) if b else 'nothing'
    return e
edges = []
for x in range(x0, x1):
    for y in range(y0 + 1, y1):
        if lum[y, x] - lum[y - 1, x] >= a.rise: edges.append(dict(column=x, row=y, rise=r1(lum[y, x] - lum[y - 1, x]), dark=one(x, y - 1), lit=one(x, y))); break
def side(k):
    v = [e[k] for e in edges]; kinds = {}; 
    for e in v: kinds[e['kind']] = kinds.get(e['kind'], 0) + 1
    g = lambda n: [e[n] for e in v if e.get(n) is not None]
    return dict(pxByKind=kinds, medianDrawnLum=med(g('drawnLum')), medianPaintLum=med(g('paintLum')), paintLumFromTo=[min(g('paintLum')), max(g('paintLum'))] if g('paintLum') else None, medianFacesTheCamera=(round(float(np.median(g('facesTheCamera'))), 2) if g('facesTheCamera') else None),
                medianLeansUpDeg=med(g('leansUpDeg')), pxWithAChannelAt255=sum(1 for e in v if e.get('channelAt255')), triangles=len({e.get('triangle') for e in v if e.get('triangle')}))
cols = [e['column'] for e in edges]; rows = [e['row'] for e in edges]; st = [abs(rows[i + 1] - rows[i]) for i in range(len(edges) - 1) if cols[i + 1] == cols[i] + 1]
root = subprocess.run(['git', 'rev-parse', '--show-toplevel'], capture_output=True, text=True, cwd=os.path.dirname(os.path.abspath(__file__))).stdout.strip()
ck = dict(commit=subprocess.run(['git', '-C', root, 'rev-parse', 'HEAD'], capture_output=True, text=True).stdout.strip(), filesThatDifferFromTheCommit=len(subprocess.run(['git', '-C', root, 'status', '--short'], capture_output=True, text=True).stdout.splitlines())) if root else None
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/dark_over_lit_edge_by_part.py', toolSha256=sha(os.path.abspath(__file__)), says=a.says, how=__doc__.split('\n\n', 2)[2],
           still=dict(file=os.path.basename(a.still), sha256=sha(a.still)), trace=dict(file=os.path.basename(a.trace), head=T['head'], shapesLaid=T['shapesLaid'], camera=T['camera']), box=[x0, y0, x1, y1], riseLum=a.rise,
           columnsOfTheBox=x1 - x0, columnsWithAnEdge=len(edges), edgeRowsFromTo=[min(rows), max(rows)] if rows else None, medianRise=med([e['rise'] for e in edges]),
           edgesWithBothPxOnOneTriangle=sum(1 for e in edges if e['dark'].get('triangle') and e['dark'].get('triangle') == e['lit'].get('triangle')),
           theEdgeLinesStepsFromColumnToColumn=dict(pairsOfNeighbourColumns=len(st), noStep=sum(1 for s in st if s == 0), by1Px=sum(1 for s in st if s == 1), by2PxOrMore=sum(1 for s in st if s >= 2), greatest=max(st) if st else None),
           theDarkPx=side('dark'), theLitPx=side('lit'), edges=edges, checkout=ck)
json.dump(out, open(a.out, 'w'), indent=1)
print(json.dumps({k: out[k] for k in ('columnsOfTheBox', 'columnsWithAnEdge', 'edgeRowsFromTo', 'medianRise', 'edgesWithBothPxOnOneTriangle', 'theEdgeLinesStepsFromColumnToColumn', 'theDarkPx', 'theLitPx')}))
