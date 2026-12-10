# K8's row, the cause of (5a) and (5b) in numbers: a reading tool of table_builder_twenty's, no bar.
# usage: k8part.py <seed> <line> <trial>; reads /tmp/k8under2.<tree>.s<seed>.txt (zz_k8under2): for every tick on
# which a card's row differs between the trees, the money under the card's MIDDLE and under ANY PART of the card.
import sys, re, collections
seed, L, T = sys.argv[1:4]
def load(tree):
    d = {}
    for line in open(f'/tmp/k8under2.{tree}.s{seed}.txt'):
        m = re.match(r'(\d+) (\S+) xz (\S+ \S+) q (\S+ \S+ \S+ \S+) y (\S+) (\S+) \| money under its middle (\d+): ?(.*?) \| money under any part of it (\d+): ?(.*)', line.rstrip('\n'))
        if m: d[(m.group(2), int(m.group(1)))] = dict(xz=m.group(3), q=m.group(4), y=float(m.group(5)), where=m.group(6), mid=m.group(8).strip(), part=m.group(10).strip())
    return d
a, b = load(L), load(T)
keys = sorted(set(a) & set(b), key=lambda k: (k[0], k[1]))
n = len(keys); c = collections.Counter(); runs = collections.Counter(); prev = None; run_kind = None; rows = []
for k in keys:
    x, y = a[k], b[k]
    mid = x['mid'] != y['mid']; part = x['part'] != y['part']
    air = x['where'] == 'air' and y['where'] == 'air'
    none = x['part'] == '' and y['part'] == ''
    kind = 'money under its middle differs' if mid else 'money under another part of it differs' if part else 'no money under any part of it on either tree, in the air on both' if (none and air) else 'no money under any part of it on either tree, not in the air on both' if none else 'the same money under it on both trees'
    c[kind] += 1
    new = prev is None or prev[0] != k[0] or prev[1] != k[1] - 1
    if new: runs[kind] += 1; rows.append(f'  run: {k[0]} from tick {k[1]}: {kind}; height line {x["y"]:.3f} trial {y["y"]:.3f} mm ({x["where"]}/{y["where"]})')
    prev = k
print(f'K8PART seed {seed}, line {L} against trial {T}: card-ticks that differ {n}')
for kind, v in c.most_common(): print(f'  {v} card-ticks: {kind}')
print(f'  runs {sum(runs.values())}, by what lies under the card on the run\'s first tick: {dict(runs)}')
for r in rows: print(r)
dy = [abs(a[k]['y'] - b[k]['y']) for k in keys]
print(f'  the most a card\'s height differs on such a tick: {max(dy):.3f} mm; place from above or turn not the same: {sum(1 for k in keys if a[k]["xz"] != b[k]["xz"] or a[k]["q"] != b[k]["q"])} card-ticks')
