#!/bin/bash
# A measure, no build: at EVERY step of every row of the record, how many points of the shirt, tie, waistcoat and
# jacket stand inside the head, the least distance shirt to skin and the rim's widest gap (neck_gap.py with `inner
# inhead`, four runs side by side, the rows shared out by their steps).
#
#   bash pipeline/blender/sal/neck_steps.sh [<folder with sal-body.film.glb and record.seated.film.json>] [<out folder>] [<part of a row's name>]
#
# Defaults: out/work/sal and out/work/neck/steps; a third word takes only the rows whose name holds it. MEASURED Dec 2,
# 2026: 8 min 3 s for 5,085 steps on 4 cores with a build beside it. It prints one line of sums; the lines of every
# step are in <out folder>/steps0.txt to steps3.txt. It judges nothing.
set -uo pipefail
cd "$(dirname "$0")/../../.."
D="${1:-out/work/sal}"; O="${2:-out/work/neck/steps}"; ONLY="${3:-}"; mkdir -p "$O"; rm -f "$O"/steps?.txt "$O"/what?.txt
python3 - "$D" "$O" "$ONLY" <<'PY'
import json, sys
ps = [p for p in json.load(open(sys.argv[1] + '/record.seated.film.json'))['actions']['performances'] if sys.argv[3] in p['name']]
lanes, n = [[], [], [], []], [0, 0, 0, 0]
for p in sorted(ps, key=lambda p: -p['steps']):
    i = n.index(min(n))
    lanes[i].append(p)
    n[i] += p['steps']
for i, c in enumerate(lanes):
    open(f'{sys.argv[2]}/what{i}.txt', 'w').write(','.join(f"{p['name']}:{s}" for p in c for s in range(p['steps'])))
print('steps in the four runs:', n)
PY
for i in 0 1 2 3; do
  [ -s "$O/what$i.txt" ] || continue
  ( .tools/blender/blender --background --factory-startup --python pipeline/blender/sal/neck_gap.py -- "$D/sal-body.film.glb" out/work/look/ict_facekit/sal-head.film.glb "$O/steps$i.json" "$(cat "$O/what$i.txt")" "record=$D/record.seated.film.json" inner inhead 2>&1 | grep -E "^ROW|Error|Trace" > "$O/steps$i.txt" ) &
done
wait
python3 - "$O" <<'PY'
import glob, json, sys
d = sys.argv[1]
n, tot = 0, {'shirt': 0, 'tie': 0, 'waistcoat': 0, 'jacket': 0}
rows, least, wid = {k: set() for k in tot}, (99, None), (0, None)
for f in glob.glob(d + '/steps?.txt'):
    for l in open(f):
        if not l.startswith('ROW'):
            print(l.strip())
            continue
        j = json.loads(l[4:])
        n += 1
        for k in tot:
            if j['inHead'][k][0]:
                tot[k] += j['inHead'][k][0]
                rows[k].add(j['performance'])
        if j['shirtToHeadSkinLeastMm'] < least[0]:
            least = (j['shirtToHeadSkinLeastMm'], j['performance'], j['step'])
        if j['all round widest'][0] > wid[0]:
            wid = (j['all round widest'][0], j['all round widest'][1], j['performance'], j['step'])
print('steps read', n, '| points in the head, summed over the steps', tot, '| rows with any', {k: len(v) for k, v in rows.items()},
      '| least shirt to skin, mm, row, step', least, '| widest gap, mm, degrees, row, step', wid)
PY
