#!/bin/bash
# job 1143 (second builder; a read after the joined line's tip moved to 3d532969; no build, no head file changed): PART 1 of job 1091 on the
# scratch tree /tmp/w/j3, which now stands at 3d532969: pipeline/heads/donnie/head.test.mjs and pipeline/heads/donnie/tripo/shapes.test.mjs as
# they stand at the main tree's commit are laid there with pipeline/heads/donnie/donnie.json as files git does not track, run by the unit project
# and taken away again (head.test reads the tip's own pair in public/assets/men; shapes.test reads my folder of the main tree). Then each row's
# word is set beside job 1091's on bfa3d3fa (/dev/shm/g/b8/unit.tip.json). No test is changed, skipped or given more time.
M=/home/user/workspace/VR-Poker; S=$M/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/b25; mkdir -p $G; L=$G/job1143.log
mt() { TZ=America/Boise date '+%-I:%M:%S %p'; }
say() { echo "$* $(mt)" >> $L; }
echo "job 1143 start $(mt) free $(df -m / | tail -1 | awk '{print $4}') MB; main $(cd $M && git rev-parse --short=9 HEAD); j3 $(cd /tmp/w/j3 && git rev-parse --short=9 HEAD), $(cd /tmp/w/j3 && git status --short | wc -l) files differing" > $L
U="pipeline/heads/donnie/head.test.mjs pipeline/heads/donnie/tripo/shapes.test.mjs"
cd /tmp/w/j3 || exit 1
[ "$(git rev-parse --short=8 HEAD)" = 3d532969 ] || { say "STOP: j3 is not at 3d532969"; exit 1; }
for f in pipeline/heads/donnie/head.test.mjs pipeline/heads/donnie/donnie.json pipeline/heads/donnie/tripo/shapes.test.mjs; do [ -e $f ] && { say "STOP: $f stands in j3 already"; exit 1; }; cp $M/$f $f; done
s=$(date +%s); DONNIE_HEAD_DIR=$M/pipeline/heads/donnie/tripo npx vitest run --project unit $U --reporter=json --outputFile=$G/unit.tip_3d532969.json > $G/unit.tip_3d532969.txt 2>&1; e=$?
say "unit files on the tip j3 at 3d532969 exit $e $(( $(date +%s) - s )) s"
rm -f pipeline/heads/donnie/head.test.mjs pipeline/heads/donnie/donnie.json pipeline/heads/donnie/tripo/shapes.test.mjs
say "j3 after: differ $(git status --short | wc -l)"
python3 -B - $G/unit.tip_3d532969.json /dev/shm/g/b8/unit.tip.json $G/unit_rows_3d532969_beside_bfa3d3fa.json >> $L 2>&1 <<'PY'
import json, sys
def rows(p):
    d = json.load(open(p)); r = {}
    for t in d['testResults']:
        f = t['name'].split('/pipeline/')[-1]
        for a in t['assertionResults']: r[f + ' :: ' + a['fullName']] = a['status']
    return d, r
dn, n = rows(sys.argv[1]); do, o = rows(sys.argv[2])
tot = lambda d: dict(rows=d['numTotalTests'], passed=d['numPassedTests'], failed=d['numFailedTests'], skipped=d['numPendingTests'])
other = sorted(k for k in set(n) | set(o) if n.get(k) != o.get(k))
out = dict(at3d532969=tot(dn), atBfa3d3fa=tot(do), rowsWhoseWordDiffers=[dict(row=k, at3d532969=n.get(k), atBfa3d3fa=o.get(k)) for k in other])
json.dump(out, open(sys.argv[3], 'w'), indent=1)
print('  at 3d532969', out['at3d532969']); print('  at bfa3d3fa', out['atBfa3d3fa']); print('  rows whose word differs', len(other))
for k in other[:10]: print('   ', n.get(k), 'was', o.get(k), ':', k[:150])
PY
say "done"
