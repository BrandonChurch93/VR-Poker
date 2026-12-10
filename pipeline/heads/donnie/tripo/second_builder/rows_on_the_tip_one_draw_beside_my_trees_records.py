"""rows_on_the_tip_one_draw_beside_my_trees_records.py: job 1094's reports (one draw a drawer, on the tip's tree, the standing pair)
laid beside the folder's own records of the same rows on my tree, each cell said against the row's bar as shapes.test.mjs words it.
It moves no bar and lays nothing into the folder's jsons; a cell without its report reads UNKNOWN (not read). One draw is not the row.

    python3 rows_on_the_tip_one_draw_beside_my_trees_records.py --reports /dev/shm/g/b10 --out O.json
"""
import argparse, json, os
ap = argparse.ArgumentParser(); ap.add_argument('--reports', required=True); ap.add_argument('--out', required=True); a = ap.parse_args()
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); G = a.reports
ld = lambda p: json.load(open(p)) if os.path.exists(p) else None
eye = lambda e: {'boxPx': e.get('boxPx'), 'ballPx': e.get('ballPx'), 'lower': e['lowerEdge']['greatestStepPx'], 'upper': e['upperEdge']['greatestStepPx'], 'crossedPx': e['crossed']['px']}
out = {'tool': 'pipeline/heads/donnie/tripo/second_builder/rows_on_the_tip_one_draw_beside_my_trees_records.py',
       'says': 'one draw a drawer on the tip; bars as shapes.test.mjs words them; no bar moved', 'cells': []}


def cell(row, name, tip, own, met, why=''):
    c = {'row': row, 'cell': name, 'tip': tip, 'myTreesRecord': own, 'onTheTip': 'UNKNOWN (not read)' if tip is None else ('MET' if met else 'NOT MET'),
         'onMyTree': None, 'note': why}
    out['cells'].append(c); return c


held = ld(D + '/lid_edge_on_the_page_26_3.json'); laugh = ld(D + '/lid_edge_at_the_laugh_on_the_page.json')
for dr in ('gl', 'ss'):
    for tier in ('film', 'rough'):
        r = ld(f'{G}/held.{tier}.26.{dr}.lid_edge_lamp_left_out.json')
        tip = None if r is None else {'head': r['headSha256'][:8], 'checkout': r['checkout'][:8], 'eyes': [eye(e) for e in r['eyesFromThePicturesLeft']], 'pxThatDifferAwayFromTheEyes': r.get('pxThatDifferAwayFromTheEyes')}
        o = held['tiers'][tier]['held']; own = {'drawer': 'ss (the record holds the software drawer alone)', 'eyes': [eye(e) for e in o['eyesFromThePicturesLeft']]}
        met = tip is not None and len(tip['eyes']) == 2 and all(e['lower'] < 1.3 and e['upper'] < 1.3 and e['crossedPx'] == 0 for e in tip['eyes'])
        c = cell('lid edge, held look, 26.3', f'{tier} {dr}', tip, own, met)
        c['onMyTree'] = 'MET' if all(e['lower'] < 1.3 and e['upper'] < 1.3 and e['crossedPx'] == 0 for e in own['eyes']) else 'NOT MET'
    for fov in ('26', '13'):
        both = {}
        for tier in ('film', 'rough'):
            r = ld(f'{G}/laugh.{tier}.{fov}.{dr}.lid_edge.json')
            tip = None if r is None else {'head': r['headSha256'][:8], 'checkout': r['checkout'][:8], 'eyes': [eye(e) for e in r['eyesFromThePicturesLeft']]}
            key = fov + '.3' + ('' if dr == 'gl' else ' ss'); o = laugh['tiers'][tier][key]; own = {'eyes': [eye(e) for e in o['eyesFromThePicturesLeft']]}
            met = tip is not None and len(tip['eyes']) == 2 and all(e['lower'] < 1.3 and e['crossedPx'] == 0 for e in tip['eyes'])
            c = cell('lid edge, laugh', f'{tier} {fov}.3 {dr}', tip, own, met)
            c['onMyTree'] = 'MET' if all(e['lower'] < 1.3 and e['crossedPx'] == 0 for e in own['eyes']) else 'NOT MET'
            both[tier] = (tip, own)
        t = None; o = [round(x['ballPx'] / y['ballPx'], 3) for x, y in zip(both['rough'][1]['eyes'], both['film'][1]['eyes'])]
        if both['rough'][0] and both['film'][0] and len(both['rough'][0]['eyes']) == 2 and len(both['film'][0]['eyes']) == 2:
            t = [round(x['ballPx'] / y['ballPx'], 3) for x, y in zip(both['rough'][0]['eyes'], both['film'][0]['eyes'])]
        c = cell('ball px, rough over film, laugh', f'{fov}.3 {dr}', t, o, t is not None and all(0.9 <= v <= 1.1 for v in t))
        c['onMyTree'] = 'MET' if all(0.9 <= v <= 1.1 for v in o) else 'NOT MET'
json.dump(out, open(a.out, 'w'), indent=1)
for c in out['cells']:
    t = c['tip']; o = c['myTreesRecord']
    s = lambda v: v if isinstance(v, list) else ('-' if v is None else [(e['ballPx'], e['lower'], e['upper'], e['crossedPx']) for e in v['eyes']])
    print(c['row'], '|', c['cell'], '| tip', s(t), c['onTheTip'], '| mine', s(o), c['onMyTree'])
