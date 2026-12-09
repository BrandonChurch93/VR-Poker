#!/usr/bin/env python3
"""line_px_points_colour_and_normal.py: a PRINT that follows thin_pale_line_px_by_part.py's: what the FILE holds at the line px. It judges nothing.

    python3 -B line_px_points_colour_and_normal.py --lines L.json --trace T.json --glb HEAD.glb [--says ".."] --out r.json

--lines is thin_pale_line_px_by_part.py's print, --trace the trace it read, --glb the head file the trace names (sha256 checked).
For every line px on the head's skin whose two neighbours across are on the head's skin, and for each of the two neighbours, it
takes the triangle the trace names (its three points) and says, per triangle (no place inside the triangle is worked out):
  colour0 : Lum (0.2126, 0.7152, 0.0722) of the mean of the three points' COLOR_0, linear, 0..1: the number the page multiplies
            the skin's paint by.
  normal  : the mean of the three points' NORMAL as the file holds them (the file's shapes carry POSITION alone, so the page
            lights a moved point by its normal at rest).
  posed   : the triangle's own flat normal with the trace's shapes laid at their weights (POSITION + weight x shape).
Said for each line px: colour0 over the mean of its neighbours' colour0 (a ratio); the angle between its normal and each
neighbour's normal (the greater, deg); the angle from its normal to its own posed flat normal, and the same for the neighbours
(mean, deg). Said in all: medians of those, the line px whose colour0 ratio is 1.05 or more, the line px whose normal stands 10
deg or more from a neighbour's, and the line px whose normal is 10 deg or more farther from its posed flat normal than its
neighbours' mean. numpy and this folder's glbio.py (one folder up)."""
import argparse, hashlib, json, os, subprocess
import numpy as np
ap = argparse.ArgumentParser(); ap.add_argument('--lines', required=True); ap.add_argument('--trace', required=True); ap.add_argument('--glb', required=True); ap.add_argument('--says', default=''); ap.add_argument('--out', required=True); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); W3 = np.array([0.2126, 0.7152, 0.0722]); L = json.load(open(a.lines)); T = json.load(open(a.trace))
assert T['head']['sha256'] == sha(a.glb), 'the trace is not of this head file'; assert L['still']['sha256'] == T['still']['sha256'], 'the lines are not of the trace\'s still'
import sys; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); import glbio
J, B = glbio.load(a.glb)
def acc(i):
    c = J['accessors'][i]; r = np.asarray(glbio.acc(J, B, i), float)
    return r / {5121: 255.0, 5123: 65535.0, 5120: 127.0, 5122: 32767.0}[c['componentType']] if c.get('normalized') and r.max() > 1.5 else r
me = next(m for m in J['meshes'] if m.get('name') == 'head'); pr = me['primitives'][0]; A = pr['attributes']; P = acc(A['POSITION']); N = acc(A['NORMAL']); C = acc(A['COLOR_0'])[:, :3]
names = (me.get('extras') or {}).get('targetNames') or []; laid = T['shapesLaid']; Pp = P.copy(); used = {}
for k, w in laid.items():
    if k in names and w: Pp += w * acc(pr['targets'][names.index(k)]['POSITION']); used[k] = w
by = {tuple(p['at']): p for p in T['px']}; unit = lambda v: v / max(np.linalg.norm(v), 1e-12); ang = lambda u, v: float(np.degrees(np.arccos(np.clip(unit(u) @ unit(v), -1, 1))))
def tri(x, y):
    d = by[(x, y)]['drawnByThatRule']; i = d['points']; fl = np.cross(Pp[i[1]] - Pp[i[0]], Pp[i[2]] - Pp[i[0]]); nm = N[i].mean(0)
    if fl @ nm < 0 and d.get('faces') == 'back': fl = -fl
    return dict(row=d['triangleRow'], c0=float(C[i].mean(0) @ W3), nm=nm, off=ang(nm, fl))
rows = []
for r in L['rows']:
    if r['kind'] != "the head's skin" or any(k != "the head's skin" for k in r['neighbours']): continue
    x, y = r['px']; nb = [(x - 1, y), (x + 1, y)] if r['across'] == 'left and right' else [(x, y - 1), (x, y + 1)]; t = tri(x, y); m = [tri(*q) for q in nb]
    rows.append(dict(px=[x, y], riseOverTheirMeanAsDrawn=r['riseOverTheirMeanAsDrawn'], triangle=t['row'], neighboursTriangles=[q['row'] for q in m], colour0=round(t['c0'], 4), neighboursColour0=[round(q['c0'], 4) for q in m],
                     colour0OverTheirMean=round(t['c0'] / max(np.mean([q['c0'] for q in m]), 1e-9), 3), normalFromANeighboursDeg=round(max(ang(t['nm'], q['nm']) for q in m), 1),
                     normalFromItsPosedFlatDeg=round(t['off'], 1), neighboursNormalFromTheirPosedFlatDeg=round(float(np.mean([q['off'] for q in m])), 1)))
med = lambda k: round(float(np.median([r[k] for r in rows])), 3) if rows else None
root = subprocess.run(['git', 'rev-parse', '--show-toplevel'], capture_output=True, text=True, cwd=os.path.dirname(os.path.abspath(__file__))).stdout.strip()
ck = dict(commit=subprocess.run(['git', '-C', root, 'rev-parse', 'HEAD'], capture_output=True, text=True).stdout.strip(), filesThatDifferFromTheCommit=len(subprocess.run(['git', '-C', root, 'status', '--short'], capture_output=True, text=True).stdout.splitlines())) if root else None
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/line_px_points_colour_and_normal.py', toolSha256=sha(os.path.abspath(__file__)), says=a.says, how=__doc__.split('\n\n', 2)[2], lines=dict(file=os.path.basename(a.lines), sha256=sha(a.lines), box=L['box']),
           head=T['head'], headsShapesCarry=sorted(pr['targets'][0].keys()) if pr.get('targets') else None, shapesLaidOnThePoints=used, shapesOfTheTraceNotInTheHeadsDraw=sorted(k for k, w in laid.items() if w and k not in names),
           linePxRead=len(rows), medianColour0OverTheirMean=med('colour0OverTheirMean'), linePxWithColour0Ratio1p05OrMore=sum(1 for r in rows if r['colour0OverTheirMean'] >= 1.05),
           medianNormalFromANeighboursDeg=med('normalFromANeighboursDeg'), linePxWithANormal10DegOrMoreFromANeighbours=sum(1 for r in rows if r['normalFromANeighboursDeg'] >= 10),
           medianNormalFromItsPosedFlatDeg=med('normalFromItsPosedFlatDeg'), medianNeighboursNormalFromTheirPosedFlatDeg=med('neighboursNormalFromTheirPosedFlatDeg'),
           linePxWithANormal10DegFartherFromItsPosedFlatThanTheNeighbours=sum(1 for r in rows if r['normalFromItsPosedFlatDeg'] - r['neighboursNormalFromTheirPosedFlatDeg'] >= 10), rows=rows, checkout=ck)
json.dump(out, open(a.out, 'w'), indent=1); print(json.dumps({k: v for k, v in out.items() if k not in ('how', 'rows', 'says', 'tool', 'toolSha256', 'lines', 'head', 'checkout')}))
