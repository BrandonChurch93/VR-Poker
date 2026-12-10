#!/bin/bash
# run97.sh (B5601 (5)(d)): after fit97.sh: BARS_t.md's reads, one at a time, everything into /dev/shm: the read by files, bar4s.py at the widest speech and
# at the laugh on the made file; then on EACH of the two trees (B = b581e6db, A = the light's 2b6474c1) in the scratch clone /dev/shm/c79: the faces' 47 rows
# with the made film file and the scratch rough trial VT95r in the heads' places, then four lit film draws of the made file (close 13.3 degrees: the widest
# speech, the laugh's peak; from the seat 70 degrees: the widest speech, the laugh's peak). VT96f's stills on the same trees are B5577's (lmB_*, lmA_*).
# A draw or a test run that fails stops the chain (B3671 (1): no second try). Then still97.py reads both trees.
set -u; R=/home/user/workspace/VR-Poker; D=$R/pipeline/mouth/trials/b5601; O=/dev/shm/mi/vt97; C=/dev/shm/c79; T=$R/pipeline/mouth/trials; export PYTHONDONTWRITEBYTECODE=1 TMPDIR=/dev/shm/mi/tmp
WAS=/dev/shm/mi/vt96/made/vince-head.film.glb; MADE=$O/made/vince-head.film.glb; RO=/dev/shm/mi/vt95/VT95r/vince-head.rough.glb
chk() { fr=$(df -m / | awk 'NR==2{print $4}'); fs=$(df -m /dev/shm | awk 'NR==2{print $4}'); fl=$(cut -d' ' -f1 /proc/loadavg); fm=$(free -m | awk 'NR==2{print $7}')
  echo "$(TZ=America/Boise date '+%-I:%M:%S %p') before $1: root $fr MB, /dev/shm $fs MB, load $fl, memory $fm MB"
  [ "$fr" -ge 350 ] && [ "$fs" -ge 900 ] && [ "$fm" -ge 1500 ] && awk "BEGIN{exit !($fl <= 4)}" || { echo "STOPPED before $1"; echo stopped > $O/run.done; exit 7; }; }
[ -s $MADE ] || { echo "no made file"; echo nofile > $O/run.done; exit 6; }
echo "the made file: sha256 $(sha256sum $MADE | cut -c1-64), blob $(git -C $R hash-object $MADE), $(stat -c %s $MADE) B; (T3) the rough trial before: sha256 $(sha256sum $RO | cut -c1-64)"
python3 $D/read97.py $WAS $MADE $T/b5547/vince.VT96f.json $D/vince.VT97f.json $O/VT97f/vince.film.json
cd /dev/shm/mi/bar4
python3 bar4s.py "THE WIDEST SPEECH; film, the made file VT97f carried" $MADE /dev/shm/mi/vh2/page_weights.rest.film.placed.json /dev/shm/mi/lit/shares_cull/wide.film.fitted.npz
python3 bar4s.py "THE LAUGH'S PEAK; film, the made file VT97f carried" $MADE /dev/shm/mi/vh2/page_weights.laugh.film.placed.json /dev/shm/mi/lit/shares_cull/laugh.film.fitted.npz asthestill
for tree in "B b581e6db7d37679ff6d6a1959c96f95dabb93501" "A 2b6474c11cfc53ce2e3f5279d6e6e00a64aed829"; do
  set -- $tree; k=$1; cd $C && git checkout -q --detach $2 || { echo "STOPPED: checkout of $2 failed"; echo checkout > $O/run.done; exit 3; }
  echo "tree $k: HEAD $(git rev-parse HEAD); status: $(git status --short | tr '\n' ' '); lights.ts blob $(git rev-parse HEAD:src/world/lights.ts | cut -c1-12)"
  chk "the 47 rows on tree $k"; cp $MADE public/assets/men/vince-head.film.glb; cp $RO public/assets/men/vince-head.rough.glb
  echo "heads in place: film $(sha256sum public/assets/men/vince-head.film.glb | cut -c1-12), rough $(sha256sum public/assets/men/vince-head.rough.glb | cut -c1-12)"; t0=$(date +%s)
  node node_modules/vitest/vitest.mjs run --project unit tests/faces.head.vince.test.ts --reporter=default --reporter=json --outputFile=$O/rows.$k.json > $O/rows.$k.log 2>&1; echo "47 rows on tree $k: exit $?, $(( $(date +%s) - t0 )) s"
  git checkout -q -- public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb; echo "heads put back; status: $(git status --short | tr '\n' ' ')"
  [ -s $O/rows.$k.json ] || { echo "STOPPED: no rows file"; echo norows > $O/run.done; cd $C && git checkout -q --detach d3a519d4ece0ea66d0c7b7016f72f82fbd3cad6b; exit 4; }
  for job in "f13 wide 13.3" "f13 laugh 13.3" "f70 wide 70" "f70 laugh 70"; do
    set -- $job; l=v97${k}_$1; chk "the draw $l $2"
    bash $T/b5288/tongue/drawlit94c.sh $l film $MADE $2 $3 > $O/draw.$l.$2.out 2>&1; grep " s; " $O/draw.$l.$2.out | cut -c1-200
    fn=$([ $2 = laugh ] && echo laugh || echo aaWidest)
    if grep -q FAILED $O/draw.$l.$2.out || [ ! -f /dev/shm/mi/lit/$l/vince_film_cam_$fn.png ]; then echo "STOPPED: the draw $l $2 failed; no second try"; tail -3 $O/draw.$l.$2.out | cut -c1-300; echo drawfailed > $O/run.done; cd $C && git checkout -q --detach d3a519d4ece0ea66d0c7b7016f72f82fbd3cad6b; exit 5; fi
  done
done
cd $C && git checkout -q --detach d3a519d4ece0ea66d0c7b7016f72f82fbd3cad6b; echo "the scratch clone is back at $(git rev-parse HEAD); status: $(git status --short | tr '\n' ' ')"
echo "(T3) the rough trial after: sha256 $(sha256sum $RO | cut -c1-64); rough files built by this trial: $(ls $O/VT97f/*.rough.glb 2>/dev/null | wc -l)"
python3 $D/still97.py $MADE $O/b5601_vt97f.png
echo "$(TZ=America/Boise date '+%-I:%M:%S %p') after: root $(df -m / | awk 'NR==2{print $4}') MB, /dev/shm $(df -m /dev/shm | awk 'NR==2{print $4}') MB"; echo done > $O/run.done
