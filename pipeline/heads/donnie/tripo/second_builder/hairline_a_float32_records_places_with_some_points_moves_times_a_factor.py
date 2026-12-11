#!/usr/bin/env python3
"""hairline_a_float32_records_places_with_some_points_moves_times_a_factor.py: A RECORD MAKER, NO head file. It takes a rough head file (--in),
a forecast's record that holds the moved places as a float32 file holds them (--like: movedPlaceAsTheFileHoldsItM, in metres) and a list of
points (--points) with a factor (--times). It writes --out in the same shape, the shape the scratch writer takes: each point NOT named keeps
the place of --like bit for bit; each point named gets the float32 nearest to (its place in --in) + factor x ((its place in --like) - (its
place in --in)), reckoned in float64 from the float32 values themselves, not from a rounded move. The moves in mm are written unrounded.
It stops if --in is not the file --like was counted on (sha256), if the POSITION rows are not plain float32 x y z, or if a named point is not
a moved point of --like. With --beside (a count's record of moves in mm on the same points) it says the greatest difference in mm between
that record's moves and these.
The tool has no bar, words no rule and says nothing of how a head looks. No head file is changed or written.

    python3 -B hairline_a_float32_records_places_with_some_points_moves_times_a_factor.py --in ROUGH.glb --like QH4.json --points 1,2,3 --times 0.5 --out NEW.json [--beside COUNT.json] [--says WORDS]
"""
import argparse, hashlib, json, os, struct, subprocess
import numpy as np
ap = argparse.ArgumentParser(); ap.add_argument('--in', dest='inp', required=True); ap.add_argument('--like', required=True); ap.add_argument('--points', required=True); ap.add_argument('--times', type=float, required=True); ap.add_argument('--out', required=True); ap.add_argument('--beside'); ap.add_argument('--says', default=''); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); HERE = os.path.dirname(os.path.abspath(__file__))
Lk = json.load(open(a.like)); M = Lk['theMovedPointsOfTheHeadDraw']; assert sha(a.inp) == Lk['in']['sha256'], 'the --in file is not the file --like was counted on: nothing written'
assert a.out.endswith('.json') and not os.path.exists(a.out), '--out must be a new .json file'
f = open(a.inp, 'rb').read(); jl = struct.unpack('<I', f[12:16])[0]; g = json.loads(f[20:20 + jl]); b0 = 20 + jl + 8
hm = [m for m in g['meshes'] if m['name'] == 'head']; assert len(hm) == 1 and len(hm[0]['primitives']) == 1, 'not one head draw'; prim = hm[0]['primitives'][0]
A = g['accessors'][prim['attributes']['POSITION']]; bv = g['bufferViews'][A['bufferView']]; o = b0 + bv.get('byteOffset', 0) + A.get('byteOffset', 0); cnt = A['count']
assert A['componentType'] == 5126 and A['type'] == 'VEC3' and bv.get('byteStride', 0) in (0, 12) and 'sparse' not in A, 'POSITION rows are not plain float32 x y z: nothing written'
P32 = np.frombuffer(f, dtype='<f4', count=cnt * 3, offset=o).reshape(cnt, 3).copy(); rows = np.array([m['point'] for m in M], np.int64); assert len(np.unique(rows)) == len(rows) and rows.min() >= 0 and rows.max() < cnt, 'a row is named twice or lies outside the draw'
POINTS = sorted(set(int(t_) for t_ in a.points.split(',') if t_.strip())); assert POINTS and set(POINTS) <= set(rows.tolist()), 'a named point is not a moved point of --like: nothing written'
like32 = np.array([m['movedPlaceAsTheFileHoldsItM'] for m in M], np.float64).astype(np.float32); named = np.isin(rows, POINTS); new = like32.copy(); base = P32[rows].astype(np.float64)
new[named] = (base[named] + a.times * (like32[named].astype(np.float64) - base[named])).astype(np.float32)
kept = int(sum(1 for n_, l_, t_ in zip(new, like32, named) if not t_ and n_.tobytes() == l_.tobytes())); assert kept == int((~named).sum()), 'a point not named does not keep its place bit for bit'
mv = (new.astype(np.float64) - base) * 1000.0; ln = np.linalg.norm(mv, axis=1); lk = np.linalg.norm((like32.astype(np.float64) - base) * 1000.0, axis=1); beside = None
if a.beside:
    B = json.load(open(a.beside)); assert B['in']['sha256'] == Lk['in']['sha256'], '--beside was counted on another file'; bm = {m['point']: np.array(m['moveMm'], np.float64) for m in B['theMovedPointsOfTheHeadDraw']}; assert set(bm) == set(rows.tolist()), '--beside names other points'
    d = np.array([np.abs(bm[r_] - m_).max() for r_, m_ in zip(rows.tolist(), mv)]); beside = dict(file=os.path.basename(a.beside), sha256=sha(a.beside), greatestDifferenceOfAMoveMm=float(d.max()), pointsWhoseMoveDiffersAtAll=int((d > 0).sum()), atPoint=int(rows[int(d.argmax())]))
git = lambda *x_: subprocess.run(['git', '-C', HERE, *x_], capture_output=True, text=True).stdout.strip()
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/hairline_a_float32_records_places_with_some_points_moves_times_a_factor.py', says=a.says,
           checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--porcelain', '-uno').splitlines() if l.strip()])),
           **{'in': dict(path=a.inp, sha256=sha(a.inp))}, like=dict(file=os.path.basename(a.like), sha256=sha(a.like), tool=Lk.get('tool')), pointsNamed=POINTS, times=a.times, pointsMoved=int(len(rows)), pointsThatKeepTheirPlaceBitForBit=kept, beside=beside,
           moveMm=dict(least=round(float(ln.min()), 3), greatest=round(float(ln.max()), 3), mean=round(float(ln.mean()), 3)), moveMmOfLike=dict(least=round(float(lk.min()), 3), greatest=round(float(lk.max()), 3), mean=round(float(lk.mean()), 3)),
           theMovedPointsOfTheHeadDraw=[dict(point=int(r_), movedPlaceAsTheFileHoldsItM=[float(v_) for v_ in n_], moveMm=[float(v_) for v_ in m_]) for r_, n_, m_ in zip(rows.tolist(), new, mv)])
json.dump(out, open(a.out, 'w'), indent=1)
print('points', len(rows), '; named', len(POINTS), '; keep their place bit for bit', kept, '; move mm', out['moveMm'], '; of like', out['moveMmOfLike'], '; beside', beside)
