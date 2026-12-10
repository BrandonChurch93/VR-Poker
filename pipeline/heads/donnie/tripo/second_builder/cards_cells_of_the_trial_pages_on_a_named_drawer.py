#!/usr/bin/env python3
"""Second builder, B5926 (2): prints, from the reports of job 1100 (lid_page_rows.py, lid_edge_lamp_left_out.py), the cards
look's cells of each trial page, one line a trial and tier: far eye and near eye as (ball px; columns, lower, upper, crossed)
two px inside the ends, the ball px away from the opening, and the lamp's highlight px the lamp reader leaves out.
Reads reports only; draws nothing. Writes valid JSON with --out."""
import argparse, json, glob, os
ap = argparse.ArgumentParser(); ap.add_argument('--reports', required=True); ap.add_argument('--out'); ap.add_argument('--drawer', default='ss')
a = ap.parse_args(); rows = {}
for f in sorted(glob.glob(os.path.join(a.reports, f'*.pagerows.{a.drawer}.json'))):
    name = os.path.basename(f)[:-len(f'.pagerows.{a.drawer}.json')]
    d = json.load(open(f))
    for tier, v in d.get('tiers', {}).items():
        c = v['cards']; eyes = []
        for e in c['eyesFromThePicturesLeft']:
            tp = e['twoPxInsideTheEnds']
            eyes.append([e['ballPx'], tp['columnsRead'], tp['lowerEdgeFromTheLineThroughItsTwoNeighbours']['greatestPx'],
                         tp['upperEdgeFromTheLineThroughItsTwoNeighbours']['greatestPx'], tp['crossedPx']])
        lamp = None
        lf = os.path.join(a.reports, f'{name}.cards.{tier}.{a.drawer}.lamp_left_out.json')
        if os.path.exists(lf):
            lamp = json.load(open(lf)).get('lampsHighlightPxLeftOutOfTheEdgeFind')
        rows[f'{name}.{tier}'] = {'eyesFromThePicturesLeft': eyes, 'ballPxAwayFromTheOpening': c['ballSeenAwayFromTheOpening']['px'], 'lampsPxLeftOut': lamp}
        print(f'{name:28s} {tier:5s} far {eyes[0]} near {eyes[1] if len(eyes) > 1 else None} away {c["ballSeenAwayFromTheOpening"]["px"]} lamp px {lamp}')
if a.out:
    json.dump(rows, open(a.out, 'w'), indent=1)
