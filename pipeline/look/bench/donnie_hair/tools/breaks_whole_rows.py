#!/usr/bin/env python3
"""Row BL (Donnie): the breaks of the drawn way at the edges under row BL's box, EACH ROW'S WAY FITTED ON ALL OF ITS PX, not only on those the box holds.
A reading; nothing is written but the json.

  python3 -B breaks_whole_rows.py --parts BL.parts.json --wideWay BLwide.way.json --wideParts BLwide.parts.json --json out.json [--bar 15.7]

WHY: px_flow_way.py fits each row's way to the row's px UNDER THE BOX. A row the box's rim cuts to one line of px has no slope across that line, and its fitted
way is 90 or 0 whatever the file says (bl4b's row 11613: 7 px on line 560, way 90.0 where the file's is 176.2). The same reading made on a GROWN box holds
those rows whole.
WHAT: the edges are those of --parts (the edges between two rows under row BL's box, as the bar's first reader has them); each edge's break is taken from
--wideParts (the same edge read on the grown box). TOLD: the edges, how many are found on the grown box, the largest break and where, how many stand at or over
--bar and at 10 or over, the six largest with both readings side by side, and how many of the rows are cut by the GROWN box's own rim (their px box touches it).
The bar's first reading (over the box's own px) is not replaced by this: both are told.
"""
import sys, json, argparse

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--parts', required=True); ap.add_argument('--wideWay', required=True); ap.add_argument('--wideParts', required=True); ap.add_argument('--json', required=True); ap.add_argument('--bar', type=float, default=15.7); a = ap.parse_args()
    pr = json.load(open(a.parts)); ww = json.load(open(a.wideWay)); wp = json.load(open(a.wideParts)); R = ww['rows']; wb = ww['box']
    brk = lambda e: e['breakOfTheDrawnWayInThePictureDeg']; wide = {tuple(e['edge']): e for e in wp['edges']}
    both = [(e, wide[tuple(e['edge'])]) for e in pr['edges'] if tuple(e['edge']) in wide]; lost = [e['edge'] for e in pr['edges'] if tuple(e['edge']) not in wide]
    cut = lambda r: R[str(r)]['pxBox'][0] <= wb[0] or R[str(r)]['pxBox'][1] <= wb[1] or R[str(r)]['pxBox'][2] >= wb[2] - 1 or R[str(r)]['pxBox'][3] >= wb[3] - 1
    rows = sorted({r for _, w in both for r in w['rows']}); top = sorted(both, key=lambda x: -brk(x[1]))
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/breaks_whole_rows.py', 'parts': a.parts, 'wideWay': a.wideWay, 'wideParts': a.wideParts, 'head': ww.get('head'), 'headSha256': ww.get('headSha256'), 'still': ww.get('still'),
           'grownBox': wb, 'barDeg': a.bar, 'edgesUnderRowBLsBox': len(pr['edges']), 'ofThemFoundOnTheGrownBox': len(both), 'notFound': lost,
           'rowsOfThoseEdges': len(rows), 'ofThemCutByTheGrownBoxsOwnRim': int(sum(cut(r) for r in rows)),
           'largestBreakDeg_rowsFittedWhole': brk(top[0][1]) if top else None, 'atEdge': top[0][1]['edge'] if top else None,
           'atOrOverTheBar': int(sum(brk(w) >= a.bar for _, w in both)), 'at10OrOver': int(sum(brk(w) >= 10 for _, w in both)), 'underTheBar': bool(top and brk(top[0][1]) < a.bar and not lost),
           'largestBreakDeg_byTheBoxsOwnPx_theFirstReading': max(brk(e) for e in pr['edges']),
           'theSixLargest': [{'edge': w['edge'], 'rows': w['rows'], 'rowsPxWhole': [R[str(r)]['px'] for r in w['rows']], 'breakDeg_rowsFittedWhole': brk(w), 'breakDeg_byTheBoxsOwnPx': brk(e), 'foldDeg': w['theFoldDeg_betweenTheTwoRowsFaces'], 'laidFlat': w['laidFlat_breakDeg'], 'lengthMm': w['lengthMm']} for e, w in top[:6]]}
    json.dump(out, open(a.json, 'w'), indent=1)
    print('%s (sha256 %s): %d edges under row BL\'s box, %d found on the grown box; rows fitted whole: largest %s at %s, %d at or over %.1f, %d at 10 or over; under the bar %s; by the box\'s own px %s; rows cut by the grown box\'s rim %d of %d' % (
        (out['head'] or '').split('/')[-1], (out['headSha256'] or '')[:8], out['edgesUnderRowBLsBox'], len(both), out['largestBreakDeg_rowsFittedWhole'], out['atEdge'], out['atOrOverTheBar'], a.bar, out['at10OrOver'], out['underTheBar'], out['largestBreakDeg_byTheBoxsOwnPx_theFirstReading'], out['ofThemCutByTheGrownBoxsOwnRim'], len(rows)))
    for x in out['theSixLargest']: print('  ', x)

if __name__ == '__main__': main()
