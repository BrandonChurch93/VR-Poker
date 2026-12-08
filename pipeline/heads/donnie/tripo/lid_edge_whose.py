#!/usr/bin/env python3
"""lid_edge_whose.py: a print. Whose edge is the edge of an eyeball's px in a still: the lid's skin over the ball, or the ball's own outline.

    python3 lid_edge_whose.py --trace T.json --ball eyeball_R [--out r.json]

T.json is held_px_trace.py's trace of a box of px around the eye. For each column with 3 or more px of that ball (lid_edge.py's own
rule) it gives the highest and the lowest ball px and, for the px just over and just under them, whether the ball is still on the ray
behind the skin drawn there (the skin covers the ball: the edge is the lid's) and by how many mm, or is not on the ray at all (the ball
ends there: the edge is the ball's own outline, and no point of the skin sets it). It lays no bar and changes nothing.
"""
import argparse, json
ap = argparse.ArgumentParser(); ap.add_argument('--trace', required=True); ap.add_argument('--ball', required=True); ap.add_argument('--out'); a = ap.parse_args()
t = json.load(open(a.trace)); px = {tuple(p['at']): p for p in t['px']}; xs = sorted({x for x, _ in px}); ys = sorted({y for _, y in px}); cols = []
def beside(x, y):
    p = px.get((x, y))
    if p is None: return dict(row=y, outsideTheTracedBox=True)
    d = p['drawnByThatRule']; b = [h['mmBehindTheNearest'] for h in p['behindIt'] if h['draw'] == a.ball]
    return dict(row=y, drawn=None if d is None else d['draw'], triangleRow=None if d is None else d['triangleRow'], ballOnTheRayBehindIt=bool(b), ballMmBehindIt=min(b) if b else None)
for x in xs:
    rows = [y for y in ys if (x, y) in px and px[(x, y)]['drawnByThatRule'] and px[(x, y)]['drawnByThatRule']['draw'] == a.ball]
    if len(rows) < 3: continue
    cols.append(dict(column=x, highestBallRow=min(rows), lowestBallRow=max(rows), justOver=beside(x, min(rows) - 1), justUnder=beside(x, max(rows) + 1)))
own = lambda k: [c['column'] for c in cols if not c[k].get('outsideTheTracedBox') and not c[k]['ballOnTheRayBehindIt']]
rep = dict(tool='pipeline/heads/donnie/tripo/lid_edge_whose.py', still=t['still'], head=t['head'], camera=t['camera'], shapesLaid=t.get('shapesLaid'), ball=a.ball, columnsWithThreeOrMoreBallPx=len(cols),
           lowerEdgeIsTheBallsOwnOutlineAtColumns=own('justUnder'), upperEdgeIsTheBallsOwnOutlineAtColumns=own('justOver'), columns=cols)
print(a.ball, 'in', t['still']['file'], t['still']['sha256'][:8], 'head', t['head']['sha256'][:8], '|', len(cols), 'columns', cols[0]['column'], 'to', cols[-1]['column'])
print('  lowest ball row by column:', [c['lowestBallRow'] for c in cols]); print('  highest ball row by column:', [c['highestBallRow'] for c in cols])
print('  lower edge is the ball\'s own outline (no ball on the ray under it) at columns:', rep['lowerEdgeIsTheBallsOwnOutlineAtColumns']); print('  upper edge is the ball\'s own outline at columns:', rep['upperEdgeIsTheBallsOwnOutlineAtColumns'])
print('  where the skin covers the ball under the lowest px, the ball stands behind it by mm:', [c['justUnder']['ballMmBehindIt'] for c in cols if c['justUnder'].get('ballOnTheRayBehindIt')])
if a.out: json.dump(rep, open(a.out, 'w'), indent=1)
