#!/usr/bin/env python3
"""px_by_the_state_of_their_points.py: a PRINT, read-only (trial f1, after its bars' reads): which points carry the px of a pale
line's row and the px of a shade, when one head file (KIND) stands between two others (STANDING and CARRIED). It changes nothing
and judges nothing.

    python3 -B second_builder/px_by_the_state_of_their_points.py --standing A.glb --carried B.glb --kind C.glb \
        [--line NAME=ROW.json,TRACE.json] [--shade NAME=STILL.png,TRACE.json,x0,y0,x1,y1] [--other NAME=TRACE.json] [--lum 90,140] [--sat 0.6] [--says ".."] --out r.json

The three files are FITTED files with the same count of points in the head's draw (the tool stops if not). THE STATE of a point
row of KIND, by its rest place and its rest normal together: 'opened again' = equal to STANDING's and not to CARRIED's; 'kept' =
equal to CARRIED's and not to STANDING's; 'never moved' = equal to both; 'neither' = equal to neither. --line: ROW.json is a
print of thin_pale_line_px_by_part.py; its rows whose two neighbours are both the head's skin are taken (the count the bar
reads). --shade: the px of the box (both edges inside) with Lum = 0.299 R + 0.587 G + 0.114 B inside --lum and saturation
(max - min) / max at or over --sat, as px_of_a_shade_in_a_box.py counts them. EACH PX is looked up in TRACE (a print of
trace_box.py on KIND's still): the nearest triangle, its three points, their states and rest places. PRINTED: every px, the px
counted by the states of their triangle's three points, and for every point that is not 'never moved' the px on its triangles.
A px the trace does not hold or lays on another draw is counted by that name. --other NAME=TRACE.json: a print of trace_box.py
on STANDING's still of the same face for the read NAME; beside each px what STANDING's still draws there (its colour, the
triangle, whether it is the same triangle row) and the count of px on the same triangle row in both. numpy, PIL; glbio.py.
"""
import argparse, hashlib, json, os, subprocess, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--standing', required=True); ap.add_argument('--carried', required=True); ap.add_argument('--kind', required=True); ap.add_argument('--line', action='append', default=[]); ap.add_argument('--shade', action='append', default=[])
ap.add_argument('--other', action='append', default=[])
ap.add_argument('--lum', default='90,140'); ap.add_argument('--sat', type=float, default=0.6); ap.add_argument('--says', default=''); ap.add_argument('--out', required=True); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); lo, hi = [float(v) for v in a.lum.split(',')]
def head(f):
    J, B = glbio.load(f); m = J['meshes'][[n for n in J['nodes'] if n.get('name') == 'head'][0]['mesh']]['primitives'][0]
    return glbio.acc(J, B, m['attributes']['POSITION']).astype(float), glbio.acc(J, B, m['attributes']['NORMAL']).astype(float)
S, C, K = head(a.standing), head(a.carried), head(a.kind)
if not (len(S[0]) == len(C[0]) == len(K[0])): sys.exit('the three files differ in their count of points: %d %d %d' % (len(S[0]), len(C[0]), len(K[0])))
df = lambda x, y: (np.abs(x[0] - y[0]).max(1) > 0) | (np.abs(x[1] - y[1]).max(1) > 0); ds, dc = df(K, S), df(K, C)
state = np.where(~ds & dc, 'opened again', np.where(ds & ~dc, 'kept', np.where(~ds & ~dc, 'never moved', 'neither')))
others = dict(o.split('=', 1) for o in a.other)
def look(name, kind, trace, pxs):
    T = json.load(open(trace)); at = {tuple(p['at']): p for p in T['px']}; rows = []; by = {}; pts = {}; O = json.load(open(others[name])) if name in others else None; oat = {tuple(p['at']): p for p in O['px']} if O else {}
    if O and O['head']['sha256'] != sha(a.standing): sys.exit('the other trace %s was not made on --standing' % others[name])
    if T['head']['sha256'] != sha(a.kind): sys.exit('the trace %s was made on another file than --kind' % trace)
    for x, y in pxs:
        p = at.get((x, y)); d = (p or {}).get('drawnByThatRule') or {}
        if p is None or d.get('draw') != 'head': key = 'not in the trace' if p is None else 'on another draw: %s' % d.get('draw'); rows.append(dict(px=[x, y], on=key)); by[key] = by.get(key, 0) + 1; continue
        st = [str(state[i]) for i in d['points']]; key = ', '.join('%d %s' % (st.count(s), s) for s in ('opened again', 'kept', 'never moved', 'neither') if st.count(s)); by[key] = by.get(key, 0) + 1
        rows.append(dict(px=[x, y], colour=p['colour'], triangleRow=d['triangleRow'], points=d['points'], states=st, pointsAtRestMm=d.get('pointsAtRestMm')))
        if O:
            q = oat.get((x, y)); e = (q or {}).get('drawnByThatRule') or {}; rows[-1]['standingsStillThere'] = None if q is None else dict(colour=q['colour'], draw=e.get('draw'), triangleRow=e.get('triangleRow'), sameTriangleRow=e.get('draw') == 'head' and e.get('triangleRow') == d['triangleRow'])
        for i, s, m in zip(d['points'], st, d.get('pointsAtRestMm') or [None] * 3):
            if s != 'never moved': q = pts.setdefault(int(i), dict(point=int(i), state=s, atRestMm=m, px=0)); q['px'] += 1
    r = dict(name=name, kind=kind, trace=dict(file=os.path.basename(trace), sha256=sha(trace), still=T['still']), px=len(pxs), pxByTheStatesOfTheirTrianglesPoints=dict(sorted(by.items(), key=lambda kv: -kv[1])),
             pxOnATriangleWithAPoint=dict((s, sum(1 for w in rows if s in w.get('states', []))) for s in ('opened again', 'kept', 'neither')), pointsNotNeverMovedByPx=sorted(pts.values(), key=lambda q: -q['px']), rows=rows)
    if O: r['standingsTrace'] = dict(file=os.path.basename(others[name]), sha256=sha(others[name]), still=O['still']); r['pxOnTheSameTriangleRowInStandingsStill'] = sum(1 for w in rows if (w.get('standingsStillThere') or {}).get('sameTriangleRow')); r['pxStandingsTraceHolds'] = sum(1 for w in rows if w.get('standingsStillThere'))
    print(name, kind, 'px', r['px'], '| same triangle row in standing\'s still', r.get('pxOnTheSameTriangleRowInStandingsStill'), 'of', r.get('pxStandingsTraceHolds'), '|', '; '.join('%s: %d' % kv for kv in r['pxByTheStatesOfTheirTrianglesPoints'].items()), '| on a triangle with a point', r['pxOnATriangleWithAPoint']); return r
out = []
for s in a.line:
    name, v = s.split('=', 1); rj, tr = v.split(','); R = json.load(open(rj)); out.append(look(name, "a pale line's row", tr, [tuple(w['px']) for w in R['rows'] if w['neighbours'] == ["the head's skin", "the head's skin"]])); out[-1]['rowPrint'] = dict(file=os.path.basename(rj), sha256=sha(rj))
for s in a.shade:
    name, v = s.split('=', 1); f, tr, x0, y0, x1, y1 = v.split(','); x0, y0, x1, y1 = int(x0), int(y0), int(x1), int(y1)
    c = np.asarray(Image.open(f).convert('RGB')).astype(float)[y0:y1 + 1, x0:x1 + 1]; L = 0.299 * c[..., 0] + 0.587 * c[..., 1] + 0.114 * c[..., 2]; mx = c.max(2); sa = (mx - c.min(2)) / np.maximum(mx, 1); yy, xx = np.nonzero((L >= lo) & (L <= hi) & (sa >= a.sat))
    out.append(look(name, 'the shade', tr, [(int(x) + x0, int(y) + y0) for x, y in zip(xx, yy)])); out[-1].update(still=dict(file=os.path.basename(f), sha256=sha(f)), box=[x0, y0, x1, y1], pxOfTheBox=int(L.size))
here = os.path.dirname(os.path.abspath(__file__)); git = lambda *c: subprocess.run(['git', '-C', here, *c], capture_output=True, text=True).stdout.strip()
json.dump(dict(tool='pipeline/heads/donnie/tripo/second_builder/px_by_the_state_of_their_points.py', toolSha256=sha(os.path.abspath(__file__)), how=__doc__.split('\n\n', 2)[2].strip(), says=a.says, theShade=dict(lum=[lo, hi], saturationAtLeast=a.sat),
               files=dict((k, dict(file=os.path.basename(f), sha256=sha(f))) for k, f in (('standing', a.standing), ('carried', a.carried), ('kind', a.kind))),
               pointsOfKindByState=dict((s, int((state == s).sum())) for s in ('opened again', 'kept', 'never moved', 'neither')), reads=out,
               checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--short').split('\n') if l.strip()]))), open(a.out, 'w'), indent=1, allow_nan=False)
