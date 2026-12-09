#!/bin/bash
# gate_on_trial_named_in_a_tree.sh TREE K [more test files] : as gate_on_trial_named.sh, with the join's scratch tree given by name (TREE, a worktree of mine at the joiner's tip): the gates (tsc and the join's test files) on trial K's fitted files (/dev/shm/f/K.n.TIER.glb) laid in TREE; K = base lays nothing (the tree as it stands); one job after another; the tree's own files put back after. No test is skipped, weakened or given more time.
T=${1:?TREE}; K=${2:?K}; shift; shift; MORE="$@"; G=/dev/shm/g; L=$G/gates_on_trial_${K}_in_$(basename $T).log.txt; cd $T || exit 1
mt() { TZ=America/Boise date '+%-I:%M:%S %p'; }
fr() { df -m / | tail -1 | awk '{print $4}'; }
echo "tree $T tip $(git rev-parse HEAD), differ $(git status --short -uno | wc -l), skip-worktree $(git ls-files -v | grep -c '^S'), start $(mt) MT, free $(fr) MB" > $L
if [ "$K" != base ]; then for t in rough film; do F=/dev/shm/f/$K.n.$t.glb; echo "fitted $t raw $(sha256sum /dev/shm/t/$K.$t.glb | cut -c1-8) fitted $(sha256sum $F | cut -d' ' -f1) $(wc -c < $F) B" >> $L; cp $F public/assets/men/donnie-head.$t.glb; done; fi
echo "laid: $(git status --short -uno | tr '\n' ' ')" >> $L
s=$(date +%s); npx tsc --noEmit > $G/$K.tsc.txt 2>&1; echo "tsc exit $? $(( $(date +%s) - s )) s" >> $L
for f in pipeline/heads/donnie/tripo/rough_mouth_on_the_join.test.mjs tests/scene.donnie.mouth-neck.test.ts tests/scene.men.holds.test.ts tests/pipeline.mouth.bytes.test.ts tests/table.dealjoin.test.ts tests/shop.economy-stress.test.ts tests/hands.playthrough.test.ts $MORE; do
  n=$(basename $f); s=$(date +%s); npx vitest run $f --reporter=json --outputFile=$G/$K.$n.json > $G/$K.$n.txt 2>&1; e=$?
  echo "$f exit $e $(( $(date +%s) - s )) s rows $(python3 -c "
import json,sys
try:
    d=json.load(open('$G/$K.$n.json')); print(d['numTotalTests'],'passed',d['numPassedTests'],'failed',d['numFailedTests'],'skipped',d['numPendingTests'])
    for t in d['testResults']:
        for a in t['assertionResults']:
            if a['status']!='passed': print('   ', a['status'].upper()+':', a['fullName'][:200])
except Exception as x: print('no json:',x)")" >> $L
done
git checkout HEAD -- public/assets/men/donnie-head.rough.glb public/assets/men/donnie-head.film.glb
echo "gate done $(mt) MT free $(fr) MB, differ after $(git status --short -uno | wc -l), skip-worktree $(git ls-files -v | grep -c '^S')" >> $L
echo done > $G/$K.done
