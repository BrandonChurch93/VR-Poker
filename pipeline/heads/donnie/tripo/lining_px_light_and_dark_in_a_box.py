#!/usr/bin/env python3
"""lining_px_light_and_dark_in_a_box.py: a PRINT; reads only. One trace (trace_box.py) of a box of a still.

    python3 -B lining_px_light_and_dark_in_a_box.py --trace T.json [--dark 100] [--near 0.5] [--out r.json]

Why: blind readers of sheets m249 and m253 name a 1 px saw-tooth on the lower lip's upper outline at the laugh's hold (film,
the pair; B3786 (4)). This says which draw makes the px that change places there.
Said, of the box's px: how many each kind draws (the skin from its front, the skin's back, the head's own lining = a triangle
row at or over fit.linings.trianglesThatOwnTexels, the upper teeth, other, none). For each LINING triangle row with px in the
box: its px, how many are under --dark as lit and how many not, the least and most Lum of the head's own picture (the paint
alone) at those px, the rest y of its three points, and THE CHANGES: along each picture row, the places where two neighbour px
BOTH drawn by that one triangle stand on different sides of --dark. For the skin's front px: how many have a lining triangle
within --near mm behind them on the ray.
MENDED Dec 8: on a file the join's fit has laid the mouth in, the fit's piece stands in the head's own draw with _PART 3, 4 or
5 at the end of its triangle rows; such a px was named the head's own lining and is now named the mouth's piece with its part.
The rows listed are those of the head's own lining AND of the mouth's piece, each with its kind. No px count changes.
What it cannot say: why the paint is light or dark there (the picture's own px are not opened), or any other face or camera.
It changes nothing and judges nothing."""
import argparse, collections, hashlib, json, os
ap = argparse.ArgumentParser(); ap.add_argument('--trace', required=True); ap.add_argument('--dark', type=float, default=100.0)
ap.add_argument('--near', type=float, default=0.5); ap.add_argument('--out'); a = ap.parse_args()
lum = lambda c: 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
T = json.load(open(a.trace)); tier = T['head']['tier']
own = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'donnie-head.%s.json' % tier)))['fit']['linings']['trianglesThatOwnTexels']
P = {tuple(p['at']): p for p in T['px']}
def kind(p):
    r = p.get('drawnByThatRule') or {}
    if not r: return 'none'
    if r['draw'] == 'head':
        pp = sorted({int(q) for q in r.get('parts') or [0]})
        if pp and all(q in (3, 4, 5) for q in pp): return "the mouth's piece laid by the join's fit, part " + ' and '.join(str(q) for q in pp)
        if r['triangleRow'] >= own: return "the head's own lining"
        return "the skin's front" if r.get('faces') == 'front' else "the skin's back"
    return 'the upper teeth' if r['draw'] == 'teeth_upper' else 'other'
kinds = collections.Counter(kind(p) for p in P.values()); rows = {}; nearSkin = 0
for (x, y), p in sorted(P.items()):
    k = kind(p); r = p.get('drawnByThatRule') or {}
    if k == "the skin's front":
        b = p.get('behindIt') or []
        if b and b[0].get('draw') == 'head' and b[0].get('triangleRow', 0) >= own and b[0].get('mmBehindTheNearest', 1e9) <= a.near: nearSkin += 1
    if k != "the head's own lining" and not k.startswith("the mouth's piece"): continue
    o = rows.setdefault(r['triangleRow'], dict(kind=k, px=0, underDarkAsLit=0, notUnderDarkAsLit=0, paintLum=[], restYMm=[q[1] for q in r['pointsAtRestMm']], changesAlongTheRows=0, changesAt=[]))
    o['px'] += 1; d = lum(p['colour']) < a.dark; o['underDarkAsLit' if d else 'notUnderDarkAsLit'] += 1
    c = r.get('coloursOfTheHeadsOwnPictureThere')
    if c: o['paintLum'].append(lum(c))
    q = P.get((x - 1, y))
    if q and (q.get('drawnByThatRule') or {}).get('triangleRow') == r['triangleRow'] and kind(q) == k and (lum(q['colour']) < a.dark) != d:
        o['changesAlongTheRows'] += 1; o['changesAt'].append([x, y])
for o in rows.values():
    v = o.pop('paintLum'); o['paintAloneLumLeastMost'] = [round(min(v), 1), round(max(v), 1)] if v else None
xs = sorted({x for x, y in P}); ys = sorted({y for x, y in P})
out = dict(tool='pipeline/heads/donnie/tripo/lining_px_light_and_dark_in_a_box.py', trace=dict(file=os.path.basename(a.trace), sha256=hashlib.sha256(open(a.trace, 'rb').read()).hexdigest()),
           still=T.get('still'), head=T.get('head'), camera=T.get('camera'), shapesLaid=T.get('shapesLaid'), box=[xs[0], ys[0], xs[-1] + 1, ys[-1] + 1],
           darkIsLumUnder=a.dark, pxByKind=dict(kinds), skinsFrontPxWithALiningWithinMmBehind=dict(mm=a.near, px=nearSkin),
           liningTriangleRows={str(k): v for k, v in sorted(rows.items(), key=lambda kv: -kv[1]['px'])})
if a.out: json.dump(out, open(a.out, 'w'), indent=1, allow_nan=False)
print(json.dumps(dict(pxByKind=out['pxByKind'], near=out['skinsFrontPxWithALiningWithinMmBehind'], rows={k: {m: n for m, n in v.items() if m != 'changesAt'} for k, v in list(out['liningTriangleRows'].items())[:6]})))
