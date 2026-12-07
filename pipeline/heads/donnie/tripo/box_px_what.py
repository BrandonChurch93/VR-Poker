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
  "the head's own lining"                  a row of the head's draw that owns no texels (mouth_dark.py's and the linings' rows: the head file's
                                           own dark behind the lips, not the mouth's piece), whichever way it faces
  "the skin's back"                        a row of the skin that owns texels, seen from behind
  'the skin'                               a front row of the head's skin that owns texels
--map M.png writes the box at its full size, one flat colour a kind, no words: skin 200,200,200; lining 60,60,160; pair 220,40,40; under-row
240,160,0; the skin's back 160,0,160; another draw 0,150,60; no triangle 0,0,0.
SAID for each kind: px, how many are black (R + G + B under --black), dark (under --dark), pale (over --pale), the mean colour, the rows
with the most px, and where the head's paint is known the mean of the drawn lum over the paint's. Then the lists of the black px and the
pale px that are not 'the skin', each with its row. lum is 0.2126 R + 0.7152 G + 0.0722 B.
"""
import argparse, collections, hashlib, json, os
import numpy as np
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('--still', required=True); ap.add_argument('--trace', required=True); ap.add_argument('--cover', required=True); ap.add_argument('--mix', required=True); ap.add_argument('--box', required=True)
ap.add_argument('--dark', type=int, default=300); ap.add_argument('--black', type=int, default=60); ap.add_argument('--pale', type=int, default=600); ap.add_argument('--out'); ap.add_argument('--map'); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); LUM = np.array([0.2126, 0.7152, 0.0722]); x0, y0, x1, y1 = [int(v) for v in a.box.split(',')]
im = np.asarray(Image.open(a.still).convert('RGB')).astype(int); T = json.load(open(a.trace)); assert T['still']['sha256'] == sha(a.still), 'the trace is not of this still'
C = json.load(open(a.cover)); assert C['headSha256'] == T['head']['sha256'], 'the cover is not of the trace\'s head file'; P = C['mixes'][a.mix]['onThePage']; assert P['still']['sha256'] == sha(a.still), 'the cover is not of this still'
own = C['trianglesThatOwnTexels']; pair = {tuple(q['at']) for q in P['they']}; under = {tuple(q['at']): q for q in P['thosePx']}; px = {tuple(p['at']): p for p in T['px']}
box = [(x, y) for y in range(y0, y1) for x in range(x0, x1)]; assert all(q in px for q in box), 'the trace does not hold every px of the box'
kinds = collections.defaultdict(list)
for q in box:
    t = px[q].get('drawnByThatRule'); c = im[q[1], q[0]]
    k = 'no triangle' if not t else 'another draw: ' + t['draw'] if t['draw'] != 'head' else "a pair's row" if q in pair else 'a row that lies under the skin at rest' if q in under else "the head's own lining" if t['triangleRow'] >= own else "the skin's back" if t['faces'] != 'front' else 'the skin'
    pc = t.get('coloursOfTheHeadsOwnPictureThere') if t else None
    kinds[k].append(dict(at=list(q), colour=[int(v) for v in c], sum=int(c.sum()), row=t['triangleRow'] if t else None, draw=t['draw'] if t else None,
                         overPaint=round(float(c @ LUM) / max(1e-6, float(np.array(pc[:3], float) @ LUM)), 3) if pc else None, skinBehindMm=under[q].get('skinBehindMm') if q in under else None))
def tell(v):
    cs = np.array([p['colour'] for p in v], float); op = [p['overPaint'] for p in v if p['overPaint'] is not None]
    return dict(px=len(v), black=sum(p['sum'] < a.black for p in v), dark=sum(p['sum'] < a.dark for p in v), pale=sum(p['sum'] > a.pale for p in v), meanColour=[round(float(c), 1) for c in cs.mean(0)],
                rowsWithTheMostPx=dict(collections.Counter(str(p['row']) for p in v).most_common(8)), meanDrawnLumOverThePaints=round(float(np.mean(op)), 3) if op else None)
allpx = [p | dict(what=k) for k, v in kinds.items() for p in v]
def lst(f): return [dict(at=p['at'], colour=p['colour'], what=p['what'], row=p['row'], skinBehindMm=p['skinBehindMm']) for p in allpx if f(p)]
out = dict(tool='pipeline/heads/donnie/tripo/box_px_what.py', still=dict(file=os.path.basename(a.still), sha256=sha(a.still)), head=T['head'], camera=T['camera'], mix=a.mix, box=[x0, y0, x1, y1], pxOfTheBox=len(box),
           rules=dict(blackUnder=a.black, darkUnder=a.dark, paleOver=a.pale), kinds={k: tell(v) for k, v in sorted(kinds.items(), key=lambda kv: -len(kv[1]))},
           blackPxByKind=dict(collections.Counter(p['what'] for p in allpx if p['sum'] < a.black).most_common()), darkPxByKind=dict(collections.Counter(p['what'] for p in allpx if p['sum'] < a.dark).most_common()),
           trianglesThatOwnTexels=own, pxNotTheSkinsFront=lst(lambda p: p['what'] not in ('the skin', 'no triangle', "the head's own lining") and not p['what'].startswith('another draw')))
if a.map:
    col = {'the skin': (200, 200, 200), "the head's own lining": (60, 60, 160), "a pair's row": (220, 40, 40), 'a row that lies under the skin at rest': (240, 160, 0), "the skin's back": (160, 0, 160), 'no triangle': (0, 0, 0)}
    m = np.zeros((y1 - y0, x1 - x0, 3), np.uint8)
    for p in allpx: m[p['at'][1] - y0, p['at'][0] - x0] = col.get(p['what'], (0, 150, 60))
    Image.fromarray(m).save(a.map)
if a.out: json.dump(out, open(a.out, 'w'), indent=1)
print(json.dumps({k: v for k, v in out.items() if k != 'pxNotTheSkinsFront'}))
