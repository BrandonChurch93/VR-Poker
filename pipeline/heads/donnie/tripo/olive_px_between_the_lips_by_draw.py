#!/usr/bin/env python3
"""olive_px_between_the_lips_by_draw.py: a READER. Reader vq7's "olive" px between the shut lips (sheet m235), said by what draws them.
Read from trace_box.py's trace of one still. It changes nothing and judges nothing.

    python3 -B olive_px_between_the_lips_by_draw.py --trace T.json --rows y0,y1 [--out r.json]

OLIVE (vq7's rule, word for word): G/R >= 0.60, B/R <= 0.50, Lum 50-150, Lum = 0.2126 R + 0.7152 G + 0.0722 B, on the still's px.
Counted: the traced px in the still's rows y0..y1 (both counted) that are olive. KINDS: by the draw of the nearest triangle the page
would draw there (held_px_trace.py's drawnByThatRule): the head's skin (front or back), the head's own lining (the head's rows that
own no texel seen from the front, donnie-head.<tier>.json's fit.linings.trianglesThatOwnTexels and after), or the draw's own name
(a raw head file's teeth_upper, teeth_lower, gums, mouth; a fitted file's mouth draws), or no triangle."""
import argparse, collections, hashlib, json, os, statistics
ap = argparse.ArgumentParser(); ap.add_argument('--trace', required=True); ap.add_argument('--rows', required=True); ap.add_argument('--out'); a = ap.parse_args()
HERE = os.path.dirname(os.path.abspath(__file__)); T = json.load(open(a.trace)); tier = T['head']['tier']; y0, y1 = [int(v) for v in a.rows.split(',')]
own = json.load(open(os.path.join(HERE, 'donnie-head.%s.json' % tier)))['fit']['linings']['trianglesThatOwnTexels']
lum = lambda c: 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
def kind(r):
    if not r: return 'no triangle'
    if r['draw'] != 'head': return 'the draw ' + r['draw']
    return "the head's own lining" if r['triangleRow'] >= own else ("the head's skin, " + str(r.get('faces')))
by = collections.defaultdict(list); xs = [p['at'][0] for p in T['px']]; ys = [p['at'][1] for p in T['px']]
for p in T['px']:
    c = p['colour']; L = lum(c)
    if y0 <= p['at'][1] <= y1 and c[1] / max(c[0], 1) >= 0.60 and c[2] / max(c[0], 1) <= 0.50 and 50 <= L <= 150: by[kind(p.get('drawnByThatRule') or {})].append(p)
out = dict(tool='pipeline/heads/donnie/tripo/olive_px_between_the_lips_by_draw.py', trace=dict(file=os.path.basename(a.trace), sha256=hashlib.sha256(open(a.trace, 'rb').read()).hexdigest()), still=T['still'], head=T['head'],
           camera=T['camera'], shapesLaid=T.get('shapesLaid'), pupilCheck=T.get('check'), tracedBox=[min(xs), min(ys), max(xs) + 1, max(ys) + 1], rowsCounted=[y0, y1], rowsThatOwnTexels=own,
           olivePx=sum(len(v) for v in by.values()),
           byKind={k: dict(px=len(v), xFromTo=[min(p['at'][0] for p in v), max(p['at'][0] for p in v)], yFromTo=[min(p['at'][1] for p in v), max(p['at'][1] for p in v)],
                           litMeanColour=[round(statistics.mean(p['colour'][i] for p in v), 1) for i in range(3)], litLumMiddle=round(statistics.median(lum(p['colour']) for p in v), 1)) for k, v in sorted(by.items(), key=lambda kv: -len(kv[1]))})
if a.out: json.dump(out, open(a.out, 'w'), indent=1, allow_nan=False)
print(T['head']['sha256'][:8], tier, 'olive px', out['olivePx'], {k: v['px'] for k, v in out['byKind'].items()})
