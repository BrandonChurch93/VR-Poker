#!/usr/bin/env python3
"""doubled_rows_cover.py: a READER on the head file (B2419 (4), B2445 (3)). The draw `head` is one-sided: the page draws a triangle only
from its front. Some triangles stand twice in it, once with each winding (turn_out.py's doubles, and the linings' two sides), so they
draw from both sides. Some of those pairs lie under the skin at rest. This says, for each such pair, whether the skin still stands in
front of it when a mix of shapes is laid, as seen from a given place.

    python3 doubled_rows_cover.py --glb HEAD.glb --mixes '{"laughPeak": {"jawOpen": 0.6, ...}}' (--eye-from-record STILL.record.json | --dir 0,0,1) [--out r.json]

THE VIEWER: with --eye-from-record, the camera of one of ring_still.mjs's stills, put into the head's own frame by where the record
says the node donnie_head stood in the room (only the record's camera and that node are read, no px); every line runs from a place on
the head to that eye. With --dir, every line runs along that direction of the head's frame (0,0,1 is the head's own forward).
A PAIR: two triangles of the draw on the same three places at rest (to 0.001 mm) with opposite windings; found in the file.
FOUR PLACES on a pair: its middle and each corner drawn one tenth of the way to the middle.
COVERED: from each of the four places toward the viewer there is another triangle of the draw that turns its front to the viewer
(the pair itself left out). Said at rest and at each mix (every point moved by the mix's shapes at their weights).
JUST IN FRONT OF THE SKIN (the row reads this): at a mix, a pair covered at rest of which a place is not covered and has, within --near
(5) mm behind it on the same line, a triangle that owns texels (the skin: the head's json says how many rows do), is no pair's and
turns its front to the viewer. So the pair is drawn over the head's own skin where at rest it lay under it. A lining that the lips
uncover by parting is not counted: behind it stands no skin that faces the viewer.
SAID: the pairs; of them covered at rest; per mix the pairs just in front of the skin, each with its rows, its points, its middle at
rest, how far the mix carries it, how far in front the skin stood at rest, which skin rows stand behind it at the mix, how far behind,
and how far the mix carries those; beside them and against no bar, how many pairs covered at rest have a place not covered at the mix.
ON THE PAGE (--page-trace T.json --page-trace-mix NAME): T.json is held_px_trace.py's output for every px of a box of a still of the
same head file at that mix; counted are the px that the page draws from a row of the pairs found just in front of the skin; and, of
any row of the draw, pair or not: the px drawn from a row that lies under the skin at rest (its four places covered, as above) where on
the px's own line a triangle of the skin (owns texels, no pair's, its front to the camera) stands within --near mm behind it.
Beside them (B2512 (3)): the px drawn from a row that lies under the skin at rest where no such skin stands within --near mm behind it:
thoseInsidePx, each with its row, whether the row owns texels, and how many mm under the skin the row lies at rest (the least and the
most of its four places' ways to the skin in front of it, along the line to the viewer).
WHAT IT DOES NOT SAY: what the page shows outside the traced box or from another camera, and how a face looks.
"""
import argparse, hashlib, json, os, sys
import numpy as np
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--mixes', default='{}'); ap.add_argument('--dir'); ap.add_argument('--eye-from-record'); ap.add_argument('--near', type=float, default=5.0); ap.add_argument('--json'); ap.add_argument('--page-trace'); ap.add_argument('--page-trace-mix'); ap.add_argument('--out'); a = ap.parse_args()
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import glbio
m = glbio.read_mesh(*glbio.load(a.glb), 'head'); P = np.asarray(m['P'], float) * 1000.0; T = np.asarray(m['T']); S = np.asarray(m['S'], float) * 1000.0; names = m['names']; mixes = json.loads(a.mixes)
viewer = {}
if a.eye_from_record:
    rec = json.load(open(a.eye_from_record)); W = np.array(rec['eyeballsInTheRoom']['eyeball_L']['hangsOnWorld'], float).reshape(4, 4).T
    eye = (np.linalg.inv(W) @ np.array(list(rec['camera']['placeM']) + [1.0]))[:3] * 1000.0; to = lambda o: (eye - o) / np.linalg.norm(eye - o)
    viewer = dict(kind='the camera of a still, put into the head\'s frame', cameraPlaceM=rec['camera']['placeM'], cameraAimM=rec['camera']['aimM'], headNodeStoodAtM=W[:3, 3].round(4).tolist(), recordsCheckout=(rec.get('checkout') or {}).get('commit'), eyeInTheHeadsFrameMm=eye.round(1).tolist(), fromTheHeadsMiddleItLiesAlong=(eye / np.linalg.norm(eye)).round(4).tolist())
else:
    d0 = np.array([float(v) for v in (a.dir or '0,0,1').split(',')]); d0 /= np.linalg.norm(d0); to = lambda o: d0; viewer = dict(kind='one direction of the head\'s frame', dir=d0.round(4).tolist())
key = {}
for i, t in enumerate(T): key.setdefault(tuple(sorted(tuple(np.round(P[p], 3)) for p in t)), []).append(i)
wind = lambda i: np.cross(P[T[i][1]] - P[T[i][0]], P[T[i][2]] - P[T[i][0]])
pairs = sorted(tuple(v) for v in key.values() if len(v) == 2 and wind(v[0]) @ wind(v[1]) < 0); inpair = np.zeros(len(T), bool)
for p_ in pairs: inpair[list(p_)] = True
own = json.load(open(a.json or a.glb[:-4] + '.json'))['fit']['linings']['trianglesThatOwnTexels']; rows = np.arange(len(T))
def places(Q, pair): t0 = Q[T[pair[0]]]; mid = t0.mean(0); return [mid] + [c + 0.1 * (mid - c) for c in t0]
def meet(Q, o, d, ok):
    """the nearest triangle among `ok` that the line from o along d meets and that turns its front against d (to where the line comes from when d runs away from the viewer, to the viewer when d runs to it is asked by the caller's sign); (mm, row) or None"""
    tri = Q[T]; v0 = tri[:, 0]; e1 = tri[:, 1] - v0; e2 = tri[:, 2] - v0; h = np.cross(d, e2); det = (e1 * h).sum(1); good = ok & (np.abs(det) > 1e-12); inv = np.where(good, 1.0 / np.where(good, det, 1.0), 0.0)
    s = o - v0; u = (s * h).sum(1) * inv; q = np.cross(s, e1); v = (q @ d) * inv; t = (q * e2).sum(1) * inv; hit = good & (u >= 0) & (v >= 0) & (u + v <= 1) & (t > 1e-6)
    return (float(t[hit].min()), int(rows[hit][np.argmin(t[hit])])) if hit.any() else None
def front(Q, pair):
    nrm = np.cross(Q[T][:, 1] - Q[T][:, 0], Q[T][:, 2] - Q[T][:, 0]); out = []
    for o in places(Q, pair):
        d = to(o); ok = nrm @ d > 0; ok[list(pair)] = False; out.append(meet(Q, o, d, ok))
    return out
def behind(Q, pair, f):
    nrm = np.cross(Q[T][:, 1] - Q[T][:, 0], Q[T][:, 2] - Q[T][:, 0]); out = []
    for o, fr in zip(places(Q, pair), f):
        if fr is not None: out.append(None); continue
        d = to(o); got = meet(Q, o, -d, (nrm @ d > 0) & (rows < own) & ~inpair); out.append(got if got and got[0] <= a.near else None)
    return out
rest = {p: front(P, p) for p in pairs}; covered = [p for p in pairs if all(rest[p])]
out = dict(tool='pipeline/heads/donnie/tripo/doubled_rows_cover.py', head=os.path.basename(a.glb), headSha256=hashlib.sha256(open(a.glb, 'rb').read()).hexdigest(), viewer=viewer, nearMm=a.near,
           trianglesOfTheDraw=len(T), trianglesThatOwnTexels=own, pairs=len(pairs), pairsWithARowThatOwnsTexels=sum(1 for p in pairs if min(p) < own), pairsCoveredAtRest=len(covered), mixes={})
for nm, mix in mixes.items():
    Q = P + sum(w * S[names.index(k)] for k, w in mix.items()); bare = 0; outside = []
    for p in covered:
        f = front(Q, p)
        if all(f): continue
        bare += 1; bh = behind(Q, p, f); got = [x for x in bh if x]
        if got: outside.append(dict(rows=list(map(int, p)), aRowOwnsTexels=bool(min(p) < own), points=[[int(x) for x in T[i]] for i in p], middleAtRestMm=P[T[p[0]]].mean(0).round(2).tolist(), middleMovedByTheMixMm=(Q - P)[T[p[0]]].mean(0).round(2).tolist(),
            skinInFrontAtRestMm=[round(x[0], 2) for x in rest[p]], skinInFrontAtRestRows=sorted({x[1] for x in rest[p]}), placesInFrontOfTheSkinAtTheMix=len(got), skinBehindAtTheMixMm=[round(x[0], 2) if x else None for x in bh],
            skinBehindAtTheMixRows=sorted({x[1] for x in got}), thatSkinMovedByTheMixMm={str(r): (Q - P)[T[r]].mean(0).round(2).tolist() for r in sorted({x[1] for x in got})}))
    out['mixes'][nm] = dict(mix=mix, pairsJustInFrontOfTheSkin=len(outside), they=outside, pairsCoveredAtRestWithAPlaceNotCoveredAtTheMix=bare)
if a.page_trace:
    tr = json.load(open(a.page_trace)); assert tr['head']['sha256'] == out['headSha256'], 'the trace is of another head file'; mine = {r for b in out['mixes'][a.page_trace_mix]['they'] for r in b['rows']}; xs = [p['at'][0] for p in tr['px']]; ys = [p['at'][1] for p in tr['px']]
    got = [dict(at=p['at'], colour=p['colour'], row=p['drawnByThatRule']['triangleRow'], thePaintThere=p['drawnByThatRule'].get('coloursOfTheHeadsOwnPictureThere')) for p in tr['px'] if (p.get('drawnByThatRule') or {}).get('draw') == 'head' and p['drawnByThatRule']['triangleRow'] in mine]
    under = {}; over = []; inside = []
    for p in tr['px']:
        dr = p.get('drawnByThatRule') or {}
        if dr.get('draw') != 'head': continue
        r = dr['triangleRow']
        if r not in under: f0 = front(P, (r, r)); under[r] = (min(x[0] for x in f0), max(x[0] for x in f0)) if all(f0) else None
        if under[r] is None: continue
        bh = [b for b in (p.get('behindIt') or []) if b.get('draw') == 'head' and b.get('faces') == 'front' and b['triangleRow'] < own and not inpair[b['triangleRow']] and b['mmBehindTheNearest'] <= a.near]
        if bh: over.append(dict(at=p['at'], colour=p['colour'], row=r, ofAPair=bool(inpair[r]), ownsTexels=bool(r < own), skinBehindRow=bh[0]['triangleRow'], skinBehindMm=bh[0]['mmBehindTheNearest']))
        else: inside.append(dict(at=p['at'], row=r, ofAPair=bool(inpair[r]), ownsTexels=bool(r < own), mmUnderTheSkinAtRest=round(under[r][0], 2), mmUnderTheSkinAtRestAtItsDeepestPlace=round(under[r][1], 2)))
    out['mixes'][a.page_trace_mix]['onThePage'] = dict(pxDrawnOverTheSkinByARowThatLiesUnderItAtRest=len(over), thosePx=over, thoseRows=sorted({o['row'] for o in over}),by='pipeline/heads/donnie/tripo/held_px_trace.py on one still: each px of a box traced to the triangle the page draws there', still=tr['still'], camera=tr['camera'], shapesLaid=tr['shapesLaid'],
        boxTracedPx=[min(xs), min(ys), max(xs), max(ys)], pxTraced=len(tr['px']), pxDrawnByARowOfThosePairs=len(got), they=got,
        pxDrawnByARowThatLiesUnderTheSkinAtRestWithNoSkinCloseBehind=len(inside), thoseInsidePx=inside)
    print(f"   on the page: {len(over)} px drawn over the skin by a row that lies under it at rest (pair or not), rows {sorted({o['row'] for o in over})}")
    print(f"   on the page ({tr['still']['file']}, box {out['mixes'][a.page_trace_mix]['onThePage']['boxTracedPx']}): {len(got)} px drawn by a row of those pairs: " + '; '.join(f"{g['at']} row {g['row']} {g['colour']}" for g in got[:10]))
if a.out: json.dump(out, open(a.out, 'w'), indent=1)
print(f"{out['head']}: {len(pairs)} pairs ({out['pairsWithARowThatOwnsTexels']} with a row that owns texels), {len(covered)} covered at rest; viewer {json.dumps(viewer)[:200]}")
for nm, v in out['mixes'].items(): print(f"   {nm}: {v['pairsJustInFrontOfTheSkin']} pairs just in front of the skin (of {v['pairsCoveredAtRestWithAPlaceNotCoveredAtTheMix']} with a place not covered): " + '; '.join(f"rows {b['rows']} at {b['middleAtRestMm']}: {min(b['skinInFrontAtRestMm'])} mm under the skin at rest, skin rows {b['skinBehindAtTheMixRows']} {b['skinBehindAtTheMixMm']} mm behind it at the mix" for b in v['they'][:12]))
