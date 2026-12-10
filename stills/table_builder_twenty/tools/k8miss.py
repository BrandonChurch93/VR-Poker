# K8's row, the misses of (5a) and (5b) printed one by one (the lead's B5667): a reading tool of
# table_builder_twenty's, no bar. usage: k8miss.py <seed> <line> <trial>; reads /tmp/k8under2.<tree>.s<seed>.txt
# (zz_k8under2: for every tick on which a card's row differs between the trees, on each tree the card's place seen
# from above, its turn, its height, where it is, the money under its MIDDLE and the money under ANY PART of it).
import sys, re
seed, L, T = sys.argv[1:4]
def load(tree):
    d = {}
    for line in open(f'/tmp/k8under2.{tree}.s{seed}.txt'):
        m = re.match(r'(\d+) (\S+) xz (\S+ \S+) q (\S+ \S+ \S+ \S+) y (\S+) (\S+) \| money under its middle (\d+): ?(.*?) \| money under any part of it (\d+): ?(.*)', line.rstrip('\n'))
        if m: d[(m.group(2), int(m.group(1)))] = dict(xz=m.group(3), q=m.group(4), y=m.group(5), where=m.group(6), mid=m.group(8).strip(), part=m.group(10).strip())
    return d
a, b = load(L), load(T)
keys = sorted(set(a) & set(b), key=lambda k: (int(k[0].split('.')[1]), k[1]))
def top(s):
    if not s: return 'none'
    items = [(float(i.rsplit(' ', 1)[1]), i) for i in s.split('; ')]
    return f'{len(items)} pieces, the highest {max(items)[1]}'
def only(x, y):
    X, Y = set(x.split('; ')) - {''}, set(y.split('; ')) - {''}
    return '; '.join(sorted(X - Y)) or 'none', '; '.join(sorted(Y - X)) or 'none'
print(f'K8MISS seed {seed}, the line {L} against the trial {T}: every tick on which a card\'s row differs: {len(keys)} card-ticks. Places in mm from the table\'s middle, seen from above (x, z); heights in mm.')
missA = [k for k in keys if a[k]['mid'] == b[k]['mid']]
print(f'(5a) MISSES: {len(missA)} card-ticks on which the card\'s row differs and the money under its MIDDLE is the same on both trees.')
prev = None
for k in missA:
    x, y = a[k], b[k]
    if prev is None or prev[0] != k[0] or prev[1] != k[1] - 1 or a[prev]['mid'] != x['mid']:
        print(f'  {k[0]} from tick {k[1]}: under its middle on both trees: {top(x["mid"])}' + (f' ({x["mid"]})' if x['mid'] else ''))
    lo, to = only(x['part'], y['part'])
    same = x['xz'] == y['xz'] and x['q'] == y['q']
    print(f'    tick {k[1]} {k[0]}: line at ({x["xz"].replace(" ", ", ")}) turn ({x["q"]}) height {x["y"]} {x["where"]}; trial at ({y["xz"].replace(" ", ", ")}) turn ({y["q"]}) height {y["y"]} {y["where"]}; place and turn {"the same" if same else "NOT the same"}; under another part of the card, on the line only: {lo}; on the trial only: {to}')
    prev = k
runs = []
for k in keys:
    if runs and runs[-1][-1][0] == k[0] and runs[-1][-1][1] == k[1] - 1: runs[-1].append(k)
    else: runs.append([k])
badstart = [r for r in runs if a[r[0]]['mid'] == b[r[0]]['mid']]
moved = [k for k in keys if a[k]['xz'] != b[k]['xz'] or a[k]['q'] != b[k]['q']]
print(f'(5b) MISSES: runs {len(runs)}; runs that begin on a tick with the money under the card\'s middle the same on both trees: {len(badstart)}; card-ticks with the place seen from above or the turn not the same: {len(moved)}.')
for r in badstart:
    k = r[0]; x, y = a[k], b[k]; lo, to = only(x['part'], y['part'])
    print(f'  run of {len(r)} ticks, {k[0]} from tick {k[1]} to {r[-1][1]}: under its middle line: {top(x["mid"])}; trial: {top(y["mid"])}; under another part, on the line only: {lo}; on the trial only: {to}')
for k in moved:
    x, y = a[k], b[k]
    dx = float(y['xz'].split()[0]) - float(x['xz'].split()[0]); dz = float(y['xz'].split()[1]) - float(x['xz'].split()[1])
    print(f'  tick {k[1]} {k[0]}: line at ({x["xz"].replace(" ", ", ")}) turn ({x["q"]}) height {x["y"]} {x["where"]}; trial at ({y["xz"].replace(" ", ", ")}) turn ({y["q"]}) height {y["y"]} {y["where"]}; the trial\'s place {(dx*dx+dz*dz)**0.5:.3f} mm from the line\'s; under its middle line: {top(x["mid"])}; trial: {top(y["mid"])}')
