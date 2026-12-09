#!/usr/bin/env python3
"""head_files_rows_that_differ_by_rest_place.py (second builder): a READER. For pairs of head files with the same draws and
point counts it says which point rows differ, and where those rows lie at rest. It changes nothing and judges nothing.

    python3 -B second_builder/head_files_rows_that_differ_by_rest_place.py --pair NAME=BASE.glb,OTHER.glb [--pair ..]
        [--x-over-mm 27] [--says ".."] --out r.json

For each draw (mesh, its first primitive): for every attribute at rest (POSITION, NORMAL, TEXCOORD_0, ..) and for every entry of
every shape (its name, POSITION / NORMAL / TANGENT), the rows whose values are not the same number for number in the two files:
their count, the box of their REST places in BASE (mm = the file's own units times 1000), how many of them lie at rest x of
--x-over-mm or over, their greatest move in mm (for a POSITION entry), and their count by _PART where the draw holds _PART
(0 is the head's skin). The index lists and the pictures inside the files are compared whole (same or not). numpy; glbio.py."""
import argparse, hashlib, json, os, subprocess, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--pair', action='append', required=True); ap.add_argument('--x-over-mm', type=float, default=27.0); ap.add_argument('--says', default=''); ap.add_argument('--out', required=True); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
def pics(J, B):
    o = {}
    for i, im in enumerate(J.get('images', [])):
        v = J['bufferViews'][im['bufferView']]; s = v.get('byteOffset', 0); o[im.get('name', str(i))] = hashlib.sha256(bytes(B[s:s + v['byteLength']])).hexdigest()
    return o
def rows(x, y, rest, part):
    if x.shape != y.shape: return {'shapesOfTheArraysDiffer': [list(x.shape), list(y.shape)]}
    m = (x != y).reshape(len(x), -1).any(axis=1); n = int(m.sum())
    if not n: return None
    r = rest[m] * 1000.0; d = {'rows': n, 'restMmFromTo': {k: [round(float(r[:, i].min()), 2), round(float(r[:, i].max()), 2)] for i, k in enumerate('xyz')}, 'rowsAtRestXOfTheLineOrOver': int((r[:, 0] >= a.x_over_mm).sum())}
    if x.shape[1] == 3: d['greatestDifferenceLength'] = round(float(np.linalg.norm(x[m].astype(float) - y[m].astype(float), axis=1).max()), 6)
    if part is not None: d['rowsByPart'] = {str(int(k)): int(v) for k, v in zip(*np.unique(part[m], return_counts=True))}
    return d
out = {'tool': 'pipeline/heads/donnie/tripo/second_builder/head_files_rows_that_differ_by_rest_place.py', 'toolSha256': sha(os.path.abspath(__file__)), 'says': a.says, 'how': __doc__.split('\n\n', 2)[2], 'restXLineMm': a.x_over_mm, 'pairs': {}}
for spec in a.pair:
    name, fs = spec.split('=', 1); fa, fb = fs.split(','); Ja, Ba = glbio.load(fa); Jb, Bb = glbio.load(fb); P = {'base': {'file': os.path.basename(fa), 'sha256': sha(fa), 'bytes': os.path.getsize(fa)}, 'other': {'file': os.path.basename(fb), 'sha256': sha(fb), 'bytes': os.path.getsize(fb)}, 'draws': {}}
    assert len(Ja['meshes']) == len(Jb['meshes']), 'the two files do not hold the same draws'
    tot = {'restEntriesThatDiffer': [], 'shapeEntriesThatDiffer': [], 'indexListsThatDiffer': []}
    for ma, mb in zip(Ja['meshes'], Jb['meshes']):
        pa, pb = ma['primitives'][0], mb['primitives'][0]; rest = glbio.acc(Ja, Ba, pa['attributes']['POSITION']).astype(float); part = glbio.acc(Ja, Ba, pa['attributes']['_PART']).reshape(len(rest), -1).max(axis=1) if '_PART' in pa['attributes'] else None
        D = {'points': int(len(rest)), 'holdsPart': part is not None, 'rest': {}, 'shapes': {}}
        for k in pa['attributes']:
            r = rows(glbio.acc(Ja, Ba, pa['attributes'][k]), glbio.acc(Jb, Bb, pb['attributes'][k]), rest, part)
            if r: D['rest'][k] = r; tot['restEntriesThatDiffer'].append(ma['name'] + '.' + k)
        ia, ib = glbio.acc(Ja, Ba, pa['indices']), glbio.acc(Jb, Bb, pb['indices']); D['indexListTheSame'] = bool(ia.shape == ib.shape and (ia == ib).all())
        if not D['indexListTheSame']: tot['indexListsThatDiffer'].append(ma['name'])
        names = ma.get('extras', {}).get('targetNames', []); D['shapesInAll'] = len(pa.get('targets', []))
        for i, (ta, tb) in enumerate(zip(pa.get('targets', []), pb.get('targets', []))):
            for k in ta:
                r = rows(glbio.acc(Ja, Ba, ta[k]), glbio.acc(Jb, Bb, tb[k]), rest, part)
                if r: n = '%s.%s' % (names[i] if i < len(names) else i, k); D['shapes'][n] = r; tot['shapeEntriesThatDiffer'].append(ma['name'] + '.' + n)
        P['draws'][ma['name']] = D
    qa, qb = pics(Ja, Ba), pics(Jb, Bb); P['picturesThatDiffer'] = sorted(k for k in set(qa) | set(qb) if qa.get(k) != qb.get(k)); P['inAll'] = tot; out['pairs'][name] = P
    print(name, 'rest entries that differ', tot['restEntriesThatDiffer'], '| shape entries', tot['shapeEntriesThatDiffer'], '| index lists', tot['indexListsThatDiffer'], '| pictures', P['picturesThatDiffer'])
    for dn, D in P['draws'].items():
        for kind in ('rest', 'shapes'):
            for k, r in D[kind].items(): print('  ', dn, k, json.dumps(r))
root = subprocess.run(['git', 'rev-parse', '--show-toplevel'], capture_output=True, text=True, cwd=os.path.dirname(os.path.abspath(__file__))).stdout.strip()
if root: out['checkout'] = {'commit': subprocess.run(['git', 'rev-parse', 'HEAD'], capture_output=True, text=True, cwd=root).stdout.strip(), 'filesThatDifferFromTheCommit': len([l for l in subprocess.run(['git', 'status', '--porcelain'], capture_output=True, text=True, cwd=root).stdout.splitlines() if l.strip()])}
json.dump(out, open(a.out, 'w'), indent=1); json.load(open(a.out))
