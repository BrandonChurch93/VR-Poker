#!/usr/bin/env python3
"""hairline_places_of_a_record_into_a_scratch_copy_of_the_rough.py: A WRITER FOR A SCRATCH COPY. Written and pushed BEFORE any ruling; with --out it
is run ONLY ON THE LEAD'S WORD (the ONE build). Without --out it writes NO head file: it reads and says what a write would change.
It takes a rough head file (--in) and a record of a forecast on float32 places (--places: its list theMovedPointsOfTheHeadDraw holds, for each moved
point of the head draw, the row and the place as a file holds it, in metres). It stops if --in is not the file the record was counted on (sha256).
It puts those places, and nothing else, into the POSITION rows of the head draw: no point added, no triangle added; normals, UV, paint, indices,
shapes, every other draw and the JSON part byte for byte. It stops, writing nothing, if the accessor's min or max would change, if the rows are not
plain float32 x y z, or if a byte outside the named rows would differ. --out must be a new file under /dev/shm/ or /tmp/ (never a file of the repo).
The tool has no bar and says nothing of how a head looks.

    python3 -B hairline_places_of_a_record_into_a_scratch_copy_of_the_rough.py --in ROUGH.glb --places RECORD.json [--out /dev/shm/NEW.glb] [--record r.json]
"""
import argparse, hashlib, json, os, struct, subprocess
import numpy as np
ap = argparse.ArgumentParser(); ap.add_argument('--in', dest='inp', required=True); ap.add_argument('--places', required=True); ap.add_argument('--out'); ap.add_argument('--record'); ap.add_argument('--says', default=''); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); HERE = os.path.dirname(os.path.abspath(__file__))
R = json.load(open(a.places)); M = R['theMovedPointsOfTheHeadDraw']; assert sha(a.inp) == R['in']['sha256'], 'the --in file is not the file the record was counted on: nothing written'
f = open(a.inp, 'rb').read(); jl = struct.unpack('<I', f[12:16])[0]; g = json.loads(f[20:20 + jl]); b0 = 20 + jl + 8
hm = [m for m in g['meshes'] if m['name'] == 'head']; assert len(hm) == 1 and len(hm[0]['primitives']) == 1, 'not one head draw'; prim = hm[0]['primitives'][0]
A = g['accessors'][prim['attributes']['POSITION']]; bv = g['bufferViews'][A['bufferView']]; o = b0 + bv.get('byteOffset', 0) + A.get('byteOffset', 0); cnt = A['count']
assert A['componentType'] == 5126 and A['type'] == 'VEC3' and bv.get('byteStride', 0) in (0, 12) and 'sparse' not in A, 'POSITION rows are not plain float32 x y z: nothing written'
P32 = np.frombuffer(f, dtype='<f4', count=cnt * 3, offset=o).reshape(cnt, 3).copy(); new = P32.copy(); rows = np.array([m['point'] for m in M], np.int64); assert len(np.unique(rows)) == len(rows) and rows.min() >= 0 and rows.max() < cnt, 'a row is named twice or lies outside the draw'
new[rows] = np.array([m['movedPlaceAsTheFileHoldsItM'] for m in M], np.float64).astype(np.float32)
mm = (new[rows].astype(np.float64) - P32[rows].astype(np.float64)) * 1000.0; rec_mm = np.array([m['moveMm'] for m in M], np.float64); off = float(np.abs(mm - rec_mm).max()); assert off < 1e-4, 'the moves differ from the record by %s mm: nothing written' % off
assert np.allclose(new.min(axis=0), A['min'], atol=1e-9) and np.allclose(new.max(axis=0), A['max'], atol=1e-9), 'the accessor min or max would change: nothing written'
out = bytearray(f); out[o:o + cnt * 12] = new.astype('<f4').tobytes(); out = bytes(out); assert len(out) == len(f)
dw = np.where(np.frombuffer(out, 'u1') != np.frombuffer(f, 'u1'))[0]; rowsFromBytes = np.unique((dw - o) // 12) if len(dw) else np.array([], np.int64)
assert len(dw) == 0 or (dw.min() >= o and dw.max() < o + cnt * 12), 'a byte outside the POSITION rows would differ: nothing written'
assert set(rowsFromBytes.tolist()) <= set(rows.tolist()), 'a row not named in the record would differ: nothing written'
ln = np.linalg.norm(mm, axis=1)
rec = dict(tool='pipeline/heads/donnie/tripo/second_builder/hairline_places_of_a_record_into_a_scratch_copy_of_the_rough.py', says=a.says, places=dict(file=os.path.basename(a.places), sha256=sha(a.places), tool=R.get('tool')),
           **{'in': dict(path=a.inp, sha256=sha(a.inp), bytes=len(f))}, rowsNamedInTheRecord=int(len(rows)), rowsWhoseBytesWouldDiffer=int(len(rowsFromBytes)), bytesThatWouldDiffer=int(len(dw)), movesDifferFromTheRecordByAtMostMm=off,
           moveMm=dict(least=round(float(ln.min()), 3), greatest=round(float(ln.max()), 3), mean=round(float(ln.mean()), 3)), accessorMinMaxSame=True, wrote=None)
print('rows named', len(rows), '; rows whose bytes would differ', len(rowsFromBytes), '; bytes that would differ', len(dw), '; moves differ from the record by at most mm', off, '; move mm', rec['moveMm'], '; the accessor min and max stay')
if a.out:
    op = os.path.realpath(a.out); assert (op.startswith('/dev/shm/') or op.startswith('/tmp/')) and not os.path.exists(op), '--out must be a new file under /dev/shm/ or /tmp/: nothing written'
    open(op, 'wb').write(out); n = open(op, 'rb').read(); same = dict(theJsonPart=n[:b0] == f[:b0], everyByteOutsideTheHeadsPositionRows=bool(n[:o] == f[:o] and n[o + cnt * 12:] == f[o + cnt * 12:]), bytesTheSameCount=len(n) == len(f))
    rec['wrote'] = dict(path=op, sha256=sha(op), bytes=len(n), byteSame=same); print('WROTE', op, sha(op)[:8], 'bytes', len(n), same)
else: print('no --out: NO file written; in', sha(a.inp)[:8])
if a.record:
    git = lambda *x_: subprocess.run(['git', '-C', HERE, *x_], capture_output=True, text=True).stdout.strip()
    rec['checkout'] = dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--porcelain', '-uno').splitlines() if l.strip()])); json.dump(rec, open(a.record, 'w'), indent=1)
