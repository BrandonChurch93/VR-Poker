#!/bin/bash
# job 1218 and after: job 1212's file with the FITTED files changed and nothing else. Job 1212's file handed the chains the second
# mouth's fs1 fits (film a07f6bdb, rough 695d329a); the folder's own records read the join's fits (2da45963, 6d6ee6fb), so chain 8's
# records in the copy were not like with like (found 11:55 PM, Dec 10). Here: the scratch film by the join's fit (rhf6.j3.n.film.glb,
# 883c6eb2) and the standing rough by the join's fit (w7.j3.n.rough.glb, 6d6ee6fb), with their own fit reports.
# job 1212 and after: job 1210's file, its last line printing COUNTS of the two lists of names (job 1211's file did not).
# job 1210 and after (second builder; B6030 (4), the unit rows BY VALUE; a read): ONE CHAIN a queue file on the scratch film of the sixth
# rule (a4ed93f6) beside the standing rough, in the private copy /dev/shm/x/fold.rhf6 that job 1209 made (the lines of jobs 0964 to 0970,
# the trial's name changed). In the environment: TAG (a word for the reports' names), CHAIN (a trial_chain_*.sh of this folder), ARGS (the
# chain's words). The fitted files are the fs1 fits (the scratch film's of job 1209; the standing rough's). After the chain suite_rows.py
# reads every row of shapes.test.mjs in the copy beside the rows of the standing folder (rhf6/unit_by_value/standing_folder.rows.json,
# read by the same tool at 10:27 PM) and one line says: rows, passed, not passed by value, not passed for no reading of this file, rows
# red now and not there, rows red BY VALUE now and not by value there. One process at a time. No file of the repo is changed; nothing is
# landed, named or committed by this job.
R=/home/user/workspace/VR-Poker; S=$R/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/b40; mkdir -p $G; L=$G/log.txt
TAG=${TAG:?TAG}; CHAIN=${CHAIN:?CHAIN}; ARGS=${ARGS:-}
say() { echo "$* $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L; }
D=$(df -m / | tail -1 | awk '{print $4}'); say "chain $TAG start ($CHAIN $ARGS), free $D MB; main $(cd $R && git rev-parse --short=9 HEAD)"
[ "$D" -ge 2000 ] || { say "STOP: under 2,000 MB"; exit 1; }
[ -f $S/$CHAIN ] || { say "STOP: no $CHAIN"; exit 1; }
[ "$(sha256sum /dev/shm/x/fold.rhf6/donnie-head.film.glb | cut -c1-8)" = a4ed93f6 ] || { say "STOP: the copy's film is not a4ed93f6"; exit 1; }
[ "$(sha256sum /dev/shm/f/rhf6.j3.n.film.glb | cut -c1-8)" = 883c6eb2 ] && [ "$(sha256sum /dev/shm/f/w7.j3.n.rough.glb | cut -c1-8)" = 6d6ee6fb ] || { say "STOP: the fitted files are not 883c6eb2 and 6d6ee6fb"; exit 1; }
s=$(date +%s)
env FITTED_FILM=/dev/shm/f/rhf6.j3.n.film.glb FITTED_ROUGH=/dev/shm/f/w7.j3.n.rough.glb FIT_REPORT_FILM=/dev/shm/f/rhf6.j3.fit.film.json FIT_REPORT_ROUGH=/dev/shm/f/w7.j3.fit.rough.json \
  bash $S/trial_pair_in_a_private_copy_of_the_folder_2.sh rhf6 /dev/shm/t/w7.rough.glb /dev/shm/t/rhf6.film.glb $S/$CHAIN $ARGS > $G/rhf6.chain$TAG.out.txt 2>&1; say "chain $TAG exit $? $(( $(date +%s) - s )) s"
cd $R && python3 -B pipeline/heads/donnie/tripo/suite_rows.py --dir /dev/shm/x/fold.rhf6 --out $G/rhf6.rows.after$TAG.json --before $S/rhf6/unit_by_value/standing_folder.rows.json > $G/rhf6.rows.after$TAG.txt 2>&1; say "rows $TAG exit $?"
rm -rf pipeline/heads/donnie/tripo/__pycache__
python3 -B - $G/rhf6.rows.after$TAG.json $S/rhf6/unit_by_value/standing_folder.rows.json >> $L 2>&1 <<'PY'
import json, sys
b = json.load(open(sys.argv[1])); a = json.load(open(sys.argv[2])); nm = lambda x: (x if isinstance(x, str) else x.get('name', str(x)))[:200]
va = set(nm(x) for x in a['failedByValue']); vb = set(nm(x) for x in b['failedByValue'])
print('  rows', b['rows'], '; passed', b['passed'], '(standing folder', a['passed'], '); not passed by value', len(b['failedByValue']), '(', len(a['failedByValue']), '); for no reading of this file', len(b['failedWithNoReadingOfThisFile']), '(', len(a['failedWithNoReadingOfThisFile']), '); red now, not there', len(b['against']['redNowNotRedThere']), '; red there, not now', len(b['against']['redThereNotRedNow']), '; by value now, not by value there', len(vb - va), '; by value there, not by value now', len(va - vb))
for x in sorted(vb - va)[:8]: print('     BY VALUE NOW, NOT THERE:', x[:190])
PY
say "after: main $(cd $R && git status --short | wc -l) files differing; free $(df -m / | tail -1 | awk '{print $4}') MB; done"
