#!/usr/bin/env python3
"""Row BL's largest break, told with the px each row holds (Donnie, bl4): a reading of two readers' proofs; nothing is made.

  python3 -B breaks_by_row_px.py --way way.json --parts parts.json --json out.json [--minPx 8,12,20] [--bar 15.7]

--way: px_flow_way.py's proof (per row its px under the box and the way as drawn, a plane fitted to the count over the row's own px; per edge the break of that
way). --parts: edge_break_parts.py's proof on the same way (per edge the fold between the two rows' faces and the break laid flat).
WHY: on rows of a few px the plane is fitted to a few px and the break across an edge is loose; the landed file's rows under the box hold 60 px and more, a split
kind's rows 6 to 30. TOLD: the rows under the box and the px they hold (least, median, most); over ALL edges, and over the edges whose two rows BOTH hold at
least each --minPx: the edges, the largest break and its edge, how many stand at --bar or over, how many at 10 or over; the six largest breaks of all, each with
its rows' px, its fold and its break laid flat; the folds (mean, median, most, how many over 20 and over 45). THE BAR (15.7) is read on ALL edges; the other lines
are beside it, not in its place.
ADDED (--minSpan 3): a row whose px under the box lie on fewer than 3 lines or 3 columns (a row the box's rim cuts to one line of px) has no slope across those
lines, and the plane fitted to it gives a way of 90 or 0 degrees whatever the count is; the largest break is also told over the edges whose two rows both span
at least --minSpan px each way.
"""
import sys, json, argparse
import numpy as np

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--way', required=True); ap.add_argument('--parts', required=True); ap.add_argument('--json', required=True); ap.add_argument('--minPx', default='8,12,20'); ap.add_argument('--bar', type=float, default=15.7); ap.add_argument('--minSpan', type=int, default=3); a = ap.parse_args()
    W = json.load(open(a.way)); Pt = json.load(open(a.parts)); R = {int(k): v for k, v in W['rows'].items()}; E = Pt['edges']
    if Pt.get('wayProofsHeadSha256') and Pt['wayProofsHeadSha256'] != W['headSha256']: print('STOP: the parts were read on another head than the way'); sys.exit(2)
    px = np.array([v['px'] for v in R.values()]); brk = lambda e: abs(e['breakOfTheDrawnWayInThePictureDeg']); fold = np.array([e['theFoldDeg_betweenTheTwoRowsFaces'] for e in E]); least = lambda e: min(R[r]['px'] for r in e['rows'])
    def told(mn):
        ee = [e for e in E if least(e) >= mn]
        if not ee: return {'edges': 0}
        top = max(ee, key=brk); return {'edges': len(ee), 'largestBreakDeg': brk(top), 'atEdge': top['edge'], 'atOrOverTheBar': int(sum(brk(e) >= a.bar for e in ee)), 'at10OrOver': int(sum(brk(e) >= 10 for e in ee)), 'underTheBar': bool(brk(top) < a.bar)}
    span = lambda r: min(R[r]['pxBox'][2] - R[r]['pxBox'][0], R[r]['pxBox'][3] - R[r]['pxBox'][1]); thin = [e for e in E if min(span(r) for r in e['rows']) < a.minSpan]; E3 = [e for e in E if min(span(r) for r in e['rows']) >= a.minSpan]
    def told3():
        if not E3: return {'edges': 0}
        top = max(E3, key=brk); return {'edges': len(E3), 'edgesLeftOut': len(thin), 'largestBreakDeg': brk(top), 'atEdge': top['edge'], 'atOrOverTheBar': int(sum(brk(e) >= a.bar for e in E3)), 'at10OrOver': int(sum(brk(e) >= 10 for e in E3)), 'underTheBar': bool(brk(top) < a.bar)}
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/breaks_by_row_px.py', 'way': a.way.split('/')[-1], 'parts': a.parts.split('/')[-1], 'head': W['head'].split('/')[-1], 'headSha256': W['headSha256'], 'still': W['still'], 'box': W['box'], 'barDeg': a.bar,
           'rowsUnderTheBox': len(px), 'pxARow_leastMedianMost': [int(px.min()), float(np.median(px)), int(px.max())], 'allEdges_theBarIsReadHere': told(0), 'edgesWhoseTwoRowsBothSpanAtLeastThisManyPxEachWay': {'minSpan': a.minSpan, **told3()}, 'edgesWhoseTwoRowsBothHoldAtLeast': {m: told(int(m)) for m in a.minPx.split(',')},
           'theSixLargestBreaks': [{'edge': e['edge'], 'breakDeg': brk(e), 'rowsPx': [R[r]['px'] for r in e['rows']], 'foldDeg': e['theFoldDeg_betweenTheTwoRowsFaces'], 'laidFlatAsDrawnDeg': e['laidFlat_breakDeg']['ofTheSlopeAsDrawnAtTheMiddles'], 'lengthMm': e['lengthMm']} for e in sorted(E, key=brk, reverse=True)[:6]],
           'folds': {'mean': round(float(fold.mean()), 1), 'median': round(float(np.median(fold)), 1), 'most': round(float(fold.max()), 1), 'over20': int((fold > 20).sum()), 'over45': int((fold > 45).sum()), 'of': len(fold)}}
    json.dump(out, open(a.json, 'w'), indent=1)
    print('%s (sha256 %s): %d rows, px a row %s; ALL %s' % (out['head'], out['headSha256'][:8], len(px), out['pxARow_leastMedianMost'], out['allEdges_theBarIsReadHere']))
    print('  rows that span %d px or more each way: %s' % (a.minSpan, told3()))
    for m, v in out['edgesWhoseTwoRowsBothHoldAtLeast'].items(): print('  rows of %s px or more: %s' % (m, v))
    for e in out['theSixLargestBreaks']: print('  ', e)
    print('  folds', out['folds'])

if __name__ == '__main__': main()
