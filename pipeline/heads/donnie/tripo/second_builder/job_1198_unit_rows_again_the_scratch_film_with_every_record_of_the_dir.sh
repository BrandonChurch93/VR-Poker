#!/bin/bash
# job 1198 (second builder; B6030 (4); a read): THE UNIT ROWS AGAIN, as job 1196 but the dir that shapes.test.mjs reads (DONNIE_HEAD_DIR) holds
# every file of pipeline/heads/donnie/tripo by link (job 1196's held the pair and its two .json alone, so shapes.test.mjs could not open its
# records and read 0 rows). head.test.mjs and tripo/shapes.test.mjs as on my tip, in /tmp/w/j2, on the standing pair and on the standing rough
# with the scratch film of the sixth rule (a4ed93f6); the rows whose word differs; the rows not passed with the scratch film. The tree's own
# files are put back after. No test is skipped, weakened or lengthened. No head file of the repo is changed; nothing is committed by this job.
M=/home/user/workspace/VR-Poker; G=/dev/shm/g/b39; mkdir -p $G; L=$G/job1198.log; J=/tmp/w/j2
mt() { TZ=America/Boise date '+%-I:%M:%S %p'; }; say() { echo "$* $(mt)" >> $L; }
F=$(df -m / | tail -1 | awk '{print $4}'); echo "job 1198 start $(mt) free $F MB; main $(cd $M && git rev-parse --short=9 HEAD)" > $L
[ "$F" -ge 2000 ] || { say "STOP: under 2,000 MB"; exit 1; }
cd $J || exit 1
[ "$(git status --short | wc -l)" = 0 ] || { say "STOP: j2 differs before the read"; exit 1; }
say "j2 at $(git rev-parse --short=9 HEAD), 0 files differing"
for f in pipeline/heads/donnie/head.test.mjs pipeline/heads/donnie/donnie.json pipeline/heads/donnie/tripo/shapes.test.mjs; do [ -e $f ] && { say "STOP: $f stands in j2 already"; exit 1; }; done
mkdir -p pipeline/heads/donnie/tripo; for f in pipeline/heads/donnie/head.test.mjs pipeline/heads/donnie/donnie.json pipeline/heads/donnie/tripo/shapes.test.mjs; do cp $M/$f $f; done
U="pipeline/heads/donnie/head.test.mjs pipeline/heads/donnie/tripo/shapes.test.mjs"
for K in standing scratch; do FI=/dev/shm/t/w7.film.glb; [ $K = scratch ] && FI=/dev/shm/t/rhf6.film.glb; X=/dev/shm/u7$K; rm -rf $X; mkdir -p $X
  for f in $M/pipeline/heads/donnie/tripo/*; do [ -f "$f" ] && ln -s "$f" $X/; done; rm -f $X/donnie-head.film.glb $X/donnie-head.rough.glb
  cp /dev/shm/t/w7.rough.glb $X/donnie-head.rough.glb; cp $FI $X/donnie-head.film.glb; say "$K: the dir shapes.test.mjs reads: $(ls $X | wc -l) files, film $(sha256sum $X/donnie-head.film.glb | cut -c1-8)"
  cp /dev/shm/t/w7.rough.glb public/assets/men/donnie-head.rough.glb; cp $FI public/assets/men/donnie-head.film.glb
  say "$K: laid rough $(sha256sum public/assets/men/donnie-head.rough.glb | cut -c1-8) film $(sha256sum public/assets/men/donnie-head.film.glb | cut -c1-8)"
  s=$(date +%s); DONNIE_HEAD_DIR=$X npx vitest run --project unit $U --reporter=json --outputFile=$G/unit2.$K.json > $G/unit2.$K.txt 2>&1; e=$?
  say "$K: unit files exit $e $(( $(date +%s) - s )) s"; rm -rf $X
done
git restore --source=HEAD --staged --worktree -- public/assets/men/donnie-head.rough.glb public/assets/men/donnie-head.film.glb >> $L 2>&1
rm -f pipeline/heads/donnie/head.test.mjs pipeline/heads/donnie/donnie.json pipeline/heads/donnie/tripo/shapes.test.mjs; rmdir pipeline/heads/donnie/tripo pipeline/heads/donnie pipeline/heads 2>/dev/null
say "j2 after: differ $(git status --short | wc -l)"
python3 -B - $G/unit2.standing.json $G/unit2.scratch.json $G/unit2_rows_scratch_film_beside_standing.json >> $L 2>&1 <<'PY'
import json, sys
def rows(p):
    d = json.load(open(p)); r = {}
    for t in d['testResults']:
        f = t['name'].split('/pipeline/')[-1]
        for a in t['assertionResults']: r[f + ' :: ' + a['fullName']] = a['status']
    return d, r
dn, n = rows(sys.argv[1]); do, o = rows(sys.argv[2])
tot = lambda d: dict(rows=d['numTotalTests'], passed=d['numPassedTests'], failed=d['numFailedTests'], skipped=d['numPendingTests'])
other = sorted(k for k in set(n) | set(o) if n.get(k) != o.get(k)); red = sorted(k for k in o if o[k] != 'passed')
out = dict(standingPair=tot(dn), standingRoughWithTheScratchFilm=tot(do), rowsWhoseWordDiffers=[dict(row=k, standing=n.get(k), scratch=o.get(k)) for k in other], rowsNotPassedWithTheScratchFilm=[dict(row=k, word=o[k], standing=n.get(k)) for k in red])
json.dump(out, open(sys.argv[3], 'w'), indent=1)
print('  standing pair', out['standingPair']); print('  with the scratch film', out['standingRoughWithTheScratchFilm']); print('  rows whose word differs', len(other))
for k in other[:30]: print('   ', o.get(k), 'standing', n.get(k), ':', k[:170])
print('  rows not passed with the scratch film', len(red))
for k in red[:6]: print('   ', o[k], 'standing', n.get(k), ':', k[:170])
PY
say "done"
