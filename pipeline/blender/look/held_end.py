#!/usr/bin/env python3
"""What the cigar's held end needs to clear the teeth, and what a ride with the lower lip would do. Numbers only.

    python3 pipeline/blender/look/held_end.py <sal-head.film.glb> [--json=out.json] [--mix=name:shape=v,...]...

Reads the built file only (no Blender; numpy). It changes nothing and holds no bar.

Why: lead's ruling B136. The pictures (copies of F1 and P1) show the cigar riding with the LOWER lip at an open
mouth, the upper lip free of it, the upper teeth's row over it, and its held end under the upper teeth and not through
them. On the head of 5700592e the held end runs through the teeth at rest.

Words: "along" is millimetres along the cigar's own middle line from the cigar's node (the place the lips hold it);
minus is into the mouth, plus is out of it. The cigar's held end is its lowest "along".

Tables:
  1. as built: the teeth's points inside the cigar's round body (upper, lower: count, deepest, where along).
  2. shorten: where the held end would have to stop so that 0 teeth points are inside it, and where the lips' own
     flesh lies along the cigar in that pose (the innermost and outermost skin point within 1 mm of its face), so
     the two can be laid side by side.
  3. move: how far the whole cigar would have to move, one way at a time, for 0 teeth points inside (step 0.25 mm,
     up to 40 mm), and the shortest move of 600 ways tried.
  4. a ride with the lower lip: the skin points under the cigar at rest (the lower quarter of the ring where the
     lips hold it), their mean move in each pose (that would be the ride), beside the file's own ride; the teeth's
     points inside the cigar with that ride, as long as it is now and stopped where table 2 says for rest; and how
     far the upper lip's ring points (the upper quarter) then stand from the cigar's face.
  5. where the lips' skin lies round the cigar in each pose: the skin points within 2 mm of its face, counted over
     it, under it, on the corner side and on the inner side (toward the middle of the face; upper and lower lip).
     Over and under say whether the lips hold it; the inner side says whether a piece of lip is still held there
     beside an open mouth (the peak and the hook the reviewers named on the collar heads).
"""
import json
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cigar_hold as ch  # noqa: E402


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    opts = dict(a[2:].split('=', 1) for a in sys.argv[1:] if a.startswith('--') and '=' in a and not a.startswith('--mix='))
    mixes = [a[6:] for a in sys.argv[1:] if a.startswith('--mix=')]
    g = ch.read(args[0])
    poses = [('rest', {}), ('jawOpen 1', {'jawOpen': 1.0}), ('viseme_aa 1', {'viseme_aa': 1.0})]
    for m in mixes:
        nm, rest = m.split(':', 1)
        poses.append((nm, {k: float(v) for k, v in (x.split('=') for x in rest.split(','))}))
    Cg, a0 = g['Cg'], g['a0']
    ax = np.linalg.svd(Cg - Cg.mean(0))[2][0]
    if ax[2] < 0:
        ax = -ax
    t = (Cg - a0) @ ax
    radial = (Cg - a0) - t[:, None] * ax
    off = np.median(radial, axis=0)
    rad = np.linalg.norm(radial - off, axis=1)
    prof_t = np.array(sorted(set(np.round(t, 4))))
    prof_r = np.array([rad[np.abs(t - x) < 2e-4].max() for x in prof_t])
    hz = np.cross([0, 1.0, 0], ax); hz /= np.linalg.norm(hz)
    if hz[0] < 0:
        hz = -hz
    up = np.cross(ax, hz); up /= np.linalg.norm(up)
    if up[1] < 0:
        up = -up
    skin = g['part'] == 0
    X0 = ch.tf(g['Mh'], g['V'] + g['D']['sal_cigarClench'])
    mv0 = np.array(g['ride'].get('sal_cigarClench', [0, 0, 0]), float)

    def frame(P, mv):
        q = P - a0 - off - mv
        tt = q @ ax
        r = q - tt[:, None] * ax
        return tt, np.linalg.norm(r, axis=1), r @ hz, r @ up

    def inside(P, mv, t_from=None):
        tt, dr, _, _ = frame(P, mv)
        lo = t.min() if t_from is None else t_from
        m = (tt >= lo) & (tt <= t.max()) & (dr < np.interp(tt, prof_t, prof_r))
        return m, tt, np.interp(tt, prof_t, prof_r) - dr

    # the lower lip's points under the cigar at rest, and the upper lip's over it
    tt, dr, ch_, cu = frame(X0, mv0)
    Rl = np.interp(tt, prof_t, prof_r)
    ringm = skin & (tt >= -0.008) & (tt <= 0.006) & (dr < Rl + 0.003)
    ang_up = cu / np.maximum(dr, 1e-9)
    lower = np.where(ringm & (ang_up < -0.7))[0]
    upper = np.where(ringm & (ang_up > 0.7))[0]

    rng = np.random.default_rng(7)
    ways = rng.normal(size=(600, 3)); ways /= np.linalg.norm(ways, axis=1)[:, None]
    named = [('out along its own line', ax), ('straight down', np.array([0, -1.0, 0])), ('to the front', np.array([0, 0, 1.0])),
             ('to his left (the corner)', hz), ('down, square to its line', -up)]
    steps = np.arange(0, 0.04001, 0.00025)
    rows = []
    for label, w in poses:
        w = dict(w, sal_cigarClench=1.0)
        X, mv, lip = g['V'].copy(), np.zeros(3), np.zeros(3)
        for k, x in w.items():
            X = X + x * g['D'][k]
            mv = mv + x * np.array(g['ride'].get(k, [0, 0, 0]))
        X = ch.tf(g['Mh'], X)
        lip = (X[lower] - X0[lower]).mean(0) + mv0          # the ride if the cigar went with the lower lip's points
        TP = {nm: X[g['part'] == pn] for pn, nm in ((1, 'upper'), (2, 'lower'))}
        both = np.vstack([TP['upper'], TP['lower']])
        row = dict(pose=label, ride_mm=[round(float(x) * 1000, 1) for x in mv])
        for nm, P in TP.items():
            m, tq, deep = inside(P, mv)
            row[nm] = dict(points_in=int(m.sum()), deepest_mm=round(float(deep[m].max()) * 1000, 2) if m.any() else 0.0,
                           along_mm=[round(float(tq[m].min()) * 1000, 1), round(float(tq[m].max()) * 1000, 1)] if m.any() else [])
        m, tq, _ = inside(both, mv)
        row['stop_at_along_mm'] = round(float(tq[m].max()) * 1000 + 0.05, 1) if m.any() else round(float(t.min()) * 1000, 1)
        row['shorten_by_mm'] = round(row['stop_at_along_mm'] - float(t.min()) * 1000, 1)
        st, sd, _, _ = frame(X[skin], mv)
        touch = (st > t.min()) & (st < 0.03) & (sd < np.interp(st, prof_t, prof_r) + 0.001)
        row['skin_at_the_cigar_along_mm'] = [round(float(st[touch].min()) * 1000, 1), round(float(st[touch].max()) * 1000, 1)] if touch.any() else []
        row['skin_points_at_the_cigar'] = int(touch.sum())
        row['skin_points_left_at_the_cigar_if_stopped'] = int((touch & (st >= row['stop_at_along_mm'] / 1000)).sum())
        mvs = {}
        for nm, d in named:
            mvs[nm] = None
            for s in steps:
                if not inside(both, mv + s * d)[0].any():
                    mvs[nm] = round(float(s) * 1000, 2)
                    break
        best = (None, None)
        for s in steps:
            ok = [d for d in ways if not inside(both, mv + s * d)[0].any()]
            if ok:
                best = (round(float(s) * 1000, 2), [float(round(float(x * s) * 1000, 1)) for x in ok[0]])
                break
        row['move_mm'] = mvs
        row['shortest_move_mm'] = best
        row['lower_lip_ride_mm'] = [round(float(x) * 1000, 1) for x in lip]
        for nm, P in TP.items():
            m, tq, deep = inside(P, lip)
            row['lip_ride_' + nm] = dict(points_in=int(m.sum()), deepest_mm=round(float(deep[m].max()) * 1000, 2) if m.any() else 0.0)
        row['lip_ride_stop_at_along_mm'] = (round(float(inside(both, lip)[1][inside(both, lip)[0]].max()) * 1000 + 0.05, 1)
                                            if inside(both, lip)[0].any() else round(float(t.min()) * 1000, 1))
        ut, ud, _, _ = frame(X[upper], lip)
        lt, ld, _, _ = frame(X[lower], lip)
        row['upper_lip_from_the_cigar_mm'] = [round(float((ud - np.interp(ut, prof_t, prof_r)).min()) * 1000, 2), round(float(np.median(ud - np.interp(ut, prof_t, prof_r))) * 1000, 2)]
        row['lower_lip_from_the_cigar_mm'] = [round(float((ld - np.interp(lt, prof_t, prof_r)).min()) * 1000, 2), round(float(np.median(ld - np.interp(lt, prof_t, prof_r))) * 1000, 2)]
        ut, ud, _, _ = frame(X[upper], mv)
        row['upper_lip_from_the_cigar_now_mm'] = [round(float((ud - np.interp(ut, prof_t, prof_r)).min()) * 1000, 2), round(float(np.median(ud - np.interp(ut, prof_t, prof_r))) * 1000, 2)]
        # table 5: where the lips' skin lies round the cigar in this pose (within 2 mm of its face, along -6 to +4)
        st5, sd5, sh5, su5 = frame(X[skin], mv)
        at = (st5 > -0.006) & (st5 < 0.004) & (sd5 < np.interp(st5, prof_t, prof_r) + 0.002)
        a5 = (np.degrees(np.arctan2(su5, sh5)) + 360) % 360
        row['skin_round_the_cigar'] = dict(over=int((at & (a5 >= 60) & (a5 < 120)).sum()), inner_upper=int((at & (a5 >= 120) & (a5 < 180)).sum()),
                                           inner_lower=int((at & (a5 >= 180) & (a5 < 240)).sum()), under=int((at & (a5 >= 240) & (a5 < 300)).sum()),
                                           corner=int((at & ((a5 >= 300) | (a5 < 60))).sum()))
        rows.append(row)
    rest_stop = rows[0]['stop_at_along_mm'] / 1000
    for row, (label, w) in zip(rows, poses):
        w = dict(w, sal_cigarClench=1.0)
        X = g['V'].copy()
        for k, x in w.items():
            X = X + x * g['D'][k]
        X = ch.tf(g['Mh'], X)
        lip = np.array(row['lower_lip_ride_mm']) / 1000
        row['lip_ride_stopped_as_for_rest'] = {nm: int(inside(X[g['part'] == pn], lip, rest_stop)[0].sum()) for pn, nm in ((1, 'upper'), (2, 'lower'))}
    out = dict(file=args[0], cigar_along_mm=[round(float(x) * 1000, 1) for x in prof_t], cigar_radius_mm=[round(float(x) * 1000, 2) for x in prof_r],
               axis=[round(float(x), 3) for x in ax], lower_lip_points=int(len(lower)), upper_lip_points=int(len(upper)), rows=rows)
    if 'json' in opts:
        json.dump(out, open(opts['json'], 'w'), indent=1)
    print('File: %s' % args[0])
    print('The cigar: rings at along %s mm, radius there %s mm. Lower lip points under it at rest: %d; upper lip points over it: %d.'
          % (out['cigar_along_mm'], out['cigar_radius_mm'], len(lower), len(upper)))
    print('\n1. As built (the file\'s own ride).\n| Pose | ride x, y, z mm | upper teeth: points in the cigar, deepest mm, along mm | lower teeth: the same |\n|---|---|---|---|')
    for r in rows:
        print('| %s | %s | %d, %.2f, %s | %d, %.2f, %s |' % (r['pose'], r['ride_mm'], r['upper']['points_in'], r['upper']['deepest_mm'], r['upper']['along_mm'], r['lower']['points_in'], r['lower']['deepest_mm'], r['lower']['along_mm']))
    print('\n2. Shorten (the file\'s own ride): the held end stops here and 0 teeth points are inside it.\n| Pose | stop at along mm | that is shorter by mm | skin within 1 mm of the cigar: along from, to mm (points) | of those points, left on the cigar if it stopped there |\n|---|---|---|---|---|')
    for r in rows:
        print('| %s | %.1f | %.1f | %s (%d) | %d |' % (r['pose'], r['stop_at_along_mm'], r['shorten_by_mm'], r['skin_at_the_cigar_along_mm'], r['skin_points_at_the_cigar'], r['skin_points_left_at_the_cigar_if_stopped']))
    print('\n3. Move the whole cigar (as long as it is), one way at a time, until 0 teeth points are inside: mm ("none" = not within 40 mm).\n| Pose | ' + ' | '.join(n for n, _ in named) + ' | shortest of 600 ways: mm, as x, y, z |\n|---|' + '---|' * (len(named) + 1))
    for r in rows:
        print('| %s | ' % r['pose'] + ' | '.join('none' if r['move_mm'][n] is None else '%.2f' % r['move_mm'][n] for n, _ in named) + ' | %s, %s |' % r['shortest_move_mm'])
    print('\n4. A ride with the lower lip (the mean move of the %d lower lip points).\n| Pose | that ride x, y, z mm | upper teeth in the cigar: points, deepest mm | lower teeth: the same | stop at along mm for 0 | teeth points in if stopped as for rest (upper, lower) | upper lip from the cigar: least, middle mm (with the file\'s ride) | lower lip from the cigar: least, middle mm |\n|---|---|---|---|---|---|---|---|' % len(lower))
    for r in rows:
        print('| %s | %s | %d, %.2f | %d, %.2f | %.1f | %d, %d | %s (%s) | %s |' % (r['pose'], r['lower_lip_ride_mm'], r['lip_ride_upper']['points_in'], r['lip_ride_upper']['deepest_mm'], r['lip_ride_lower']['points_in'], r['lip_ride_lower']['deepest_mm'],
                                                                 r['lip_ride_stop_at_along_mm'], r['lip_ride_stopped_as_for_rest']['upper'], r['lip_ride_stopped_as_for_rest']['lower'], r['upper_lip_from_the_cigar_mm'], r['upper_lip_from_the_cigar_now_mm'], r['lower_lip_from_the_cigar_mm']))

    print('\n5. Where the lips\' skin lies round the cigar (skin points within 2 mm of its face, along -6 to +4; the file\'s own ride). Round the cigar: over = 60 to 120 degrees, inner side upper = 120 to 180 (toward the middle of the face, upper lip), inner side lower = 180 to 240 (lower lip), under = 240 to 300, corner side = the rest.\n| Pose | over | inner side, upper lip | inner side, lower lip | under | corner side |\n|---|---|---|---|---|---|')
    for r in rows:
        q = r['skin_round_the_cigar']
        print('| %s | %d | %d | %d | %d | %d |' % (r['pose'], q['over'], q['inner_upper'], q['inner_lower'], q['under'], q['corner']))


if __name__ == '__main__':
    main()
