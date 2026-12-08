#!/usr/bin/env python3
"""jaw_side_less.py: a TRIAL builder. The jaw's side behind the chin keeps only a share of jawOpen's and viseme_aa's move (numpy, glbedit).

    python3 jaw_side_less.py --tier rough --glb donnie-head.rough.glb --out TRIAL.glb [--keeps 0.5] [--z0 20] [--z1 35] [--of y|yz|xyz] [--x0 X --x1 X] [--y0 -100 --y1 -110] [--report r.json]

WHY (the lead, B3485 (2)): the chin row's px (chin_before_neck.py) are the jacket's draws standing before the head's triangles at rest y -145
to -125 on the jaw's side, which viseme_aa 1 with jawOpen 0.749 lowers 38 to 45 mm (chin_px_by_part.py). One trial is offered: this one.
WHAT IT DOES. In the draw `head`, in the shapes jawOpen and viseme_aa alone, every point of the outer skin (not the hair's, _PART 6; not a
point of a triangle of the head's own lining, the rows from donnie-head.TIER.json fit.linings.trianglesThatOwnTexels on) keeps
    1 - (1 - keeps) x (1 - clip((z - z0) / (z1 - z0), 0, 1)) x clip((-100 - y) / 10, 0, 1)
of its downward move (--of y) or of its downward and backward moves (--of yz); y and z are the point's place at rest in the head's frame,
mm. So nothing changes above y -100 or in front of z1, and behind z0 below y -110 a point keeps `keeps` of the move.
With --x0 and --x1 the lost share is also multiplied by clip((|x| - x0) / (x1 - x0), 0, 1): the middle (|x| under x0) keeps its whole move,
so the band chin_read.py reads (6 mm either side of the middle) is not touched.
--side +x (or -x) cuts that half of the head alone (the default is both); it is for use with --x0 over 0.
--shapes viseme_aa cuts that one shape alone (the default is both: jawOpen,viseme_aa).
--y0 and --y1 move the height where the cut begins (y0, none above) and where it is whole (y1 and below); the defaults are -100 and -110.
HOW IT WRITES. The two shapes are sparse lists of 32-bit floats; only their values are written over, in place, with the lists' own points
(a kept share of a move adds no point). Every other byte range of the file is the same (counted in the report); the file's length may change by the few bytes of the two lists'
least and most in the file's own table (both lengths are in the report).
The rest places, normals, triangles, colours and every other shape are not touched. It lands nothing."""
import argparse, hashlib, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbedit
ap = argparse.ArgumentParser(); ap.add_argument('--tier', required=True); ap.add_argument('--glb', required=True); ap.add_argument('--out', required=True); ap.add_argument('--report', default='')
ap.add_argument('--keeps', type=float, default=0.5); ap.add_argument('--z0', type=float, default=20.0); ap.add_argument('--z1', type=float, default=35.0); ap.add_argument('--of', default='yz', choices=['y', 'yz', 'xyz']); ap.add_argument('--y0', type=float, default=-100.0); ap.add_argument('--y1', type=float, default=-110.0); ap.add_argument('--x0', type=float); ap.add_argument('--x1', type=float); ap.add_argument('--shapes', default='jawOpen,viseme_aa'); ap.add_argument('--side', default='both', choices=['both', '+x', '-x']); a = ap.parse_args()
for p in (a.glb, a.out): assert '/references/' not in os.path.abspath(p)
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); H = os.path.dirname(os.path.abspath(__file__))
J, B = glbedit.load(a.glb); B = bytearray(B); m = glbedit.read(J, B, 'head'); names = list(m['names']); T = np.asarray(m['T'])
node = next(n for n in J['nodes'] if 'mesh' in n and J['meshes'][n['mesh']]['name'] == 'head'); P = np.asarray(m['P'], np.float64) * 1000 + np.array(node.get('translation') or [0, 0, 0], float) * 1000
part = np.asarray(m['part']).reshape(-1).round().astype(int) if m.get('part') is not None else np.zeros(len(P), int)
own = json.load(open(os.path.join(H, 'donnie-head.%s.json' % a.tier)))['fit']['linings']['trianglesThatOwnTexels']; lining = np.zeros(len(P), bool); lining[np.unique(T[own:])] = True
keep = 1 - (1 - a.keeps) * (1 - np.clip((P[:, 2] - a.z0) / (a.z1 - a.z0), 0, 1)) * np.clip((a.y0 - P[:, 1]) / (a.y0 - a.y1), 0, 1) * (np.clip((np.abs(P[:, 0]) - a.x0) / (a.x1 - a.x0), 0, 1) if a.x0 is not None else 1); keep[lining | (part == 6)] = 1.0
if a.side != 'both': keep[(P[:, 0] < 0) if a.side == '+x' else (P[:, 0] > 0)] = 1.0   # --side: the other half of the head keeps its whole move (with --x0 over 0 the cut is already nothing at the middle)
me = next(x for x in J['meshes'] if x['name'] == 'head'); pr = me['primitives'][0]; cols = [1] if a.of == 'y' else [1, 2] if a.of == 'yz' else [0, 1, 2]; S0 = np.asarray(m['S'], np.float64).copy(); said = {}
for nme in a.shapes.split(','):
    acc = J['accessors'][pr['targets'][names.index(nme)]['POSITION']]; sp = acc['sparse']; assert acc['componentType'] == 5126 and 'bufferView' not in acc and sp['indices']['componentType'] in (5123, 5125)
    vi = J['bufferViews'][sp['indices']['bufferView']]; vv = J['bufferViews'][sp['values']['bufferView']]; n = sp['count']; it = {5123: np.uint16, 5125: np.uint32}[sp['indices']['componentType']]
    io = vi.get('byteOffset', 0) + sp['indices'].get('byteOffset', 0); vo = vv.get('byteOffset', 0) + sp['values'].get('byteOffset', 0); assert 'byteStride' not in vv
    idx = np.frombuffer(bytes(B[io:io + n * np.dtype(it).itemsize]), it).astype(int); val = np.frombuffer(bytes(B[vo:vo + n * 12]), np.float32).reshape(n, 3).copy(); old = val.copy()
    for c in cols: val[:, c] = (val[:, c].astype(np.float64) * keep[idx]).astype(np.float32)
    B[vo:vo + n * 12] = val.tobytes(); ch = np.abs(val - old).max(1) > 0
    if 'min' in acc: full = np.zeros((acc['count'], 3), np.float32); full[idx] = val; acc['min'] = [float(v) for v in full.min(0)]; acc['max'] = [float(v) for v in full.max(0)]
    said[nme] = dict(pointsOfTheShapesList=int(n), pointsChanged=int(ch.sum()), mostAPointsMoveChangedMm=round(float(np.linalg.norm((val - old).astype(np.float64), axis=1).max() * 1000), 3),
                     changedPointsAtRestMm=dict(y=[round(float(P[idx[ch], 1].min()), 1), round(float(P[idx[ch], 1].max()), 1)], z=[round(float(P[idx[ch], 2].min()), 1), round(float(P[idx[ch], 2].max()), 1)]) if ch.any() else None)
glbedit.save(a.out, J, bytes(B)); J2, B2 = glbedit.load(a.out); m2 = glbedit.read(J2, B2, 'head'); S2 = np.asarray(m2['S'], np.float64); J0, B0 = glbedit.load(a.glb)
two = [names.index('jawOpen'), names.index('viseme_aa')]; views0 = glbedit._views(J0, B0); views2 = glbedit._views(J2, B2)
rep = dict(tool='pipeline/heads/donnie/tripo/jaw_side_less.py', says='a trial; it lands nothing', tier=a.tier, args=dict(side=a.side, shapes=a.shapes.split(','), keeps=a.keeps, z0=a.z0, z1=a.z1, of=a.of, x0=a.x0, x1=a.x1, y0=a.y0, y1=a.y1), **{'in': os.path.basename(a.glb)}, inSha256=sha(a.glb), inBytes=os.path.getsize(a.glb),
           out=a.out, outSha256=sha(a.out), outBytes=os.path.getsize(a.out), pointsOfTheLiningLeftOut=int(lining.sum()), shapes=said,
           restPointsApartMm=float(np.abs(np.asarray(m2['P']) - np.asarray(m['P'])).max() * 1000), normalsSame=bool(np.array_equal(np.asarray(m2['N']), np.asarray(m['N']))), trianglesSame=bool(np.array_equal(np.asarray(m2['T']), T)),
           otherShapesMostApartMm=float(max(np.abs(S2[i] - S0[i]).max() for i in range(len(names)) if i not in two) * 1000), theTwoShapesXMostApartMm=float(np.abs(S2[two][:, :, 0] - S0[two][:, :, 0]).max() * 1000),
           byteRangesOfTheFile=len(views0), byteRangesThatDiffer=int(sum(bytes(x) != bytes(y) for x, y in zip(views0, views2))), byteRangesCountSame=len(views0) == len(views2))
print(json.dumps(rep))
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
