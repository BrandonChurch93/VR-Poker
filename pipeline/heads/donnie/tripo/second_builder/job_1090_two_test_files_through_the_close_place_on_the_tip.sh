#!/bin/bash
# job 1090 (second builder; B5878 (2)(a), Dec 10): the two test files that read Donnie through the light's close place
# (tests/world.eye.knee.test.ts, tests/world.donnie.sockets.test.ts), run as they stand on the joined tip bfa3d3fa in my
# scratch tree /tmp/w/j3 with the tip's own pair of head files. Nothing laid, no file changed, no limit changed; one
# file at a time by the browser project. Rows are written to /dev/shm/g/b7/t1090.NAME.json and a short log.
T=/tmp/w/j3; G=/dev/shm/g/b7; L=$G/t1090.log; cd $T || exit 1
mt() { TZ=America/Boise date '+%-I:%M:%S %p'; }
fr() { df -m / | tail -1 | awk '{print $4}'; }
echo "tree $T tip $(git rev-parse HEAD) differ $(git status --short -uno | wc -l) free $(fr) MB start $(mt)" > $L
echo "pair rough $(sha256sum public/assets/men/donnie-head.rough.glb | cut -c1-8) film $(sha256sum public/assets/men/donnie-head.film.glb | cut -c1-8)" >> $L
for f in tests/world.eye.knee.test.ts tests/world.donnie.sockets.test.ts; do
  if [ $(fr) -lt 2000 ]; then echo "STOP under the disk floor: $(fr) MB before $f" >> $L; break; fi
  n=$(basename $f .test.ts); s=$(date +%s)
  npx vitest run --project browser $f --reporter=json --outputFile=$G/t1090.$n.json > $G/t1090.$n.txt 2>&1; e=$?
  echo "$f exit $e $(( $(date +%s) - s )) s end $(mt)" >> $L
  python3 -B - $G/t1090.$n.json >> $L 2>&1 <<'PY'
import json, sys
try:
    d = json.load(open(sys.argv[1]))
    print('  rows', d['numTotalTests'], 'passed', d['numPassedTests'], 'failed', d['numFailedTests'], 'skipped', d['numPendingTests'])
    for t in d['testResults']:
        for a in t['assertionResults']:
            print('  ', a['status'].upper() + ':', a['fullName'][:150])
            for m in a.get('failureMessages', [])[:2]:
                print('      ', m.split('\n')[0][:220])
except Exception as x:
    print('  no json:', x)
PY
done
echo "differ after $(git status --short -uno | wc -l) free $(fr) MB done $(mt)" >> $L
