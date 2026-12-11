#!/usr/bin/env python3
"""corner_pit_rows_px_by_kind_from_the_record.py: a READER of one record (after B6437 (1)). No draw; it changes and judges nothing.

    python3 -B second_builder/corner_pit_rows_px_by_kind_from_the_record.py [--out r.json]

second_builder/corner_pit_at_the_carried_hold_fitted.json is what the 8 rows "Donnie's mouth corners at the laugh's hold show no
dark px of the mouth's piece (B4220 (5))" read. For each tier, drawer and corner this prints the record's own words: the fitted
file read, the 60 px of the box by kind, the dark px by kind, the dark px of the mouth's piece (the row's bar is 0), for the
picture-right corner the px of the mouth's piece 5 and 4 (B4245's bar is 0), and the loop's widest opening in px.
THE RECORD IS OF FITTED FILES: a read on a fitted file calls nothing MET."""
import argparse, hashlib, json, os
HERE = os.path.dirname(os.path.abspath(__file__)); ap = argparse.ArgumentParser(); ap.add_argument('--out', default=''); a = ap.parse_args()
p = os.path.join(HERE, 'corner_pit_at_the_carried_hold_fitted.json'); d = json.load(open(p))
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/corner_pit_rows_px_by_kind_from_the_record.py', firstLine='THE RECORD IS OF FITTED FILES: a read on a fitted file calls nothing MET.',
           record=os.path.basename(p), recordSha256=hashlib.sha256(open(p, 'rb').read()).hexdigest(), darkIsLumUnder=d.get('darkIsLumUnder'), cells=[])
for tier in ('film', 'rough'):
    for dr in ('gl', 'ss'):
        s = (d.get('stills') or {}).get('%s_hold_%s' % (tier, dr))
        if not s: out['cells'].append(dict(tier=tier, drawer=dr, reading=None)); print(tier, dr, 'no reading'); continue
        for side in ('pictureRight', 'pictureLeft'):
            r = s['reading'][side]; pk = r.get('pxByKind') or {}
            c = dict(tier=tier, drawer=dr, side=side, fittedSha256=s['head']['sha256'], faceShapes=s['face']['shapes'], cornerPx=r.get('cornerPx'), pxOfTheBox=r.get('pxOfTheBox'), pxByKind=pk, darkPx=r.get('darkPx'),
                     darkPxByKind=r.get('darkPxByKind'), darkPxOfTheMouthsPiece=r.get('darkPxOfTheMouthsPiece'), pxOfTheMouthsPiece5And4=(pk.get("the mouth's piece 5", 0) + pk.get("the mouth's piece 4", 0)), loopsWidestOpeningPx=r.get('loopsWidestOpeningPx'))
            out['cells'].append(c)
            print(tier, s['head']['sha256'][:8], dr, side, 'box', json.dumps(pk), '| dark', c['darkPx'], json.dumps(c['darkPxByKind']), '| dark of the piece', c['darkPxOfTheMouthsPiece'], '| piece 5+4', c['pxOfTheMouthsPiece5And4'], '| loop', c['loopsWidestOpeningPx'])
if a.out: json.dump(out, open(a.out, 'w'), indent=1)
