#!/usr/bin/env python3
"""box_px_what_rows.py: a reader. From box_px_what.py's json(s) it says the numbers the suite's rows take from them, by the suite's own
arithmetic (shapes.test.mjs): skin drawn inside the opening (B2686 (3)); the row of B2488 (3) (px by a pair's row, by a row that lies
under the skin at rest, of the head's own lining outside the opening); the rows of B2512 (3) (px of Lum under 30 in the pieces beside
the opening; lit px joined to the opening from skin rows 10 mm or more under the skin at rest). It lays no bar.

    python3 box_px_what_rows.py NAME=what.json [NAME=what.json ...] [--out r.json]
"""
import json, os, sys
args = [x for x in sys.argv[1:] if '=' in x and not x.startswith('--')]; out = sys.argv[sys.argv.index('--out') + 1] if '--out' in sys.argv else None; rep = {}
for x in args:
    n, f = x.split('=', 1); r = json.load(open(f)); pc = r['pieces']
    opening = next((p for p in pc if p['pxByKind'].get("the head's own lining") or any(k.startswith('another draw') for k in p['pxByKind'])), None)
    beside = [p for p in pc if p is not opening and not all(k.startswith('another draw') for k in p['pxByKind'])]
    pair = r['kinds'].get("a pair's row", {}).get('px', 0); under = r['kinds'].get('a row that lies under the skin at rest', {}).get('px', 0)
    lining = sum(p['pxByKind'].get("the head's own lining", 0) for p in pc if p is not opening); d = r['skinRowsFromUnderTheSkinJoinedToTheOpeningByMmUnderItAtRest']; w = r['skinDrawnInsideTheOpening']
    rep[n] = dict(tool=r['tool'], headSha256=r['head']['sha256'], mix=r['mix'], box=r['box'], still=r['still'],
                  skinDrawnInsideTheOpening=dict(px=w['px'], groups=w['groups'], pxInSmallerGroupsNotCounted=w['pxInSmallerGroupsNotCounted']),
                  rowOfB2488_3=dict(pxByAPairsRow=pair, pxByARowUnderTheSkinAtRest=under, pxOfTheHeadsOwnLiningOutsideTheOpening=lining, sum=pair + under + lining),
                  rowsOfB2512_3=dict(pxOfLumUnder30InThePiecesBesideTheOpening=sum(p['lumUnderNearBlack'] for p in beside), litPxFromRows10MmOrMoreUnderTheSkinAtRest=d['10 to 20']['lit'] + d['20 to 1000']['lit']),
                  theOpening=r.get('theOpening'))
    e = rep[n]; print(n, e['headSha256'][:8], 'skin inside', e['skinDrawnInsideTheOpening']['px'], 'row A', e['rowOfB2488_3']['sum'], 'rows B', list(e['rowsOfB2512_3'].values()), 'opening px', (e['theOpening'] or {}).get('px'))
if out: json.dump(dict(tool='pipeline/heads/donnie/tripo/box_px_what_rows.py', readings=rep), open(out, 'w'), indent=1)
