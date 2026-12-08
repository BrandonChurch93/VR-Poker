#!/usr/bin/env python3
"""px_map_of_a_trace.py: a map, one letter a px, of whose px a box of a still is, from held_px_trace.py's json (reads only).

    python3 -B px_map_of_a_trace.py TRACE.json [--out MAP.txt]

h a head px whose triangle faces the camera and does not lean down by more than 30 degrees; H a head px whose triangle faces
back or leans down by more than 30 degrees (an under face or a lining); T upper teeth; t lower teeth; g gums; e an eyeball;
. no triangle on the ray; ? any other draw. Under the map, per column: the lowest row of h or H that has T straight under it
(the lip's foot over the teeth) and the largest jump of that row between two neighbour columns. It judges nothing."""
import argparse, json
ap = argparse.ArgumentParser(); ap.add_argument('trace'); ap.add_argument('--out'); a = ap.parse_args()
d = json.load(open(a.trace)); P = {tuple(p['at']): (p.get('drawnByThatRule') or {}) for p in d['px']}; xs = sorted({k[0] for k in P}); ys = sorted({k[1] for k in P})
def sym(r):
    if not r: return '.'
    w = r.get('draw', '')
    if w == 'head': return 'H' if r.get('faces') == 'back' or (r.get('leansUpDeg') or 0) < -30 else 'h'
    return {'teeth_upper': 'T', 'teeth_lower': 't', 'gums': 'g'}.get(w, 'e' if w.startswith('eyeball') else '?')
M = {k: sym(v) for k, v in P.items()}; L = ['still %s sha256 %s' % (d['still']['file'], d['still']['sha256']), 'head %s sha256 %s' % (d['head']['file'], d['head']['sha256']), 'columns %d to %d, rows %d to %d' % (xs[0], xs[-1], ys[0], ys[-1])]
L += ['%4d %s' % (y, ''.join(M[(x, y)] for x in xs)) for y in ys]
foot = [max([y for y in ys[:-1] if M[(x, y)] in 'hH' and M[(x, y + 1)] == 'T'] or [None], key=lambda v: -1 if v is None else v) for x in xs]
L.append('the lip\'s foot over the teeth, row by column: ' + ' '.join('-' if f is None else str(f) for f in foot))
j = [abs(p - q) for p, q in zip(foot, foot[1:]) if p is not None and q is not None]; L.append('largest jump between two neighbour columns: %s px; jumps of 2 px or more: %d' % (max(j) if j else None, sum(1 for v in j if v >= 2)))
L.append('px H: %d, of them with T straight under: %d' % (sum(1 for v in M.values() if v == 'H'), sum(1 for (x, y), v in M.items() if v == 'H' and M.get((x, y + 1)) == 'T')))
print('\n'.join(L[-3:]))
if a.out: open(a.out, 'w').write('\n'.join(L) + '\n')
