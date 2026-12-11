#!/usr/bin/env python3
"""corner_pit_by_the_holds_jaw_from_three_records.py: a READER of three records (after B6437 (1), (2)). No draw; changes nothing.

    python3 -B second_builder/corner_pit_by_the_holds_jaw_from_three_records.py [--out r.json]

Three records of corner_pit.py's reading stand in the tree, each of the same 60 px beside each mouth corner at the laugh's hold,
26.3, from the seat, on fitted files:
  corner_pit_at_the_hold_fitted.json                       the hold before a jaw was laid in it
  second_builder/corner_pit_at_the_hold_with_a_jaw_fitted.json   the jaw lots (B4327 (4))
  second_builder/corner_pit_at_the_carried_hold_fitted.json      the hold the list carries now (what the 8 rows read)
For every still of each this prints the fitted file's sha256, the face's jawOpen and mouthUpperUp (0 when the face has none), and
for each corner the dark px drawn by the mouth's piece, the px of the box by kind and the loop's widest opening. It judges nothing.
THE RECORDS ARE OF FITTED FILES: a read on a fitted file calls nothing MET."""
import argparse, hashlib, json, os
HERE = os.path.dirname(os.path.abspath(__file__)); UP = os.path.dirname(HERE); ap = argparse.ArgumentParser(); ap.add_argument('--out', default=''); a = ap.parse_args()
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/corner_pit_by_the_holds_jaw_from_three_records.py', firstLine='THE RECORDS ARE OF FITTED FILES: a read on a fitted file calls nothing MET.', rows=[])
for p in (os.path.join(UP, 'corner_pit_at_the_hold_fitted.json'), os.path.join(HERE, 'corner_pit_at_the_hold_with_a_jaw_fitted.json'), os.path.join(HERE, 'corner_pit_at_the_carried_hold_fitted.json')):
    d = json.load(open(p)); rs = hashlib.sha256(open(p, 'rb').read()).hexdigest()
    for k, s in d['stills'].items():
        sh = s['face']['shapes']; row = dict(record=os.path.basename(p), recordSha256=rs, still=k, fittedSha256=s['head']['sha256'], drawer=s.get('drawerAsked'), jawOpen=sh.get('jawOpen', 0), mouthUpperUp=sh.get('mouthUpperUpLeft', 0),
                                           otherShapes={n: v for n, v in sh.items() if n not in ('jawOpen', 'mouthUpperUpLeft', 'mouthUpperUpRight')})
        for side in ('pictureRight', 'pictureLeft'):
            r = s['reading'][side]; row[side] = dict(darkPxOfTheMouthsPiece=r.get('darkPxOfTheMouthsPiece'), darkPx=r.get('darkPx'), pxByKind=r.get('pxByKind'), loopsWidestOpeningPx=r.get('loopsWidestOpeningPx'))
        out['rows'].append(row)
        print('%-44s %-18s %s %s jaw %.2f lift %.2f | right: piece dark %s, loop %s | left: piece dark %s, loop %s' % (row['record'][:44], k, row['fittedSha256'][:8], row['drawer'], row['jawOpen'], row['mouthUpperUp'],
              row['pictureRight']['darkPxOfTheMouthsPiece'], row['pictureRight']['loopsWidestOpeningPx'], row['pictureLeft']['darkPxOfTheMouthsPiece'], row['pictureLeft']['loopsWidestOpeningPx']))
others = {json.dumps(r['otherShapes'], sort_keys=True) for r in out['rows']}; out['theOtherShapesAreTheSameInEveryStill'] = len(others) == 1; print('the other shapes are the same in every still:', len(others) == 1)
if a.out: json.dump(out, open(a.out, 'w'), indent=1)
