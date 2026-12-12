#!/usr/bin/env python3
"""by_viseme_from_a_record_of_named_shapes_alone_at_every_weight.py (second builder; Dec 11, after the SX read): read only; it lays nothing.

    python3 -B by_viseme_from_a_record_of_named_shapes_alone_at_every_weight.py --record R.json[.gz] --out O.json

It reads a record written by my named_shapes_alone_at_every_weight_donnies_line_files_hold_for_them_off_by_point_on_two_files.py
(e2b2a050f) and sums that record's own sets (each times the frames that hold it); it reads no head and no line file. A set is SMILE ON
when mouthSmileLeft, mouthSmileRight, cheekSquintLeft or cheekSquintRight holds a byte over 0. A VISEME is a shape of the record whose
name begins viseme_. It says, for the four cells (smile on or off; a viseme on or none): the sets, the frames, and the sums of further
off on B and of the trial's own, over all the box's skin points and over the points of full triangles. For each viseme: the same over
the sets where it is on (a set with two visemes is counted under both), and over the sets where it is the ONLY viseme on, split by
smile on and off. It says how many visemes a set holds (none, one, two, three or more). It judges nothing and calls nothing MET."""
import argparse, gzip, json
ap = argparse.ArgumentParser(); ap.add_argument('--record', required=True); ap.add_argument('--out', required=True); g = ap.parse_args()
r = json.load(gzip.open(g.record) if g.record.endswith('.gz') else open(g.record))
SH = r['shapesLaidAlone']; VIS = [s for s in SH if s.startswith('viseme_')]; SMILE = [s for s in ('mouthSmileLeft', 'mouthSmileRight', 'cheekSquintLeft', 'cheekSquintRight') if s in SH]
def zero(): return dict(sets=0, frames=0, furtherOffOnBAllPoints=0, theTrialsOwnAllPoints=0, furtherOffOnBFullTriangles=0, theTrialsOwnFullTriangles=0)
def add(c, s):
    n = s['framesThatHoldIt']; c['sets'] += 1; c['frames'] += n
    c['furtherOffOnBAllPoints'] += n * s['allSkinPointsOfTheBox']['furtherOffOnB']; c['theTrialsOwnAllPoints'] += n * s['allSkinPointsOfTheBox']['theTrialsOwn']
    c['furtherOffOnBFullTriangles'] += n * s['pointsOfFullTriangles']['furtherOffOnB']; c['theTrialsOwnFullTriangles'] += n * s['pointsOfFullTriangles']['theTrialsOwn']
cells = {k: zero() for k in ('smileOnAVisemeOn', 'smileOnNoViseme', 'smileOffAVisemeOn', 'smileOffNoViseme')}
count = {k: zero() for k in ('noViseme', 'oneViseme', 'twoVisemes', 'threeOrMore')}
byv = {v: dict(whereItIsOn=zero(), whereItIsTheOnlyVisemeSmileOn=zero(), whereItIsTheOnlyVisemeSmileOff=zero()) for v in VIS}
allsets = zero()
for s in r['sets']:
    b = s['bytes']; on = [v for v in VIS if b[v] > 0]; sm = any(b[k] > 0 for k in SMILE)
    add(allsets, s); add(cells[('smileOn' if sm else 'smileOff') + ('AVisemeOn' if on else 'NoViseme')], s)
    add(count[('noViseme', 'oneViseme', 'twoVisemes', 'threeOrMore')[min(len(on), 3)]], s)
    for v in on: add(byv[v]['whereItIsOn'], s)
    if len(on) == 1: add(byv[on[0]]['whereItIsTheOnlyVisemeSmileOn' if sm else 'whereItIsTheOnlyVisemeSmileOff'], s)
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/by_viseme_from_a_record_of_named_shapes_alone_at_every_weight.py', record=g.record, a=r['a'], b=r['b'],
           shapesOfTheRecord=SH, visemes=VIS, smileShapes=SMILE, allSets=allsets, theFourCells=cells, bySetsNumberOfVisemes=count, byViseme=byv)
json.dump(out, open(g.out, 'w'), indent=1); print('sets', allsets['sets'], 'frames', allsets['frames'])
