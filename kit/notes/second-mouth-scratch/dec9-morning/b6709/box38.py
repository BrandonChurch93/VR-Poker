#!/usr/bin/env python3
"""box38.py <label> <folder of a kept far-dots record> <tier> : see box38.words.txt. Reads; changes nothing."""
import sys, os, json, subprocess
label, folder, tier = sys.argv[1:4]
def count(J, lst):
    J = dict(J); J['px'] = lst; tmp = f'/tmp/l38/tmp.{os.getpid()}.json'; json.dump(J, open(tmp, 'w'))
    o = json.loads(subprocess.run(['python3', '-B', '/tmp/l33/tree/pipeline/mouth/piece_before_skin.py', tmp], capture_output=True, text=True, check=True).stdout); os.remove(tmp)
    return [p for p in o['at'] if p['mm'] < 50]
def ends(l): r = sum(1 for p in l if p['x'] > 600); return f"{len(l)} (right {r}, left {len(l) - r})"
print(f'== {label}: {folder}, {tier}')
for tick in (40, 71, 100, 125):
    J = json.load(open(f'{folder}/{tier}.pose.on.{tick}.json')); kept = [list(map(int, p)) for p in J['px']]
    if not kept: print(f' tick {tick}: the kept list is empty'); continue
    xs = [p[0] for p in kept]; ys = [p[1] for p in kept]; x0, x1, y0, y1 = min(xs) - 25, max(xs) + 25, min(ys) - 25, max(ys) + 25
    seen = {tuple(p) for p in kept}; box = [[x, y] for x in range(x0, x1 + 1) for y in range(y0, y1 + 1) if (x, y) not in seen]
    a = count(J, kept); b = count(J, kept + box); out = [p for p in b if (p['x'], p['y']) not in seen]; tri = {}
    for p in out: tri[p['triangle']] = tri.get(p['triangle'], 0) + 1
    print(f" tick {tick}: list {len(kept)} px, box x {x0}..{x1} y {y0}..{y1} adds {len(box)} px")
    print(f"   on the list:  old rule's near class {ends(a)}; by what the stills draw {ends([p for p in a if not p['backBefore']])}")
    print(f"   list and box: old rule's near class {ends(b)}; by what the stills draw {ends([p for p in b if not p['backBefore']])}")
    print(f"   old rule's near px OUTSIDE the kept list: {ends(out)}; of them with a skin's back before the piece {sum(1 for p in out if p['backBefore'])}; by triangle: " + (', '.join(f'{k} x{v}' for k, v in sorted(tri.items())) or 'none'))
    if out: print('   their px: ' + ' '.join(f"{p['x']},{p['y']}" for p in out[:40]) + (' ...' if len(out) > 40 else ''))
