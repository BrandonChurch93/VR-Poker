#!/usr/bin/env python3
"""lip_point_and_openings_ends_in_the_heads_own_mm.py: a print, read-only (B4871, the list's line "the lip's point"): where the
lip's point and the opening's two ends of lip_point_off_middle.py's reading stand in the HEAD'S OWN mm at rest, and where the
head's own middle (rest x = 0) stands in the still. It says whether the point is off the head's middle, or the middle of the
opening's ends is. It changes nothing and judges nothing.

    python3 -B second_builder/lip_point_and_openings_ends_in_the_heads_own_mm.py --read LIPPOINT.json --name NAME --trace T.json
        [--rows-up 5] [--rows-down 10] [--says "..."] --out OUT.json

LIPPOINT.json is lip_point_off_middle.py's; NAME one of its stills. T.json is trace_box.py's of that still over the upper lip
and the opening's ends. A px's REST X is the mean of the rest x (mm) of the three points of the triangle that draws it; only px
of the head's skin (draw head, the three points' _PART all 0) are read. THE BAND: the still's rows from the point's lip top row
less --rows-up to it plus --rows-down. In each row of the band:
  the middle's column = where the rest x of the skin px goes from under 0 to 0 or over (the first such column from the left);
  the left end = the rest x of the nearest skin px at or left of the opening's left corner column, the right end likewise at or
  right of the right corner column (within 6 px); the point = the rest x of the skin px at the point's place (rounded down).
Given: the medians over the band's rows; px a mm on each side (columns from the middle to the end over the end's rest x); the
point's place less the middle's column in px; the ends' midpoint less the middle's column in px. numpy."""
import argparse, hashlib, json, os, subprocess
import numpy as np
ap = argparse.ArgumentParser(); ap.add_argument('--read', required=True); ap.add_argument('--name', required=True); ap.add_argument('--trace', required=True); ap.add_argument('--rows-up', type=int, default=5); ap.add_argument('--rows-down', type=int, default=10)
ap.add_argument('--says', default=''); ap.add_argument('--out', required=True); a = ap.parse_args(); sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
P = json.load(open(a.read)); st = P['stills'][a.name]; rd = st['reading']; cx, cy = P['cell'][0], P['cell'][1]; T = json.load(open(a.trace)); assert T['still']['sha256'] == st['sha256'], 'the trace is not of this still'
at = {tuple(p['at']): p for p in T['px']}
def rx(q):
    d = (at.get(q) or {}).get('drawnByThatRule')
    if not d or d['draw'] != 'head' or max(d['parts']) != 0: return None
    return float(np.mean([v[0] for v in d['pointsAtRestMm']]))
xs = sorted({q[0] for q in at}); cl, cr = cx + rd['cornerColumns'][0], cx + rd['cornerColumns'][1]; pt = cx + rd['pointsPlace']; top = cy + rd['pointsLipTopRow']; rows = []
for y in range(top - a.rows_up, top + a.rows_down + 1):
    v = [(x, rx((x, y))) for x in xs]; v = [(x, r) for x, r in v if r is not None]; mid = next((x2 for (x, r), (x2, r2) in zip(v, v[1:]) if r < 0 <= r2), None)
    le = next((r for x, r in reversed(v) if cl - 6 <= x <= cl), None); ri = next((r for x, r in v if cr <= x <= cr + 6), None); p = rx((int(pt), y))
    rows.append(dict(row=y, middlesColumn=mid, leftEndRestXmm=None if le is None else round(le, 1), rightEndRestXmm=None if ri is None else round(ri, 1), pointsRestXmm=None if p is None else round(p, 1)))
med = lambda k: (lambda w: round(float(np.median(w)), 1) if w else None)([r[k] for r in rows if r[k] is not None]); M, LE, RI, PT = med('middlesColumn'), med('leftEndRestXmm'), med('rightEndRestXmm'), med('pointsRestXmm')
here = os.path.dirname(os.path.abspath(__file__)); git = lambda *c: subprocess.run(['git', '-C', here, *c], capture_output=True, text=True).stdout.strip()
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/lip_point_and_openings_ends_in_the_heads_own_mm.py', toolSha256=sha(os.path.abspath(__file__)), says=a.says, how=__doc__, read=dict(file=os.path.basename(a.read), sha256=sha(a.read), name=a.name),
           still=dict(file=st['still'], sha256=st['sha256']), head=T.get('head'), trace=dict(file=os.path.basename(a.trace), sha256=sha(a.trace)), camera=st.get('camera'), face=(st.get('face') or {}).get('name'),
           theReadingsOwn=dict(W=rd['W'], leftCornerColumnOfTheStill=cl, rightCornerColumnOfTheStill=cr, cornersMidpointOfTheStill=(cl + cr) / 2.0, pointsPlaceOfTheStill=pt, pointsLipTopRowOfTheStill=top, offPx=rd['offPx'], offOverW=rd['offOverW']),
           bandRowsFromTo=[top - a.rows_up, top + a.rows_down], medians=dict(theHeadsOwnMiddlesColumn=M, leftEndRestXmm=LE, rightEndRestXmm=RI, pointsRestXmm=PT,
               pointsPlaceLessTheMiddlesColumnPx=None if M is None else round(pt - M, 1), cornersMidpointLessTheMiddlesColumnPx=None if M is None else round((cl + cr) / 2.0 - M, 1),
               pxAMmLeftOfTheMiddle=None if None in (M, LE) or LE == 0 else round((M - cl) / abs(LE), 2), pxAMmRightOfTheMiddle=None if None in (M, RI) or RI == 0 else round((cr - M) / abs(RI), 2),
               endsMidpointInTheHeadsOwnMm=None if None in (LE, RI) else round((LE + RI) / 2.0, 1)), rows=rows,
           checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--short').split('\n') if l.strip()])))
json.dump(out, open(a.out, 'w'), indent=1, allow_nan=False)
print(a.name, '| off %s px = %s W | the head\'s middle at column %s; the point %s px from it (rest x %s mm); the corners\' midpoint %s px from it | ends at rest x %s and %s mm (midpoint %s) | px a mm left %s, right %s' % (
    rd['offPx'], rd['offOverW'], M, out['medians']['pointsPlaceLessTheMiddlesColumnPx'], PT, out['medians']['cornersMidpointLessTheMiddlesColumnPx'], LE, RI, out['medians']['endsMidpointInTheHeadsOwnMm'], out['medians']['pxAMmLeftOfTheMiddle'], out['medians']['pxAMmRightOfTheMiddle']))
