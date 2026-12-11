#!/bin/bash
# job 1200 (second builder; B6030 (4); a read's set-up): the mouth's fit of the joined line's tip 0743e0b4 (/tmp/w/j3, its pipeline/mouth,
# nothing of that tree changed) on the standing pair (w7: rough 0ede6f9a, film ecafd11e) and on the scratch film of the sixth rule
# (/dev/shm/t/rhf6.film.glb, a4ed93f6), by fit_a_trial_pair_on_a_tree_of_the_mouths.sh, so that the gate reads like with like. Writes
# fitted files to /dev/shm/f alone (never head files of the repo): g6s.n.{rough,film}.glb = the standing pair fitted; g6t.n.film.glb = the
# scratch film fitted, g6t.n.rough.glb = the standing rough fitted (the sixth rule has no rough). Says whether the standing pair fitted
# this way is the pair that stands at public/assets/men on 0743e0b4. No browser. Nothing is committed by this job.
M=/home/user/workspace/VR-Poker; S=$M/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/b39; L=$G/job1200.log; F=/dev/shm/f
mt() { TZ=America/Boise date '+%-I:%M:%S %p'; }; say() { echo "$* $(mt)" >> $L; }
D=$(df -m / | tail -1 | awk '{print $4}'); echo "job 1200 start $(mt) free $D MB; main $(cd $M && git rev-parse --short=9 HEAD); j3 $(git -C /tmp/w/j3 rev-parse --short=9 HEAD), $(git -C /tmp/w/j3 status --short -uno | wc -l) files differing" > $L
[ "$D" -ge 2000 ] || { say "STOP: under 2,000 MB"; exit 1; }
[ "$(sha256sum /dev/shm/t/rhf6.film.glb | cut -c1-8)" = a4ed93f6 ] || { say "STOP: the scratch film is not a4ed93f6"; exit 1; }
say "standing: $(bash $S/fit_a_trial_pair_on_a_tree_of_the_mouths.sh w7 /tmp/w/j3 j3 film rough 2>&1 | tr '\n' ';' | cut -c1-700)"
say "scratch: $(bash $S/fit_a_trial_pair_on_a_tree_of_the_mouths.sh rhf6 /tmp/w/j3 j3 film 2>&1 | tr '\n' ';' | cut -c1-400)"
for t in film rough; do [ -f $F/w7.j3.n.$t.glb ] || { say "STOP: no fitted standing $t"; exit 1; }; cp $F/w7.j3.n.$t.glb $F/g6s.n.$t.glb; done
[ -f $F/rhf6.j3.n.film.glb ] || { say "STOP: no fitted scratch film"; exit 1; }
cp $F/rhf6.j3.n.film.glb $F/g6t.n.film.glb; cp $F/w7.j3.n.rough.glb $F/g6t.n.rough.glb
for k in g6s g6t; do for t in rough film; do say "$k $t fitted $(sha256sum $F/$k.n.$t.glb | cut -c1-8) $(wc -c < $F/$k.n.$t.glb) B"; done; done
for t in rough film; do say "the tip's own $t at public/assets/men: $(sha256sum /tmp/w/j3/public/assets/men/donnie-head.$t.glb | cut -c1-8) $(wc -c < /tmp/w/j3/public/assets/men/donnie-head.$t.glb) B"; done
python3 -B - $F/g6s.n.film.glb $F/g6t.n.film.glb >> $L 2>&1 <<'PY'
import sys
a = open(sys.argv[1], 'rb').read(); b = open(sys.argv[2], 'rb').read()
print('  fitted standing film against fitted scratch film: bytes', len(a), len(b), '; bytes that differ', (sum(1 for x, y in zip(a, b) if x != y) if len(a) == len(b) else 'lengths differ'))
PY
say "j3 after: $(git -C /tmp/w/j3 status --short -uno | wc -l) files differing; free $(df -m / | tail -1 | awk '{print $4}') MB; done"
