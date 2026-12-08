#!/usr/bin/env python3
"""lining_ring_stands_behind_the_loop.py: a TRIAL on a COPY of rough (B2957 (5), B2966: rough's skin inside the opening at his laugh).
Read first, on the candidate rough at the laugh's peak (trace_box.py, box 716,526,746,566): the lit px of the head's own lining that
stand as a thread through the lower lip's skin beside his right corner are rows 7938, 7638, 7637, which hang from loop points 2803,
6551, 2801 on lining points 3163 and 6614; at the laugh those two stand 2 to 4 mm nearer the front (z) than the loop points they hang
from, so their rows are drawn in front of the lip and box_px_what.py counts the skin between them and the opening.
For each named lining point V with its loop points a,b,..: at the mix given, V's place is put --behind mm along --toward from the mean
place of its loop points at that mix, and the whole added move is written into ONE shape (--shape), divided by that shape's weight in
the mix. With --depth-only only the part of that move along --toward is added, and none if V already stands that far behind (V keeps
its place across the picture). Points of the head's draw that share V's place at rest and lie on no skin row (rows under the tier json's
trianglesThatOwnTexels) follow; a skin point at that place is left as it is.

    python3 lining_ring_stands_behind_the_loop.py --glb IN.glb --shape jawOpen --json TIER.json --mix '{"jawOpen":0.6,..}' --ring "V:a,b;V:a" \
        [--behind 1.5] [--toward 0,0,-1] --out /tmp/OUT.glb [--report r.json]

It moves no point at rest, no row, no normal, no other shape, and no draw but the head's (read back and asserted). It says each
point's added move. What it cannot say: what a px shows; what the other faces do with the added move (read them)."""
import argparse, hashlib, json, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--json', required=True); ap.add_argument('--shape', required=True); ap.add_argument('--mix', required=True); ap.add_argument('--ring', required=True)
ap.add_argument('--behind', type=float, default=1.5); ap.add_argument('--toward', default='0,0,-1'); ap.add_argument('--depth-only', action='store_true'); ap.add_argument('--out', required=True); ap.add_argument('--report'); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
if '/references/' in os.path.abspath(a.out) or '/references/' in os.path.abspath(a.glb): sys.exit('never under references/')
mix = json.loads(a.mix); w = float(mix[a.shape]); to = np.array([float(x) for x in a.toward.split(',')]); to /= np.linalg.norm(to)
ring = {int(z.split(':')[0]): [int(v) for v in z.split(':')[1].split(',')] for z in a.ring.split(';')}; loops = {v for l in ring.values() for v in l}
J, B = glbio.load(a.glb); B = bytes(B); m = glbio.read_mesh(J, B, 'head'); names = list(m['names']); S0 = np.asarray(m['S']).astype(np.float64); S = S0.copy(); P = np.asarray(m['P']).astype(np.float64)
own = json.load(open(a.json))['fit']['linings']['trianglesThatOwnTexels']; skin = set(np.unique(np.asarray(m['T']).reshape(-1, 3)[:own]).tolist())
mv = sum(float(x) * S0[names.index(k)] for k, x in mix.items() if k in names); i = names.index(a.shape); said = []
for v, l in ring.items():
    want = (P[l] + mv[l]).mean(0) + to * a.behind / 1000; d = (want - (P[v] + mv[v])) / w
    if a.depth_only: d = to * max(float(d @ to), 0.0)
    same = [int(q) for q in np.nonzero(np.abs(P - P[v]).max(1) < 1e-6)[0] if int(q) not in loops and int(q) not in skin]
    if v in skin: sys.exit('point %d is a skin point' % v)
    for q in same: S[i][q] = S0[i][v] + d
    said.append(dict(point=v, pointsAtItsPlace=same, itsLoopPoints=l, stoodFromTheLoopsMeanAtTheMixMm=[round(float(c) * 1000, 2) for c in (P[v] + mv[v]) - (P[l] + mv[l]).mean(0)], addedMoveInTheShapeMm=[round(float(c) * 1000, 2) for c in d]))
new = S.astype(np.float32).astype(np.float64); mi, pr = glbio.mesh(J, B, 'head')
blobs = [B[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']] for v in J['bufferViews']]; used = {}
for x, ac in enumerate(J['accessors']):
    for b in ([ac['bufferView']] if 'bufferView' in ac else []) + ([ac['sparse']['indices']['bufferView'], ac['sparse']['values']['bufferView']] if 'sparse' in ac else []): used.setdefault(b, []).append(x)
changed = []; n = len(P)
for k, t in enumerate(pr['targets']):
    if np.abs(new[k] - S0[k]).max() == 0: continue
    ac = J['accessors'][t['POSITION']]
    if 'sparse' not in ac or 'bufferView' in ac: sys.exit('a shape is not a sparse list')
    for which in ('indices', 'values'):
        s_ = ac['sparse'][which]
        if s_.get('byteOffset', 0) or used[s_['bufferView']] != [t['POSITION']]: sys.exit('a shape shares its bytes')
    d = new[k].astype(np.float32); idx = np.nonzero(np.abs(d).max(1) > 1e-9)[0]; ct = 5123 if n < 65536 else 5125
    blobs[ac['sparse']['indices']['bufferView']] = idx.astype('<u2' if ct == 5123 else '<u4').tobytes(); ac['sparse']['indices']['componentType'] = ct
    blobs[ac['sparse']['values']['bufferView']] = d[idx].astype('<f4').tobytes(); ac['sparse']['count'] = int(len(idx)); ac['min'] = d.min(0).tolist(); ac['max'] = d.max(0).tolist(); changed.append(names[k])
out = bytearray()
for x, v in enumerate(J['bufferViews']):
    while len(out) % 4: out.append(0)
    v['byteOffset'] = len(out); v['byteLength'] = len(blobs[x]); out += blobs[x]
while len(out) % 4: out.append(0)
J['buffers'][0]['byteLength'] = len(out); glbio.save(a.out, J, bytes(out))
J2, B2 = glbio.load(a.out); r2 = glbio.read_mesh(J2, B2, 'head')
if not np.array_equal(r2['P'], m['P']) or not np.array_equal(r2['T'], m['T']) or np.abs(np.asarray(r2['S']) - new).max() > 1e-9: sys.exit('read back: the file is not the one asked for')
for k in ('N', 'UV', 'C', 'part'):
    if k in m and not np.array_equal(r2[k], m[k]): sys.exit('read back: ' + k + ' changed')
rep = dict(tool='pipeline/heads/donnie/tripo/lining_ring_stands_behind_the_loop.py', read=dict(file=os.path.basename(a.glb), sha256=sha(a.glb), bytes=os.path.getsize(a.glb)), shape=a.shape, mix=mix, behindMm=a.behind, toward=to.tolist(),
           named=said, shapesWhoseBytesChanged=changed, pointsAtRestMoved=0, wrote=dict(file=os.path.basename(a.out), sha256=sha(a.out), bytes=os.path.getsize(a.out)))
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
print(json.dumps(dict(wrote=rep['wrote'], changed=changed, points=[(s['point'], s['pointsAtItsPlace'], s['stoodFromTheLoopsMeanAtTheMixMm'], s['addedMoveInTheShapeMm']) for s in said])))
