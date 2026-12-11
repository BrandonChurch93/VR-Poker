#!/usr/bin/env python3
"""hairline_a_records_moves_into_the_writers_shape.py: A RECORD MAKER, NO head file. It takes a rough head file (--in) and a record of a count
whose list theMovedPointsOfTheHeadDraw holds, for each moved point of the head draw, the row and the move in mm (as a float32 file would hold
the place), and writes --out: the same record's names with, for each point, the place as the file would hold it in metres
(movedPlaceAsTheFileHoldsItM), the shape hairline_places_of_a_record_into_a_scratch_copy_of_the_rough.py takes. It stops if --in is not the
file the record was counted on (sha256), if the POSITION rows are not plain float32 x y z, or if a place rounded to float32 does not give the
record's move back within 1e-6 mm. If --like names a record that holds such places already (the QH4 forecast's), each point of --like that this
record does NOT name in --changed must come out bit for bit as --like holds it, or the tool stops.
The tool has no bar, words no rule and says nothing of how a head looks. No head file is changed or written.

    python3 -B hairline_a_records_moves_into_the_writers_shape.py --in ROUGH.glb --moves RECORD.json --out NEW_RECORD.json [--like QH4.json --changed 1,2,3] [--says WORDS]
"""
import argparse, hashlib, json, os, struct, subprocess
import numpy as np
ap = argparse.ArgumentParser(); ap.add_argument('--in', dest='inp', required=True); ap.add_argument('--moves', required=True); ap.add_argument('--out', required=True); ap.add_argument('--like'); ap.add_argument('--changed', default=''); ap.add_argument('--says', default=''); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); HERE = os.path.dirname(os.path.abspath(__file__))
R = json.load(open(a.moves)); M = R['theMovedPointsOfTheHeadDraw']; assert sha(a.inp) == R['in']['sha256'], 'the --in file is not the file the record was counted on: nothing written'
assert a.out.endswith('.json') and not os.path.exists(a.out), '--out must be a new .json file'
f = open(a.inp, 'rb').read(); jl = struct.unpack('<I', f[12:16])[0]; g = json.loads(f[20:20 + jl]); b0 = 20 + jl + 8
hm = [m for m in g['meshes'] if m['name'] == 'head']; assert len(hm) == 1 and len(hm[0]['primitives']) == 1, 'not one head draw'; prim = hm[0]['primitives'][0]
A = g['accessors'][prim['attributes']['POSITION']]; bv = g['bufferViews'][A['bufferView']]; o = b0 + bv.get('byteOffset', 0) + A.get('byteOffset', 0); cnt = A['count']
assert A['componentType'] == 5126 and A['type'] == 'VEC3' and bv.get('byteStride', 0) in (0, 12) and 'sparse' not in A, 'POSITION rows are not plain float32 x y z: nothing written'
P32 = np.frombuffer(f, dtype='<f4', count=cnt * 3, offset=o).reshape(cnt, 3).copy(); rows = np.array([m['point'] for m in M], np.int64); assert len(np.unique(rows)) == len(rows) and rows.min() >= 0 and rows.max() < cnt, 'a row is named twice or lies outside the draw'
mv = np.array([m['moveMm'] for m in M], np.float64); new = (P32[rows].astype(np.float64) + mv / 1000.0).astype(np.float32); back = (new.astype(np.float64) - P32[rows].astype(np.float64)) * 1000.0; off = float(np.abs(back - mv).max())
assert off < 1e-6, 'a rounded place does not give the move back: %s mm: nothing written' % off
like = None
if a.like:
    Lk = json.load(open(a.like)); assert Lk['in']['sha256'] == R['in']['sha256'], '--like was counted on another file'; changed = set(int(t_) for t_ in a.changed.split(',') if t_.strip()); lk = {m['point']: np.array(m['movedPlaceAsTheFileHoldsItM'], np.float64).astype(np.float32) for m in Lk['theMovedPointsOfTheHeadDraw']}
    assert set(lk) == set(rows.tolist()), '--like names other points'; same = 0; differ = []
    for r_, n_ in zip(rows.tolist(), new):
        if n_.tobytes() == lk[r_].tobytes(): same += 1
        else: differ.append(r_)
    assert set(differ) <= changed, 'a point not named in --changed differs from --like: %s: nothing written' % sorted(set(differ) - changed)
    like = dict(file=os.path.basename(a.like), sha256=sha(a.like), pointsBitForBitAsItHoldsThem=same, pointsThatDiffer=sorted(differ), changedNamed=sorted(changed))
ln = np.linalg.norm(back, axis=1); git = lambda *x_: subprocess.run(['git', '-C', HERE, *x_], capture_output=True, text=True).stdout.strip()
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/hairline_a_records_moves_into_the_writers_shape.py', says=a.says,
           checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--porcelain', '-uno').splitlines() if l.strip()])),
           **{'in': dict(path=a.inp, sha256=sha(a.inp))}, moves=dict(file=os.path.basename(a.moves), sha256=sha(a.moves), tool=R.get('tool')), like=like,
           pointsMoved=int(len(rows)), aRoundedPlaceGivesTheMoveBackWithinMm=off, moveMm=dict(least=round(float(ln.min()), 3), greatest=round(float(ln.max()), 3), mean=round(float(ln.mean()), 3)),
           theMovedPointsOfTheHeadDraw=[dict(point=int(r_), movedPlaceAsTheFileHoldsItM=[float(v_) for v_ in n_], moveMm=[round(float(v_), 6) for v_ in b_]) for r_, n_, b_ in zip(rows.tolist(), new, back)])
json.dump(out, open(a.out, 'w'), indent=1)
print('points', len(rows), '; a rounded place gives the move back within mm', off, '; move mm', out['moveMm'], '; like', like)
