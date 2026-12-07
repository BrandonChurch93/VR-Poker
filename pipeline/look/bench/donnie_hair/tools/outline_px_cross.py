"""Where the OUTLINE of a named set of rows falls in a game still, and whose rows a row's failing px are (B2151 (3), Vince: GD at rest and RS on hs6 beside the
outline's points). A reading; nothing is made.

  python3 -B outline_px_cross.py --head head.glb --sides sides.json --rows rows48.json [--listed listed.txt] --still still.png
        --boxes GD=x0,y0,x1,y1,RS=x0,y0,x1,y1 [--whose GD=whose.json,RS=whose.json] --json out.json

--sides: the json of tools/rows_outline_sides.py (the outline's places and sides). --still: a still of tools/game_three_views.mjs; its .record.json stands the head
(tools/still_rows.py `stand`: the face's shapes at the still's frame are NOT applied). TOLD for each place of the outline: its px in the still, and the boxes it lies in;
for each box: the places and the sides (a side counts when either end lies in the box) with their class and length.
--whose: for each named json of tools/dent_px_whose.py (the rows under a row's failing px in the same still), the px by the row's standing: one of the named rows
(--rows), a --listed row, or neither; by kind; and for each such row whether it holds a point at a place of the outline, and which sides of the outline it holds.
--marks NAME=marks.npy[,...]: a row's own marked px as a picture of the box NAME (tools/skin_streak_row.py --maskOut); --between NAME[,...]: the between px of the box NAME
by row GD's rule (lum = 0.299 r + 0.587 g + 0.114 b; neither under 40 nor (over 105 and red over 150)). For those px: how far each lies, in px of the still, from the
nearest side of the outline as drawn (the straight line between its two ends' px): the count within 1.5, 3, 6 px and beyond, the middle and the largest distance, the px by
nearest side, and each such side's px to the mm along itself (its length in the still over its length on the head; across the side the scale is not told).
"""
import sys, os, json, argparse, hashlib
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo'))
import ear_glbio as g
from still_rows import stand

def rows_of(f):
    try: return [int(r) for r in json.load(open(f))['rows']]
    except Exception: return [int(x) for x in open(f).read().replace('\n', ',').split(',') if x.strip()]

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--sides', required=True); ap.add_argument('--rows', required=True); ap.add_argument('--listed'); ap.add_argument('--still', required=True)
    ap.add_argument('--boxes', required=True); ap.add_argument('--whose'); ap.add_argument('--marks'); ap.add_argument('--between'); ap.add_argument('--json', required=True); a = ap.parse_args()
    J, B = g.load(a.head); M = g.read_mesh(J, B, 'head'); T = M['T']; rec = json.load(open(a.still + '.record.json')); S = stand(M, rec); sj = json.load(open(a.sides))
    assert sj['headSha256'] == hashlib.sha256(open(a.head, 'rb').read()).hexdigest(), 'the sides were read on another head'
    named = set(rows_of(a.rows)); listed = set(rows_of(a.listed)) if a.listed else set()
    bx = [b for b in a.boxes.replace(' ', '').split(',')]; boxes = {}; i = 0
    while i < len(bx): n, x0 = bx[i].split('='); boxes[n] = [int(x0)] + [int(v) for v in bx[i + 1:i + 4]]; i += 4
    inb = lambda p, b: bool(b[0] <= p[0] < b[2] and b[1] <= p[1] < b[3]); places = []; ptplace = {}
    for k, pl in enumerate(sj['places']):
        p = S[pl['pointsAtThisPlace'][0]]; places.append({'place': k, 'placeMm': pl['placeMm'], 'pointsAtThisPlace': pl['pointsAtThisPlace'], 'sides': pl['sides'], 'px': [round(float(p[0]), 1), round(float(p[1]), 1)], 'inBoxes': [n for n, b in boxes.items() if inb(p, b)]})
        for q in pl['pointsAtThisPlace']: ptplace[q] = k
    sidepl = {s['side']: [ptplace[e['pointsAtThisPlace'][0]] for e in s['ends']] for s in sj['sides']}; sideof = {s['side']: s for s in sj['sides']}; out_boxes = {}
    for n, b in boxes.items():
        ps = [p['place'] for p in places if n in p['inBoxes']]; ss = [s for s, e in sidepl.items() if e[0] in ps or e[1] in ps]
        out_boxes[n] = {'box': b, 'places': ps, 'sides': [{'side': s, 'class': sideof[s]['class'], 'lengthMm': sideof[s]['lengthMm'], 'namedRow': sideof[s]['namedRow'], 'endsPx': [places[e]['px'] for e in sidepl[s]], 'bothEndsInTheBox': all(e in ps for e in sidepl[s])} for s in ss],
                        'sidesByClass_count_mm': {c: [sum(1 for s in ss if sideof[s]['class'] == c), round(sum(sideof[s]['lengthMm'] for s in ss if sideof[s]['class'] == c), 1)] for c in ('free', 'neither', 'listed')}}
    whose = {}
    for w in (a.whose.split(',') if a.whose else []):
        n, f = w.split('=', 1); wj = json.load(open(f)); assert wj['headSha256'] == sj['headSha256'], 'the whose json was read on another head'; rs = []; tot = {'named': 0, 'listed': 0, 'neither': 0}; kinds = {}
        rowsides = {}
        for s in sj['sides']:
            rowsides.setdefault(s['namedRow'], []).append(s['side'])
            for o in s['otherRows']: rowsides.setdefault(o['row'], []).append(s['side'])
        for r in wj['rows']:
            st = 'named' if r['row'] in named else ('listed' if r['row'] in listed else 'neither'); tot[st] += r['px']; kinds[r['kind']] = kinds.get(r['kind'], 0) + r['px']
            rs.append({'row': r['row'], 'px': r['px'], 'kind': r['kind'], 'standing': st, 'pointsAtAPlaceOfTheOutline': [int(q) for q in T[r['row']] if int(q) in ptplace], 'outlineSidesItHolds': rowsides.get(r['row'], [])})
        whose[n] = {'json': os.path.basename(f), 'still': wj['still'], 'stillSha256': wj['stillSha256'], 'pxAsked': wj['lumpPx'], 'pxOnTheRowsListed': sum(r['px'] for r in wj['rows']), 'pxOnNoRow': wj['pxOnNoRowOfTheMesh'], 'pxByStanding': tot, 'pxByKind': kinds,
                    'pxOnRowsThatTouchTheOutline': sum(r['px'] for r in rs if r['pointsAtAPlaceOfTheOutline']), 'pxOnRowsThatHoldAnOutlineSide': sum(r['px'] for r in rs if r['outlineSidesItHolds']), 'rows': rs}
    far = {}; im = np.asarray(Image.open(a.still).convert('RGB')).astype(float); lum = 0.299 * im[..., 0] + 0.587 * im[..., 1] + 0.114 * im[..., 2]; asked = {}
    for w in (a.marks.split(',') if a.marks else []): n, f = w.split('=', 1); asked[n] = ('marks ' + os.path.basename(f), np.load(f).astype(bool))
    for n in (a.between.split(',') if a.between else []): b = boxes[n]; l = lum[b[1]:b[3], b[0]:b[2]]; r = im[b[1]:b[3], b[0]:b[2], 0]; asked[n] = ('between px by row GD rule', ~(l < 40) & ~((l > 105) & (r > 150)))
    seg = [(s, np.array(places[e[0]]['px']), np.array(places[e[1]]['px'])) for s, e in sidepl.items()]
    for n, (how, m) in asked.items():
        b = boxes[n]; assert m.shape == (b[3] - b[1], b[2] - b[0]), 'the marks are not the box'; ys, xs = np.nonzero(m); ds = []; near = {}
        for x, y in zip(xs + b[0] + 0.5, ys + b[1] + 0.5):
            best = (1e9, None)
            for s, p, q in seg:
                d = q - p; t = np.clip(((x - p[0]) * d[0] + (y - p[1]) * d[1]) / max(float(d @ d), 1e-9), 0, 1); dd = float(np.hypot(x - p[0] - t * d[0], y - p[1] - t * d[1]))
                if dd < best[0]: best = (dd, s)
            ds.append(best[0]); near[best[1]] = near.get(best[1], 0) + 1
        ds = np.array(ds); far[n] = {'px': int(len(ds)), 'how': how, 'within1p5Px': int((ds <= 1.5).sum()), 'within3Px': int((ds <= 3).sum()), 'within6Px': int((ds <= 6).sum()), 'beyond6Px': int((ds > 6).sum()), 'middlePx': round(float(np.median(ds)), 1) if len(ds) else None, 'largestPx': round(float(ds.max()), 1) if len(ds) else None,
                  'pxByNearestSide': [{'side': s, 'px': c, 'class': sideof[s]['class'], 'lengthMm': sideof[s]['lengthMm'], 'pxToTheMmAlongIt': round(float(np.hypot(*(np.array(places[sidepl[s][0]]['px']) - np.array(places[sidepl[s][1]]['px'])))) / sideof[s]['lengthMm'], 2)} for s, c in sorted(near.items(), key=lambda kv: -kv[1])]}
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/outline_px_cross.py', 'head': os.path.basename(a.head), 'headSha256': sj['headSha256'], 'still': os.path.basename(a.still), 'stillSha256': hashlib.sha256(open(a.still, 'rb').read()).hexdigest(),
           'forward': rec['asDrawn']['headsForwardInTheRoom'], 'camera': rec['cameraOfThisStill'], 'placesOfTheOutline': len(places), 'boxes': out_boxes, 'whose': whose, 'howFarFromTheOutline': far, 'places': places}
    json.dump(out, open(a.json, 'w'), indent=1); print(json.dumps({'boxes': {n: {'places': len(b['places']), 'sidesByClass_count_mm': b['sidesByClass_count_mm']} for n, b in out_boxes.items()}, 'whose': {n: {k: v for k, v in w.items() if k != 'rows'} for n, w in whose.items()}, 'howFarFromTheOutline': far}))

if __name__ == '__main__': main()
