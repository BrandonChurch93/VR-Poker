# one row a thing: shapes before/after, the shop's line (joiner's count) after, pixels that differ at the seat and 3x
import json, sys, os, subprocess
from PIL import Image
import numpy as np
B = sys.argv[1] if len(sys.argv) > 1 else '/tmp/b656/B_rough'
A = '/tmp/b656/before_rough'
order = ['camera','darts','lighter','glass','whiskey_bottle','peanuts','hairspray','extinguisher','tonic','beer','flare','firecrackers','bottle_rocket','clippers','boombox','dice','quarters','ball']
def diff(a, b):
    x = np.asarray(Image.open(a).convert('RGBA')).astype(int); y = np.asarray(Image.open(b).convert('RGBA')).astype(int)
    m = np.abs(x - y).max(axis=2); n = int((m > 0).sum())
    r = {'differ': n, 'of': int(m.size), 'largestStep': int(m.max())}
    if n:
        ys, xs = np.nonzero(m); r['box'] = [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())]; r['over4'] = int((m > 4).sum())
    return r
def shapes(rec):
    d = json.load(open(rec)); ms = [m for m in d['shop']['meshes'] if m['underThings'] and m['seen']]
    return {'shapes': len(ms), 'casting': sum(1 for m in ms if m['castShadow']), 'triangles': int(sum(m['triangles'] for m in ms)), 'commit': d['commit']}
out = {}
for t in order:
    r = {}
    for v in ['seat', '3x']:
        a = f'{A}/{t}_{v}_rough.png'; b = f'{B}/{t}_{v}_rough.png'
        if os.path.exists(a) and os.path.exists(b): r[v] = diff(a, b)
    if os.path.exists(f'{A}/{t}_seat_rough.png.record.json'): r['before'] = shapes(f'{A}/{t}_seat_rough.png.record.json')
    if os.path.exists(f'{B}/{t}_seat_rough.png.record.json'): r['after'] = shapes(f'{B}/{t}_seat_rough.png.record.json')
    dl = f'{B}/{t}.drawlines.run.txt'
    if os.path.exists(dl):
        for line in open(dl):
            if line.startswith('rough '): r['wholeFrame'] = line.split('the whole frame ')[1].split(';')[0]
            s = line.strip().lstrip('! ')
            if s.startswith('shop  '): r['shopLine'] = ' '.join(s.split()[1:4]); r['shopOver'] = 'OVER' in line
    out[t] = r
json.dump(out, open(f'{B}/_summary.json', 'w'), indent=1)
for t, r in out.items():
    print(t.ljust(15), 'shapes', r.get('before', {}).get('shapes'), '->', r.get('after', {}).get('shapes'), 'cast', r.get('after', {}).get('casting'), '| shop', r.get('shopLine'), '| frame', r.get('wholeFrame'), '| seat', r.get('seat', {}).get('differ'), 'step', r.get('seat', {}).get('largestStep'), '| 3x', r.get('3x', {}).get('differ'), 'step', r.get('3x', {}).get('largestStep'), r.get('3x', {}).get('box', ''))
