#!/usr/bin/env python3
"""Second builder, B5926 (2). Prints, from reports already written by lid_edge.py, lid_edge_lamp_left_out.py and
lid_page_rows.py, the held look's cells for each eye over its whole width, as the held row reads them (ball px; lower edge's greatest step, upper edge's greatest step with its column, crossed px) by each of
the two readers, and the blink's ball px showing. It reads reports only; it measures no picture. Args: NAME=EDGE.json,LAMP.json,PAGEROWS.json:TIER
(a missing file is given as -). With --out writes valid JSON."""
import argparse, json, os
ap = argparse.ArgumentParser(); ap.add_argument('rows', nargs='+'); ap.add_argument('--out'); a = ap.parse_args()
def eyes(path):
    if path == '-' or not os.path.exists(path): return None
    d = json.load(open(path)); out = []
    for e in d.get('eyesFromThePicturesLeft', []):
        out.append([e['ballPx'], e['lowerEdge']['greatestStepPx'], e['upperEdge']['greatestStepPx'], e['upperEdge'].get('atColumn'), e['crossed']['px']])
    return {'eyes': out, 'lampPxLeftOut': d.get('lampsHighlightPxLeftOutOfTheEdgeFind')}
res = {}
for r in a.rows:
    name, rest = r.split('=', 1); files, tier = rest.rsplit(':', 1); edge, lamp, pr = files.split(',')
    blink = None
    if pr != '-' and os.path.exists(pr):
        b = json.load(open(pr)).get('tiers', {}).get(tier, {}).get('blink')
        if b: blink = [e['ballPxShowing'] for e in b['eyesFromThePicturesLeft']]
    res[name] = {'tier': tier, 'heldByLidEdge': eyes(edge), 'heldWithTheLampsPxLeftOut': eyes(lamp), 'blinkBallPxShowing': blink}
    print(f"{name:22s} {tier:5s} held, lid_edge: {res[name]['heldByLidEdge']['eyes'] if res[name]['heldByLidEdge'] else None}")
    print(f"{'':22s} {'':5s} held, lamp left out: {res[name]['heldWithTheLampsPxLeftOut']}")
    print(f"{'':22s} {'':5s} blink, ball px showing: {blink}")
if a.out: json.dump(res, open(a.out, 'w'), indent=1)
