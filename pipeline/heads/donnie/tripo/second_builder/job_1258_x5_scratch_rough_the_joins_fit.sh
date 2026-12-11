#!/bin/bash
# job 1258 (second builder; B6233 (1), row (b) of the hairline's page: THE FIT): the mouth's fit of the joined line's tip 0743e0b4
# (/tmp/w/j3, its pipeline/mouth; nothing of that tree changed) on the scratch rough of rule x5 (a8b7eb27), by
# fit_a_trial_pair_on_a_tree_of_the_mouths.sh as it stands; then the lines of its fit report that differ from the standing rough's
# (w7.j3.fit.rough.json, job 1200), the fitted files' own counts against the rough's bars, and the bytes that differ between the two
# fitted files. For the gate after it: x5t.n.rough.glb = the fitted x5 rough; x5t.n.film.glb = the standing film fitted (w7.j3.n.film.glb).
# Fitted files go to /dev/shm/f alone. No browser. No head file of the repo changed; nothing named, offered, placed or committed by it.
M=/home/user/workspace/VR-Poker; S=$M/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/b58; mkdir -p $G; L=$G/job_1258.log; F=/dev/shm/f
mt() { TZ=America/Boise date '+%-I:%M:%S %p'; }; say() { echo "$* $(mt)" >> $L; }
D=$(df -m / | tail -1 | awk '{print $4}'); echo "job 1258 start $(mt) free $D MB; main $(cd $M && git rev-parse --short=9 HEAD); j3 $(git -C /tmp/w/j3 rev-parse --short=9 HEAD), $(git -C /tmp/w/j3 status --short -uno | wc -l) files differing" > $L
[ "$D" -ge 2000 ] || { say "STOP: under 2,000 MB"; exit 1; }
[ "$(sha256sum /dev/shm/t/x5.rough.glb | cut -c1-8)" = a8b7eb27 ] || { say "STOP: the scratch rough is not a8b7eb27"; exit 1; }
[ "$(sha256sum $F/w7.j3.n.rough.glb | cut -c1-8)" = 6d6ee6fb ] && [ -f $F/w7.j3.fit.rough.json ] && [ -f $F/w7.j3.n.film.glb ] || { say "STOP: the standing pair fitted by j3 is not there"; exit 1; }
say "x5: $(bash $S/fit_a_trial_pair_on_a_tree_of_the_mouths.sh x5 /tmp/w/j3 j3 rough 2>&1 | tr '\n' ';' | cut -c1-500)"
[ -f $F/x5.j3.n.rough.glb ] || { say "STOP: no fitted x5 rough"; exit 1; }
cp $F/x5.j3.n.rough.glb $F/x5t.n.rough.glb; cp $F/w7.j3.n.film.glb $F/x5t.n.film.glb
for t in rough film; do say "x5t $t fitted $(sha256sum $F/x5t.n.$t.glb | cut -c1-8) $(wc -c < $F/x5t.n.$t.glb) B; standing fitted $(sha256sum $F/w7.j3.n.$t.glb | cut -c1-8) $(wc -c < $F/w7.j3.n.$t.glb) B"; done
cd $S
python3 -B fit_reports_lines_that_differ.py --standing $F/w7.j3.fit.rough.json --trial $F/x5.j3.fit.rough.json --says "the join's fit (0743e0b4) on the scratch rough of rule x5 (a8b7eb27) against the standing rough (0ede6f9a); a read; nothing named, offered or placed" --out $G/x5_fit_lines_that_differ_rough.json > $G/x5_fit_lines.txt 2>&1; say "fit lines exit $?"
python3 -B head_files_counts_against_the_files_bars.py --file standing_fitted=rough,$F/w7.j3.n.rough.glb --file x5_fitted=rough,$F/x5.j3.n.rough.glb --says "the standing rough and the scratch rough of rule x5, each fitted by the join's fit (0743e0b4); a read" --out $G/x5_fitted_files_counts_against_the_files_bars.json >> $L 2>&1; say "counts exit $?"
python3 -B - $F/w7.j3.n.rough.glb $F/x5.j3.n.rough.glb >> $L 2>&1 <<'PY'
import sys
a = open(sys.argv[1], 'rb').read(); b = open(sys.argv[2], 'rb').read()
print('  fitted standing rough against fitted x5 rough: bytes', len(a), len(b), '; bytes that differ', (sum(1 for x, y in zip(a, b) if x != y) if len(a) == len(b) else 'lengths differ'))
PY
find $S/.. -name __pycache__ -exec rm -rf {} + 2>/dev/null
say "j3 after: $(git -C /tmp/w/j3 status --short -uno | wc -l) files differing; free $(df -m / | tail -1 | awk '{print $4}') MB; done"
