#!/usr/bin/env python3
"""SCRATCH tri31.py (B6035 (8)): on which triangles of the piece the film's near-class px lie where the piece holds the px's middle. By files: tonight's prints
mid30.<tick>.raw, the kept film pose records, and the two film head files as they lie (old base, wt1). A print; nothing written; no draw. Words: b6035/b6035.8.words.txt."""
import sys, re, json, base64, collections, numpy as np
sys.path.insert(0, '/tmp/t2d/gl'); import glbio
dec = lambda b, ty: np.frombuffer(base64.b64decode(b), ty)
top = {}
for tick in (71, 100):
    blocks = re.split(r'\n(?=px )', open('/tmp/l32/mid30.%d.raw' % tick).read()); tal = collections.Counter(); side = collections.defaultdict(lambda: [0, 0]); nxt = collections.defaultdict(list); n = 0; held = 0
    for b in blocks:
        m = re.match(r'px (\d+),(\d+)', b)
        if not m: continue
        n += 1; x = int(m.group(1)); rows = [l for l in b.split('\n')[1:] if 'drawn by the page' in l]
        if not rows or ' piece ' not in rows[0]: continue
        held += 1; k = int(rows[0].split()[1]); tal[k] += 1; side[k][0 if x < 640 else 1] += 1
        if len(rows) > 1:
            l = rows[1]; kind = 'skin' if ' skin ' in l else 'piece' if ' piece ' in l else 'other'; way = 'back' if 'its back' in l else 'front'; nxt[k].append((kind + ' ' + way, float(re.search(r'([\d.]+) mm behind', l).group(1))))
    print(f'tick {tick}: {n} near-class px read; the piece holds the middle at {held}; on {len(tal)} triangles of the piece:')
    for k, c in tal.most_common():
        kinds = collections.Counter(a for a, _ in nxt[k]); mm = [v for _, v in nxt[k]]
        print(f'   triangle {k}: {c} px (frame left {side[k][0]}, right {side[k][1]}); next the page draws behind it: {", ".join(f"{a} {b}" for a, b in kinds.most_common())}; {min(mm):.2f} to {max(mm):.2f} mm behind, middle {np.median(mm):.2f}')
    top[tick] = [k for k, _ in tal.most_common()]
tris = sorted(set(top[71]) | set(top[100]))
J = json.load(open('/tmp/l31/keep_film/film.pose.on.71.json')); heads = [m for m in J['meshes'] if m.get('part')]
hp = lambda m: int((dec(m['part'], np.float32).round().astype(int)[dec(m['index'], np.uint32).reshape(-1, 3)] != 0).all(1).sum()); head = max(heads, key=hp)
I = dec(head['index'], np.uint32).reshape(-1, 3).astype(int); part = dec(head['part'], np.float32).round().astype(int); rows = sorted(set(I[tris].ravel().tolist()))
print(f'the head mesh the tool reads: {head["name"]}, {len(I)} triangles, {len(part)} points; the piece (no skin point) has {hp(head)} triangles, numbers {np.nonzero((part[I] != 0).all(1))[0].min()} to {np.nonzero((part[I] != 0).all(1))[0].max()}')
print(f'the {len(tris)} triangles named above stand on {len(rows)} points: rows {" ".join(map(str, rows))}; their parts: {sorted(set(part[rows].tolist()))}')
for k in tris: print(f'   triangle {k}: rows {I[k].tolist()}, parts {part[I[k]].tolist()}')
A, bA = glbio.load('/tmp/s113/base.film.glb'); B, bB = glbio.load('/tmp/l11/wt1.film.glb'); a = glbio.read_draw(A, bA, 'head'); b = glbio.read_draw(B, bB, 'head')
Pa, Pb = a['attrs']['POSITION'].astype(float).reshape(-1, 3), b['attrs']['POSITION'].astype(float).reshape(-1, 3)
print(f'the two film files, first primitive of head: old base 1b847a62 {len(Pa)} points, {len(a["idx"])} triangles, {len(a["targets"])} shapes; wt1 f616c3b4 {len(Pb)} points, {len(b["idx"])} triangles, {len(b["targets"])} shapes')
if Pa.shape == Pb.shape and a['idx'].shape == b['idx'].shape:
    same_tri = bool((a['idx'] == b['idx']).all()); same_rec = bool((a['idx'] == I).all()) if a['idx'].shape == I.shape else False
    pk = [k for k in a['attrs'] if 'PART' in k.upper()]; pa = a['attrs'][pk[0]].round().astype(int).ravel() if pk else None; pb_ = b['attrs'][pk[0]].round().astype(int).ravel() if pk else None
    d = np.abs(Pa - Pb).max(1); dif = np.nonzero(d > 1e-7)[0]
    print(f'triangles the same in both files: {same_tri}; the same as the kept record\'s: {same_rec}; parts the same: {bool((pa == pb_).all()) if pk else "no part attribute read"}')
    print(f'points that differ at rest: {len(dif)} (largest {d.max():.4f} in the file\'s own unit)' + (f'; by the part\'s number: {dict(collections.Counter(pa[dif].tolist()))}' if pk and len(dif) else ''))
    ds = np.zeros(len(Pa))
    for ta, tb in zip(a['targets'], b['targets']): ds = np.maximum(ds, np.abs(ta.reshape(-1, 3) - tb.reshape(-1, 3)).max(1))
    print(f'points whose shapes differ: {int((ds > 1e-7).sum())} (largest {ds.max():.4f})')
    hit = [r for r in rows if d[r] > 1e-7 or ds[r] > 1e-7]
    print(f'of the {len(rows)} rows of the named triangles, differing between the two files: {len(hit)}' + (': ' + '; '.join(f'row {r} at rest {d[r]:.4f}, shapes {ds[r]:.4f}' for r in hit) if hit else ''))
    piece_rows = np.nonzero(pa != 0)[0] if pk else np.array([], int); print(f'of the piece\'s {len(piece_rows)} points (part not 0), differing at rest: {int((d[piece_rows] > 1e-7).sum())}; of the skin\'s {len(Pa) - len(piece_rows)}: {int((d > 1e-7).sum()) - int((d[piece_rows] > 1e-7).sum())}')
else: print('the two files do not have the same count of points or triangles: row for row they are not compared here')
