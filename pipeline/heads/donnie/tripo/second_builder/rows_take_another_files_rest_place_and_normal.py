#!/usr/bin/env python3
"""rows_take_another_files_rest_place_and_normal.py (second builder, B4789 (3)): a TRIAL tool. In a copy of a head file BASE, named
point rows of the mesh "head" take the rest place (POSITION) and the rest normal (NORMAL) that the same rows hold in another head
file FROM. Used to open the slit's end again as it stood before a trial: FROM is the standing file, BASE the trial's.

    python3 -B second_builder/rows_take_another_files_rest_place_and_normal.py --base BASE.glb --from FROM.glb --rows 436,378,..
        [--twins] --out OUT.glb --report r.json

--twins: every row that stands at the same rest place in FROM as a named row is taken too. Nothing else is written: no paint
coordinate, no shape, no texel, no triangle, no other mesh; the file's length does not change. The tool stops if the two files'
head meshes differ in their count of points or in their triangles' rows. It never writes BASE or FROM. numpy; glbio.py.
"""
import argparse, hashlib, json, os, subprocess, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--base', required=True); ap.add_argument('--from', dest='frm', required=True); ap.add_argument('--rows', required=True); ap.add_argument('--twins', action='store_true'); ap.add_argument('--out', required=True); ap.add_argument('--report', required=True); a = ap.parse_args()
assert os.path.abspath(a.out) not in (os.path.abspath(a.base), os.path.abspath(a.frm)), 'OUT is BASE or FROM'
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
def head(path):
    J, B = glbio.load(path); n = [n for n in J['nodes'] if n.get('name') == 'head'][0]; p = J['meshes'][n['mesh']]['primitives'][0]; return J, B, p
J, B, p = head(a.base); J2, B2, p2 = head(a.frm)
P, N = glbio.acc(J, B, p['attributes']['POSITION']), glbio.acc(J, B, p['attributes']['NORMAL']); P2, N2 = glbio.acc(J2, B2, p2['attributes']['POSITION']), glbio.acc(J2, B2, p2['attributes']['NORMAL'])
assert P.shape == P2.shape, 'the counts of points differ'; assert np.array_equal(glbio.acc(J, B, p['indices']), glbio.acc(J2, B2, p2['indices'])), "the triangles' rows differ"
named = [int(r) for r in a.rows.split(',')]; rows = sorted(set(named) | ({int(i) for r in named for i in np.where(np.abs(P2 - P2[r]).max(1) == 0)[0]} if a.twins else set()))
turn = lambda u, v: float(np.degrees(np.arccos(np.clip(np.dot(u, v) / (np.linalg.norm(u) * np.linalg.norm(v)), -1, 1))))
per = [dict(row=r, named=r in named, restPlaceMmBefore=[round(float(v) * 1000, 2) for v in P[r]], restPlaceMmAfter=[round(float(v) * 1000, 2) for v in P2[r]], movedMm=round(float(np.linalg.norm(P2[r] - P[r])) * 1000, 3), normalTurnedDeg=round(turn(N[r], N2[r]), 1)) for r in rows]
n0 = len(open(a.base, 'rb').read()); P[rows] = P2[rows]; N[rows] = N2[rows]; glbio.put(J, B, p['attributes']['POSITION'], P); glbio.put(J, B, p['attributes']['NORMAL'], N); glbio.save(a.out, J, B)
Jo, Bo, po = head(a.out); Po, No = glbio.acc(Jo, Bo, po['attributes']['POSITION']), glbio.acc(Jo, Bo, po['attributes']['NORMAL'])
left = int((np.abs(Po - P2).max(1) > 0).sum()); leftN = int((np.abs(No - N2).max(1) > 0).sum())
here = os.path.dirname(os.path.abspath(__file__)); git = lambda *c: subprocess.run(['git', '-C', here, *c], capture_output=True, text=True).stdout.strip()
rep = dict(tool='pipeline/heads/donnie/tripo/second_builder/rows_take_another_files_rest_place_and_normal.py', toolSha256=sha(os.path.abspath(__file__)), how=__doc__.split('\n\n', 2)[2].strip(), landed=False,
           base=dict(file=os.path.basename(a.base), sha256=sha(a.base), bytes=n0), **{'from': dict(file=os.path.basename(a.frm), sha256=sha(a.frm))}, out=dict(file=os.path.basename(a.out), sha256=sha(a.out), bytes=os.path.getsize(a.out)),
           rowsNamed=named, twins=a.twins, rowsWritten=len(rows), rowsWhoseRestPlaceMoved=sum(1 for r in per if r['movedMm'] > 0), rowsWhoseNormalTurned=sum(1 for r in per if r['normalTurnedDeg'] > 0), largestMoveMm=max(r['movedMm'] for r in per),
           rowsOfOutWhoseRestPlaceStillDiffersFromFROM=left, rowsOfOutWhoseNormalStillDiffersFromFROM=leftN, rows=per, checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--short').split('\n') if l.strip()])))
json.dump(rep, open(a.report, 'w'), indent=1, allow_nan=False)
print('rows written', len(rows), 'moved', rep['rowsWhoseRestPlaceMoved'], 'turned', rep['rowsWhoseNormalTurned'], 'largest move mm', rep['largestMoveMm'], '| still differing from FROM: places', left, 'normals', leftN, '| out', rep['out']['sha256'][:8], rep['out']['bytes'], 'B; base', n0, 'B')
