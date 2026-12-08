#!/usr/bin/env python3
"""film_reread_file_rows.py: three readings of the head FILE alone read again on this folder's film head file, each tool asked
as its standing json says it was asked (the faces and mixes are taken from the json itself), the film entry laid over the
standing one, every other entry left as it stands:

    gap_at_one_rest_place_jaw_open.json         gap_at_one_rest_place.py film rough --shape jawOpen (the whole json)
    upper_lip_by_parts.json                     upper_lip_by_parts.py film=... --face ... (files.film)
    upper_row_under_the_lip.json                upper_row_under_the_lip.py film=... --face ... (files.film)
(lips_bands_along_the_skin.json, shape_normals_at_the_laugh_and_the_blink.json and the doubled pairs are reread_composites.py's.)

    python3 -B film_reread_file_rows.py --out DIR [--write]

Says per json how many leaves the film entry has, how many differ from the standing one, how many of those are sha256 leaves,
and the others (at most --show). Without --write nothing in the folder changes. It judges nothing."""
import argparse, json, os, subprocess, sys
ap = argparse.ArgumentParser(); ap.add_argument('--out', required=True); ap.add_argument('--write', action='store_true'); ap.add_argument('--show', type=int, default=8); a = ap.parse_args()
H = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); O = a.out; os.makedirs(O, exist_ok=True); F = os.path.join(H, 'donnie-head.film.glb'); R = os.path.join(H, 'donnie-head.rough.glb'); FJ = os.path.join(H, 'donnie-head.film.json')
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
d = json.load(open(os.path.join(H, 'gap_at_one_rest_place_jaw_open.json'))); run('gap_at_one_rest_place.py', F, R, '--shape', d['shape'], '--over', str(d['overMm']), '--out', O + '/gap.json'); n = json.load(open(O + '/gap.json'))
told('gap_at_one_rest_place_jaw_open', d, n); lay('gap_at_one_rest_place_jaw_open.json', n)
d = json.load(open(os.path.join(H, 'upper_lip_by_parts.json'))); fa = [x for k, v in d['faces'].items() for x in ('--face', '%s=%s' % (k, json.dumps(v)))]
run('upper_lip_by_parts.py', 'film=' + F, *fa, '--band', str(d['bandMm']), '--out', O + '/ulp.json'); n = json.load(open(O + '/ulp.json')); told('upper_lip_by_parts files.film', d['files']['film'], n['files']['film'])
assert n['faces'] == d['faces'] and n['bandMm'] == d['bandMm']; d['files']['film'] = n['files']['film']; lay('upper_lip_by_parts.json', d)
d = json.load(open(os.path.join(H, 'upper_row_under_the_lip.json'))); fa = [x for k, v in d['files']['film']['faces'].items() if v['weights'] for x in ('--face', '%s=%s' % (k, json.dumps(v['weights'])))]
run('upper_row_under_the_lip.py', 'film=' + F, *fa, '--half', str(d['halfWidthMm']), '--out', O + '/url.json'); n = json.load(open(O + '/url.json')); told('upper_row_under_the_lip files.film', d['files']['film'], n['files']['film'])
d['files']['film'] = n['files']['film']; lay('upper_row_under_the_lip.json', d)
