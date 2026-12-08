#!/usr/bin/env python3
"""black_px_by_owner.py: a READER (B2878 (3)). The px of one still that are 0,0,0, said by what the page draws there, read from
trace_box.py's trace (every triangle each px's ray meets, nearest first). It changes nothing and judges nothing.

    python3 black_px_by_owner.py --trace T.json [--out r.json]

OWNERS: the head's own lining (a row of the head's draw that owns no texels), the head's skin (a row that owns texels), each other draw
by its name and parts. SAID per owner: px, their box, mm from the camera (least, middle, most), the rows with the most px and their
points at rest (mm), which way the rows face, and what lies on the ray behind (the first triangle that is not of the same owner, by kind,
with the middle of its mm behind the nearest triangle on the ray; "nothing of another owner" when none is on the ray)."""
import argparse, json, os, hashlib, collections, statistics
ap = argparse.ArgumentParser(); ap.add_argument('--trace', required=True); ap.add_argument('--out'); a = ap.parse_args()
T = json.load(open(a.trace)); tier = 'film' if 'film' in T['head']['file'] else 'rough'
OWN = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'donnie-head.%s.json' % tier)))['fit']['linings']['trianglesThatOwnTexels']
def kind(t):
    if t['draw'] == 'head': return "the head's own lining" if t['triangleRow'] >= OWN else "the head's skin"
    return 'draw %s parts %s' % (t['draw'], sorted(set(t.get('parts') or [])))
G = collections.defaultdict(lambda: dict(at=[], mm=[], rows=collections.Counter(), rest={}, faces=collections.Counter(), behind=collections.defaultdict(list))); n = 0
for p in T['px']:
    d = p.get('drawnByThatRule')
    if not d or sum(p['colour'][:3]) != 0: continue
    n += 1; k = kind(d); g = G[k]; g['at'].append(p['at']); g['mm'].append(d['mmFromTheCamera']); g['rows'][d['triangleRow']] += 1; g['rest'][d['triangleRow']] = d.get('pointsAtRestMm'); g['faces'][str(d.get('faces'))] += 1
    b = next((t for t in p.get('behindIt') or [] if kind(t) != k), None)
    g['behind'][kind(b) if b else 'nothing of another owner'].append(b['mmBehindTheNearest'] if b else None)
def say(g):
    xs = [x for x, y in g['at']]; ys = [y for x, y in g['at']]; mm = sorted(g['mm'])
    return dict(px=len(g['at']), box=[min(xs), min(ys), max(xs) + 1, max(ys) + 1], mmFromTheCamera=dict(least=round(mm[0], 1), middle=round(statistics.median(mm), 1), most=round(mm[-1], 1)), rows=len(g['rows']), faces=dict(g['faces']),
                rowsWithTheMostPx=[dict(triangleRow=r, px=c, pointsAtRestMm=[[round(v, 1) for v in q] for q in (g['rest'][r] or [])]) for r, c in g['rows'].most_common(8)],
                onTheRayBehind={k: dict(px=len(v), middleMmBehindTheNearestTriangleOnTheRay=(round(statistics.median(v), 1) if v[0] is not None else None)) for k, v in sorted(g['behind'].items(), key=lambda kv: -len(kv[1]))})
doc = dict(tool='pipeline/heads/donnie/tripo/black_px_by_owner.py', trace=dict(file=os.path.basename(a.trace), sha256=hashlib.sha256(open(a.trace, 'rb').read()).hexdigest()), still=T['still'], head=T['head'], tier=tier, camera=T['camera'], shapesLaid=T.get('shapesLaid'),
           pxTraced=len(T['px']), rowsThatOwnTexels=OWN, pxAt000=n, byOwner={k: say(g) for k, g in sorted(G.items(), key=lambda kv: -len(kv[1]['at']))})
if a.out: json.dump(doc, open(a.out, 'w'), indent=1)
print(tier, T['head']['sha256'][:8], 'px at 0,0,0', n)
for k, v in doc['byOwner'].items(): print(' ', k, v['px'], v['box'], v['mmFromTheCamera'], [(r['triangleRow'], r['px']) for r in v['rowsWithTheMostPx'][:6]], v['onTheRayBehind'])
