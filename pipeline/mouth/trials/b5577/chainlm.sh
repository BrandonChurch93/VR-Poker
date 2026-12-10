#!/bin/bash
# chainlm.sh (B5577 (4)): the two carried scratch trials (film VT96f fa3640d3, rough VT95r 27ea6640) read over the light's builder's scratch mend, in the
# scratch clone /dev/shm/c79 alone (nothing fetched into root). BEFORE = b581e6db (the tree his three commits stand on); AFTER = 2b6474c1 (his branch
# agent/world-light-b5554-vince-mouth-crease: b1098706 test, ee7df22c mend, 2b6474c1 type). His branch holds the scratch clone's own d3a519d4, so the
# merge of the two is his tip itself. On each tree, one thing at a time, each after the numbers are read:
#   the faces' 47 rows (tests/faces.head.vince.test.ts) with both trial heads in the heads' places, then put back;
#   eight lit draws by tongue/drawlit94c.sh: film and rough, the laugh's peak and the widest speech, from the seat (70 degrees) and close (13.3 degrees).
# A failed draw or test run stops the chain; no second try.
set -u; O=/dev/shm/mi/lm; C=/dev/shm/c79; T=/home/user/workspace/VR-Poker/pipeline/mouth/trials; F=/dev/shm/mi/vt96/made/vince-head.film.glb; R=/dev/shm/mi/vt95/VT95r/vince-head.rough.glb
chk() { fr=$(df -m / | awk 'NR==2{print $4}'); fs=$(df -m /dev/shm | awk 'NR==2{print $4}'); fl=$(cut -d' ' -f1 /proc/loadavg); fm=$(free -m | awk 'NR==2{print $7}')
  echo "$(TZ=America/Boise date '+%-I:%M:%S %p') before $1: root $fr MB, /dev/shm $fs MB, load $fl, memory $fm MB"
  [ "$fr" -ge 350 ] && [ "$fs" -ge 900 ] && [ "$fm" -ge 1500 ] && awk "BEGIN{exit !($fl <= 4)}" || { echo "STOPPED by the guard"; echo stopped > $O/chainlm.done; exit 7; }; }
for tree in "B b581e6db7d37679ff6d6a1959c96f95dabb93501" "A 2b6474c11cfc53ce2e3f5279d6e6e00a64aed829"; do
  set -- $tree; k=$1; cd $C && git checkout -q --detach $2 || { echo "STOPPED: checkout of $2 failed"; echo checkout > $O/chainlm.done; exit 3; }
  echo "tree $k: HEAD $(git rev-parse HEAD); status: $(git status --short | tr '\n' ' '); lights.ts blob $(git rev-parse HEAD:src/world/lights.ts | cut -c1-12)"
  chk "the 47 rows on tree $k"; cp $F public/assets/men/vince-head.film.glb; cp $R public/assets/men/vince-head.rough.glb
  echo "heads in place: film $(sha256sum public/assets/men/vince-head.film.glb | cut -c1-12), rough $(sha256sum public/assets/men/vince-head.rough.glb | cut -c1-12)"; t0=$(date +%s)
  node node_modules/vitest/vitest.mjs run --project unit tests/faces.head.vince.test.ts --reporter=default --reporter=json --outputFile=$O/rows.$k.json > $O/rows.$k.log 2>&1; echo "47 rows on tree $k: exit $?, $(( $(date +%s) - t0 )) s"
  git checkout -q -- public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb; echo "heads put back; status: $(git status --short | tr '\n' ' ')"
  [ -s $O/rows.$k.json ] || { echo "STOPPED: no rows file"; echo norows > $O/chainlm.done; exit 4; }
  for job in "f70 film $F laugh 70" "f70 film $F wide 70" "f13 film $F laugh 13.3" "f13 film $F wide 13.3" "r70 rough $R laugh 70" "r70 rough $R wide 70" "r13 rough $R laugh 13.3" "r13 rough $R wide 13.3"; do
    set -- $job; l=lm${k}_$1; chk "the draw $l $4"
    bash $T/b5288/tongue/drawlit94c.sh $l $2 $3 $4 $5 > $O/draw.$l.$4.out 2>&1; grep " s; " $O/draw.$l.$4.out | cut -c1-200
    fn=$([ $4 = laugh ] && echo laugh || echo aaWidest)
    if grep -q FAILED $O/draw.$l.$4.out || [ ! -f /dev/shm/mi/lit/$l/vince_$2_cam_$fn.png ]; then echo "STOPPED: the draw $l $4 failed; no second try"; tail -3 $O/draw.$l.$4.out | cut -c1-300; echo drawfailed > $O/chainlm.done; exit 5; fi
  done
done
cd $C && git checkout -q --detach d3a519d4ece0ea66d0c7b7016f72f82fbd3cad6b; echo "the scratch clone is back at $(git rev-parse HEAD); status: $(git status --short | tr '\n' ' ')"; echo done > $O/chainlm.done
