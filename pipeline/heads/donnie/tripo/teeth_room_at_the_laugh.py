#!/usr/bin/env python3
"""teeth_room_at_the_laugh.py: a READER (B2834 (4)). How much of each row of teeth a head file shows from the seat at one face, and what
stands before the rest: read from trace_box.py's trace of one still (every triangle each px's ray meets, nearest first). It changes nothing
and judges nothing.

    python3 teeth_room_at_the_laugh.py --trace T.json [--out r.json]

THE LOWER ROW: the draw `teeth_lower` (film), or the rows of the draw `mouth` whose three points are of _PART 2 (rough); THE UPPER ROW: the
draw `teeth_upper`, or _PART 1 of `mouth`. A px SHOWS a row when the triangle the page draws there (the trace's drawnByThatRule) is of it.
A px HIDES a row when a triangle of it lies on the px's ray behind the one drawn; what is drawn there is said by kind: the head's skin (a
front row that owns texels), the head's own lining (a row of the head's draw that owns no texels), the other row of teeth, the mouth's
other parts, another draw. SAID per row: px shown, their columns (distinct x), their box, px left and right of the middle column of the
whole row (shown and hidden); px hidden by kind, with the head's rows that hide the most; the share shown. And the lower row over the
upper: px and columns (teeth_px_in_a_picture.py's counts on a /tmp copy of F3's laugh cell are of another picture size: only the
lower-over-upper shares can be set beside these, not the px).
"""
import argparse, json, os, hashlib, collections
ap = argparse.ArgumentParser(); ap.add_argument('--trace', required=True); ap.add_argument('--out'); a = ap.parse_args()
T = json.load(open(a.trace)); tier = 'film' if 'film' in T['head']['file'] else 'rough'; own = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'donnie-head.%s.json' % tier)))['fit']['linings']['trianglesThatOwnTexels']
def row(t):
    if t['draw'] == 'teeth_lower' or (t['draw'] == 'mouth' and all(p == 2 for p in t.get('parts') or [0])): return 'lower'
    if t['draw'] == 'teeth_upper' or (t['draw'] == 'mouth' and all(p == 1 for p in t.get('parts') or [0])): return 'upper'
def kind(t):
    if t is None: return 'no triangle'
    r = row(t)
    if r: return 'the %s row of teeth' % r
    if t['draw'] == 'head': return "the head's skin" if t['triangleRow'] < own else "the head's own lining"
    return "the mouth's other parts" if t['draw'] in ('mouth', 'gums') else 'another draw: ' + t['draw']
shown = dict(lower=[], upper=[]); hid = dict(lower=collections.defaultdict(list), upper=collections.defaultdict(list)); hrows = dict(lower=collections.Counter(), upper=collections.Counter())
for p in T['px']:
    d = p.get('drawnByThatRule'); r = row(d) if d else None
    if r: shown[r].append(tuple(p['at']))
    for q in ('lower', 'upper'):
        if r != q and any(row(t) == q for t in p.get('behindIt') or []):
            hid[q][kind(d)].append(tuple(p['at']))
            if d and d['draw'] == 'head': hrows[q][d['triangleRow']] += 1
def say(q):
    S = shown[q]; H = [x for v in hid[q].values() for x in v]; allx = sorted(set(x for x, y in S + H))
    if not allx: return dict(pxShown=0, pxHidden=0)
    mid = (allx[0] + allx[-1]) / 2.0; xs = sorted(set(x for x, y in S)); bx = lambda L: [min(x for x, y in L), min(y for x, y in L), max(x for x, y in L) + 1, max(y for x, y in L) + 1] if L else None
    return dict(pxShown=len(S), columnsShown=len(xs), boxShown=bx(S), shownLeftOfTheWholeRowsMiddle=sum(1 for x, y in S if x < mid), shownRightOfIt=sum(1 for x, y in S if x >= mid), wholeRow=dict(px=len(S) + len(H), columns=len(allx), box=bx(S + H), middleColumn=mid),
                pxHidden=len(H), hiddenBy={k: dict(px=len(v), columns=len(set(x for x, y in v)), box=bx(v)) for k, v in sorted(hid[q].items(), key=lambda kv: -len(kv[1]))}, theHeadsRowsThatHideTheMost=dict(hrows[q].most_common(8)), shareShown=round(len(S) / max(len(S) + len(H), 1), 4))
lo, up = say('lower'), say('upper'); doc = dict(tool='pipeline/heads/donnie/tripo/teeth_room_at_the_laugh.py', trace=dict(file=os.path.basename(a.trace), sha256=hashlib.sha256(open(a.trace, 'rb').read()).hexdigest()), still=T['still'], head=T['head'], tier=tier, camera=T['camera'], shapesLaid=T.get('shapesLaid'), pxTraced=len(T['px']), rowsThatOwnTexels=own, lowerRow=lo, upperRow=up,
           lowerOverUpper=dict(pxShown=round(lo['pxShown'] / max(up['pxShown'], 1), 4), columnsShown=round(lo.get('columnsShown', 0) / max(up.get('columnsShown', 1), 1), 4)))
if a.out: json.dump(doc, open(a.out, 'w'), indent=1)
print(tier, T['head']['sha256'][:8], 'lower', json.dumps(lo)[:900]); print('  upper', json.dumps(up)[:700]); print('  lower over upper', doc['lowerOverUpper'])
