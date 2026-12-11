#!/bin/bash
# job 1196 (second builder; after B6022 (4); a read): THE UNIT ROWS (pipeline/heads/donnie/head.test.mjs and tripo/shapes.test.mjs, as they stand on
# my tip) read twice in my scratch tree /tmp/w/j2: on the standing pair (rough 0ede6f9a, film ecafd11e) and on the standing rough with the scratch
# film of the sixth rule (a4ed93f6). head.test.mjs reads the pair laid in the tree's public/assets/men; shapes.test.mjs reads a copy of the pair and
# its two .json outside the tree (DONNIE_HEAD_DIR). The tree's own files are put back after; the test files are taken out. No test is skipped,
# weakened or lengthened. Then the rows whose word differs between the two reads. No head file of the repo is changed; nothing is committed here.
M=/home/user/workspace/VR-Poker; G=/dev/shm/g/b39; mkdir -p $G; L=$G/job1196.log; J=/tmp/w/j2
mt() { TZ=America/Boise date '+%-I:%M:%S %p'; }; say() { echo "$* $(mt)" >> $L; }
F=$(df -m / | tail -1 | awk '{print $4}'); echo "job 1196 start $(mt) free $F MB; main $(cd $M && git rev-parse --short=9 HEAD)" > $L
[ "$F" -ge 2000 ] || { say "STOP: under 2,000 MB"; exit 1; }
cd $J || exit 1
[ "$(git status --short | wc -l)" = 0 ] || { say "STOP: j2 differs before the read"; exit 1; }
say "j2 at $(git rev-parse --short=9 HEAD), 0 files differing"
for f in pipeline/heads/donnie/head.test.mjs pipeline/heads/donnie/donnie.json pipeline/heads/donnie/tripo/shapes.test.mjs; do [ -e $f ] && { say "STOP: $f stands in j2 already"; exit 1; }; done
mkdir -p pipeline/heads/donnie/tripo; for f in pipeline/heads/donnie/head.test.mjs pipeline/heads/donnie/donnie.json pipeline/heads/donnie/tripo/shapes.test.mjs; do cp $M/$f $f; done
U="pipeline/heads/donnie/head.test.mjs pipeline/heads/donnie/tripo/shapes.test.mjs"
for K in standing scratch; do FI=/dev/shm/t/w7.film.glb; [ $K = scratch ] && FI=/dev/shm/t/rhf6.film.glb; X=/dev/shm/u6$K; rm -rf $X; mkdir -p $X
  cp /dev/shm/t/w7.rough.glb $X/donnie-head.rough.glb; cp $FI $X/donnie-head.film.glb; cp $M/pipeline/heads/donnie/tripo/donnie-head.film.json $M/pipeline/heads/donnie/tripo/donnie-head.rough.json $X/
  cp /dev/shm/t/w7.rough.glb public/assets/men/donnie-head.rough.glb; cp $FI public/assets/men/donnie-head.film.glb
  say "$K: laid rough $(sha256sum public/assets/men/donnie-head.rough.glb | cut -c1-8) film $(sha256sum public/assets/men/donnie-head.film.glb | cut -c1-8)"
  s=$(date +%s); DONNIE_HEAD_DIR=$X npx vitest run --project unit $U --reporter=json --outputFile=$G/unit.$K.json > $G/unit.$K.txt 2>&1; e=$?
  say "$K: unit files exit $e $(( $(date +%s) - s )) s"; rm -rf $X
done
git restore --source=HEAD --staged --worktree -- public/assets/men/donnie-head.rough.glb public/assets/men/donnie-head.film.glb >> $L 2>&1
rm -f pipeline/heads/donnie/head.test.mjs pipeline/heads/donnie/donnie.json pipeline/heads/donnie/tripo/shapes.test.mjs; rmdir pipeline/heads/donnie/tripo pipeline/heads/donnie pipeline/heads 2>/dev/null
say "j2 after: differ $(git status --short | wc -l)"
python3 -B - $G/unit.standing.json $G/unit.scratch.json $G/unit_rows_scratch_film_beside_standing.json >> $L 2>&1 <<'PY'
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
for k in other[:12]: print('   ', o.get(k), 'standing', n.get(k), ':', k[:170])
print('  rows not passed with the scratch film', len(red))
for k in red[:12]: print('   ', o[k], 'standing', n.get(k), ':', k[:170])
PY
say "done"
