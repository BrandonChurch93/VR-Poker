#!/usr/bin/env python3
"""corner_pit_dark_px_and_the_skin_behind_them_by_still.py: a READER of a record and its traces (after B6437 (1), (2)). No draw; changes nothing.

    python3 -B second_builder/corner_pit_dark_px_and_the_skin_behind_them_by_still.py --traces DIR --stills film_hold_ss,rough_hold_ss [--near 5,15,30] [--out r.json]

A NEW FILE beside corner_pit_dark_px_and_the_skin_behind_them.py (which reads the gl stills only and is not changed behind its
sent numbers): the same read on the stills named by --stills.

second_builder/corner_pit_at_the_carried_hold_fitted.json lists, for each corner of each still, the dark px drawn by the fitted
mouth's piece (theDarkPx) and names the trace (trace_box.py's) it read, by file name and sha256. For the stills asked this looks each
such px up in that trace (DIR/<name>, sha256 checked) and says what the trace holds BEHIND the px on the same line of sight:
  a FRONT side of the head's skin (draw head, every _PART 0, faces front) and how many mm behind the nearest triangle it stands;
  a BACK side of the head's skin only; or no skin of the head at all.
Counted: the px with a front side of the skin no more than each --near mm behind, the px with a front side of the skin farther,
the px with only back sides, the px with no skin behind. It judges nothing.
THE RECORD AND TRACES ARE OF FITTED FILES: a read on a fitted file calls nothing MET."""
import argparse, hashlib, json, os
HERE = os.path.dirname(os.path.abspath(__file__)); ap = argparse.ArgumentParser(); ap.add_argument('--traces', required=True); ap.add_argument('--near', default='5,15,30'); ap.add_argument('--stills', required=True); ap.add_argument('--out', default=''); a = ap.parse_args()
near = [float(v) for v in a.near.split(',')]; p = os.path.join(HERE, 'corner_pit_at_the_carried_hold_fitted.json'); d = json.load(open(p))
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/corner_pit_dark_px_and_the_skin_behind_them_by_still.py', firstLine='THE RECORD AND TRACES ARE OF FITTED FILES: a read on a fitted file calls nothing MET.', record=os.path.basename(p),
           recordSha256=hashlib.sha256(open(p, 'rb').read()).hexdigest(), nearMm=near, cells=[])
skin = lambda t: t.get('draw') == 'head' and t.get('parts') is not None and not any(t['parts'])
for k in a.stills.split(','):
    s = d['stills'][k]
    for side in ('pictureRight', 'pictureLeft'):
        r = s['reading'][side]; tf = os.path.join(a.traces, r['trace']['file']); assert hashlib.sha256(open(tf, 'rb').read()).hexdigest() == r['trace']['sha256'], 'another trace: ' + tf
        T = {tuple(q['at']): q for q in json.load(open(tf))['px']}; px = [q for q in r['theDarkPx'] if q['kind'].startswith("the mouth's piece")]
        c = dict(still=k, side=side, fittedSha256=s['head']['sha256'], trace=r['trace'], darkPxOfTheMouthsPiece=len(px), frontSkinBehindWithinMm={('%g' % n): 0 for n in near}, frontSkinBehindFarther=0, onlyBackSidesOfTheSkinBehind=0, noSkinBehind=0, nearestFrontSkinBehindMm=[])
        for q in px:
            t = T[tuple(q['at'])]; b = [x for x in (t.get('behindIt') or []) if skin(x)]; f = [x['mmBehindTheNearest'] for x in b if x.get('faces') == 'front']
            if f:
                m = min(f); c['nearestFrontSkinBehindMm'].append(m)
                for n in near:
                    if m <= n: c['frontSkinBehindWithinMm']['%g' % n] += 1
                if m > max(near): c['frontSkinBehindFarther'] += 1
            elif b: c['onlyBackSidesOfTheSkinBehind'] += 1
            else: c['noSkinBehind'] += 1
        v = sorted(c['nearestFrontSkinBehindMm']); c['nearestFrontSkinBehindMm'] = dict(least=v[0], middle=v[len(v) // 2], most=v[-1]) if v else None
        out['cells'].append(c); print(k, side, s['head']['sha256'][:8], 'dark px of the piece', len(px), '| front skin behind within', json.dumps(c['frontSkinBehindWithinMm']), 'farther', c['frontSkinBehindFarther'], '| only back sides', c['onlyBackSidesOfTheSkinBehind'], '| no skin', c['noSkinBehind'], '| mm', json.dumps(c['nearestFrontSkinBehindMm']))
if a.out: json.dump(out, open(a.out, 'w'), indent=1)
