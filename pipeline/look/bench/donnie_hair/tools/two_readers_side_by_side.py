#!/usr/bin/env python3
"""The 15.7 bar's two readers side by side, edge by edge, and THE RULED READING (Donnie, B2528 (b)). A reading of proofs; nothing is made but the json.

  python3 -B two_readers_side_by_side.py --way box.way.json --parts box.parts.json --wideWay wide.way.json --wideParts wide.parts.json --json out.json
          [--minSpan 3] [--bar 15.7]

--way, --parts: px_flow_way.py's and edge_break_parts.py's proofs on THE BOX (each row's way fitted to its px under the box: the box's own px).
--wideWay, --wideParts: the same two readers on a GROWN box that holds the box's rows whole (rows fitted whole).
THE RULE (the lead, B2528 (b)): an edge where one of its two rows spans under --minSpan px either way inside the box cannot be read by the box's own px; such
an edge is read with its rows fitted whole on the grown box; every other edge by the box's own px. The bar stays 15.7.
THE CHECK he asks before the next draw: on the edges where BOTH readers apply (both rows span --minSpan px or more each way inside the box, the edge is found on
the grown box, and neither row is cut by the grown box's own rim) the two breaks side by side and the largest difference between them.
TOLD: the edges under the box; how many are thin (read whole by the rule), how many of the thin are not found on the grown box or have a row cut by its rim (NOT
READ, named); THE CHECK: edges where both apply, the difference (least, median, most, where), how many differ by 5 and by 10 degrees or more, how many stand on
different sides of the bar, the six largest differences; THE RULED READING: the largest break and where and by which reader, how many at or over the bar, under
the bar or not; beside it the largest by the box's own px over all edges and by rows fitted whole over all edges.
"""
import sys, json, argparse
import numpy as np

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--way', required=True); ap.add_argument('--parts', required=True); ap.add_argument('--wideWay', required=True); ap.add_argument('--wideParts', required=True)
    ap.add_argument('--json', required=True); ap.add_argument('--minSpan', type=int, default=3); ap.add_argument('--bar', type=float, default=15.7); a = ap.parse_args()
    W = json.load(open(a.way)); Pt = json.load(open(a.parts)); WW = json.load(open(a.wideWay)); WP = json.load(open(a.wideParts)); R = W['rows']; RW = WW['rows']; wb = WW['box']
    if W['headSha256'] != WW['headSha256']: print('STOP: the two ways were read on different heads'); sys.exit(2)
    for q, w in ((Pt, W), (WP, WW)):
        if q.get('wayProofsHeadSha256') and q['wayProofsHeadSha256'] != w['headSha256']: print('STOP: the parts were read on another head than the way'); sys.exit(2)
    brk = lambda e: abs(e['breakOfTheDrawnWayInThePictureDeg']); wide = {tuple(e['edge']): e for e in WP['edges']}
    span = lambda r: min(R[str(r)]['pxBox'][2] - R[str(r)]['pxBox'][0], R[str(r)]['pxBox'][3] - R[str(r)]['pxBox'][1])
    cut = lambda r: R_cut(RW[str(r)]['pxBox']); R_cut = lambda b: b[0] <= wb[0] or b[1] <= wb[1] or b[2] >= wb[2] - 1 or b[3] >= wb[3] - 1
    rows = []; unread = []
    for e in Pt['edges']:
        k = tuple(e['edge']); thin = min(span(r) for r in e['rows']) < a.minSpan; w = wide.get(k); whole = w is not None and not any(cut(r) for r in w['rows'])
        d = {'edge': e['edge'], 'rows': e['rows'], 'rowsSpanInTheBoxPx': [int(span(r)) for r in e['rows']], 'thin': bool(thin), 'byTheBoxsOwnPx': brk(e), 'rowsFittedWhole': brk(w) if w is not None else None,
             'wholeRowsNotCutByTheGrownBoxsRim': bool(whole), 'foldDeg': e['theFoldDeg_betweenTheTwoRowsFaces'], 'lengthMm': e['lengthMm']}
        if thin:
            if whole: d['ruled'] = d['rowsFittedWhole']; d['ruledBy'] = 'rows fitted whole'
            else: d['ruled'] = None; d['ruledBy'] = 'NOT READ'; unread.append(e['edge'])
        else: d['ruled'] = d['byTheBoxsOwnPx']; d['ruledBy'] = 'the box\'s own px'
        rows.append(d)
    both = [d for d in rows if not d['thin'] and d['wholeRowsNotCutByTheGrownBoxsRim']]; diff = np.array([abs(d['byTheBoxsOwnPx'] - d['rowsFittedWhole']) for d in both]) if both else np.zeros(0)
    for d, x in zip(both, diff): d['difference'] = round(float(x), 1)
    read = [d for d in rows if d['ruled'] is not None]; top = max(read, key=lambda d: d['ruled']) if read else None; whole_all = [d['rowsFittedWhole'] for d in rows if d['rowsFittedWhole'] is not None]
    check = {'edgesWhereBothReadersApply': len(both)}
    if len(both):
        i = int(diff.argmax()); check.update({'difference_leastMedianMost': [round(float(diff.min()), 1), round(float(np.median(diff)), 1), round(float(diff.max()), 1)], 'largestDifferenceAtEdge': both[i]['edge'],
            'there_byTheBoxsOwnPx': both[i]['byTheBoxsOwnPx'], 'there_rowsFittedWhole': both[i]['rowsFittedWhole'], 'differBy5OrMore': int((diff >= 5).sum()), 'differBy10OrMore': int((diff >= 10).sum()),
            'onDifferentSidesOfTheBar': [d['edge'] for d in both if (d['byTheBoxsOwnPx'] >= a.bar) != (d['rowsFittedWhole'] >= a.bar)],
            'theSixLargestDifferences': sorted(both, key=lambda d: -d['difference'])[:6]})
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/two_readers_side_by_side.py', 'way': a.way.split('/')[-1], 'parts': a.parts.split('/')[-1], 'wideWay': a.wideWay.split('/')[-1], 'wideParts': a.wideParts.split('/')[-1],
           'head': W['head'].split('/')[-1], 'headSha256': W['headSha256'], 'still': W['still'], 'box': W['box'], 'grownBox': wb, 'barDeg': a.bar, 'minSpan': a.minSpan, 'edgesUnderTheBox': len(rows),
           'thinEdges_readWholeByTheRule': int(sum(d['thin'] for d in rows)), 'thinEdgesNotRead': unread, 'theCheck': check,
           'theRuledReading': {'edgesRead': len(read), 'largestBreakDeg': top['ruled'] if top else None, 'atEdge': top['edge'] if top else None, 'readBy': top['ruledBy'] if top else None,
                               'atOrOverTheBar': int(sum(d['ruled'] >= a.bar for d in read)), 'at10OrOver': int(sum(d['ruled'] >= 10 for d in read)), 'underTheBar': bool(top and top['ruled'] < a.bar and not unread)},
           'beside': {'largestByTheBoxsOwnPx_allEdges': max(d['byTheBoxsOwnPx'] for d in rows) if rows else None, 'largestByRowsFittedWhole_allEdgesFound': max(whole_all) if whole_all else None}, 'edges': rows}
    json.dump(out, open(a.json, 'w'), indent=1)
    print('%s (sha256 %s) box %s: %d edges, %d thin (read whole), not read %s' % (out['head'], out['headSha256'][:8], out['box'], len(rows), out['thinEdges_readWholeByTheRule'], unread))
    print('  THE CHECK', {k: v for k, v in check.items() if k != 'theSixLargestDifferences'})
    for d in check.get('theSixLargestDifferences', []): print('    ', {k: d[k] for k in ('edge', 'byTheBoxsOwnPx', 'rowsFittedWhole', 'difference', 'rowsSpanInTheBoxPx', 'foldDeg', 'lengthMm')})
    print('  THE RULED READING', out['theRuledReading'], 'beside', out['beside'])

if __name__ == '__main__': main()
