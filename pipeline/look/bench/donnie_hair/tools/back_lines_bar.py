#!/usr/bin/env python3
"""Row BL on its bars (Donnie, B2501 (4)): the lines at the back of the head. A reading of two readers' proofs; nothing is made.

  python3 -B back_lines_bar.py --bend BL.rest.json --ways name=way.json,... --json out.json [--barBLn 5.64] [--barBLc 18.25] [--barBreak 15.7]

--bend: a proof of back_lines_bend.py (his file and the kinds on their stills of one frame, one box). --ways: for each kind a proof of px_flow_way.py on that
kind's head and the same box (the break of the drawn way across each edge between two rows under the box).
THE BARS (the lead's, B2501 (4)): BLn, lines crossed going down per 100 hair px, AT MOST 5.64 (1.25 times his file's 4.51); BLc, the largest step of the lines'
way between neighbouring 10 px bands, AT MOST 18.25 degrees (1.25 times his file's 14.6); the LARGEST BREAK of the drawn way across an edge under the box UNDER 15.7
degrees. A kind MEETS row BL only if it meets all three. The tool stops if a way's box is not the bend's box, or if a kind of --ways is not in --bend.
"""
import sys, json, argparse

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--bend', required=True); ap.add_argument('--ways', required=True); ap.add_argument('--json', required=True)
    ap.add_argument('--barBLn', type=float, default=5.64); ap.add_argument('--barBLc', type=float, default=18.25); ap.add_argument('--barBreak', type=float, default=15.7); a = ap.parse_args()
    Bd = json.load(open(a.bend)); box = [int(v) for v in Bd['box_x0_y0_x1_y1']]; his = Bd['his']
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/back_lines_bar.py', 'bend': a.bend.split('/')[-1], 'box_x0_y0_x1_y1': box,
           'bars': {'BLn_atMost': a.barBLn, 'BLc_atMostDeg': a.barBLc, 'largestBreak_underDeg': a.barBreak, 'whose': 'the lead, B2501 (4): 1.25 times his file\'s 4.51 and 14.6; the break under 15.7'},
           'his': {'still': his['still'], 'stillSha256': his['stillSha256'], 'BLn': his['BLn_linesCrossedPer100HairPx'], 'BLc': his['BLc_largestStepDeg']}, 'kinds': {}}
    for s in a.ways.split(','):
        name, path = s.split('=', 1); W = json.load(open(path))
        if name not in Bd['kinds']: print('STOP: the kind %s is not in %s' % (name, a.bend)); sys.exit(2)
        if [int(v) for v in W['box']] != box: print('STOP: the way of %s was read on the box %s, the bend on %s' % (name, W['box'], box)); sys.exit(2)
        k = Bd['kinds'][name]; br = sorted(W['breaksAcrossEdges'], key=lambda e: -abs(e['breakOfTheDrawnWayDeg'])); big = br[0] if br else None
        if k['still'] != W['still'] or k['stillSha256'] != W['stillSha256']: print('STOP: the way of %s was read on another still (%s) than the bend (%s)' % (name, W['still'], k['still'])); sys.exit(2)
        n, c, b = k['BLn_linesCrossedPer100HairPx'], k['BLc_largestStepDeg'], (abs(big['breakOfTheDrawnWayDeg']) if big else 0.0)
        out['kinds'][name] = {'head': W['head'].split('/')[-1], 'headSha256': W['headSha256'], 'still': k['still'], 'stillSha256': k['stillSha256'], 'BLn': n, 'BLn_met': bool(n <= a.barBLn), 'BLc': c, 'BLc_met': bool(c <= a.barBLc),
                              'largestBreakDeg': b, 'largestBreak_edge': big['edge'] if big else None, 'largestBreak_met': bool(b < a.barBreak), 'edgesUnderTheBox': len(br), 'BL_met': bool(n <= a.barBLn and c <= a.barBLc and b < a.barBreak)}
    json.dump(out, open(a.json, 'w'), indent=1)
    print('his BLn %.2f BLc %.1f; bars: BLn at most %.2f, BLc at most %.2f, largest break under %.1f' % (out['his']['BLn'], out['his']['BLc'], a.barBLn, a.barBLc, a.barBreak))
    for name, v in out['kinds'].items(): print('%s (sha256 %s): BLn %.2f %s; BLc %.1f %s; largest break %.1f at %s %s; ROW BL %s' % (name, v['headSha256'][:8], v['BLn'], 'MET' if v['BLn_met'] else 'NOT MET', v['BLc'], 'MET' if v['BLc_met'] else 'NOT MET', v['largestBreakDeg'], v['largestBreak_edge'], 'MET' if v['largestBreak_met'] else 'NOT MET', 'MET' if v['BL_met'] else 'NOT MET'))

if __name__ == '__main__': main()
