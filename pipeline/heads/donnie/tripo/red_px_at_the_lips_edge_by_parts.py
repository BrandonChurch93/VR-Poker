#!/usr/bin/env python3
"""red_px_at_the_lips_edge_by_parts.py: a reader (B2966: the readers of sheet m86 name ragged red-brown flecks down the lip's edge at both
corners of the laugh on a film trial). From trace_box.py's trace of one still it takes the px of a box that are red by the reader ka7's
own rule (saturation (max - min) / max over 0.6 and Lum 40 to 130, Lum = 0.2126 r + 0.7152 g + 0.0722 b) and says whose they are: the
skin's front, the skin's back, the head's own lining (rows of the head's draw at or after --lining-from), or another draw; the rows with
the most such px, their vertices, and how many of the red px have a px of the opening's black (0,0,0) on one of their 8 sides.

    python3 red_px_at_the_lips_edge_by_parts.py --trace T.json --box x0,y0,x1,y1 --lining-from 18675 [--out r.json]

It writes no glb. What it cannot say: how the corner looks."""
import argparse, json, os
ap = argparse.ArgumentParser(); ap.add_argument('--trace', required=True); ap.add_argument('--box', required=True); ap.add_argument('--lining-from', type=int, required=True); ap.add_argument('--out'); a = ap.parse_args()
t = json.load(open(a.trace)); x0, y0, x1, y1 = [int(v) for v in a.box.split(',')]
col = {tuple(p['at']): p['colour'] for p in t['px']}; lum = lambda c: 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
red = lambda c: max(c) > 0 and (max(c) - min(c)) / max(c) > 0.6 and 40 <= lum(c) <= 130
kinds, rows, edge, n, black = {}, {}, {}, 0, 0
for p in t['px']:
    x, y = p['at']
    if not (x0 <= x <= x1 and y0 <= y <= y1): continue
    if p['colour'] == [0, 0, 0]: black += 1
    if not red(p['colour']): continue
    n += 1; d = p.get('drawnByThatRule') or {}
    if d.get('draw') == 'head': k = "the head's own lining" if d['triangleRow'] >= a.lining_from else ("the skin's front" if d.get('faces') == 'front' else "the skin's back")
    else: k = 'another draw: %s' % d.get('draw')
    kinds[k] = kinds.get(k, 0) + 1
    by = any(col.get((x + i, y + j)) == [0, 0, 0] for i in (-1, 0, 1) for j in (-1, 0, 1)); edge[k] = edge.get(k, 0) + (1 if by else 0)
    if d.get('draw') == 'head':
        r = rows.setdefault(d['triangleRow'], dict(px=0, kind=k, vertices=d['points'], sum=[0, 0, 0])); r['px'] += 1; r['sum'] = [r['sum'][i] + p['colour'][i] for i in range(3)]
top = sorted(rows.items(), key=lambda kv: -kv[1]['px'])[:12]
rep = dict(tool='pipeline/heads/donnie/tripo/red_px_at_the_lips_edge_by_parts.py', trace=os.path.basename(a.trace), still=t['still'], head=t['head'], camera=t['camera'], box=[x0, y0, x1, y1], rule='saturation over 0.6 and Lum 40 to 130', liningFromRow=a.lining_from,
           blackPxOfTheBox=black, redPx=n, redPxByKind=kinds, redPxWithTheOpeningsBlackBesideByKind=edge, rowsOfTheHeadsDrawThatShowRedPx=len(rows),
           rowsWithTheMost=[dict(row=k, px=v['px'], kind=v['kind'], vertices=v['vertices'], meanColour=[round(s / v['px'], 1) for s in v['sum']]) for k, v in top])
if a.out: json.dump(rep, open(a.out, 'w'), indent=1)
print(json.dumps(rep)[:1800])
