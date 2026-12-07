#!/usr/bin/env python3
"""box_px_what.py: a READER (B2488 (3)). Every px of a box of ONE still, named by what the page draws there, with the rows (numpy, PIL).
It changes nothing and judges nothing.

    python3 box_px_what.py --still S.png --trace T.json --cover C.json --mix NAME --box x0,y0,x1,y1 [--dark 300] [--black 60] [--pale 600] [--out r.json]

T is held_px_trace.py's trace of S (checked by sha256) and must hold every px of the box (x1 and y1 stand outside). C is
doubled_rows_cover.py's reading with --page-trace T --page-trace-mix NAME of the same still.

WHAT A PX IS
  'no triangle'                            nothing of the head file is drawn there (the ground, the body, the room)
  'another draw: NAME'                     a draw of the head file that is not the skin (the mouth's piece, an eye)
  "a pair's row"                           a row of a doubled pair that the cover finds just in front of the skin at this mix
  'a row that lies under the skin at rest' any other row that lies under the skin at rest and is drawn over it at this mix
  "a skin row from under the skin at rest, no skin close behind"
                                           a row of the head's draw that owns texels (it is drawn in the skin's paint) and lies under the skin at
                                           rest (covered from this camera at its four places), with no skin within the cover's --near mm behind
                                           it here; each such px carries how many mm under the skin its row lies at rest, at the deepest of the
                                           row's four places (B2512 (3))
  "the head's own lining"                  a row of the head's draw that owns no texels (mouth_dark.py's and the linings' rows: the head file's
                                           own dark behind the lips, not the mouth's piece), whichever way it faces
  "the skin's back"                        a row of the skin that owns texels, seen from behind
  'the skin'                               a front row of the head's skin that owns texels
PIECES: the px that are not the skin's front and not 'no triangle' are joined into pieces (two px are of one piece when they touch by a
side or a corner). Said for each piece of at least --piece (3) px, largest first: its box, its px by kind, how many are black, dark and
pale, its rows with the most px, and whether it touches 'no triangle' px. The largest piece that holds the head's own lining or another
draw is the mouth's opening itself; the others stand beside it.
--map M.png writes the box at its full size, one flat colour a kind, no words: skin 200,200,200; a skin row from under the skin 110,110,230; lining 60,60,160; pair 220,40,40; under-row
240,160,0; the skin's back 160,0,160; another draw 0,150,60; no triangle 0,0,0.
The px of the kind "a skin row from under the skin at rest, no skin close behind" stand with the skin when the pieces are joined (as they
did before that kind was named) and are told on their own, by how many mm under the skin their row lies at rest at the deepest of its
four places (0 to 2, 2 to 5, 5 to 10, 10 to 20, 20 and more): px, lit px, near-black px, the lit ones' box, mean colour and rows.
The same is told once more for those of them that are joined to the mouth's opening (through px that are not the skin's front, with
themselves counted): the ones seen in or at the open mouth, without the skin that slides out from behind a fold elsewhere in the box.
Also counted by lum: near black (lum under --near-black, 30) and lit (lum of --lit, 60, or more), and of the lit those on rows that own texels.
THE SKIN DRAWN INSIDE THE OPENING (B2686 (3)): a run of px of the skin's front, at most --run (10) px long, that stands between two px of
the opening's piece on a line, a column or a diagonal of the picture: skin with the opening's own px on two opposite sides of it, as when
rows of the lining stand out in front of the skin beside the mouth's corner and are joined to the opening, so that the pieces' count takes
them for the opening itself and the skin between them for the lip. An opening whose edge bulges outward everywhere has no such run of any
length. The px of such runs are joined into groups (by a side or a corner) and only groups of at least --piece (3) px are counted, so a
lone px at a kink of the lip's stepped edge is not. Said: px, the groups' boxes and px, mean colour, rows with the most px, the px in
groups under --piece, and the same count for runs of at most 6 and 14 px.
SAID for each kind: px, how many are black (R + G + B under --black), dark (under --dark), pale (over --pale), the mean colour, the rows
with the most px, and where the head's paint is known the mean of the drawn lum over the paint's. Then the lists of the black px and the
pale px that are not 'the skin', each with its row. lum is 0.2126 R + 0.7152 G + 0.0722 B.
"""
import argparse, collections, hashlib, json, os
import numpy as np
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('--still', required=True); ap.add_argument('--trace', required=True); ap.add_argument('--cover', required=True); ap.add_argument('--mix', required=True); ap.add_argument('--box', required=True)
ap.add_argument('--dark', type=int, default=300); ap.add_argument('--black', type=int, default=60); ap.add_argument('--pale', type=int, default=600); ap.add_argument('--out'); ap.add_argument('--map'); ap.add_argument('--run', type=int, default=10); ap.add_argument('--piece', type=int, default=3); ap.add_argument('--near-black', type=float, default=30.0); ap.add_argument('--lit', type=float, default=60.0); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); LUM = np.array([0.2126, 0.7152, 0.0722]); x0, y0, x1, y1 = [int(v) for v in a.box.split(',')]
im = np.asarray(Image.open(a.still).convert('RGB')).astype(int); T = json.load(open(a.trace)); assert T['still']['sha256'] == sha(a.still), 'the trace is not of this still'
C = json.load(open(a.cover)); assert C['headSha256'] == T['head']['sha256'], 'the cover is not of the trace\'s head file'; P = C['mixes'][a.mix]['onThePage']; assert P['still']['sha256'] == sha(a.still), 'the cover is not of this still'
own = C['trianglesThatOwnTexels']; pair = {tuple(q['at']) for q in P['they']}; under = {tuple(q['at']): q for q in P['thosePx']}; ins = {tuple(q['at']): q for q in P['thoseInsidePx'] if q['ownsTexels']}; px = {tuple(p['at']): p for p in T['px']}
box = [(x, y) for y in range(y0, y1) for x in range(x0, x1)]; assert all(q in px for q in box), 'the trace does not hold every px of the box'
kinds = collections.defaultdict(list); SKIN_UNDER = 'a skin row from under the skin at rest, no skin close behind'
for q in box:
    t = px[q].get('drawnByThatRule'); c = im[q[1], q[0]]
    k = 'no triangle' if not t else 'another draw: ' + t['draw'] if t['draw'] != 'head' else "a pair's row" if q in pair else 'a row that lies under the skin at rest' if q in under else SKIN_UNDER if q in ins else "the head's own lining" if t['triangleRow'] >= own else "the skin's back" if t['faces'] != 'front' else 'the skin'
    pc = t.get('coloursOfTheHeadsOwnPictureThere') if t else None
    kinds[k].append(dict(at=list(q), colour=[int(v) for v in c], sum=int(c.sum()), lum=float(c @ LUM), ownsTexels=bool(t and t['draw'] == 'head' and t['triangleRow'] < own), row=t['triangleRow'] if t else None, draw=t['draw'] if t else None,
                         overPaint=round(float(c @ LUM) / max(1e-6, float(np.array(pc[:3], float) @ LUM)), 3) if pc else None, skinBehindMm=under[q].get('skinBehindMm') if q in under else None, mmUnderTheSkinAtRest=ins[q]['mmUnderTheSkinAtRestAtItsDeepestPlace'] if q in ins else None))
def tell(v):
    cs = np.array([p['colour'] for p in v], float); op = [p['overPaint'] for p in v if p['overPaint'] is not None]
    return dict(px=len(v), black=sum(p['sum'] < a.black for p in v), dark=sum(p['sum'] < a.dark for p in v), pale=sum(p['sum'] > a.pale for p in v), lumUnderNearBlack=sum(p['lum'] < a.near_black for p in v), lumOfLitOrMore=sum(p['lum'] >= a.lit for p in v),
                litOrMoreOnRowsThatOwnTexels=sum(p['lum'] >= a.lit and p['ownsTexels'] for p in v), meanColour=[round(float(c), 1) for c in cs.mean(0)],
                rowsWithTheMostPx=dict(collections.Counter(str(p['row']) for p in v).most_common(8)), meanDrawnLumOverThePaints=round(float(np.mean(op)), 3) if op else None)
allpx = [p | dict(what=k) for k, v in kinds.items() for p in v]
def lst(f): return [dict(at=p['at'], colour=p['colour'], what=p['what'], row=p['row'], skinBehindMm=p['skinBehindMm']) for p in allpx if f(p)]
out = dict(tool='pipeline/heads/donnie/tripo/box_px_what.py', still=dict(file=os.path.basename(a.still), sha256=sha(a.still)), head=T['head'], camera=T['camera'], mix=a.mix, box=[x0, y0, x1, y1], pxOfTheBox=len(box),
           rules=dict(blackUnder=a.black, darkUnder=a.dark, paleOver=a.pale, nearBlackIsLumUnder=a.near_black, litIsLumOfAtLeast=a.lit), kinds={k: tell(v) for k, v in sorted(kinds.items(), key=lambda kv: -len(kv[1]))},
           blackPxByKind=dict(collections.Counter(p['what'] for p in allpx if p['sum'] < a.black).most_common()), darkPxByKind=dict(collections.Counter(p['what'] for p in allpx if p['sum'] < a.dark).most_common()),
           trianglesThatOwnTexels=own, pxNotTheSkinsFront=lst(lambda p: p['what'] not in ('the skin', 'no triangle', "the head's own lining", SKIN_UNDER) and not p['what'].startswith('another draw')))
su = kinds.get(SKIN_UNDER, []); DEEP = [(0, 2), (2, 5), (5, 10), (10, 20), (20, 1000)]
def deep(lo, hi, su=su):
    v = [p for p in su if lo <= p['mmUnderTheSkinAtRest'] < hi]; lit = [p for p in v if p['lum'] >= a.lit]
    return dict(px=len(v), lit=len(lit), nearBlack=sum(p['lum'] < a.near_black for p in v), boxOfTheLit=[min(p['at'][0] for p in lit), min(p['at'][1] for p in lit), max(p['at'][0] for p in lit) + 1, max(p['at'][1] for p in lit) + 1] if lit else None,
                meanColourOfTheLit=[round(float(c), 1) for c in np.array([p['colour'] for p in lit], float).mean(0)] if lit else None,
                litRowsWithTheMostPx=dict(collections.Counter(str(p['row']) for p in lit).most_common(8)))
out['skinRowsFromUnderTheSkinByMmUnderItAtRest'] = {f'{lo} to {hi}': deep(lo, hi) for lo, hi in DEEP}
from scipy import ndimage
grid = np.zeros((y1 - y0, x1 - x0), bool); at = {tuple(p['at']): p for p in allpx}
for p in allpx:
    if p['what'] not in ('the skin', 'no triangle', SKIN_UNDER): grid[p['at'][1] - y0, p['at'][0] - x0] = True
lab, n = ndimage.label(grid, structure=np.ones((3, 3), int)); none = np.zeros_like(grid)
for p in allpx:
    if p['what'] == 'no triangle': none[p['at'][1] - y0, p['at'][0] - x0] = True
pieces = []
for i in range(1, n + 1):
    ys, xs = np.nonzero(lab == i)
    if len(ys) < a.piece: continue
    v = [at[(int(x) + x0, int(y) + y0)] for x, y in zip(xs, ys)]
    pieces.append(dict(box=[int(xs.min()) + x0, int(ys.min()) + y0, int(xs.max()) + x0 + 1, int(ys.max()) + y0 + 1], px=len(v), pxByKind=dict(collections.Counter(p['what'] for p in v).most_common()),
                       black=sum(p['sum'] < a.black for p in v), dark=sum(p['sum'] < a.dark for p in v), pale=sum(p['sum'] > a.pale for p in v),
                       lumUnderNearBlack=sum(p['lum'] < a.near_black for p in v), lumUnderNearBlackByKind=dict(collections.Counter(p['what'] for p in v if p['lum'] < a.near_black).most_common()),
                       rowsWithTheMostPx={k: dict(collections.Counter(str(p['row']) for p in v if p['what'] == k).most_common(6)) for k in sorted({p['what'] for p in v})},
                       touchesNoTriangle=bool((ndimage.binary_dilation(lab == i, structure=np.ones((3, 3), int)) & none).any())))
pieces.sort(key=lambda p: -p['px']); out['pieces'] = pieces
# the skin rows from under the skin that are joined to the mouth's opening (through px that are not the skin's front, themselves counted)
opening = next((p for p in pieces if p['pxByKind'].get("the head's own lining") or any(k.startswith('another draw') for k in p['pxByKind'])), None)
grid2 = grid.copy()
for p in su: grid2[p['at'][1] - y0, p['at'][0] - x0] = True
lab2, n2 = ndimage.label(grid2, structure=np.ones((3, 3), int)); joined = []
if opening:
    bx = opening['box']; inside = lab[bx[1] - y0:bx[3] - y0, bx[0] - x0:bx[2] - x0]; ids = np.bincount(inside[inside > 0]); oid = int(ids.argmax()); ys, xs = np.nonzero(lab == oid); assert len(ys) == opening['px']
    comp = int(lab2[ys[0], xs[0]]); joined = [p for p in su if lab2[p['at'][1] - y0, p['at'][0] - x0] == comp]
out['theOpening'] = dict(box=opening['box'], px=opening['px']) if opening else None
out['skinRowsFromUnderTheSkinJoinedToTheOpeningByMmUnderItAtRest'] = {f'{lo} to {hi}': deep(lo, hi, joined) for lo, hi in DEEP}
# B2686 (3): runs of the skin's front between two px of the opening's piece
def runs_inside(W):
    if not opening: return [], 0
    op = lab == oid; sk = np.zeros_like(op); H, Wd = op.shape; hit = np.zeros_like(op)
    for p in allpx:
        if p['what'] in ('the skin', SKIN_UNDER): sk[p['at'][1] - y0, p['at'][0] - x0] = True
    for dx, dy in ((1, 0), (0, 1), (1, 1), (1, -1)):
        for y, x in zip(*np.nonzero(op)):
            cells = []
            for k in range(1, W + 2):
                xx, yy = x + dx * k, y + dy * k
                if not (0 <= xx < Wd and 0 <= yy < H): cells = None; break
                if op[yy, xx]: break
                if not sk[yy, xx] or k > W: cells = None; break
                cells.append((yy, xx))
            for c in cells or []: hit[c] = True
    lb, m = ndimage.label(hit, structure=np.ones((3, 3), int)); groups = []; small = 0
    for i in range(1, m + 1):
        ys, xs = np.nonzero(lb == i)
        if len(ys) < a.piece: small += len(ys); continue
        groups.append([at[(int(x) + x0, int(y) + y0)] for x, y in zip(xs, ys)])
    return sorted(groups, key=lambda v: -len(v)), small
gr, small = runs_inside(a.run); v = [p for g_ in gr for p in g_]
out['skinDrawnInsideTheOpening'] = dict(runsOfAtMostPx=a.run, groupsOfAtLeastPx=a.piece, px=len(v), pxInSmallerGroupsNotCounted=small,
                                        groups=[dict(px=len(g_), box=[min(p['at'][0] for p in g_), min(p['at'][1] for p in g_), max(p['at'][0] for p in g_) + 1, max(p['at'][1] for p in g_) + 1]) for g_ in gr],
                                        meanColour=[round(float(c), 1) for c in np.array([p['colour'] for p in v], float).mean(0)] if v else None, rowsWithTheMostPx=dict(collections.Counter(str(p['row']) for p in v).most_common(8)),
                                        pxByRunsOfAtMostPx={str(W): sum(len(g_) for g_ in runs_inside(W)[0]) for W in (6, 10, 14)})
if a.map:
    col = {'the skin': (200, 200, 200), SKIN_UNDER: (110, 110, 230), "the head's own lining": (60, 60, 160), "a pair's row": (220, 40, 40), 'a row that lies under the skin at rest': (240, 160, 0), "the skin's back": (160, 0, 160), 'no triangle': (0, 0, 0)}
    m = np.zeros((y1 - y0, x1 - x0, 3), np.uint8)
    for p in allpx: m[p['at'][1] - y0, p['at'][0] - x0] = col.get(p['what'], (0, 150, 60))
    Image.fromarray(m).save(a.map)
if a.out: json.dump(out, open(a.out, 'w'), indent=1)
print(json.dumps({k: v for k, v in out.items() if k != 'pxNotTheSkinsFront'}))
