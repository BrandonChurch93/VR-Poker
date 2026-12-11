#!/usr/bin/env python3
"""sums_of_an_opening_as_a_loop_record.py: SUMS over one record of
opening_as_a_loop_and_upper_row_by_the_corners_at_a_face_on_a_fitted_file.py. It reads the record alone, no head file.

    python3 -B second_builder/sums_of_an_opening_as_a_loop_record.py --record R.json [--out s.json]

SUMS OF A READ OF A FITTED FILE: they call nothing MET. Straight from the front in the head's own frame; not what a seat draws.
For each face and each side (plusX, minusX), from the record's own cells and no other:
  carriedOutMm         |x of the corner at that face| - |x of the same corner at rest|;
  cornerOutsideRowsEndMm  |x of the corner at that face| - |x of the upper row's end on that side| (the record's upperRowsXFromTo);
  openingMm            the record's six heights, at 1, 2, 3, 4, 6, 8 mm inward, as written there;
  least                the least of the six; stepsUnder0 how many of the six read under 0;
  mmPerMmInward        (the height at 8 mm inward - the height at 1 mm inward) / 7;
and for each face, at each step, the +x height less the -x height.
It rounds to 0.01 and adds nothing the record does not hold."""
import argparse, json, os
ap = argparse.ArgumentParser(); ap.add_argument('--record', required=True); ap.add_argument('--out'); a = ap.parse_args()
d = json.load(open(a.record)); STEPS = ['1 mm inward', '2 mm inward', '3 mm inward', '4 mm inward', '6 mm inward', '8 mm inward']
out = {'tool': 'pipeline/heads/donnie/tripo/second_builder/' + os.path.basename(__file__),
       'firstLine': "SUMS OF A READ OF A FITTED FILE: they call nothing MET. Straight from the front; not what a seat draws.",
       'record': os.path.basename(a.record), 'head': d['head'], 'loopsPoints': d['loopsPoints'], 'loopIsOneSimpleRing': d['loopIsOneSimpleRing'],
       'arcsPoints': d['arcsPoints'], 'upperRowsShapes': d['upperRowsShapes'], 'faces': {}}
for f, v in d['faces'].items():
    lo, hi = v['upperRowsXFromTo']; o = {'upperRowsXFromTo': [lo, hi], 'sides': {}}
    for s in ('plusX', 'minusX'):
        c = v['sides'][s]['cornerAtThatFaceMm']; r = d['cornersAtRest'][s]['mm']; end = hi if s == 'plusX' else lo
        h = [v['sides'][s]['inward'][k]['openingMm'] for k in STEPS]; hn = [x for x in h if x is not None]
        o['sides'][s] = {'cornerAtRestMm': r, 'cornerAtThatFaceMm': c, 'carriedOutMm': round(abs(c[0]) - abs(r[0]), 2),
                         'cornerOutsideRowsEndMm': round(abs(c[0]) - abs(end), 2), 'openingMm': dict(zip(STEPS, h)),
                         'rowsPointsAtThatX': {k: v['sides'][s]['inward'][k]['rowsPointsAtThatX'] for k in STEPS},
                         'least': min(hn) if hn else None, 'stepsUnder0': sum(x < 0 for x in hn), 'stepsWithNoHeight': len(h) - len(hn),
                         'mmPerMmInward': round((h[5] - h[0]) / 7, 2) if h[5] is not None and h[0] is not None else None}
    a_, b_ = o['sides']['plusX']['openingMm'], o['sides']['minusX']['openingMm']
    o['plusXLessMinusX'] = {k: (round(a_[k] - b_[k], 2) if a_[k] is not None and b_[k] is not None else None) for k in STEPS}
    out['faces'][f] = o
print(json.dumps(out, indent=1))
if a.out: json.dump(out, open(a.out, 'w'), indent=1)
