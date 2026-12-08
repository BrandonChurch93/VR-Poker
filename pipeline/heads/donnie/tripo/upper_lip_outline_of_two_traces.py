#!/usr/bin/env python3
"""upper_lip_outline_of_two_traces.py: a PRINT (B3731 (3): "the lip's front outline not moved more than 1 px"); reads only.
Two traces (trace_box.py) of the same box of the same face from the same camera, one of a base head and one of a trial head.

    python3 -B upper_lip_outline_of_two_traces.py --base T0.json --trial T1.json [--dark 100] [--out r.json]

In each column of the box where BOTH traces hold a px of the upper teeth, by upper_lip_under_face_points.py's own rules (the same
code): THE TOOTH TOP: the topmost px of the upper teeth. THE SKIN'S FOOT: the lowest px over the tooth top that the head's skin
draws from its front (under it: the band, drawn by no skin). THE LIT FRONT'S FOOT (the rim): going up from the skin's foot, the
first px of the skin at or over --dark as lit (under it: the dark run). Rows count down the picture, so a foot that goes UP has
a smaller row. Said: the columns; for each of the three rows, trial minus base over the columns (least, middle, most), the
columns where it differs by more than 1 px, and the dark run's and the band's px in each trace over these columns.
What it cannot say: the lip's upper outline (under the mustache; no trial here moves a point there), or mm.
It changes nothing and judges nothing."""
import argparse, hashlib, json, os, statistics
ap = argparse.ArgumentParser(); ap.add_argument('--base', required=True); ap.add_argument('--trial', required=True); ap.add_argument('--dark', type=float, default=100.0); ap.add_argument('--out'); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); lum = lambda c: 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
def read(path):
    T = json.load(open(path)); tier = T['head']['tier']
    own = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'donnie-head.%s.json' % tier)))['fit']['linings']['trianglesThatOwnTexels']
    P = {tuple(p['at']): p for p in T['px']}; xs = sorted({x for x, y in P}); ys = sorted({y for x, y in P})
    def kind(p):
        r = p.get('drawnByThatRule') or {}
        if not r: return 'no triangle'
        if r['draw'] == 'head':
            if r['triangleRow'] >= own: return "the head's own lining"
            return 'the skin' if r.get('faces') == 'front' else "the skin's back"
        if r['draw'] == 'teeth_upper' or (r['draw'] == 'mouth' and all(q == 1 for q in r.get('parts') or [0])): return 'the upper teeth'
        return 'other'
    C = {}
    for x in xs:
        top = next((y for y in ys if kind(P[(x, y)]) == 'the upper teeth'), None)
        if top is None: continue
        y = top - 1; band = 0
        while (x, y) in P and kind(P[(x, y)]) != 'the skin': band += 1; y -= 1
        if (x, y) not in P: continue
        foot = y; run = 0
        while (x, y) in P and lum(P[(x, y)]['colour']) < a.dark: run += 1; y -= 1
        C[x] = dict(top=top, foot=foot, rim=y if (x, y) in P and kind(P[(x, y)]) == 'the skin' else None, band=band, run=run)
    return T, C
T0, C0 = read(a.base); T1, C1 = read(a.trial)
assert T0['camera'] == T1['camera'] and T0['shapesLaid'] == T1['shapesLaid'], 'the two traces are not of the same camera and face'
cols = [x for x in sorted(C0) if x in C1 and C0[x]['rim'] is not None and C1[x]['rim'] is not None]
def diff(k):
    d = [C1[x][k] - C0[x][k] for x in cols]
    return dict(least=min(d), middle=statistics.median(d), most=max(d), columnsThatDifferByMoreThan1Px=sum(1 for v in d if abs(v) > 1), columnsThatDifferAtAll=sum(1 for v in d if v != 0))
out = dict(tool='pipeline/heads/donnie/tripo/upper_lip_outline_of_two_traces.py',
           base=dict(trace=dict(file=os.path.basename(a.base), sha256=sha(a.base)), still=T0['still'], head=T0['head']), trial=dict(trace=dict(file=os.path.basename(a.trial), sha256=sha(a.trial)), still=T1['still'], head=T1['head']),
           camera=T0['camera'], shapesLaid=T0['shapesLaid'], darkIsLumUnder=a.dark, columnsWithAToothTopInBase=len(C0), columnsWithAToothTopInTrial=len(C1), columnsReadInBoth=len(cols), columnsFirstLast=[cols[0], cols[-1]] if cols else None,
           rowsTrialMinusBasePx=dict(theToothTop=diff('top'), theSkinsFoot=diff('foot'), theLitFrontsFoot=diff('rim')),
           darkRunPx=dict(base=sum(C0[x]['run'] for x in cols), trial=sum(C1[x]['run'] for x in cols)), bandPx=dict(base=sum(C0[x]['band'] for x in cols), trial=sum(C1[x]['band'] for x in cols)),
           byColumn=[dict(x=x, base=[C0[x]['rim'], C0[x]['foot'], C0[x]['top']], trial=[C1[x]['rim'], C1[x]['foot'], C1[x]['top']]) for x in cols], byColumnIs='x; [the lit front\'s foot, the skin\'s foot, the tooth top] rows')
print(json.dumps({k: v for k, v in out.items() if k not in ('byColumn', 'shapesLaid', 'base', 'trial')}))
if a.out: json.dump(out, open(a.out, 'w'), indent=1, allow_nan=False)
