#!/bin/bash
# print_lips_measured_with_a_trial_laid.sh TREE OUTDIR K [K ..] (B4920 (4)): is the join's row "Donnie: lips.measured.json is what
# is read from his head and body files now" red by a value, or by the head's sha256 alone? In TREE (a scratch worktree of mine at
# the joiner's tip) each trial K's fitted files (/dev/shm/f/K.n.TIER.glb) are laid, the join's own tool (src/scenes/men/holds.tool.ts)
# is run as the join runs it, what it wrote is copied out, and every file it changed is put back by name. Then the copies are
# compared with the join's records, entry by entry. Nothing of the join's is changed; nothing is landed or named.
T=${1:?TREE}; O=${2:?OUTDIR}; shift; shift; mkdir -p $O; L=$O/log.txt; cd $T || exit 1
echo "tree $T tip $(git rev-parse HEAD), differ $(git status --short -uno | wc -l)" > $L
cp src/scenes/men/lips.measured.json $O/record.lips.json; cp src/scenes/men/holds.measured.json $O/record.holds.json
for K in "$@"; do
  for t in rough film; do cp /dev/shm/f/$K.n.$t.glb public/assets/men/donnie-head.$t.glb; done
  echo "$K laid: rough $(sha256sum public/assets/men/donnie-head.rough.glb | cut -c1-8) film $(sha256sum public/assets/men/donnie-head.film.glb | cut -c1-8)" >> $L
  npx tsx src/scenes/men/holds.tool.ts > $O/$K.tool.txt 2>&1; echo "$K tool exit $?" >> $L
  cp src/scenes/men/lips.measured.json $O/$K.lips.json; cp src/scenes/men/holds.measured.json $O/$K.holds.json
  C=$(git status --short -uno | awk '{print $2}'); echo "$K changed: $(echo $C)" >> $L
  for f in $C; do git checkout HEAD -- "$f"; done
  echo "$K put back, differ $(git status --short -uno | wc -l)" >> $L
done
python3 - "$O" "$@" > $O/print.txt 2>&1 <<'PY'
import json, sys
O = sys.argv[1]; out = {'tool': 'pipeline/heads/donnie/tripo/second_builder/print_lips_measured_with_a_trial_laid.sh', 'what': "the join's lips.measured.json and holds.measured.json as the join's tool writes them with each trial's fitted pair laid, against the join's records: the leaves that differ under donnie", 'trials': {}}
def leaves(a, b, path, acc):
    if isinstance(a, dict) and isinstance(b, dict):
        for k in sorted(set(a) | set(b)): leaves(a.get(k), b.get(k), path + [k], acc)
    elif isinstance(a, list) and isinstance(b, list) and len(a) == len(b):
        for i, (x, y) in enumerate(zip(a, b)): leaves(x, y, path + [str(i)], acc)
    elif a != b: acc.append({'at': '.'.join(path), 'record': a, 'now': b})
for K in sys.argv[2:]:
    T = {}
    for name in ('lips', 'holds'):
        rec = json.load(open('%s/record.%s.json' % (O, name))); now = json.load(open('%s/%s.%s.json' % (O, K, name))); acc = []
        leaves(rec, now, [], acc); d = [x for x in acc if 'donnie' in x['at'].lower()]; sha = [x for x in d if isinstance(x['record'], str) and len(x['record']) == 64]
        T[name] = {'leavesThatDiffer': len(acc), 'ofThemUnderDonnie': len(d), 'ofThoseASha256': len(sha), 'ofThoseAValue': len(d) - len(sha), 'theLeaves': d[:60]}
        print(K, name, 'leaves that differ', len(acc), 'under donnie', len(d), 'a sha256', len(sha), 'a value', len(d) - len(sha))
        for x in d[:12]: print('   ', x['at'], str(x['record'])[:40], '|', str(x['now'])[:40])
    out['trials'][K] = T
json.dump(out, open(O + '/lips_measured_with_a_trial_laid.json', 'w'), indent=1); json.load(open(O + '/lips_measured_with_a_trial_laid.json'))
PY
echo "done $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L
