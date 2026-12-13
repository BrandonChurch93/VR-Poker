#!/usr/bin/env python3
"""px_b7557.py (B7557 (4) (a) and (d); WORDS_b7557.md pushed first; pushed before it runs; run ONCE; by file: my own print of b7552 and the four stills kept in /dev/shm/mi/b7552/draw; no page).
It names no cause and no mesh under a px: no still tells that."""
import json, os, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); P = os.path.join(HERE, '..', 'b7552', 'out', 'print_rough.json'); D = '/dev/shm/mi/b7552/draw'
r = json.load(open(P)); cells = {c['key'][0]: c for c in r['cells']}
print("==== (a) the 9 meshes as the page held them before OFF (my print of b7552, key nine)")
for m in r['nine']['the9']: print(f"   {m['of']} | {m['name']}: casts {m['casts']}, culled by its box {m['culled']}, skinned {m['skinned']}, shapes {m['shapes']}, triangles {m['triangles']:g}")
for k, lab in (('1', 'OFF'), ('2', 'ON')):
    cs = cells[k].get('castersAfter') or {}; print(f"==== every mesh that casts after {lab}: {len(cs)}")
    for key, v in sorted(cs.items()): print(f"   {key}: culled by its box {v['culled']}, skinned {v['skinned']}, triangles {v['triangles']}, range {v['range']}, instances {v['instances']}, visible {v['visible']}{', more of the name ' + str(v['more']) if v.get('more') else ''}")
rows = (cells['2'].get('byMapAndMesh') or {}).get('rows') or {}
print("==== ON: the 9 by map: asked or not (a mesh not asked made no call of its hook in that map)")
for m in r['nine']['the9']:
    line = []
    for mp in ('lamp', 'man-top-sal', 'man-top-vince', 'man-top-donnie'):
        v = rows.get(f"{mp}|{m['of']}|{m['name']}"); line.append(f"{mp}: " + ('not asked' if not v else f"asked {v['asks']}, drawn {v['draws']}"))
    print(f"   {m['of']} | {m['name']} (culled by its box {m['culled']}): " + '; '.join(line))
print("==== (d) the px that differ between ON and HEADS ALONE")
L = lambda a: 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
A = {k: np.asarray(Image.open(f"{D}/rough_f46_c1_seat.{n}.png").convert('RGB')).astype(int) for k, n in (('off', 'plain'), ('on', 'shadow'), ('he', 'heads'))}
d = np.abs(A['on'] - A['he']).max(axis=2) > 0; n = int(d.sum()); ys, xs = np.nonzero(d)
print(f"   px that differ: {n}; columns {xs.min()} to {xs.max()}, rows {ys.min()} to {ys.max()}")
lo, lh, lf = L(A['on'])[d], L(A['he'])[d], L(A['off'])[d]
print(f"   of them, HEADS ALONE lighter than ON: {int((lh > lo).sum())}; darker: {int((lh < lo).sum())}; the same Lum: {int((lh == lo).sum())}; mean Lum ON {lo.mean():.2f}, HEADS ALONE {lh.mean():.2f}, OFF {lf.mean():.2f}")
same_off = (np.abs(A['he'] - A['off']).max(axis=2) == 0); print(f"   of them, HEADS ALONE holds OFF's bytes: {int((d & same_off).sum())}; ON holds OFF's bytes: {int((d & (np.abs(A['on'] - A['off']).max(axis=2) == 0)).sum())}")
don = np.abs(A['on'] - A['off']).max(axis=2) > 0; dhe = np.abs(A['he'] - A['off']).max(axis=2) > 0
for lab, q in (('ON against OFF', don), ('HEADS ALONE against OFF', dhe)):
    yy, xx = np.nonzero(q); print(f"   over the whole still, {lab}: px that differ {int(q.sum())}" + (f"; columns {xx.min()} to {xx.max()}, rows {yy.min()} to {yy.max()}" if len(xx) else ''))
# groups: px joined where they lie within 6 px of each other (a grid of 6 px cells, joined by 8 neighbours)
cell = {}
for y, x in zip(ys.tolist(), xs.tolist()): cell.setdefault((y // 6, x // 6), []).append((y, x))
seen, groups = set(), []
for c0 in cell:
    if c0 in seen: continue
    stack, g = [c0], []; seen.add(c0)
    while stack:
        cy, cx = stack.pop(); g.extend(cell[(cy, cx)])
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                q = (cy + dy, cx + dx)
                if q in cell and q not in seen: seen.add(q); stack.append(q)
    groups.append(g)
groups.sort(key=len, reverse=True); print(f"   groups (px within 6 px of each other): {len(groups)}")
for i, g in enumerate(groups[:40]):
    gy = np.array([p[0] for p in g]); gx = np.array([p[1] for p in g]); a, b, o = L(A['on'])[gy, gx], L(A['he'])[gy, gx], L(A['off'])[gy, gx]; rgb = A['he'][gy, gx].mean(axis=0)
    print(f"      group {i + 1}: px {len(g)}; columns {gx.min()} to {gx.max()}, rows {gy.min()} to {gy.max()}; Lum ON {a.mean():.1f}, HEADS ALONE {b.mean():.1f}, OFF {o.mean():.1f}; greatest difference {int(np.abs(A['on'][gy, gx] - A['he'][gy, gx]).max())}; mean colour at HEADS ALONE ({rgb[0]:.0f}, {rgb[1]:.0f}, {rgb[2]:.0f}); HEADS ALONE as OFF at {int((np.abs(A['he'][gy, gx] - A['off'][gy, gx]).max(axis=1) == 0).sum())}")
if len(groups) > 40: print(f"      and {len(groups) - 40} more groups, {sum(len(g) for g in groups[40:])} px, not listed")
print("   which mesh lies under a px: NOT READ by this reader; the stills hold colours, not names")
