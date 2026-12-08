#!/usr/bin/env python3
"""lid_lower_edge_by_parts.py: the lower lid's edge over a span of columns of a trace_box.py trace, by parts (a READER).

    python3 lid_lower_edge_by_parts.py --trace T.json --columns x0,x1 [--out R.json]

In each column it takes the lowest px drawn by an eyeball's draw and the px under it. It says the level runs (columns from, to, that
lowest px's y), the rows and vertices of the draw `head` right under the edge, and the medians of: the Lum of the eyeball's px at the
edge, of the first and second px under it, of the head's own picture at the first, how far that row leans up and faces the camera.
Columns whose lowest eyeball px is the trace's last row are left out and counted. It changes nothing and judges nothing."""
import argparse, json
import numpy as np
ap = argparse.ArgumentParser(); ap.add_argument('--trace', required=True); ap.add_argument('--columns', required=True); ap.add_argument('--out'); a = ap.parse_args()
x0, x1 = [int(v) for v in a.columns.split(',')]; d = json.load(open(a.trace)); px = {tuple(p['at']): p for p in d['px']}; lum = lambda c: 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]
ys = sorted({y for (_, y) in px}); runs = []; rows = {}; vs = set(); o = []; out_ = 0; edge = {}
for x in range(x0, x1 + 1):
    yy = [y for y in ys if (x, y) in px and px[(x, y)].get('drawnByThatRule') and px[(x, y)]['drawnByThatRule']['draw'].startswith('eyeball')]
    if not yy or (x, max(yy) + 2) not in px: out_ += 1; continue
    yb = max(yy); s1 = px[(x, yb + 1)]; s2 = px[(x, yb + 2)]; r = s1['drawnByThatRule']; edge[x] = yb
    if runs and runs[-1][2] == yb and runs[-1][1] == x - 1: runs[-1][1] = x
    else: runs.append([x, x, yb])
    if r['draw'] == 'head':
        rows.setdefault(r['triangleRow'], [r['points'], 0]); rows[r['triangleRow']][1] += 1; vs.update(r['points'])
        o.append((lum(px[(x, yb)]['colour']), lum(s1['colour']), lum(s2['colour']), lum(r['coloursOfTheHeadsOwnPictureThere']), r['leansUpDeg'], r['facesTheCamera']))
m = [round(float(v), 1) for v in np.median(np.array(o), 0)] if o else [None] * 6
out = dict(tool='pipeline/heads/donnie/tripo/lid_lower_edge_by_parts.py', still=d.get('still'), head=d.get('head'), columns=[x0, x1], columnsLeftOut=out_, levelRuns=runs, longestLevelRunPx=max((r[1] - r[0] + 1 for r in runs), default=0), lowestEyeballPxByColumn=edge,
           rowsRightUnderTheEdge=len(rows), thoseRows=[[k, v[0], v[1]] for k, v in sorted(rows.items(), key=lambda t: -t[1][1])], theirVertices=len(vs),
           medians=dict(lumOfTheEyeballsPxAtTheEdge=m[0], lumOfTheFirstPxUnderIt=m[1], lumOfTheSecondPxUnderIt=m[2], lumOfTheHeadsOwnPictureAtTheFirst=m[3], leansUpDeg=m[4], facesTheCamera=m[5]))
if a.out: json.dump(out, open(a.out, 'w'), indent=1)
print(json.dumps(out))
