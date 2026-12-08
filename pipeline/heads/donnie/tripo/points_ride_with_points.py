#!/usr/bin/env python3
"""points_ride_with_points.py: a TRIAL on a COPY of a tier (B2966: rough's skin inside the opening at his laugh).
Read first, on trial r1 of rough at the laugh's peak (trace_box.py, box 722,528,742,558): beside his right corner two sheets of the
skin lie on one another at rest (loop points 2803, 6551, 6536 stand 0.3 to 0.7 mm from points 6545, 6476 of the lip's front sheet,
with no skin row between the two sheets), and at the laugh the loop's sheet stands 1.2 to 4.1 mm further back (z) than the front
sheet, so the lining rows 7938 and 7638 that hang from the loop are drawn between the two and box_px_what.py counts the skin behind them.
For each pair V:W, in every shape named (or all of them), the move of V and of every point of the head's draw at V's place at rest
is set to W's move in that shape, so V stands from W at every mix as it stands at rest. With --part p (0 to 1) V's move goes only
that part of the way from its own move to W's.
With --into SHAPE (and --mix) no other shape is touched: SHAPE alone takes the whole added move, divided by its weight in the mix,
so that AT THAT MIX V's move is W's (B3083 (3): the widest speech is viseme_aa 1 + jawOpen 0.749; jawOpen is the laugh's too).
With --added "V:dx,dy,dz;..." (mm in the head's frame; needs --into and --mix) V and every point at its place take that added move AT THE
MIX, written into SHAPE alone (B3124: 1 px steps of the opening's edge at the widest speech; 1 px is 0.63 mm at 26.3, 1600x900).

    python3 points_ride_with_points.py --glb IN.glb --json TIER.json --pairs "V:W;V:W" [--shapes all|a,b,c] --out /tmp/OUT.glb [--report r.json]

It moves no point at rest, no row, no normal, and no draw but the head's (read back and asserted). It says, for each pair, how far V
stood from W's move at the mix given by --mix (mm) before. What it cannot say: what a px shows at any face (read them)."""
import argparse, hashlib, json, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--json', required=True); ap.add_argument('--pairs', default=''); ap.add_argument('--added', default=''); ap.add_argument('--shapes', default='all'); ap.add_argument('--part', type=float, default=1.0); ap.add_argument('--into')
ap.add_argument('--mix', default='{}'); ap.add_argument('--out', required=True); ap.add_argument('--report'); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
if '/references/' in os.path.abspath(a.out) or '/references/' in os.path.abspath(a.glb): sys.exit('never under references/')
mix = json.loads(a.mix); pairs = [(int(z.split(':')[0]), int(z.split(':')[1])) for z in a.pairs.split(';') if z]
added = [(int(z.split(':')[0]), [float(c) / 1000 for c in z.split(':')[1].split(',')]) for z in a.added.split(';') if z]
if added and not a.into: sys.exit('--added needs --into and --mix')
J, B = glbio.load(a.glb); B = bytes(B); m = glbio.read_mesh(J, B, 'head'); names = list(m['names']); S0 = np.asarray(m['S']).astype(np.float64); S = S0.copy(); P = np.asarray(m['P']).astype(np.float64)
which = list(range(len(names))) if a.shapes == 'all' else [names.index(s) for s in a.shapes.split(',')]
mv = sum(float(x) * S0[names.index(k)] for k, x in mix.items() if k in names) if mix else np.zeros_like(P); said = []; led = {w for _, w in pairs}
for v, w in pairs:
    same = [int(q) for q in np.nonzero(np.abs(P - P[v]).max(1) < 1e-6)[0]]
    if led & set(same): sys.exit('point %d leads and follows' % v)
    if a.into:
        for q in same: S[names.index(a.into)][q] = S0[names.index(a.into)][v] + a.part * (mv[w] - mv[v]) / float(mix[a.into])
    else:
        for i in which:
            for q in same: S[i][q] = S0[i][v] + a.part * (S0[i][w] - S0[i][v])
    said.append(dict(point=v, pointsAtItsPlace=same, ridesWith=w, standsFromItAtRestMm=round(float(np.linalg.norm(P[v] - P[w])) * 1000, 2), itsMoveAtTheMixStoodFromTheOthersMm=[round(float(c) * 1000, 2) for c in mv[v] - mv[w]]))
for v, d in added:
    same = [int(q) for q in np.nonzero(np.abs(P - P[v]).max(1) < 1e-6)[0]]
    for q in same: S[names.index(a.into)][q] = S[names.index(a.into)][q] + np.array(d) / float(mix[a.into])
    said.append(dict(point=v, pointsAtItsPlace=same, ridesWith=None, standsFromItAtRestMm=None, itsMoveAtTheMixStoodFromTheOthersMm=None, addedMoveAtTheMixMm=[round(c * 1000, 2) for c in d]))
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
rep = dict(tool='pipeline/heads/donnie/tripo/points_ride_with_points.py', added=a.added, read=dict(file=os.path.basename(a.glb), sha256=sha(a.glb), bytes=os.path.getsize(a.glb)), shapes=a.shapes, into=a.into, part=a.part, mix=mix,
           named=said, shapesWhoseBytesChanged=changed, pointsAtRestMoved=0, wrote=dict(file=os.path.basename(a.out), sha256=sha(a.out), bytes=os.path.getsize(a.out)))
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
print(json.dumps(dict(wrote=rep['wrote'], changed=len(changed), points=[(s['point'], s['pointsAtItsPlace'], s['ridesWith'], s['standsFromItAtRestMm'], s['itsMoveAtTheMixStoodFromTheOthersMm']) for s in said])))
