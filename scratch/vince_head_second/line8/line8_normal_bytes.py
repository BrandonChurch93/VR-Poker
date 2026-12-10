#!/usr/bin/env python3
"""line8_normal_bytes.py -- run in the head's tree. A SUM BY FILES ALONE (lead's B5783 (5)): no make, no draw, no file written.
The bytes a NORMAL row in the shapes would add on each tier against the tier's cap. The glb is read, its JSON is given the new
accessors in memory, serialised as the file serialises it (compact, as fit_head.py wrote it: checked equal on the standing JSON) and
its length is summed with the new binary rows; nothing is written.
A row: one sparse accessor a shape (float32 VEC3 over nothing), K points: 2 B a point of index (uint16, padded to 4) and 12 B a point
of value, two bufferViews, one accessor, and "NORMAL": n in the shape's target. A shape that carries no row points at ONE shared
accessor of one point holding (0, 0, 0): the loader (three's GLTFLoader, addMorphTargets) gives a shape without NORMAL the REST
normal as its move as soon as any shape has one, so every one of the 68 shapes must name an accessor.
"""
import sys, json, re, struct
sys.dont_write_bytecode = True; sys.path.insert(0, 'pipeline/heads/vince/tripo')
import numpy as np, mouth_read as mr
CAP = 10_000_000  # config/showcase.json budgets.site.largestFileMb 10 (= repo.hostedFileMaxMb), 1 MB = 1,000,000 B
still = json.load(open('pipeline/heads/vince/tripo/scratch/dark_line.onf4a01da7.json'))['shapes']; nz = [k for k, v in still.items() if v]
log = open(sys.argv[1]).read()  # the print of row_b_read.sh: the band's points and their degrees

def size(tier, K, S):
    b = open('public/assets/men/vince-head.%s.glb' % tier, 'rb').read(); jl = struct.unpack_from('<I', b, 12)[0]; j = json.loads(b[20:20 + jl]); bl = struct.unpack_from('<I', b, 20 + jl)[0]
    assert json.dumps(j, separators=(',', ':'), ensure_ascii=False).encode() == b[20:20 + jl].rstrip(b' ')
    hm = [m for m in j['meshes'] if m.get('name') == 'head'][0]; p = hm['primitives'][0]; n = j['accessors'][p['attributes']['POSITION']]['count']; add = 0
    def acc(k):
        nonlocal add
        ib = k * 2; i_off = bl + add; add += ib + (-ib) % 4; v_off = bl + add; add += k * 12
        j['bufferViews'] += [{'buffer': 0, 'byteOffset': i_off, 'byteLength': ib}, {'buffer': 0, 'byteOffset': v_off, 'byteLength': k * 12}]
        j['accessors'].append({'componentType': 5126, 'count': n, 'type': 'VEC3', 'sparse': {'count': k, 'indices': {'bufferView': len(j['bufferViews']) - 2, 'componentType': 5123}, 'values': {'bufferView': len(j['bufferViews']) - 1}}})
        return len(j['accessors']) - 1
    zero = acc(1) if S < len(p['targets']) else None
    for i, t in enumerate(p['targets']): t['NORMAL'] = acc(K) if i < S else zero
    j['buffers'][0]['byteLength'] = bl + add
    s = json.dumps(j, separators=(',', ':'), ensure_ascii=False).encode(); nj = len(s) + (-len(s)) % 4
    return 12 + 8 + nj + 8 + bl + add, len(b), nj - jl, add

print("the test's still (dark_line.onf4a01da7.json): shapes with a weight: %d" % len(nz))
for tier in ('film', 'rough'):
    rb = json.loads(re.search(r'RB %s \| (\[\[.*?\]\])' % tier, log).group(1)); g = mr.load('public/assets/men/vince-head.%s.glb' % tier); h = g['head']
    P = np.asarray(h['P']); tri = np.asarray(h['T']).reshape(-1, 3); key = {}; grp = np.zeros(len(P), int)
    for i, p in enumerate(map(tuple, np.round(P, 7))): grp[i] = key.setdefault(p, i)
    old = len(open('public/assets/men/vince-head.%s.glb' % tier, 'rb').read())
    print('%s: %d B as placed; cap %d B; spare %d B; %d shapes, %d points' % (tier, old, CAP, CAP - old, len(h['names']), len(P)))
    for label, pts in (('the points over 50 degrees', [int(r[0]) for r in rb if r[1] > 50]), ('the points over 20 degrees', [int(r[0]) for r in rb if r[1] > 20])):
        gs = set(grp[pts].tolist()); m = np.isin(grp[tri], list(gs)).any(1); ring = sorted(set(np.nonzero(np.isin(grp, list(set(grp[tri[m]].ravel().tolist()))))[0].tolist()))
        mv = [k for k, tg in zip(h['names'], h['targets']) if np.abs(np.asarray(g['acc'](tg['POSITION']))[ring]).max() > 0]; inStill = [k for k in mv if k in nz]
        K = len(pts); print('  %s: %d %s; their triangles hold %d points; shapes that move a point of those triangles: %d of 68; of them in the still: %d' % (label, K, pts if K < 4 else '', len(ring), len(mv), len(inStill)))
        for what, S in (('ONE shape alone', 1), ("the still's shapes that move them", len(inStill)), ('every shape that moves them', len(mv)), ('all 68 shapes', 68)):
            new, _, dj, db = size(tier, K, S)
            print('    rows of %2d point(s) in %2d shape(s) (%s), the other %2d on the one shared row of nothing: +%6d B (JSON +%5d, BIN +%5d) -> %9d B; spare after %8d B: %s' % (K, S, what, 68 - S, new - old, dj, db, new, CAP - new, 'under the cap' if new <= CAP else 'OVER the cap by %d B' % (new - CAP)))
