#!/usr/bin/env python3
"""moves_carried.py: the moves of named shapes of the head's draw, TAKEN from a trial file as they differ from a base file and written
down, or LAID from that writing into a base file. It is how a road of trial passes under /tmp is carried into a head file by a script
that needs only files of this folder (B2773 (1): "the head file by its script").

    python3 moves_carried.py take --base BASE.glb --trial TRIAL.glb --shapes jawOpen,viseme_aa --out moves.json
    python3 moves_carried.py lay  --base BASE.glb --moves moves.json --out /tmp/OUT.glb [--report r.json]

take: asserts that the two files' head draws hold the same points at rest, rows, normals and shape names and that no shape but the named
ones differs; writes, per named shape, the points whose move differs and their moves in the trial (float32, as hex of the 12 bytes, so
they are laid back bit for bit), with both files' sha256. lay: asserts the base is the one named in the writing, sets those moves,
writes the file, reads it again and says what differs. It moves no point at rest, no row, no normal and no other draw.
"""
import argparse, hashlib, json, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.path.insert(0, os.path.dirname(HERE))
import glbedit
ap = argparse.ArgumentParser(); ap.add_argument('mode', choices=['take', 'lay']); ap.add_argument('--base', required=True); ap.add_argument('--trial'); ap.add_argument('--shapes'); ap.add_argument('--moves'); ap.add_argument('--out', required=True); ap.add_argument('--report'); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); assert '/references/' not in os.path.abspath(a.base)
J, B = glbedit.load(a.base); m = glbedit.read(J, B, 'head'); names = list(m['names']); S0 = np.asarray(m['S']); assert np.array_equal(S0.astype(np.float32).astype(S0.dtype), S0), 'the moves are not float32 in the file'
if a.mode == 'take':
    Jt, Bt = glbedit.load(a.trial); t = glbedit.read(Jt, Bt, 'head'); St = np.asarray(t['S']); want = a.shapes.split(',')
    assert list(t['names']) == names and np.array_equal(np.asarray(t['P']), np.asarray(m['P'])) and np.array_equal(np.asarray(t['T']), np.asarray(m['T'])) and np.array_equal(np.asarray(t['N']), np.asarray(m['N'])), 'the two head draws differ in more than moves'
    assert all(np.array_equal(St[i], S0[i]) for i, n in enumerate(names) if n not in want), 'a shape that is not named differs'
    doc = dict(tool='pipeline/heads/donnie/tripo/moves_carried.py', base=dict(sha256=sha(a.base), bytes=os.path.getsize(a.base)), trial=dict(sha256=sha(a.trial), bytes=os.path.getsize(a.trial)), draw='head', shapes={})
    for n in want:
        i = names.index(n); ix = np.nonzero((St[i] != S0[i]).any(axis=1))[0]
        doc['shapes'][n] = dict(points=[int(p) for p in ix], mostMm=round(float(np.linalg.norm(St[i][ix].astype(np.float64) - S0[i][ix], axis=1).max() * 1000), 3) if len(ix) else 0.0, movesFloat32Hex=[St[i][p].astype('<f4').tobytes().hex() for p in ix])
    json.dump(doc, open(a.out, 'w')); print({n: (len(v['points']), v['mostMm']) for n, v in doc['shapes'].items()}, doc['base']['sha256'][:8], doc['trial']['sha256'][:8])
else:
    assert os.path.abspath(a.out).startswith('/tmp/'), 'the file is written under /tmp and copied from there'
    doc = json.load(open(a.moves)); assert doc['base']['sha256'] == sha(a.base), 'the base is not the one the moves were taken against'; S = S0.copy()
    for n, v in doc['shapes'].items():
        i = names.index(n)
        for p, h in zip(v['points'], v['movesFloat32Hex']): S[i][p] = np.frombuffer(bytes.fromhex(h), '<f4')
    m2 = dict(m); m2['S'] = S; J2, B2 = glbedit.replace(J, B, 'head', m2); glbedit.save(a.out, J2, B2)
    J3, B3 = glbedit.load(a.out); m3 = glbedit.read(J3, B3, 'head'); S3 = np.asarray(m3['S']); other = [i for i, n in enumerate(names) if n not in doc['shapes']]
    rep = dict(tool='pipeline/heads/donnie/tripo/moves_carried.py', read=dict(file=os.path.basename(a.base), sha256=sha(a.base), bytes=os.path.getsize(a.base)), moves=dict(file=os.path.basename(a.moves), sha256=sha(a.moves)), theTrialTheMovesWereTakenFrom=doc['trial'],
               shapes={n: dict(points=len(v['points']), mostMm=v['mostMm']) for n, v in doc['shapes'].items()}, wrote=dict(file=os.path.basename(a.out), sha256=sha(a.out), bytes=os.path.getsize(a.out)), sameBytesAsTheTrial=sha(a.out) == doc['trial']['sha256'],
               theMovesReadBackAreTheMovesLaid=bool(np.array_equal(S3, S)), mostAnyOtherShapeChanged=float(np.abs(S3[other].astype(np.float64) - S0[other]).max()), pointsAtRestMovedMost=float(np.abs(np.asarray(m3['P'], np.float64) - np.asarray(m['P'], np.float64)).max()),
               trianglesSame=bool(np.array_equal(np.asarray(m3['T']), np.asarray(m['T']))), normalsSame=bool(np.array_equal(np.asarray(m3['N']), np.asarray(m['N']))), everyOtherDrawsBytesSame='not read here: glb_rows_diff.py reads it')
    if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
    print(json.dumps(rep)[:900])
