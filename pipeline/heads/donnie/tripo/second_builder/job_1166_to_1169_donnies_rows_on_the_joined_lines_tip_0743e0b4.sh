#!/bin/bash
# jobs 1166 to 1169 (second builder; a read after the joined line's tip moved from 3d532969 to 0743e0b4, one first-parent commit, one file:
# src/scenes/table/cards.ts, 11 lines, Sal's fan at a tick). No build, no head file changed, no page file mended, nothing committed by a job.
# One PART a queue file (env PART): gl = the cards look on gl, rough and film; ss = rough on swiftshader, the cards look, then the held look
# and the blink; unit = the unit files on /tmp/w/j3 moved to 0743e0b4; filmss = film on swiftshader, the cards look, the held look, the blink.
# The page parts draw the standing pair on my scratch page /tmp/w/j2 with src and config as at 0743e0b4 (jobs 1130 and 1137, unchanged);
# the reports of the same draws as at 3d532969 stand in /dev/shm/g/b18 (new_tip, new_tip_ss, new_tip_film_ss) and are not drawn again.
# No test is changed, skipped or given more time.
M=/home/user/workspace/VR-Poker; S=$M/pipeline/heads/donnie/tripo/second_builder; N=0743e0b4e5e8990add0835022de9bcdd1b7c9ec5
mt() { TZ=America/Boise date '+%-I:%M:%S %p'; }
case "$PART" in
gl) AT=$N DR=gl TIERS="rough film" TRIALS="tip_0743=src,config!src@$N,config@$N" JOBLOG=job1166 bash $S/job_1130_a_page_of_the_tips_line_at_a_named_commit.sh ;;
ss) tr="tip_0743_ss=src,config!src@$N,config@$N"; n=tip_0743_ss
  AT=$N DR=ss TIERS=rough TRIALS="$tr" JOBLOG=job1167 bash $S/job_1130_a_page_of_the_tips_line_at_a_named_commit.sh
  [ -f /dev/shm/rr3/t10/$n/cards.rough.ss/wb.rough.rest.png ] && AT=$N DR=ss TIER=rough CARDS=/dev/shm/rr3/t10/$n/cards.rough.ss TRIALS="$tr" JOBLOG=job1167 bash $S/job_1137_held_look_and_blink_a_page_of_the_tips_line_at_a_named_commit.sh ;;
filmss) tr="tip_0743_film_ss=src,config!src@$N,config@$N"; n=tip_0743_film_ss
  AT=$N DR=ss TIERS=film TRIALS="$tr" JOBLOG=job1169 bash $S/job_1130_a_page_of_the_tips_line_at_a_named_commit.sh
  [ -f /dev/shm/rr3/t10/$n/cards.film.ss/wb.film.rest.png ] && AT=$N DR=ss TIER=film CARDS=/dev/shm/rr3/t10/$n/cards.film.ss TRIALS="$tr" JOBLOG=job1169 bash $S/job_1137_held_look_and_blink_a_page_of_the_tips_line_at_a_named_commit.sh ;;
unit) G=/dev/shm/g/b25; mkdir -p $G; L=$G/job1168.log; say() { echo "$* $(mt)" >> $L; }
  F=$(df -m / | tail -1 | awk '{print $4}'); echo "job 1168 start $(mt) free $F MB; main $(cd $M && git rev-parse --short=9 HEAD)" > $L
  [ "$F" -ge 2000 ] || { say "STOP: under 2,000 MB"; exit 1; }
  cd /tmp/w/j3 || exit 1
  [ "$(git status --short | wc -l)" = 0 ] || { say "STOP: j3 differs before the move"; exit 1; }
  git checkout -q --detach $N >> $L 2>&1; [ "$(git rev-parse HEAD)" = $N ] || { say "STOP: j3 is not at 0743e0b4"; exit 1; }
  say "j3 at $(git rev-parse --short=9 HEAD), $(git status --short | wc -l) files differing"
  U="pipeline/heads/donnie/head.test.mjs pipeline/heads/donnie/tripo/shapes.test.mjs"
  for f in pipeline/heads/donnie/head.test.mjs pipeline/heads/donnie/donnie.json pipeline/heads/donnie/tripo/shapes.test.mjs; do [ -e $f ] && { say "STOP: $f stands in j3 already"; exit 1; }; cp $M/$f $f; done
  s=$(date +%s); DONNIE_HEAD_DIR=$M/pipeline/heads/donnie/tripo npx vitest run --project unit $U --reporter=json --outputFile=$G/unit.tip_0743e0b4.json > $G/unit.tip_0743e0b4.txt 2>&1; e=$?
  say "unit files on the tip j3 at 0743e0b4 exit $e $(( $(date +%s) - s )) s"
  rm -f pipeline/heads/donnie/head.test.mjs pipeline/heads/donnie/donnie.json pipeline/heads/donnie/tripo/shapes.test.mjs
  say "j3 after: differ $(git status --short | wc -l)"
  python3 -B - $G/unit.tip_0743e0b4.json $G/unit.tip_3d532969.json $G/unit_rows_0743e0b4_beside_3d532969.json >> $L 2>&1 <<'PY'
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
out = dict(at0743e0b4=tot(dn), at3d532969=tot(do), rowsWhoseWordDiffers=[dict(row=k, at0743e0b4=n.get(k), at3d532969=o.get(k)) for k in other])
json.dump(out, open(sys.argv[3], 'w'), indent=1)
print('  at 0743e0b4', out['at0743e0b4']); print('  at 3d532969', out['at3d532969']); print('  rows whose word differs', len(other))
for k in other[:10]: print('   ', n.get(k), 'was', o.get(k), ':', k[:150])
PY
  say "done" ;;
*) echo "no PART named"; exit 2 ;;
esac
true
