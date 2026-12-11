#!/bin/bash
# job 1285 (second builder; B6330 (2): a read-only chain for the four rows of the join's tree; a read):
# THIS JOB RUNS THE NECK STEP (chain 11). Its count is said WITH THE NECK STEP and is laid in no table beside the counts of
# job 1268 and after, which ran with the neck step left out (B6077 (5)). It is job 1268's file with these words changed.
# The words of job 1268 below stand where they speak of the pair, the copy and the fitted files:
# ONE CHAIN a queue file on the x5 SCRATCH ROUGH (/dev/shm/t/x5.rough.glb, a8b7eb27, in no commit, named and offered to no one)
# beside the standing film ecafd11e, in a private copy /dev/shm/x/fold.x5 that the first chain makes. It is job 1218's file
# (the scratch film's read) with the pair, the copy's name and the fitted files changed and the words NECK STEP LEFT OUT put
# before its line of counts; nothing else. In the environment: TAG (a word for the reports' names), CHAIN (a trial_chain_*.sh
# of this folder), ARGS (the chain's words). The fitted files are the join's fits (0743e0b4): the x5 rough's of job 1258
# (x5.j3.n.rough.glb, 1a3f4fea) and the standing film's (w7.j3.n.film.glb, 2da45963), with their own fit reports. After the
# chain suite_rows.py reads every row of shapes.test.mjs in the copy beside the rows of the standing folder
# (rhf6/unit_by_value/standing_folder.rows.json, read by the same tool at 10:27 PM, Dec 10; no file of the folder outside
# second_builder has changed since) and one line says: rows, passed, not passed by value, not passed for no reading of this
# file, rows red now and not there, rows red BY VALUE now and not by value there, with the first names of those.
# One process at a time. No file of the repo is changed; nothing is landed, named, offered or committed by this job.
# A read on a scratch file: it calls nothing MET and places nothing.
R=/home/user/workspace/VR-Poker; S=$R/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/b68; mkdir -p $G; L=$G/log.txt
TAG=${TAG:?TAG}; CHAIN=${CHAIN:?CHAIN}; ARGS=${ARGS:-}
say() { echo "$* $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L; }
D=$(df -m / | tail -1 | awk '{print $4}'); say "chain $TAG start ($CHAIN $ARGS), free $D MB; main $(cd $R && git rev-parse --short=9 HEAD)"
[ "$D" -ge 2000 ] || { say "STOP: under 2,000 MB"; exit 1; }
[ -f $S/$CHAIN ] || { say "STOP: no $CHAIN"; exit 1; }
[ "$(sha256sum /dev/shm/t/x5.rough.glb | cut -c1-8)" = a8b7eb27 ] && [ "$(sha256sum /dev/shm/t/w7.film.glb | cut -c1-8)" = ecafd11e ] || { say "STOP: the pair is not a8b7eb27 and ecafd11e"; exit 1; }
[ ! -d /dev/shm/x/fold.x5 ] || [ "$(sha256sum /dev/shm/x/fold.x5/donnie-head.rough.glb | cut -c1-8)" = a8b7eb27 ] || { say "STOP: the copy's rough is not a8b7eb27"; exit 1; }
[ "$(sha256sum /dev/shm/f/w7.j3.n.film.glb | cut -c1-8)" = 2da45963 ] && [ "$(sha256sum /dev/shm/f/x5.j3.n.rough.glb | cut -c1-8)" = 1a3f4fea ] || { say "STOP: the fitted files are not 2da45963 and 1a3f4fea"; exit 1; }
s=$(date +%s)
env FITTED_FILM=/dev/shm/f/w7.j3.n.film.glb FITTED_ROUGH=/dev/shm/f/x5.j3.n.rough.glb FIT_REPORT_FILM=/dev/shm/f/w7.j3.fit.film.json FIT_REPORT_ROUGH=/dev/shm/f/x5.j3.fit.rough.json \
  bash $S/trial_pair_in_a_private_copy_of_the_folder_2.sh x5 /dev/shm/t/x5.rough.glb /dev/shm/t/w7.film.glb $S/$CHAIN $ARGS > $G/x5.chain$TAG.out.txt 2>&1; say "chain $TAG exit $? $(( $(date +%s) - s )) s"
cd $R && python3 -B pipeline/heads/donnie/tripo/suite_rows.py --dir /dev/shm/x/fold.x5 --out $G/x5.rows.after$TAG.json --before $S/rhf6/unit_by_value/standing_folder.rows.json > $G/x5.rows.after$TAG.txt 2>&1; say "rows $TAG exit $?"
rm -rf pipeline/heads/donnie/tripo/__pycache__
python3 -B - $G/x5.rows.after$TAG.json $S/rhf6/unit_by_value/standing_folder.rows.json >> $L 2>&1 <<'PY'
import json, sys
b = json.load(open(sys.argv[1])); a = json.load(open(sys.argv[2])); nm = lambda x: (x if isinstance(x, str) else x.get('name', str(x)))[:200]
va = set(nm(x) for x in a['failedByValue']); vb = set(nm(x) for x in b['failedByValue'])
print('  WITH THE NECK STEP (chain 11): rows', b['rows'], '; passed', b['passed'], '(standing folder', a['passed'], '); not passed by value', len(b['failedByValue']), '(', len(a['failedByValue']), '); for no reading of this file', len(b['failedWithNoReadingOfThisFile']), '(', len(a['failedWithNoReadingOfThisFile']), '); red now, not there', len(b['against']['redNowNotRedThere']), '; red there, not now', len(b['against']['redThereNotRedNow']), '; by value now, not by value there', len(vb - va), '; by value there, not by value now', len(va - vb))
for x in sorted(vb - va)[:8]: print('     BY VALUE NOW, NOT THERE:', x[:190])
PY
say "after: main $(cd $R && git status --short | wc -l) files differing; free $(df -m / | tail -1 | awk '{print $4}') MB; done"
