#!/usr/bin/env python3
"""lid_edge_of_a_trace.py: a READER. The edges the lids draw across each eyeball in a still, read from held_px_trace.py's json and
not from the still's colours: a px is the ball's where the ray through the px's middle meets a triangle of that eyeball first.

    python3 lid_edge_of_a_trace.py --trace T.json [--step 1.3] [--beside EDGE.json] [--out r.json]

Why: lid_edge.py takes the ball's px by the colour of a counting copy's marks. Where the lamp's highlight touches the lid's edge it is
not enclosed by the ball, its white middle is not the mark's colour, and lid_edge.py's first reading (the one the row of B1824 (2)
reads) then puts the upper edge under the highlight and counts a step where the highlight ends (lid_edge.py says so itself).
This reader asks the head file where the ball is first on the ray, so paint, light and highlight do not enter.

For each eyeball: the columns with 3 or more ball px, each column's highest and lowest ball px, and by lid_edge.py's own rule the
columns where that edge stands --step px or more from the median of the edge over the 11 columns around it (the eye's first and last 3
columns left out), the greatest such distance and its column; px between the highest and the lowest ball px of a column that are not
the ball's (by draw). --beside prints lid_edge.py's first reading of the same still next to it and writes both down.
It lays no bar, changes nothing and says nothing of how the eye looks. A ray goes through a px's middle only: what a drawer does
with a px whose middle lies on the skin and whose corner lies on the ball is not read.
"""
import argparse, collections, json
import numpy as np
ap = argparse.ArgumentParser(); ap.add_argument('--trace', required=True); ap.add_argument('--step', type=float, default=1.3); ap.add_argument('--beside', default=''); ap.add_argument('--out', default=''); a = ap.parse_args()
t = json.load(open(a.trace)); by = collections.defaultdict(dict); allpx = {}
for p in t['px']:
    d = (p.get('drawnByThatRule') or {}).get('draw'); allpx[tuple(p['at'])] = d
    if d and d.startswith('eyeball'): by[d][tuple(p['at'])] = 1
def edge(v, cs):
    v = np.asarray(v, float); med = np.array([np.median(v[max(0, i - 5):i + 6]) for i in range(len(v))]); d = v - med; d[:3] = 0; d[-3:] = 0; st = np.abs(d) >= a.step
    return dict(steps=int(st.sum()), greatestStepPx=round(float(np.abs(d).max()), 1), atColumn=int(cs[int(np.argmax(np.abs(d)))]), stepColumns=[int(c) for c in cs[st]], rowByColumn=[int(x) for x in v])
eyes = []; xs_all = sorted({x for (x, _) in allpx}); ys_all = sorted({y for (_, y) in allpx})
for ball in sorted(by, key=lambda b: min(x for (x, _) in by[b])):
    col = collections.defaultdict(list)
    for (x, y) in by[ball]: col[x].append(y)
    cs = np.array(sorted(x for x in col if len(col[x]) >= 3)); top = [min(col[x]) for x in cs]; bot = [max(col[x]) for x in cs]
    crossed = [(int(x), y) for x in cs for y in range(min(col[x]), max(col[x]) + 1) if allpx.get((int(x), y)) != ball]
    kinds = collections.Counter(str(allpx.get(q)) for q in crossed)
    onTheBoxsRim = int(sum(1 for x, tp, bt in zip(cs, top, bot) if tp == ys_all[0] or bt == ys_all[-1] or x in (xs_all[0], xs_all[-1])))
    eyes.append(dict(ball=ball, boxPx=[int(cs.min()), int(min(top)), int(cs.max()), int(max(bot))], columns=int(len(cs)), ballPx=int(len(by[ball])), firstColumn=int(cs[0]),
                     lowerEdge=edge(bot, cs), upperEdge=edge(top, cs), crossed=dict(px=len(crossed), atColumns=sorted({q[0] for q in crossed}), byDraw=dict(kinds)), columnsWhoseBallTouchesTheTracedBoxsRim=onTheBoxsRim))
doc = dict(tool='pipeline/heads/donnie/tripo/lid_edge_of_a_trace.py', trace=dict(tool=t.get('tool'), still=t.get('still'), head=t.get('head'), camera=t.get('camera'), shapesLaid=t.get('shapesLaid'), check=t.get('check'), pxRead=len(t['px'])),
           stepPx=a.step, rule="a px is the ball's where the ray through its middle meets that eyeball's triangle first; the step is lid_edge.py's (distance from the median over 11 columns, first and last 3 columns left out)", eyesFromThePicturesLeft=eyes)
if a.beside:
    b = json.load(open(a.beside)); doc['lidEdgePysFirstReadingOfTheSameStill'] = dict(named=b.get('named'), marked=b.get('marked'), eyesFromThePicturesLeft=[dict(boxPx=e['boxPx'], columns=e['columns'], ballPx=e['ballPx'], lowerEdge=e['lowerEdge'], upperEdge=e['upperEdge'], crossed=e['crossed']) for e in b['eyesFromThePicturesLeft']])
    assert (b.get('named') or {}).get('sha256') == (t.get('still') or {}).get('sha256'), 'the two readings are not of one still'
for i, e in enumerate(eyes):
    print('by the trace, eye %d (%s): box %s, %d columns, %d px; lower edge greatest step %.1f px at column %d (%d columns at %.1f or more); upper %.1f px at column %d (%d columns); not the ball between its edges %d px %s; columns touching the traced box\'s rim %d' % (i, e['ball'], e['boxPx'], e['columns'], e['ballPx'], e['lowerEdge']['greatestStepPx'], e['lowerEdge']['atColumn'], e['lowerEdge']['steps'], a.step, e['upperEdge']['greatestStepPx'], e['upperEdge']['atColumn'], e['upperEdge']['steps'], e['crossed']['px'], e['crossed']['byDraw'], e['columnsWhoseBallTouchesTheTracedBoxsRim']))
    if a.beside:
        f = doc['lidEdgePysFirstReadingOfTheSameStill']['eyesFromThePicturesLeft'][i]
        print('   by the marks (lid_edge.py, first reading): box %s, %d columns, %d px; lower %.1f at %d; upper %.1f at %d; crossed %d px' % (f['boxPx'], f['columns'], f['ballPx'], f['lowerEdge']['greatestStepPx'], f['lowerEdge']['atColumn'], f['upperEdge']['greatestStepPx'], f['upperEdge']['atColumn'], f['crossed']['px']))
if a.out: json.dump(doc, open(a.out, 'w'), indent=1)
