#!/usr/bin/env python3
"""trial_reread_file_rows_both_tiers.py (second builder): film_reread_file_rows.py's three readings of the head FILE alone, read
again on BOTH of this folder's head files (that tool reads the film alone). Each tool is asked as its standing json says it was
asked (the faces and mixes are taken from the json itself); the tier's entry is laid over the standing one, every other entry is
left as it stands:

    gap_at_one_rest_place_jaw_open.json         gap_at_one_rest_place.py film rough --shape jawOpen (the whole json)
    upper_lip_by_parts.json                     upper_lip_by_parts.py TIER=... --face ... (files.TIER)
    upper_row_under_the_lip.json                upper_row_under_the_lip.py TIER=... --face ... (files.TIER)

    python3 -B second_builder/trial_reread_file_rows_both_tiers.py --out DIR [--tiers film,rough] [--write]

Says per json and tier how many leaves the entry has, how many differ from the standing one, how many of those are sha256
leaves, and the others (at most --show). Without --write nothing in the folder changes. It judges nothing. It is meant for a
copy of the folder that holds a trial pair (trial_pair_in_a_private_copy_of_the_folder.sh)."""
import argparse, json, os, subprocess, sys
ap = argparse.ArgumentParser(); ap.add_argument('--out', required=True); ap.add_argument('--write', action='store_true'); ap.add_argument('--show', type=int, default=8); ap.add_argument('--tiers', default='film,rough'); a = ap.parse_args()
H = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); O = a.out; os.makedirs(O, exist_ok=True); G = {'film': os.path.join(H, 'donnie-head.film.glb'), 'rough': os.path.join(H, 'donnie-head.rough.glb')}
def leaves(x, p=''):
    if isinstance(x, dict): return {q: v for k in x for q, v in leaves(x[k], p + '/' + k).items()}
    if isinstance(x, list): return {q: v for i, y in enumerate(x) for q, v in leaves(y, p + '/%d' % i).items()}
    return {p: x}
def run(tool, *args):
    r = subprocess.run([sys.executable, '-B', os.path.join(H, tool)] + list(args), capture_output=True, text=True, cwd=H)
    if r.returncode: sys.exit('%s exit %d: %s' % (tool, r.returncode, r.stderr[-600:]))
def told(name, was, now):
    x, y = leaves(was), leaves(now); d = [k for k in sorted(set(x) | set(y)) if x.get(k) != y.get(k)]; s = [k for k in d if 'sha256' in k.lower()]; o = [k for k in d if k not in s]
    print(name, 'leaves', len(y), 'differ', len(d), 'of them sha256', len(s), 'only in one', len(set(x) ^ set(y)), 'others:', [(k, x.get(k), y.get(k)) for k in o[:a.show]])
def lay(name, d):
    if a.write: json.dump(d, open(os.path.join(H, name), 'w'), indent=1)
d = json.load(open(os.path.join(H, 'gap_at_one_rest_place_jaw_open.json'))); run('gap_at_one_rest_place.py', G['film'], G['rough'], '--shape', d['shape'], '--over', str(d['overMm']), '--out', O + '/gap.json'); n = json.load(open(O + '/gap.json'))
told('gap_at_one_rest_place_jaw_open', d, n); lay('gap_at_one_rest_place_jaw_open.json', n)
d = json.load(open(os.path.join(H, 'upper_lip_by_parts.json'))); fa = [x for k, v in d['faces'].items() for x in ('--face', '%s=%s' % (k, json.dumps(v)))]
for t in a.tiers.split(','):
    run('upper_lip_by_parts.py', t + '=' + G[t], *fa, '--band', str(d['bandMm']), '--out', O + '/ulp.%s.json' % t); n = json.load(open(O + '/ulp.%s.json' % t)); told('upper_lip_by_parts files.' + t, d['files'][t], n['files'][t])
    assert n['faces'] == d['faces'] and n['bandMm'] == d['bandMm']; d['files'][t] = n['files'][t]
lay('upper_lip_by_parts.json', d)
d = json.load(open(os.path.join(H, 'upper_row_under_the_lip.json')))
for t in a.tiers.split(','):
    fa = [x for k, v in d['files'][t]['faces'].items() if v['weights'] for x in ('--face', '%s=%s' % (k, json.dumps(v['weights'])))]
    run('upper_row_under_the_lip.py', t + '=' + G[t], *fa, '--half', str(d['halfWidthMm']), '--out', O + '/url.%s.json' % t); n = json.load(open(O + '/url.%s.json' % t)); told('upper_row_under_the_lip files.' + t, d['files'][t], n['files'][t])
    d['files'][t] = n['files'][t]
lay('upper_row_under_the_lip.json', d)
