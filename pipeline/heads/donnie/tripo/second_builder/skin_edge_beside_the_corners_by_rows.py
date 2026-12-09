#!/usr/bin/env python3
"""skin_edge_beside_the_corners_by_rows.py: a READER on a trace_box.py trace of one still (B5217: the skin's edge beside the mouth's
corners at a spoken frame, read on a draw of my own). It changes nothing and judges nothing.

    python3 -B skin_edge_beside_the_corners_by_rows.py --trace T.json --rows 560,586 --out R.json [--his-left 788,787,.. --his-right 882,885,..]

SKIN is a px whose nearest facing triangle is of the draw 'head' with all three points' _PART at 0 (or with no _PART in the file);
every other traced px is NOT SKIN (the mouth's parts of the head draw, the teeth, the gums, nothing drawn).
For each row of --rows (both ends in) it writes: the leftmost and the rightmost px that is not skin, how many px are not skin, and the
LONE px: a skin px with a not-skin px at its left and at its right, and a not-skin px with skin at its left and at its right, each
with its draw, triangle row and parts. Then the steps of each end from one row to the next (how many of 2 px or more, the most).
With --his-left and --his-right (one x a row, the rows in order) it says in how many rows each end is the same, and where not.
The trace's box must hold both ends in every row: a row whose first or last traced px is not skin is named, not read as an end."""
import argparse, hashlib, json
ap = argparse.ArgumentParser(); ap.add_argument('--trace', required=True); ap.add_argument('--rows', required=True); ap.add_argument('--out', required=True); ap.add_argument('--his-left'); ap.add_argument('--his-right'); a = ap.parse_args()
T = json.load(open(a.trace)); y0, y1 = [int(v) for v in a.rows.split(',')]; G = {}
for p in T['px']:
    d = p.get('drawnByThatRule'); skin = bool(d) and d['draw'] == 'head' and (d.get('parts') is None or not any(d['parts']))
    G[(p['at'][0], p['at'][1])] = dict(skin=skin, draw=d['draw'] if d else None, triangleRow=d['triangleRow'] if d else None, parts=d.get('parts') if d else None, colour=p['colour'])
rows = []; left = []; right = []; cut = []
for y in range(y0, y1 + 1):
    xs = sorted(x for (x, yy) in G if yy == y)
    if not xs: rows.append(dict(y=y, traced=0)); left.append(None); right.append(None); continue
    ns = [x for x in xs if not G[(x, y)]['skin']]; lone = []
    for x in xs[1:-1]:
        if (x - 1, y) in G and (x + 1, y) in G and G[(x - 1, y)]['skin'] == G[(x + 1, y)]['skin'] != G[(x, y)]['skin']:
            g = G[(x, y)]; lone.append(dict(x=x, kind='skin between not skin' if g['skin'] else 'not skin between skin', draw=g['draw'], triangleRow=g['triangleRow'], parts=g['parts'], colour=g['colour']))
    edge = bool(ns) and (ns[0] == xs[0] or ns[-1] == xs[-1])
    if edge: cut.append(y)
    rows.append(dict(y=y, tracedFromTo=[xs[0], xs[-1]], leftmostNotSkin=ns[0] if ns else None, rightmostNotSkin=ns[-1] if ns else None, notSkinPx=len(ns), notSkinTouchesTheBoxesEnd=edge, lonePx=lone))
    left.append(ns[0] if ns else None); right.append(ns[-1] if ns else None)
def steps(v):
    d = [abs(v[i + 1] - v[i]) for i in range(len(v) - 1) if v[i] is not None and v[i + 1] is not None]
    return dict(rowPairs=len(d), stepsOf2PxOrMore=sum(1 for s in d if s >= 2), most=max(d) if d else None)
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/skin_edge_beside_the_corners_by_rows.py', toolSha256=hashlib.sha256(open(__file__, 'rb').read()).hexdigest(),
           trace=dict(file=a.trace.split('/')[-1], sha256=hashlib.sha256(open(a.trace, 'rb').read()).hexdigest(), px=len(T['px']), still=T.get('still'), head=T.get('head'), shapesLaid=T.get('shapesLaid')),
           rowsRead=[y0, y1], rule="skin: nearest facing triangle of the draw 'head' with all three points' _PART at 0; all else not skin", leftmostNotSkinByRow=left, rightmostNotSkinByRow=right,
           stepsOfTheLeftEnd=steps(left), stepsOfTheRightEnd=steps(right), lonePx=sum(len(r.get('lonePx', [])) for r in rows), rowsWhereNotSkinTouchesTheBoxesEnd=cut, rows=rows)
for k, his, mine in (('Left', a.his_left, left), ('Right', a.his_right, right)):
    if his:
        h = [int(v) for v in his.split(',')]
        if len(h) != len(mine): raise SystemExit('--his-%s holds %d numbers for %d rows' % (k.lower(), len(h), len(mine)))
        out['against' + k + 'EndStatedByTheSecondMouth'] = dict(his=h, rowsTheSame=sum(1 for i in range(len(h)) if h[i] == mine[i]), rowsNotTheSame=[dict(y=y0 + i, his=h[i], mine=mine[i]) for i in range(len(h)) if h[i] != mine[i]])
json.dump(out, open(a.out, 'w'), indent=1)
print(a.out, 'rows', len(rows), 'left', left, 'right', right, 'lone px', out['lonePx'], 'cut rows', cut, {k: (v['rowsTheSame'], len(v['his'])) for k, v in out.items() if k.startswith('against')})
