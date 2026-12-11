#!/usr/bin/env python3
"""a_written_head_files_places_against_the_standing_as_a_record.py: A READ OF A WRITTEN HEAD FILE'S OWN BYTES against the standing file (B6022).
It takes the standing head file (--in) and a written one (--trial). It says: how many bytes differ in all; how many of them lie outside the
POSITION rows of the head draw; whether the JSON part is byte for byte the same; the rows of the head draw whose bytes differ, each with the place
the written file holds (float32, in metres) and its move from the standing place in mm (float32 read back, times 1000, less the standing's);
the written file's bytes, draws (primitives) and points (the sum of the POSITION counts of its draws), from its own JSON part.
With --against RECORD (a forecast's float32 record) it says how many of the record's rows the written file holds bit for bit, how many of the
record's rows stand at the standing place in the written file, and how many rows differ in the file that the record does not name.
Its --out is a record that the readers of a forecast's record read (in.sha256, theMovedPointsOfTheHeadDraw: point, place,
movedPlaceAsTheFileHoldsItM, moveMm), so that those readers read what the WRITTEN FILE holds and not a count's memory.
It names no bar and says nothing of how a head looks. No file is changed, none written but --out.

    python3 -B a_written_head_files_places_against_the_standing_as_a_record.py --in STANDING.glb --trial WRITTEN.glb [--against RECORD.json] [--says TEXT] [--out r.json]
"""
import argparse, hashlib, json, os, struct, subprocess
import numpy as np
ap = argparse.ArgumentParser(); ap.add_argument('--in', dest='inp', required=True); ap.add_argument('--trial', required=True); ap.add_argument('--against'); ap.add_argument('--says', default=''); ap.add_argument('--out'); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); HERE = os.path.dirname(os.path.abspath(__file__))
def load(p):
    f = open(p, 'rb').read(); jl = struct.unpack('<I', f[12:16])[0]; g = json.loads(f[20:20 + jl]); b0 = 20 + jl + 8; hit = []
    for n in g['nodes']:
        if 'mesh' not in n: continue
        m = g['meshes'][n['mesh']]
        if m['name'] == 'head':
            for q in m['primitives']: hit.append((n, q))
    assert len(hit) == 1, 'not one head draw'
    n, q = hit[0]; A = g['accessors'][q['attributes']['POSITION']]; assert A['componentType'] == 5126 and A['type'] == 'VEC3' and 'sparse' not in A, 'the rows are not plain float32 x y z'
    bv = g['bufferViews'][A['bufferView']]; assert bv.get('byteStride', 0) in (0, 12), 'the rows are not plain float32 x y z'
    o = b0 + bv.get('byteOffset', 0) + A.get('byteOffset', 0); c = A['count']; P = np.frombuffer(f, dtype='<f4', count=c * 3, offset=o).reshape(c, 3)
    draws = sum(len(m['primitives']) for m in g['meshes']); points = sum(g['accessors'][q_['attributes']['POSITION']]['count'] for m in g['meshes'] for q_ in m['primitives'])
    return f, b0, o, c, P, np.array(n.get('translation', [0, 0, 0]), float) * 1000.0, draws, points
f0, b00, o0, c0, P0, off0, d0, p0 = load(a.inp); f1, b01, o1, c1, P1, off1, d1, p1 = load(a.trial)
assert len(f0) == len(f1) and o0 == o1 and c0 == c1, 'the two files are not laid out alike'
u0 = np.frombuffer(f0, dtype='u1'); u1 = np.frombuffer(f1, dtype='u1'); d = np.where(u0 != u1)[0]; inside = (d >= o0) & (d < o0 + c0 * 12)
rows = np.unique((d[inside] - o0) // 12); head = P0.astype(np.float64) * 1000.0 + off0; mv = P1.astype(np.float64) * 1000.0 + off1 - head; ml = np.linalg.norm(mv, axis=1)
_, place = np.unique(np.round(head * 1000).astype(np.int64), axis=0, return_inverse=True); place = place.ravel()
POINTS = [dict(point=int(r_), place=int(place[r_]), movedPlaceAsTheFileHoldsItM=[float(x_) for x_ in P1[r_]], moveMm=[float(x_) for x_ in mv[r_]]) for r_ in rows]
SAYS = dict(bytesOfTheStanding=len(f0), bytesOfTheWritten=len(f1), bytesThatDiffer=int(len(d)), bytesThatDifferOutsideThePositionRowsOfTheHeadDraw=int((~inside).sum()), theJsonPartIsByteForByteTheSame=bool(f0[:b00] == f1[:b01]),
            rowsOfTheHeadDrawWhoseBytesDiffer=int(len(rows)), rowsOfTheHeadDraw=int(c0), greatestMoveMmUnrounded=float(ml.max()), meanMoveMmOfTheRowsThatDiffer=round(float(ml[rows].mean()), 3) if len(rows) else None,
            headNodeTranslationMm=[float(x_) for x_ in off1], drawsOfTheWritten=int(d1), pointsOfTheWritten=int(p1), drawsOfTheStanding=int(d0), pointsOfTheStanding=int(p0))
AG = None
if a.against:
    R = json.load(open(a.against)); named = {m_['point']: m_ for m_ in R['theMovedPointsOfTheHeadDraw']}; rs = set(int(r_) for r_ in rows)
    bit = sum(1 for p_, m_ in named.items() if np.array_equal(np.array(m_['movedPlaceAsTheFileHoldsItM'], np.float64).astype(np.float32), P1[p_]))
    AG = dict(file=os.path.basename(a.against), sha256=sha(a.against), theRecordsIn=R['in']['sha256'], theRecordsInIsTheStanding=bool(R['in']['sha256'] == sha(a.inp)), rowsNamedInTheRecord=len(named), ofThemHeldBitForBitInTheWrittenFile=int(bit),
              ofThemAtTheStandingPlaceInTheWrittenFile=sorted(int(p_) for p_ in named if p_ not in rs), rowsThatDifferInTheFileAndAreNotNamedInTheRecord=sorted(int(r_) for r_ in rs if r_ not in named))
for k, v in SAYS.items(): print(k, v, flush=True)
print('rows', [int(r_) for r_ in rows], flush=True); print('against', AG, flush=True)
if a.out:
    git = lambda *x_: subprocess.run(['git', '-C', HERE, *x_], capture_output=True, text=True).stdout.strip()
    json.dump(dict(tool='pipeline/heads/donnie/tripo/second_builder/a_written_head_files_places_against_the_standing_as_a_record.py', says=a.says,
                   checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--porcelain', '-uno').splitlines() if l.strip()])),
                   **{'in': dict(path=a.inp, sha256=sha(a.inp))}, trial=dict(path=a.trial, sha256=sha(a.trial)), theTwoFiles=SAYS, against=AG, theMovedPointsOfTheHeadDraw=POINTS), open(a.out, 'w'), indent=1)
